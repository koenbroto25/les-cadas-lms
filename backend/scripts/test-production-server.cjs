const { spawn } = require('node:child_process');
const { createServer } = require('node:net');
const path = require('node:path');
const delay = ms => new Promise(resolve => setTimeout(resolve, ms));

async function freePort() {
  const server = createServer();
  await new Promise((resolve, reject) => server.once('error', reject).listen(0, '127.0.0.1', resolve));
  const port = server.address().port;
  await new Promise(resolve => server.close(resolve));
  return port;
}

async function main() {
  if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is required for production server smoke.');
  const port = await freePort();
  const child = spawn(process.execPath, [path.join(__dirname, '../dist/server.js')], {
    env: { ...process.env, NODE_ENV: 'production', PORT: String(port) }, stdio: ['ignore', 'pipe', 'pipe'],
  });
  let output = '';
  child.stdout.on('data', chunk => { output += chunk.toString(); });
  child.stderr.on('data', chunk => { output += chunk.toString(); });
  try {
    let ready = false;
    for (let attempt = 0; attempt < 60; attempt += 1) {
      if (child.exitCode !== null) throw new Error('Production server exited early. ' + output);
      try {
        const health = await fetch('http://127.0.0.1:' + port + '/api/health');
        const readiness = await fetch('http://127.0.0.1:' + port + '/api/ready');
        const frontend = await fetch('http://127.0.0.1:' + port + '/');
        const html = await frontend.text();
        if (health.status === 200 && readiness.status === 200 && frontend.status === 200 && html.includes('<div id="root">')) {
          ready = true; break;
        }
      } catch { /* server is still starting */ }
      await delay(250);
    }
    if (!ready) throw new Error('Production server HTTP smoke timed out. ' + output);
    process.stdout.write('Production server process + /api/health + /api/ready + frontend HTML: PASS\n');
  } finally {
    if (child.exitCode === null) {
      child.kill('SIGTERM');
      await Promise.race([new Promise(resolve => child.once('exit', resolve)), delay(3000)]);
      if (child.exitCode === null) child.kill('SIGKILL');
    }
  }
}
main().catch(error => { process.stderr.write(String(error.stack ?? error) + '\n'); process.exitCode = 1; });

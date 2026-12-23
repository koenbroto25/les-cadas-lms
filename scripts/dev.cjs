const { spawn } = require('node:child_process');

const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';
const shell = process.platform === 'win32';
const children = [];
let stopping = false;

function stop(exitCode) {
  if (stopping) return;
  stopping = true;
  const active = children.filter(child => child.exitCode === null && child.signalCode === null);
  if (active.length === 0) {
    process.exitCode = exitCode;
    return;
  }
  let remaining = active.length;
  const timeout = setTimeout(() => {
    for (const child of active) {
      if (child.exitCode === null && child.signalCode === null) child.kill('SIGKILL');
    }
  }, 8000);
  timeout.unref();
  for (const child of active) {
    child.once('exit', () => {
      remaining -= 1;
      if (remaining === 0) {
        clearTimeout(timeout);
        process.exitCode = exitCode;
      }
    });
    child.kill('SIGTERM');
  }
}

function start(label, args) {
  const child = spawn(npm, args, { stdio: 'inherit', shell });
  children.push(child);
  child.on('error', error => {
    process.stderr.write(`[dev] ${label} failed to start: ${error.message}\n`);
    stop(1);
  });
  child.on('exit', (code, signal) => {
    if (!stopping) {
      process.stderr.write(`[dev] ${label} stopped (${signal ?? code ?? 'unknown'}); stopping the other process.\n`);
      stop(code ?? 1);
    }
  });
}

process.on('SIGINT', () => stop(130));
process.on('SIGTERM', () => stop(143));

start('backend', ['run', 'dev', '--workspace', '@les-cadas/backend']);
start('frontend', ['run', 'dev', '--workspace', '@les-cadas/frontend']);

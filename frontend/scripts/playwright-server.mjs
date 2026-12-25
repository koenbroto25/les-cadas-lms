import { createServer as createHttpServer } from 'node:http';
import { createServer as createViteServer } from 'vite';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

// Match the normal frontend dev command: publish the bundled player and test fixtures first.
execFileSync(process.execPath, ['scripts/prepare-h5p-player.mjs'], { stdio: 'inherit' });

const apiServer = createHttpServer((request, response) => {
  const pathname = new URL(request.url ?? '/', 'http://127.0.0.1').pathname;
  response.writeHead(501, {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
    'x-les-cadas-test-api': 'unmocked',
  });
  response.end(JSON.stringify({
    error: 'test_api_unmocked',
    method: request.method ?? 'GET',
    path: pathname,
  }));
});

await new Promise((resolve, reject) => {
  apiServer.once('error', reject);
  apiServer.listen(3001, '127.0.0.1', resolve);
});

const vite = await createViteServer({
  configFile: fileURLToPath(new URL('../vite.config.ts', import.meta.url)),
  server: { host: '127.0.0.1', port: 4173, strictPort: true },
});

try {
  await vite.listen();
} catch (error) {
  await new Promise(resolve => apiServer.close(resolve));
  throw error;
}

let closing = false;
async function shutdown() {
  if (closing) return;
  closing = true;
  await vite.close();
  await new Promise(resolve => apiServer.close(resolve));
}
process.once('SIGINT', () => void shutdown().finally(() => process.exit(0)));
process.once('SIGTERM', () => void shutdown().finally(() => process.exit(0)));

const test = require('node:test');
const assert = require('node:assert/strict');
const { resolveRuntimeConfig } = require('../dist/runtime-config.js');

test('runtime defaults to local API port and permits an unconfigured local database for health diagnostics', () => {
  assert.deepEqual(resolveRuntimeConfig({ NODE_ENV: 'development' }), {
    port: 3001, production: false, databaseUrl: null,
  });
});

test('runtime rejects invalid ports instead of silently binding an unintended port', () => {
  for (const PORT of ['0', '-1', '65536', '3001x', '']) {
    assert.throws(() => resolveRuntimeConfig({ PORT }), /PORT must be an integer/);
  }
});

test('production startup requires a PostgreSQL database URL', () => {
  assert.throws(() => resolveRuntimeConfig({ NODE_ENV: 'production' }), /DATABASE_URL is required/);
});

test('database URLs must identify a PostgreSQL host and database', () => {
  assert.throws(() => resolveRuntimeConfig({ DATABASE_URL: 'https://example.invalid/db' }), /PostgreSQL/);
  assert.throws(() => resolveRuntimeConfig({ DATABASE_URL: 'postgres://localhost' }), /PostgreSQL host and database/);
  assert.equal(resolveRuntimeConfig({
    NODE_ENV: 'production',
    DATABASE_URL: 'postgresql://runtime:local-only@127.0.0.1:5432/les_cadas_lms',
  }).databaseUrl, 'postgresql://runtime:local-only@127.0.0.1:5432/les_cadas_lms');
});

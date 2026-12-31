const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '../..');
const contentHost = fs.readFileSync(path.join(root, 'api/h5p/[...path].ts'), 'utf8');
const learning = fs.readFileSync(path.join(root, 'backend/src/learning.ts'), 'utf8');
const envExample = fs.readFileSync(path.join(root, '.env.example'), 'utf8');

test('H5P content host prefers Vercel canonical Redis URL and read-only token', () => {
  assert.match(contentHost, /requiredFirst\('KV_REST_API_URL',\s*'UPSTASH_REDIS_REST_URL'\)/);
  assert.match(contentHost, /requiredFirst\('KV_REST_API_READ_ONLY_TOKEN',\s*'UPSTASH_REDIS_REST_READ_ONLY_TOKEN'\)/);
  assert.doesNotMatch(contentHost, /required\('UPSTASH_REDIS_REST_READ_ONLY_TOKEN'\)/);
});

test('LMS signer uses canonical Redis URL and write token only', () => {
  assert.match(learning, /process\.env\.KV_REST_API_URL\?\.trim\(\)/);
  assert.match(learning, /process\.env\.KV_REST_API_TOKEN\?\.trim\(\)/);
  assert.doesNotMatch(learning, /process\.env\.KV_REST_API_READ_ONLY_TOKEN/);
});

test('environment example documents the least-privilege split', () => {
  assert.match(envExample, /KV_REST_API_TOKEN/);
  assert.match(envExample, /KV_REST_API_READ_ONLY_TOKEN/);
  assert.match(envExample, /Never expose KV_REST_API_TOKEN to the content-host/);
});

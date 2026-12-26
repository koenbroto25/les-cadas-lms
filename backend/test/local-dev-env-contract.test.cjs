const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { resolve } = require('node:path');

const rootPackage = JSON.parse(readFileSync(resolve(__dirname, '../../package.json'), 'utf8'));
const devScript = readFileSync(resolve(__dirname, '../../scripts/dev.cjs'), 'utf8');

test('root local dev loads the root .env before starting frontend and backend', () => {
  assert.match(rootPackage.scripts.dev, /^node --env-file=\.env scripts\/dev\.cjs$/);
  assert.match(devScript, /start\('backend', \['run', 'dev', '--workspace', '@les-cadas\/backend'\]\)/);
  assert.match(devScript, /start\('frontend', \['run', 'dev', '--workspace', '@les-cadas\/frontend'\]\)/);
});

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { isH5PContentIsolationReady } = require('../dist/h5p-isolation.js');
test('untrusted H5P content remains disabled until cross-origin isolation is implemented and verified', () => { assert.equal(isH5PContentIsolationReady(), false); });
test('H5P isolation cannot be enabled by an environment toggle or same-site subdomain', () => {
 const source = fs.readFileSync(path.join(__dirname, '../src/h5p-isolation.ts'), 'utf8');
 assert.match(source, /return false/);
 assert.doesNotMatch(source, /process\.env|H5P_CONTENT_ORIGIN|ISOLATION_READY/);
 const architecture = fs.readFileSync(path.join(__dirname, '../../docs/H5P_CONTENT_ISOLATION_ARCHITECTURE.md'), 'utf8');
 assert.match(architecture, /separate registrable domain/);
 assert.match(architecture, /https:\\/\\/h5p\\.lescadas\\.site/);
 assert.match(architecture, /exact provider-issued target/);
 assert.match(architecture, /No H5P content host, DNS record, TLS certificate or deployment has been provisioned/);
 assert.match(architecture, /subdomain .* not sufficient/i);
});
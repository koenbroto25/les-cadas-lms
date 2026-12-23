const test = require('node:test');
const assert = require('node:assert/strict');
const { isAllowedMutationOrigin } = require('../dist/origin-guard.js');

test('production accepts only exact HTTPS same-origin host', () => {
  assert.equal(isAllowedMutationOrigin('https://lms.example.com', 'lms.example.com', true), true);
  assert.equal(isAllowedMutationOrigin('http://lms.example.com', 'lms.example.com', true), false);
  assert.equal(isAllowedMutationOrigin('https://evil.example', 'lms.example.com', true), false);
  assert.equal(isAllowedMutationOrigin('https://lms.example.com:444', 'lms.example.com', true), false);
});

test('development permits Vite proxy ports only on loopback hosts', () => {
  assert.equal(isAllowedMutationOrigin('http://localhost:5173', 'localhost:3001', false), true);
  assert.equal(isAllowedMutationOrigin('http://127.0.0.1:5173', '127.0.0.1:3001', false), true);
  assert.equal(isAllowedMutationOrigin('https://evil.example', 'localhost:3001', false), false);
});

test('missing, malformed, and opaque origins are rejected by the validator', () => {
  assert.equal(isAllowedMutationOrigin(undefined, 'localhost:3001', false), false);
  assert.equal(isAllowedMutationOrigin('not a URL', 'localhost:3001', false), false);
  assert.equal(isAllowedMutationOrigin('null', 'localhost:3001', false), false);
});

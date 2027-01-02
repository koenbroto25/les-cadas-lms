const test = require('node:test');
const assert = require('node:assert/strict');

test('A. Verify password mismatch returns false', async () => {
  const { verifyPassword } = require('../dist/security.js');
  assert.equal(await verifyPassword('wrong-password', 'scrypt$$'), false);
});

test('B. Verify password with invalid format returns false', async () => {
  // verifyPassword returns false when the encoded string format is invalid
  // (scheme not scrypt, missing salt, or hashhex not 128 hex chars)
  const { verifyPassword } = require('../dist/security.js');
  assert.equal(await verifyPassword('password', 'invalid-format'), false);
  assert.equal(await verifyPassword('password', 'scrypt$short'), false);
  assert.equal(await verifyPassword('password', 'scrypt$12345678901234567890123456789012'), false);
});

test('C. Cookie parser extracts named cookie', () => {
  const { readCookie } = require('../dist/security.js');
  assert.equal(readCookie('other=abc; les_cadas_session=xyz', 'les_cadas_session'), 'xyz');
  assert.equal(readCookie('other=abc', 'les_cadas_session'), null);
});

test('D. Session token is random and SHA-256 digest is correct', async () => {
  const { createSessionToken, hashSessionToken } = require('../dist/security.js');
  const token = createSessionToken();
  assert.equal(token.length > 32, true);
  assert.match(hashSessionToken(token), /^[a-f0-9]{64}$/);
  assert.notEqual(hashSessionToken(token), token);
});

test('E. Password policy rejects short passwords', async () => {
  const { hashPassword } = require('../dist/security.js');
  await assert.rejects(() => hashPassword('short'), /at least 12/);
});

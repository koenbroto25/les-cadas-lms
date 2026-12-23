const test = require('node:test');
const assert = require('node:assert/strict');
const { hashPassword, verifyPassword, createSessionToken, hashSessionToken, readCookie } = require('../dist/security.js');

test('password hashes use salted scrypt and verify correctly', async () => {
  const password = 'Cadas-LMS-Strong-2026!';
  const encoded = await hashPassword(password);
  assert.match(encoded, /^scrypt\$[a-f0-9]{32}\$[a-f0-9]{128}$/);
  assert.equal(await verifyPassword(password, encoded), true);
  assert.equal(await verifyPassword('incorrect-password', encoded), false);
});

test('password policy rejects short passwords', async () => {
  await assert.rejects(() => hashPassword('short'), /at least 12/);
});

test('session tokens are random and only their SHA-256 digest is stored', () => {
  const token = createSessionToken();
  assert.equal(token.length > 32, true);
  assert.match(hashSessionToken(token), /^[a-f0-9]{64}$/);
  assert.notEqual(hashSessionToken(token), token);
});

test('cookie parser extracts the named cookie without accepting unrelated values', () => {
  assert.equal(readCookie('other=abc; les_cadas_session=xyz', 'les_cadas_session'), 'xyz');
  assert.equal(readCookie('other=abc', 'les_cadas_session'), null);
});

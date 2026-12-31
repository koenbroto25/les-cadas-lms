const test = require('node:test');
const assert = require('node:assert/strict');
const {
  issueH5PGrant,
  verifyH5PGrant,
  LocalH5PGrantRevocations,
  UpstashH5PGrantRevocations,
  assertH5PGrantPublicKey,
  UpstashH5PGrantRevocationReader,
} = require('../dist/h5p-grants.js');

const materialId = '3a91a9c1-47c8-4f8d-8b90-4b8e7d4b2c11';
const subjectId = '9f6b82a0-ff23-4bca-a4a8-73e7b12c5f01';
const storageKey = materialId + '/' + 'a'.repeat(64);
const { privateKey, publicKey } = require('./h5p-test-keys.cjs');

function grant(overrides = {}) {
  return issueH5PGrant({
    materialId, storageKey, subjectId, assetPrefix: 'content',
    privateKey, now: 1000, ttlSeconds: 120, ...overrides,
  });
}

test('issues a short-lived grant scoped to one package and asset prefix', () => {
  const token = grant();
  const verified = verifyH5PGrant(token, publicKey, {
    now: 1050, expectedMaterialId: materialId, expectedAssetPath: 'content/content.json',
  });
  assert.ok(verified);
  assert.equal(verified.storageKey, storageKey);
  assert.equal(verified.subjectId, subjectId);
});

test('rejects tampering, expiry, wrong material and out-of-scope paths', () => {
  const token = grant();
  assert.equal(verifyH5PGrant(token + 'x', publicKey, { now: 1050 }), null);
  assert.equal(verifyH5PGrant(token, publicKey, { now: 1120 }), null);
  assert.equal(verifyH5PGrant(token, publicKey, { now: 1050, expectedMaterialId: '4b02b9d2-5f2c-4a8a-9d4a-6a5f0d2e1c33' }), null);
  assert.equal(verifyH5PGrant(token, publicKey, { now: 1050, expectedAssetPath: 'libraries/evil.js' }), null);
  assert.equal(verifyH5PGrant(token, publicKey, { now: 1050, expectedAssetPath: '../secret' }), null);
});

test('rejects invalid signing keys, invalid storage binding and excessive lifetime', () => {
  assert.throws(() => grant({ privateKey: 'not-a-private-key' }), /invalid_h5p_grant/);
  assert.throws(() => grant({ privateKey: publicKey }), /invalid_h5p_grant_private_key/);
  assert.throws(() => assertH5PGrantPublicKey(privateKey), /h5p_grant_public_key_invalid/);
  assert.throws(() => grant({ storageKey: '4b02b9d2-5f2c-4a8a-9d4a-6a5f0d2e1c33/' + 'a'.repeat(64) }), /invalid_h5p_grant/);
  assert.throws(() => grant({ ttlSeconds: 301 }), /invalid_h5p_grant/);
});

test('supports explicit local revocation and rejects revoked grants', () => {
  const token = grant();
  const verified = verifyH5PGrant(token, publicKey, { now: 1050 });
  assert.ok(verified);
  const revocations = new LocalH5PGrantRevocations();
  assert.equal(verifyH5PGrant(token, publicKey, { now: 1050, isRevoked: id => revocations.isRevoked(id) }) !== null, true);
  revocations.revoke(verified.jti);
  assert.equal(verifyH5PGrant(token, publicKey, { now: 1050, isRevoked: id => revocations.isRevoked(id) }), null);
});


test('shared Redis REST revocation adapter persists and reads revocation across instances', async () => {
  const originalFetch = global.fetch;
  const values = new Map();
  const calls = [];
  global.fetch = async (url, init = {}) => {
    calls.push({ url: String(url), method: init.method });
    const parsed = new URL(String(url));
    const parts = parsed.pathname.split('/').filter(Boolean);
    if (parts[0] === 'set') {
      values.set(decodeURIComponent(parts[1]), parts[2]);
      return new Response(JSON.stringify({ result: 'OK' }), { status: 200 });
    }
    if (parts[0] === 'get') {
      return new Response(JSON.stringify({ result: values.get(decodeURIComponent(parts[1])) ?? null }), { status: 200 });
    }
    return new Response('{}', { status: 404 });
  };
  try {
    const firstInstance = new UpstashH5PGrantRevocations('https://redis.example.test', 'x'.repeat(24));
    const secondInstance = new UpstashH5PGrantRevocations('https://redis.example.test', 'x'.repeat(24));
    const issued = verifyH5PGrant(grant(), publicKey, { now: 1050 });
    assert.ok(issued);
    assert.equal(await secondInstance.isRevoked(issued.jti), false);
    const expiresAt = Math.floor(Date.now() / 1000) + 70;
    await firstInstance.revoke(issued.jti, expiresAt);
    assert.equal(await secondInstance.isRevoked(issued.jti), true);
    const setCall = calls.find(call => call.url.includes('/set/'));
    assert.ok(setCall, 'revocation must persist through Redis SET');
    assert.match(setCall.url, /EX=70$/);
  } finally {
    global.fetch = originalFetch;
  }
});


test('read-only revocation adapter exposes GET checks but no write operation', async () => {
  const originalFetch = global.fetch;
  const calls = [];
  global.fetch = async (url, init = {}) => {
    calls.push({ url: String(url), method: init.method });
    return new Response(JSON.stringify({ result: null }), { status: 200 });
  };
  try {
    const reader = new UpstashH5PGrantRevocationReader('https://redis.example.test', 'r'.repeat(24));
    assert.equal(typeof reader.revoke, 'undefined');
    assert.equal(await reader.isRevoked('00000000-0000-4000-8000-000000000000'), false);
    assert.equal(await reader.check(), true);
    assert.ok(calls.every(call => call.url.includes('/get/') && call.method === 'GET'));
  } finally { global.fetch = originalFetch; }
});

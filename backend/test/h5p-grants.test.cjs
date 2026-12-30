const test = require('node:test');
const assert = require('node:assert/strict');
const {
  issueH5PGrant,
  verifyH5PGrant,
  LocalH5PGrantRevocations,
} = require('../dist/h5p-grants.js');

const materialId = '3a91a9c1-47c8-4f8d-8b90-4b8e7d4b2c11';
const subjectId = '9f6b82a0-ff23-4bca-a4a8-73e7b12c5f01';
const storageKey = materialId + '/' + 'a'.repeat(64);
const secret = 'test-only-secret-with-at-least-32-characters';

function grant(overrides = {}) {
  return issueH5PGrant({
    materialId, storageKey, subjectId, assetPrefix: 'content',
    secret, now: 1000, ttlSeconds: 120, ...overrides,
  });
}

test('issues a short-lived grant scoped to one package and asset prefix', () => {
  const token = grant();
  const verified = verifyH5PGrant(token, secret, {
    now: 1050, expectedMaterialId: materialId, expectedAssetPath: 'content/content.json',
  });
  assert.ok(verified);
  assert.equal(verified.storageKey, storageKey);
  assert.equal(verified.subjectId, subjectId);
});

test('rejects tampering, expiry, wrong material and out-of-scope paths', () => {
  const token = grant();
  assert.equal(verifyH5PGrant(token + 'x', secret, { now: 1050 }), null);
  assert.equal(verifyH5PGrant(token, secret, { now: 1120 }), null);
  assert.equal(verifyH5PGrant(token, secret, { now: 1050, expectedMaterialId: '4b02b9d2-5f2c-4a8a-9d4a-6a5f0d2e1c33' }), null);
  assert.equal(verifyH5PGrant(token, secret, { now: 1050, expectedAssetPath: 'libraries/evil.js' }), null);
  assert.equal(verifyH5PGrant(token, secret, { now: 1050, expectedAssetPath: '../secret' }), null);
});

test('rejects weak secrets, invalid storage binding and excessive lifetime', () => {
  assert.throws(() => grant({ secret: 'short' }), /invalid_h5p_grant/);
  assert.throws(() => grant({ storageKey: '4b02b9d2-5f2c-4a8a-9d4a-6a5f0d2e1c33/' + 'a'.repeat(64) }), /invalid_h5p_grant/);
  assert.throws(() => grant({ ttlSeconds: 301 }), /invalid_h5p_grant/);
});

test('supports explicit local revocation and rejects revoked grants', () => {
  const token = grant();
  const verified = verifyH5PGrant(token, secret, { now: 1050 });
  assert.ok(verified);
  const revocations = new LocalH5PGrantRevocations();
  assert.equal(verifyH5PGrant(token, secret, { now: 1050, isRevoked: id => revocations.isRevoked(id) }) !== null, true);
  revocations.revoke(verified.jti);
  assert.equal(verifyH5PGrant(token, secret, { now: 1050, isRevoked: id => revocations.isRevoked(id) }), null);
});

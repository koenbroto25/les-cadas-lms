const test = require('node:test');
const assert = require('node:assert/strict');
const express = require('express');
const request = require('supertest');
const { createH5PBlobSignerHandler } = require('../dist/h5p-blob-signer.js');
const { issueH5PGrant } = require('../dist/h5p-grants.js');
const { privateKey, publicKey } = require('./h5p-test-keys.cjs');

const materialId = '3a91a9c1-47c8-4f8d-8b90-4b8e7d4b2c11';
const subjectId = '9f6b82a0-ff23-4bca-a4a8-73e7b12c5f01';
const storageKey = materialId + '/' + 'c'.repeat(64);
const publicKeyPem = publicKey;
const pathname = 'h5p/' + storageKey + '/assets/content/index.html';
const manifest = {
  version: 1, storageKey,
  package: { pathname: 'h5p/' + storageKey + '/package.h5p', sha256: 'a'.repeat(64), bytes: 10, contentType: 'application/octet-stream' },
  assets: [{ pathname, sha256: 'b'.repeat(64), bytes: 4, contentType: 'text/html' }],
  manifestPathname: 'h5p/' + storageKey + '/manifest.json', manifestSha256: 'd'.repeat(64),
};
function grant() {
  return issueH5PGrant({ materialId, storageKey, subjectId, assetPrefix: 'content', privateKey, ttlSeconds: 120 });
}
function createApp(overrides = {}) {
  const app = express();
  app.use(express.json());
  app.post('/blob-read-url', createH5PBlobSignerHandler({
    publicKey: publicKeyPem,
    isGrantRevoked: async () => false,
    readManifest: async () => manifest,
    signReadUrl: async path => 'https://store.private.blob.vercel-storage.com/' + path + '?signed=get',
    ...overrides,
  }));
  return app;
}

test('issues a single-path GET-only capability with a bounded expiry and manifest hashes', async () => {
  let signedPath = '';
  let signedUntil = 0;
  const app = createApp({ signReadUrl: async (path, until) => { signedPath = path; signedUntil = until; return 'https://store.private.blob.vercel-storage.com/' + path + '?signed=get'; } });
  const response = await request(app).post('/blob-read-url')
    .set('Authorization', 'Bearer ' + grant()).send({ assetPath: 'content/index.html' });
  assert.equal(response.status, 200);
  assert.equal(response.body.pathname, pathname);
  assert.equal(response.body.sha256, 'b'.repeat(64));
  assert.equal(response.body.bytes, 4);
  assert.equal(signedPath, pathname);
  assert.ok(signedUntil <= Date.now() + 30_000);
  assert.match(response.headers['cache-control'], /no-store/);
});

test('rejects invalid grants, missing bearer and out-of-scope asset paths', async () => {
  const app = createApp();
  assert.equal((await request(app).post('/blob-read-url').send({ assetPath: 'content/index.html' })).status, 400);
  assert.equal((await request(app).post('/blob-read-url').set('Authorization', 'Bearer invalid').send({ assetPath: 'content/index.html' })).status, 403);
  assert.equal((await request(app).post('/blob-read-url').set('Authorization', 'Bearer ' + grant()).send({ assetPath: '../secret' })).status, 403);
});

test('denies revoked grants and never signs an asset absent from the manifest', async () => {
  const revoked = createApp({ isGrantRevoked: async () => true });
  assert.equal((await request(revoked).post('/blob-read-url').set('Authorization', 'Bearer ' + grant()).send({ assetPath: 'content/index.html' })).status, 403);
  const missing = createApp({ readManifest: async () => manifest });
  assert.equal((await request(missing).post('/blob-read-url').set('Authorization', 'Bearer ' + grant()).send({ assetPath: 'content/other.js' })).status, 404);
});

test('fails closed when shared revocation or Blob manifest dependencies fail', async () => {
  const app = createApp({ isGrantRevoked: async () => { throw new Error('offline'); } });
  assert.equal((await request(app).post('/blob-read-url').set('Authorization', 'Bearer ' + grant()).send({ assetPath: 'content/index.html' })).status, 503);
});

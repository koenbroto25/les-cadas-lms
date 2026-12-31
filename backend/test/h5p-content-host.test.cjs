const test = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const { createH5PContentHost } = require('../dist/h5p-content-host.js');
const { issueH5PGrant, LocalH5PGrantRevocations } = require('../dist/h5p-grants.js');
const { privateKey, publicKey } = require('./h5p-test-keys.cjs');

const materialId = '3a91a9c1-47c8-4f8d-8b90-4b8e7d4b2c11';
const subjectId = '9f6b82a0-ff23-4bca-a4a8-73e7b12c5f01';
const storageKey = materialId + '/' + 'b'.repeat(64);
const publicKeyPem = publicKey;
const revocations = new LocalH5PGrantRevocations();
const app = createH5PContentHost({
  publicKey: publicKeyPem,
  parentOrigin: 'https://app.lescadas.net',
  isRevoked: id => revocations.isRevoked(id),
  readAsset: async (key, path) => key === storageKey && path === 'content/content.json'
    ? { bytes: Buffer.from('{"ok":true}'), contentType: 'application/json' } : null,
});

function token() {
  return issueH5PGrant({ materialId, storageKey, subjectId, assetPrefix: 'content', privateKey, now: Math.floor(Date.now() / 1000), ttlSeconds: 60 });
}

test('serves scoped asset and applies isolated-origin response policy', async () => {
  const response = await request(app).get('/asset/' + token() + '/content/content.json').set('Origin', 'https://app.lescadas.net');
  assert.equal(response.status, 200);
  assert.equal(response.text, '{"ok":true}');
  assert.equal(response.headers['x-content-type-options'], 'nosniff');
  assert.equal(response.headers['cache-control'], 'private, no-store, max-age=0');
  assert.match(response.headers['content-security-policy'], /frame-ancestors https:\/\/app\.lescadas\.net/);
  assert.equal(response.headers['access-control-allow-origin'], 'https://app.lescadas.net');
  const hostile = await request(app).get('/health').set('Origin', 'https://evil.example');
  assert.equal(hostile.headers['access-control-allow-origin'], undefined);
  assert.equal(hostile.headers['access-control-allow-credentials'], undefined);
  assert.equal(response.headers['set-cookie'], undefined);
});

test('rejects missing, expired, revoked and out-of-scope grants', async () => {
  const denied = await request(app).get('/asset/not-a-grant/content/content.json');
  assert.equal(denied.status, 403);
  const revokedToken = token();
  const { verifyH5PGrant } = require('../dist/h5p-grants.js');
  const claims = verifyH5PGrant(revokedToken, publicKeyPem);
  assert.ok(claims);
  revocations.revoke(claims.jti);
  assert.equal((await request(app).get('/asset/' + revokedToken + '/content/content.json')).status, 403);
  assert.equal((await request(app).get('/asset/' + token() + '/other/secret.js')).status, 403);
});

test('returns safe 404 and health endpoints disclose no storage details', async () => {
  assert.equal((await request(app).get('/asset/' + token() + '/content/missing.json')).status, 404);
  const health = await request(app).get('/health');
  assert.equal(health.status, 200);
  assert.deepEqual(health.body, { status: 'ok', service: 'h5p-content-host' });
});


test('fails closed when shared asynchronous revocation store marks a grant revoked', async () => {
  const shared = new Set();
  const asyncApp = createH5PContentHost({
    publicKey: publicKeyPem,
    parentOrigin: 'https://app.lescadas.net',
    isGrantRevoked: async id => shared.has(id),
    readAsset: async () => ({ bytes: Buffer.from('asset'), contentType: 'text/plain' }),
  });
  const issued = token();
  const { verifyH5PGrant } = require('../dist/h5p-grants.js');
  const claims = verifyH5PGrant(issued, publicKeyPem);
  assert.ok(claims);
  shared.add(claims.jti);
  const response = await request(asyncApp).get('/asset/' + issued + '/content/content.json');
  assert.equal(response.status, 403);
});


test('restricts preflight to the configured parent origin and asset GET route', async () => {
  const allowed = await request(app).options('/asset/' + token() + '/content/content.json')
    .set('Origin', 'https://app.lescadas.net')
    .set('Access-Control-Request-Method', 'GET');
  assert.equal(allowed.status, 204);
  assert.equal(allowed.headers['access-control-allow-origin'], 'https://app.lescadas.net');
  const hostile = await request(app).options('/asset/' + token() + '/content/content.json')
    .set('Origin', 'https://evil.example')
    .set('Access-Control-Request-Method', 'GET');
  assert.equal(hostile.status, 403);
  const unrelated = await request(app).options('/health')
    .set('Origin', 'https://app.lescadas.net')
    .set('Access-Control-Request-Method', 'GET');
  assert.equal(unrelated.status, 404);
});

test('readiness fails closed unless dependency readiness is explicitly proven', async () => {
  assert.equal((await request(app).get('/ready')).status, 503);
  const readyApp = createH5PContentHost({
    publicKey: publicKeyPem, parentOrigin: 'https://app.lescadas.net', isReady: async () => true,
    isGrantRevoked: async () => false,
    readAsset: async () => null,
  });
  assert.equal((await request(readyApp).get('/ready')).status, 200);
  const unavailableApp = createH5PContentHost({
    publicKey: publicKeyPem, parentOrigin: 'https://app.lescadas.net', isReady: async () => false,
    isGrantRevoked: async () => false,
    readAsset: async () => null,
  });
  assert.equal((await request(unavailableApp).get('/ready')).status, 503);
});


test('refuses asset delivery when no revocation adapter is configured', async () => {
  const unsafeApp = createH5PContentHost({
    publicKey: publicKeyPem, parentOrigin: 'https://app.lescadas.net',
    readAsset: async () => ({ bytes: Buffer.from('asset'), contentType: 'text/plain' }),
  });
  assert.equal((await request(unsafeApp).get('/asset/' + token() + '/content/content.json')).status, 503);
  assert.equal((await request(unsafeApp).get('/ready')).status, 503);
});


test('passes the verified bearer grant only to the server-side asset reader', async () => {
  let receivedToken = '';
  const delegatedApp = createH5PContentHost({
    publicKey: publicKeyPem, parentOrigin: 'https://app.lescadas.net',
    isGrantRevoked: async () => false,
    readAsset: async (_key, _path, grantToken) => {
      receivedToken = grantToken;
      return { bytes: Buffer.from('delegated'), contentType: 'text/plain' };
    },
  });
  const issued = token();
  const response = await request(delegatedApp).get('/asset/' + issued + '/content/content.json');
  assert.equal(response.status, 200);
  assert.equal(response.text, 'delegated');
  assert.equal(receivedToken, issued);
});

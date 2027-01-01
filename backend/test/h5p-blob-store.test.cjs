const test = require('node:test');
const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const { H5PPrivateBlobStore } = require('../dist/h5p-blob-store.js');

const sha = value => createHash('sha256').update(value).digest('hex');
function fakeClient() {
  const objects = new Map();
  return {
    objects,
    async put(pathname, body) {
      if (objects.has(pathname)) throw new Error('already_exists');
      objects.set(pathname, { bytes: Buffer.from(body), uploadedAt: new Date('2026-01-01T00:00:00Z') });
      return { pathname };
    },
    async get(pathname) {
      const value = objects.get(pathname);
      if (!value) return null;
      return { statusCode: 200, stream: new Response(value.bytes).body, blob: { contentType: 'application/octet-stream' } };
    },
    async list({ prefix }) {
      return { blobs: [...objects.entries()].filter(([key]) => key.startsWith(prefix)).map(([pathname, value]) => ({ pathname, uploadedAt: value.uploadedAt })), hasMore: false };
    },
    async del(pathnames) { for (const pathname of pathnames) objects.delete(pathname); },
  };
}

const storageKey = '9f6b82a0-ff23-4bca-a4a8-73e7b12c5f01/' + 'a'.repeat(64);

test('private Blob stages immutable package and assets and verifies hashes', async () => {
  const client = fakeClient();
  const store = new H5PPrivateBlobStore(client);
  const staged = await store.stagePackage({
    storageKey, archive: Buffer.from('archive'),
    assets: [{ path: 'content/index.html', bytes: Buffer.from('html'), contentType: 'text/html' }],
  });
  assert.equal(staged.manifest.package.sha256, sha(Buffer.from('archive')));
  assert.equal(staged.manifest.assets[0].sha256, sha(Buffer.from('html')));
  assert.equal(staged.createdPaths.length, 3);
  const asset = await store.readVerified(staged.manifest.assets[0].pathname, staged.manifest.assets[0].sha256, 4);
  assert.equal(asset.bytes.toString(), 'html');
});

test('identical retry reuses immutable objects and does not claim ownership', async () => {
  const client = fakeClient();
  const store = new H5PPrivateBlobStore(client);
  const input = { storageKey, archive: Buffer.from('archive'), assets: [] };
  const first = await store.stagePackage(input);
  const second = await store.stagePackage(input);
  assert.equal(first.createdPaths.length, 2);
  assert.equal(second.createdPaths.length, 0);
  await store.removeCreated(second.createdPaths);
  assert.equal(client.objects.size, 2);
});

test('integrity mismatch fails closed and rollback deletes only newly-created paths', async () => {
  const client = fakeClient();
  const store = new H5PPrivateBlobStore(client);
  const staged = await store.stagePackage({ storageKey, archive: Buffer.from('archive'), assets: [] });
  const path = staged.manifest.package.pathname;
  client.objects.get(path).bytes = Buffer.from('tampered');
  await assert.rejects(() => store.readVerified(path, sha(Buffer.from('archive'))), /integrity_mismatch/);
  await store.removeCreated(staged.createdPaths);
  assert.equal(client.objects.size, 0);
});

test('orphan reconciliation returns only old unreferenced objects and never deletes', async () => {
  const client = fakeClient();
  const store = new H5PPrivateBlobStore(client);
  const staged = await store.stagePackage({ storageKey, archive: Buffer.from('archive'), assets: [] });
  const candidates = await store.findOrphanCandidates('h5p/', new Set(), new Date('2026-02-01T00:00:00Z'));
  assert.deepEqual(candidates, [staged.manifest.package.pathname, staged.manifest.manifestPathname]);
  assert.equal(client.objects.size, 2);
});

test('cleanup rejects paths outside the H5P namespace', async () => {
  const client = fakeClient();
  const store = new H5PPrivateBlobStore(client);
  await assert.rejects(() => store.removeCreated(['other/file']));
});


test('manifest tampering fails closed before an asset can be read', async () => {
  const client = fakeClient();
  const store = new H5PPrivateBlobStore(client);
  const staged = await store.stagePackage({
    storageKey, archive: Buffer.from('archive'),
    assets: [{ path: 'content/index.html', bytes: Buffer.from('html'), contentType: 'text/html' }],
  });
  const manifestPath = staged.manifest.manifestPathname;
  client.objects.set(manifestPath, { bytes: Buffer.from(JSON.stringify({
    version: 1, storageKey: 'another-package', package: staged.manifest.package,
    assets: staged.manifest.assets,
  })), uploadedAt: new Date() });
  await assert.rejects(() => store.readManifest(storageKey), /manifest_invalid/);
});

test('manifest asset metadata tampering is rejected before returning bytes', async () => {
  const client = fakeClient();
  const store = new H5PPrivateBlobStore(client);
  const staged = await store.stagePackage({
    storageKey, archive: Buffer.from('archive'),
    assets: [{ path: 'content/index.html', bytes: Buffer.from('html'), contentType: 'text/html' }],
  });
  const manifestPath = staged.manifest.manifestPathname;
  const forged = { version: 1, storageKey, package: staged.manifest.package,
    assets: [{ ...staged.manifest.assets[0], sha256: 'f'.repeat(64) }] };
  client.objects.set(manifestPath, { bytes: Buffer.from(JSON.stringify(forged)), uploadedAt: new Date() });
  await assert.rejects(() => store.readManifestAsset(storageKey, 'content/index.html'), /integrity_mismatch/);
});

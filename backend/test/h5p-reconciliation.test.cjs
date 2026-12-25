const test = require('node:test');
const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const { buildH5PStorageReport, planH5PRetention, verifyH5PRecovery } = require('../dist/h5p-reconciliation.js');
const hash = value => createHash('sha256').update(value).digest('hex');
const archive = Buffer.from('synthetic h5p archive');
const manifest = Buffer.from('{"title":"fixture"}');
const content = Buffer.from('{"params":{}}');
const key = '00000000-0000-4000-8000-000000000001/' + hash(archive);
const snapshot = () => ({
  blobs: [{ storageKey: key, packageSha256: hash(archive), archiveBytes: archive, archiveLength: archive.length, createdAt: '2026-01-01T00:00:00.000Z' }],
  assets: [
    { storageKey: key, assetPath: 'h5p.json', assetSha256: hash(manifest), assetBytes: manifest },
    { storageKey: key, assetPath: 'content/content.json', assetSha256: hash(content), assetBytes: content },
  ],
  activeStorageKeys: [key], versionStorageKeys: [key],
});

test('storage report verifies archive/assets and recognizes active/version references', () => {
  const report = buildH5PStorageReport(snapshot());
  assert.equal(report.blobCount, 1);
  assert.deepEqual(report.orphanBlobs, []);
  assert.deepEqual(report.missingReferencedBlobs, []);
  assert.deepEqual(report.archiveIntegrityFailures, []);
  assert.deepEqual(report.assetIntegrityFailures, []);
  assert.deepEqual(report.missingRequiredAssets, []);
});

test('report-only orphan scan identifies unreferenced blobs and assets without a parent blob', () => {
  const data = snapshot();
  data.activeStorageKeys = [];
  data.versionStorageKeys = [];
  data.assets.push({ storageKey: 'missing-parent', assetPath: 'orphan.js', assetSha256: hash(Buffer.from('orphan')), assetBytes: Buffer.from('orphan') });
  const report = buildH5PStorageReport(data);
  assert.equal(report.orphanBlobs.length, 1);
  assert.equal(report.orphanAssets.length, 1);
});

test('retention planner excludes active/version references and returns review-only candidates', () => {
  const data = snapshot();
  data.activeStorageKeys = [];
  data.versionStorageKeys = [];
  const candidates = planH5PRetention(data, '2026-06-01T00:00:00.000Z');
  assert.deepEqual(candidates, [{ storageKey: key, createdAt: '2026-01-01T00:00:00.000Z', reason: 'unreferenced_blob_older_than_cutoff', action: 'review_only' }]);
  data.versionStorageKeys = [key];
  assert.deepEqual(planH5PRetention(data, '2026-06-01T00:00:00.000Z'), []);
});

test('recovery verification detects archive, asset and required-file checksum failures', () => {
  const data = snapshot();
  assert.deepEqual(verifyH5PRecovery(data, key), { status: 'verified', reasons: [] });
  data.blobs[0].archiveBytes = Buffer.from('corrupted');
  data.assets[0].assetBytes = Buffer.from('corrupted asset');
  const result = verifyH5PRecovery(data, key);
  assert.equal(result.status, 'failed');
  assert.ok(result.reasons.includes('archive_checksum_mismatch'));
  assert.ok(result.reasons.includes('asset_checksum_mismatch:h5p.json'));
  assert.deepEqual(verifyH5PRecovery(data, 'missing'), { status: 'failed', reasons: ['blob_missing'] });
});

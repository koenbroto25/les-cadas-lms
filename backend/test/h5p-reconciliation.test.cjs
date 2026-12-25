const test = require('node:test');
const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const { buildH5PStorageReport, planH5PRetention, verifyH5PRecovery, scanH5PStorageReadOnly } = require('../dist/h5p-reconciliation.js');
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


test('database scanner refuses a non-read-only transaction before querying storage tables', async () => {
  const statements = [];
  const client = {
    async query(sql) {
      statements.push(sql);
      return { rows: [{ transaction_read_only: 'off' }] };
    },
  };
  await assert.rejects(
    scanH5PStorageReadOnly(client),
    /h5p_storage_scan_requires_read_only_transaction/,
  );
  assert.deepEqual(statements, ['SHOW transaction_read_only']);
});

test('database scanner reads bounded pages only after PostgreSQL confirms READ ONLY', async () => {
  const statements = [];
  const archiveBytes = Buffer.from('mock readonly archive');
  const assetBytes = Buffer.from('mock readonly asset');
  const storageKey = '00000000-0000-4000-8000-000000000009/' + hash(archiveBytes);
  const client = {
    async query(sql, values = []) {
      statements.push({ sql, values });
      if (sql === 'SHOW transaction_read_only') {
        return { rows: [{ transaction_read_only: 'on' }] };
      }
      if (sql.includes('SELECT b.storage_key, b.package_sha256')) {
        if (values[1] > 0) return { rows: [] };
        return { rows: [{
          storage_key: storageKey,
          package_sha256: hash(archiveBytes),
          package_archive: archiveBytes,
          archive_bytes: archiveBytes.length,
          created_at: '2026-01-01T00:00:00.000Z',
          active_reference: true,
          version_reference: true,
        }] };
      }
      if (sql.includes('FROM public.h5p_package_assets') && sql.includes('ANY')) {
        return { rows: [
          { storage_key: storageKey, asset_path: 'h5p.json', asset_sha256: hash(assetBytes), asset_bytes: assetBytes },
          { storage_key: storageKey, asset_path: 'content/content.json', asset_sha256: hash(assetBytes), asset_bytes: assetBytes },
        ] };
      }
      if (sql.includes('UNION')) return { rows: [] };
      if (sql.includes('LEFT JOIN public.h5p_package_blobs')) return { rows: [] };
      throw new Error('unexpected_query:' + sql);
    },
  };

  const report = await scanH5PStorageReadOnly(client, 1);
  assert.equal(report.scanMode, 'read_only');
  assert.equal(report.blobCount, 1);
  assert.deepEqual(report.orphanBlobs, []);
  assert.deepEqual(report.missingReferencedBlobs, []);
  assert.deepEqual(report.archiveIntegrityFailures, []);
  assert.deepEqual(report.assetIntegrityFailures, []);
  assert.ok(statements.every(entry => !/\\b(INSERT|UPDATE|DELETE|ALTER|DROP|TRUNCATE)\\b/i.test(entry.sql)));
  assert.equal(statements[0].sql, 'SHOW transaction_read_only');
  assert.ok(statements.some(entry => entry.sql.includes('LIMIT $1 OFFSET $2')));
});

test('database scanner validates page size before opening any storage query', async () => {
  let queryCount = 0;
  const client = { async query() { queryCount += 1; return { rows: [] }; } };
  await assert.rejects(scanH5PStorageReadOnly(client, 0), /invalid_h5p_scan_page_size/);
  await assert.rejects(scanH5PStorageReadOnly(client, 251), /invalid_h5p_scan_page_size/);
  assert.equal(queryCount, 0);
});

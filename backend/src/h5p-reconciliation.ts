import { createHash } from 'node:crypto';

export type H5PBlobSnapshot = {
  storageKey: string;
  packageSha256: string;
  archiveBytes: Uint8Array;
  archiveLength: number;
  createdAt: string;
};
export type H5PAssetSnapshot = {
  storageKey: string;
  assetPath: string;
  assetSha256: string;
  assetBytes: Uint8Array;
};
export type H5PStorageSnapshot = {
  blobs: H5PBlobSnapshot[];
  assets: H5PAssetSnapshot[];
  activeStorageKeys: string[];
  versionStorageKeys: string[];
};

const sha256 = (bytes: Uint8Array) => createHash('sha256').update(bytes).digest('hex');
const requiredAssets = ['h5p.json', 'content/content.json'];

export function buildH5PStorageReport(snapshot: H5PStorageSnapshot) {
  const blobs = new Map(snapshot.blobs.map(blob => [blob.storageKey, blob]));
  const references = new Set([...snapshot.activeStorageKeys, ...snapshot.versionStorageKeys]);
  const orphanBlobs = snapshot.blobs
    .filter(blob => !references.has(blob.storageKey))
    .map(blob => ({ storageKey: blob.storageKey, reason: 'no_active_or_version_reference' as const }));
  const missingReferencedBlobs = [...references].filter(key => !blobs.has(key));
  const orphanAssets = snapshot.assets
    .filter(asset => !blobs.has(asset.storageKey))
    .map(asset => ({ storageKey: asset.storageKey, assetPath: asset.assetPath, reason: 'parent_blob_missing' as const }));
  const archiveIntegrityFailures = snapshot.blobs.flatMap(blob => {
    const reasons: string[] = [];
    if (blob.archiveBytes.byteLength !== blob.archiveLength) reasons.push('declared_length_mismatch');
    if (sha256(blob.archiveBytes) !== blob.packageSha256) reasons.push('sha256_mismatch');
    return reasons.length ? [{ storageKey: blob.storageKey, reasons }] : [];
  });
  const assetIntegrityFailures = snapshot.assets
    .filter(asset => sha256(asset.assetBytes) !== asset.assetSha256)
    .map(asset => ({ storageKey: asset.storageKey, assetPath: asset.assetPath, reason: 'sha256_mismatch' as const }));
  const missingRequiredAssets = snapshot.blobs.flatMap(blob => {
    const paths = new Set(snapshot.assets.filter(asset => asset.storageKey === blob.storageKey).map(asset => asset.assetPath));
    const missing = requiredAssets.filter(path => !paths.has(path));
    return missing.length ? [{ storageKey: blob.storageKey, missing }] : [];
  });
  return {
    blobCount: snapshot.blobs.length,
    assetCount: snapshot.assets.length,
    referencedBlobCount: references.size,
    orphanBlobs,
    missingReferencedBlobs,
    orphanAssets,
    archiveIntegrityFailures,
    assetIntegrityFailures,
    missingRequiredAssets,
  };
}

export function planH5PRetention(snapshot: H5PStorageSnapshot, olderThan: string) {
  const cutoff = Date.parse(olderThan);
  if (!Number.isFinite(cutoff)) throw new Error('invalid_retention_cutoff');
  const report = buildH5PStorageReport(snapshot);
  const eligible = new Set(report.orphanBlobs.map(item => item.storageKey));
  return snapshot.blobs.flatMap(blob => {
    if (!eligible.has(blob.storageKey)) return [];
    const createdAt = Date.parse(blob.createdAt);
    if (!Number.isFinite(createdAt) || createdAt >= cutoff) return [];
    return [{
      storageKey: blob.storageKey,
      createdAt: blob.createdAt,
      reason: 'unreferenced_blob_older_than_cutoff' as const,
      action: 'review_only' as const,
    }];
  });
}

export function verifyH5PRecovery(snapshot: H5PStorageSnapshot, storageKey: string) {
  const blob = snapshot.blobs.find(item => item.storageKey === storageKey);
  if (!blob) return { status: 'failed' as const, reasons: ['blob_missing'] };
  const reasons: string[] = [];
  if (blob.archiveBytes.byteLength !== blob.archiveLength) reasons.push('archive_length_mismatch');
  if (sha256(blob.archiveBytes) !== blob.packageSha256) reasons.push('archive_checksum_mismatch');
  const assets = snapshot.assets.filter(asset => asset.storageKey === storageKey);
  for (const path of requiredAssets) {
    if (!assets.some(asset => asset.assetPath === path)) reasons.push('required_asset_missing:' + path);
  }
  for (const asset of assets) {
    if (sha256(asset.assetBytes) !== asset.assetSha256) reasons.push('asset_checksum_mismatch:' + asset.assetPath);
  }
  return { status: reasons.length ? 'failed' as const : 'verified' as const, reasons };
}


/**
 * Report-only Neon scanner. The caller MUST open an explicit BEGIN READ ONLY
 * transaction and pass its client. This function never begins, commits, rolls
 * back, or mutates the caller's transaction.
 */
export async function scanH5PStorageReadOnly(client: import('pg').PoolClient, pageSize = 50) {
  if (!Number.isInteger(pageSize) || pageSize < 1 || pageSize > 250) {
    throw new Error('invalid_h5p_scan_page_size');
  }

  // This guard is deliberately the first statement. No table query is issued
  // unless PostgreSQL confirms the current transaction is read-only.
  const mode = await client.query('SHOW transaction_read_only');
  const readOnly = String(mode.rows[0]?.transaction_read_only ?? '').toLowerCase();
  if (readOnly !== 'on' && readOnly !== 'true') {
    throw new Error('h5p_storage_scan_requires_read_only_transaction');
  }

  const snapshot: H5PStorageSnapshot = {
    blobs: [],
    assets: [],
    activeStorageKeys: [],
    versionStorageKeys: [],
  };
  let offset = 0;

  for (;;) {
    const page = await client.query(
      `SELECT b.storage_key, b.package_sha256, b.package_archive, b.archive_bytes, b.created_at,
         EXISTS (SELECT 1 FROM public.h5p_packages p WHERE p.storage_key = b.storage_key) AS active_reference,
         EXISTS (SELECT 1 FROM public.h5p_package_versions v WHERE v.storage_key = b.storage_key) AS version_reference
       FROM public.h5p_package_blobs b
       ORDER BY b.storage_key
       LIMIT $1 OFFSET $2`,
      [pageSize, offset],
    );
    if (page.rows.length === 0) break;

    const keys: string[] = [];
    for (const row of page.rows) {
      const storageKey = String(row.storage_key);
      keys.push(storageKey);
      snapshot.blobs.push({
        storageKey,
        packageSha256: String(row.package_sha256),
        archiveBytes: row.package_archive as Uint8Array,
        archiveLength: Number(row.archive_bytes),
        createdAt: new Date(row.created_at).toISOString(),
      });
      if (row.active_reference === true) snapshot.activeStorageKeys.push(storageKey);
      if (row.version_reference === true) snapshot.versionStorageKeys.push(storageKey);
    }

    const assets = await client.query(
      `SELECT storage_key, asset_path, asset_sha256, asset_bytes
       FROM public.h5p_package_assets
       WHERE storage_key = ANY($1::text[])
       ORDER BY storage_key, asset_path`,
      [keys],
    );
    for (const row of assets.rows) {
      snapshot.assets.push({
        storageKey: String(row.storage_key),
        assetPath: String(row.asset_path),
        assetSha256: String(row.asset_sha256),
        assetBytes: row.asset_bytes as Uint8Array,
      });
    }

    offset += page.rows.length;
    if (page.rows.length < pageSize) break;
  }

  // Legacy metadata can predate NOT VALID foreign keys; report dangling references.
  const missing = await client.query(
    `SELECT storage_key FROM public.h5p_packages p
       WHERE NOT EXISTS (SELECT 1 FROM public.h5p_package_blobs b WHERE b.storage_key = p.storage_key)
     UNION
     SELECT storage_key FROM public.h5p_package_versions v
       WHERE NOT EXISTS (SELECT 1 FROM public.h5p_package_blobs b WHERE b.storage_key = v.storage_key)`,
  );
  const orphanAssets = await client.query(
    `SELECT a.storage_key, a.asset_path, a.asset_sha256, a.asset_bytes
       FROM public.h5p_package_assets a
       LEFT JOIN public.h5p_package_blobs b ON b.storage_key = a.storage_key
       WHERE b.storage_key IS NULL
       ORDER BY a.storage_key, a.asset_path`,
  );
  for (const row of orphanAssets.rows) {
    snapshot.assets.push({
      storageKey: String(row.storage_key),
      assetPath: String(row.asset_path),
      assetSha256: String(row.asset_sha256),
      assetBytes: row.asset_bytes as Uint8Array,
    });
  }

  const report = buildH5PStorageReport(snapshot);
  report.missingReferencedBlobs = [...new Set([
    ...report.missingReferencedBlobs,
    ...missing.rows.map(row => String(row.storage_key)),
  ])].sort();
  return { ...report, scanMode: 'read_only' as const };
}

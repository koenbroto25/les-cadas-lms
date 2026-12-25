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

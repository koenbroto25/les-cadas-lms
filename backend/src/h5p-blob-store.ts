import { createHash } from 'node:crypto';

const STORAGE_KEY = /^([0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12})\/([a-f0-9]{64})$/i;
const SHA256 = /^[a-f0-9]{64}$/i;

export type H5PBlobManifestEntry = {
  pathname: string;
  sha256: string;
  bytes: number;
  contentType: string;
};
export type H5PBlobManifest = {
  version: 1;
  storageKey: string;
  package: H5PBlobManifestEntry;
  assets: H5PBlobManifestEntry[];
  manifestPathname: string;
  manifestSha256: string;
};
type BlobListItem = { pathname: string; uploadedAt?: Date | string; size?: number };
type BlobPage = { blobs: BlobListItem[]; cursor?: string; hasMore?: boolean };
type BlobGetResult = { statusCode: number; stream: ReadableStream<Uint8Array>; blob?: { contentType?: string } };
export interface PrivateBlobClient {
  put(pathname: string, body: Buffer, options: { access: 'private'; contentType: string; addRandomSuffix: false; allowOverwrite: false }): Promise<{ pathname: string }>;
  get(pathname: string, options: { access: 'private' }): Promise<BlobGetResult | null>;
  list(options: { prefix: string; limit: number; cursor?: string }): Promise<BlobPage>;
  del(pathnames: string[]): Promise<void>;
}

function digest(bytes: Buffer): string {
  return createHash('sha256').update(bytes).digest('hex');
}
function assertStorageKey(storageKey: string): void {
  if (!STORAGE_KEY.test(storageKey)) throw new Error('invalid_h5p_storage_key');
}
function objectPrefix(storageKey: string): string {
  assertStorageKey(storageKey);
  return 'h5p/' + storageKey + '/';
}
function assertPathname(pathname: string, prefix: string): void {
  if (!pathname.startsWith(prefix) || pathname.length > 1024 || pathname.includes('\\') || pathname.includes('\0')
    || pathname.split('/').some(part => part === '.' || part === '..')) {
    throw new Error('invalid_h5p_blob_path');
  }
}
async function streamToBuffer(stream: ReadableStream<Uint8Array>): Promise<Buffer> {
  const bytes = await new Response(stream).arrayBuffer();
  return Buffer.from(bytes);
}

/**
 * Private, immutable, content-addressed H5P object storage.
 * The SDK client is injected so the lifecycle can be contract-tested without provisioning Blob.
 */
export class H5PPrivateBlobStore {
  constructor(private readonly client: PrivateBlobClient) {}

  private async putVerified(pathname: string, bytes: Buffer, contentType: string, prefix: string): Promise<{ entry: H5PBlobManifestEntry; created: boolean }> {
    assertPathname(pathname, prefix);
    const sha256 = digest(bytes);
    let created = false;
    try {
      const result = await this.client.put(pathname, bytes, {
        access: 'private', contentType, addRandomSuffix: false, allowOverwrite: false,
      });
      if (result.pathname !== pathname) throw new Error('h5p_blob_path_mismatch');
      created = true;
    } catch (error) {
      // A deterministic key may already exist after a retry. Reuse only if its bytes match.
      const existing = await this.client.get(pathname, { access: 'private' }).catch(() => null);
      if (!existing || existing.statusCode !== 200) throw error;
      const existingBytes = await streamToBuffer(existing.stream);
      if (digest(existingBytes) !== sha256 || existingBytes.length !== bytes.length) {
        throw new Error('h5p_blob_immutable_conflict');
      }
    }
    try {
      const readback = await this.client.get(pathname, { access: 'private' });
      if (!readback || readback.statusCode !== 200) throw new Error('h5p_blob_readback_failed');
      const actual = await streamToBuffer(readback.stream);
      if (actual.length !== bytes.length || digest(actual) !== sha256) {
        throw new Error('h5p_blob_integrity_mismatch');
      }
    } catch (error) {
      if (created) await this.client.del([pathname]).catch(() => undefined);
      throw error;
    }
    return { entry: { pathname, sha256, bytes: bytes.length, contentType }, created };
  }

  async stagePackage(input: {
    storageKey: string;
    archive: Buffer;
    assets: Array<{ path: string; bytes: Buffer; contentType: string }>;
  }): Promise<{ manifest: H5PBlobManifest; createdPaths: string[] }> {
    assertStorageKey(input.storageKey);
    if (!Buffer.isBuffer(input.archive) || input.archive.length === 0 || input.archive.length > 20 * 1024 * 1024) {
      throw new Error('h5p_archive_size_invalid');
    }
    const prefix = objectPrefix(input.storageKey);
    const createdPaths: string[] = [];
    try {
      const archiveResult = await this.putVerified(prefix + 'package.h5p', input.archive, 'application/octet-stream', prefix);
      if (archiveResult.created) createdPaths.push(archiveResult.entry.pathname);
      const assets: H5PBlobManifestEntry[] = [];
      const seen = new Set<string>();
      for (const asset of input.assets) {
        if (!asset.path || asset.path.length > 512 || asset.path.startsWith('/') || asset.path.includes('\\')
          || asset.path.includes('\0') || asset.path.split('/').some(part => !part || part === '.' || part === '..' || part.includes(':'))
          || seen.has(asset.path) || !Buffer.isBuffer(asset.bytes) || asset.bytes.length > 50 * 1024 * 1024) {
          throw new Error('invalid_h5p_blob_asset');
        }
        seen.add(asset.path);
        const result = await this.putVerified(prefix + 'assets/' + asset.path, asset.bytes, asset.contentType, prefix);
        if (result.created) createdPaths.push(result.entry.pathname);
        assets.push(result.entry);
      }
      const manifestPathname = prefix + 'manifest.json';
      const manifestBody = Buffer.from(JSON.stringify({
        version: 1, storageKey: input.storageKey, package: archiveResult.entry, assets,
      }), 'utf8');
      const manifestResult = await this.putVerified(manifestPathname, manifestBody, 'application/json', prefix);
      if (manifestResult.created) createdPaths.push(manifestPathname);
      return {
        manifest: {
          version: 1, storageKey: input.storageKey,
          package: archiveResult.entry, assets,
          manifestPathname, manifestSha256: manifestResult.entry.sha256,
        },
        createdPaths,
      };
    } catch (error) {
      await this.removeCreated(createdPaths).catch(() => undefined);
      throw error;
    }
  }

  async readVerified(pathname: string, expectedSha256: string, expectedBytes?: number): Promise<{ bytes: Buffer; contentType: string } | null> {
    if (!SHA256.test(expectedSha256)) throw new Error('invalid_h5p_blob_hash');
    const result = await this.client.get(pathname, { access: 'private' });
    if (!result || result.statusCode === 404) return null;
    if (result.statusCode !== 200) throw new Error('h5p_blob_read_failed');
    const bytes = await streamToBuffer(result.stream);
    if ((expectedBytes !== undefined && bytes.length !== expectedBytes) || digest(bytes) !== expectedSha256) {
      throw new Error('h5p_blob_integrity_mismatch');
    }
    return { bytes, contentType: result.blob?.contentType ?? 'application/octet-stream' };
  }


  async readManifest(storageKey: string): Promise<H5PBlobManifest | null> {
    const prefix = objectPrefix(storageKey);
    const pathname = prefix + 'manifest.json';
    const result = await this.client.get(pathname, { access: 'private' });
    if (!result || result.statusCode === 404) return null;
    if (result.statusCode !== 200) throw new Error('h5p_blob_manifest_read_failed');
    const bytes = await streamToBuffer(result.stream);
    let parsed: { version: 1; storageKey: string; package: H5PBlobManifestEntry; assets: H5PBlobManifestEntry[] };
    try { parsed = JSON.parse(bytes.toString('utf8')); } catch { throw new Error('h5p_blob_manifest_invalid'); }
    if (parsed.version !== 1 || parsed.storageKey !== storageKey || !Array.isArray(parsed.assets)
      || parsed.package?.pathname !== prefix + 'package.h5p' || !SHA256.test(parsed.package?.sha256 ?? '')
      || !Number.isInteger(parsed.package?.bytes) || parsed.assets.some(item =>
        !item || typeof item.pathname !== 'string' || !item.pathname.startsWith(prefix + 'assets/')
        || !SHA256.test(item.sha256) || !Number.isInteger(item.bytes) || item.bytes < 0
        || typeof item.contentType !== 'string')) throw new Error('h5p_blob_manifest_invalid');
    return {
      ...parsed, manifestPathname: pathname, manifestSha256: digest(bytes),
    };
  }

  async readManifestAsset(storageKey: string, relativePath: string): Promise<{ bytes: Buffer; contentType: string } | null> {
    const manifest = await this.readManifest(storageKey);
    if (!manifest) return null;
    if (!relativePath || relativePath.length > 512 || relativePath.startsWith('/') || relativePath.includes('\\')
      || relativePath.includes('\0') || relativePath.split('/').some(part => !part || part === '.' || part === '..' || part.includes(':'))) {
      throw new Error('invalid_h5p_blob_asset_path');
    }
    const entry = manifest.assets.find(item => item.pathname === objectPrefix(storageKey) + 'assets/' + relativePath);
    if (!entry) return null;
    return this.readVerified(entry.pathname, entry.sha256, entry.bytes);
  }

  async removeCreated(pathnames: string[]): Promise<void> {
    const safe = [...new Set(pathnames)];
    for (const pathname of safe) {
      const match = /^h5p\/[0-9a-f-]{36}\/[a-f0-9]{64}\/(?:package\.h5p|manifest\.json|assets\/.+)$/i.test(pathname);
      if (!match || pathname.includes('..') || pathname.includes('\\')) throw new Error('invalid_h5p_blob_cleanup_path');
    }
    if (safe.length) await this.client.del(safe);
  }

  /** Returns old, unreferenced objects for operator review; never deletes automatically. */
  async findOrphanCandidates(prefix: string, referencedPathnames: ReadonlySet<string>, olderThan: Date): Promise<string[]> {
    if (!prefix.startsWith('h5p/') || prefix.includes('..') || prefix.includes('\\')) throw new Error('invalid_h5p_blob_prefix');
    const candidates: string[] = [];
    let cursor: string | undefined;
    do {
      const page = await this.client.list({ prefix, limit: 1000, ...(cursor ? { cursor } : {}) });
      for (const item of page.blobs) {
        if (referencedPathnames.has(item.pathname)) continue;
        const uploadedAt = item.uploadedAt ? new Date(item.uploadedAt) : null;
        if (uploadedAt && Number.isFinite(uploadedAt.getTime()) && uploadedAt < olderThan) candidates.push(item.pathname);
      }
      if (page.hasMore && !page.cursor) throw new Error('h5p_blob_list_pagination_invalid');
      cursor = page.hasMore ? page.cursor : undefined;
    } while (cursor);
    return candidates;
  }
}

/** Production SDK binding. Requires a private store connected through Vercel OIDC or a server-only read/write token. */
export async function createVercelPrivateBlobStore(): Promise<H5PPrivateBlobStore> {
  const oidcReady = Boolean(process.env.VERCEL_OIDC_TOKEN && process.env.BLOB_STORE_ID);
  const tokenReady = Boolean(process.env.BLOB_READ_WRITE_TOKEN);
  if (!oidcReady && !tokenReady) {
    throw new Error('h5p_private_blob_credentials_missing');
  }
  const sdk = await import('@vercel/blob');
  return new H5PPrivateBlobStore({
    put: sdk.put as unknown as PrivateBlobClient['put'],
    get: sdk.get as unknown as PrivateBlobClient['get'],
    list: sdk.list as unknown as PrivateBlobClient['list'],
    del: sdk.del as unknown as PrivateBlobClient['del'],
  });
}

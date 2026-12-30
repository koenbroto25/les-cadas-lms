import { createHash } from 'node:crypto';
import { execFile } from 'node:child_process';
import { mkdir, mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { extname, join, relative, resolve, sep } from 'node:path';
import type { AuthUser } from './auth';
import type { PoolClient } from 'pg';
import { withUserContext } from './db';
import { H5PPrivateBlobStore, createVercelPrivateBlobStore, type H5PBlobManifest } from './h5p-blob-store';

export const MAX_H5P_PACKAGE_BYTES = 20 * 1024 * 1024;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const STORAGE_KEY = /^[0-9a-f-]{36}\/[a-f0-9]{64}$/i;

export type H5PPackageMetadata = {
  title: string; mainLibrary: string; mainLibraryVersion: string;
  libraryCount: number; fileCount: number; uncompressedBytes: number;
};
export type StoredH5PPackage = { storageKey: string; sha256: string; metadata: H5PPackageMetadata; created: boolean; storageBackend?: 'neon_bytea' | 'vercel_blob'; storageObjectPrefix?: string; storageManifest?: H5PBlobManifest; createdPaths?: string[] };
export type H5PAsset = { bytes: Buffer; contentType: string };
export type PreparedH5PPackage = {
  storageKey: string;
  sha256: string;
  metadata: H5PPackageMetadata;
  persist(client: PoolClient): Promise<StoredH5PPackage>;
};
export interface H5PPackageStorage {
  save(materialId: string, archive: Buffer, actor: AuthUser): Promise<StoredH5PPackage>;
  prepare?(materialId: string, archive: Buffer, actor: AuthUser): Promise<PreparedH5PPackage>;
  readAsset(storageKey: string, relativePath: string, actor: AuthUser): Promise<H5PAsset | null>;
  remove(storageKey: string, createdPaths?: string[]): Promise<void>;
}

function findPython(): string {
  if (process.env.PYTHON_BIN) return process.env.PYTHON_BIN;
  for (const candidate of ['python3', 'python', 'py']) {
    try {
      const { execFileSync } = require('node:child_process');
      execFileSync(candidate, ['--version'], { encoding: 'utf8', stdio: 'pipe' });
      return candidate;
    } catch {
      // continue to next candidate
    }
  }
  return 'python3';
}

function runPython(script: string, args: string[]): Promise<string> {
  return new Promise((resolveOutput, reject) => {
    execFile(findPython(), [script, ...args], {
      timeout: 20000, maxBuffer: 1024 * 1024,
    }, (error, stdout, stderr) => {
      if (error) {
        const output = String(stderr || stdout || '').trim();
        const finalLine = output.split(/\r?\n/).at(-1) ?? '';
        let code = 'validation_failed';
        try {
          const parsed = JSON.parse(finalLine) as { status?: unknown; error?: unknown };
          if (parsed.status === 'invalid' && typeof parsed.error === 'string'
            && /^[a-z0-9_]{1,64}$/.test(parsed.error)) code = parsed.error;
        } catch {
          // Never return raw validator output, filesystem paths, or process diagnostics.
        }
        reject(new Error('h5p_package_invalid:' + code));
        return;
      }
      resolveOutput(String(stdout));
    });
  });
}

export function normalizeH5PAssetPath(input: string): string {
  if (!input || input.length > 512 || input.includes('\\') || input.includes('\0')) {
    throw new Error('invalid_h5p_storage_path');
  }
  const segments = input.split('/');
  if (input.startsWith('/') || segments.some(part => !part || part === '.' || part === '..' || part.includes(':'))) {
    throw new Error('invalid_h5p_storage_path');
  }
  return segments.join('/');
}

export function h5pContentType(path: string): string {
  switch (extname(path).toLowerCase()) {
    case '.js': case '.mjs': return 'application/javascript';
    case '.json': return 'application/json';
    case '.xml': return 'application/xml';
    case '.woff': return 'font/woff';
    case '.woff2': return 'font/woff2';
    case '.gif': return 'image/gif';
    case '.jpg': case '.jpeg': return 'image/jpeg';
    case '.png': return 'image/png';
    case '.svg': return 'image/svg+xml';
    case '.webp': return 'image/webp';
    case '.css': return 'text/css';
    case '.html': case '.htm': return 'text/html';
    case '.txt': return 'text/plain';
    default: return 'application/octet-stream';
  }
}

async function collectAssetFiles(root: string, directory = root): Promise<Array<{ path: string; bytes: Buffer; contentType: string; sha256: string }>> {
  const entries = await readdir(directory, { withFileTypes: true });
  const result: Array<{ path: string; bytes: Buffer; contentType: string; sha256: string }> = [];
  for (const entry of entries) {
    const absolute = join(directory, entry.name);
    if (entry.isSymbolicLink()) throw new Error('h5p_package_invalid:symlink_not_supported');
    if (entry.isDirectory()) {
      result.push(...await collectAssetFiles(root, absolute));
      continue;
    }
    if (!entry.isFile()) continue;
    const assetPath = normalizeH5PAssetPath(relative(root, absolute).split(sep).join('/'));
    const bytes = await readFile(absolute);
    if (bytes.length > 50 * 1024 * 1024) throw new Error('h5p_package_invalid:asset_too_large');
    result.push({
      path: assetPath, bytes, contentType: h5pContentType(assetPath),
      sha256: createHash('sha256').update(bytes).digest('hex'),
    });
  }
  return result;
}

export class NeonH5PPackageStorage implements H5PPackageStorage {
  async prepare(materialId: string, archive: Buffer, actor: AuthUser): Promise<PreparedH5PPackage> {
    if (!UUID.test(materialId)) throw new Error('invalid_material_id');
    if (!Buffer.isBuffer(archive) || archive.length === 0 || archive.length > MAX_H5P_PACKAGE_BYTES) {
      throw new Error('h5p_archive_size_invalid');
    }
    const stage = await mkdtemp(join(tmpdir(), 'les-cadas-h5p-'));
    try {
      const archivePath = join(stage, 'package.h5p');
      const extractedPath = join(stage, 'content');
      await writeFile(archivePath, archive, { flag: 'wx' });
      const scripts = join(__dirname, '../scripts');
      const validated = await runPython(join(scripts, 'validate_h5p_packages.py'), [archivePath]);
      const parsed = JSON.parse(validated.trim().split('\n').at(-1) ?? '{}') as H5PPackageMetadata & { status?: string };
      if (parsed.status !== 'valid' || typeof parsed.title !== 'string' || typeof parsed.mainLibrary !== 'string'
        || typeof parsed.mainLibraryVersion !== 'string') throw new Error('h5p_package_invalid:metadata_missing');
      await runPython(join(scripts, 'extract_h5p_package.py'), [archivePath, extractedPath]);
      const assets = await collectAssetFiles(extractedPath);
      if (assets.length === 0) throw new Error('h5p_package_invalid:assets_missing');
      const sha256 = createHash('sha256').update(archive).digest('hex');
      const storageKey = materialId + '/' + sha256;
      const metadata: H5PPackageMetadata = {
        title: parsed.title, mainLibrary: parsed.mainLibrary, mainLibraryVersion: parsed.mainLibraryVersion,
        libraryCount: parsed.libraryCount, fileCount: parsed.fileCount, uncompressedBytes: parsed.uncompressedBytes,
      };
      let persisted = false;
      return {
        storageKey, sha256, metadata,
        persist: async client => {
          if (persisted) throw new Error('h5p_package_already_persisted');
          persisted = true;
          const blob = await client.query(
            'INSERT INTO h5p_package_blobs (storage_key, material_id, package_sha256, package_archive, archive_bytes, uploaded_by) ' +
            'VALUES ($1,$2,$3,$4,$5,$6) ON CONFLICT (storage_key) DO NOTHING',
            [storageKey, materialId, sha256, archive, archive.length, actor.id],
          );
          const existing = await client.query(
            'SELECT archive_bytes, package_sha256 FROM h5p_package_blobs WHERE storage_key=$1',
            [storageKey],
          );
          if (!existing.rowCount || Number(existing.rows[0].archive_bytes) !== archive.length
            || existing.rows[0].package_sha256 !== sha256) {
            throw new Error('h5p_storage_integrity_conflict');
          }
          for (const asset of assets) {
            await client.query(
              'INSERT INTO h5p_package_assets (storage_key, asset_path, content_type, asset_bytes, asset_sha256) ' +
              'VALUES ($1,$2,$3,$4,$5) ON CONFLICT (storage_key, asset_path) DO NOTHING',
              [storageKey, asset.path, asset.contentType, asset.bytes, asset.sha256],
            );
            const storedAsset = await client.query(
              'SELECT asset_sha256 FROM h5p_package_assets WHERE storage_key=$1 AND asset_path=$2',
              [storageKey, asset.path],
            );
            if (!storedAsset.rowCount || storedAsset.rows[0].asset_sha256 !== asset.sha256) {
              throw new Error('h5p_storage_integrity_conflict');
            }
          }
          return { storageKey, sha256, created: (blob.rowCount ?? 0) > 0, metadata };
        },
      };
    } finally {
      await rm(stage, { recursive: true, force: true }).catch(() => undefined);
    }
  }

  async save(materialId: string, archive: Buffer, actor: AuthUser): Promise<StoredH5PPackage> {
    const prepared = await this.prepare(materialId, archive, actor);
    return withUserContext(actor, client => prepared.persist(client));
  }

  async readAsset(storageKey: string, relativePath: string, actor: AuthUser): Promise<H5PAsset | null> {
    if (!STORAGE_KEY.test(storageKey)) throw new Error('invalid_h5p_storage_key');
    const assetPath = normalizeH5PAssetPath(relativePath);
    return withUserContext(actor, async client => {
      const result = await client.query(
        'SELECT a.asset_bytes, a.content_type, a.asset_sha256 FROM h5p_package_assets a ' +
        'JOIN h5p_package_blobs b ON b.storage_key=a.storage_key ' +
        'WHERE a.storage_key=$1 AND a.asset_path=$2',
        [storageKey, assetPath],
      );
      const row = result.rows[0] as { asset_bytes: Buffer; content_type: string; asset_sha256: string } | undefined;
      if (!row) return null;
      const actualSha256 = createHash('sha256').update(row.asset_bytes).digest('hex');
      if (actualSha256 !== row.asset_sha256) throw new Error('h5p_storage_integrity_conflict');
      return { bytes: row.asset_bytes, contentType: row.content_type };
    });
  }

  // Neon storage rows are immutable to the runtime role. Failed transactions roll back
  // blob and asset inserts together with package metadata; no compensating delete is needed.
  async remove(_storageKey: string, _createdPaths?: string[]): Promise<void> { /* immutable by design */ }
}


/**
 * Private Blob package adapter. Validation/extraction is identical to the BYTEA
 * adapter; objects are staged and read-verified before the caller commits SQL metadata.
 * Rollback removes only paths created by this upload attempt.
 */
export class VercelBlobH5PPackageStorage extends NeonH5PPackageStorage {
  private blobStorePromise: Promise<H5PPrivateBlobStore> | null = null;

  private blobStore(): Promise<H5PPrivateBlobStore> {
    if (!this.blobStorePromise) this.blobStorePromise = createVercelPrivateBlobStore();
    return this.blobStorePromise;
  }

  override async prepare(materialId: string, archive: Buffer, _actor: AuthUser): Promise<PreparedH5PPackage> {
    if (!UUID.test(materialId)) throw new Error('invalid_material_id');
    if (!Buffer.isBuffer(archive) || archive.length === 0 || archive.length > MAX_H5P_PACKAGE_BYTES) {
      throw new Error('h5p_archive_size_invalid');
    }
    const stage = await mkdtemp(join(tmpdir(), 'les-cadas-h5p-'));
    try {
      const archivePath = join(stage, 'package.h5p');
      const extractedPath = join(stage, 'content');
      await writeFile(archivePath, archive, { flag: 'wx' });
      const scripts = join(__dirname, '../scripts');
      const validated = await runPython(join(scripts, 'validate_h5p_packages.py'), [archivePath]);
      const parsed = JSON.parse(validated.trim().split('\n').at(-1) ?? '{}') as H5PPackageMetadata & { status?: string };
      if (parsed.status !== 'valid' || typeof parsed.title !== 'string' || typeof parsed.mainLibrary !== 'string'
        || typeof parsed.mainLibraryVersion !== 'string') throw new Error('h5p_package_invalid:metadata_missing');
      await runPython(join(scripts, 'extract_h5p_package.py'), [archivePath, extractedPath]);
      const assets = await collectAssetFiles(extractedPath);
      if (assets.length === 0) throw new Error('h5p_package_invalid:assets_missing');
      const sha256 = createHash('sha256').update(archive).digest('hex');
      const storageKey = materialId + '/' + sha256;
      const metadata: H5PPackageMetadata = {
        title: parsed.title, mainLibrary: parsed.mainLibrary, mainLibraryVersion: parsed.mainLibraryVersion,
        libraryCount: parsed.libraryCount, fileCount: parsed.fileCount, uncompressedBytes: parsed.uncompressedBytes,
      };
      let persisted = false;
      return {
        storageKey, sha256, metadata,
        persist: async (_client: PoolClient) => {
          if (persisted) throw new Error('h5p_package_already_persisted');
          persisted = true;
          const staged = await (await this.blobStore()).stagePackage({
            storageKey, archive,
            assets: assets.map(asset => ({ path: asset.path, bytes: asset.bytes, contentType: asset.contentType })),
          });
          return {
            storageKey, sha256, metadata, created: staged.createdPaths.length > 0,
            storageBackend: 'vercel_blob', storageObjectPrefix: 'h5p/' + storageKey + '/',
            storageManifest: staged.manifest, createdPaths: staged.createdPaths,
          };
        },
      };
    } finally {
      await rm(stage, { recursive: true, force: true }).catch(() => undefined);
    }
  }

  override async readAsset(storageKey: string, relativePath: string, _actor: AuthUser): Promise<H5PAsset | null> {
    if (!STORAGE_KEY.test(storageKey)) throw new Error('invalid_h5p_storage_key');
    const assetPath = normalizeH5PAssetPath(relativePath);
    return (await this.blobStore()).readManifestAsset(storageKey, assetPath);
  }

  override async remove(_storageKey: string, createdPaths: string[] = []): Promise<void> {
    if (createdPaths.length) await (await this.blobStore()).removeCreated(createdPaths);
  }
}

export class FileSystemH5PPackageStorage implements H5PPackageStorage {
  private readonly root: string;
  constructor(root: string) { this.root = root; }

  async save(materialId: string, archive: Buffer, _actor?: AuthUser): Promise<StoredH5PPackage> {
    if (!UUID.test(materialId)) throw new Error('invalid_material_id');
    if (!Buffer.isBuffer(archive) || archive.length === 0 || archive.length > MAX_H5P_PACKAGE_BYTES) {
      throw new Error('h5p_archive_size_invalid');
    }
    await mkdir(this.root, { recursive: true });
    const stage = await mkdtemp(join(this.root, '.h5p-stage-'));
    try {
      const archivePath = join(stage, 'package.h5p');
      await writeFile(archivePath, archive, { flag: 'wx' });
      const scripts = join(__dirname, '../scripts');
      const validated = await runPython(join(scripts, 'validate_h5p_packages.py'), [archivePath]);
      const parsed = JSON.parse(validated.trim().split('\n').at(-1) ?? '{}') as H5PPackageMetadata & { status?: string };
      if (parsed.status !== 'valid') throw new Error('h5p_package_invalid:metadata_missing');
      const extractedPath = join(stage, 'content');
      await runPython(join(scripts, 'extract_h5p_package.py'), [archivePath, extractedPath]);
      const sha256 = createHash('sha256').update(archive).digest('hex');
      const storageKey = materialId + '/' + sha256;
      const { rename, stat } = await import('node:fs/promises');
      await mkdir(join(this.root, materialId), { recursive: true });
      const destination = join(this.root, storageKey);
      let created = true;
      try {
        await stat(destination);
        created = false;
        await rm(stage, { recursive: true, force: true });
      } catch (error) {
        if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
        await rename(stage, destination);
      }
      return { storageKey, sha256, created, metadata: {
        title: parsed.title, mainLibrary: parsed.mainLibrary, mainLibraryVersion: parsed.mainLibraryVersion,
        libraryCount: parsed.libraryCount, fileCount: parsed.fileCount, uncompressedBytes: parsed.uncompressedBytes,
      }};
    } catch (error) {
      await rm(stage, { recursive: true, force: true }).catch(() => undefined);
      throw error;
    }
  }

  async readAsset(storageKey: string, relativePath: string, _actor: AuthUser): Promise<H5PAsset | null> {
    if (!STORAGE_KEY.test(storageKey)) throw new Error('invalid_h5p_storage_key');
    const assetPath = normalizeH5PAssetPath(relativePath);
    const { readFile } = await import('node:fs/promises');
    const path = this.resolveFile(storageKey, assetPath);
    const bytes = await readFile(path).catch(() => null);
    return bytes ? { bytes, contentType: h5pContentType(assetPath) } : null;
  }

  resolveFile(storageKey: string, relativePath: string): string {
    if (!STORAGE_KEY.test(storageKey)) throw new Error('invalid_h5p_storage_key');
    const assetPath = normalizeH5PAssetPath(relativePath);
    const base = resolve(this.root, storageKey, 'content');
    const target = resolve(base, ...assetPath.split('/'));
    if (!target.startsWith(base + sep)) throw new Error('invalid_h5p_storage_path');
    return target;
  }

  async remove(storageKey: string, _createdPaths?: string[]): Promise<void> {
    if (!STORAGE_KEY.test(storageKey)) throw new Error('invalid_h5p_storage_key');
    await rm(join(this.root, storageKey), { recursive: true, force: true });
  }
}

export function getH5PPackageStorage(): H5PPackageStorage | null {
  if (process.env.H5P_STORAGE_BACKEND === 'vercel_blob') return new VercelBlobH5PPackageStorage();
  if (process.env.NODE_ENV === 'production') return new NeonH5PPackageStorage();
  const configured = process.env.H5P_STORAGE_DIR?.trim();
  return configured ? new FileSystemH5PPackageStorage(configured) : null;
}

import { createHash } from 'node:crypto';
import { execFile } from 'node:child_process';
import { mkdir, mkdtemp, rename, rm, stat, writeFile } from 'node:fs/promises';
import { dirname, resolve, sep } from 'node:path';

export const MAX_H5P_PACKAGE_BYTES = 20 * 1024 * 1024;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export type H5PPackageMetadata = {
  title: string; mainLibrary: string; mainLibraryVersion: string;
  libraryCount: number; fileCount: number; uncompressedBytes: number;
};
export type StoredH5PPackage = { storageKey: string; sha256: string; metadata: H5PPackageMetadata; created: boolean };
export interface H5PPackageStorage {
  save(materialId: string, archive: Buffer): Promise<StoredH5PPackage>;
  resolveFile(storageKey: string, relativePath: string): string;
  remove(storageKey: string): Promise<void>;
}

function runPython(script: string, args: string[]): Promise<string> {
  return new Promise((resolveOutput, reject) => {
    execFile(process.env.PYTHON_BIN || 'python3', [script, ...args], {
      timeout: 20000, maxBuffer: 1024 * 1024,
    }, (error, stdout, stderr) => {
      if (error) {
        const detail = String(stderr || stdout || '').trim().slice(0, 300);
        reject(new Error('h5p_package_invalid:' + (detail || 'validation_failed')));
        return;
      }
      resolveOutput(String(stdout));
    });
  });
}

export class FileSystemH5PPackageStorage implements H5PPackageStorage {
  private readonly root: string;
  constructor(root: string) { this.root = resolve(root); }

  async save(materialId: string, archive: Buffer): Promise<StoredH5PPackage> {
    if (!UUID.test(materialId)) throw new Error('invalid_material_id');
    if (!Buffer.isBuffer(archive) || archive.length === 0 || archive.length > MAX_H5P_PACKAGE_BYTES) {
      throw new Error('h5p_archive_size_invalid');
    }
    await mkdir(this.root, { recursive: true });
    const stage = await mkdtemp(resolve(this.root, '.h5p-stage-'));
    try {
      const archivePath = resolve(stage, 'package.h5p');
      await writeFile(archivePath, archive, { flag: 'wx' });
      const scripts = resolve(__dirname, '../scripts');
      const validated = await runPython(resolve(scripts, 'validate_h5p_packages.py'), [archivePath]);
      const parsed = JSON.parse(validated.trim().split('\n').at(-1) ?? '{}') as H5PPackageMetadata & { status?: string };
      if (parsed.status !== 'valid' || typeof parsed.title !== 'string' || typeof parsed.mainLibrary !== 'string'
        || typeof parsed.mainLibraryVersion !== 'string') throw new Error('h5p_package_invalid:metadata_missing');
      await runPython(resolve(scripts, 'extract_h5p_package.py'), [archivePath, resolve(stage, 'content')]);
      const sha256 = createHash('sha256').update(archive).digest('hex');
      const storageKey = materialId + '/' + sha256;
      const destination = resolve(this.root, storageKey);
      await mkdir(dirname(destination), { recursive: true });
      let created = true;
      try {
        await stat(destination);
        created = false;
        await rm(stage, { recursive: true, force: true });
      } catch (error) {
        if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
        await rename(stage, destination);
      }
      return {
        storageKey, sha256, created,
        metadata: {
          title: parsed.title, mainLibrary: parsed.mainLibrary, mainLibraryVersion: parsed.mainLibraryVersion,
          libraryCount: parsed.libraryCount, fileCount: parsed.fileCount, uncompressedBytes: parsed.uncompressedBytes,
        },
      };
    } catch (error) {
      await rm(stage, { recursive: true, force: true }).catch(() => undefined);
      throw error;
    }
  }

  resolveFile(storageKey: string, relativePath: string): string {
    if (!/^[0-9a-f-]{36}\/[a-f0-9]{64}$/i.test(storageKey) || !relativePath || relativePath.length > 512) {
      throw new Error('invalid_h5p_storage_path');
    }
    const normalized = relativePath.replace(/\\/g, '/');
    const segments = normalized.split('/');
    if (normalized.startsWith('/') || segments.some(part => !part || part === '.' || part === '..' || part.includes('\0') || part.includes(':'))) {
      throw new Error('invalid_h5p_storage_path');
    }
    const base = resolve(this.root, storageKey, 'content');
    const target = resolve(base, ...segments);
    if (!target.startsWith(base + sep)) throw new Error('invalid_h5p_storage_path');
    return target;
  }

  async remove(storageKey: string): Promise<void> {
    if (!/^[0-9a-f-]{36}\/[a-f0-9]{64}$/i.test(storageKey)) throw new Error('invalid_h5p_storage_key');
    await rm(resolve(this.root, storageKey), { recursive: true, force: true });
  }
}

export function getH5PPackageStorage(): H5PPackageStorage | null {
  // Production must never write H5P packages to an ephemeral/container filesystem.
  // Neon-backed storage is the approved design; until its adapter/schema are active, fail closed.
  if (process.env.NODE_ENV === 'production') return null;
  const configured = process.env.H5P_STORAGE_DIR?.trim();
  return configured ? new FileSystemH5PPackageStorage(configured) : null;
}

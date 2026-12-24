const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { FileSystemH5PPackageStorage } = require('../dist/h5p-storage.js');

const temporary = fs.mkdtempSync(path.join(os.tmpdir(), 'les-cadas-h5p-storage-'));
const fixtureDir = path.join(temporary, 'fixtures');
fs.mkdirSync(fixtureDir, { recursive: true });
const build = spawnSync(process.env.PYTHON_BIN || 'python3', [
  path.join(__dirname, '../scripts/build_h5p_test_fixtures.py'), '--output', fixtureDir,
], { encoding: 'utf8' });
if (build.status !== 0) throw new Error(build.stderr || 'Could not build H5P test fixture.');
const packageBytes = fs.readFileSync(path.join(fixtureDir, 'sd-mathematics.h5p'));
const storage = new FileSystemH5PPackageStorage(path.join(temporary, 'persistent-store'));
const materialId = '00000000-0000-4000-8000-000000000005';

test('stores validated H5P packages atomically with checksum and safe extracted assets', async () => {
  const first = await storage.save(materialId, packageBytes);
  assert.equal(first.created, true);
  assert.match(first.sha256, /^[a-f0-9]{64}$/);
  assert.equal(first.metadata.mainLibrary, 'H5P.LesCadasQuiz');
  assert.equal(first.metadata.mainLibraryVersion, '1.0');
  const manifestPath = storage.resolveFile(first.storageKey, 'h5p.json');
  assert.equal(JSON.parse(fs.readFileSync(manifestPath, 'utf8')).mainLibrary, 'H5P.LesCadasQuiz');
  assert.throws(() => storage.resolveFile(first.storageKey, '../escape.txt'), /invalid_h5p_storage_path/);
  assert.throws(() => storage.resolveFile(first.storageKey, '/etc/passwd'), /invalid_h5p_storage_path/);
  const duplicate = await storage.save(materialId, packageBytes);
  assert.equal(duplicate.created, false);
  assert.equal(duplicate.storageKey, first.storageKey);
  await storage.remove(first.storageKey);
  await assert.rejects(fs.promises.stat(manifestPath), { code: 'ENOENT' });
});

test('rejects malformed H5P archives before persisting content', async () => {
  await assert.rejects(storage.save(materialId, Buffer.from('not a zip archive')), /h5p_package_invalid/);
});

test.after(() => fs.rmSync(temporary, { recursive: true, force: true }));

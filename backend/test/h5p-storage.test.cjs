const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { FileSystemH5PPackageStorage } = require('../dist/h5p-storage.js');

function findPython() {
  if (process.env.PYTHON_BIN) return process.env.PYTHON_BIN;
  for (const candidate of ['python3', 'python', 'py']) {
    const check = spawnSync(candidate, ['--version'], { encoding: 'utf8' });
    if (check.status === 0) return candidate;
  }
  return 'python3';
}

const temporary = fs.mkdtempSync(path.join(os.tmpdir(), 'les-cadas-h5p-storage-'));
const fixtureDir = path.join(temporary, 'fixtures');
fs.mkdirSync(fixtureDir, { recursive: true });
const python = findPython();
const build = spawnSync(python, [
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
  await assert.rejects(storage.save(materialId, Buffer.from('not a zip archive')), /h5p_package_invalid:archive_invalid/);
});

test.after(() => fs.rmSync(temporary, { recursive: true, force: true }));


test('Neon H5P blobs, assets, package versions, active pointer and audit share one transaction', () => {
  const storageSource = fs.readFileSync(path.join(__dirname, '../src/h5p-storage.ts'), 'utf8');
  const learningSource = fs.readFileSync(path.join(__dirname, '../src/learning.ts'), 'utf8');
  assert.match(storageSource, /async prepare\(materialId: string, archive: Buffer, actor: AuthUser\)/);
  assert.match(storageSource, /persist: async client =>/);
  assert.match(storageSource, /INSERT INTO h5p_package_blobs[\s\S]*INSERT INTO h5p_package_assets/);
  assert.match(learningSource, /const prepared = packageStorage\.prepare[\s\S]*await packageStorage\.prepare\(materialId, archive, actor\(request\)\)/);
  const lock = learningSource.indexOf('FOR UPDATE OF lm');
  const persist = learningSource.indexOf('await prepared.persist(client)');
  const version = learningSource.indexOf('INSERT INTO h5p_package_versions', persist);
  const active = learningSource.indexOf('INSERT INTO h5p_packages', version);
  const material = learningSource.indexOf("UPDATE learning_materials SET content_kind='h5p'", active);
  const audit = learningSource.indexOf("'h5p.package_uploaded'", material);
  assert.ok(lock >= 0 && lock < persist, 'material must be locked before persisting the archive');
  assert.ok(persist < version && version < active && active < material && material < audit,
    'archive/assets, version, active package, material pointer and audit must run in one transaction');
  assert.match(learningSource, /h5p_material_not_found/);
  assert.match(learningSource, /validation:\s*\{\s*status: 'invalid',\s*code\s*\}/);
  assert.match(storageSource, /JSON\.parse\(finalLine\)/);
  assert.match(storageSource, /h5p_package_invalid:' \+ code/);
});


test('Neon asset reads verify the stored SHA-256 before serving bytes', () => {
  const source = fs.readFileSync(path.join(__dirname, '../src/h5p-storage.ts'), 'utf8');
  const readAsset = source.slice(source.indexOf('async readAsset('), source.indexOf('// Neon storage rows'));
  assert.match(readAsset, /asset_bytes, a\.content_type, a\.asset_sha256/);
  assert.match(readAsset, /createHash\('sha256'\)\.update\(row\.asset_bytes\)\.digest\('hex'\)/);
  assert.match(readAsset, /actualSha256 !== row\.asset_sha256/);
  assert.match(readAsset, /h5p_storage_integrity_conflict/);
});

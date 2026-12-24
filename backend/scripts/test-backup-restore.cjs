const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { Pool } = require('pg');

function run(command, args) {
  const result = spawnSync(command, args, { encoding: 'utf8', maxBuffer: 8 * 1024 * 1024 });
  if (result.status !== 0) throw new Error(command + ' failed: ' + String(result.stderr || result.stdout).slice(0, 2000));
  return result.stdout;
}
function localDatabaseUrl(value, expectedDatabase) {
  const parsed = new URL(value);
  if (!['localhost', '127.0.0.1', '::1'].includes(parsed.hostname)) throw new Error('Refusing backup/restore against a non-local host.');
  const database = decodeURIComponent(parsed.pathname.replace(/^\//, ''));
  if (expectedDatabase && database !== expectedDatabase) throw new Error('Unexpected local source database.');
  return parsed;
}
async function main() {
  if (!process.env.TEST_DATABASE_ADMIN_URL || !process.env.DATABASE_URL || !process.env.H5P_STORAGE_DIR) {
    throw new Error('Local admin/runtime PostgreSQL URLs and H5P_STORAGE_DIR are required.');
  }
  const adminUrl = localDatabaseUrl(process.env.TEST_DATABASE_ADMIN_URL, 'les_cadas_lms');
  const runtimeUrl = localDatabaseUrl(process.env.DATABASE_URL, 'les_cadas_lms');
  const storageDir = path.resolve(process.env.H5P_STORAGE_DIR);
  if (!fs.existsSync(storageDir)) throw new Error('H5P storage directory is missing.');
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'les-cadas-restore-'));
  const backupFile = path.join(temp, 'database.dump');
  const storageArchive = path.join(temp, 'h5p-storage.tar.gz');
  const restoredStorage = path.join(temp, 'restored-storage');
  const targetDb = 'les_cadas_restore_' + process.pid;
  const targetUrl = new URL(adminUrl.toString());
  targetUrl.pathname = '/' + targetDb;
  const restoredRuntimeUrl = new URL(runtimeUrl.toString());
  restoredRuntimeUrl.pathname = '/' + targetDb;
  const admin = new Pool({ connectionString: adminUrl.toString(), max: 1 });
  let databaseCreated = false;
  try {
    run('pg_dump', ['--format=custom', '--no-owner', '--file', backupFile, adminUrl.toString()]);
    assert.ok(fs.statSync(backupFile).size > 0, 'database backup archive must be non-empty');
    run('tar', ['-czf', storageArchive, '-C', storageDir, '.']);
    assert.ok(fs.statSync(storageArchive).size > 0, 'H5P storage archive must be non-empty');
    await admin.query('CREATE DATABASE "' + targetDb + '"');
    databaseCreated = true;
    run('pg_restore', ['--no-owner', '--exit-on-error', '--dbname', targetUrl.toString(), backupFile]);
    fs.mkdirSync(restoredStorage, { recursive: true });
    run('tar', ['-xzf', storageArchive, '-C', restoredStorage]);

    const restoredAdmin = new Pool({ connectionString: targetUrl.toString(), max: 1 });
    const restoredRuntime = new Pool({ connectionString: restoredRuntimeUrl.toString(), max: 1 });
    try {
      const migration = await restoredAdmin.query("SELECT version FROM schema_migrations WHERE version='005_h5p_package_versions'");
      assert.equal(migration.rowCount, 1, 'restored schema migration registry must include H5P version history');
      const rls = await restoredAdmin.query(
        "SELECT relname, relrowsecurity FROM pg_class WHERE relname = ANY($1::text[])",
        [['app_users', 'student_progress', 'h5p_package_versions']],
      );
      assert.equal(rls.rowCount, 3);
      assert.ok(rls.rows.every(row => row.relrowsecurity), 'restored protected tables must retain RLS');
      const packages = await restoredAdmin.query('SELECT storage_key, package_sha256 FROM h5p_packages');
      assert.ok(packages.rowCount > 0, 'synthetic integration H5P package must be in the backup');
      for (const item of packages.rows) {
        const packagePath = path.join(restoredStorage, item.storage_key, 'package.h5p');
        const manifestPath = path.join(restoredStorage, item.storage_key, 'content', 'h5p.json');
        assert.ok(fs.existsSync(packagePath), 'restored H5P archive must exist');
        assert.ok(fs.existsSync(manifestPath), 'restored H5P extracted assets must exist');
        const checksum = crypto.createHash('sha256').update(fs.readFileSync(packagePath)).digest('hex');
        assert.equal(checksum, item.package_sha256, 'restored package checksum must match database metadata');
      }
      const adminId = (await restoredAdmin.query("SELECT id FROM app_users WHERE role='admin' ORDER BY created_at LIMIT 1")).rows[0]?.id;
      assert.ok(adminId, 'restored synthetic Admin must exist');
      await restoredRuntime.query('BEGIN');
      try {
        await restoredRuntime.query("SELECT set_config('app.user_id',$1,true), set_config('app.user_role','admin',true)", [adminId]);
        const visibleUsers = await restoredRuntime.query('SELECT count(*)::int AS total FROM app_users');
        const visibleVersions = await restoredRuntime.query('SELECT count(*)::int AS total FROM h5p_package_versions');
        assert.ok(visibleUsers.rows[0].total > 0, 'runtime role must read Admin-scoped rows after restore');
        assert.ok(visibleVersions.rows[0].total > 0, 'runtime role must read package versions after restore');
      } finally { await restoredRuntime.query('ROLLBACK'); }
      process.stdout.write('PostgreSQL pg_dump/pg_restore + H5P storage restore + RLS/runtime checks: PASS\n');
    } finally {
      await restoredRuntime.end();
      await restoredAdmin.end();
    }
  } finally {
    if (databaseCreated) await admin.query('DROP DATABASE IF EXISTS "' + targetDb + '" WITH (FORCE)').catch(() => undefined);
    await admin.end();
    fs.rmSync(temp, { recursive: true, force: true });
  }
}
main().catch(error => { process.stderr.write(String(error.stack ?? error) + '\n'); process.exitCode = 1; });

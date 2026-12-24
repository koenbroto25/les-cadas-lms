const fs = require('node:fs');
const path = require('node:path');
const { Pool } = require('pg');

function assertLocalDevelopmentDatabase(connectionString) {
  if (!connectionString) throw new Error('DEV_DATABASE_ADMIN_URL is required.');
  const url = new URL(connectionString);
  const localHosts = new Set(['localhost', '127.0.0.1', '::1', '[::1]']);
  const database = decodeURIComponent(url.pathname.slice(1));
  if (!localHosts.has(url.hostname) || !/(?:_dev|_test)$/.test(database)) {
    throw new Error('Refusing to bootstrap: only localhost databases ending in _dev or _test are allowed.');
  }
  return database;
}

async function main() {
  const connectionString = process.env.DEV_DATABASE_ADMIN_URL;
  assertLocalDevelopmentDatabase(connectionString);
  const runtimePassword = process.env.DEV_RUNTIME_PASSWORD ?? '';
  if (runtimePassword.length < 12 || runtimePassword.length > 256) {
    throw new Error('Set DEV_RUNTIME_PASSWORD to a unique local runtime password of 12–256 characters.');
  }
  const pool = new Pool({ connectionString, max: 1, connectionTimeoutMillis: 5000 });
  const quoteLiteral = value => "'" + value.replace(/'/g, "''") + "'";
  try {
    const role = await pool.query("SELECT 1 FROM pg_roles WHERE rolname='les_cadas_runtime'");
    if (role.rowCount) {
      await pool.query('ALTER ROLE les_cadas_runtime LOGIN PASSWORD ' + quoteLiteral(runtimePassword));
    } else {
      await pool.query('CREATE ROLE les_cadas_runtime LOGIN PASSWORD ' + quoteLiteral(runtimePassword));
    }
    const migrations = [
      ['001_initial_lms_schema.sql', '001_initial_lms_schema'],
      ['002_auth_sessions_rls.sql', '002_auth_sessions_rls'],
      ['003_auth_session_lookup.sql', '003_auth_session_lookup'],
      ['004_self_service_password_change.sql', '004_self_service_password_change'],
      ['005_h5p_package_versions.sql', '005_h5p_package_versions'],
    ];
    for (const [filename, version] of migrations) {
      if (version !== '001_initial_lms_schema') {
        const applied = await pool.query('SELECT 1 FROM schema_migrations WHERE version=$1', [version]);
        if (applied.rowCount) continue;
      }
      const sql = fs.readFileSync(path.join(__dirname, '../../database/migrations', filename), 'utf8');
      await pool.query('BEGIN');
      try {
        await pool.query(sql);
        await pool.query('COMMIT');
      } catch (error) {
        await pool.query('ROLLBACK');
        throw new Error('Migration ' + filename + ' failed: ' + (error.message ?? error));
      }
    }
    await pool.query('GRANT CONNECT ON DATABASE ' + quoteIdentifier(assertLocalDevelopmentDatabase(connectionString)) + ' TO les_cadas_runtime');
    await pool.query('GRANT USAGE ON SCHEMA public TO les_cadas_runtime');
    await pool.query('GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO les_cadas_runtime');
    await pool.query('GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO les_cadas_runtime');
    await pool.query('ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO les_cadas_runtime');
    await pool.query('ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT USAGE, SELECT ON SEQUENCES TO les_cadas_runtime');
    process.stdout.write('Local schema bootstrap complete.\nSet backend DATABASE_URL to the les_cadas_runtime connection.\n');
  } finally {
    await pool.end();
  }
}

function quoteIdentifier(value) {
  return '"' + value.replace(/"/g, '""') + '"';
}

if (require.main === module) main().catch(error => {
  process.stderr.write(String(error.message ?? error) + '\n');
  process.exitCode = 1;
});

module.exports = { assertLocalDevelopmentDatabase };

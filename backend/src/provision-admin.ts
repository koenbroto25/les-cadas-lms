import { Pool } from 'pg';
import { hashPassword } from './security';

async function main(): Promise<void> {
  if (!process.argv.includes('--confirm-production')) {
    throw new Error('Refusing to run: pass --confirm-production after verifying the LES CADAS production main target.');
  }
  const connectionString = process.env.DATABASE_URL;
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const fullName = process.env.ADMIN_FULL_NAME?.trim();
  const password = process.env.ADMIN_PASSWORD;
  if (!connectionString || !email || !fullName || !password) {
    throw new Error('Set DATABASE_URL, ADMIN_EMAIL, ADMIN_FULL_NAME, and ADMIN_PASSWORD in the process environment.');
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) throw new Error('ADMIN_EMAIL is invalid.');
  if (fullName.length < 2 || fullName.length > 160) throw new Error('ADMIN_FULL_NAME must be 2–160 characters.');
  if (password.length < 12 || password.length > 256) throw new Error('ADMIN_PASSWORD must be 12–256 characters.');

  const pool = new Pool({ connectionString, max: 1, connectionTimeoutMillis: 5000 });
  const client = await pool.connect();
  try {
    const target = await client.query('SELECT current_database() AS database_name, current_user AS database_role');
    if (target.rows[0]?.database_name !== 'les_cadas_lms') throw new Error('Wrong database: expected les_cadas_lms.');
    if (target.rows[0]?.database_role === 'les_cadas_runtime') throw new Error('Use a one-time privileged provisioning connection, never the runtime role.');
    await client.query('BEGIN');
    await client.query("SELECT pg_advisory_xact_lock(hashtext('les-cadas-first-admin'))");
    const existing = await client.query("SELECT count(*)::int AS count FROM app_users WHERE role = 'admin'");
    if (existing.rows[0]?.count !== 0) throw new Error('An admin account already exists; bootstrap is strictly one-time.');
    const passwordHash = await hashPassword(password);
    await client.query(
      "INSERT INTO app_users (email, full_name, password_hash, role, is_active) VALUES ($1, $2, $3, 'admin', true)",
      [email, fullName, passwordHash],
    );
    await client.query('COMMIT');
    process.stdout.write('First LES CADAS Admin provisioned successfully. Remove bootstrap environment variables now.\n');
  } catch (error) {
    await client.query('ROLLBACK').catch(() => undefined);
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}

main().catch(error => {
  process.stderr.write(`Admin provisioning failed: ${error instanceof Error ? error.message : 'unknown error'}\n`);
  process.exitCode = 1;
});

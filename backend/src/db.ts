import { Pool, type PoolClient } from 'pg';
import type { AuthUser } from './auth';

const connectionString = process.env.DATABASE_URL;
export let pool = connectionString
  ? new Pool({ connectionString, max: 5, connectionTimeoutMillis: 5000, idleTimeoutMillis: 10000, ssl: process.env.DATABASE_SSL === 'disable' ? false : undefined })
  : null;

export async function checkDatabase(): Promise<boolean> {
  if (!pool) return false;
  await pool.query('SELECT 1');
  return true;
}

/** Runs application queries with transaction-local identity settings consumed by PostgreSQL RLS policies. */
async function withContext<T>(user: AuthUser, contextRole: string, work: (client: PoolClient) => Promise<T>): Promise<T> {
  if (!pool) throw new Error('Database is not configured');
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    // The DATABASE_URL login is a privileged owner/BYPASSRLS role used only to
    // establish connections and call narrow auth SECURITY DEFINER functions.
    // All request-scoped SQL must execute as the non-BYPASSRLS runtime role.
    await client.query('SET LOCAL ROLE les_cadas_runtime');
    await client.query("SELECT set_config('app.user_id', $1, true), set_config('app.user_role', $2, true)", [user.id, contextRole]);
    const result = await work(client);
    await client.query('COMMIT');
    return result;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

/** Trusted server-only context for validated activity ingestion and progress projection. Never expose this to browser input. */
export function withUserContext<T>(user: AuthUser, work: (client: PoolClient) => Promise<T>): Promise<T> {
  return withContext(user, user.role, work);
}

export function withSystemUserContext<T>(user: AuthUser, work: (client: PoolClient) => Promise<T>): Promise<T> {
  return withContext(user, 'system', work);
}


/** Test-only dependency injection for exercising real Express routes without a live database. */
export function setPoolForTests(testPool: Pool | null): void {
  if (process.env.NODE_ENV !== 'test') {
    throw new Error('setPoolForTests is available only when NODE_ENV=test');
  }
  pool = testPool;
}

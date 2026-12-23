import { Pool } from 'pg';

const connectionString = process.env.DATABASE_URL;
export const pool = connectionString
  ? new Pool({ connectionString, max: 5, connectionTimeoutMillis: 5000, idleTimeoutMillis: 10000 })
  : null;

export async function checkDatabase(): Promise<boolean> {
  if (!pool) return false;
  await pool.query('SELECT 1');
  return true;
}

export type RuntimeConfig = {
  port: number;
  production: boolean;
  databaseUrl: string | null;
};

export function resolveRuntimeConfig(env: NodeJS.ProcessEnv = process.env): RuntimeConfig {
  const rawPort = env.PORT ?? '3001';
  if (!/^\\d+$/.test(rawPort)) throw new Error('PORT must be an integer between 1 and 65535.');
  const port = Number(rawPort);
  if (!Number.isSafeInteger(port) || port < 1 || port > 65535) {
    throw new Error('PORT must be an integer between 1 and 65535.');
  }

  const production = env.NODE_ENV === 'production';
  const databaseUrl = env.DATABASE_URL?.trim() || null;
  if (production && !databaseUrl) {
    throw new Error('DATABASE_URL is required when NODE_ENV=production.');
  }
  if (databaseUrl) {
    let parsed: URL;
    try { parsed = new URL(databaseUrl); }
    catch { throw new Error('DATABASE_URL must be a valid PostgreSQL connection URL.'); }
    if (!['postgres:', 'postgresql:'].includes(parsed.protocol) || !parsed.hostname || parsed.pathname.length < 2) {
      throw new Error('DATABASE_URL must identify a PostgreSQL host and database.');
    }
  }
  return { port, production, databaseUrl };
}

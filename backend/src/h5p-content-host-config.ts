export type H5PContentHostConfig = {
  publicKey: string;
  parentOrigin: string;
  redisUrl: string;
  redisReadOnlyToken: string;
  signerUrl: URL;
  port: number;
};

/**
 * Resolve only the documented read-only revocation credential for the isolated
 * content host. Never fall back to the LMS read/write KV token.
 */
export function readH5PContentHostConfig(env: NodeJS.ProcessEnv): H5PContentHostConfig {
  const publicKey = env.H5P_GRANT_PUBLIC_KEY ?? '';
  const parentOrigin = env.H5P_PARENT_ORIGIN ?? '';
  const redisUrl = env.KV_REST_API_URL?.trim() || env.UPSTASH_REDIS_REST_URL?.trim() || '';
  const redisReadOnlyToken = env.KV_REST_API_READ_ONLY_TOKEN?.trim()
    || env.UPSTASH_REDIS_REST_READ_ONLY_TOKEN?.trim() || '';
  const signerValue = env.H5P_BLOB_SIGNER_URL ?? '';
  const port = Number(env.PORT ?? env.H5P_CONTENT_PORT ?? 8080);

  let signerUrl: URL;
  try { signerUrl = new URL(signerValue); } catch { throw new Error('h5p_blob_signer_url_invalid'); }

  if (publicKey.length < 80 || !parentOrigin || !redisUrl || !redisReadOnlyToken
    || signerUrl.protocol !== 'https:' || signerUrl.username || signerUrl.password
    || signerUrl.search || signerUrl.hash || !signerUrl.pathname.endsWith('/api/h5p/blob-read-url')
    || !Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('h5p_content_host_configuration_invalid');
  }

  return { publicKey, parentOrigin, redisUrl, redisReadOnlyToken, signerUrl, port };
}

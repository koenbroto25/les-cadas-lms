import { createHash } from 'node:crypto';
import { createH5PContentHost } from '../../backend/src/h5p-content-host';
import { UpstashH5PGrantRevocationReader } from '../../backend/src/h5p-grants';

type SignedAsset = {
  presignedUrl: string;
  pathname: string;
  sha256: string;
  bytes: number;
  contentType: string;
};

type VercelRequest = import('node:http').IncomingMessage & { query?: Record<string, string | string[]> };
type VercelResponse = import('node:http').ServerResponse;

let cachedHandler: ReturnType<typeof createH5PContentHost> | undefined;

function required(name: string): string {
  const value = process.env[name] ?? '';
  if (!value.trim()) throw new Error('h5p_content_host_configuration_invalid:' + name);
  return value;
}

function requiredFirst(primary: string, fallback: string): string {
  const value = process.env[primary]?.trim() || process.env[fallback]?.trim() || '';
  if (!value) throw new Error('h5p_content_host_configuration_invalid:' + primary);
  return value;
}

async function readSignedAsset(
  signerUrl: string,
  storageKey: string,
  assetPath: string,
  grantToken: string,
): Promise<{ bytes: Buffer; contentType: string } | null> {
  const response = await fetch(signerUrl, {
    method: 'POST',
    headers: {
      Authorization: 'Bearer ' + grantToken,
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({ assetPath }),
    signal: AbortSignal.timeout(5000),
  });
  if (response.status === 404) return null;
  if (response.status !== 200) throw new Error('h5p_blob_signer_unavailable');

  const signed = await response.json() as SignedAsset;
  const expectedPath = 'h5p/' + storageKey + '/assets/' + assetPath;
  if (signed.pathname !== expectedPath || !/^[a-f0-9]{64}$/i.test(signed.sha256)
    || !Number.isInteger(signed.bytes) || signed.bytes < 0 || signed.bytes > 50 * 1024 * 1024
    || typeof signed.contentType !== 'string' || signed.contentType.length > 128) {
    throw new Error('h5p_blob_signed_asset_invalid');
  }

  const url = new URL(signed.presignedUrl);
  let decodedPath = '';
  try { decodedPath = decodeURIComponent(url.pathname.replace(/^\\//, '')); } catch {
    throw new Error('h5p_blob_signed_url_invalid');
  }
  if (url.protocol !== 'https:' || !url.hostname.endsWith('.private.blob.vercel-storage.com')
    || url.username || url.password || url.hash || decodedPath !== expectedPath) {
    throw new Error('h5p_blob_signed_url_invalid');
  }

  const blobResponse = await fetch(url, {
    method: 'GET',
    redirect: 'error',
    signal: AbortSignal.timeout(7000),
  });
  if (!blobResponse.ok) throw new Error('h5p_blob_read_failed');
  const bytes = Buffer.from(await blobResponse.arrayBuffer());
  const actualHash = createHash('sha256').update(bytes).digest('hex');
  if (bytes.length !== signed.bytes || actualHash !== signed.sha256.toLowerCase()) {
    throw new Error('h5p_blob_integrity_mismatch');
  }
  return { bytes, contentType: signed.contentType };
}

function getHandler(): ReturnType<typeof createH5PContentHost> {
  if (cachedHandler) return cachedHandler;

  const publicKey = required('H5P_GRANT_PUBLIC_KEY');
  const parentOrigin = required('H5P_PARENT_ORIGIN');
  // Vercel Marketplace injects the canonical KV_* names. Keep legacy aliases
  // as a compatibility fallback for non-Vercel deployments.
  const redisUrl = requiredFirst('KV_REST_API_URL', 'UPSTASH_REDIS_REST_URL');
  const readOnlyToken = requiredFirst('KV_REST_API_READ_ONLY_TOKEN', 'UPSTASH_REDIS_REST_READ_ONLY_TOKEN');
  const signer = new URL(required('H5P_BLOB_SIGNER_URL'));

  if (signer.protocol !== 'https:' || signer.username || signer.password || signer.search || signer.hash
    || !signer.pathname.endsWith('/api/h5p/blob-read-url')) {
    throw new Error('h5p_blob_signer_url_invalid');
  }

  const revocations = new UpstashH5PGrantRevocationReader(redisUrl, readOnlyToken);
  cachedHandler = createH5PContentHost({
    publicKey,
    parentOrigin,
    isGrantRevoked: jti => revocations.isRevoked(jti),
    isReady: () => revocations.check(),
    readAsset: (storageKey, assetPath, grantToken) =>
      readSignedAsset(signer.toString(), storageKey, assetPath, grantToken),
  });
  return cachedHandler;
}

export default function handler(request: VercelRequest, response: VercelResponse): void {
  try {
    // Vercel forwards the full function URL (including /api/h5p) to a catch-all
    // function. The content-host router owns paths relative to its own origin.
    const routePrefix = '/api/h5p';
    const requestUrl = request.url ?? '/';
    if (requestUrl === routePrefix) request.url = '/';
    else if (requestUrl.startsWith(routePrefix + '/')) {
      request.url = requestUrl.slice(routePrefix.length);
    }
    getHandler()(request, response);
  } catch {
    response.statusCode = 503;
    response.setHeader('Cache-Control', 'no-store');
    response.setHeader('Content-Type', 'application/json; charset=utf-8');
    response.end(JSON.stringify({ status: 'not_ready' }));
  }
}

export const config = { maxDuration: 15 };

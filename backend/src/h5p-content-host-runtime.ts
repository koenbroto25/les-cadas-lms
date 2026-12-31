import { createHash } from 'node:crypto';
import { createServer } from 'node:http';
import { createH5PContentHost } from './h5p-content-host';
import { UpstashH5PGrantRevocationReader } from './h5p-grants';

type SignedAsset = { presignedUrl: string; pathname: string; sha256: string; bytes: number; contentType: string };

async function readSignedAsset(signerUrl: string, storageKey: string, assetPath: string, grantToken: string) {
  const response = await fetch(signerUrl, {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + grantToken, 'Content-Type': 'application/json', Accept: 'application/json' },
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
  try { decodedPath = decodeURIComponent(url.pathname.replace(/^\//, '')); } catch {
    throw new Error('h5p_blob_signed_url_invalid');
  }
  if (url.protocol !== 'https:' || !url.hostname.endsWith('.private.blob.vercel-storage.com')
    || url.username || url.password || url.hash || decodedPath !== expectedPath) {
    throw new Error('h5p_blob_signed_url_invalid');
  }
  const blobResponse = await fetch(url, { method: 'GET', redirect: 'error', signal: AbortSignal.timeout(7000) });
  if (!blobResponse.ok) throw new Error('h5p_blob_read_failed');
  const bytes = Buffer.from(await blobResponse.arrayBuffer());
  const actualHash = createHash('sha256').update(bytes).digest('hex');
  if (bytes.length !== signed.bytes || actualHash !== signed.sha256.toLowerCase()) {
    throw new Error('h5p_blob_integrity_mismatch');
  }
  return { bytes, contentType: signed.contentType };
}

async function main(): Promise<void> {
  const publicKey = process.env.H5P_GRANT_PUBLIC_KEY ?? '';
  const parentOrigin = process.env.H5P_PARENT_ORIGIN ?? '';
  const redisUrl = process.env.UPSTASH_REDIS_REST_URL ?? '';
  const redisToken = process.env.UPSTASH_REDIS_REST_READ_ONLY_TOKEN ?? '';
  const signerValue = process.env.H5P_BLOB_SIGNER_URL ?? '';
  const port = Number(process.env.PORT ?? process.env.H5P_CONTENT_PORT ?? 8080);
  let signerUrl: URL;
  try { signerUrl = new URL(signerValue); } catch { throw new Error('h5p_blob_signer_url_invalid'); }
  if (publicKey.length < 80 || !parentOrigin || !redisUrl || !redisToken
    || signerUrl.protocol !== 'https:' || signerUrl.username || signerUrl.password
    || signerUrl.search || signerUrl.hash || !signerUrl.pathname.endsWith('/api/h5p/blob-read-url')
    || !Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('h5p_content_host_configuration_invalid');
  }

  // This isolated process has no Blob SDK, Blob token, or write/list/delete capability.
  // The LMS signer returns a one-object GET-only URL with a maximum 30-second lifetime.
  const revocations = new UpstashH5PGrantRevocationReader(redisUrl, redisToken);
  const app = createH5PContentHost({
    publicKey, parentOrigin,
    isGrantRevoked: jti => revocations.isRevoked(jti),
    isReady: async () => revocations.check(),
    readAsset: (storageKey, assetPath, grantToken) => readSignedAsset(signerUrl.toString(), storageKey, assetPath, grantToken),
  });
  createServer(app).listen(port, '0.0.0.0', () => {
    process.stdout.write('H5P isolated content-host listening on port ' + port + '\n');
  });
}
void main().catch(error => {
  process.stderr.write((error instanceof Error ? error.message : 'h5p_content_host_start_failed') + '\n');
  process.exitCode = 1;
});

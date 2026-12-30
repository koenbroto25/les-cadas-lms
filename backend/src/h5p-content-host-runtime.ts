import { createServer } from 'node:http';
import { createH5PContentHost } from './h5p-content-host';
import { UpstashH5PGrantRevocations } from './h5p-grants';
import { createVercelPrivateBlobStore } from './h5p-blob-store';

async function main(): Promise<void> {
  const secret = process.env.H5P_GRANT_SECRET ?? '';
  const parentOrigin = process.env.H5P_PARENT_ORIGIN ?? '';
  const redisUrl = process.env.UPSTASH_REDIS_REST_URL ?? '';
  const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN ?? '';
  const port = Number(process.env.PORT ?? process.env.H5P_CONTENT_PORT ?? 8080);
  if (secret.length < 32 || !parentOrigin || !redisUrl || !redisToken
    || !Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('h5p_content_host_configuration_invalid');
  }

  // This process has no Neon/SQL dependency and receives read-only private Blob access.
  const [blobStore, revocations] = await Promise.all([
    createVercelPrivateBlobStore(),
    Promise.resolve(new UpstashH5PGrantRevocations(redisUrl, redisToken)),
  ]);
  const app = createH5PContentHost({
    secret,
    parentOrigin,
    isGrantRevoked: jti => revocations.isRevoked(jti),
    isReady: async () => revocations.check(),
    readAsset: (storageKey, assetPath) => blobStore.readManifestAsset(storageKey, assetPath),
  });
  createServer(app).listen(port, '0.0.0.0', () => {
    process.stdout.write('H5P isolated content-host listening on port ' + port + '\n');
  });
}

void main().catch(error => {
  process.stderr.write((error instanceof Error ? error.message : 'h5p_content_host_start_failed') + '\n');
  process.exitCode = 1;
});

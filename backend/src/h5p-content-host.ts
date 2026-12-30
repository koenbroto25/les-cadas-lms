import express, { type Express } from 'express';
import { verifyH5PGrant, LocalH5PGrantRevocations } from './h5p-grants';
import type { AuthUser } from './auth';

export type H5PContentAssetReader = (storageKey: string, assetPath: string) => Promise<{
  bytes: Buffer;
  contentType: string;
} | null>;

export type H5PContentHostOptions = {
  secret: string;
  parentOrigin: string;
  readAsset: H5PContentAssetReader;
  isRevoked?: (jti: string) => boolean;
  isGrantRevoked?: (jti: string) => Promise<boolean>;
};

const MIME = new Set([
  'application/javascript', 'application/json', 'application/xml',
  'font/woff', 'font/woff2', 'image/gif', 'image/jpeg', 'image/png',
  'image/svg+xml', 'image/webp', 'text/css', 'text/html', 'text/plain',
  'application/octet-stream',
]);

export function createH5PContentHost(options: H5PContentHostOptions): Express {
  if (options.secret.length < 32) throw new Error('h5p_content_host_secret_too_short');
  const parent = new URL(options.parentOrigin);
  if (parent.protocol !== 'https:' && parent.hostname !== '127.0.0.1' && parent.hostname !== 'localhost') {
    throw new Error('h5p_content_host_parent_origin_must_be_https');
  }
  if (parent.origin === 'null') throw new Error('h5p_content_host_parent_origin_invalid');

  const app = express();
  app.disable('x-powered-by');
  app.disable('etag');
  app.use((request, response, next) => {
    response.setHeader('X-Content-Type-Options', 'nosniff');
    response.setHeader('Referrer-Policy', 'no-referrer');
    response.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
    // Public, non-credentialed CORS is restricted to the one configured LMS origin.
    // No cookies or Authorization headers are accepted by this service.
    if (request.headers.origin === parent.origin) {
      response.setHeader('Access-Control-Allow-Origin', parent.origin);
      response.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
      response.setHeader('Access-Control-Allow-Headers', 'Accept, Content-Type');
    }
    response.setHeader('Vary', 'Origin');
    response.setHeader('Cache-Control', 'private, no-store, max-age=0');
    response.setHeader('Pragma', 'no-cache');
    response.setHeader('Content-Security-Policy',
      "default-src 'none'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline'; " +
      "img-src 'self' data: blob:; font-src 'self' data:; media-src 'self' blob:; connect-src 'self'; " +
      "frame-ancestors " + parent.origin + "; base-uri 'none'; form-action 'none'; object-src 'none'");
    response.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    next();
  });

  app.options(/^\/asset\/([^/]+)\/(.+)$/, (_request, response) => response.status(204).end());

  app.get('/health', (_request, response) => response.status(200).json({ status: 'ok', service: 'h5p-content-host' }));
  app.get('/ready', (_request, response) => response.status(200).json({ status: 'ready' }));

  app.get(/^\/asset\/([^/]+)\/(.+)$/, async (request, response) => {
    const token = request.params[0];
    const assetPath = request.params[1] ?? '';
    const grant = verifyH5PGrant(token, options.secret, {
      expectedAssetPath: assetPath,
      isRevoked: options.isRevoked,
    });
    if (!grant) {
      response.status(403).json({ error: 'h5p_grant_invalid_or_expired' });
      return;
    }
    try {
      if (options.isGrantRevoked && await options.isGrantRevoked(grant.jti)) {
        response.status(403).json({ error: 'h5p_grant_invalid_or_expired' });
        return;
      }
      const asset = await options.readAsset(grant.storageKey, assetPath);
      if (!asset) {
        response.status(404).json({ error: 'h5p_asset_not_found' });
        return;
      }
      const contentType = MIME.has(asset.contentType) ? asset.contentType : 'application/octet-stream';
      response.setHeader('Content-Type', contentType);
      response.status(200).send(asset.bytes);
    } catch {
      response.status(503).json({ error: 'h5p_asset_temporarily_unavailable' });
    }
  });

  app.use((_request, response) => response.status(404).json({ error: 'not_found' }));
  return app;
}

/** Standalone local-only runner. Production needs a shared storage and revocation adapter. */
if (require.main === module) {
  const root = process.env.H5P_STORAGE_DIR?.trim() ?? '';
  const secret = process.env.H5P_GRANT_SECRET ?? '';
  const parentOrigin = process.env.H5P_PARENT_ORIGIN ?? '';
  if (!root || secret.length < 32 || !parentOrigin) {
    throw new Error('Set H5P_STORAGE_DIR, H5P_GRANT_SECRET (32+ chars), and H5P_PARENT_ORIGIN');
  }
  // Load the filesystem adapter only for the standalone local runner. Keeping the
  // content-host factory importable without the LMS storage/DB module avoids coupling
  // the isolated service and browser harness to the LMS database runtime.
  const { FileSystemH5PPackageStorage } = require('./h5p-storage') as typeof import('./h5p-storage');
  const storage = new FileSystemH5PPackageStorage(root);
  const revocations = new LocalH5PGrantRevocations();
  const localActor: AuthUser = {
    id: '9f6b82a0-ff23-4bca-a4a8-73e7b12c5f01',
    email: 'h5p-content-host@local.invalid',
    fullName: 'Local H5P Content Host',
    role: 'student',
  };
  const app = createH5PContentHost({
    secret,
    parentOrigin,
    isRevoked: id => revocations.isRevoked(id),
    readAsset: async (storageKey, assetPath) => storage.readAsset(storageKey, assetPath, localActor),
  });
  const port = Number(process.env.H5P_CONTENT_PORT ?? 4179);
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('H5P_CONTENT_PORT_invalid');
  app.listen(port, '127.0.0.1', () => process.stdout.write('Local H5P content host listening on 127.0.0.1:' + port + '\n'));
}

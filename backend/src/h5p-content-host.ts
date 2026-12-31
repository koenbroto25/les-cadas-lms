import { createServer, type IncomingMessage, type ServerResponse } from 'node:http';
import { assertH5PGrantPublicKey, verifyH5PGrant, LocalH5PGrantRevocations } from './h5p-grants';
import type { AuthUser } from './auth';

export type H5PContentAssetReader = (storageKey: string, assetPath: string, grantToken: string) => Promise<{
  bytes: Buffer;
  contentType: string;
} | null>;

export type H5PContentHostOptions = {
  publicKey: string;
  parentOrigin: string;
  readAsset: H5PContentAssetReader;
  isRevoked?: (jti: string) => boolean;
  isGrantRevoked?: (jti: string) => Promise<boolean>;
  /** A dependency-aware readiness probe. Without one, readiness remains fail-closed. */
  isReady?: () => Promise<boolean>;
};

const MIME = new Set([
  'application/javascript', 'application/json', 'application/xml',
  'font/woff', 'font/woff2', 'image/gif', 'image/jpeg', 'image/png',
  'image/svg+xml', 'image/webp', 'text/css', 'text/html', 'text/plain',
  'application/octet-stream',
]);

function sendJson(response: ServerResponse, status: number, body: unknown): void {
  response.statusCode = status;
  response.setHeader('Content-Type', 'application/json; charset=utf-8');
  response.end(JSON.stringify(body));
}

/**
 * Native Node HTTP handler: importing the security boundary does not load Express
 * or its transitive dependency graph. The LMS may continue to use Express separately.
 */
export function createH5PContentHost(options: H5PContentHostOptions): (request: IncomingMessage, response: ServerResponse) => void {
  assertH5PGrantPublicKey(options.publicKey);
  const parent = new URL(options.parentOrigin);
  if (parent.protocol !== 'https:' && parent.hostname !== '127.0.0.1' && parent.hostname !== 'localhost') {
    throw new Error('h5p_content_host_parent_origin_must_be_https');
  }
  if (parent.origin === 'null') throw new Error('h5p_content_host_parent_origin_invalid');
  const revocationConfigured = options.isRevoked !== undefined || options.isGrantRevoked !== undefined;

  return (request, response) => {
    response.setHeader('X-Content-Type-Options', 'nosniff');
    response.setHeader('Referrer-Policy', 'no-referrer');
    response.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
    const origin = request.headers.origin;
    if (origin === parent.origin) {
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

    let pathname: string;
    try {
      pathname = new URL(request.url ?? '/', 'http://h5p-content-host.invalid').pathname;
    } catch {
      sendJson(response, 400, { error: 'invalid_request_path' });
      return;
    }

    if (request.method === 'OPTIONS') {
      const assetRoute = /^\/asset\/[^/]+\/.+$/.test(pathname);
      const requestedMethod = request.headers['access-control-request-method'];
      const requestedHeaders = (request.headers['access-control-request-headers'] ?? '')
        .split(',').map(value => value.trim().toLowerCase()).filter(Boolean);
      const headersAllowed = requestedHeaders.every(value => value === 'accept' || value === 'content-type');
      if (!assetRoute) {
        sendJson(response, 404, { error: 'not_found' });
        return;
      }
      if (origin !== parent.origin || requestedMethod !== 'GET' || !headersAllowed) {
        sendJson(response, 403, { error: 'cors_preflight_denied' });
        return;
      }
      response.statusCode = 204;
      response.end();
      return;
    }

    if (request.method === 'GET' && pathname === '/health') {
      sendJson(response, 200, { status: 'ok', service: 'h5p-content-host' });
      return;
    }
    if (request.method === 'GET' && pathname === '/ready') {
      void (async () => {
        try {
          const ready = revocationConfigured && options.isReady ? await options.isReady() : false;
          sendJson(response, ready ? 200 : 503, ready ? { status: 'ready' } : { status: 'not_ready' });
        } catch {
          sendJson(response, 503, { status: 'not_ready' });
        }
      })();
      return;
    }

    const match = request.method === 'GET' ? /^\/asset\/([^/]+)\/(.+)$/.exec(pathname) : null;
    if (!match) {
      sendJson(response, 404, { error: 'not_found' });
      return;
    }

    let token: string;
    try { token = decodeURIComponent(match[1]); }
    catch { sendJson(response, 403, { error: 'h5p_grant_invalid_or_expired' }); return; }
    const assetPath = match[2] ?? '';
    if (!revocationConfigured) {
      sendJson(response, 503, { error: 'h5p_revocation_store_unavailable' });
      return;
    }
    const grant = verifyH5PGrant(token, options.publicKey, {
      expectedAssetPath: assetPath,
      isRevoked: options.isRevoked,
    });
    if (!grant) {
      sendJson(response, 403, { error: 'h5p_grant_invalid_or_expired' });
      return;
    }

    void (async () => {
      try {
        if (options.isGrantRevoked && await options.isGrantRevoked(grant.jti)) {
          sendJson(response, 403, { error: 'h5p_grant_invalid_or_expired' });
          return;
        }
        const asset = await options.readAsset(grant.storageKey, assetPath, token);
        if (!asset) {
          sendJson(response, 404, { error: 'h5p_asset_not_found' });
          return;
        }
        response.setHeader('Content-Type', MIME.has(asset.contentType) ? asset.contentType : 'application/octet-stream');
        response.statusCode = 200;
        response.end(asset.bytes);
      } catch {
        if (!response.headersSent) sendJson(response, 503, { error: 'h5p_asset_temporarily_unavailable' });
        else response.destroy();
      }
    })();
  };
}

/** Standalone local-only runner. Production needs a shared storage and revocation adapter. */
if (require.main === module) {
  const root = process.env.H5P_STORAGE_DIR?.trim() ?? '';
  const publicKey = process.env.H5P_GRANT_PUBLIC_KEY ?? '';
  const parentOrigin = process.env.H5P_PARENT_ORIGIN ?? '';
  if (!root || publicKey.length < 80 || !parentOrigin) {
    throw new Error('Set H5P_STORAGE_DIR, H5P_GRANT_PUBLIC_KEY (Ed25519 public PEM), and H5P_PARENT_ORIGIN');
  }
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
    publicKey,
    parentOrigin,
    isRevoked: id => revocations.isRevoked(id),
    readAsset: async (storageKey, assetPath) => storage.readAsset(storageKey, assetPath, localActor),
  });
  const port = Number(process.env.H5P_CONTENT_PORT ?? 4179);
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('H5P_CONTENT_PORT_invalid');
  createServer(app).listen(port, '127.0.0.1', () => process.stdout.write('Local H5P content host listening on 127.0.0.1:' + port + '\n'));
}

import type { Request, Response, NextFunction, RequestHandler } from 'express';
import { verifyH5PGrant } from './h5p-grants';
import type { H5PBlobManifest } from './h5p-blob-store';

export type H5PBlobSignerDependencies = {
  publicKey: string;
  isGrantRevoked(jti: string): Promise<boolean>;
  readManifest(storageKey: string): Promise<H5PBlobManifest | null>;
  signReadUrl(pathname: string, validUntil: number): Promise<string>;
};

export function createH5PBlobSignerHandler(dependencies: H5PBlobSignerDependencies): RequestHandler {
  return (request: Request, response: Response, _next: NextFunction): void => {
    response.setHeader('Cache-Control', 'private, no-store, max-age=0');
    response.setHeader('Pragma', 'no-cache');
    response.setHeader('Referrer-Policy', 'no-referrer');
    void (async () => {
      const authorization = request.get('authorization') ?? '';
      const match = /^Bearer ([A-Za-z0-9._-]{1,4096})$/.exec(authorization);
      const assetPath = request.body?.assetPath;
      if (!match || typeof assetPath !== 'string' || assetPath.length > 512) {
        response.status(400).json({ error: 'h5p_blob_read_request_invalid' });
        return;
      }
      if (dependencies.publicKey.length < 80) {
        response.status(503).json({ error: 'h5p_blob_signer_not_configured' });
        return;
      }
      const grant = verifyH5PGrant(match[1], dependencies.publicKey, { expectedAssetPath: assetPath });
      if (!grant) {
        response.status(403).json({ error: 'h5p_grant_invalid_or_expired' });
        return;
      }
      try {
        if (await dependencies.isGrantRevoked(grant.jti)) {
          response.status(403).json({ error: 'h5p_grant_invalid_or_expired' });
          return;
        }
        const manifest = await dependencies.readManifest(grant.storageKey);
        if (!manifest || manifest.storageKey !== grant.storageKey) {
          response.status(404).json({ error: 'h5p_asset_not_found' });
          return;
        }
        const pathname = 'h5p/' + grant.storageKey + '/assets/' + assetPath;
        const entry = manifest.assets.find(item => item.pathname === pathname);
        if (!entry || !Number.isInteger(entry.bytes) || entry.bytes < 0 || entry.bytes > 50 * 1024 * 1024
          || !/^[a-f0-9]{64}$/i.test(entry.sha256) || typeof entry.contentType !== 'string') {
          response.status(404).json({ error: 'h5p_asset_not_found' });
          return;
        }
        const validUntil = Math.min(grant.expiresAt * 1000, Date.now() + 30_000);
        const presignedUrl = await dependencies.signReadUrl(pathname, validUntil);
        response.status(200).json({
          presignedUrl, pathname, sha256: entry.sha256, bytes: entry.bytes, contentType: entry.contentType,
        });
      } catch {
        response.status(503).json({ error: 'h5p_blob_signer_unavailable' });
      }
    })();
  };
}

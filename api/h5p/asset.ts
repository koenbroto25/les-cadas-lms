import type { IncomingMessage, ServerResponse } from 'node:http';
import contentHostHandler from '../[...path]';

type VercelRequest = IncomingMessage & {
  query?: Record<string, string | string[]>;
};

type VercelResponse = ServerResponse;

export default function handler(request: VercelRequest, response: VercelResponse): void {
  const value = request.query?.assetPath;
  if (typeof value !== 'string' || value.length === 0 || value.length > 4096) {
    response.statusCode = 400;
    response.setHeader('Cache-Control', 'no-store');
    response.setHeader('Content-Type', 'application/json; charset=utf-8');
    response.end(JSON.stringify({ error: 'invalid_asset_path' }));
    return;
  }

  const segments = value.split('/');
  if (segments.length < 2 || segments.some(segment =>
    segment.length === 0 || segment === '.' || segment === '..' ||
    segment.includes('\\') || segment.includes('\0') || segment.includes('?') || segment.includes('#')
  )) {
    response.statusCode = 400;
    response.setHeader('Cache-Control', 'no-store');
    response.setHeader('Content-Type', 'application/json; charset=utf-8');
    response.end(JSON.stringify({ error: 'invalid_asset_path' }));
    return;
  }

  request.url = '/api/h5p/asset/' + segments.map(segment => encodeURIComponent(segment)).join('/');
  contentHostHandler(request as IncomingMessage & { query?: Record<string, string | string[]> }, response);
}

export const config = { maxDuration: 15 };

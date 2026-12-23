import type { NextFunction, Request, Response } from 'express';

const SESSION_COOKIE = 'les_cadas_session';

export function isAllowedMutationOrigin(
  originHeader: string | undefined,
  requestHost: string | undefined,
  production: boolean,
): boolean {
  if (!originHeader || !requestHost) return false;
  let origin: URL;
  try { origin = new URL(originHeader); } catch { return false; }
  if (origin.username || origin.password || origin.origin === 'null') return false;
  const normalizedHost = requestHost.toLowerCase();
  if (production) return origin.protocol === 'https:' && origin.host.toLowerCase() === normalizedHost;
  // Vite's same-host development proxy uses a different local port from Express.
  return ['localhost', '127.0.0.1', '::1'].includes(origin.hostname)
    && ['localhost', '127.0.0.1', '::1'].includes(normalizedHost.split(':')[0])
    && ['http:', 'https:'].includes(origin.protocol);
}

export function sameOriginMutationGuard(request: Request, response: Response, next: NextFunction): void {
  if (['GET', 'HEAD', 'OPTIONS'].includes(request.method.toUpperCase())) { next(); return; }
  const origin = request.get('origin');
  const host = request.get('host');
  const hasSessionCookie = (request.headers.cookie ?? '').split(';')
    .some(part => part.trim().startsWith(`${SESSION_COOKIE}=`));

  // Browser form/fetch mutations carry Origin. Reject cookie-authenticated mutations
  // without it; non-browser bootstrap tooling may omit Origin when no session cookie exists.
  if (!origin && !hasSessionCookie) { next(); return; }
  if (!isAllowedMutationOrigin(origin, host, process.env.NODE_ENV === 'production')) {
    response.status(403).json({ error: 'origin_not_allowed' });
    return;
  }
  next();
}

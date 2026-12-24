import { Router, type Request, type Response, type NextFunction } from 'express';
import { pool, withUserContext } from './db';
import { createSessionToken, hashPassword, hashSessionToken, readCookie, verifyPassword } from './security';

export type AuthUser = { id: string; email: string; fullName: string; role: 'admin' | 'teacher' | 'student' };

declare global {
  namespace Express {
    interface Request { authUser?: AuthUser }
  }
}

const COOKIE_NAME = 'les_cadas_session';
const SESSION_DAYS = 7;
const isProduction = process.env.NODE_ENV === 'production';

function setSessionCookie(response: Response, token: string): void {
  response.cookie(COOKIE_NAME, token, {
    httpOnly: true,
    secure: isProduction,
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_DAYS * 24 * 60 * 60 * 1000,
  });
}

export const authRouter = Router();

authRouter.post('/login', async (request: Request, response: Response, next: NextFunction) => {
  try {
    if (!pool) return response.status(503).json({ error: 'database_unavailable' });
    const email = typeof request.body?.email === 'string' ? request.body.email.trim().toLowerCase() : '';
    const password = typeof request.body?.password === 'string' ? request.body.password : '';
    if (!email || !password || email.length > 254 || password.length > 256) {
      return response.status(400).json({ error: 'invalid_credentials_format' });
    }
    const result = await pool.query(
      'SELECT id, email, full_name, password_hash, role FROM app_auth_lookup_user($1)',
      [email],
    );
    const account = result.rows[0] as { id: string; email: string; full_name: string; password_hash: string; role: AuthUser['role'] } | undefined;
    const valid = account ? await verifyPassword(password, account.password_hash) : false;
    if (!account || !valid) return response.status(401).json({ error: 'invalid_email_or_password' });

    const token = createSessionToken();
    await pool.query('DELETE FROM app_sessions WHERE expires_at <= now()');
    const expiresAt = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);
    await pool.query(
      'INSERT INTO app_sessions (session_token_hash, user_id, expires_at) VALUES ($1, $2, $3)',
      [hashSessionToken(token), account.id, expiresAt],
    );
    setSessionCookie(response, token);
    return response.status(200).json({
      user: { id: account.id, email: account.email, fullName: account.full_name, role: account.role },
    });
  } catch (error) { return next(error); }
});

export async function requireAuth(request: Request, response: Response, next: NextFunction): Promise<void> {
  try {
    if (!pool) { response.status(503).json({ error: 'database_unavailable' }); return; }
    const token = readCookie(request.headers.cookie, COOKIE_NAME);
    if (!token || token.length > 128) { response.status(401).json({ error: 'authentication_required' }); return; }
    // app_users has RLS enabled. Resolve the session through the narrow SECURITY DEFINER
    // function instead of joining app_users without a transaction-local identity context.
    const result = await pool.query(
      'SELECT id, email, full_name, role FROM app_auth_lookup_session($1)',
      [hashSessionToken(token)],
    );
    const row = result.rows[0] as { id: string; email: string; full_name: string; role: AuthUser['role'] } | undefined;
    if (!row) { response.clearCookie(COOKIE_NAME, { path: '/' }); response.status(401).json({ error: 'session_expired' }); return; }
    request.authUser = { id: row.id, email: row.email, fullName: row.full_name, role: row.role };
    next();
  } catch { response.status(503).json({ error: 'authentication_unavailable' }); }
}


authRouter.post('/password/change', requireAuth, async (request: Request, response: Response, next: NextFunction) => {
  try {
    if (!pool || !request.authUser) return response.status(503).json({ error: 'database_unavailable' });
    const currentPassword = typeof request.body?.currentPassword === 'string' ? request.body.currentPassword : '';
    const newPassword = typeof request.body?.newPassword === 'string' ? request.body.newPassword : '';
    if (currentPassword.length < 1 || currentPassword.length > 256 || newPassword.length < 12 || newPassword.length > 256) {
      return response.status(400).json({ error: 'invalid_password_format' });
    }
    if (currentPassword === newPassword) return response.status(400).json({ error: 'password_must_change' });
    const accountResult = await pool.query(
      'SELECT password_hash FROM app_auth_lookup_user($1)',
      [request.authUser.email],
    );
    const account = accountResult.rows[0] as { password_hash: string } | undefined;
    if (!account || !(await verifyPassword(currentPassword, account.password_hash))) {
      return response.status(401).json({ error: 'current_password_incorrect' });
    }
    const token = readCookie(request.headers.cookie, COOKIE_NAME);
    if (!token || token.length > 128) return response.status(401).json({ error: 'session_expired' });
    const passwordHash = await hashPassword(newPassword);
    const changed = await withUserContext(request.authUser, async client => {
      const result = await client.query('SELECT app_auth_change_password($1, $2) AS changed', [request.authUser!.id, passwordHash]);
      if (result.rows[0]?.changed !== true) return false;
      await client.query(
        'DELETE FROM app_sessions WHERE user_id = $1 AND session_token_hash <> $2',
        [request.authUser!.id, hashSessionToken(token)],
      );
      return true;
    });
    if (!changed) return response.status(409).json({ error: 'password_change_not_applied' });
    return response.status(200).json({ status: 'password_changed', otherSessionsRevoked: true });
  } catch (error) { return next(error); }
});

authRouter.get('/me', requireAuth, (request, response) => response.json({ user: request.authUser }));

authRouter.post('/logout', async (request, response, next) => {
  try {
    const token = readCookie(request.headers.cookie, COOKIE_NAME);
    if (pool && token) await pool.query('DELETE FROM app_sessions WHERE session_token_hash = $1', [hashSessionToken(token)]);
    response.clearCookie(COOKIE_NAME, { httpOnly: true, secure: isProduction, sameSite: 'lax', path: '/' });
    response.status(204).end();
  } catch (error) { next(error); }
});

// Password helper is exported for the one-time, out-of-band admin provisioning script.
export { hashPassword };

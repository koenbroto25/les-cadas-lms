import { Router, type Request, type Response, type NextFunction } from 'express';
import { timingSafeEqual } from 'node:crypto';
import { pool, withUserContext } from './db';
import { createSessionToken, hashPassword, hashSessionToken, readCookie, verifyPassword } from './security';

export type AuthUser = { id: string; email: string; fullName: string; role: 'owner' | 'admin' | 'teacher' | 'student' | 'guardian' };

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
    let result;
    try {
      result = await pool.query(
        'SELECT id, email, full_name, password_hash, role FROM app_auth_lookup_user($1)',
        [email],
      );
    } catch (queryError) {
      return response.status(503).json({ error: 'database_unavailable' });
    }
    const account = result.rows[0] as { id: string; email: string; full_name: string; password_hash: string; role: AuthUser['role'] } | undefined;
    const valid = account ? await verifyPassword(password, account.password_hash) : false;
    if (!account || !valid) return response.status(401).json({ error: 'invalid_email_or_password' });

    const token = createSessionToken();
    const expiresAt = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);
    let created;
    try {
      created = await pool.query(
        'SELECT app_auth_create_session($1, $2, $3) AS created',
        [account.id, hashSessionToken(token), expiresAt],
      );
    } catch (queryError) {
      return response.status(503).json({ error: 'database_unavailable' });
    }
    if (created.rows[0]?.created !== true) return response.status(401).json({ error: 'account_inactive' });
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
    let result;
    try {
      result = await pool.query(
        'SELECT id, email, full_name, role FROM app_auth_lookup_session($1)',
        [hashSessionToken(token)],
      );
    } catch (queryError) {
      response.status(503).json({ error: 'authentication_unavailable' });
      return;
    }
    const row = result.rows[0] as { id: string; email: string; full_name: string; role: AuthUser['role'] } | undefined;
    if (!row) { response.clearCookie(COOKIE_NAME, { path: '/' }); response.status(401).json({ error: 'session_expired' }); return; }
    request.authUser = { id: row.id, email: row.email, fullName: row.full_name, role: row.role };
    next();
  } catch (error) { response.status(503).json({ error: 'authentication_unavailable' }); }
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
      const result = await client.query('SELECT app_auth_change_password($1, $2, $3) AS changed', [request.authUser!.id, passwordHash, hashSessionToken(token)]);
      if (result.rows[0]?.changed !== true) return false;
      return true;
    });
    if (!changed) return response.status(409).json({ error: 'password_change_not_applied' });
    return response.status(200).json({ status: 'password_changed', otherSessionsRevoked: true });
  } catch (error) { return next(error); }
});


function constantTimeSecretMatch(candidate: string, expected: string): boolean {
  const left = Buffer.from(candidate);
  const right = Buffer.from(expected);
  return left.length === right.length && left.length > 0 && timingSafeEqual(left, right);
}

authRouter.get('/admin/bootstrap/status', async (_request: Request, response: Response, next: NextFunction) => {
  try {
    if (!pool) return response.status(503).json({ error: 'database_unavailable' });
    const result = await pool.query('SELECT app_auth_admin_bootstrap_available() AS available');
    return response.status(200).json({ available: result.rows[0]?.available === true });
  } catch (error) { return next(error); }
});

authRouter.post('/admin/bootstrap', async (request: Request, response: Response, next: NextFunction) => {
  try {
    if (!pool) return response.status(503).json({ error: 'database_unavailable' });
    const expected = process.env.ADMIN_BOOTSTRAP_TOKEN ?? '';
    const supplied = typeof request.body?.bootstrapToken === 'string' ? request.body.bootstrapToken : '';
    if (expected.length < 32 || !constantTimeSecretMatch(supplied, expected)) {
      return response.status(403).json({ error: 'bootstrap_not_authorized' });
    }
    const email = typeof request.body?.email === 'string' ? request.body.email.trim().toLowerCase() : '';
    const fullName = typeof request.body?.fullName === 'string' ? request.body.fullName.trim() : '';
    const password = typeof request.body?.password === 'string' ? request.body.password : '';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254
        || fullName.length < 2 || fullName.length > 160
        || password.length < 12 || password.length > 256) {
      return response.status(400).json({ error: 'invalid_bootstrap_payload' });
    }
    const passwordHash = await hashPassword(password);
    const result = await pool.query(
      'SELECT app_auth_bootstrap_first_admin($1, $2, $3) AS created',
      [email, fullName, passwordHash],
    );
    if (result.rows[0]?.created !== true) return response.status(409).json({ error: 'admin_already_exists' });
    return response.status(201).json({ status: 'first_admin_created' });
  } catch (error) { return next(error); }
});

authRouter.post('/owner/bootstrap', async (request: Request, response: Response, next: NextFunction) => {
  try {
    if (!pool) return response.status(503).json({ error: 'database_unavailable' });
    const expected = process.env.OWNER_BOOTSTRAP_TOKEN ?? '';
    const supplied = typeof request.body?.bootstrapToken === 'string' ? request.body.bootstrapToken : '';
    if (expected.length < 32 || !constantTimeSecretMatch(supplied, expected)) {
      return response.status(403).json({ error: 'owner_bootstrap_not_authorized' });
    }
    const email = typeof request.body?.email === 'string' ? request.body.email.trim().toLowerCase() : '';
    const fullName = typeof request.body?.fullName === 'string' ? request.body.fullName.trim() : '';
    const password = typeof request.body?.password === 'string' ? request.body.password : '';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254
        || fullName.length < 2 || fullName.length > 160
        || password.length < 12 || password.length > 256) {
      return response.status(400).json({ error: 'invalid_owner_bootstrap_payload' });
    }
    const passwordHash = await hashPassword(password);
    const result = await pool.query(
      'SELECT public.app_auth_bootstrap_first_owner($1, $2, $3) AS created',
      [email, fullName, passwordHash],
    );
    if (result.rows[0]?.created !== true) return response.status(409).json({ error: 'owner_already_exists' });
    return response.status(201).json({ status: 'first_owner_created' });
  } catch (error) { return next(error); }
});

authRouter.post('/admin/password/forgot', async (request: Request, response: Response, next: NextFunction) => {
  try {
    if (!pool) return response.status(503).json({ error: 'database_unavailable' });
    const apiKey = process.env.RESEND_API_KEY ?? '';
    const from = process.env.AUTH_EMAIL_FROM ?? '';
    const baseUrl = process.env.APP_BASE_URL ?? '';
    if (!apiKey || !from || !/^https:\/\//.test(baseUrl)) {
      return response.status(503).json({ error: 'password_recovery_not_configured' });
    }
    const email = typeof request.body?.email === 'string' ? request.body.email.trim().toLowerCase() : '';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
      return response.status(400).json({ error: 'invalid_email' });
    }
    const token = createSessionToken();
    const expiresAt = new Date(Date.now() + 20 * 60 * 1000);
    const created = await pool.query(
      'SELECT app_auth_create_admin_password_reset($1, $2, $3) AS created',
      [email, hashSessionToken(token), expiresAt],
    );
    if (created.rows[0]?.created === true) {
      const resetUrl = new URL('/admin/reset-password', baseUrl);
      resetUrl.searchParams.set('token', token);
      const mail = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          from,
          to: [email],
          subject: 'Reset password Admin LES CADAS',
          html: `<p>Permintaan reset password Admin LES CADAS diterima.</p><p><a href="${resetUrl.toString()}">Buat password baru</a></p><p>Tautan berlaku 20 menit dan hanya dapat digunakan sekali. Jika Anda tidak meminta reset, abaikan email ini.</p>`,
        }),
      });
      if (!mail.ok) return response.status(503).json({ error: 'recovery_delivery_unavailable' });
    }
    return response.status(202).json({ status: 'if_account_exists_email_sent' });
  } catch (error) { return next(error); }
});

authRouter.post('/admin/password/reset', async (request: Request, response: Response, next: NextFunction) => {
  try {
    if (!pool) return response.status(503).json({ error: 'database_unavailable' });
    const token = typeof request.body?.token === 'string' ? request.body.token : '';
    const password = typeof request.body?.password === 'string' ? request.body.password : '';
    if (token.length < 32 || token.length > 128 || password.length < 12 || password.length > 256) {
      return response.status(400).json({ error: 'invalid_reset_payload' });
    }
    const passwordHash = await hashPassword(password);
    const result = await pool.query(
      'SELECT app_auth_consume_admin_password_reset($1, $2) AS changed',
      [hashSessionToken(token), passwordHash],
    );
    if (result.rows[0]?.changed !== true) return response.status(400).json({ error: 'reset_link_invalid_or_expired' });
    return response.status(200).json({ status: 'password_reset', sessionsRevoked: true });
  } catch (error) { return next(error); }
});

authRouter.get('/me', requireAuth, (request, response) => response.json({ user: request.authUser }));

authRouter.post('/logout', async (request, response, next) => {
  try {
    const token = readCookie(request.headers.cookie, COOKIE_NAME);
    if (pool && token) await pool.query('SELECT app_auth_delete_session($1)', [hashSessionToken(token)]);
    response.clearCookie(COOKIE_NAME, { httpOnly: true, secure: isProduction, sameSite: 'lax', path: '/' });
    response.status(204).end();
  } catch (error) { next(error); }
});

// Password helper is exported for the one-time, out-of-band admin provisioning script.
export { hashPassword };

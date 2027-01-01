import { Router, type RequestHandler } from 'express';
import { requireAuth } from './auth';
import { withUserContext } from './db';
import { hashPassword } from './security';
import { authorizeRole } from './authorization';

export const ownerRouter = Router();

const requireOwner: RequestHandler = (request, response, next) => {
  const decision = authorizeRole(request.authUser?.role, ['owner'], 'owner_required');
  if (decision.allowed === false) {
    response.status(decision.status).json({ error: decision.error });
    return;
  }
  next();
};

ownerRouter.use(requireAuth, requireOwner);

/** Aggregate-only governance overview; SQL is isolated behind a role-checked SECURITY DEFINER function. */
ownerRouter.get('/overview', async (request, response, next) => {
  try {
    if (!request.authUser) {
      response.status(401).json({ error: 'authentication_required' });
      return;
    }
    const overview = await withUserContext(request.authUser, async client => {
      const result = await client.query(
        'SELECT public.app_owner_governance_overview() AS overview',
      );
      return result.rows[0]?.overview;
    });
    response.json({ overview });
  } catch (error) {
    next(error);
  }
});

const validDate = (value: unknown): value is string => {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(value + 'T00:00:00.000Z');
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
};

const queryText = (value: unknown, max: number): string | null | undefined => {
  if (value === undefined) return null;
  if (typeof value !== 'string') return undefined;
  const normalized = value.trim();
  return normalized.length > 0 && normalized.length <= max ? normalized : undefined;
};

/** Owner-only, bounded audit projection. The database function deliberately omits event metadata. */
ownerRouter.get('/audit', async (request, response, next) => {
  try {
    if (!request.authUser) {
      response.status(401).json({ error: 'authentication_required' });
      return;
    }
    const pageRaw = request.query.page ?? '1';
    const pageSizeRaw = request.query.pageSize ?? '25';
    if (typeof pageRaw !== 'string' || !/^\d{1,7}$/.test(pageRaw)
      || typeof pageSizeRaw !== 'string' || !/^\d{1,3}$/.test(pageSizeRaw)) {
      response.status(400).json({ error: 'invalid_audit_pagination' });
      return;
    }
    const page = Number(pageRaw);
    const pageSize = Number(pageSizeRaw);
    const action = queryText(request.query.action, 120);
    const entityType = queryText(request.query.entityType, 80);
    const from = request.query.from;
    const to = request.query.to;
    if (!Number.isSafeInteger(page) || page < 1 || !Number.isSafeInteger(pageSize) || pageSize < 1 || pageSize > 100
      || action === undefined || entityType === undefined
      || (from !== undefined && !validDate(from)) || (to !== undefined && !validDate(to))
      || (typeof from === 'string' && typeof to === 'string' && from > to)) {
      response.status(400).json({ error: 'invalid_audit_filter' });
      return;
    }
    const result = await withUserContext(request.authUser, async client => {
      const query = await client.query(
        'SELECT public.app_owner_audit_page($1, $2, $3, $4, $5, $6) AS audit',
        [page, pageSize, action, entityType, from ?? null, to ?? null],
      );
      return query.rows[0]?.audit;
    });
    response.json({ audit: result });
  } catch (error) {
    const code = error && typeof error === 'object' ? (error as { code?: unknown }).code : undefined;
    if (code === '42883' || code === '42P01') {
      response.status(503).json({ error: 'owner_audit_schema_not_ready' });
      return;
    }
    next(error);
  }
});


const ADMIN_UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const validAdminEmail = (value: unknown): value is string =>
  typeof value === 'string' && value.trim().length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());

function ownerActor(request: Parameters<RequestHandler>[0]) {
  if (!request.authUser) throw new Error('Authenticated Owner missing');
  return request.authUser;
}

function adminInputError(error: unknown, response: Parameters<RequestHandler>[1], next: Parameters<RequestHandler>[2]) {
  const code = error && typeof error === 'object' ? (error as { code?: unknown }).code : undefined;
  if (code === '23505') { response.status(409).json({ error: 'admin_email_already_exists' }); return; }
  if (code === '23503') { response.status(409).json({ error: 'admin_account_has_linked_records' }); return; }
  next(error);
}

/** Owner-only Admin account listing; never selects password hashes or other roles. */
ownerRouter.get('/admins', async (request, response, next) => {
  try {
    const admins = await withUserContext(ownerActor(request), async client => {
      const result = await client.query(
        "SELECT id, email, full_name, is_active, created_at, updated_at FROM app_users WHERE role = 'admin' ORDER BY created_at DESC, id",
      );
      return result.rows;
    });
    response.json({ admins });
  } catch (error) { next(error); }
});

ownerRouter.post('/admins', async (request, response, next) => {
  try {
    const email = typeof request.body?.email === 'string' ? request.body.email.trim().toLowerCase() : '';
    const fullName = typeof request.body?.fullName === 'string' ? request.body.fullName.trim() : '';
    const password = typeof request.body?.password === 'string' ? request.body.password : '';
    if (!validAdminEmail(email)) { response.status(400).json({ error: 'invalid_email' }); return; }
    if (fullName.length < 2 || fullName.length > 160) { response.status(400).json({ error: 'invalid_full_name' }); return; }
    if (password.length < 12 || password.length > 256) { response.status(400).json({ error: 'invalid_password' }); return; }
    const passwordHash = await hashPassword(password);
    const created = await withUserContext(ownerActor(request), async client => {
      const result = await client.query(
        "INSERT INTO app_users (email, full_name, password_hash, role, is_active) VALUES ($1, $2, $3, 'admin', true) RETURNING id, email, full_name, is_active, created_at, updated_at",
        [email, fullName, passwordHash],
      );
      const admin = result.rows[0];
      await client.query(
        'INSERT INTO audit_events (actor_user_id, action, entity_type, entity_id, metadata) VALUES ($1, $2, $3, $4, $5)',
        [ownerActor(request).id, 'owner.admin_created', 'app_user', admin.id, JSON.stringify({ role: 'admin' })],
      );
      return admin;
    });
    response.status(201).json({ admin: created });
  } catch (error) { adminInputError(error, response, next); }
});

ownerRouter.patch('/admins/:adminId', async (request, response, next) => {
  try {
    const adminId = request.params.adminId;
    if (!ADMIN_UUID.test(adminId)) { response.status(400).json({ error: 'invalid_admin_id' }); return; }
    const fullName = request.body?.fullName === undefined ? null
      : typeof request.body.fullName === 'string' ? request.body.fullName.trim() : '';
    const email = request.body?.email === undefined ? null
      : typeof request.body.email === 'string' ? request.body.email.trim().toLowerCase() : '';
    if (fullName === '' || (fullName !== null && (fullName.length < 2 || fullName.length > 160))) {
      response.status(400).json({ error: 'invalid_full_name' }); return;
    }
    if (email === '' || (email !== null && !validAdminEmail(email))) { response.status(400).json({ error: 'invalid_email' }); return; }
    if (fullName === null && email === null) { response.status(400).json({ error: 'no_changes' }); return; }
    const updated = await withUserContext(ownerActor(request), async client => {
      const result = await client.query(
        "UPDATE app_users SET full_name = COALESCE($2, full_name), email = COALESCE($3, email), updated_at = now() WHERE id = $1 AND role = 'admin' RETURNING id, email, full_name, is_active, created_at, updated_at",
        [adminId, fullName, email],
      );
      const admin = result.rows[0];
      if (!admin) return null;
      await client.query(
        'INSERT INTO audit_events (actor_user_id, action, entity_type, entity_id, metadata) VALUES ($1, $2, $3, $4, $5)',
        [ownerActor(request).id, 'owner.admin_updated', 'app_user', adminId, JSON.stringify({ fullNameChanged: fullName !== null, emailChanged: email !== null })],
      );
      return admin;
    });
    if (!updated) { response.status(404).json({ error: 'admin_not_found' }); return; }
    response.json({ admin: updated });
  } catch (error) { adminInputError(error, response, next); }
});

ownerRouter.post('/admins/:adminId/password', async (request, response, next) => {
  try {
    const adminId = request.params.adminId;
    const password = typeof request.body?.password === 'string' ? request.body.password : '';
    if (!ADMIN_UUID.test(adminId)) { response.status(400).json({ error: 'invalid_admin_id' }); return; }
    if (password.length < 12 || password.length > 256) { response.status(400).json({ error: 'invalid_password' }); return; }
    const passwordHash = await hashPassword(password);
    const updated = await withUserContext(ownerActor(request), async client => {
      const result = await client.query(
        "UPDATE app_users SET password_hash = $2, updated_at = now() WHERE id = $1 AND role = 'admin' RETURNING id",
        [adminId, passwordHash],
      );
      if (!result.rowCount) return false;
      await client.query('SELECT app_auth_revoke_user_sessions($1)', [adminId]);
      await client.query(
        'INSERT INTO audit_events (actor_user_id, action, entity_type, entity_id, metadata) VALUES ($1, $2, $3, $4, $5)',
        [ownerActor(request).id, 'owner.admin_password_reset', 'app_user', adminId, JSON.stringify({ sessionsRevoked: true })],
      );
      return true;
    });
    if (!updated) { response.status(404).json({ error: 'admin_not_found' }); return; }
    response.json({ status: 'password_reset', sessionsRevoked: true });
  } catch (error) { next(error); }
});

ownerRouter.post('/admins/:adminId/revoke-sessions', async (request, response, next) => {
  try {
    const adminId = request.params.adminId;
    if (!ADMIN_UUID.test(adminId)) { response.status(400).json({ error: 'invalid_admin_id' }); return; }
    const revoked = await withUserContext(ownerActor(request), async client => {
      const exists = await client.query("SELECT id FROM app_users WHERE id = $1 AND role = 'admin'", [adminId]);
      if (!exists.rowCount) return false;
      await client.query('SELECT app_auth_revoke_user_sessions($1)', [adminId]);
      await client.query(
        'INSERT INTO audit_events (actor_user_id, action, entity_type, entity_id, metadata) VALUES ($1, $2, $3, $4, $5)',
        [ownerActor(request).id, 'owner.admin_sessions_revoked', 'app_user', adminId, JSON.stringify({ sessionsRevoked: true })],
      );
      return true;
    });
    if (!revoked) { response.status(404).json({ error: 'admin_not_found' }); return; }
    response.json({ status: 'sessions_revoked' });
  } catch (error) { next(error); }
});

async function setAdminActive(request: Parameters<RequestHandler>[0], response: Parameters<RequestHandler>[1], next: Parameters<RequestHandler>[2], active: boolean) {
  try {
    const adminId = request.params.adminId;
    if (!ADMIN_UUID.test(adminId)) { response.status(400).json({ error: 'invalid_admin_id' }); return; }
    const changed = await withUserContext(ownerActor(request), async client => {
      const result = await client.query(
        "UPDATE app_users SET is_active = $2, updated_at = now() WHERE id = $1 AND role = 'admin' RETURNING id",
        [adminId, active],
      );
      if (!result.rowCount) return false;
      if (!active) await client.query('SELECT app_auth_revoke_user_sessions($1)', [adminId]);
      await client.query(
        'INSERT INTO audit_events (actor_user_id, action, entity_type, entity_id, metadata) VALUES ($1, $2, $3, $4, $5)',
        [ownerActor(request).id, active ? 'owner.admin_reactivated' : 'owner.admin_deactivated', 'app_user', adminId, JSON.stringify({ isActive: active, sessionsRevoked: !active })],
      );
      return true;
    });
    if (!changed) { response.status(404).json({ error: 'admin_not_found' }); return; }
    response.json({ status: active ? 'admin_reactivated' : 'admin_deactivated' });
  } catch (error) { next(error); }
}

ownerRouter.post('/admins/:adminId/deactivate', (request, response, next) => setAdminActive(request, response, next, false));
ownerRouter.post('/admins/:adminId/reactivate', (request, response, next) => setAdminActive(request, response, next, true));

ownerRouter.delete('/admins/:adminId', async (request, response, next) => {
  try {
    const adminId = request.params.adminId;
    if (!ADMIN_UUID.test(adminId)) { response.status(400).json({ error: 'invalid_admin_id' }); return; }
    const deleted = await withUserContext(ownerActor(request), async client => {
      const result = await client.query("DELETE FROM app_users WHERE id = $1 AND role = 'admin' RETURNING id", [adminId]);
      if (!result.rowCount) return false;
      await client.query(
        'INSERT INTO audit_events (actor_user_id, action, entity_type, entity_id, metadata) VALUES ($1, $2, $3, $4, $5)',
        [ownerActor(request).id, 'owner.admin_deleted', 'app_user', adminId, JSON.stringify({ role: 'admin' })],
      );
      return true;
    });
    if (!deleted) { response.status(404).json({ error: 'admin_not_found' }); return; }
    response.json({ status: 'admin_deleted' });
  } catch (error) { adminInputError(error, response, next); }
});

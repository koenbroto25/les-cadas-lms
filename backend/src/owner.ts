import { Router, type RequestHandler } from 'express';
import { requireAuth } from './auth';
import { withUserContext } from './db';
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

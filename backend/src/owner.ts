import { Router, type RequestHandler } from 'express';
import { requireAuth } from './auth';
import { withUserContext } from './db';
import { authorizeRole } from './authorization';

export const ownerRouter = Router();

const requireOwner: RequestHandler = (request, response, next) => {
  const decision = authorizeRole(request.authUser?.role, ['owner'], 'owner_required');
  if (!decision.allowed) {
    response.status(decision.status).json({ error: decision.error });
    return;
  }
  next();
};

ownerRouter.use(requireAuth, requireOwner);

/** Aggregate-only governance overview. No password hashes, invitation tokens or learner-level records are returned. */
ownerRouter.get('/overview', async (request, response, next) => {
  try {
    if (!request.authUser) {
      response.status(401).json({ error: 'authentication_required' });
      return;
    }
    const overview = await withUserContext(request.authUser, async client => {
      const users = await client.query(
        `SELECT count(id)::int AS total,
          count(id) FILTER (WHERE role = 'admin' AND is_active)::int AS active_admins,
          count(id) FILTER (WHERE role = 'teacher' AND is_active)::int AS active_tutors,
          count(id) FILTER (WHERE role = 'student' AND is_active)::int AS active_students,
          count(id) FILTER (WHERE role = 'guardian' AND is_active)::int AS active_guardians
         FROM public.app_users`,
      );
      const classes = await client.query(
        'SELECT count(id)::int AS total, count(id) FILTER (WHERE is_active)::int AS active FROM public.classes',
      );
      const materials = await client.query(
        "SELECT count(id)::int AS total, count(id) FILTER (WHERE publication_status = 'published')::int AS published FROM public.learning_materials",
      );
      const audit = await client.query(
        `SELECT action, entity_type, created_at
         FROM public.audit_events
         ORDER BY created_at DESC, id DESC
         LIMIT 8`,
      );
      return {
        users: users.rows[0],
        classes: classes.rows[0],
        materials: materials.rows[0],
        recentAudit: audit.rows,
      };
    });
    response.json({ overview });
  } catch (error) {
    next(error);
  }
});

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

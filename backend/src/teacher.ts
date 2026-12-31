import { Router, type Request, type RequestHandler } from 'express';
import { requireAuth, type AuthUser } from './auth';
import { withUserContext } from './db';
import { authorizeRole } from './authorization';

const router = Router();
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const teacherOnly: RequestHandler = (request, response, next) => {
  const decision = authorizeRole(request.authUser?.role, ['teacher'], 'teacher_required');
  if (decision.allowed === false) { response.status(decision.status).json({ error: decision.error }); return; }
  next();
};
function actor(request: Request): AuthUser {
  if (!request.authUser) throw new Error('Authenticated actor missing');
  return request.authUser;
}
router.use(requireAuth, teacherOnly);

router.get('/classes/:classId/students', async (request, response, next) => {
  try {
    const classId = Array.isArray(request.params.classId) ? request.params.classId[0] : request.params.classId;
    if (!UUID.test(classId)) { response.status(400).json({ error: 'invalid_class_id' }); return; }
    const students = await withUserContext(actor(request), async client => {
      const result = await client.query(
        `SELECT u.id, u.full_name, u.email, ce.enrolled_at AS enrolled_at
         FROM class_teachers ct
         JOIN class_enrollments ce ON ce.class_id = ct.class_id AND ce.status = 'active'
         JOIN app_users u ON u.id = ce.student_id AND u.is_active = true
         WHERE ct.class_id = $1 AND ct.teacher_id = $2
         ORDER BY u.full_name`,
        [classId, actor(request).id],
      );
      return result.rows;
    });
    response.json({ students });
  } catch (error) { next(error); }
});

export const teacherRouter = router;

import { Router, type Request, type RequestHandler } from 'express';
import { requireAuth, type AuthUser } from './auth';
import { hashSessionToken } from './security';
import { withUserContext } from './db';
import { authorizeRole } from './authorization';

const router = Router();
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const guardianOnly: RequestHandler = (request, response, next) => {
  const decision = authorizeRole(request.authUser?.role, ['guardian'], 'guardian_required');
  if (!decision.allowed) { response.status(decision.status).json({ error: decision.error }); return; }
  next();
};

function actor(request: Request): AuthUser {
  if (!request.authUser) throw new Error('Authenticated actor missing');
  return request.authUser;
}

router.use(requireAuth, guardianOnly);

router.get('/children', async (request, response, next) => {
  try {
    const children = await withUserContext(actor(request), async client => {
      const result = await client.query(
        `SELECT u.id AS student_id, u.full_name,
          (SELECT count(*)::int FROM class_enrollments ce
           WHERE ce.student_id = u.id AND ce.status = 'active') AS class_count,
          (SELECT count(*)::int FROM student_progress sp
           WHERE sp.student_id = u.id) AS material_count,
          (SELECT count(*)::int FROM student_progress sp
           WHERE sp.student_id = u.id AND sp.completion_status = 'completed') AS completed_count,
          (SELECT COALESCE(round(avg(sp.best_score)::numeric, 1), 0)
           FROM student_progress sp WHERE sp.student_id = u.id) AS average_score
         FROM parent_student_links psl
         JOIN app_users u ON u.id = psl.student_id
         WHERE psl.guardian_id = $1 AND psl.status = 'active'
         ORDER BY u.full_name, u.id`,
        [actor(request).id],
      );
      return result.rows;
    });
    response.json({ children });
  } catch (error) { next(error); }
});

router.get('/children/:studentId', async (request, response, next) => {
  try {
    const studentId = Array.isArray(request.params.studentId) ? request.params.studentId[0] : request.params.studentId;
    if (!UUID.test(studentId)) { response.status(400).json({ error: 'invalid_student_id' }); return; }
    const detail = await withUserContext(actor(request), async client => {
      const linked = await client.query(
        `SELECT u.id, u.full_name
         FROM parent_student_links psl
         JOIN app_users u ON u.id = psl.student_id
         WHERE psl.guardian_id = $1 AND psl.student_id = $2 AND psl.status = 'active'
         LIMIT 1`,
        [actor(request).id, studentId],
      );
      if (!linked.rowCount) return null;
      const classes = await client.query(
        `SELECT c.id, c.name, c.school_level, c.grade, c.academic_year
         FROM class_enrollments ce
         JOIN classes c ON c.id = ce.class_id
         WHERE ce.student_id = $1 AND ce.status = 'active'
         ORDER BY c.academic_year DESC, c.name`,
        [studentId],
      );
      const progress = await client.query(
        `SELECT sp.material_id, lm.title, sp.completion_status, sp.best_score, sp.attempts_count,
          sp.last_accessed_at, sp.completed_at
         FROM student_progress sp
         JOIN learning_materials lm ON lm.id = sp.material_id
         WHERE sp.student_id = $1
         ORDER BY sp.last_accessed_at DESC NULLS LAST, lm.title`,
        [studentId],
      );
      return { child: linked.rows[0], classes: classes.rows, progress: progress.rows };
    });
    if (!detail) { response.status(404).json({ error: 'linked_student_not_found' }); return; }
    response.json(detail);
  } catch (error) { next(error); }
});

router.post('/invitations/accept', async (request, response, next) => {
  try {
    const token = typeof request.body?.token === 'string' ? request.body.token.trim() : '';
    if (token.length < 32 || token.length > 128) {
      response.status(400).json({ error: 'invalid_invitation_token' }); return;
    }
    const accepted = await withUserContext(actor(request), async client => {
      const result = await client.query(
        `UPDATE parent_student_links
         SET status = 'active', invitation_token_hash = NULL, invitation_expires_at = NULL,
             accepted_at = now(), updated_at = now()
         WHERE guardian_id = $1 AND status = 'pending'
           AND invitation_token_hash = $2 AND invitation_expires_at > now()
         RETURNING student_id`,
        [actor(request).id, hashSessionToken(token)],
      );
      if (!result.rowCount) return null;
      await client.query(
        'INSERT INTO audit_events (actor_user_id, action, entity_type, entity_id, metadata) VALUES ($1,$2,$3,$4,$5)',
        [actor(request).id, 'guardian.student_link_accepted', 'parent_student_link', result.rows[0].student_id,
          JSON.stringify({ consent: 'guardian_authenticated_acceptance' })],
      );
      const student = await client.query('SELECT full_name FROM app_users WHERE id = $1 AND role = $2', [result.rows[0].student_id, 'student']);
      return { studentId: result.rows[0].student_id, studentName: student.rows[0]?.full_name ?? 'Siswa' };
    });
    if (!accepted) { response.status(404).json({ error: 'invitation_invalid_expired_or_already_used' }); return; }
    response.status(200).json({ status: 'accepted', child: accepted });
  } catch (error) { next(error); }
});


router.delete('/children/:studentId', async (request, response, next) => {
  try {
    const studentId = Array.isArray(request.params.studentId) ? request.params.studentId[0] : request.params.studentId;
    if (!UUID.test(studentId)) { response.status(400).json({ error: 'invalid_student_id' }); return; }
    const revoked = await withUserContext(actor(request), async client => {
      const result = await client.query(
        `UPDATE parent_student_links
         SET status = 'revoked', invitation_token_hash = NULL, invitation_expires_at = NULL,
             revoked_at = now(), updated_at = now()
         WHERE guardian_id = $1 AND student_id = $2 AND status IN ('pending', 'active')
         RETURNING id`,
        [actor(request).id, studentId],
      );
      if (!result.rowCount) return false;
      await client.query(
        'INSERT INTO audit_events (actor_user_id, action, entity_type, entity_id, metadata) VALUES ($1,$2,$3,$4,$5)',
        [actor(request).id, 'guardian.student_link_revoked', 'parent_student_link', result.rows[0].id,
          JSON.stringify({ studentId })],
      );
      return true;
    });
    if (!revoked) { response.status(404).json({ error: 'linked_student_not_found' }); return; }
    response.status(200).json({ status: 'revoked' });
  } catch (error) { next(error); }
});

export const guardianRouter = router;

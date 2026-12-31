import { Router, type Request, type Response, type NextFunction, type RequestHandler } from 'express';
import { requireAuth, type AuthUser } from './auth';
import { withUserContext } from './db';
import { authorizeRole } from './authorization';

const router = Router();
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const adminOnly: RequestHandler = (req, res, next) => {
  const decision = authorizeRole(req.authUser?.role, ['admin'], 'admin_required');
  if (decision.allowed === false) { res.status(decision.status).json({ error: decision.error }); return; }
  next();
};
function actor(req: Request): AuthUser { if (!req.authUser) throw new Error('Authenticated actor missing'); return req.authUser; }
function handle(error: unknown, res: Response, next: NextFunction): void {
  if (typeof error === 'object' && error !== null && 'code' in error && error.code === '23505') { res.status(409).json({ error: 'already_exists' }); return; }
  next(error);
}
router.use(requireAuth, adminOnly);

router.get('/subjects', async (req, res, next) => {
  try {
    const subjects = await withUserContext(actor(req), async client => {
      const result = await client.query('SELECT id, code, name, school_level, is_active, created_at FROM subjects ORDER BY school_level, name');
      return result.rows;
    });
    res.json({ subjects });
  } catch (error) { next(error); }
});

router.post('/subjects', async (req, res, next) => {
  try {
    const code = typeof req.body?.code === 'string' ? req.body.code.trim().toUpperCase() : '';
    const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
    const schoolLevel = req.body?.schoolLevel;
    if (!/^[A-Z0-9_-]{2,24}$/.test(code)) { res.status(400).json({ error: 'invalid_subject_code' }); return; }
    if (name.length < 2 || name.length > 120) { res.status(400).json({ error: 'invalid_subject_name' }); return; }
    if (!['SD', 'SMP', 'TKA'].includes(schoolLevel)) { res.status(400).json({ error: 'invalid_school_level' }); return; }
    const subject = await withUserContext(actor(req), async client => {
      const result = await client.query(
        'INSERT INTO subjects (code, name, school_level) VALUES ($1, $2, $3) RETURNING id, code, name, school_level, is_active, created_at',
        [code, name, schoolLevel],
      );
      const row = result.rows[0];
      await client.query('INSERT INTO audit_events (actor_user_id, action, entity_type, entity_id, metadata) VALUES ($1, $2, $3, $4, $5)',
        [actor(req).id, 'subject.created', 'subject', row.id, JSON.stringify({ code, schoolLevel })]);
      return row;
    });
    res.status(201).json({ subject });
  } catch (error) { handle(error, res, next); }
});

router.patch('/subjects/:subjectId', async (req, res, next) => {
  try {
    const subjectId = req.params.subjectId;
    if (!UUID.test(subjectId)) { res.status(400).json({ error: 'invalid_subject_id' }); return; }
    const name = req.body?.name === undefined ? null
      : typeof req.body.name === 'string' ? req.body.name.trim() : '';
    const isActive = req.body?.isActive === undefined ? null
      : typeof req.body.isActive === 'boolean' ? req.body.isActive : 'invalid';
    if (name === '' || (name !== null && (name.length < 2 || name.length > 120))) {
      res.status(400).json({ error: 'invalid_subject_name' }); return;
    }
    if (isActive === 'invalid') { res.status(400).json({ error: 'invalid_is_active' }); return; }
    if (name === null && isActive === null) { res.status(400).json({ error: 'no_changes' }); return; }
    const subject = await withUserContext(actor(req), async client => {
      const result = await client.query(
        'UPDATE subjects SET name = COALESCE($2, name), is_active = COALESCE($3, is_active) WHERE id = $1 RETURNING id, code, name, school_level, is_active, created_at',
        [subjectId, name, isActive],
      );
      const row = result.rows[0];
      if (!row) return null;
      await client.query('INSERT INTO audit_events (actor_user_id, action, entity_type, entity_id, metadata) VALUES ($1, $2, $3, $4, $5)',
        [actor(req).id, 'subject.updated', 'subject', subjectId, JSON.stringify({ nameChanged: name !== null, isActiveChanged: isActive !== null })]);
      return row;
    });
    if (!subject) { res.status(404).json({ error: 'subject_not_found' }); return; }
    res.json({ subject });
  } catch (error) { handle(error, res, next); }
});

router.post('/classes/:classId/subjects', async (req, res, next) => {
  try {
    const classId = req.params.classId;
    const subjectId = req.body?.subjectId;
    const leadTeacherId = req.body?.leadTeacherId ?? null;
    if (!UUID.test(classId) || typeof subjectId !== 'string' || !UUID.test(subjectId) || (leadTeacherId !== null && (typeof leadTeacherId !== 'string' || !UUID.test(leadTeacherId)))) {
      res.status(400).json({ error: 'invalid_class_subject_or_teacher_id' }); return;
    }
    const result = await withUserContext(actor(req), async client => {
      const subject = await client.query('SELECT id FROM subjects WHERE id = $1 AND is_active = true', [subjectId]);
      const klass = await client.query('SELECT id, school_level FROM classes WHERE id = $1 AND is_active = true', [classId]);
      if (!subject.rowCount || !klass.rowCount) return { status: 'class_or_subject_not_found' as const };
      if (leadTeacherId) {
        const teacher = await client.query("SELECT id FROM app_users WHERE id = $1 AND role = 'teacher' AND is_active = true", [leadTeacherId]);
        const assigned = await client.query('SELECT 1 FROM class_teachers WHERE class_id = $1 AND teacher_id = $2', [classId, leadTeacherId]);
        if (!teacher.rowCount || !assigned.rowCount) return { status: 'lead_teacher_not_assigned' as const };
      }
      const created = await client.query(
        'INSERT INTO class_subjects (class_id, subject_id, lead_teacher_id) VALUES ($1, $2, $3) ON CONFLICT (class_id, subject_id) DO NOTHING RETURNING id',
        [classId, subjectId, leadTeacherId],
      );
      if (!created.rowCount) return { status: 'already_assigned' as const };
      await client.query('INSERT INTO audit_events (actor_user_id, action, entity_type, entity_id, metadata) VALUES ($1, $2, $3, $4, $5)',
        [actor(req).id, 'class.subject_assigned', 'class', classId, JSON.stringify({ subjectId, leadTeacherId })]);
      return { status: 'assigned' as const };
    });
    if (result.status === 'class_or_subject_not_found') { res.status(404).json({ error: result.status }); return; }
    if (result.status === 'lead_teacher_not_assigned') { res.status(409).json({ error: result.status }); return; }
    if (result.status === 'already_assigned') { res.status(409).json({ error: result.status }); return; }
    res.status(201).json({ status: result.status });
  } catch (error) { handle(error, res, next); }
});

export const catalogRouter = router;

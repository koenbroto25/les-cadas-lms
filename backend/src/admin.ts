import { Router, type Request, type Response, type NextFunction, type RequestHandler } from 'express';
import { requireAuth, type AuthUser } from './auth';
import { withUserContext } from './db';
import { createSessionToken, hashPassword, hashSessionToken } from './security';
import { authorizeRole } from './authorization';

const router = Router();
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const requireAdmin: RequestHandler = (request, response, next) => {
  const decision = authorizeRole(request.authUser?.role, ['admin'], 'admin_required');
  if (!decision.allowed) { response.status(decision.status).json({ error: decision.error }); return; }
  next();
};

function actor(request: Request): AuthUser {
  if (!request.authUser) throw new Error('Authenticated actor missing');
  return request.authUser;
}


type ListQuery = { page: number; pageSize: number; offset: number; search: string; role: string | null; isActive: boolean | null };
function listQuery(request: Request): ListQuery | null {
  const page = request.query.page === undefined ? 1 : Number(request.query.page);
  const pageSize = request.query.pageSize === undefined ? 50 : Number(request.query.pageSize);
  const search = typeof request.query.search === 'string' ? request.query.search.trim() : '';
  const role = request.query.role === undefined ? null : request.query.role;
  const activeValue = request.query.isActive;
  const isActive = activeValue === undefined ? null : activeValue === 'true' ? true : activeValue === 'false' ? false : 'invalid';
  if (!Number.isSafeInteger(page) || page < 1 || !Number.isSafeInteger(pageSize) || pageSize < 1 || pageSize > 100 || search.length > 120
    || (role !== null && !['admin', 'teacher', 'student', 'guardian'].includes(String(role))) || isActive === 'invalid') return null;
  return { page, pageSize, offset: (page - 1) * pageSize, search, role: role as string | null, isActive: isActive as boolean | null };
}

function handleError(error: unknown, response: Response, next: NextFunction): void {
  if (typeof error === 'object' && error !== null && 'code' in error && error.code === '23505') {
    response.status(409).json({ error: 'already_exists' });
    return;
  }
  next(error);
}

router.use(requireAuth, requireAdmin);

router.get('/users', async (request, response, next) => {
  try {
    const query = listQuery(request);
    if (!query) { response.status(400).json({ error: 'invalid_list_query' }); return; }
    const data = await withUserContext(actor(request), async client => {
      const values = [query.search, query.role, query.isActive, query.pageSize, query.offset];
      const rows = await client.query(
        "SELECT id, email, full_name, role, is_active, created_at FROM app_users " +
        "WHERE ($1 = '' OR full_name ILIKE '%' || $1 || '%' OR email ILIKE '%' || $1 || '%') " +
        "AND ($2::text IS NULL OR role=$2) AND ($3::boolean IS NULL OR is_active=$3) " +
        "ORDER BY created_at DESC, id LIMIT $4 OFFSET $5", values,
      );
      const count = await client.query(
        "SELECT count(*)::int AS total FROM app_users WHERE ($1 = '' OR full_name ILIKE '%' || $1 || '%' OR email ILIKE '%' || $1 || '%') " +
        "AND ($2::text IS NULL OR role=$2) AND ($3::boolean IS NULL OR is_active=$3)",
        [query.search, query.role, query.isActive],
      );
      const summary = await client.query(
        "SELECT count(*)::int AS total, count(*) FILTER (WHERE is_active)::int AS active, " +
        "count(*) FILTER (WHERE role='student' AND is_active)::int AS active_students, " +
        "count(*) FILTER (WHERE role='teacher' AND is_active)::int AS active_teachers FROM app_users",
      );
      return { rows: rows.rows, total: count.rows[0].total, summary: summary.rows[0] };
    });
    response.json({ users: data.rows, pagination: { page: query.page, pageSize: query.pageSize, total: data.total, totalPages: Math.max(1, Math.ceil(data.total / query.pageSize)) }, summary: data.summary });
  } catch (error) { next(error); }
});

router.post('/users', async (request, response, next) => {
  try {
    const email = typeof request.body?.email === 'string' ? request.body.email.trim().toLowerCase() : '';
    const fullName = typeof request.body?.fullName === 'string' ? request.body.fullName.trim() : '';
    const password = typeof request.body?.password === 'string' ? request.body.password : '';
    const role = request.body?.role;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
      response.status(400).json({ error: 'invalid_email' }); return;
    }
    if (fullName.length < 2 || fullName.length > 160) {
      response.status(400).json({ error: 'invalid_full_name' }); return;
    }
    if (password.length < 12 || password.length > 256) {
      response.status(400).json({ error: 'invalid_password' }); return;
    }
    // Admin creation remains reserved for the one-time bootstrap/recovery procedure.
    if (role !== 'teacher' && role !== 'student' && role !== 'guardian') {
      response.status(400).json({ error: 'invalid_role' }); return;
    }
    const passwordHash = await hashPassword(password);
    const created = await withUserContext(actor(request), async client => {
      const result = await client.query(
        'INSERT INTO app_users (email, full_name, password_hash, role) VALUES ($1, $2, $3, $4) RETURNING id, email, full_name, role, is_active, created_at',
        [email, fullName, passwordHash, role],
      );
      const user = result.rows[0];
      await client.query(
        'INSERT INTO audit_events (actor_user_id, action, entity_type, entity_id, metadata) VALUES ($1, $2, $3, $4, $5)',
        [actor(request).id, 'user.created', 'app_user', user.id, JSON.stringify({ role })],
      );
      return user;
    });
    response.status(201).json({ user: created });
  } catch (error) { handleError(error, response, next); }
});

router.patch('/users/:userId', async (request, response, next) => {
  try {
    const { userId } = request.params;
    if (!UUID.test(userId)) { response.status(400).json({ error: 'invalid_user_id' }); return; }
    const fullName = request.body?.fullName === undefined ? null
      : typeof request.body.fullName === 'string' ? request.body.fullName.trim() : '';
    const isActive = request.body?.isActive === undefined ? null
      : typeof request.body.isActive === 'boolean' ? request.body.isActive : 'invalid';
    const password = request.body?.password === undefined ? null
      : typeof request.body.password === 'string' ? request.body.password : '';
    if (fullName === '' || (fullName !== null && fullName.length < 2) || (fullName !== null && fullName.length > 160)) {
      response.status(400).json({ error: 'invalid_full_name' }); return;
    }
    if (isActive === 'invalid') { response.status(400).json({ error: 'invalid_is_active' }); return; }
    if (password !== null && (password.length < 12 || password.length > 256)) {
      response.status(400).json({ error: 'invalid_password' }); return;
    }
    if (fullName === null && isActive === null && password === null) { response.status(400).json({ error: 'no_changes' }); return; }
    const passwordHash = password === null ? null : await hashPassword(password);
    if (userId === actor(request).id && isActive === false) {
      response.status(409).json({ error: 'cannot_deactivate_current_admin' }); return;
    }
    const updated = await withUserContext(actor(request), async client => {
      const result = await client.query(
        'UPDATE app_users SET full_name = COALESCE($2, full_name), is_active = COALESCE($3, is_active), password_hash = COALESCE($4, password_hash), updated_at = now() WHERE id = $1 RETURNING id, email, full_name, role, is_active, created_at',
        [userId, fullName, isActive, passwordHash],
      );
      const user = result.rows[0];
      if (!user) return null;
      if (passwordHash !== null || isActive === false) {
        await client.query('SELECT app_auth_revoke_user_sessions($1)', [user.id]);
      }
      await client.query(
        'INSERT INTO audit_events (actor_user_id, action, entity_type, entity_id, metadata) VALUES ($1, $2, $3, $4, $5)',
        [actor(request).id, 'user.updated', 'app_user', user.id, JSON.stringify({ fullNameChanged: fullName !== null, isActiveChanged: isActive !== null, passwordChanged: passwordHash !== null, sessionsRevoked: passwordHash !== null || isActive === false })],
      );
      return user;
    });
    if (!updated) { response.status(404).json({ error: 'user_not_found' }); return; }
    response.json({ user: updated });
  } catch (error) { next(error); }
});

router.get('/classes', async (request, response, next) => {
  try {
    const query = listQuery(request);
    if (!query) { response.status(400).json({ error: 'invalid_list_query' }); return; }
    const data = await withUserContext(actor(request), async client => {
      const filter = query.search;
      const result = await client.query(
        `SELECT c.id, c.name, c.school_level, c.grade, c.academic_year, c.description, c.is_active, c.created_at,
          count(DISTINCT ce.student_id) FILTER (WHERE ce.status = 'active')::int AS student_count,
          COALESCE(json_agg(DISTINCT jsonb_build_object('id', u.id, 'fullName', u.full_name))
            FILTER (WHERE u.id IS NOT NULL), '[]'::json) AS teachers,
          COALESCE(json_agg(DISTINCT jsonb_build_object('id', student_user.id, 'fullName', student_user.full_name, 'status', ce.status))
            FILTER (WHERE student_user.id IS NOT NULL), '[]'::json) AS students
         FROM classes c
         LEFT JOIN class_enrollments ce ON ce.class_id = c.id
         LEFT JOIN app_users student_user ON student_user.id = ce.student_id
         LEFT JOIN class_teachers ct ON ct.class_id = c.id
         LEFT JOIN app_users u ON u.id = ct.teacher_id
         WHERE ($1 = '' OR c.name ILIKE '%' || $1 || '%' OR c.academic_year ILIKE '%' || $1 || '%')
         GROUP BY c.id ORDER BY c.created_at DESC, c.id LIMIT $2 OFFSET $3`,
        [filter, query.pageSize, query.offset],
      );
      const count = await client.query(
        "SELECT count(*)::int AS total FROM classes WHERE ($1 = '' OR name ILIKE '%' || $1 || '%' OR academic_year ILIKE '%' || $1 || '%')",
        [filter],
      );
      const summary = await client.query("SELECT count(*)::int AS total, count(*) FILTER (WHERE is_active)::int AS active FROM classes");
      return { rows: result.rows, total: count.rows[0].total, summary: summary.rows[0] };
    });
    response.json({ classes: data.rows, pagination: { page: query.page, pageSize: query.pageSize, total: data.total, totalPages: Math.max(1, Math.ceil(data.total / query.pageSize)) }, summary: data.summary });
  } catch (error) { next(error); }
});

router.post('/classes', async (request, response, next) => {
  try {
    const name = typeof request.body?.name === 'string' ? request.body.name.trim() : '';
    const schoolLevel = request.body?.schoolLevel;
    const grade = request.body?.grade;
    const academicYear = typeof request.body?.academicYear === 'string' ? request.body.academicYear.trim() : '';
    const description = typeof request.body?.description === 'string' ? request.body.description.trim() : null;
    if (name.length < 2 || name.length > 120) { response.status(400).json({ error: 'invalid_class_name' }); return; }
    if (schoolLevel !== 'SD' && schoolLevel !== 'SMP') { response.status(400).json({ error: 'invalid_school_level' }); return; }
    if (!Number.isInteger(grade) || grade < (schoolLevel === 'SD' ? 1 : 7) || grade > (schoolLevel === 'SD' ? 6 : 9)) {
      response.status(400).json({ error: 'invalid_grade' }); return;
    }
    if (!/^\d{4}\/\d{4}$/.test(academicYear)) { response.status(400).json({ error: 'invalid_academic_year' }); return; }
    if (description && description.length > 1000) { response.status(400).json({ error: 'description_too_long' }); return; }
    const created = await withUserContext(actor(request), async client => {
      const result = await client.query(
        'INSERT INTO classes (name, school_level, grade, academic_year, description) VALUES ($1, $2, $3, $4, $5) RETURNING id, name, school_level, grade, academic_year, description, is_active, created_at',
        [name, schoolLevel, grade, academicYear, description],
      );
      const row = result.rows[0];
      await client.query(
        'INSERT INTO audit_events (actor_user_id, action, entity_type, entity_id, metadata) VALUES ($1, $2, $3, $4, $5)',
        [actor(request).id, 'class.created', 'class', row.id, JSON.stringify({ schoolLevel, grade, academicYear })],
      );
      return row;
    });
    response.status(201).json({ class: created });
  } catch (error) { handleError(error, response, next); }
});

router.patch('/classes/:classId', async (request, response, next) => {
  try {
    const classId = request.params.classId;
    if (!UUID.test(classId)) { response.status(400).json({ error: 'invalid_class_id' }); return; }
    const name = request.body?.name === undefined ? null
      : typeof request.body.name === 'string' ? request.body.name.trim() : '';
    const description = request.body?.description === undefined ? undefined
      : request.body.description === null ? null
      : typeof request.body.description === 'string' ? request.body.description.trim() : '';
    const isActive = request.body?.isActive === undefined ? null
      : typeof request.body.isActive === 'boolean' ? request.body.isActive : 'invalid';
    if (name === '' || (name !== null && (name.length < 2 || name.length > 120))) {
      response.status(400).json({ error: 'invalid_class_name' }); return;
    }
    if (description === '' || (typeof description === 'string' && description.length > 1000)) {
      response.status(400).json({ error: 'invalid_description' }); return;
    }
    if (isActive === 'invalid') { response.status(400).json({ error: 'invalid_is_active' }); return; }
    if (name === null && description === undefined && isActive === null) {
      response.status(400).json({ error: 'no_changes' }); return;
    }
    const updated = await withUserContext(actor(request), async client => {
      const result = await client.query(
        `UPDATE classes SET name = COALESCE($2, name),
          description = CASE WHEN $3::boolean THEN $4 ELSE description END,
          is_active = COALESCE($5, is_active), updated_at = now()
         WHERE id = $1
         RETURNING id, name, school_level, grade, academic_year, description, is_active, created_at`,
        [classId, name, description !== undefined, description ?? null, isActive],
      );
      const row = result.rows[0];
      if (!row) return null;
      await client.query(
        'INSERT INTO audit_events (actor_user_id, action, entity_type, entity_id, metadata) VALUES ($1, $2, $3, $4, $5)',
        [actor(request).id, 'class.updated', 'class', classId, JSON.stringify({ nameChanged: name !== null, descriptionChanged: description !== undefined, isActiveChanged: isActive !== null })],
      );
      return row;
    });
    if (!updated) { response.status(404).json({ error: 'class_not_found' }); return; }
    response.json({ class: updated });
  } catch (error) { handleError(error, response, next); }
});

router.post('/classes/:classId/teachers', async (request, response, next) => {
  try {
    const { classId } = request.params;
    const teacherId = request.body?.teacherId;
    if (!UUID.test(classId) || typeof teacherId !== 'string' || !UUID.test(teacherId)) {
      response.status(400).json({ error: 'invalid_class_or_teacher_id' }); return;
    }
    const result = await withUserContext(actor(request), async client => {
      const teacher = await client.query("SELECT id FROM app_users WHERE id = $1 AND role = 'teacher' AND is_active = true", [teacherId]);
      if (!teacher.rowCount) return { status: 'teacher_not_found' as const };
      const assigned = await client.query(
        'INSERT INTO class_teachers (class_id, teacher_id) VALUES ($1, $2) ON CONFLICT DO NOTHING RETURNING class_id',
        [classId, teacherId],
      );
      if (!assigned.rowCount) return { status: 'already_assigned' as const };
      await client.query(
        'INSERT INTO audit_events (actor_user_id, action, entity_type, entity_id, metadata) VALUES ($1, $2, $3, $4, $5)',
        [actor(request).id, 'class.teacher_assigned', 'class', classId, JSON.stringify({ teacherId })],
      );
      return { status: 'assigned' as const };
    });
    if (result.status === 'teacher_not_found') { response.status(404).json({ error: result.status }); return; }
    if (result.status === 'already_assigned') { response.status(409).json({ error: result.status }); return; }
    response.status(201).json({ status: result.status });
  } catch (error) { next(error); }
});

router.post('/classes/:classId/students', async (request, response, next) => {
  try {
    const { classId } = request.params;
    const studentId = request.body?.studentId;
    if (!UUID.test(classId) || typeof studentId !== 'string' || !UUID.test(studentId)) {
      response.status(400).json({ error: 'invalid_class_or_student_id' }); return;
    }
    const result = await withUserContext(actor(request), async client => {
      const student = await client.query("SELECT id FROM app_users WHERE id = $1 AND role = 'student' AND is_active = true", [studentId]);
      if (!student.rowCount) return { status: 'student_not_found' as const };
      const enrolled = await client.query(
        "INSERT INTO class_enrollments (class_id, student_id, status) VALUES ($1, $2, 'active') ON CONFLICT DO NOTHING RETURNING class_id",
        [classId, studentId],
      );
      if (!enrolled.rowCount) return { status: 'already_enrolled' as const };
      await client.query(
        'INSERT INTO audit_events (actor_user_id, action, entity_type, entity_id, metadata) VALUES ($1, $2, $3, $4, $5)',
        [actor(request).id, 'class.student_enrolled', 'class', classId, JSON.stringify({ studentId })],
      );
      return { status: 'enrolled' as const };
    });
    if (result.status === 'student_not_found') { response.status(404).json({ error: result.status }); return; }
    if (result.status === 'already_enrolled') { response.status(409).json({ error: result.status }); return; }
    response.status(201).json({ status: result.status });
  } catch (error) { next(error); }
});

router.delete('/classes/:classId/teachers/:teacherId', async (request, response, next) => {
  try {
    const classId = Array.isArray(request.params.classId) ? request.params.classId[0] : request.params.classId;
    const teacherId = Array.isArray(request.params.teacherId) ? request.params.teacherId[0] : request.params.teacherId;
    if (!UUID.test(classId) || !UUID.test(teacherId)) { response.status(400).json({ error: 'invalid_class_or_teacher_id' }); return; }
    const removed = await withUserContext(actor(request), async client => {
      const result = await client.query(
        'DELETE FROM class_teachers WHERE class_id = $1 AND teacher_id = $2 RETURNING class_id',
        [classId, teacherId],
      );
      if (!result.rowCount) return false;
      await client.query('UPDATE class_subjects SET lead_teacher_id = NULL WHERE class_id = $1 AND lead_teacher_id = $2', [classId, teacherId]);
      await client.query(
        'INSERT INTO audit_events (actor_user_id, action, entity_type, entity_id, metadata) VALUES ($1, $2, $3, $4, $5)',
        [actor(request).id, 'class.teacher_unassigned', 'class', classId, JSON.stringify({ teacherId })],
      );
      return true;
    });
    if (!removed) { response.status(404).json({ error: 'assignment_not_found' }); return; }
    response.json({ status: 'unassigned' });
  } catch (error) { next(error); }
});

router.patch('/classes/:classId/students/:studentId', async (request, response, next) => {
  try {
    const classId = Array.isArray(request.params.classId) ? request.params.classId[0] : request.params.classId;
    const studentId = Array.isArray(request.params.studentId) ? request.params.studentId[0] : request.params.studentId;
    const status = request.body?.status;
    if (!UUID.test(classId) || !UUID.test(studentId)) { response.status(400).json({ error: 'invalid_class_or_student_id' }); return; }
    if (!['active', 'suspended', 'completed'].includes(status)) { response.status(400).json({ error: 'invalid_enrollment_status' }); return; }
    const enrollment = await withUserContext(actor(request), async client => {
      const result = await client.query(
        'UPDATE class_enrollments SET status = $3 WHERE class_id = $1 AND student_id = $2 RETURNING class_id, student_id, status, enrolled_at',
        [classId, studentId, status],
      );
      const row = result.rows[0];
      if (!row) return null;
      await client.query(
        'INSERT INTO audit_events (actor_user_id, action, entity_type, entity_id, metadata) VALUES ($1, $2, $3, $4, $5)',
        [actor(request).id, 'class.enrollment_status_changed', 'class', classId, JSON.stringify({ studentId, status })],
      );
      return row;
    });
    if (!enrollment) { response.status(404).json({ error: 'enrollment_not_found' }); return; }
    response.json({ enrollment });
  } catch (error) { next(error); }
});


router.post('/guardians/:guardianId/invitations', async (request, response, next) => {
  try {
    const guardianId = Array.isArray(request.params.guardianId) ? request.params.guardianId[0] : request.params.guardianId;
    const studentId = request.body?.studentId;
    // The Admin confirms that guardian identity and parental authority were checked offline.
    // The guardian must still authenticate and explicitly accept the one-time invitation.
    if (!UUID.test(guardianId) || typeof studentId !== 'string' || !UUID.test(studentId)) {
      response.status(400).json({ error: 'invalid_guardian_or_student_id' }); return;
    }
    if (request.body?.guardianConsentConfirmed !== true) {
      response.status(400).json({ error: 'guardian_consent_confirmation_required' }); return;
    }
    if (guardianId === studentId) { response.status(400).json({ error: 'guardian_student_must_differ' }); return; }
    const token = createSessionToken();
    const tokenHash = hashSessionToken(token);
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    const result = await withUserContext(actor(request), async client => {
      const accounts = await client.query(
        "SELECT id, role, is_active FROM app_users WHERE id = ANY($1::uuid[])",
        [[guardianId, studentId]],
      );
      const guardian = accounts.rows.find((row: { id: string }) => row.id === guardianId);
      const student = accounts.rows.find((row: { id: string }) => row.id === studentId);
      if (!guardian || guardian.role !== 'guardian' || !guardian.is_active) return { status: 'guardian_not_found' as const };
      if (!student || student.role !== 'student' || !student.is_active) return { status: 'student_not_found' as const };
      const inserted = await client.query(
        `INSERT INTO parent_student_links
          (guardian_id, student_id, status, invitation_token_hash, invitation_expires_at, invited_by, consent_verified_by, consent_verified_at)
         VALUES ($1, $2, 'pending', $3, $4, $5, $5, now())
         ON CONFLICT (guardian_id, student_id) DO UPDATE
           SET status = 'pending', invitation_token_hash = EXCLUDED.invitation_token_hash,
               invitation_expires_at = EXCLUDED.invitation_expires_at,
               invited_by = EXCLUDED.invited_by, consent_verified_by = EXCLUDED.consent_verified_by,
               consent_verified_at = now(), accepted_at = NULL, revoked_at = NULL,
               updated_at = now()
         WHERE parent_student_links.status <> 'active'
         RETURNING id`,
        [guardianId, studentId, tokenHash, expiresAt, actor(request).id],
      );
      if (!inserted.rowCount) return { status: 'link_already_active' as const };
      await client.query(
        'INSERT INTO audit_events (actor_user_id, action, entity_type, entity_id, metadata) VALUES ($1,$2,$3,$4,$5)',
        [actor(request).id, 'guardian.student_link_invited', 'parent_student_link', inserted.rows[0].id,
          JSON.stringify({ guardianId, studentId, expiresAt: expiresAt.toISOString() })],
      );
      return { status: 'invited' as const };
    });
    if (result.status === 'guardian_not_found' || result.status === 'student_not_found') {
      response.status(404).json({ error: result.status }); return;
    }
    if (result.status === 'link_already_active') { response.status(409).json({ error: result.status }); return; }
    response.status(201).json({
      status: 'invited',
      invitationToken: token,
      expiresAt: expiresAt.toISOString(),
      instruction: 'Berikan token ini kepada wali melalui kanal aman. Token hanya ditampilkan sekali dan wali harus masuk lalu menyetujuinya.',
    });
  } catch (error) { handleError(error, response, next); }
});

export const adminRouter = router;

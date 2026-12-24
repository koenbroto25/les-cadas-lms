import { Router, type Request, type Response, type NextFunction, type RequestHandler } from 'express';
import { requireAuth, type AuthUser } from './auth';
import { withSystemUserContext, withUserContext } from './db';

const router = Router();
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
type Role = AuthUser['role'];

function requireRole(...roles: Role[]): RequestHandler {
  return (request, response, next) => {
    if (!request.authUser) { response.status(401).json({ error: 'authentication_required' }); return; }
    if (!roles.includes(request.authUser.role)) { response.status(403).json({ error: 'role_forbidden' }); return; }
    next();
  };
}
function actor(request: Request): AuthUser {
  if (!request.authUser) throw new Error('Authenticated actor missing');
  return request.authUser;
}
function errorHandler(error: unknown, response: Response, next: NextFunction): void {
  if (typeof error === 'object' && error !== null && 'code' in error && error.code === '23505') {
    response.status(409).json({ error: 'already_exists' }); return;
  }
  next(error);
}

router.use(requireAuth);

router.get('/teacher/classes', requireRole('teacher'), async (request, response, next) => {
  try {
    const rows = await withUserContext(actor(request), async client => {
      const result = await client.query(
        `SELECT c.id, c.name, c.school_level, c.grade, c.academic_year,
          count(DISTINCT ce.student_id)::int AS student_count,
          count(DISTINCT lm.id)::int AS material_count,
          COALESCE(json_agg(DISTINCT jsonb_build_object('id', cs.id, 'name', s.name)) FILTER (WHERE cs.id IS NOT NULL), '[]'::json) AS subjects
         FROM classes c
         JOIN class_teachers ct ON ct.class_id = c.id
         LEFT JOIN class_enrollments ce ON ce.class_id = c.id AND ce.status = 'active'
         LEFT JOIN class_subjects cs ON cs.class_id = c.id
         LEFT JOIN subjects s ON s.id = cs.subject_id
         LEFT JOIN learning_materials lm ON lm.class_subject_id = cs.id
         WHERE ct.teacher_id = $1 AND c.is_active = true
         GROUP BY c.id ORDER BY c.academic_year DESC, c.name`,
        [actor(request).id],
      );
      return result.rows;
    });
    response.json({ classes: rows });
  } catch (error) { next(error); }
});

router.get('/teacher/classes/:classId/materials', requireRole('teacher'), async (request, response, next) => {
  try {
    const classId = Array.isArray(request.params.classId) ? request.params.classId[0] : request.params.classId;
    if (!UUID.test(classId)) { response.status(400).json({ error: 'invalid_class_id' }); return; }
    const rows = await withUserContext(actor(request), async client => {
      const result = await client.query(
        `SELECT lm.id, lm.title, lm.description, lm.content_kind, lm.content_data,
          lm.publication_status, lm.sort_order, lm.created_at, lm.updated_at,
          cs.id AS class_subject_id, s.name AS subject_name
         FROM learning_materials lm
         JOIN class_subjects cs ON cs.id = lm.class_subject_id
         JOIN subjects s ON s.id = cs.subject_id
         JOIN class_teachers ct ON ct.class_id = cs.class_id
         WHERE cs.class_id = $1 AND ct.teacher_id = $2
         ORDER BY lm.sort_order, s.name, lm.created_at DESC`,
        [classId, actor(request).id],
      );
      return result.rows;
    });
    response.json({ materials: rows });
  } catch (error) { next(error); }
});

router.post('/teacher/materials', requireRole('teacher'), async (request, response, next) => {
  try {
    const { classSubjectId, title, description, contentKind, contentData, publicationStatus } = request.body ?? {};
    if (typeof classSubjectId !== 'string' || !UUID.test(classSubjectId)) { response.status(400).json({ error: 'invalid_class_subject_id' }); return; }
    if (typeof title !== 'string' || title.trim().length < 2 || title.trim().length > 180) { response.status(400).json({ error: 'invalid_title' }); return; }
    if (!['text', 'link', 'video', 'file'].includes(contentKind)) { response.status(400).json({ error: 'unsupported_content_kind' }); return; }
    if (description !== undefined && description !== null && (typeof description !== 'string' || description.length > 2000)) { response.status(400).json({ error: 'invalid_description' }); return; }
    if (contentData !== undefined && (contentData === null || typeof contentData !== 'object' || Array.isArray(contentData))) { response.status(400).json({ error: 'invalid_content_data' }); return; }
    if (publicationStatus !== undefined && !['draft', 'published'].includes(publicationStatus)) { response.status(400).json({ error: 'invalid_publication_status' }); return; }
    const created = await withUserContext(actor(request), async client => {
      const result = await client.query(
        `INSERT INTO learning_materials
          (class_subject_id, created_by, title, description, content_kind, content_data, publication_status, published_at)
         SELECT cs.id, $2, $3, $4, $5, $6::jsonb, $7,
           CASE WHEN $7 = 'published' THEN now() ELSE NULL END
         FROM class_subjects cs JOIN class_teachers ct ON ct.class_id = cs.class_id
         WHERE cs.id = $1 AND ct.teacher_id = $2
         RETURNING id, class_subject_id, title, description, content_kind, content_data, publication_status, created_at`,
        [classSubjectId, actor(request).id, title.trim(), description ?? null, contentKind, JSON.stringify(contentData ?? {}), publicationStatus ?? 'draft'],
      );
      return result.rows[0] ?? null;
    });
    if (!created) { response.status(404).json({ error: 'assigned_class_subject_not_found' }); return; }
    response.status(201).json({ material: created });
  } catch (error) { errorHandler(error, response, next); }
});

router.patch('/teacher/materials/:materialId', requireRole('teacher'), async (request, response, next) => {
  try {
    const materialId = Array.isArray(request.params.materialId) ? request.params.materialId[0] : request.params.materialId;
    if (!UUID.test(materialId)) { response.status(400).json({ error: 'invalid_material_id' }); return; }
    const { title, description, contentData, publicationStatus, sortOrder } = request.body ?? {};
    if (title !== undefined && (typeof title !== 'string' || title.trim().length < 2 || title.trim().length > 180)) { response.status(400).json({ error: 'invalid_title' }); return; }
    if (sortOrder !== undefined && (!Number.isInteger(sortOrder) || sortOrder < 0 || sortOrder > 1000000)) { response.status(400).json({ error: 'invalid_sort_order' }); return; }
    if (description !== undefined && description !== null && (typeof description !== 'string' || description.length > 2000)) { response.status(400).json({ error: 'invalid_description' }); return; }
    if (contentData !== undefined && (contentData === null || typeof contentData !== 'object' || Array.isArray(contentData))) { response.status(400).json({ error: 'invalid_content_data' }); return; }
    if (publicationStatus !== undefined && !['draft', 'published', 'archived'].includes(publicationStatus)) { response.status(400).json({ error: 'invalid_publication_status' }); return; }
    if (![title, description, contentData, publicationStatus, sortOrder].some(value => value !== undefined)) { response.status(400).json({ error: 'no_changes' }); return; }
    const updated = await withUserContext(actor(request), async client => {
      const result = await client.query(
        `UPDATE learning_materials lm SET
          title = COALESCE($3, lm.title),
          description = CASE WHEN $4::boolean THEN $5 ELSE lm.description END,
          content_data = COALESCE($6::jsonb, lm.content_data),
          publication_status = COALESCE($7, lm.publication_status),
          sort_order = COALESCE($8, lm.sort_order),
          published_at = CASE WHEN $7 = 'published' AND lm.published_at IS NULL THEN now() ELSE lm.published_at END,
          updated_at = now()
         WHERE lm.id = $1 AND EXISTS (
           SELECT 1 FROM class_subjects cs JOIN class_teachers ct ON ct.class_id = cs.class_id
           WHERE cs.id = lm.class_subject_id AND ct.teacher_id = $2
         )
         RETURNING lm.id, lm.title, lm.description, lm.content_data, lm.publication_status, lm.sort_order, lm.updated_at`,
        [materialId, actor(request).id, title === undefined ? null : title.trim(), description !== undefined, description ?? null, contentData === undefined ? null : JSON.stringify(contentData), publicationStatus ?? null, sortOrder ?? null],
      );
      const material = result.rows[0] ?? null;
      if (material) {
        await client.query(
          'INSERT INTO audit_events (actor_user_id, action, entity_type, entity_id, metadata) VALUES ($1, $2, $3, $4, $5)',
          [actor(request).id, 'material.updated', 'learning_material', materialId, JSON.stringify({
            titleChanged: title !== undefined, descriptionChanged: description !== undefined,
            contentChanged: contentData !== undefined, publicationStatusChanged: publicationStatus !== undefined,
            sortOrderChanged: sortOrder !== undefined,
          })],
        );
      }
      return material;
    });
    if (!updated) { response.status(404).json({ error: 'material_not_found' }); return; }
    response.json({ material: updated });
  } catch (error) { next(error); }
});

router.get('/teacher/results', requireRole('teacher'), async (request, response, next) => {
  try {
    const classId = typeof request.query.classId === 'string' ? request.query.classId : '';
    if (!UUID.test(classId)) { response.status(400).json({ error: 'invalid_class_id' }); return; }
    const rows = await withUserContext(actor(request), async client => {
      const result = await client.query(
        `SELECT u.id AS student_id, u.full_name AS student_name, lm.id AS material_id, lm.title AS material_title,
          count(aa.id)::int AS attempts_count, max(aa.score_raw) AS best_score,
          bool_or(aa.completion_status = 'completed') AS completed,
          max(aa.completed_at) AS last_completed_at
         FROM class_teachers ct
         JOIN class_enrollments ce ON ce.class_id = ct.class_id AND ce.status = 'active'
         JOIN app_users u ON u.id = ce.student_id
         JOIN class_subjects cs ON cs.class_id = ct.class_id
         JOIN learning_materials lm ON lm.class_subject_id = cs.id
         LEFT JOIN activity_attempts aa ON aa.material_id = lm.id AND aa.student_id = u.id
         WHERE ct.class_id = $1 AND ct.teacher_id = $2
         GROUP BY u.id, u.full_name, lm.id, lm.title
         ORDER BY u.full_name, lm.title`,
        [classId, actor(request).id],
      );
      return result.rows;
    });
    response.json({ results: rows });
  } catch (error) { next(error); }
});

router.get('/student/classes', requireRole('student'), async (request, response, next) => {
  try {
    const rows = await withUserContext(actor(request), async client => {
      const result = await client.query(
        `SELECT c.id, c.name, c.school_level, c.grade, c.academic_year,
          count(DISTINCT lm.id)::int AS published_material_count
         FROM class_enrollments ce
         JOIN classes c ON c.id = ce.class_id
         LEFT JOIN class_subjects cs ON cs.class_id = c.id
         LEFT JOIN learning_materials lm ON lm.class_subject_id = cs.id AND lm.publication_status = 'published'
         WHERE ce.student_id = $1 AND ce.status = 'active' AND c.is_active = true
         GROUP BY c.id ORDER BY c.academic_year DESC, c.name`,
        [actor(request).id],
      );
      return result.rows;
    });
    response.json({ classes: rows });
  } catch (error) { next(error); }
});


router.post('/student/materials/:materialId/open', requireRole('student'), async (request, response, next) => {
  try {
    const materialId = Array.isArray(request.params.materialId) ? request.params.materialId[0] : request.params.materialId;
    if (!UUID.test(materialId)) { response.status(400).json({ error: 'invalid_material_id' }); return; }
    const opened = await withSystemUserContext(actor(request), async client => {
      const result = await client.query(
        'INSERT INTO student_progress (student_id, material_id, completion_status, attempts_count, last_accessed_at, updated_at) ' +
        "SELECT $1, lm.id, 'in_progress', 0, now(), now() FROM learning_materials lm " +
        'JOIN class_subjects cs ON cs.id = lm.class_subject_id JOIN classes c ON c.id = cs.class_id ' +
        'JOIN class_enrollments ce ON ce.class_id = c.id ' +
        "WHERE lm.id = $2 AND lm.publication_status = 'published' AND c.is_active = true AND ce.student_id = $1 AND ce.status = 'active' " +
        'ON CONFLICT (student_id, material_id) DO UPDATE SET ' +
        "completion_status = CASE WHEN student_progress.completion_status = 'completed' THEN 'completed' ELSE 'in_progress' END, " +
        'last_accessed_at = now(), updated_at = now() ' +
        'RETURNING material_id, completion_status, last_accessed_at',
        [actor(request).id, materialId],
      );
      return result.rows[0] ?? null;
    });
    if (!opened) { response.status(404).json({ error: 'published_enrolled_material_not_found' }); return; }
    response.json({ status: 'opened', progress: opened });
  } catch (error) { next(error); }
});

router.get('/student/materials', requireRole('student'), async (request, response, next) => {
  try {
    const rows = await withUserContext(actor(request), async client => {
      const result = await client.query(
        `SELECT lm.id, lm.title, lm.description, lm.content_kind, lm.content_data,
          lm.published_at, c.id AS class_id, c.name AS class_name, s.name AS subject_name,
          COALESCE(sp.completion_status, 'not_started') AS completion_status,
          sp.best_score, sp.attempts_count
         FROM learning_materials lm
         JOIN class_subjects cs ON cs.id = lm.class_subject_id
         JOIN classes c ON c.id = cs.class_id
         JOIN class_enrollments ce ON ce.class_id = c.id
         JOIN subjects s ON s.id = cs.subject_id
         LEFT JOIN student_progress sp ON sp.material_id = lm.id AND sp.student_id = $1
         WHERE ce.student_id = $1 AND ce.status = 'active' AND c.is_active = true
           AND lm.publication_status = 'published'
         ORDER BY c.name, s.name, lm.sort_order, lm.published_at DESC`,
        [actor(request).id],
      );
      return result.rows;
    });
    response.json({ materials: rows });
  } catch (error) { next(error); }
});

router.get('/student/progress', requireRole('student'), async (request, response, next) => {
  try {
    const rows = await withUserContext(actor(request), async client => {
      const result = await client.query(
        `SELECT sp.material_id, lm.title, sp.completion_status, sp.best_score,
          sp.attempts_count, sp.last_accessed_at, sp.completed_at
         FROM student_progress sp
         JOIN learning_materials lm ON lm.id = sp.material_id
         WHERE sp.student_id = $1
         ORDER BY sp.updated_at DESC`,
        [actor(request).id],
      );
      return result.rows;
    });
    response.json({ progress: rows });
  } catch (error) { next(error); }
});

export const learningRouter = router;

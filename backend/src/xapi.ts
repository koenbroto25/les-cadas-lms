import { Router, type Request, type RequestHandler } from 'express';
import { requireAuth, type AuthUser } from './auth';
import { withSystemUserContext } from './db';
import { normalizedScorePercent } from './xapi-score';
import { authorizeRole } from './authorization';

const router = Router();
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const ANSWERED = 'http://adlnet.gov/expapi/verbs/answered';

type NormalizedAnswered = {
  eventId: string;
  objectId: string;
  scoreRaw: number;
  scoreMax: number;
  success: boolean | null;
  completion: boolean;
  payload: Record<string, unknown>;
};

function record(value: unknown): Record<string, unknown> | null {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
    ? value as Record<string, unknown> : null;
}

/** Validate only the xAPI fields supported by this LMS. Actor identity is deliberately ignored. */
type ExistingEvent = { student_id: string; material_id: string; same_payload: boolean };
export type EventReplayStatus = 'duplicate' | 'event_id_conflict' | 'not_available';

/** An event ID is idempotent only for the same actor, material and normalized payload. */
export function classifyExistingEvent(
  existing: ExistingEvent | null,
  actorId: string,
  materialId: string,
): EventReplayStatus {
  if (!existing) return 'not_available';
  if (existing.student_id !== actorId || existing.material_id !== materialId || !existing.same_payload) {
    return 'event_id_conflict';
  }
  return 'duplicate';
}

export function normalizeAnsweredStatement(input: unknown): NormalizedAnswered | null {
  const statement = record(input);
  if (!statement || typeof statement.id !== 'string' || !UUID.test(statement.id)) return null;
  const verb = record(statement.verb);
  if (verb?.id !== ANSWERED) return null;
  const object = record(statement.object);
  if (typeof object?.id !== 'string' || !object.id.startsWith('urn:les-cadas:h5p:') || object.id.length > 512) return null;
  const result = record(statement.result);
  const score = record(result?.score);
  const raw = score?.raw;
  const max = score?.max;
  if (typeof raw !== 'number' || !Number.isFinite(raw) || typeof max !== 'number' || !Number.isFinite(max)
    || max <= 0 || max > 1000 || raw < 0 || raw > max) return null;
  if (typeof result?.completion !== 'boolean') return null;
  if (result.success !== undefined && typeof result.success !== 'boolean') return null;

  const success = typeof result.success === 'boolean' ? result.success : null;
  const payload = {
    verb: ANSWERED,
    object: { id: object.id },
    result: { score: { raw, max }, success, completion: result.completion },
  };
  return {
    eventId: statement.id,
    objectId: object.id,
    scoreRaw: raw,
    scoreMax: max,
    success,
    completion: result.completion,
    payload,
  };
}

const studentOnly: RequestHandler = (request, response, next) => {
  const decision = authorizeRole(request.authUser?.role, ['student'], 'student_required');
  if (!decision.allowed) { response.status(decision.status).json({ error: decision.error }); return; }
  next();
};

function actor(request: Request): AuthUser {
  if (!request.authUser) throw new Error('Authenticated actor missing');
  return request.authUser;
}

router.use(requireAuth, studentOnly);

router.post('/materials/:materialId/xapi', async (request, response, next) => {
  try {
    const materialId = Array.isArray(request.params.materialId) ? request.params.materialId[0] : request.params.materialId;
    if (!UUID.test(materialId)) { response.status(400).json({ error: 'invalid_material_id' }); return; }
    const statement = normalizeAnsweredStatement(request.body?.statement);
    if (!statement) { response.status(400).json({ error: 'invalid_xapi_statement' }); return; }
    if (statement.objectId !== `urn:les-cadas:h5p:${materialId}`) {
      response.status(400).json({ error: 'xapi_object_material_mismatch' }); return;
    }

    const result = await withSystemUserContext(actor(request), async client => {
      // Serialize attempt numbering per student/material. A repeated statement ID is a no-op.
      await client.query(
        'SELECT pg_advisory_xact_lock(hashtextextended($1, 0))',
        [actor(request).id + ':' + materialId],
      );
      const inserted = await client.query(
        `INSERT INTO activity_attempts
          (material_id, student_id, attempt_number, score_raw, score_max, completion_status,
           success, event_id, event_payload, completed_at)
         SELECT lm.id, $2,
           COALESCE((SELECT max(existing.attempt_number) FROM activity_attempts existing
                     WHERE existing.material_id = lm.id AND existing.student_id = $2), 0) + 1,
           $3, $4, CASE WHEN $6 THEN 'completed' ELSE 'incomplete' END,
           $5, $7, $8::jsonb, CASE WHEN $6 THEN now() ELSE NULL END
         FROM learning_materials lm
         JOIN class_subjects cs ON cs.id = lm.class_subject_id
         JOIN class_enrollments ce ON ce.class_id = cs.class_id
         WHERE lm.id = $1 AND lm.content_kind = 'h5p'
           AND lm.publication_status = 'published'
           AND ce.student_id = $2 AND ce.status = 'active'
         ON CONFLICT (event_id) DO NOTHING
         RETURNING id, attempt_number`,
        [materialId, actor(request).id, statement.scoreRaw, statement.scoreMax,
          statement.success, statement.completion, statement.eventId, JSON.stringify(statement.payload)],
      );
      if (!inserted.rowCount) {
        const existing = await client.query(
          'SELECT student_id, material_id, event_payload = $2::jsonb AS same_payload FROM activity_attempts WHERE event_id = $1',
          [statement.eventId, JSON.stringify(statement.payload)],
        );
        return { status: classifyExistingEvent(existing.rows[0] ?? null, actor(request).id, materialId) };
      }

      await client.query(
        `INSERT INTO student_progress
          (student_id, material_id, completion_status, best_score, attempts_count, last_accessed_at, completed_at, updated_at)
         VALUES ($1, $2, CASE WHEN $3 THEN 'completed' ELSE 'in_progress' END, $4, 1, now(),
                 CASE WHEN $3 THEN now() ELSE NULL END, now())
         ON CONFLICT (student_id, material_id) DO UPDATE SET
           completion_status = CASE
             WHEN student_progress.completion_status = 'completed' OR EXCLUDED.completion_status = 'completed'
             THEN 'completed' ELSE 'in_progress' END,
           best_score = CASE WHEN student_progress.best_score IS NULL THEN EXCLUDED.best_score
                             ELSE GREATEST(student_progress.best_score, EXCLUDED.best_score) END,
           attempts_count = student_progress.attempts_count + 1,
           last_accessed_at = now(),
           completed_at = CASE WHEN EXCLUDED.completion_status = 'completed'
                               THEN COALESCE(student_progress.completed_at, now())
                               ELSE student_progress.completed_at END,
           updated_at = now()`,
        [actor(request).id, materialId, statement.completion, normalizedScorePercent(statement.scoreRaw, statement.scoreMax)],
      );
      return { status: 'recorded' as const, attemptNumber: inserted.rows[0].attempt_number };
    });

    if (result.status === 'not_available') { response.status(404).json({ error: 'published_enrolled_h5p_material_not_found' }); return; }
    if (result.status === 'event_id_conflict') { response.status(409).json({ error: 'xapi_event_id_conflict' }); return; }
    response.status(200).json(result);
  } catch (error) { next(error); }
});

export const xapiRouter = router;

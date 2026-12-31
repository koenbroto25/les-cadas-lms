import { Router, type Request, type RequestHandler } from 'express';
import { requireAuth, type AuthUser } from './auth';
import { withSystemUserContext, withUserContext } from './db';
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
  registration: string;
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
  const context = record(statement.context);
  const registration = typeof context?.registration === 'string' && UUID.test(context.registration)
    ? context.registration : statement.id;
  const payload = {
    verb: ANSWERED,
    object: { id: object.id },
    context: { registration },
    result: { score: { raw, max }, success, completion: result.completion },
  };
  return {
    eventId: statement.id,
    objectId: object.id,
    scoreRaw: raw,
    scoreMax: max,
    success,
    completion: result.completion,
    registration,
    payload,
  };
}

const studentOnly: RequestHandler = (request, response, next) => {
  const decision = authorizeRole(request.authUser?.role, ['student'], 'student_required');
  if (decision.allowed === false) { response.status(decision.status).json({ error: decision.error }); return; }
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
      // One browser player registration is one logical attempt; each xAPI answer stays auditable.
      const session = await client.query(
        `SELECT
           max((event_payload #>> '{context,attemptNumber}')::int)
             FILTER (WHERE event_payload #>> '{context,registration}' = $3) AS session_attempt_number,
           count(DISTINCT COALESCE(NULLIF(event_payload #>> '{context,registration}', ''), event_id::text)) + 1 AS next_attempt_number,
           COALESCE(max(attempt_number), 0) + 1 AS next_event_number
         FROM activity_attempts WHERE material_id = $1 AND student_id = $2`,
        [materialId, actor(request).id, statement.registration],
      );
      const isNewAttempt = session.rows[0].session_attempt_number === null;
      const attemptNumber = isNewAttempt ? session.rows[0].next_attempt_number : session.rows[0].session_attempt_number;
      const persistedPayload = {
        ...statement.payload,
        context: { registration: statement.registration, attemptNumber },
      };
      const inserted = await client.query(
        `INSERT INTO activity_attempts
          (material_id, student_id, attempt_number, score_raw, score_max, completion_status,
           success, event_id, event_payload, completed_at)
         SELECT lm.id, $2, $9,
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
          statement.success, statement.completion, statement.eventId, JSON.stringify(persistedPayload), session.rows[0].next_event_number],
      );
      if (!inserted.rowCount) {
        const existing = await client.query(
          `SELECT student_id, material_id, event_payload #- '{context,attemptNumber}' = $2::jsonb AS same_payload FROM activity_attempts WHERE event_id = $1`,
          [statement.eventId, JSON.stringify(statement.payload)],
        );
        return { status: classifyExistingEvent(existing.rows[0] ?? null, actor(request).id, materialId) };
      }

      await client.query(
        `INSERT INTO student_progress
          (student_id, material_id, completion_status, best_score, attempts_count, last_accessed_at, completed_at, updated_at)
         VALUES ($1, $2, CASE WHEN $3 THEN 'completed' ELSE 'in_progress' END, $4, $5, now(),
                 CASE WHEN $3 THEN now() ELSE NULL END, now())
         ON CONFLICT (student_id, material_id) DO UPDATE SET
           completion_status = CASE
             WHEN student_progress.completion_status = 'completed' OR EXCLUDED.completion_status = 'completed'
             THEN 'completed' ELSE 'in_progress' END,
           best_score = CASE WHEN student_progress.best_score IS NULL THEN EXCLUDED.best_score
                             ELSE GREATEST(student_progress.best_score, EXCLUDED.best_score) END,
           attempts_count = student_progress.attempts_count + EXCLUDED.attempts_count,
           last_accessed_at = now(),
           completed_at = CASE WHEN EXCLUDED.completion_status = 'completed'
                               THEN COALESCE(student_progress.completed_at, now())
                               ELSE student_progress.completed_at END,
           updated_at = now()`,
        [actor(request).id, materialId, statement.completion, normalizedScorePercent(statement.scoreRaw, statement.scoreMax), isNewAttempt ? 1 : 0],
      );
      return { status: 'recorded' as const, attemptNumber, eventNumber: inserted.rows[0].attempt_number };
    });

    if (result.status === 'not_available') { response.status(404).json({ error: 'published_enrolled_h5p_material_not_found' }); return; }
    if (result.status === 'event_id_conflict') { response.status(409).json({ error: 'xapi_event_id_conflict' }); return; }
    response.status(200).json(result);
  } catch (error) { next(error); }
});

const MAX_H5P_STATE_BYTES = 48 * 1024;
type H5PContentUserData = {
  dataType: 'state';
  previousState?: string;
  subContentId: string;
  reset?: true;
};

export function normalizeH5PContentUserData(input: unknown): H5PContentUserData[] | null {
  if (!Array.isArray(input) || input.length > 25) return null;
  const normalized: H5PContentUserData[] = [];
  const seen = new Set<string>();
  const append = (subContentId: unknown, state: unknown, reset = false): boolean => {
    const id = subContentId === undefined ? '*' : subContentId;
    if (typeof id !== 'string' || id.length < 1 || id.length > 128 || seen.has(id)) return false;
    if (reset) {
      normalized.push({ dataType: 'state', subContentId: id, reset: true });
      seen.add(id);
      return true;
    }
    if (typeof state !== 'string' || Buffer.byteLength(state, 'utf8') < 1
      || Buffer.byteLength(state, 'utf8') > MAX_H5P_STATE_BYTES) return false;
    try { JSON.parse(state); } catch { return false; }
    normalized.push({ dataType: 'state', previousState: state, subContentId: id });
    seen.add(id);
    return true;
  };

  for (const item of input) {
    const value = record(item);
    if (!value) return null;
    // Public H5PStandalone option shape.
    if (value.dataType === 'state') {
      if (!append(value.subContentId, value.previousState, value.reset === true)) return null;
      continue;
    }
    // H5PIntegration.contents[cid].contentUserData runtime shape:
    // [{ "*": { state: JSON_STRING } }] or [{ "*": "RESET" }].
    const entries = Object.entries(value);
    if (!entries.length) return null;
    for (const [subContentId, stateValue] of entries) {
      if (stateValue === 'RESET') {
        if (!append(subContentId, undefined, true)) return null;
        continue;
      }
      const stateRecord = record(stateValue);
      if (!stateRecord || !append(subContentId, stateRecord.state)) return null;
    }
  }
  return normalized;
}

async function findAccessibleStudentH5P(client: import('pg').PoolClient, materialId: string, studentId: string): Promise<boolean> {
  const result = await client.query(
    `SELECT lm.id FROM learning_materials lm
     JOIN class_subjects cs ON cs.id = lm.class_subject_id
     JOIN class_enrollments ce ON ce.class_id = cs.class_id
     WHERE lm.id = $1 AND lm.content_kind = 'h5p'
       AND lm.publication_status = 'published'
       AND ce.student_id = $2 AND ce.status = 'active'
     LIMIT 1`,
    [materialId, studentId],
  );
  return Boolean(result.rowCount);
}

router.get('/materials/:materialId/h5p-state', async (request, response, next) => {
  try {
    const materialId = Array.isArray(request.params.materialId) ? request.params.materialId[0] : request.params.materialId;
    if (!UUID.test(materialId)) { response.status(400).json({ error: 'invalid_material_id' }); return; }
    const contentUserData = await withUserContext(actor(request), async client => {
      if (!await findAccessibleStudentH5P(client, materialId, actor(request).id)) return null;
      const result = await client.query(
        `SELECT data_type, previous_state, sub_content_id
         FROM h5p_content_user_data
         WHERE student_id = $1 AND material_id = $2
         ORDER BY sub_content_id`,
        [actor(request).id, materialId],
      );
      return result.rows.map(row => ({
        dataType: row.data_type,
        previousState: row.previous_state,
        subContentId: row.sub_content_id,
      }));
    });
    if (contentUserData === null) { response.status(404).json({ error: 'published_enrolled_h5p_material_not_found' }); return; }
    response.json({ contentUserData });
  } catch (error) { next(error); }
});

router.put('/materials/:materialId/h5p-state', async (request, response, next) => {
  try {
    const materialId = Array.isArray(request.params.materialId) ? request.params.materialId[0] : request.params.materialId;
    if (!UUID.test(materialId)) { response.status(400).json({ error: 'invalid_material_id' }); return; }
    const contentUserData = normalizeH5PContentUserData(request.body?.contentUserData);
    if (!contentUserData) { response.status(400).json({ error: 'invalid_h5p_content_user_data' }); return; }
    const saved = await withUserContext(actor(request), async client => {
      if (!await findAccessibleStudentH5P(client, materialId, actor(request).id)) return null;
      if (contentUserData.length === 0) {
        await client.query(
          'DELETE FROM h5p_content_user_data WHERE student_id = $1 AND material_id = $2',
          [actor(request).id, materialId],
        );
      }
      for (const state of contentUserData) {
        if (state.reset) {
          await client.query(
            'DELETE FROM h5p_content_user_data WHERE student_id = $1 AND material_id = $2 AND data_type = $3 AND sub_content_id = $4',
            [actor(request).id, materialId, state.dataType, state.subContentId],
          );
          continue;
        }
        await client.query(
          `INSERT INTO h5p_content_user_data
            (student_id, material_id, data_type, sub_content_id, previous_state, updated_at)
           VALUES ($1, $2, $3, $4, $5, now())
           ON CONFLICT (student_id, material_id, data_type, sub_content_id)
           DO UPDATE SET previous_state = EXCLUDED.previous_state, updated_at = now()`,
          [actor(request).id, materialId, state.dataType, state.subContentId, state.previousState],
        );
      }
      return contentUserData.length;
    });
    if (saved === null) { response.status(404).json({ error: 'published_enrolled_h5p_material_not_found' }); return; }
    response.json({ status: 'saved', saved });
  } catch (error) { next(error); }
});

export const xapiRouter = router;

process.env.NODE_ENV = 'test';

const test = require('node:test');
const assert = require('node:assert/strict');
const supertest = require('supertest');
const { app } = require('../dist/app.js');
const { setPoolForTests } = require('../dist/db.js');

const MATERIAL_ID = '3a91a9c1-47c8-4f8d-8b90-4b8e7d4b2c11';
const STUDENT_ID = '9f6b82a0-ff23-4bca-a4a8-73e7b12c5f01';
const COOKIE = 'les_cadas_session=dynamic-security-test-session';
const ORIGIN = 'http://127.0.0.1:4173';

class MemoryPool {
  role = 'student';
  materialAccessible = true;
  attempts = new Map();
  progress = new Map();
  userStates = new Map();
  locks = new Map();
  connectCount = 0;
  failProgressWrite = false;

  reset() {
    this.attempts.clear();
    this.progress.clear();
    this.userStates.clear();
    this.materialAccessible = true;
    this.role = 'student';
    this.connectCount = 0;
    this.failProgressWrite = false;
  }

  async query(sql) {
    if (sql.includes('app_auth_lookup_session')) {
      return { rows: [{ id: STUDENT_ID, email: 'student@example.invalid', full_name: 'Test Student', role: this.role }], rowCount: 1 };
    }
    throw new Error('Unexpected pool query: ' + sql);
  }

  async connect() {
    this.connectCount += 1;
    let releaseLock;
    let transactionSnapshot = null;
    const pool = this;
    return {
      query: async (sql, params = []) => {
        if (sql.trim() === 'SET LOCAL ROLE les_cadas_runtime') return { rows: [], rowCount: 0 };
        if (sql.trim() === 'BEGIN') {
          transactionSnapshot = {
            attempts: new Map([...pool.attempts].map(([key, value]) => [key, structuredClone(value)])),
            progress: new Map([...pool.progress].map(([key, value]) => [key, structuredClone(value)])),
            userStates: new Map([...pool.userStates].map(([key, value]) => [key, structuredClone(value)])),
          };
          return { rows: [], rowCount: 0 };
        }
        if (sql.trim() === 'COMMIT') { transactionSnapshot = null; return { rows: [], rowCount: 0 }; }
        if (sql.trim() === 'ROLLBACK') {
          if (transactionSnapshot) {
            pool.attempts = transactionSnapshot.attempts;
            pool.progress = transactionSnapshot.progress;
            pool.userStates = transactionSnapshot.userStates;
            transactionSnapshot = null;
          }
          return { rows: [], rowCount: 0 };
        }
        if (sql.includes('set_config(')) return { rows: [], rowCount: 1 };
        if (sql.includes('pg_advisory_xact_lock')) {
          const key = params[0];
          const previous = pool.locks.get(key) ?? Promise.resolve();
          let unlock;
          const gate = new Promise(resolve => { unlock = resolve; });
          const tail = previous.then(() => gate);
          pool.locks.set(key, tail);
          await previous;
          releaseLock = () => {
            unlock();
            if (pool.locks.get(key) === tail) pool.locks.delete(key);
          };
          return { rows: [], rowCount: 1 };
        }
        if (sql.includes('count(DISTINCT COALESCE(NULLIF(event_payload')) {
          const [materialId, studentId, registration] = params;
          const rows = [...pool.attempts.values()].filter(row => row.studentId === studentId && row.materialId === materialId);
          const sessionRows = rows.filter(row => row.registration === registration);
          const registrations = new Set(rows.map(row => row.registration));
          return { rows: [{ session_attempt_number: sessionRows.length ? sessionRows[0].sessionNumber : null,
            next_attempt_number: registrations.size + 1,
            next_event_number: rows.reduce((max, row) => Math.max(max, row.eventNumber), 0) + 1 }], rowCount: 1 };
        }
        if (sql.includes('INSERT INTO activity_attempts')) {
          if (!pool.materialAccessible) return { rows: [], rowCount: 0 };
          const [materialId, studentId, scoreRaw, scoreMax, success, completion, eventId, payloadText, eventNumber] = params;
          if (pool.attempts.has(eventId)) return { rows: [], rowCount: 0 };
          const key = studentId + ':' + materialId;
          const payload = JSON.parse(payloadText);
          const registration = payload.context.registration;
          const prior = [...pool.attempts.values()].find(row => row.key === key && row.registration === registration);
          const sessionNumber = Number(payload.context.attemptNumber) || (prior ? prior.sessionNumber : new Set([...pool.attempts.values()].filter(row => row.key === key).map(row => row.registration)).size + 1);
          pool.attempts.set(eventId, { key, studentId, materialId, scoreRaw, scoreMax, success, completion,
            payload, registration, sessionNumber, eventNumber });
          return { rows: [{ id: 'event-' + eventNumber, attempt_number: eventNumber }], rowCount: 1 };
        }
        if (sql.includes("event_payload #- '{context,attemptNumber}' = $2::jsonb AS same_payload")) {
          const row = pool.attempts.get(params[0]);
          const incoming = JSON.parse(params[1]);
          if (!row) return { rows: [], rowCount: 0 };
          const storedPayload = structuredClone(row.payload);
          if (storedPayload.context) delete storedPayload.context.attemptNumber;
          return { rows: [{
            student_id: row.studentId,
            material_id: row.materialId,
            same_payload: JSON.stringify(storedPayload) === JSON.stringify(incoming),
          }], rowCount: 1 };
        }
        if (sql.includes('INSERT INTO student_progress')) {
          if (pool.failProgressWrite) { pool.failProgressWrite = false; throw new Error('synthetic_progress_write_failure'); }
          const [studentId, materialId, completed, score, attemptIncrement] = params;
          const key = studentId + ':' + materialId;
          const current = pool.progress.get(key);
          const now = new Date().toISOString();
          if (!current) {
            pool.progress.set(key, {
              material_id: materialId, title: 'Fixture H5P', completion_status: completed ? 'completed' : 'in_progress',
              best_score: score, attempts_count: attemptIncrement, last_accessed_at: now,
              completed_at: completed ? now : null, updated_at: now,
            });
          } else {
            current.completion_status = current.completion_status === 'completed' || completed ? 'completed' : 'in_progress';
            current.best_score = current.best_score === null ? score : Math.max(current.best_score, score);
            current.attempts_count += attemptIncrement;
            current.last_accessed_at = now;
            if (completed && !current.completed_at) current.completed_at = now;
            current.updated_at = now;
          }
          return { rows: [], rowCount: 1 };
        }
        if (sql.includes('FROM student_progress sp') && sql.includes('WHERE sp.student_id = $1')) {
          const current = pool.progress.get(params[0] + ':' + MATERIAL_ID);
          return { rows: current ? [current] : [], rowCount: current ? 1 : 0 };
        }
        if (sql.includes('SELECT lm.id FROM learning_materials lm')) {
          return { rows: pool.materialAccessible ? [{ id: params[0] }] : [], rowCount: pool.materialAccessible ? 1 : 0 };
        }
        if (sql.includes('FROM h5p_content_user_data') && sql.includes('SELECT data_type, previous_state, sub_content_id')) {
          const prefix = params[0] + ':' + params[1] + ':';
          const rows = [...pool.userStates.entries()]
            .filter(([key]) => key.startsWith(prefix))
            .map(([, value]) => value);
          return { rows, rowCount: rows.length };
        }
        if (sql.includes('INSERT INTO h5p_content_user_data')) {
          const [studentId, materialId, dataType, subContentId, previousState] = params;
          const key = [studentId, materialId, dataType, subContentId].join(':');
          pool.userStates.set(key, { data_type: dataType, previous_state: previousState, sub_content_id: subContentId });
          return { rows: [], rowCount: 1 };
        }
        if (sql.includes('DELETE FROM h5p_content_user_data')) {
          const [studentId, materialId, dataType, subContentId] = params;
          const prefix = studentId + ':' + materialId + ':';
          for (const key of [...pool.userStates.keys()]) {
            if (!key.startsWith(prefix)) continue;
            if (dataType && !key.startsWith(prefix + dataType + ':' + subContentId)) continue;
            pool.userStates.delete(key);
          }
          return { rows: [], rowCount: 1 };
        }
        throw new Error('Unhandled client query: ' + sql);
      },
      release: () => { if (releaseLock) releaseLock(); },
    };
  }
}

const memoryPool = new MemoryPool();
setPoolForTests(memoryPool);

function statement(eventNumber, raw, max, completion = true, registration = eventNumber.toString(16).padStart(8, '0') + '-1000-4000-8000-000000000001') {
  return {
    id: eventNumber.toString(16).padStart(8, '0') + '-0000-4000-8000-000000000001',
    verb: { id: 'http://adlnet.gov/expapi/verbs/answered' },
    object: { id: 'urn:les-cadas:h5p:' + MATERIAL_ID },
    context: { registration },
    result: { score: { raw, max }, completion },
  };
}

function sendEvent(value, cookie = COOKIE) {
  let call = supertest(app).post('/api/student/materials/' + MATERIAL_ID + '/xapi')
    .set('Origin', ORIGIN).send({ statement: value });
  if (cookie) call = call.set('Cookie', cookie);
  return call;
}

function sendState(method, body, cookie = COOKIE) {
  let call = supertest(app)[method]('/api/student/materials/' + MATERIAL_ID + '/h5p-state');
  if (method !== 'get') call = call.set('Origin', ORIGIN).send(body);
  if (cookie) call = call.set('Cookie', cookie);
  return call;
}

test('dynamic route guards reject missing sessions and cross-role requests before database transactions', async () => {
  memoryPool.reset();
  const unauthenticated = await sendEvent(statement(1, 1, 1), '');
  assert.equal(unauthenticated.status, 401);
  memoryPool.role = 'teacher';
  const wrongRole = await sendEvent(statement(2, 1, 1));
  assert.equal(wrongRole.status, 403);
  assert.equal(wrongRole.body.error, 'student_required');
  memoryPool.role = 'student';
  const tutorRouteWrongRole = await supertest(app).get('/api/teacher/classes').set('Cookie', COOKIE);
  assert.equal(tutorRouteWrongRole.status, 403);
  assert.equal(memoryPool.connectCount, 0, 'role denials must not open transaction clients');
});

test('xAPI route enforces published active enrollment and returns 404 for inaccessible material', async () => {
  memoryPool.reset();
  memoryPool.materialAccessible = false;
  const denied = await sendEvent(statement(3, 1, 2));
  assert.equal(denied.status, 404);
  assert.equal(denied.body.error, 'published_enrolled_h5p_material_not_found');
  assert.equal(memoryPool.attempts.size, 0);
  assert.equal(memoryPool.progress.size, 0);
});

test('xAPI replay is idempotent and progress remains monotonic after lower incomplete scores', async () => {
  memoryPool.reset();
  const first = statement(4, 1, 2, true);
  const recorded = await sendEvent(first);
  assert.equal(recorded.status, 200);
  assert.deepEqual(recorded.body, { status: 'recorded', attemptNumber: 1, eventNumber: 1 });

  const duplicate = await sendEvent(first);
  assert.equal(duplicate.status, 200);
  assert.equal(duplicate.body.status, 'duplicate');
  assert.equal(memoryPool.attempts.size, 1);
  assert.equal(memoryPool.progress.get(STUDENT_ID + ':' + MATERIAL_ID).attempts_count, 1);

  const conflict = await sendEvent(statement(4, 2, 2, true));
  assert.equal(conflict.status, 409);
  assert.equal(conflict.body.error, 'xapi_event_id_conflict');
  assert.equal(memoryPool.attempts.size, 1);

  const lowerIncomplete = await sendEvent(statement(5, 1, 2, false));
  assert.equal(lowerIncomplete.status, 200);
  const higherIncomplete = await sendEvent(statement(6, 3, 4, false));
  assert.equal(higherIncomplete.status, 200);

  const progressResponse = await supertest(app).get('/api/student/progress').set('Cookie', COOKIE);
  assert.equal(progressResponse.status, 200);
  assert.equal(progressResponse.body.progress.length, 1);
  const progress = progressResponse.body.progress[0];
  assert.equal(progress.completion_status, 'completed');
  assert.equal(progress.best_score, 75);
  assert.equal(progress.attempts_count, 3);
  assert.ok(progress.completed_at, 'completion timestamp must be preserved');
});

test('concurrent distinct events serialize attempt numbering and update progress once per event', async () => {
  memoryPool.reset();
  const events = Array.from({ length: 8 }, (_, index) => statement(20 + index, index + 1, 10, index === 7));
  const responses = await Promise.all(events.map(event => sendEvent(event)));
  assert.ok(responses.every(response => response.status === 200));
  const numbers = responses.map(response => response.body.attemptNumber).sort((a, b) => a - b);
  assert.deepEqual(numbers, [1, 2, 3, 4, 5, 6, 7, 8]);
  assert.equal(memoryPool.attempts.size, 8);
  const progress = memoryPool.progress.get(STUDENT_ID + ':' + MATERIAL_ID);
  assert.equal(progress.attempts_count, 8);
  assert.equal(progress.best_score, 80);
  assert.equal(progress.completion_status, 'completed');
});


test('attempt and progress writes roll back atomically when progress persistence fails', async () => {
  memoryPool.reset();
  memoryPool.failProgressWrite = true;
  const event = statement(90, 3, 4, true);
  const failed = await sendEvent(event);
  assert.equal(failed.status, 500);
  assert.equal(memoryPool.attempts.size, 0, 'attempt insert must roll back with failed progress write');
  assert.equal(memoryPool.progress.size, 0, 'failed progress write must not leave a projection row');

  const retried = await sendEvent(event);
  assert.equal(retried.status, 200);
  assert.deepEqual(retried.body, { status: 'recorded', attemptNumber: 1, eventNumber: 1 });
  assert.equal(memoryPool.attempts.size, 1);
  assert.equal(memoryPool.progress.get(STUDENT_ID + ':' + MATERIAL_ID).attempts_count, 1);
});


test('multiple answered events from one H5P player session count as one logical attempt', async () => {
  memoryPool.reset();
  const registration = 'aaaaaaaa-1000-4000-8000-000000000001';
  const events = [statement(101, 1, 4, false, registration), statement(102, 2, 4, false, registration), statement(103, 4, 4, true, registration)];
  const responses = await Promise.all(events.map(event => sendEvent(event)));
  assert.ok(responses.every(response => response.status === 200));
  assert.deepEqual(responses.map(response => response.body.attemptNumber), [1, 1, 1]);
  assert.deepEqual(responses.map(response => response.body.eventNumber).sort((a,b)=>a-b), [1, 2, 3]);
  assert.equal(memoryPool.attempts.size, 3);
  const progress = memoryPool.progress.get(STUDENT_ID + ':' + MATERIAL_ID);
  assert.equal(progress.attempts_count, 1);
  assert.equal(progress.completion_status, 'completed');
  assert.equal(progress.best_score, 100);
  const nextAttempt = await sendEvent(statement(104, 2, 4, false, 'bbbbbbbb-1000-4000-8000-000000000001'));
  assert.equal(nextAttempt.body.attemptNumber, 2);
  assert.equal(nextAttempt.body.eventNumber, 4);
  assert.equal(memoryPool.progress.get(STUDENT_ID + ':' + MATERIAL_ID).attempts_count, 2);
});


test('H5P content state is persisted and restored independently of xAPI attempts', async () => {
  memoryPool.reset();
  const initial = await sendState('get');
  assert.equal(initial.status, 200);
  assert.deepEqual(initial.body, { contentUserData: [] });

  const contentUserData = [{ dataType: 'state', previousState: JSON.stringify({ selectedAnswer: 2 }), subContentId: '*' }];
  const saved = await sendState('put', { contentUserData });
  assert.equal(saved.status, 200);
  assert.deepEqual(saved.body, { status: 'saved', saved: 1 });
  assert.equal(memoryPool.userStates.size, 1);
  assert.equal(memoryPool.attempts.size, 0, 'saving resume state must not create an xAPI attempt');

  const restored = await sendState('get');
  assert.equal(restored.status, 200);
  assert.deepEqual(restored.body.contentUserData, contentUserData);

  const invalid = await sendState('put', { contentUserData: [{ dataType: 'state', previousState: '{broken', subContentId: '*' }] });
  assert.equal(invalid.status, 400);
  assert.equal(invalid.body.error, 'invalid_h5p_content_user_data');
  assert.deepEqual((await sendState('get')).body.contentUserData, contentUserData);

  const reset = await sendState('put', { contentUserData: [{ dataType: 'state', subContentId: '*', reset: true }] });
  assert.equal(reset.status, 200);
  assert.equal(memoryPool.userStates.size, 0);
  await sendState('put', { contentUserData });
  const cleared = await sendState('put', { contentUserData: [] });
  assert.equal(cleared.status, 200);
  assert.equal(memoryPool.userStates.size, 0);
});

test('H5P content state route rejects other roles and inaccessible enrollment', async () => {
  memoryPool.reset();
  memoryPool.role = 'teacher';
  const wrongRole = await sendState('get');
  assert.equal(wrongRole.status, 403);
  assert.equal(wrongRole.body.error, 'student_required');
  assert.equal(memoryPool.connectCount, 0);

  memoryPool.role = 'student';
  memoryPool.materialAccessible = false;
  const missing = await sendState('get');
  assert.equal(missing.status, 404);
  assert.equal(missing.body.error, 'published_enrolled_h5p_material_not_found');
  const deniedWrite = await sendState('put', { contentUserData: [{ dataType: 'state', previousState: '{}', subContentId: '*' }] });
  assert.equal(deniedWrite.status, 404);
  assert.equal(memoryPool.userStates.size, 0);
});

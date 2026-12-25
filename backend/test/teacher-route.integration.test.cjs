process.env.NODE_ENV = 'test';

const test = require('node:test');
const assert = require('node:assert/strict');
const supertest = require('supertest');
const { app } = require('../dist/app.js');
const { setPoolForTests } = require('../dist/db.js');

const TEACHER_ID = '11000000-0000-4000-8000-000000000001';
const STUDENT_ID = '22000000-0000-4000-8000-000000000002';
const ASSIGNED_CLASS_ID = '33000000-0000-4000-8000-000000000003';
const OTHER_CLASS_ID = '44000000-0000-4000-8000-000000000004';
const COOKIE = 'les_cadas_session=teacher-route-test-session';

class TeacherMemoryPool {
  role = 'teacher';
  connectCount = 0;
  lastStudentQuery = null;
  assignments = new Set([ASSIGNED_CLASS_ID]);

  async query(sql) {
    if (sql.includes('app_auth_lookup_session')) {
      return {
        rows: [{ id: this.role === 'teacher' ? TEACHER_ID : STUDENT_ID,
          email: 'fixture@example.invalid', full_name: 'Fixture User', role: this.role }],
        rowCount: 1,
      };
    }
    throw new Error('Unexpected pool query: ' + sql);
  }

  async connect() {
    this.connectCount += 1;
    const pool = this;
    return {
      query: async (sql, params = []) => {
        if (['BEGIN', 'COMMIT', 'ROLLBACK', 'SET LOCAL ROLE les_cadas_runtime'].includes(sql.trim())) return { rows: [], rowCount: 0 };
        if (sql.includes('set_config(')) return { rows: [], rowCount: 1 };
        if (sql.includes('FROM class_teachers ct')
          && sql.includes('JOIN class_enrollments ce')
          && sql.includes('JOIN app_users u')) {
          pool.lastStudentQuery = { sql, params };
          const [classId, teacherId] = params;
          if (teacherId !== TEACHER_ID || !pool.assignments.has(classId)) {
            return { rows: [], rowCount: 0 };
          }
          return {
            rows: [{ id: STUDENT_ID, full_name: 'Siswa Fixture',
              email: 'student@example.invalid', enrolled_at: '2026-12-01T00:00:00.000Z' }],
            rowCount: 1,
          };
        }
        throw new Error('Unhandled client query: ' + sql);
      },
      release: () => undefined,
    };
  }
}

const memory = new TeacherMemoryPool();
setPoolForTests(memory);

function get(path, role = 'teacher') {
  memory.role = role;
  return supertest(app).get(path).set('Cookie', COOKIE);
}

test('non-Tutor roles are rejected before opening a database transaction', async () => {
  memory.connectCount = 0;
  const response = await get('/api/teacher/classes/' + ASSIGNED_CLASS_ID + '/students', 'student');
  assert.equal(response.status, 403);
  assert.equal(response.body.error, 'teacher_required');
  assert.equal(memory.connectCount, 0);
});

test('Tutor can read active students only in a class assigned to the authenticated Tutor', async () => {
  memory.assignments = new Set([ASSIGNED_CLASS_ID]);
  memory.lastStudentQuery = null;

  const assigned = await get('/api/teacher/classes/' + ASSIGNED_CLASS_ID + '/students');
  assert.equal(assigned.status, 200);
  assert.deepEqual(assigned.body.students, [{
    id: STUDENT_ID,
    full_name: 'Siswa Fixture',
    email: 'student@example.invalid',
    enrolled_at: '2026-12-01T00:00:00.000Z',
  }]);
  assert.deepEqual(memory.lastStudentQuery.params, [ASSIGNED_CLASS_ID, TEACHER_ID]);
  assert.match(memory.lastStudentQuery.sql, /ce\.status = 'active'/);
  assert.match(memory.lastStudentQuery.sql, /u\.is_active = true/);

  const unassigned = await get('/api/teacher/classes/' + OTHER_CLASS_ID + '/students');
  assert.equal(unassigned.status, 200);
  assert.deepEqual(unassigned.body.students, []);
  assert.deepEqual(memory.lastStudentQuery.params, [OTHER_CLASS_ID, TEACHER_ID]);
});

test('invalid class identifiers are rejected before a database transaction', async () => {
  memory.connectCount = 0;
  const response = await get('/api/teacher/classes/not-a-uuid/students');
  assert.equal(response.status, 400);
  assert.equal(response.body.error, 'invalid_class_id');
  assert.equal(memory.connectCount, 0);
});

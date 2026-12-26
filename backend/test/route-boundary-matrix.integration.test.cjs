process.env.NODE_ENV = 'test';

const test = require('node:test');
const assert = require('node:assert/strict');
const supertest = require('supertest');
const { app } = require('../dist/app.js');
const { setPoolForTests } = require('../dist/db.js');

const IDS = {
  owner: '11000000-0000-4000-8000-000000000001',
  admin: '22000000-0000-4000-8000-000000000002',
  teacher: '33000000-0000-4000-8000-000000000003',
  student: '44000000-0000-4000-8000-000000000004',
  guardian: '55000000-0000-4000-8000-000000000005',
};
const COOKIE = 'les_cadas_session=route-boundary-matrix-session';

class RouteBoundaryPool {
  role = 'admin';
  connectCount = 0;

  async query(sql) {
    if (sql.includes('app_auth_lookup_session')) {
      return {
        rows: [{
          id: IDS[this.role],
          email: this.role + '@example.invalid',
          full_name: 'Route Matrix Fixture',
          role: this.role,
        }],
        rowCount: 1,
      };
    }
    throw new Error('Unexpected pool-level query: ' + sql);
  }

  async connect() {
    this.connectCount += 1;
    throw new Error('A denied or malformed route must not open a transaction');
  }
}

const pool = new RouteBoundaryPool();
setPoolForTests(pool);

const protectedRoutes = [
  { path: '/api/admin/users', allowed: 'admin' },
  { path: '/api/admin/subjects', allowed: 'admin' },
  { path: '/api/owner/overview', allowed: 'owner' },
  { path: '/api/owner/audit', allowed: 'owner' },
  { path: '/api/teacher/classes', allowed: ['teacher', 'admin'] },
  { path: '/api/student/classes', allowed: 'student' },
  { path: '/api/guardian/children', allowed: 'guardian' },
];

test('protected route matrix rejects missing sessions before opening a transaction', async () => {
  pool.connectCount = 0;
  for (const route of protectedRoutes) {
    const response = await supertest(app).get(route.path);
    assert.equal(response.status, 401, route.path);
    assert.equal(response.body.error, 'authentication_required', route.path);
  }
  assert.equal(pool.connectCount, 0);
});

test('protected route matrix denies every mismatched role before opening a transaction', async () => {
  pool.connectCount = 0;
  const roles = Object.keys(IDS);
  for (const route of protectedRoutes) {
    for (const role of roles.filter(candidate => !(Array.isArray(route.allowed) ? route.allowed : [route.allowed]).includes(candidate))) {
      pool.role = role;
      const response = await supertest(app).get(route.path).set('Cookie', COOKIE);
      assert.equal(response.status, 403, route.path + ' as ' + role);
      assert.equal(pool.connectCount, 0, route.path + ' as ' + role + ' must be rejected before transaction');
    }
  }
});

test('malformed object identifiers are rejected before opening a transaction', async () => {
  const cases = [
    { role: 'admin', method: 'patch', path: '/api/admin/users/not-a-uuid', body: { isActive: false }, error: 'invalid_user_id' },
    { role: 'admin', method: 'patch', path: '/api/admin/classes/not-a-uuid', body: { isActive: false }, error: 'invalid_class_id' },
    { role: 'admin', method: 'patch', path: '/api/admin/subjects/not-a-uuid', body: { isActive: false }, error: 'invalid_subject_id' },
    { role: 'teacher', method: 'get', path: '/api/teacher/classes/not-a-uuid/students', error: 'invalid_class_id' },
    { role: 'student', method: 'post', path: '/api/student/materials/not-a-uuid/open', body: {}, error: 'invalid_material_id' },
  ];

  pool.connectCount = 0;
  for (const item of cases) {
    pool.role = item.role;
    let call = supertest(app)[item.method](item.path).set('Cookie', COOKIE);
    if (item.body) call = call.set('Origin', 'http://127.0.0.1:4173').send(item.body);
    const response = await call;
    assert.equal(response.status, 400, item.path);
    assert.equal(response.body.error, item.error, item.path);
    assert.equal(pool.connectCount, 0, item.path + ' must reject before transaction');
  }
});

test('Owner, Admin, Tutor, Student, Guardian and Finance route families reject every mismatched role', async () => {
  const cases = [
    { path: '/api/owner/audit', allowed: ['owner'] },
    { path: '/api/admin/users', allowed: ['admin'] },
    { path: '/api/teacher/classes', allowed: ['teacher', 'admin'] },
    { path: '/api/student/classes', allowed: ['student'] },
    { path: '/api/guardian/children', allowed: ['guardian'] },
    { path: '/api/finance/owner/overview', allowed: ['owner'] },
    { path: '/api/finance/admin/invoices', allowed: ['admin'] },
  ];
  const roles = Object.keys(IDS); pool.connectCount = 0;
  for (const item of cases) for (const role of roles.filter(candidate => !item.allowed.includes(candidate))) {
    pool.role = role;
    const response = await supertest(app).get(item.path).set('Cookie', COOKIE);
    assert.equal(response.status, 403, item.path + ' as ' + role);
    assert.equal(pool.connectCount, 0, item.path + ' as ' + role + ' must not open a transaction');
  }
});
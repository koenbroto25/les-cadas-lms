process.env.NODE_ENV = 'test';

const test = require('node:test');
const assert = require('node:assert/strict');
const supertest = require('supertest');
const { app } = require('../dist/app.js');
const { setPoolForTests } = require('../dist/db.js');

const ADMIN_ID = '10000000-0000-4000-8000-000000000001';
const OWNER_ID = '20000000-0000-4000-8000-000000000002';
const TUTOR_ID = '30000000-0000-4000-8000-000000000003';
const COOKIE = 'les_cadas_session=admin-route-acceptance-session';
const ORIGIN = 'http://127.0.0.1:4173';

class AdminAcceptancePool {
  role = 'admin';
  connectCount = 0;
  queries = [];
  users = [
    { id: OWNER_ID, email: 'owner@example.invalid', full_name: 'Owner Fixture', role: 'owner', is_active: true, created_at: '2026-12-01T00:00:00.000Z' },
    { id: TUTOR_ID, email: 'tutor@example.invalid', full_name: 'Tutor Fixture', role: 'teacher', is_active: true, created_at: '2026-12-02T00:00:00.000Z' },
  ];
  audit = [];

  async query(sql) {
    if (sql.includes('app_auth_lookup_session')) {
      return { rows: [{ id: this.role === 'admin' ? ADMIN_ID : this.role === 'owner' ? OWNER_ID : TUTOR_ID,
        email: this.role + '@example.invalid', full_name: 'Acceptance Actor', role: this.role }], rowCount: 1 };
    }
    throw new Error('Unexpected pool query: ' + sql);
  }

  async connect() {
    this.connectCount += 1;
    const pool = this;
    return {
      async query(sql, params = []) {
        pool.queries.push({ sql, params });
        if (['BEGIN', 'COMMIT', 'ROLLBACK', 'SET LOCAL ROLE les_cadas_runtime'].includes(sql.trim())) return { rows: [], rowCount: 0 };
        if (sql.includes("set_config('app.user_id'")) return { rows: [], rowCount: 1 };
        if (sql.startsWith('SELECT id, email, full_name, role, is_active, created_at FROM app_users')) {
          const [search, role, active, limit, offset] = params;
          const rows = pool.users.filter(user => user.role !== 'owner'
            && (!search || user.full_name.toLowerCase().includes(search.toLowerCase()) || user.email.includes(search))
            && (!role || user.role === role)
            && (active === null || user.is_active === active))
            .slice(offset, offset + limit);
          return { rows, rowCount: rows.length };
        }
        if (sql.startsWith('SELECT count(*)::int AS total FROM app_users')) {
          const [search, role, active] = params;
          const rows = pool.users.filter(user => user.role !== 'owner'
            && (!search || user.full_name.toLowerCase().includes(search.toLowerCase()) || user.email.includes(search))
            && (!role || user.role === role)
            && (active === null || user.is_active === active));
          return { rows: [{ total: rows.length }], rowCount: 1 };
        }
        if (sql.startsWith('SELECT count(*)::int AS total, count(*) FILTER')) {
          const users = pool.users.filter(user => user.role !== 'owner');
          return { rows: [{ total: users.length, active: users.filter(user => user.is_active).length,
            active_students: 0, active_teachers: users.filter(user => user.role === 'teacher' && user.is_active).length }], rowCount: 1 };
        }
        if (sql.startsWith('INSERT INTO app_users')) {
          const [email, fullName, passwordHash, role] = params;
          const user = { id: '40000000-0000-4000-8000-000000000004', email, full_name: fullName,
            password_hash: passwordHash, role, is_active: true, created_at: '2026-12-30T00:00:00.000Z' };
          pool.users.push(user);
          return { rows: [user], rowCount: 1 };
        }
        if (sql.startsWith('INSERT INTO audit_events')) {
          pool.audit.push({ actor: params[0], action: params[1], entityType: params[2], entityId: params[3], metadata: params[4] });
          return { rows: [], rowCount: 1 };
        }
        if (sql.startsWith('UPDATE app_users')) {
          const user = pool.users.find(row => row.id === params[0] && row.role !== 'owner');
          return { rows: user ? [user] : [], rowCount: user ? 1 : 0 };
        }
        throw new Error('Unexpected transaction query: ' + sql);
      },
      release() {},
    };
  }
}

const memory = new AdminAcceptancePool();
setPoolForTests(memory);

function get(path, role = 'admin') {
  memory.role = role;
  return supertest(app).get(path).set('Cookie', COOKIE);
}
function post(path, body, role = 'admin') {
  memory.role = role;
  return supertest(app).post(path).set('Cookie', COOKIE).set('Origin', ORIGIN).send(body);
}
function patch(path, body, role = 'admin') {
  memory.role = role;
  return supertest(app).patch(path).set('Cookie', COOKIE).set('Origin', ORIGIN).send(body);
}

test('Admin user list is authenticated, excludes Owner, and applies validated filters and pagination', async () => {
  memory.connectCount = 0;
  const response = await get('/api/admin/users?role=teacher&page=1&pageSize=10');
  assert.equal(response.status, 200);
  assert.deepEqual(response.body.users.map(user => user.role), ['teacher']);
  assert.equal(response.body.users.some(user => user.role === 'owner'), false);
  assert.equal(response.body.pagination.total, 1);
  assert.equal(memory.queries.some(entry => entry.sql.includes("AND role <> 'owner'")), true);
});

test('Admin list validation and role denial happen before opening a transaction', async () => {
  memory.connectCount = 0;
  for (const query of ['?page=0', '?pageSize=101', '?role=owner', '?isActive=maybe', '?search=' + 'x'.repeat(121)]) {
    const response = await get('/api/admin/users' + query);
    assert.equal(response.status, 400, query);
  }
  for (const role of ['owner', 'teacher', 'student', 'guardian']) {
    const response = await get('/api/admin/users', role);
    assert.equal(response.status, 403, role);
    assert.equal(response.body.error, 'admin_required');
  }
  assert.equal(memory.connectCount, 0);
});

test('Admin user creation validates role and fields, then appends an actor-scoped audit event', async () => {
  memory.connectCount = 0;
  const invalid = await post('/api/admin/users', { email: 'new@example.invalid', fullName: 'New User',
    password: 'Integration-Password-2026!', role: 'owner' });
  assert.equal(invalid.status, 400);
  assert.equal(invalid.body.error, 'invalid_role');
  assert.equal(memory.connectCount, 0);

  const created = await post('/api/admin/users', { email: ' NewTutor@Example.Invalid ', fullName: ' New Tutor ',
    password: 'Integration-Password-2026!', role: 'teacher' });
  assert.equal(created.status, 201);
  assert.equal(created.body.user.email, 'newtutor@example.invalid');
  assert.equal(created.body.user.full_name, 'New Tutor');
  assert.equal(memory.audit.at(-1).actor, ADMIN_ID);
  assert.equal(memory.audit.at(-1).action, 'user.created');
});

test('Admin cannot deactivate the current Admin or update an Owner account', async () => {
  memory.connectCount = 0;
  const self = await patch('/api/admin/users/' + ADMIN_ID, { isActive: false });
  assert.equal(self.status, 409);
  assert.equal(self.body.error, 'cannot_deactivate_current_admin');

  const owner = await patch('/api/admin/users/' + OWNER_ID, { fullName: 'Attempted Owner Change' });
  assert.equal(owner.status, 404);
  assert.equal(owner.body.error, 'user_not_found');
});

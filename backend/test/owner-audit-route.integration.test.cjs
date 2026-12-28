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
const COOKIE = 'les_cadas_session=owner-audit-route-session';

class OwnerAuditPool {
  role = 'owner';
  connectCount = 0;
  auditArgs = null;
  schemaReady = true;

  async query(sql) {
    if (sql.includes('app_auth_lookup_session')) {
      return { rows: [{ id: IDS[this.role], email: this.role + '@example.invalid', full_name: 'Audit Test', role: this.role }], rowCount: 1 };
    }
    throw new Error('Unexpected pool query: ' + sql);
  }

  async connect() {
    this.connectCount += 1;
    const pool = this;
    return {
      async query(sql, args) {
        if (sql === 'BEGIN' || sql === 'COMMIT' || sql === 'ROLLBACK' || sql === 'SET LOCAL ROLE les_cadas_runtime') return { rows: [], rowCount: 0 };
        if (sql.includes("set_config('app.user_id'")) return { rows: [], rowCount: 1 };
        if (sql.includes('app_owner_audit_page')) {
          if (!pool.schemaReady) { const error = new Error('function does not exist'); error.code = '42883'; throw error; }
          pool.auditArgs = args;
          return { rows: [{ audit: {
            events: [{ id: 7, actor_user_id: IDS.owner, actor_name: 'Owner Test', actor_role: 'owner',
              action: 'owner.bootstrap', entity_type: 'app_user', entity_id: IDS.owner, created_at: '2026-12-26T00:00:00.000Z' }],
            pagination: { page: args[0], pageSize: args[1], total: 1, totalPages: 1 },
          } }], rowCount: 1 };
        }
        throw new Error('Unexpected transaction query: ' + sql);
      },
      release() {},
    };
  }
}

const pool = new OwnerAuditPool();
setPoolForTests(pool);

test('Owner audit returns bounded, filtered projection through the Owner-only database function', async () => {
  pool.role = 'owner';
  pool.auditArgs = null;
  const response = await supertest(app).get('/api/owner/audit?page=2&pageSize=50&action=bootstrap&entityType=app_user&from=2026-01-01&to=2026-12-31').set('Cookie', COOKIE);
  assert.equal(response.status, 200);
  assert.equal(response.body.audit.events[0].action, 'owner.bootstrap');
  assert.deepEqual(pool.auditArgs, [2, 50, 'bootstrap', 'app_user', '2026-01-01', '2026-12-31']);
});

test('Owner audit rejects missing sessions and every non-Owner role before opening a transaction', async () => {
  pool.connectCount = 0;
  const missing = await supertest(app).get('/api/owner/audit');
  assert.equal(missing.status, 401);
  for (const role of ['admin', 'teacher', 'student', 'guardian']) {
    pool.role = role;
    const denied = await supertest(app).get('/api/owner/audit').set('Cookie', COOKIE);
    assert.equal(denied.status, 403, role);
    assert.equal(denied.body.error, 'owner_required');
  }
  assert.equal(pool.connectCount, 0);
});

test('Owner audit validates pagination and filters before opening a transaction', async () => {
  pool.role = 'owner';
  pool.connectCount = 0;
  for (const query of [
    '?page=0', '?page=1.5', '?pageSize=101', '?pageSize=nope',
    '?action=' + 'a'.repeat(121), '?entityType=' + 'e'.repeat(81),
    '?from=2026-02-01&to=2026-01-01', '?from=not-a-date',
  ]) {
    const response = await supertest(app).get('/api/owner/audit' + query).set('Cookie', COOKIE);
    assert.equal(response.status, 400, query);
  }
  assert.equal(pool.connectCount, 0);
});


test('Owner audit fails closed with 503 while migration 015 is not installed', async () => {
  pool.role = 'owner';
  pool.schemaReady = false;
  const response = await supertest(app).get('/api/owner/audit').set('Cookie', COOKIE);
  assert.equal(response.status, 503);
  assert.equal(response.body.error, 'owner_audit_schema_not_ready');
  pool.schemaReady = true;
});

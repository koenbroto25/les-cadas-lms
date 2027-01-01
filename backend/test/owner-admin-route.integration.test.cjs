process.env.NODE_ENV = 'test';

const test = require('node:test');
const assert = require('node:assert/strict');
const supertest = require('supertest');
const { app } = require('../dist/app.js');
const { setPoolForTests } = require('../dist/db.js');

const OWNER_ID = '11000000-0000-4000-8000-000000000001';
const ADMIN_ID = '22000000-0000-4000-8000-000000000002';
const COOKIE = 'les_cadas_session=owner-admin-lifecycle-session';
const ORIGIN = 'http://127.0.0.1:4173';

class OwnerAdminPool {
  role = 'owner';
  connectCount = 0;
  users = [{ id: ADMIN_ID, email: 'admin@example.invalid', full_name: 'Admin Test',
    role: 'admin', is_active: true, created_at: '2026-12-01T00:00:00.000Z',
    updated_at: '2026-12-01T00:00:00.000Z' }];
  audit = [];
  referenced = false;
  queries = [];

  async query(sql) {
    if (sql.includes('app_auth_lookup_session')) {
      const id = this.role === 'owner' ? OWNER_ID : '33000000-0000-4000-8000-000000000003';
      return { rows: [{ id, email: this.role + '@example.invalid', full_name: 'Lifecycle Actor', role: this.role }], rowCount: 1 };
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
        if (sql.startsWith("SELECT id, email, full_name, is_active, created_at, updated_at FROM app_users")) {
          return { rows: pool.users.filter(user => user.role === 'admin').map(({ id, email, full_name, is_active, created_at, updated_at }) => ({ id, email, full_name, is_active, created_at, updated_at })), rowCount: pool.users.length };
        }
        if (sql.startsWith("INSERT INTO app_users")) {
          const [email, fullName, passwordHash] = params;
          const user = { id: '44000000-0000-4000-8000-000000000004', email, full_name: fullName, password_hash: passwordHash,
            role: 'admin', is_active: true, created_at: '2027-01-01T00:00:00.000Z', updated_at: '2027-01-01T00:00:00.000Z' };
          pool.users.push(user);
          return { rows: [user], rowCount: 1 };
        }
        if (sql.startsWith("UPDATE app_users SET full_name = COALESCE")) {
          const [id, fullName, email] = params;
          const user = pool.users.find(item => item.id === id && item.role === 'admin');
          if (!user) return { rows: [], rowCount: 0 };
          if (fullName !== null) user.full_name = fullName;
          if (email !== null) user.email = email;
          return { rows: [user], rowCount: 1 };
        }
        if (sql.startsWith("UPDATE app_users SET password_hash")) {
          const [id, passwordHash] = params;
          const user = pool.users.find(item => item.id === id && item.role === 'admin');
          if (!user) return { rows: [], rowCount: 0 };
          user.password_hash = passwordHash;
          return { rows: [{ id }], rowCount: 1 };
        }
        if (sql.startsWith("UPDATE app_users SET is_active")) {
          const [id, active] = params;
          const user = pool.users.find(item => item.id === id && item.role === 'admin');
          if (!user) return { rows: [], rowCount: 0 };
          user.is_active = active;
          return { rows: [{ id }], rowCount: 1 };
        }
        if (sql.startsWith("SELECT id FROM app_users WHERE id = $1 AND role = 'admin'")) {
          const user = pool.users.find(item => item.id === params[0] && item.role === 'admin');
          return { rows: user ? [{ id: user.id }] : [], rowCount: user ? 1 : 0 };
        }
        if (sql.includes('app_auth_revoke_user_sessions')) return { rows: [{ app_auth_revoke_user_sessions: true }], rowCount: 1 };
        if (sql.includes('app_owner_delete_admin')) {
          if (pool.referenced) { const error = new Error('foreign key violation'); error.code = '23503'; throw error; }
          const index = pool.users.findIndex(item => item.id === params[0] && item.role === 'admin');
          if (index < 0) return { rows: [{ deleted: false }], rowCount: 1 };
          pool.users.splice(index, 1);
          pool.audit.push({ actor: OWNER_ID, action: 'owner.admin_deleted', entityId: params[0] });
          return { rows: [{ deleted: true }], rowCount: 1 };
        }
        if (sql.startsWith('INSERT INTO audit_events')) {
          pool.audit.push({ actor: params[0], action: params[1], entityId: params[3], metadata: params[4] });
          return { rows: [], rowCount: 1 };
        }
        throw new Error('Unexpected transaction query: ' + sql);
      },
      release() {},
    };
  }
}

const pool = new OwnerAdminPool();
setPoolForTests(pool);

function request(method, path, body, role = 'owner') {
  pool.role = role;
  let call = supertest(app)[method](path).set('Cookie', COOKIE).set('Origin', ORIGIN);
  if (body !== undefined) call = call.send(body);
  return call;
}

test('Owner can list Admin accounts and create a new Admin with normalized email and audit event', async () => {
  pool.role = 'owner';
  const listed = await supertest(app).get('/api/owner/admins').set('Cookie', COOKIE);
  assert.equal(listed.status, 200);
  assert.equal(listed.body.admins.length, 1);
  assert.equal(listed.body.admins[0].email, 'admin@example.invalid');

  const created = await request('post', '/api/owner/admins', {
    email: ' NewAdmin@Example.Invalid ', fullName: ' New Admin ',
    password: 'Integration-Admin-Password-2027!', role: 'owner',
  });
  assert.equal(created.status, 201);
  assert.equal(created.body.admin.email, 'newadmin@example.invalid');
  assert.equal(created.body.admin.is_active, true);
  assert.equal(pool.users.at(-1).role, 'admin', 'request payload cannot elevate the created account to Owner');
  assert.equal(pool.audit.at(-1).actor, OWNER_ID);
  assert.equal(pool.audit.at(-1).action, 'owner.admin_created');
});

test('Owner can edit Admin identity, reset password and revoke sessions', async () => {
  const edited = await request('patch', '/api/owner/admins/' + ADMIN_ID, { fullName: 'Admin Revised', email: 'revised@example.invalid' });
  assert.equal(edited.status, 200);
  assert.equal(edited.body.admin.full_name, 'Admin Revised');

  const reset = await request('post', '/api/owner/admins/' + ADMIN_ID + '/password', { password: 'Replacement-Admin-Password-2027!' });
  assert.equal(reset.status, 200);
  assert.equal(reset.body.sessionsRevoked, true);

  const revoked = await request('post', '/api/owner/admins/' + ADMIN_ID + '/revoke-sessions');
  assert.equal(revoked.status, 200);
  assert.equal(pool.audit.some(item => item.action === 'owner.admin_password_reset'), true);
  assert.equal(pool.audit.some(item => item.action === 'owner.admin_sessions_revoked'), true);
});

test('Owner can deactivate and reactivate Admin; deactivation revokes sessions', async () => {
  const deactivated = await request('post', '/api/owner/admins/' + ADMIN_ID + '/deactivate');
  assert.equal(deactivated.status, 200);
  assert.equal(pool.users.find(item => item.id === ADMIN_ID).is_active, false);
  assert.equal(pool.audit.at(-1).action, 'owner.admin_deactivated');

  const reactivated = await request('post', '/api/owner/admins/' + ADMIN_ID + '/reactivate');
  assert.equal(reactivated.status, 200);
  assert.equal(pool.users.find(item => item.id === ADMIN_ID).is_active, true);
  assert.equal(pool.audit.at(-1).action, 'owner.admin_reactivated');
});

test('Owner can permanently delete unreferenced Admin; linked Admin deletion fails safely', async () => {
  const deleted = await request('delete', '/api/owner/admins/' + ADMIN_ID);
  assert.equal(deleted.status, 200);
  assert.equal(pool.users.some(item => item.id === ADMIN_ID), false);
  assert.equal(pool.audit.at(-1).action, 'owner.admin_deleted');

  pool.users.push({ id: ADMIN_ID, email: 'linked@example.invalid', full_name: 'Linked Admin',
    role: 'admin', is_active: true, created_at: '2026-12-01T00:00:00.000Z', updated_at: '2026-12-01T00:00:00.000Z' });
  pool.referenced = true;
  const blocked = await request('delete', '/api/owner/admins/' + ADMIN_ID);
  assert.equal(blocked.status, 409);
  assert.equal(blocked.body.error, 'admin_account_has_linked_records');
});

test('Owner Admin endpoints reject non-Owner roles and malformed input before transaction', async () => {
  pool.connectCount = 0;
  const denied = await request('post', '/api/owner/admins', {
    email: 'new@example.invalid', fullName: 'New Admin', password: 'Integration-Admin-Password-2027!',
  }, 'admin');
  assert.equal(denied.status, 403);
  assert.equal(denied.body.error, 'owner_required');

  pool.role = 'owner';
  const invalid = await request('post', '/api/owner/admins', { email: 'bad', fullName: 'A', password: 'short' });
  assert.equal(invalid.status, 400);
  assert.equal(pool.connectCount, 0);
});

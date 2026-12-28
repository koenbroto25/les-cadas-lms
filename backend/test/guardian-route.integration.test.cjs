process.env.NODE_ENV = 'test';

const test = require('node:test');
const assert = require('node:assert/strict');
const supertest = require('supertest');
const { app } = require('../dist/app.js');
const { setPoolForTests } = require('../dist/db.js');
const { hashSessionToken } = require('../dist/security.js');

const ADMIN_ID = '10000000-0000-4000-8000-000000000001';
const GUARDIAN_ID = '20000000-0000-4000-8000-000000000002';
const STUDENT_ID = '30000000-0000-4000-8000-000000000003';
const OTHER_STUDENT_ID = '40000000-0000-4000-8000-000000000004';
const COOKIE = 'les_cadas_session=guardian-route-test-session';
const ORIGIN = 'http://127.0.0.1:4173';

class GuardianMemoryPool {
  role = 'admin';
  connectCount = 0;
  link = null;
  audit = [];

  async query(sql) {
    if (sql.includes('app_auth_lookup_session')) {
      const id = this.role === 'admin' ? ADMIN_ID : this.role === 'guardian' ? GUARDIAN_ID : STUDENT_ID;
      return { rows: [{ id, email: 'role@example.invalid', full_name: 'Fixture User', role: this.role }], rowCount: 1 };
    }
    throw new Error('Unexpected pool query: ' + sql);
  }

  async connect() {
    this.connectCount += 1;
    const pool = this;
    return {
      query: async (sql, params = []) => {
        if (sql.trim() === 'BEGIN' || sql.trim() === 'COMMIT' || sql.trim() === 'ROLLBACK' || sql.trim() === 'SET LOCAL ROLE les_cadas_runtime') return { rows: [], rowCount: 0 };
        if (sql.includes('set_config(')) return { rows: [], rowCount: 1 };
        if (sql.includes('SELECT id, role, is_active FROM app_users WHERE id = ANY')) {
          const ids = params[0];
          const rows = [];
          if (ids.includes(GUARDIAN_ID)) rows.push({ id: GUARDIAN_ID, role: 'guardian', is_active: true });
          if (ids.includes(STUDENT_ID)) rows.push({ id: STUDENT_ID, role: 'student', is_active: true });
          return { rows, rowCount: rows.length };
        }
        if (sql.includes('create_guardian_invitation')) {
          const [guardianId, studentId, tokenHash, expiresAt] = params;
          if (pool.link && !(pool.link.status === 'revoked'
            || (pool.link.status === 'pending' && new Date(pool.link.expiresAt) <= new Date()))) {
            return { rows: [], rowCount: 0 };
          }
          if (!pool.link) {
            pool.link = { id: '50000000-0000-4000-8000-000000000005', guardianId, studentId,
              status: 'pending', tokenHash, expiresAt, invitedBy: ADMIN_ID, consentVerifiedBy: ADMIN_ID };
            return { rows: [{ link_id: pool.link.id, created: true }], rowCount: 1 };
          }
          Object.assign(pool.link, { status: 'pending', tokenHash, expiresAt, invitedBy: ADMIN_ID, consentVerifiedBy: ADMIN_ID });
          return { rows: [{ link_id: pool.link.id, created: false }], rowCount: 1 };
        }
        if (sql.includes('reissue_guardian_invitation')) {
          const [guardianId, studentId, tokenHash, expiresAt] = params;
          if (!pool.link || pool.link.guardianId !== guardianId || pool.link.studentId !== studentId
            || !(pool.link.status === 'revoked'
              || (pool.link.status === 'pending' && new Date(pool.link.expiresAt) <= new Date()))) {
            return { rows: [], rowCount: 0 };
          }
          pool.link.status = 'pending';
          pool.link.tokenHash = tokenHash;
          pool.link.expiresAt = expiresAt;
          pool.link.invitedBy = ADMIN_ID;
          return { rows: [{ link_id: pool.link.id }], rowCount: 1 };
        }
        if (sql.includes('revoke_guardian_student_link')) {
          const [studentId] = params;
          if (!pool.link || pool.link.guardianId !== GUARDIAN_ID || pool.link.studentId !== studentId
            || !['pending', 'active'].includes(pool.link.status)) return { rows: [], rowCount: 0 };
          pool.link.status = 'revoked';
          pool.link.tokenHash = null;
          pool.link.expiresAt = null;
          return { rows: [{ link_id: pool.link.id }], rowCount: 1 };
        }
        if (sql.includes('accept_guardian_invitation')) {
          const [tokenHash] = params;
          if (!pool.link || pool.link.guardianId !== GUARDIAN_ID || pool.link.status !== 'pending'
            || pool.link.tokenHash !== tokenHash || new Date(pool.link.expiresAt) <= new Date()) {
            return { rows: [], rowCount: 0 };
          }
          pool.link.status = 'active';
          pool.link.tokenHash = null;
          pool.link.expiresAt = null;
          return { rows: [{ student_id: pool.link.studentId }], rowCount: 1 };
        }
        if (sql.includes('INSERT INTO audit_events')) {
          pool.audit.push({ action: params[1], entityId: params[3] });
          return { rows: [], rowCount: 1 };
        }
        if (sql.includes('SELECT full_name FROM app_users WHERE id = $1 AND role = $2')) {
          return { rows: [{ full_name: 'Siswa Fixture' }], rowCount: 1 };
        }
        if (sql.includes('SELECT u.id AS student_id, u.full_name')) {
          if (pool.link?.guardianId !== params[0] || pool.link.status !== 'active') return { rows: [], rowCount: 0 };
          return { rows: [{ student_id: STUDENT_ID, full_name: 'Siswa Fixture', class_count: 1,
            material_count: 2, completed_count: 1, average_score: '82.5' }], rowCount: 1 };
        }
        if (sql.includes('SELECT u.id, u.full_name') && sql.includes('FROM parent_student_links psl')) {
          if (pool.link?.guardianId !== params[0] || pool.link.studentId !== params[1] || pool.link.status !== 'active') {
            return { rows: [], rowCount: 0 };
          }
          return { rows: [{ id: STUDENT_ID, full_name: 'Siswa Fixture' }], rowCount: 1 };
        }
        if (sql.includes('FROM class_enrollments ce') && sql.includes('JOIN classes c')) {
          return { rows: [{ id: '60000000-0000-4000-8000-000000000006', name: 'Matematika SD 5A',
            school_level: 'SD', grade: 5, academic_year: '2026/2027' }], rowCount: 1 };
        }
        if (sql.includes('FROM student_progress sp') && sql.includes('WHERE sp.student_id = $1')) {
          return { rows: [{ material_id: '70000000-0000-4000-8000-000000000007', title: 'Pecahan',
            completion_status: 'completed', best_score: 90, attempts_count: 1,
            last_accessed_at: null, completed_at: null }], rowCount: 1 };
        }
        throw new Error('Unhandled client query: ' + sql);
      },
      release: () => undefined,
    };
  }
}

const memory = new GuardianMemoryPool();
setPoolForTests(memory);

function get(path, role = 'guardian') {
  memory.role = role;
  return supertest(app).get(path).set('Cookie', COOKIE);
}
function post(path, body, role = 'admin') {
  memory.role = role;
  return supertest(app).post(path).set('Cookie', COOKIE).set('Origin', ORIGIN).send(body);
}

test('guardian role is rejected before a transaction for non-guardian accounts', async () => {
  memory.connectCount = 0;
  const denied = await get('/api/guardian/children', 'teacher');
  assert.equal(denied.status, 403);
  assert.equal(denied.body.error, 'guardian_required');
  assert.equal(memory.connectCount, 0);
});

test('Admin must confirm prior guardian verification before creating an invitation', async () => {
  memory.link = null;
  const denied = await post('/api/admin/guardians/' + GUARDIAN_ID + '/invitations', { studentId: STUDENT_ID });
  assert.equal(denied.status, 400);
  assert.equal(denied.body.error, 'guardian_consent_confirmation_required');
  assert.equal(memory.link, null);
});

test('guardian invitation requires authenticated guardian acceptance and exposes read-only linked progress', async () => {
  memory.link = null;
  memory.audit = [];
  const created = await post('/api/admin/guardians/' + GUARDIAN_ID + '/invitations', {
    studentId: STUDENT_ID, guardianConsentConfirmed: true,
  });
  assert.equal(created.status, 201);
  assert.equal(created.body.status, 'invited');
  assert.equal(typeof created.body.invitationToken, 'string');
  assert.equal(created.body.invitationToken.length, 43);
  assert.ok(created.body.expiresAt);
  assert.equal(memory.link.status, 'pending');
  assert.equal(memory.link.tokenHash, hashSessionToken(created.body.invitationToken));

  const duplicate = await post('/api/admin/guardians/' + GUARDIAN_ID + '/invitations', {
    studentId: STUDENT_ID, guardianConsentConfirmed: true,
  });
  assert.equal(duplicate.status, 409);
  assert.equal(duplicate.body.error, 'link_already_exists');

  const beforeAccept = await get('/api/guardian/children');
  assert.equal(beforeAccept.status, 200);
  assert.deepEqual(beforeAccept.body.children, []);

  const accepted = await post('/api/guardian/invitations/accept', { token: created.body.invitationToken }, 'guardian');
  assert.equal(accepted.status, 200);
  assert.deepEqual(accepted.body, { status: 'accepted', child: { studentId: STUDENT_ID, studentName: 'Siswa Fixture' } });
  assert.equal(memory.link.status, 'active');
  assert.equal(memory.link.tokenHash, null);
  assert.ok(memory.audit.some(item => item.action === 'guardian.student_link_accepted'));

  const replay = await post('/api/guardian/invitations/accept', { token: created.body.invitationToken }, 'guardian');
  assert.equal(replay.status, 404);

  const activeDuplicate = await post('/api/admin/guardians/' + GUARDIAN_ID + '/invitations', {
    studentId: STUDENT_ID, guardianConsentConfirmed: true,
  });
  assert.equal(activeDuplicate.status, 409, 'an active guardian relationship cannot be silently reissued');

  const children = await get('/api/guardian/children');
  assert.equal(children.status, 200);
  assert.equal(children.body.children.length, 1);
  assert.equal(children.body.children[0].student_id, STUDENT_ID);
  assert.equal(children.body.children[0].average_score, '82.5');
  assert.equal(Object.hasOwn(children.body.children[0], 'email'), false);

  const detail = await get('/api/guardian/children/' + STUDENT_ID);
  assert.equal(detail.status, 200);
  assert.equal(detail.body.child.full_name, 'Siswa Fixture');
  assert.equal(detail.body.classes.length, 1);
  assert.equal(detail.body.progress[0].title, 'Pecahan');

  // An active link to one child must never authorize another child's detail.
  const unrelatedChildWhileActive = await get('/api/guardian/children/' + OTHER_STUDENT_ID);
  assert.equal(unrelatedChildWhileActive.status, 404);
  assert.equal(unrelatedChildWhileActive.body.error, 'linked_student_not_found');

  const revoked = await supertest(app).delete('/api/guardian/children/' + STUDENT_ID)
    .set('Cookie', COOKIE).set('Origin', ORIGIN);
  assert.equal(revoked.status, 200);
  assert.equal(revoked.body.status, 'revoked');
  assert.equal(memory.link.status, 'revoked');
  assert.ok(memory.audit.some(item => item.action === 'guardian.student_link_revoked'));
  const afterRevoke = await get('/api/guardian/children');
  assert.deepEqual(afterRevoke.body.children, []);
  const revokedDetail = await get('/api/guardian/children/' + STUDENT_ID);
  assert.equal(revokedDetail.status, 404, 'revocation must immediately deny previously authorized child detail');
  assert.equal(revokedDetail.body.error, 'linked_student_not_found');

  const reissued = await post('/api/admin/guardians/' + GUARDIAN_ID + '/invitations', {
    studentId: STUDENT_ID, guardianConsentConfirmed: true,
  });
  assert.equal(reissued.status, 201, 'a revoked relationship may be re-invited after renewed verification');
  memory.link.expiresAt = new Date(Date.now() - 1000).toISOString();
  const expired = await post('/api/guardian/invitations/accept', { token: reissued.body.invitationToken }, 'guardian');
  assert.equal(expired.status, 404);
  assert.equal(memory.link.status, 'pending', 'expired token must not activate a guardian link');

  const renewedExpired = await post('/api/admin/guardians/' + GUARDIAN_ID + '/invitations', {
    studentId: STUDENT_ID, guardianConsentConfirmed: true,
  });
  assert.equal(renewedExpired.status, 201, 'an expired pending invitation may be reissued after renewed verification');
  assert.notEqual(renewedExpired.body.invitationToken, reissued.body.invitationToken);
  assert.equal(memory.link.tokenHash, hashSessionToken(renewedExpired.body.invitationToken));
  assert.ok(new Date(memory.link.expiresAt) > new Date());

  const otherChild = await get('/api/guardian/children/' + OTHER_STUDENT_ID);
  assert.equal(otherChild.status, 404);
  assert.equal(otherChild.body.error, 'linked_student_not_found');
});


test('Guardian endpoints reject every non-guardian role before opening a transaction', async () => {
  for (const role of ['owner', 'admin', 'teacher', 'student']) {
    memory.connectCount = 0;
    const denied = await get('/api/guardian/children', role);
    assert.equal(denied.status, 403, role + ' must not read Guardian data');
    assert.equal(denied.body.error, 'guardian_required');
    assert.equal(memory.connectCount, 0, role + ' must be rejected before a database transaction');
  }
});

test('Admin invitation endpoint rejects non-admin roles before opening a transaction', async () => {
  for (const role of ['owner', 'guardian', 'teacher', 'student']) {
    memory.connectCount = 0;
    const denied = await post('/api/admin/guardians/' + GUARDIAN_ID + '/invitations', {
      studentId: STUDENT_ID, guardianConsentConfirmed: true,
    }, role);
    assert.equal(denied.status, 403, role + ' must not issue Guardian invitations');
    assert.equal(denied.body.error, 'admin_required');
    assert.equal(memory.connectCount, 0, role + ' must be rejected before a database transaction');
  }
});

test('malformed Guardian tokens and student identifiers fail before database transactions', async () => {
  memory.connectCount = 0;
  const shortToken = await post('/api/guardian/invitations/accept', { token: 'too-short' }, 'guardian');
  assert.equal(shortToken.status, 400);
  assert.equal(shortToken.body.error, 'invalid_invitation_token');
  assert.equal(memory.connectCount, 0);

  const invalidDetail = await get('/api/guardian/children/not-a-uuid', 'guardian');
  assert.equal(invalidDetail.status, 400);
  assert.equal(invalidDetail.body.error, 'invalid_student_id');
  assert.equal(memory.connectCount, 0);

  const invalidRevoke = await supertest(app).delete('/api/guardian/children/not-a-uuid')
    .set('Cookie', COOKIE).set('Origin', ORIGIN);
  assert.equal(invalidRevoke.status, 400);
  assert.equal(invalidRevoke.body.error, 'invalid_student_id');
  assert.equal(memory.connectCount, 0);
});

test('cookie-authenticated Guardian mutations reject a foreign Origin before database access', async () => {
  memory.connectCount = 0;
  const denied = await supertest(app).post('/api/guardian/invitations/accept')
    .set('Cookie', COOKIE)
    .set('Origin', 'https://evil.example')
    .set('Host', 'lms.example.com')
    .send({ token: 'a'.repeat(43) });
  assert.equal(denied.status, 403);
  assert.equal(denied.body.error, 'origin_not_allowed');
  assert.equal(memory.connectCount, 0);
});

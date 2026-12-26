const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { authorizeRole } = require('../dist/authorization.js');

test('role authorization rejects unauthenticated requests with 401', () => {
  assert.deepEqual(authorizeRole(undefined, ['admin']), {
    allowed: false, status: 401, error: 'authentication_required',
  });
  assert.deepEqual(authorizeRole(null, ['student']), {
    allowed: false, status: 401, error: 'authentication_required',
  });
});

test('role authorization rejects cross-role access with 403 and route-specific error codes', () => {
  assert.deepEqual(authorizeRole('owner', ['admin'], 'admin_required'), {
    allowed: false, status: 403, error: 'admin_required',
  });
  assert.deepEqual(authorizeRole('admin', ['owner'], 'owner_required'), {
    allowed: false, status: 403, error: 'owner_required',
  });
  assert.deepEqual(authorizeRole('student', ['admin'], 'admin_required'), {
    allowed: false, status: 403, error: 'admin_required',
  });
  assert.deepEqual(authorizeRole('teacher', ['student'], 'student_required'), {
    allowed: false, status: 403, error: 'student_required',
  });
  assert.deepEqual(authorizeRole('admin', ['teacher'], 'teacher_required'), {
    allowed: false, status: 403, error: 'teacher_required',
  });
});

test('role authorization allows only explicitly listed roles', () => {
  assert.deepEqual(authorizeRole('owner', ['owner']), { allowed: true });
  assert.deepEqual(authorizeRole('admin', ['admin']), { allowed: true });
  assert.deepEqual(authorizeRole('teacher', ['teacher']), { allowed: true });
  assert.deepEqual(authorizeRole('student', ['student']), { allowed: true });
  assert.deepEqual(authorizeRole('parent', ['admin', 'teacher', 'student']), {
    allowed: false, status: 403, error: 'role_forbidden',
  });
});


test('Owner governance API is mounted separately and denies non-Owner roles', () => {
  const owner = fs.readFileSync(path.join(__dirname, '../src/owner.ts'), 'utf8');
  const app = fs.readFileSync(path.join(__dirname, '../src/app.ts'), 'utf8');
  const auth = fs.readFileSync(path.join(__dirname, '../src/auth.ts'), 'utf8');
  assert.match(owner, /ownerRouter\.use\(requireAuth, requireOwner\)/);
  assert.match(owner, /authorizeRole\(request\.authUser\?\.role, \['owner'\], 'owner_required'\)/);
  assert.match(owner, /ownerRouter\.get\('\/overview'/);
  assert.match(app, /app\.use\('\/api\/owner', ownerRouter\)/);
  assert.doesNotMatch(owner, /adminRouter|teacherRouter|guardianRouter/);
  assert.match(auth, /authRouter\.post\('\/owner\/bootstrap'/);
  assert.match(auth, /OWNER_BOOTSTRAP_TOKEN/);
  assert.match(auth, /constantTimeSecretMatch\(supplied, expected\)/);
  assert.match(auth, /app_auth_bootstrap_first_owner/);
  assert.match(app, /app\.use\('\/api\/auth\/owner\/bootstrap', adminBootstrapLimiter\)/);
  assert.match(owner, /count\(id\)::int AS total/);
  assert.match(owner, /ORDER BY created_at DESC, id DESC[\s\S]*?LIMIT 8/);
  assert.doesNotMatch(owner, /password_hash|invitation_token_hash|consent_verified|SELECT \*/i,
    'Owner overview must not expose credential, invitation, consent or unrestricted row data');
});

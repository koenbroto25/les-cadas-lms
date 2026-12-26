const test = require('node:test');
const assert = require('node:assert/strict');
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

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const spec = JSON.parse(fs.readFileSync(path.join(__dirname, '../../docs/openapi.json'), 'utf8'));
const operation = (route, method) => spec.paths[route]?.[method];
const schema = (route, method, status = '200') => operation(route, method)?.responses?.[status]?.content?.['application/json']?.schema;

test('Auth API contracts are endpoint-specific and not generic catch-all objects', () => {
  const cases = [
    ['/api/auth/login', 'post', '200'],
    ['/api/auth/password/change', 'post', '200'],
    ['/api/auth/admin/bootstrap/status', 'get', '200'],
    ['/api/auth/admin/password/forgot', 'post', '202'],
    ['/api/auth/admin/password/reset', 'post', '200'],
    ['/api/auth/me', 'get', '200'],
  ];
  for (const [route, method, status] of cases) {
    const op = operation(route, method);
    assert.equal(op['x-schema-status'], 'request-response-defined', route);
    assert.notEqual(schema(route, method, status)?.$ref, '#/components/schemas/GenericObject', route);
    assert.equal(schema(route, method, status)?.type, 'object', route);
  }
});

test('Auth request schemas match the fields and bounds enforced by handlers', () => {
  const login = operation('/api/auth/login', 'post').requestBody.content['application/json'].schema;
  assert.deepEqual(login.required, ['email', 'password']);
  assert.equal(login.properties.email.maxLength, 254);
  assert.equal(login.properties.password.maxLength, 256);

  const change = operation('/api/auth/password/change', 'post').requestBody.content['application/json'].schema;
  assert.deepEqual(change.required, ['currentPassword', 'newPassword']);
  assert.equal(change.properties.newPassword.minLength, 12);

  const reset = operation('/api/auth/admin/password/reset', 'post').requestBody.content['application/json'].schema;
  assert.deepEqual(reset.required, ['token', 'password']);
  assert.equal(reset.properties.token.minLength, 32);
  assert.equal(reset.properties.password.minLength, 12);
});

test('Auth success responses preserve exact handler status and response keys', () => {
  assert.equal(schema('/api/auth/login', 'post', '200').properties.user.required.includes('role'), true);
  assert.equal(schema('/api/auth/password/change', 'post', '200').properties.otherSessionsRevoked.const, true);
  assert.equal(schema('/api/auth/admin/bootstrap/status', 'get', '200').properties.available.type, 'boolean');
  assert.equal(schema('/api/auth/admin/password/forgot', 'post', '202').properties.status.const, 'if_account_exists_email_sent');
  assert.equal(schema('/api/auth/admin/password/reset', 'post', '200').properties.sessionsRevoked.const, true);
  assert.equal(schema('/api/auth/me', 'get', '200').properties.user.type, 'object');
  assert.equal(operation('/api/auth/logout', 'post').responses['204'].content, undefined);
});

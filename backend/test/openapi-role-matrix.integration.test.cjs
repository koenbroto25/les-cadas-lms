process.env.NODE_ENV = 'test';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const supertest = require('supertest');
const { app } = require('../dist/app.js');
const { setPoolForTests } = require('../dist/db.js');

const ROLES = ['owner', 'admin', 'teacher', 'student', 'guardian'];
const IDS = Object.fromEntries(ROLES.map((role, index) => [role, '66000000-0000-4000-8000-' + String(index + 1).padStart(12, '0')]));
const COOKIE = 'les_cadas_session=openapi-role-matrix-session';
const spec = JSON.parse(fs.readFileSync(path.join(__dirname, '../../docs/openapi.json'), 'utf8'));

class OpenApiRoleMatrixPool {
  role = 'admin';
  connectCount = 0;
  async query(sql) {
    if (sql.includes('app_auth_lookup_session')) return { rows: [{ id: IDS[this.role], email: this.role + '@example.invalid', full_name: 'Role Matrix Fixture', role: this.role }], rowCount: 1 };
    throw new Error('Unexpected pool-level query in denied-role test: ' + sql);
  }
  async connect() { this.connectCount += 1; throw new Error('Denied role must not open a transaction'); }
}

const pool = new OpenApiRoleMatrixPool();
setPoolForTests(pool);

function concretePath(route) {
  return route.replace(/\\{[^}]+\\}/g, '66000000-0000-4000-8000-000000000099').replace(/\\*$/, 'fixture.js');
}

const protectedOperations = [];
for (const [route, methods] of Object.entries(spec.paths)) {
  for (const [method, operation] of Object.entries(methods)) {
    if (!['get', 'post', 'put', 'patch', 'delete'].includes(method)) continue;
    const allowed = operation['x-required-roles'] || [];
    if (allowed.some(role => ['owner', 'admin', 'teacher', 'student', 'guardian'].includes(role))) {
      protectedOperations.push({ method, route: concretePath(route), operationId: operation.operationId, allowed });
    }
  }
}

test('every role-protected OpenAPI operation denies every mismatched role before DB transaction', async () => {
  assert.equal(protectedOperations.length, 56, 'expected all 56 role-protected operations from the 65-operation inventory');
  pool.connectCount = 0;
  let checked = 0;
  for (const operation of protectedOperations) {
    for (const role of ROLES.filter(candidate => !operation.allowed.includes(candidate))) {
      pool.role = role;
      let request = supertest(app)[operation.method](operation.route).set('Cookie', COOKIE);
      if (operation.method !== 'get') request = request.set('Origin', 'http://127.0.0.1:4173');
      if (['post', 'put', 'patch'].includes(operation.method)) request = request.send({});
      const response = await request;
      assert.equal(response.status, 403, operation.operationId + ' as ' + role + ' (' + operation.method.toUpperCase() + ' ' + operation.route + ')');
      checked += 1;
    }
  }
  assert.ok(checked >= 150, 'expected broad role-denial coverage, got ' + checked);
  assert.equal(pool.connectCount, 0, 'all role denials must occur before opening a DB transaction');
});

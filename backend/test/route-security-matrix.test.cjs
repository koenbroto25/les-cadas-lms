const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '../..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const routeLines = source => source.split('\n').filter(line => /(?:router|authRouter)\.(?:get|post|put|patch|delete)\(/.test(line));

test('all protected API routers install authentication and role guards before routes', () => {
  const cases = [
    { file: 'backend/src/admin.ts', guard: /router\.use\(requireAuth,\s*requireAdmin\)/ },
    { file: 'backend/src/catalog.ts', guard: /router\.use\(requireAuth,\s*adminOnly\)/ },
    { file: 'backend/src/teacher.ts', guard: /router\.use\(requireAuth,\s*teacherOnly\)/ },
    { file: 'backend/src/learning.ts', guard: /router\.use\(requireAuth\)/ },
    { file: 'backend/src/xapi.ts', guard: /router\.use\(requireAuth,\s*studentOnly\)/ },
  ];

  for (const item of cases) {
    const source = read(item.file);
    const guardIndex = source.search(item.guard);
    const firstRouteIndex = source.search(/(?:router|authRouter)\.(?:get|post|put|patch|delete)\(/);
    assert.notEqual(guardIndex, -1, item.file + ' must declare its guard');
    assert.ok(firstRouteIndex > guardIndex, item.file + ' must install its guard before route registration');
    assert.ok(routeLines(source).length > 0, item.file + ' must contain registered routes');
  }
});

test('every learning route has an explicit legacy role guard in addition to router authentication', () => {
  const source = read('backend/src/learning.ts');
  const routes = source.split(/(?=router\.(?:get|post|put|patch|delete)\()/).filter(part => /^router\.(?:get|post|put|patch|delete)\(/.test(part));
  assert.equal(routes.length, 14, 'update the route matrix when learning routes change');
  for (const route of routes) {
    assert.match(route.split('\n', 1)[0], /requireRole\('(teacher|student)'\)/, route.split('\n', 1)[0]);
  }
});

test('auth endpoints explicitly separate public token/login flows from session-protected endpoints', () => {
  const source = read('backend/src/auth.ts');
  for (const route of [
    "authRouter.post('/password/change', requireAuth,",
    "authRouter.get('/me', requireAuth,",
  ]) assert.ok(source.includes(route), 'missing protected auth route: ' + route);

  for (const route of [
    "authRouter.post('/login',",
    "authRouter.get('/admin/bootstrap/status',",
    "authRouter.post('/admin/bootstrap',",
    "authRouter.post('/admin/password/forgot',",
    "authRouter.post('/admin/password/reset',",
    "authRouter.post('/logout',",
  ]) assert.ok(source.includes(route), 'public/token-based endpoint classification changed: ' + route);

  assert.match(source, /expected\.length < 32 \|\| !constantTimeSecretMatch\(supplied, expected\)/);
  assert.match(source, /app_auth_consume_admin_password_reset/);
  assert.match(source, /authRouter\.post\('\/admin\/password\/forgot'/);
});

test('route families are mounted only under their documented API prefixes', () => {
  const app = read('backend/src/app.ts');
  for (const expression of [
    /app\.use\('\/api\/auth', authRouter\)/,
    /app\.use\('\/api\/admin', adminRouter\)/,
    /app\.use\('\/api\/admin', catalogRouter\)/,
    /app\.use\('\/api\/teacher', teacherRouter\)/,
    /app\.use\('\/api\/student', xapiRouter\)/,
    /app\.use\('\/api', learningRouter\)/,
  ]) assert.match(app, expression);
});

test('Admin, Tutor, Student and xAPI route inventories remain visible to the audit', () => {
  const inventory = [
    ['backend/src/admin.ts', 10],
    ['backend/src/catalog.ts', 4],
    ['backend/src/teacher.ts', 1],
    ['backend/src/learning.ts', 14],
    ['backend/src/xapi.ts', 1],
    ['backend/src/auth.ts', 8],
  ];
  for (const [file, expected] of inventory) {
    assert.equal(routeLines(read(file)).length, expected, file + ' route count changed; update docs/API_ROUTE_SECURITY_MATRIX.md');
  }
});

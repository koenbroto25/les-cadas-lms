const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '../..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const routeLines = source => source.split('\n').filter(line => /(?:router|authRouter|ownerRouter|financeRouter)\.(?:get|post|put|patch|delete)\(/.test(line));

test('all protected API routers install authentication and role guards before routes', () => {
  const cases = [
    { file: 'backend/src/admin.ts', guard: /router\.use\(requireAuth,\s*requireAdmin\)/ },
    { file: 'backend/src/catalog.ts', guard: /router\.use\(requireAuth,\s*adminOnly\)/ },
    { file: 'backend/src/teacher.ts', guard: /router\.use\(requireAuth,\s*teacherOnly\)/ },
    { file: 'backend/src/learning.ts', guard: /router\.use\(requireAuth\)/ },
    { file: 'backend/src/xapi.ts', guard: /router\.use\(requireAuth,\s*studentOnly\)/ },
    { file: 'backend/src/guardian.ts', guard: /router\.use\(requireAuth,\s*guardianOnly\)/ },
    { file: 'backend/src/owner.ts', guard: /ownerRouter\.use\(requireAuth,\s*requireOwner\)/ },
    { file: 'backend/src/finance.ts', guard: /financeRouter\.use\(requireAuth\)/ },
  ];

  for (const item of cases) {
    const source = read(item.file);
    const guardIndex = source.search(item.guard);
    const firstRouteIndex = item.file === 'backend/src/learning.ts'
      ? source.indexOf("router.get('/teacher/classes'")
      : source.search(/(?:router|authRouter|ownerRouter|financeRouter)\.(?:get|post|put|patch|delete)\(/);
    assert.notEqual(guardIndex, -1, item.file + ' must declare its guard');
    assert.ok(firstRouteIndex > guardIndex, item.file + ' must install its guard before route registration');
    assert.ok(routeLines(source).length > 0, item.file + ' must contain registered routes');
  }
});

test('every learning route has an explicit legacy role guard in addition to router authentication', () => {
  const source = read('backend/src/learning.ts');
  const routes = source.split(/(?=router\.(?:get|post|put|patch|delete)\()/).filter(part => /^router\.(?:get|post|put|patch|delete)\(/.test(part));
  assert.equal(routes.length, 17, 'update the route matrix when learning routes change');
  for (const route of routes) {
    const header = route.split('\n', 1)[0];
    if (/\/h5p\/blob-read-url/.test(header)) {
      assert.match(header, /blobSignerLimiter/);
    } else if (/\/h5p-grants\/revoke/.test(header)) {
      assert.match(header, /requireRole\('teacher', 'admin', 'student'\)/, header);
    } else if (/\/teacher\/(?:classes|materials)/.test(header)) {
      assert.match(header, /requireRole\('teacher', 'admin'\)/, header);
    } else {
      assert.match(header, /requireRole\('(teacher|student)'\)/, header);
    }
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
    "authRouter.post('/owner/bootstrap',",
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
    /app\.use\('\/api\/guardian', guardianRouter\)/,
    /app\.use\('\/api\/owner', ownerRouter\)/,
    /app\.use\('\/api\/finance', financeRouter\)/,
    /app\.use\('\/api', learningRouter\)/,
  ]) assert.match(app, expression);
});

test('Admin, Tutor, Student, Guardian and xAPI route inventories remain visible to the audit', () => {
  const inventory = [
    ['backend/src/admin.ts', 11],
    ['backend/src/catalog.ts', 4],
    ['backend/src/teacher.ts', 1],
    ['backend/src/learning.ts', 17],
    ['backend/src/xapi.ts', 3],
    ['backend/src/guardian.ts', 4],
    ['backend/src/auth.ts', 9],
    ['backend/src/owner.ts', 10],
    ['backend/src/finance.ts', 18],
  ];
  for (const [file, expected] of inventory) {
    assert.equal(routeLines(read(file)).length, expected, file + ' route count changed; update docs/API_ROUTE_SECURITY_MATRIX.md');
  }
});

test('Tutor H5P preview is restricted to assigned draft packages', () => {
  const source = read('backend/src/learning.ts');
  const preview = source.slice(
    source.indexOf("router.get('/teacher/materials/:materialId/h5p-preview/*'"),
    source.indexOf("router.get('/student/materials/:materialId/h5p-content/*'"),
  );
  assert.match(preview, /requireRole\('teacher', 'admin'\)/);
  assert.match(preview, /\$3.*admin.*OR ct\.teacher_id=\$2/);
  const normalizedPreview = preview.replace(/\\'/g, "'");
  assert.match(normalizedPreview, /lm\.publication_status='draft'/);
  assert.match(normalizedPreview, /lm\.content_kind='h5p'/);
  assert.match(preview, /Cache-Control', 'private, no-store'/);
});

test('teacher and student data queries are constrained to assigned classes and active published enrollments', () => {
  const learning = read('backend/src/learning.ts');
  const teacher = read('backend/src/teacher.ts');
  const xapi = read('backend/src/xapi.ts');

  const teacherClassList = learning.slice(learning.indexOf("router.get('/teacher/classes'"), learning.indexOf("router.get('/teacher/classes/:classId/materials'"));
  const teacherMaterials = learning.slice(learning.indexOf("router.get('/teacher/classes/:classId/materials'"), learning.indexOf("router.post('/teacher/materials'"));
  const teacherCreate = learning.slice(learning.indexOf("router.post('/teacher/materials'"), learning.indexOf("router.put('/teacher/materials/:materialId/h5p-package'"));
  const teacherStudents = teacher.slice(teacher.indexOf("router.get('/classes/:classId/students'"));
  assert.match(teacherClassList, /ct\.teacher_id = \$1/);
  assert.match(teacherMaterials, /cs\.class_id = \$1 AND \(\$3.*admin.*OR ct\.teacher_id = \$2\)/);
  assert.match(teacherCreate, /cs\.id = \$1 AND \(\$3.*admin.*OR ct\.teacher_id = \$2\)/);
  assert.match(teacherStudents, /ct\.class_id = \$1 AND ct\.teacher_id = \$2/);
  assert.match(teacherStudents, /ce\.status = 'active'/);

  const studentClasses = learning.slice(learning.indexOf("router.get('/student/classes'"), learning.indexOf("router.post('/student/materials/:materialId/open'"));
  const studentOpen = learning.slice(learning.indexOf("router.post('/student/materials/:materialId/open'"), learning.indexOf("router.get('/student/materials'"));
  const studentMaterials = learning.slice(learning.indexOf("router.get('/student/materials'"), learning.indexOf("router.get('/student/progress'"));
  assert.match(studentClasses, /ce\.student_id = \$1 AND ce\.status = 'active' AND c\.is_active = true/);
  assert.match(studentOpen, /lm\.publication_status = 'published'/);
  assert.match(studentOpen, /ce\.student_id = \$1 AND ce\.status = 'active'/);
  assert.match(studentMaterials, /ce\.student_id = \$1 AND ce\.status = 'active' AND c\.is_active = true/);
  assert.match(studentMaterials, /lm\.publication_status = 'published'/);
  assert.match(xapi, /lm\.publication_status = 'published'/);
  assert.match(xapi, /ce\.student_id = \$2 AND ce\.status = 'active'/);
});

test('every Admin mutation runs in actor context and writes an audit event', () => {
  const source = read('backend/src/admin.ts');
  const routes = source.split(/(?=router\.(?:get|post|put|patch|delete)\()/)
    .filter(part => /^router\.(?:get|post|put|patch|delete)\(/.test(part));
  const mutations = routes.filter(route => /^router\.(?:post|put|patch|delete)\(/.test(route));
  assert.equal(mutations.length, 9, 'update Admin mutation audit coverage when routes change');
  for (const route of mutations) {
    const routeName = route.split('\n', 1)[0];
    assert.match(route, /withUserContext\(actor\(request\)/, routeName + ' must use actor-scoped transaction context');
    assert.match(route, /INSERT INTO audit_events/, routeName + ' must persist an audit event');
  }
});


test('H5P preview and student asset delivery fail closed until a separate content origin is verified', () => {
  const source = read('backend/src/learning.ts');
  const preview = source.slice(
    source.indexOf("router.get('/teacher/materials/:materialId/h5p-preview/*'"),
    source.indexOf("router.get('/student/materials/:materialId/h5p-content/*'"),
  );
  const student = source.slice(
    source.indexOf("router.get('/student/materials/:materialId/h5p-content/*'"),
    source.indexOf("router.patch('/teacher/materials/:materialId'"),
  );
  assert.match(preview, /isH5PContentIsolationReady\(\)/);
  assert.match(preview, /status\(503\)\.json\(\{ error: 'h5p_isolated_origin_required' \}\)/);
  assert.match(student, /isH5PContentIsolationReady\(\)/);
  assert.match(student, /status\(503\)\.json\(\{ error: 'h5p_isolated_origin_required' \}\)/);
});

test('H5P publication is rejected until content isolation readiness is verified', () => {
  const source = read('backend/src/learning.ts');
  const publish = source.slice(
    source.indexOf("router.patch('/teacher/materials/:materialId'"),
    source.indexOf("router.get('/teacher/results'"),
  );
  assert.match(publish, /packageCheck\.content_kind === 'h5p' && !isH5PContentIsolationReady\(\)/);
  assert.match(publish, /status\(409\)\.json\(\{ error: 'h5p_isolated_origin_required' \}\)/);
  assert.match(source, /import \{ isH5PContentIsolationReady \} from '\.\/h5p-isolation'/);
});

test('Student H5P package assets are never cached across account or enrollment changes', () => {
  const source = read('backend/src/learning.ts');
  const studentContent = source.slice(
    source.indexOf("router.get('/student/materials/:materialId/h5p-content/*'"),
    source.indexOf("router.patch('/teacher/materials/:materialId'"),
  );
  assert.match(studentContent, /lm\.publication_status='published'/);
  assert.match(studentContent, /ce\.student_id=\$2 AND ce\.status='active'/);
  assert.match(studentContent, /Cache-Control', 'private, no-store'/);
  assert.doesNotMatch(studentContent, /max-age=/);
});


test('Catalog and Guardian mutations use actor-scoped transactions and append audit events', () => {
  const catalog = read('backend/src/catalog.ts');
  const guardian = read('backend/src/guardian.ts');
  for (const [name, source, expected] of [
    ['Catalog', catalog, 3],
    ['Guardian', guardian, 2],
  ]) {
    const routes = source.split(/(?=router\.(?:get|post|put|patch|delete)\()/)
      .filter(part => /^router\.(?:get|post|put|patch|delete)\(/.test(part));
    const mutations = routes.filter(route => /^router\.(?:post|put|patch|delete)\(/.test(route));
    assert.equal(mutations.length, expected, name + ' mutation inventory changed; update this audit contract');
    for (const route of mutations) {
      const routeName = route.split('\n', 1)[0];
      assert.match(route, /withUserContext\(actor\(/, routeName + ' must run in authenticated actor context');
      assert.match(route, /INSERT INTO audit_events/, routeName + ' must append an audit event');
    }
  }
});

test('Tutor/Admin learning-material create, upload and update mutations append audit events', () => {
  const source = read('backend/src/learning.ts');
  const create = source.slice(
    source.indexOf("router.post('/teacher/materials'"),
    source.indexOf("router.put('/teacher/materials/:materialId/h5p-package'"),
  );
  const upload = source.slice(
    source.indexOf("router.put('/teacher/materials/:materialId/h5p-package'"),
    source.indexOf("router.get('/teacher/materials/:materialId/h5p-versions'"),
  );
  const update = source.slice(
    source.indexOf("router.patch('/teacher/materials/:materialId'"),
    source.indexOf("router.get('/teacher/results'"),
  );
  for (const [name, route] of [['create', create], ['upload', upload], ['update', update]]) {
    assert.match(route, /withUserContext\(actor\(request\)/, name + ' must use actor-scoped transaction context');
    assert.match(route, /INSERT INTO audit_events/, name + ' must append an audit event');
  }
});


test('the full API route inventory contains 77 declarations across nine routers', () => {
  const files = [
    'backend/src/auth.ts', 'backend/src/owner.ts', 'backend/src/admin.ts',
    'backend/src/catalog.ts', 'backend/src/teacher.ts', 'backend/src/learning.ts',
    'backend/src/xapi.ts', 'backend/src/guardian.ts', 'backend/src/finance.ts',
  ];
  const total = files.reduce((count, file) => count + routeLines(read(file)).length, 0);
  assert.equal(total, 77, 'update docs/API_ROUTE_SECURITY_MATRIX.md when the API route inventory changes');
});


test('Owner audit migration grants only the non-BYPASSRLS runtime role and excludes free-form metadata', () => {
  const migration = read('database/migrations/015_owner_audit_read_model.sql');
  assert.match(migration, /CREATE OR REPLACE FUNCTION public\.app_owner_audit_page/);
  assert.match(migration, /SECURITY DEFINER/);
  assert.match(migration, /SET search_path = pg_catalog, public/);
  assert.match(migration, /app_current_user_role\(\) IS DISTINCT FROM 'owner'/);
  assert.match(migration, /p_page_size IS NULL OR p_page_size NOT BETWEEN 1 AND 100/);
  assert.match(migration, /GRANT EXECUTE ON FUNCTION public\.app_owner_audit_page[\s\S]*TO les_cadas_runtime/);
  assert.match(migration, /REVOKE ALL ON FUNCTION public\.app_owner_audit_page[\s\S]*FROM PUBLIC/);
  assert.doesNotMatch(migration, /GRANT EXECUTE ON FUNCTION public\.app_owner_audit_page[\s\S]*TO les_cadas_app/);
  const projection = migration.slice(migration.indexOf('WITH filtered AS'), migration.indexOf('), page_rows AS'));
  assert.match(projection, /ae\.created_at/);
  assert.doesNotMatch(projection, /ae\.metadata/);
});


test('H5P bearer signer is registered before session authentication and delegates exact GET only', () => {
  const source = read('backend/src/learning.ts');
  const signer = source.indexOf("router.post('/h5p/blob-read-url'");
  const auth = source.indexOf('router.use(requireAuth)');
  assert.ok(signer >= 0 && auth > signer);
  assert.match(source, /operations: \['get'\]/);
  const signerSource = read('backend/src/h5p-blob-signer.ts');
  assert.match(signerSource, /Date\.now\(\) \+ 30_000/);
  const runtime = read('backend/src/h5p-content-host-runtime.ts');
  assert.doesNotMatch(runtime, /createVercelPrivateBlobStore|BLOB_READ_WRITE_TOKEN|VERCEL_OIDC_TOKEN|H5P_GRANT_PRIVATE_KEY|UPSTASH_REDIS_REST_TOKEN/);
  const hostConfig = read('backend/src/h5p-content-host-config.ts');
  assert.match(hostConfig, /H5P_GRANT_PUBLIC_KEY/);
  assert.match(hostConfig, /KV_REST_API_READ_ONLY_TOKEN/);
  assert.match(hostConfig, /UPSTASH_REDIS_REST_READ_ONLY_TOKEN/);
  assert.match(hostConfig, /H5P_BLOB_SIGNER_URL/);
  assert.match(runtime, /redirect: 'error'/);
  assert.match(runtime, /h5p_blob_integrity_mismatch/);
});


test('H5P student grant is bound to the requesting enrolled student and published active class', () => {
  const source = read('backend/src/learning.ts');
  const start = source.indexOf("router.post('/student/materials/:materialId/h5p-grant'");
  const end = source.indexOf("router.get('/student/materials/:materialId/h5p-content/*'", start);
  const route = source.slice(start, end);
  assert.match(route, /lm\.publication_status='published'/);
  assert.match(route, /c\.is_active=true/);
  assert.match(route, /ce\.student_id=\$2 AND ce\.status='active'/);
  assert.match(route, /subjectId: actor\(request\)\.id/);
  assert.match(route, /published_enrolled_h5p_package_not_found/);
});

test('H5P Tutor preview grant is bound to an assigned Tutor draft and revocation enforces grant ownership', () => {
  const source = read('backend/src/learning.ts');
  const start = source.indexOf("router.post('/teacher/materials/:materialId/h5p-grant'");
  const end = source.indexOf("router.post('/student/materials/:materialId/h5p-grant'", start);
  const route = source.slice(start, end);
  assert.match(route, /lm\.publication_status='draft'/);
  assert.match(route, /\$3='admin' OR ct\.teacher_id=\$2/);
  assert.match(route, /subjectId: actor\(request\)\.id/);
  const revokeStart = source.indexOf("router.post('/h5p-grants/revoke'");
  const revokeEnd = source.indexOf("router.post('/student/materials/:materialId/h5p-grant'", revokeStart);
  const revoke = source.slice(revokeStart, revokeEnd);
  assert.match(revoke, /grant\.subjectId !== actor\(request\)\.id/);
  assert.match(revoke, /await revocations\.revoke\(grant\.jti, grant\.expiresAt\)/);
});

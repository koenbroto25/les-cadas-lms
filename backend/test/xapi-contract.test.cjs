const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { normalizedScorePercent } = require('../dist/xapi-score.js');

const root = path.resolve(__dirname, '../..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');

test('normalizes scores across different maximum values', () => {
  assert.equal(normalizedScorePercent(1, 2), 50);
  assert.equal(normalizedScorePercent(4, 5), 80);
  assert.equal(normalizedScorePercent(0, 5), 0);
  assert.equal(normalizedScorePercent(5, 5), 100);
});

test('rejects zero, negative, non-finite, and out-of-range score inputs', () => {
  for (const [raw, max] of [[1, 0], [1, -1], [-1, 5], [6, 5], [NaN, 5], [1, Infinity]]) {
    assert.equal(normalizedScorePercent(raw, max), null);
  }
});

test('xAPI route is student-only and event IDs are idempotent', () => {
  const source = read('backend/src/xapi.ts');
  const schema = read('database/migrations/001_initial_lms_schema.sql');
  assert.match(source, /router\.use\(requireAuth, studentOnly\)/);
  assert.match(source, /ON CONFLICT \(event_id\) DO NOTHING/);
  assert.match(source, /pg_advisory_xact_lock/);
  assert.match(source, /SELECT student_id, material_id, event_payload #- '\{context,attemptNumber\}' = \$2::jsonb AS same_payload FROM activity_attempts WHERE event_id = \$1/);
  assert.match(source, /classifyExistingEvent/);
  assert.match(source, /classifyExistingEvent\(existing\.rows\[0\] \?\? null, actor\(request\)\.id, materialId\)/);
  assert.match(source, /result\.status === 'event_id_conflict'/);
  assert.match(source, /response\.status\(409\).*xapi_event_id_conflict/);
  assert.match(schema, /event_id text UNIQUE/);
});

test('Tutor cannot bypass the publish validation gate during draft creation', () => {
  const learning = read('backend/src/learning.ts');
  const createRoute = learning.slice(
    learning.indexOf("router.post('/teacher/materials'"),
    learning.indexOf("router.put('/teacher/materials/:materialId/h5p-package'"),
  );
  assert.match(createRoute, /publicationStatus !== undefined && publicationStatus !== 'draft'/);
  assert.match(createRoute, /publish_requires_validation_gate/);
  assert.ok(createRoute.indexOf('publish_requires_validation_gate') < createRoute.indexOf('const created = await withUserContext'));
  const publishRoute = learning.slice(
    learning.indexOf("router.patch('/teacher/materials/:materialId'"),
    learning.indexOf("router.get('/teacher/results'"),
  );
  assert.match(publishRoute, /h5p_package_required_before_publish/);
});

test('progress and Tutor reporting use normalized raw/max scores', () => {
  const xapi = read('backend/src/xapi.ts');
  const learning = read('backend/src/learning.ts');
  assert.match(xapi, /normalizedScorePercent\(statement\.scoreRaw, statement\.scoreMax\)/);
  assert.match(learning, /aa\.score_raw::numeric \/ aa\.score_max \* 100/);
});

test('route registration and role guards keep Admin, Tutor, and Student APIs separated', () => {
  const app = read('backend/src/app.ts');
  const admin = read('backend/src/admin.ts');
  const catalog = read('backend/src/catalog.ts');
  const teacher = read('backend/src/teacher.ts');
  const learning = read('backend/src/learning.ts');
  const xapi = read('backend/src/xapi.ts');
  assert.match(app, /app\.use\('\/api\/admin', adminRouter\)/);
  assert.match(app, /app\.use\('\/api\/admin', catalogRouter\)/);
  assert.match(app, /app\.use\('\/api\/teacher', teacherRouter\)/);
  assert.match(app, /app\.use\('\/api\/student', xapiRouter\)/);
  assert.match(admin, /router\.use\(requireAuth, requireAdmin\)/);
  assert.match(catalog, /router\.use\(requireAuth, adminOnly\)/);
  assert.match(teacher, /router\.use\(requireAuth, teacherOnly\)/);
  assert.match(learning, /requireRole\('teacher'\)/);
  assert.match(learning, /requireRole\('student'\)/);
  assert.match(xapi, /router\.use\(requireAuth, studentOnly\)/);
});

test('Tutor package version history is scoped to assigned classes and omits storage internals', () => {
  const learning = read('backend/src/learning.ts');
  const route = learning.slice(
    learning.indexOf("router.get('/teacher/materials/:materialId/h5p-versions'"),
    learning.indexOf("router.get('/teacher/materials/:materialId/h5p-preview/*'"),
  );
  assert.match(route, /requireRole\('teacher', 'admin'\)/);
  assert.match(route, /JOIN class_teachers ct ON ct\.class_id = cs\.class_id/);
  assert.match(route, /ct\.teacher_id\s*=\s*\$2/);
  assert.match(route, /ORDER BY hpv\.version_number DESC/);
  assert.match(route, /hpv\.package_sha256/);
  assert.doesNotMatch(route, /storage_key|package_archive|asset_bytes/);
});

test('Tutor draft preview assets require assigned Tutor access and remain separate from Student assets', () => {
  const learning = read('backend/src/learning.ts');
  const route = learning.slice(
    learning.indexOf("router.get('/teacher/materials/:materialId/h5p-preview/*'"),
    learning.indexOf("router.get('/student/materials/:materialId/h5p-content/*'"),
  );
  assert.match(route, /requireRole\('teacher', 'admin'\)/);
  assert.match(route, /ct\.teacher_id\s*=\s*\$2/);
  assert.match(route, /storage\.readAsset\(packageRow\.storage_key, relativePath, actor\(request\)\)/);
  assert.match(route, /Cache-Control', 'private, no-store'/);
  const normalizedRoute = route.replace(/\\'/g, "'");
  assert.match(normalizedRoute, /lm\.publication_status\s*=\s*'draft'/);
  assert.match(normalizedRoute, /lm\.content_kind\s*=\s*'h5p'/);
  assert.doesNotMatch(route, /ce\.student_id|JOIN class_enrollments/);
  const player = read('frontend/src/H5PActivityPlayer.tsx');
  assert.ok(player.includes("preview ? '/api/teacher/materials/' : '/api/student/materials/'"), 'Tutor preview and Student playback must use separate asset roots');
  assert.ok(player.includes('Mode pratinjau Tutor — hasil dan status siswa tidak dicatat.'), 'Tutor preview must show a no-recording status');
  assert.ok(player.indexOf('if (preview) {') >= 0 && player.indexOf('if (preview) {') < player.indexOf("window.addEventListener('message', messageListener)"), 'Tutor preview must return before xAPI listener registration');
});


test('H5P upload returns a structured validation report and Tutor UI blocks unvalidated publication', () => {
  const learning = read('backend/src/learning.ts');
  const workspace = read('frontend/src/LearningWorkspace.tsx');
  assert.match(learning, /validation:\s*\{\s*status:\s*'valid'/);
  assert.match(learning, /mainLibrary: uploaded\.metadata\.mainLibrary/);
  assert.match(workspace, /report\.status!=='valid'\|\|!report\.validation/);
  assert.match(workspace, /m\.content_kind==='h5p'&&m\.content_data\.packageAvailable!==true/);
  assert.match(workspace, /Publikasi dikunci sampai unggahan \.h5p berhasil/);
  assert.match(workspace, /Unggah atau ganti paket H5P/);
  assert.match(workspace, /async function uploadPackage/);
  assert.match(workspace, /teacher\/materials\/'\+id\+'\/h5p-package/);
});

test('H5P package uploads are draft-only, including the locked transaction recheck', () => {
  const learning = read('backend/src/learning.ts');
  const workspace = read('frontend/src/LearningWorkspace.tsx');
  const route = learning.slice(
    learning.indexOf("router.put('/teacher/materials/:materialId/h5p-package'"),
    learning.indexOf("router.get('/teacher/materials/:materialId/h5p-versions'"),
  );
  assert.match(route, /SELECT lm\.id, lm\.publication_status/);
  assert.match(route, /SELECT lm\.id, lm\.publication_status FROM learning_materials lm JOIN class_subjects cs ON cs\.id=lm\.class_subject_id [\s\S]*?FOR UPDATE OF lm/);
  assert.match(route, /assigned !== 'draft'/);
  assert.match(route, /current\.rows\[0\]\.publication_status !== 'draft'/);
  assert.match(route, /h5p_upload_requires_draft/);
  assert.match(workspace, /m\.content_kind==='h5p'&&m\.publication_status==='draft'&&<form className="management-form h5p-package-upload"/);
  assert.match(workspace, /Paket yang sudah terbit atau diarsipkan tidak dapat diganti langsung/);
});

test('CI uses only an isolated ephemeral PostgreSQL service for migration integration tests', () => {
  const workflow = read('.github/workflows/ci.yml');
  assert.match(workflow, /services:\s*\n\s+postgres:\s*\n\s+image:\s+postgres:17/i);
  assert.match(workflow, /DATABASE_URL=postgresql:\/\/les_cadas_app:ci-only-password@localhost:5432\/les_cadas_lms/);
  assert.match(workflow, /Execute migrations 001-010 and Guardian RLS tests on disposable PostgreSQL/);
  assert.doesNotMatch(workflow, /NEON_DATABASE_URL|NEON_API_KEY|neonctl|vercel deploy/i);
  for (const removed of [
    'backend/scripts/bootstrap-local-db.cjs',
    'backend/scripts/seed-demo.cjs',
    'backend/scripts/test-backup-restore.cjs',
    'backend/scripts/test-local-bootstrap.cjs',
    'backend/test/database-integration.test.cjs',
    'backend/test/seed-demo.test.cjs',
  ]) assert.equal(fs.existsSync(path.join(root, removed)), false, removed + ' must remain removed');
});

const { normalizeH5PAssetPath, h5pContentType, NeonH5PPackageStorage } = require('../dist/h5p-storage.js');

test('H5P asset paths accept nested relative paths and reject traversal', () => {
  assert.equal(normalizeH5PAssetPath('content/images/cover.png'), 'content/images/cover.png');
  for (const value of ['../secret', 'content/../../secret', '/etc/passwd', 'content\\secret', 'content//asset.js', 'content/C:/secret', '']) {
    assert.throws(() => normalizeH5PAssetPath(value), { message: 'invalid_h5p_storage_path' });
  }
});

test('H5P asset MIME mapping is explicit and has a binary fallback', () => {
  assert.equal(h5pContentType('libraries/H5P.Foo-1.0/foo.js'), 'application/javascript');
  assert.equal(h5pContentType('libraries/H5P.Foo-1.0/style.css'), 'text/css');
  assert.equal(h5pContentType('content/images/a.webp'), 'image/webp');
  assert.equal(h5pContentType('content/data.bin'), 'application/octet-stream');
});

test('Neon H5P storage rejects invalid identifiers before database access', async () => {
  const storage = new NeonH5PPackageStorage();
  const teacher = { id: 'not-a-user', email: 'x@example.invalid', fullName: 'x', role: 'teacher' };
  const student = { ...teacher, role: 'student' };
  await assert.rejects(storage.save('not-a-uuid', Buffer.from('x'), teacher), { message: 'invalid_material_id' });
  await assert.rejects(storage.readAsset('../bad', 'content/index.html', student), { message: 'invalid_h5p_storage_key' });
});


test('new xAPI events increment attempts once and progress remains monotonic', () => {
  const source = read('backend/src/xapi.ts');
  const insertAttempt = source.indexOf('INSERT INTO activity_attempts');
  const progressWrite = source.indexOf('INSERT INTO student_progress');
  const duplicateBranch = source.indexOf('if (!inserted.rowCount)');
  assert.ok(insertAttempt >= 0 && progressWrite > insertAttempt);
  assert.ok(duplicateBranch > insertAttempt && duplicateBranch < progressWrite);
  assert.ok(source.includes('ON CONFLICT (event_id) DO NOTHING'));
  assert.ok(source.includes('attempts_count = student_progress.attempts_count + EXCLUDED.attempts_count'));
  assert.match(source, /count\(DISTINCT COALESCE\(NULLIF\(event_payload #>> '\{context,registration\}', ''\), event_id::text\)\) \+ 1 AS next_attempt_number/);
  assert.match(source, /context: \{ registration: statement\.registration, attemptNumber \}/);
  assert.ok(source.includes('GREATEST(student_progress.best_score, EXCLUDED.best_score)'));
  assert.ok(source.includes("student_progress.completion_status = 'completed' OR EXCLUDED.completion_status = 'completed'"));
  assert.ok(source.includes('COALESCE(student_progress.completed_at, now())'));
  assert.match(source, /pg_advisory_xact_lock/);
});

test('Student progress and Tutor results expose consistent attempt, score, and completion semantics', () => {
  const learning = read('backend/src/learning.ts');
  const progressRoute = learning.slice(
    learning.indexOf("router.get('/student/progress'"),
    learning.indexOf('export const learningRouter'),
  );
  const studentMaterials = learning.slice(
    learning.indexOf("router.get('/student/materials'"),
    learning.indexOf("router.get('/student/progress'"),
  );
  const tutorResults = learning.slice(
    learning.indexOf("router.get('/teacher/results'"),
    learning.indexOf("router.get('/student/classes'"),
  );
  assert.ok(progressRoute.includes('student_progress'));
  assert.ok(progressRoute.includes('WHERE sp.student_id = $1'));
  assert.ok(studentMaterials.includes('LEFT JOIN student_progress sp'));
  assert.ok(studentMaterials.includes('sp.best_score, sp.attempts_count'));
  assert.ok(tutorResults.includes('activity_attempts aa'));
  assert.ok(tutorResults.includes("count(DISTINCT COALESCE(NULLIF(aa.event_payload #>> '{context,registration}', ''), aa.event_id::text))::int AS attempts_count"));
  assert.ok(tutorResults.includes('aa.score_raw::numeric / aa.score_max * 100'));
  assert.ok(tutorResults.includes("bool_or(aa.completion_status = 'completed')"));
});

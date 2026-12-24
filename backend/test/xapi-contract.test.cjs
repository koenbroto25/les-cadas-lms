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
  assert.match(schema, /event_id text UNIQUE/);
  assert.match(source, /ON CONFLICT \\(event_id\\) DO NOTHING/);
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

test('CI and repository scripts cannot provision an alternate database', () => {
  const workflow = read('.github/workflows/ci.yml');
  assert.doesNotMatch(workflow, /services:\s*\n\s+postgres:/i);
  assert.doesNotMatch(workflow, /CREATE DATABASE|pg_restore|pg_dump|DATABASE_URL|TEST_DATABASE_ADMIN_URL/i);
  for (const removed of [
    'backend/scripts/bootstrap-local-db.cjs',
    'backend/scripts/seed-demo.cjs',
    'backend/scripts/test-backup-restore.cjs',
    'backend/scripts/test-local-bootstrap.cjs',
    'backend/test/database-integration.test.cjs',
    'backend/test/seed-demo.test.cjs',
  ]) assert.equal(fs.existsSync(path.join(root, removed)), false, removed + ' must remain removed');
});

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '../..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');

test('Tutor reads and writes are constrained to classes assigned to the session Tutor', () => {
  const learning = read('backend/src/learning.ts');
  const teacher = read('backend/src/teacher.ts');
  // Class listing binds the actor as $1; class/material mutations bind it as $2.
  assert.match(learning, /WHERE c\.is_active = true AND \(\$2.*admin.*OR ct\.teacher_id = \$1\)/);
  assert.match(learning, /WHERE cs\.class_id = \$1 AND \(\$3.*admin.*OR ct\.teacher_id = \$2\)/);
  assert.match(learning, /WHERE cs\.id = \$1 AND \(\$3.*admin.*OR ct\.teacher_id = \$2\)/);
  assert.match(learning, /WHERE lm\.id=\$1 AND \(\$3.*admin.*OR ct\.teacher_id=\$2\)/);
  assert.match(teacher, /WHERE ct\.class_id = \$1 AND ct\.teacher_id = \$2/);
  assert.match(learning, /FOR UPDATE OF lm/);
});

test('Student material and progress reads are bound to session identity and active enrollment', () => {
  const learning = read('backend/src/learning.ts');
  const studentMaterialRoute = learning.slice(learning.indexOf("router.get('/student/materials',"), learning.indexOf("router.get('/student/progress',"));
  const studentProgressRoute = learning.slice(learning.indexOf("router.get('/student/progress',"));
  assert.match(studentMaterialRoute, /ce\.student_id = \$1 AND ce\.status = 'active'/);
  assert.match(studentMaterialRoute, /lm\.publication_status = 'published'/);
  assert.match(studentMaterialRoute, /sp\.student_id = \$1/);
  assert.match(studentProgressRoute, /WHERE sp\.student_id = \$1/);
  assert.match(studentProgressRoute, /\[actor\(request\)\.id\]/);
});

test('Student progress writes and xAPI ingestion require active enrollment and published content', () => {
  const learning = read('backend/src/learning.ts');
  const xapi = read('backend/src/xapi.ts');
  const openRoute = learning.slice(learning.indexOf("router.post('/student/materials/:materialId/open'"), learning.indexOf("router.get('/student/materials',"));
  assert.match(openRoute, /lm\.publication_status = 'published'/);
  assert.match(openRoute, /ce\.student_id = \$1 AND ce\.status = 'active'/);
  assert.match(xapi, /lm\.publication_status = 'published'/);
  assert.match(xapi, /ce\.student_id = \$2 AND ce\.status = 'active'/);
  assert.match(xapi, /SELECT student_id, material_id, event_payload #- '{context,attemptNumber}' = \$2::jsonb AS same_payload FROM activity_attempts WHERE event_id = \$1/);
  assert.match(xapi, /classifyExistingEvent\(existing\.rows\[0\] \?\? null, actor\(request\)\.id, materialId\)/);
});

test('Tutor result aggregation scopes records to classes assigned to the session Tutor', () => {
  const learning = read('backend/src/learning.ts');
  const route = learning.slice(learning.indexOf("router.get('/teacher/results',"), learning.indexOf("router.get('/student/classes',"));
  assert.match(route, /FROM class_teachers ct/);
  assert.match(route, /JOIN class_enrollments ce ON ce\.class_id = ct\.class_id AND ce\.status = 'active'/);
  assert.match(route, /JOIN class_subjects cs ON cs\.class_id = ct\.class_id/);
  assert.match(route, /WHERE ct\.class_id = \$1 AND ct\.teacher_id = \$2/);
  assert.match(route, /actor\(request\)\.id/);
});


// Negative-scope contracts: these assert the SQL predicates used by the routes.
// They are source-level guards, not live PostgreSQL authorization tests.
test('negative scope contracts exclude unassigned classes, other students, and inactive enrollments', () => {
  const learning = read('backend/src/learning.ts');
  const tutorMaterials = learning.slice(
    learning.indexOf("router.get('/teacher/classes/:classId/materials'"),
    learning.indexOf("router.post('/teacher/materials'"),
  );
  const tutorResults = learning.slice(
    learning.indexOf("router.get('/teacher/results'"),
    learning.indexOf("router.get('/student/classes'"),
  );
  const studentClasses = learning.slice(
    learning.indexOf("router.get('/student/classes'"),
    learning.indexOf("router.post('/student/materials/:materialId/open'"),
  );
  const studentOpen = learning.slice(
    learning.indexOf("router.post('/student/materials/:materialId/open'"),
    learning.indexOf("router.get('/student/materials'"),
  );
  const studentMaterials = learning.slice(
    learning.indexOf("router.get('/student/materials'"),
    learning.indexOf("router.get('/student/progress'"),
  );
  const studentProgress = learning.slice(
    learning.indexOf("router.get('/student/progress'"),
    learning.indexOf('export const learningRouter'),
  );
  const xapi = read('backend/src/xapi.ts');

  // A Tutor cannot enumerate another Tutor's class materials or results.
  assert.match(tutorMaterials, /WHERE cs\.class_id = \$1 AND \(\$3.*admin.*OR ct\.teacher_id = \$2\)/);
  assert.match(tutorMaterials, /\[classId, actor\(request\)\.id, actor\(request\)\.role\]/);
  assert.match(tutorResults, /WHERE ct\.class_id = \$1 AND ct\.teacher_id = \$2/);
  assert.match(tutorResults, /\[classId, actor\(request\)\.id\]/);

  // A Student cannot enumerate another Student's classes/materials or read their progress.
  assert.match(studentClasses, /WHERE ce\.student_id = \$1 AND ce\.status = 'active' AND c\.is_active = true/);
  assert.match(studentMaterials, /WHERE ce\.student_id = \$1 AND ce\.status = 'active' AND c\.is_active = true/);
  assert.match(studentMaterials, /lm\.publication_status = 'published'/);
  assert.match(studentMaterials, /sp\.student_id = \$1/);
  assert.match(studentProgress, /WHERE sp\.student_id = \$1/);
  assert.match(studentProgress, /\[actor\(request\)\.id\]/);

  // Inactive/suspended enrollments and unpublished materials cannot be opened or recorded.
  assert.match(studentOpen, /lm\.publication_status = 'published'/);
  assert.match(studentOpen, /ce\.student_id = \$1 AND ce\.status = 'active'/);
  assert.match(xapi, /lm\.publication_status = 'published'/);
  assert.match(xapi, /ce\.student_id = \$2 AND ce\.status = 'active'/);
});

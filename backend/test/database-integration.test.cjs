const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { spawnSync } = require('node:child_process');
const { Pool } = require('pg');
const request = require('supertest');

const adminUrl = process.env.TEST_DATABASE_ADMIN_URL;
test('PostgreSQL integration: roles, enrollment, H5P xAPI persistence and idempotency', {
  skip: !adminUrl || !process.env.DATABASE_URL,
}, async () => {
  const adminDb = new Pool({ connectionString: adminUrl, max: 2 });
  const runtimeDb = new Pool({ connectionString: process.env.DATABASE_URL, max: 2 });
  try {
    await adminDb.query(`
      DO $block$
      BEGIN
        IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'les_cadas_runtime') THEN
          CREATE ROLE les_cadas_runtime LOGIN PASSWORD 'ci-runtime-only';
        END IF;
      END
      $block$;
    `);
    const migrations = ['001_initial_lms_schema.sql', '002_auth_sessions_rls.sql', '003_auth_session_lookup.sql', '004_self_service_password_change.sql', '005_h5p_package_versions.sql'];
    for (const filename of migrations) {
      const sql = fs.readFileSync(path.join(__dirname, '../../database/migrations', filename), 'utf8');
      await adminDb.query(sql);
    }
    await adminDb.query(`
      GRANT CONNECT ON DATABASE les_cadas_lms TO les_cadas_runtime;
      GRANT USAGE ON SCHEMA public TO les_cadas_runtime;
      GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO les_cadas_runtime;
      GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO les_cadas_runtime;
    `);

    const h5pStorageDir = process.env.H5P_STORAGE_DIR || fs.mkdtempSync(path.join(os.tmpdir(), 'les-cadas-h5p-api-'));
    fs.mkdirSync(h5pStorageDir, { recursive: true });
    const h5pFixtureDir = fs.mkdtempSync(path.join(os.tmpdir(), 'les-cadas-h5p-fixtures-'));
    process.env.H5P_STORAGE_DIR = h5pStorageDir;
    const fixtureBuild = spawnSync(process.env.PYTHON_BIN || 'python3', [path.join(__dirname, '../scripts/build_h5p_test_fixtures.py'), '--output', h5pFixtureDir], { encoding: 'utf8' });
    assert.equal(fixtureBuild.status, 0, fixtureBuild.stderr || fixtureBuild.stdout);
    const firstH5PBytes = fs.readFileSync(path.join(h5pFixtureDir, 'sd-mathematics.h5p'));
    const secondH5PBytes = fs.readFileSync(path.join(h5pFixtureDir, 'smp-english-reading.h5p'));
    const { app } = require('../dist/app.js');
    const { hashPassword } = require('../dist/auth.js');
    const password = 'Cadas-Integration-Password-2026!';
    const adminHash = await hashPassword(password);
    const adminInsert = await adminDb.query(
      "INSERT INTO app_users (email, full_name, password_hash, role) VALUES ('ci-admin@example.invalid', 'CI Admin', $1, 'admin') RETURNING id",
      [adminHash],
    );
    const anonymous = request.agent(app);
    assert.equal((await anonymous.get('/api/admin/users')).status, 401);
    assert.equal((await anonymous.get('/api/admin/classes')).status, 401);
    assert.equal((await anonymous.get('/api/teacher/classes')).status, 401);
    assert.equal((await anonymous.get('/api/student/materials')).status, 401);
    assert.equal((await anonymous.get('/api/student/progress')).status, 401);
    assert.equal((await anonymous.post('/api/auth/password/change').set('Origin', 'http://localhost')).status, 401);
    assert.equal((await anonymous.put('/api/teacher/materials/00000000-0000-4000-8000-000000000001/h5p-package').set('Origin', 'http://localhost')).status, 401);
    assert.equal((await anonymous.get('/api/student/materials/00000000-0000-4000-8000-000000000001/h5p-content/h5p.json')).status, 401);
    const adminAgent = request.agent(app);
    const adminLogin = await adminAgent.post('/api/auth/login').set('Origin', 'http://localhost').send({ email: 'ci-admin@example.invalid', password });
    assert.equal(adminLogin.status, 200, JSON.stringify(adminLogin.body));
    assert.equal(adminLogin.body.user.role, 'admin');

    async function createUser(email, fullName, role) {
      const response = await adminAgent.post('/api/admin/users').set('Origin', 'http://localhost')
        .send({ email, fullName, role, password });
      assert.equal(response.status, 201, JSON.stringify(response.body));
      return response.body.user;
    }
    const tutor = await createUser('ci-tutor@example.invalid', 'CI Tutor', 'teacher');
    const student = await createUser('ci-student@example.invalid', 'CI Student', 'student');
    const outsider = await createUser('ci-outsider@example.invalid', 'CI Outsider', 'student');
    const otherTutor = await createUser('ci-other-tutor@example.invalid', 'CI Other Tutor', 'teacher');

    const classAResponse = await adminAgent.post('/api/admin/classes').set('Origin', 'http://localhost')
      .send({ name: 'CI Class A', schoolLevel: 'SD', grade: 5, academicYear: '2026/2027' });
    assert.equal(classAResponse.status, 201, JSON.stringify(classAResponse.body));
    const classA = classAResponse.body.class;
    const classBResponse = await adminAgent.post('/api/admin/classes').set('Origin', 'http://localhost')
      .send({ name: 'CI Class B', schoolLevel: 'SMP', grade: 7, academicYear: '2026/2027' });
    assert.equal(classBResponse.status, 201);
    const classB = classBResponse.body.class;
    const classEdit = await adminAgent.patch('/api/admin/classes/' + classB.id).set('Origin', 'http://localhost').send({ name: 'CI Class B Edited', description: 'Metadata updated' });
    assert.equal(classEdit.status, 200, JSON.stringify(classEdit.body));
    assert.equal(classEdit.body.class.name, 'CI Class B Edited');
    assert.equal(classEdit.body.class.description, 'Metadata updated');
    const classPage = await adminAgent.get('/api/admin/classes?page=1&pageSize=1&search=CI');
    assert.equal(classPage.status, 200);
    assert.equal(classPage.body.classes.length, 1);
    assert.equal(classPage.body.pagination.total, 2);
    assert.equal(classPage.body.pagination.totalPages, 2);
    const userPage = await adminAgent.get('/api/admin/users?page=1&pageSize=2&search=CI');
    assert.equal(userPage.status, 200);
    assert.equal(userPage.body.users.length, 2);
    assert.ok(userPage.body.pagination.total >= 5);
    assert.equal(userPage.body.summary.active_students, 2);
    assert.equal(userPage.body.summary.active_teachers, 2);
    const badPage = await adminAgent.get('/api/admin/users?page=0&pageSize=500');
    assert.equal(badPage.status, 400);
    const deactivateClass = await adminAgent.patch('/api/admin/classes/' + classB.id).set('Origin', 'http://localhost').send({ isActive: false });
    assert.equal(deactivateClass.status, 200);
    assert.equal(deactivateClass.body.class.is_active, false);
    const reactivateClass = await adminAgent.patch('/api/admin/classes/' + classB.id).set('Origin', 'http://localhost').send({ isActive: true });
    assert.equal(reactivateClass.status, 200);
    assert.equal(reactivateClass.body.class.is_active, true);

    for (const [classId, userId, route, expected] of [
      [classA.id, tutor.id, 'teachers', 'assigned'],
      [classB.id, otherTutor.id, 'teachers', 'assigned'],
      [classA.id, student.id, 'students', 'enrolled'],
    ]) {
      const response = await adminAgent.post(`/api/admin/classes/${classId}/${route}`).set('Origin', 'http://localhost')
        .send({ [route === 'teachers' ? 'teacherId' : 'studentId']: userId });
      assert.equal(response.status, 201, JSON.stringify(response.body));
      assert.equal(response.body.status, expected);
    }

    const subjectResponse = await adminAgent.post('/api/admin/subjects').set('Origin', 'http://localhost')
      .send({ code: 'CI-MATH', name: 'Matematika CI', schoolLevel: 'SD' });
    assert.equal(subjectResponse.status, 201, JSON.stringify(subjectResponse.body));
    const subject = subjectResponse.body.subject;
    const disableSubject = await adminAgent.patch('/api/admin/subjects/' + subject.id).set('Origin', 'http://localhost').send({ isActive: false });
    assert.equal(disableSubject.status, 200);
    assert.equal(disableSubject.body.subject.is_active, false);
    const enableSubject = await adminAgent.patch('/api/admin/subjects/' + subject.id).set('Origin', 'http://localhost').send({ isActive: true });
    assert.equal(enableSubject.status, 200);
    assert.equal(enableSubject.body.subject.is_active, true);
    const mapping = await adminAgent.post(`/api/admin/classes/${classA.id}/subjects`).set('Origin', 'http://localhost')
      .send({ subjectId: subject.id, leadTeacherId: tutor.id });
    assert.equal(mapping.status, 201, JSON.stringify(mapping.body));

    const oldTutorAgent = request.agent(app);
    const oldTutorLogin = await oldTutorAgent.post('/api/auth/login').set('Origin', 'http://localhost').send({ email: tutor.email, password });
    assert.equal(oldTutorLogin.status, 200);
    const resetPassword = 'Cadas-Reset-Password-2026!';
    const reset = await adminAgent.patch('/api/admin/users/' + tutor.id).set('Origin', 'http://localhost').send({ password: resetPassword });
    assert.equal(reset.status, 200, JSON.stringify(reset.body));
    const oldSession = await oldTutorAgent.get('/api/auth/me');
    assert.equal(oldSession.status, 401, 'password reset must revoke all existing sessions');
    const oldPasswordAgent = request.agent(app);
    const oldPasswordLogin = await oldPasswordAgent.post('/api/auth/login').set('Origin', 'http://localhost').send({ email: tutor.email, password });
    assert.equal(oldPasswordLogin.status, 401, 'old password must stop working after reset');
    const auditReset = await adminDb.query("SELECT metadata FROM audit_events WHERE action='user.updated' AND entity_id=$1 ORDER BY id DESC LIMIT 1", [tutor.id]);
    assert.equal(auditReset.rows.length, 1);
    assert.equal(auditReset.rows[0].metadata.passwordChanged, true);
    assert.equal(auditReset.rows[0].metadata.sessionsRevoked, true);

    const tutorAgent = request.agent(app);
    const tutorLogin = await tutorAgent.post('/api/auth/login').set('Origin', 'http://localhost').send({ email: tutor.email, password: resetPassword });
    assert.equal(tutorLogin.status, 200);
    const roster = await tutorAgent.get(`/api/teacher/classes/${classA.id}/students`);
    assert.equal(roster.status, 200, JSON.stringify(roster.body));
    assert.deepEqual(roster.body.students.map(row => row.id), [student.id]);
    const foreignRoster = await tutorAgent.get(`/api/teacher/classes/${classB.id}/students`);
    assert.equal(foreignRoster.status, 200);
    assert.equal(foreignRoster.body.students.length, 0);
    const foreignTeacherMaterials = await tutorAgent.get(`/api/teacher/classes/${classB.id}/materials`);
    assert.equal(foreignTeacherMaterials.status, 200);
    assert.equal(foreignTeacherMaterials.body.materials.length, 0);
    const teacherCannotUnassign = await tutorAgent.delete(`/api/admin/classes/${classB.id}/teachers/${otherTutor.id}`).set('Origin', 'http://localhost');
    assert.equal(teacherCannotUnassign.status, 403);
    const unassigned = await adminAgent.delete(`/api/admin/classes/${classB.id}/teachers/${otherTutor.id}`).set('Origin', 'http://localhost');
    assert.equal(unassigned.status, 200, JSON.stringify(unassigned.body));
    const assignmentCheck = await adminDb.query('SELECT count(*)::int AS count FROM class_teachers WHERE class_id=$1 AND teacher_id=$2', [classB.id, otherTutor.id]);
    assert.equal(assignmentCheck.rows[0].count, 0);
    const unassignAudit = await adminDb.query("SELECT metadata FROM audit_events WHERE action='class.teacher_unassigned' AND entity_id=$1 ORDER BY id DESC LIMIT 1", [classB.id]);
    assert.equal(unassignAudit.rows[0].metadata.teacherId, otherTutor.id);

    const textMaterial = await tutorAgent.post('/api/teacher/materials').set('Origin', 'http://localhost')
      .send({ classSubjectId: mapping.body.classSubjectId ?? (await adminDb.query('SELECT id FROM class_subjects WHERE class_id=$1 AND subject_id=$2', [classA.id, subject.id])).rows[0].id,
        title: 'Materi teks CI', contentKind: 'text', contentData: { body: 'Materi uji' }, publicationStatus: 'published' });
    assert.equal(textMaterial.status, 201, JSON.stringify(textMaterial.body));

    const h5pMaterialResult = await adminDb.query(
      `INSERT INTO learning_materials (class_subject_id, created_by, title, content_kind, content_data, publication_status, published_at)
       SELECT id, $2, 'H5P CI fixture', 'h5p', '{"fixtureKey":"sd-mathematics"}'::jsonb, 'published', now()
       FROM class_subjects WHERE class_id=$1 RETURNING id`,
      [classA.id, tutor.id],
    );
    const h5pMaterialId = h5pMaterialResult.rows[0].id;
    const missingPackageMaterial = await tutorAgent.post('/api/teacher/materials').set('Origin', 'http://localhost')
      .send({ classSubjectId: (await adminDb.query('SELECT id FROM class_subjects WHERE class_id=$1 AND subject_id=$2', [classA.id, subject.id])).rows[0].id,
        title: 'H5P Draft Without Package', contentKind: 'h5p', contentData: {}, publicationStatus: 'draft' });
    assert.equal(missingPackageMaterial.status, 201);
    const publishWithoutPackage = await tutorAgent.patch('/api/teacher/materials/' + missingPackageMaterial.body.material.id).set('Origin', 'http://localhost')
      .send({ publicationStatus: 'published' });
    assert.equal(publishWithoutPackage.status, 409);
    const firstUpload = await tutorAgent.put('/api/teacher/materials/' + h5pMaterialId + '/h5p-package')
      .set('Origin', 'http://localhost').set('Content-Type', 'application/octet-stream').send(firstH5PBytes);
    assert.equal(firstUpload.status, 201, JSON.stringify(firstUpload.body));
    assert.equal(firstUpload.body.version, 1);
    const secondUpload = await tutorAgent.put('/api/teacher/materials/' + h5pMaterialId + '/h5p-package')
      .set('Origin', 'http://localhost').set('Content-Type', 'application/octet-stream').send(secondH5PBytes);
    assert.equal(secondUpload.status, 201, JSON.stringify(secondUpload.body));
    assert.equal(secondUpload.body.version, 2);
    const storedVersions = await adminDb.query('SELECT version_number, package_sha256 FROM h5p_package_versions WHERE material_id=$1 ORDER BY version_number', [h5pMaterialId]);
    assert.equal(storedVersions.rows.length, 2);
    assert.notEqual(storedVersions.rows[0].package_sha256, storedVersions.rows[1].package_sha256);
    const packageCurrent = await adminDb.query('SELECT package_sha256, storage_key FROM h5p_packages WHERE material_id=$1', [h5pMaterialId]);
    assert.equal(packageCurrent.rows[0].package_sha256, secondUpload.body.sha256);

    const studentAgent = request.agent(app);
    const studentLogin = await studentAgent.post('/api/auth/login').set('Origin', 'http://localhost').send({ email: student.email, password });
    assert.equal(studentLogin.status, 200);
    const classes = await studentAgent.get('/api/student/classes');
    assert.equal(classes.status, 200);
    assert.deepEqual(classes.body.classes.map(row => row.id), [classA.id]);
    const materials = await studentAgent.get('/api/student/materials');
    assert.equal(materials.status, 200);
    assert.ok(materials.body.materials.some(row => row.title === 'Materi teks CI'));
    assert.ok(materials.body.materials.some(row => row.id === h5pMaterialId));
    const packageManifest = await studentAgent.get(`/api/student/materials/${h5pMaterialId}/h5p-content/h5p.json`);
    assert.equal(packageManifest.status, 200);
    assert.equal(packageManifest.body.title, 'SMP English — Reading Comprehension');
    const packageLibrary = await studentAgent.get(`/api/student/materials/${h5pMaterialId}/h5p-content/libraries/H5P.LesCadasQuiz-1.0/js/quiz.js`);
    assert.equal(packageLibrary.status, 200);
    assert.match(packageLibrary.text, /function LesCadasQuiz/);
    const openH5P = await studentAgent.post(`/api/student/materials/${h5pMaterialId}/open`).set('Origin', 'http://localhost');
    assert.equal(openH5P.status, 200, JSON.stringify(openH5P.body));
    assert.equal(openH5P.body.status, 'opened');
    const openedProgress = await adminDb.query('SELECT completion_status, attempts_count, last_accessed_at FROM student_progress WHERE material_id=$1 AND student_id=$2', [h5pMaterialId, student.id]);
    assert.equal(openedProgress.rows[0].completion_status, 'in_progress');
    assert.equal(openedProgress.rows[0].attempts_count, 0);
    assert.ok(openedProgress.rows[0].last_accessed_at);

    const editMaterial = await tutorAgent.patch('/api/teacher/materials/' + textMaterial.body.material.id).set('Origin', 'http://localhost')
      .send({ title: 'Materi teks CI diperbarui', description: 'Deskripsi baru', contentData: { body: 'Konten baru' }, sortOrder: 4 });
    assert.equal(editMaterial.status, 200, JSON.stringify(editMaterial.body));
    assert.equal(editMaterial.body.material.title, 'Materi teks CI diperbarui');
    assert.equal(editMaterial.body.material.sort_order, 4);
    const materialAudit = await adminDb.query("SELECT metadata FROM audit_events WHERE action='material.updated' AND entity_id=$1 ORDER BY id DESC LIMIT 1", [textMaterial.body.material.id]);
    assert.equal(materialAudit.rows.length, 1);
    assert.equal(materialAudit.rows[0].metadata.titleChanged, true);
    const studentCannotEditMaterial = await studentAgent.patch('/api/teacher/materials/' + textMaterial.body.material.id).set('Origin', 'http://localhost')
      .send({ publicationStatus: 'archived' });
    assert.equal(studentCannotEditMaterial.status, 403);
    const archiveMaterial = await tutorAgent.patch('/api/teacher/materials/' + textMaterial.body.material.id).set('Origin', 'http://localhost')
      .send({ publicationStatus: 'archived' });
    assert.equal(archiveMaterial.status, 200);
    const afterArchive = await studentAgent.get('/api/student/materials');
    assert.equal(afterArchive.status, 200);
    assert.equal(afterArchive.body.materials.some(row => row.id === textMaterial.body.material.id), false);

    const wrongRoleEnrollment = await tutorAgent.patch(`/api/admin/classes/${classA.id}/students/${student.id}`).set('Origin', 'http://localhost').send({ status: 'suspended' });
    assert.equal(wrongRoleEnrollment.status, 403);
    const suspendEnrollment = await adminAgent.patch(`/api/admin/classes/${classA.id}/students/${student.id}`).set('Origin', 'http://localhost').send({ status: 'suspended' });
    assert.equal(suspendEnrollment.status, 200, JSON.stringify(suspendEnrollment.body));
    assert.equal(suspendEnrollment.body.enrollment.status, 'suspended');
    const suspendedClasses = await studentAgent.get('/api/student/classes');
    assert.equal(suspendedClasses.status, 200);
    assert.equal(suspendedClasses.body.classes.length, 0);
    const reactivateEnrollment = await adminAgent.patch(`/api/admin/classes/${classA.id}/students/${student.id}`).set('Origin', 'http://localhost').send({ status: 'active' });
    assert.equal(reactivateEnrollment.status, 200);
    const reactivatedClasses = await studentAgent.get('/api/student/classes');
    assert.equal(reactivatedClasses.body.classes.length, 1);
    const enrollmentAudit = await adminDb.query("SELECT metadata FROM audit_events WHERE action='class.enrollment_status_changed' AND entity_id=$1 ORDER BY id DESC LIMIT 1", [classA.id]);
    assert.equal(enrollmentAudit.rows[0].metadata.status, 'active');


    const selfChangePassword = 'Cadas-Self-Change-Password-2026!';
    const selfChange = await studentAgent.post('/api/auth/password/change').set('Origin', 'http://localhost')
      .send({ currentPassword: password, newPassword: selfChangePassword });
    assert.equal(selfChange.status, 200, JSON.stringify(selfChange.body));
    const currentSessionAfterChange = await studentAgent.get('/api/auth/me');
    assert.equal(currentSessionAfterChange.status, 200, 'current session remains active after password change');
    const oldPasswordLoginAfterChange = await request(app).post('/api/auth/login').set('Origin', 'http://localhost')
      .send({ email: student.email, password });
    assert.equal(oldPasswordLoginAfterChange.status, 401);
    const newPasswordAgent = request.agent(app);
    const newPasswordLogin = await newPasswordAgent.post('/api/auth/login').set('Origin', 'http://localhost')
      .send({ email: student.email, password: selfChangePassword });
    assert.equal(newPasswordLogin.status, 200);
    const invalidSelfChange = await studentAgent.post('/api/auth/password/change').set('Origin', 'http://localhost')
      .send({ currentPassword: selfChangePassword, newPassword: 'short' });
    assert.equal(invalidSelfChange.status, 400);
    const selfChangeAudit = await adminDb.query("SELECT metadata FROM audit_events WHERE action='user.password_changed' AND entity_id=$1 ORDER BY id DESC LIMIT 1", [student.id]);
    assert.equal(selfChangeAudit.rows.length, 1);
    assert.equal(selfChangeAudit.rows[0].metadata.sessionsRevoked, true);

    const eventId = 'a3c11c1d-1b42-4c2f-9c31-83e6f1a5a401';
    const statement = {
      id: eventId,
      actor: { objectType: 'Agent', name: 'forged-outsider' },
      verb: { id: 'http://adlnet.gov/expapi/verbs/answered' },
      object: { id: 'urn:les-cadas:h5p:' + h5pMaterialId },
      result: { score: { raw: 1, max: 1 }, success: true, completion: true },
    };
    const recorded = await studentAgent.post(`/api/student/materials/${h5pMaterialId}/xapi`).set('Origin', 'http://localhost').send({ statement });
    assert.equal(recorded.status, 200, JSON.stringify(recorded.body));
    assert.equal(recorded.body.status, 'recorded');
    const duplicate = await studentAgent.post(`/api/student/materials/${h5pMaterialId}/xapi`).set('Origin', 'http://localhost').send({ statement });
    assert.equal(duplicate.status, 200);
    assert.equal(duplicate.body.status, 'duplicate');

    const mismatch = await studentAgent.post(`/api/student/materials/${h5pMaterialId}/xapi`).set('Origin', 'http://localhost')
      .send({ statement: { ...statement, id: 'b3c11c1d-1b42-4c2f-9c31-83e6f1a5a401', object: { id: 'urn:les-cadas:h5p:another-material' } } });
    assert.equal(mismatch.status, 400);
    const teacherDenied = await tutorAgent.post(`/api/student/materials/${h5pMaterialId}/xapi`).set('Origin', 'http://localhost').send({ statement });
    assert.equal(teacherDenied.status, 403);

    const outsiderAgent = request.agent(app);
    const outsiderLogin = await outsiderAgent.post('/api/auth/login').set('Origin', 'http://localhost').send({ email: outsider.email, password });
    assert.equal(outsiderLogin.status, 200);
    const outsiderPackage = await outsiderAgent.get(`/api/student/materials/${h5pMaterialId}/h5p-content/h5p.json`);
    assert.equal(outsiderPackage.status, 404);
    const outsiderOpen = await outsiderAgent.post(`/api/student/materials/${h5pMaterialId}/open`).set('Origin', 'http://localhost');
    assert.equal(outsiderOpen.status, 404);
    const outsiderResult = await outsiderAgent.post(`/api/student/materials/${h5pMaterialId}/xapi`).set('Origin', 'http://localhost').send({ statement: { ...statement, id: 'c3c11c1d-1b42-4c2f-9c31-83e6f1a5a401' } });
    assert.equal(outsiderResult.status, 404);

    const badOrigin = await studentAgent.post('/api/auth/logout').set('Origin', 'https://evil.example');
    assert.equal(badOrigin.status, 403);
    const attempts = await adminDb.query('SELECT count(*)::int AS count FROM activity_attempts WHERE material_id=$1 AND student_id=$2', [h5pMaterialId, student.id]);
    assert.equal(attempts.rows[0].count, 1);
    const progress = await adminDb.query('SELECT attempts_count, completion_status, best_score FROM student_progress WHERE material_id=$1 AND student_id=$2', [h5pMaterialId, student.id]);
    assert.equal(progress.rows.length, 1);
    assert.equal(progress.rows[0].attempts_count, 1);
    assert.equal(progress.rows[0].completion_status, 'completed');
    assert.equal(Number(progress.rows[0].best_score), 1);
    const payload = await adminDb.query('SELECT event_payload FROM activity_attempts WHERE event_id=$1', [eventId]);
    assert.equal(JSON.stringify(payload.rows[0].event_payload).includes('forged-outsider'), false);

    const progressResponse = await studentAgent.get('/api/student/progress');
    assert.equal(progressResponse.status, 200);
    assert.ok(progressResponse.body.progress.some(row => row.material_id === h5pMaterialId && row.attempts_count === 1));

    const revoked = await studentAgent.post('/api/auth/logout').set('Origin', 'http://localhost');
    assert.equal(revoked.status, 204);
    const afterLogout = await studentAgent.get('/api/auth/me');
    assert.equal(afterLogout.status, 401);

    // Assert that the production-shaped runtime role has no BYPASSRLS and is not a superuser.
    const role = await adminDb.query("SELECT rolsuper, rolbypassrls FROM pg_roles WHERE rolname='les_cadas_runtime'");
    assert.equal(role.rows[0].rolsuper, false);
    assert.equal(role.rows[0].rolbypassrls, false);
    const runtimeClient = await runtimeDb.connect();
    try {
      await runtimeClient.query('BEGIN');
      await runtimeClient.query("SELECT set_config('app.user_id', $1, true), set_config('app.user_role', 'system', true)", [student.id]);
      const stored = await runtimeClient.query('SELECT count(*)::int AS count FROM activity_attempts WHERE event_id=$1', [eventId]);
      assert.equal(stored.rows[0].count, 1);
      await runtimeClient.query('ROLLBACK');
    } finally { runtimeClient.release(); }
  } finally {
    await runtimeDb.end();
    await adminDb.end();
  }
});

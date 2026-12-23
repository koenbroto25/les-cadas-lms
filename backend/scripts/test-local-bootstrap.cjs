const { Pool } = require('pg');
const { spawnSync } = require('node:child_process');
const path = require('node:path');
const request = require('supertest');

const runtimePassword = 'ci-local-runtime-only-2026!';
const demoPassword = 'ci-local-demo-password-2026!';

function runScript(script, env) {
  const result = spawnSync(process.execPath, [script], { env: { ...process.env, ...env }, encoding: 'utf8' });
  if (result.status !== 0) {
    throw new Error('Script failed: ' + path.basename(script) + '\n' + (result.stdout ?? '') + '\n' + (result.stderr ?? ''));
  }
}

async function main() {
  if (!process.env.TEST_DATABASE_ADMIN_URL || !process.env.DATABASE_URL) {
    throw new Error('CI PostgreSQL admin/runtime URLs are required for the local bootstrap smoke test.');
  }
  const postgresUrl = new URL(process.env.TEST_DATABASE_ADMIN_URL);
  if (!['localhost', '127.0.0.1'].includes(postgresUrl.hostname)) {
    throw new Error('Refusing integration bootstrap against a non-local PostgreSQL host.');
  }
  postgresUrl.pathname = '/postgres';
  const admin = new Pool({ connectionString: postgresUrl.toString(), max: 1 });
  try {
    await admin.query('DROP DATABASE IF EXISTS les_cadas_lms_test WITH (FORCE)');
    await admin.query('CREATE DATABASE les_cadas_lms_test');
  } finally {
    await admin.end();
  }

  const devAdminUrl = new URL(process.env.TEST_DATABASE_ADMIN_URL);
  devAdminUrl.pathname = '/les_cadas_lms_test';
  const scriptEnv = { DEV_DATABASE_ADMIN_URL: devAdminUrl.toString(), DEV_RUNTIME_PASSWORD: runtimePassword };
  runScript(path.join(__dirname, 'bootstrap-local-db.cjs'), scriptEnv);
  runScript(path.join(__dirname, 'seed-demo.cjs'), { DEV_DATABASE_ADMIN_URL: devAdminUrl.toString(), DEMO_PASSWORD: demoPassword });

  const runtimeUrl = new URL(devAdminUrl.toString());
  runtimeUrl.username = 'les_cadas_runtime';
  runtimeUrl.password = runtimePassword;
  process.env.DATABASE_URL = runtimeUrl.toString();
  const { app } = require('../dist/app.js');
  const { pool } = require('../dist/db.js');
  try {
    const adminAgent = request.agent(app);
    const adminLogin = await adminAgent.post('/api/auth/login').set('Origin', 'http://localhost')
      .send({ email: 'admin@lescadas.local', password: demoPassword });
    if (adminLogin.status !== 200 || adminLogin.body.user?.role !== 'admin') {
      throw new Error('Seeded Admin login failed: ' + JSON.stringify(adminLogin.body));
    }
    const users = await adminAgent.get('/api/admin/users');
    if (users.status !== 200 || users.body.users?.length !== 3) {
      throw new Error('Admin user listing failed: ' + JSON.stringify(users.body));
    }

    const tutorAgent = request.agent(app);
    const tutorLogin = await tutorAgent.post('/api/auth/login').set('Origin', 'http://localhost')
      .send({ email: 'tutor@lescadas.local', password: demoPassword });
    if (tutorLogin.status !== 200 || tutorLogin.body.user?.role !== 'teacher') {
      throw new Error('Seeded Tutor login failed: ' + JSON.stringify(tutorLogin.body));
    }
    const tutorClasses = await tutorAgent.get('/api/teacher/classes');
    if (tutorClasses.status !== 200 || tutorClasses.body.classes?.length !== 1) {
      throw new Error('Tutor assigned-class query failed: ' + JSON.stringify(tutorClasses.body));
    }
    const classId = tutorClasses.body.classes[0].id;
    const roster = await tutorAgent.get('/api/teacher/classes/' + classId + '/students');
    if (roster.status !== 200 || roster.body.students?.length !== 1) {
      throw new Error('Tutor roster query failed: ' + JSON.stringify(roster.body));
    }

    const studentAgent = request.agent(app);
    const studentLogin = await studentAgent.post('/api/auth/login').set('Origin', 'http://localhost')
      .send({ email: 'siswa@lescadas.local', password: demoPassword });
    if (studentLogin.status !== 200 || studentLogin.body.user?.role !== 'student') {
      throw new Error('Seeded Student login failed: ' + JSON.stringify(studentLogin.body));
    }
    const studentClasses = await studentAgent.get('/api/student/classes');
    if (studentClasses.status !== 200 || studentClasses.body.classes?.length !== 1) {
      throw new Error('Student enrolled-class query failed: ' + JSON.stringify(studentClasses.body));
    }
    const materials = await studentAgent.get('/api/student/materials');
    if (materials.status !== 200 || !materials.body.materials?.some(item => item.title === 'Pengenalan Matematika Demo')) {
      throw new Error('Student published-material query failed: ' + JSON.stringify(materials.body));
    }
    const forbidden = await studentAgent.get('/api/admin/users');
    if (forbidden.status !== 403) {
      throw new Error('Student was not denied Admin API access: ' + forbidden.status);
    }
    process.stdout.write('Local bootstrap + synthetic Admin/Tutor/Student role workflow: PASS\n');
  } finally {
    await pool.end();
  }
}

main().catch(error => {
  process.stderr.write(String(error.stack ?? error) + '\n');
  process.exitCode = 1;
});

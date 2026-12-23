function assertLocalDevelopmentDatabase(connectionString) {
  if (!connectionString) throw new Error('DEV_DATABASE_ADMIN_URL is required.');
  const url = new URL(connectionString);
  const localHosts = new Set(['localhost', '127.0.0.1', '::1', '[::1]']);
  const database = decodeURIComponent(url.pathname.slice(1));
  if (!localHosts.has(url.hostname) || !/(?:_dev|_test)$/.test(database)) {
    throw new Error('Refusing to seed: only localhost databases ending in _dev or _test are allowed.');
  }
}

async function main() {
  const { Pool } = require('pg');
  const { hashPassword } = require('../dist/security.js');
  const connectionString = process.env.DEV_DATABASE_ADMIN_URL;
  assertLocalDevelopmentDatabase(connectionString);
  const password = process.env.DEMO_PASSWORD ?? '';
  if (password.length < 12 || password.length > 256) {
    throw new Error('Set DEMO_PASSWORD to a unique development password of 12–256 characters.');
  }
  const pool = new Pool({ connectionString, max: 1, connectionTimeoutMillis: 5000 });
  try {
    const passwordHash = await hashPassword(password);
    await pool.query('BEGIN');
    const accounts = [
      ['admin@lescadas.local', 'Demo Admin', 'admin'],
      ['tutor@lescadas.local', 'Demo Tutor', 'teacher'],
      ['siswa@lescadas.local', 'Demo Siswa', 'student'],
    ];
    const users = {};
    for (const [email, fullName, role] of accounts) {
      const inserted = await pool.query(
        'INSERT INTO app_users (email, full_name, password_hash, role) VALUES ($1, $2, $3, $4) ON CONFLICT DO NOTHING RETURNING id',
        [email, fullName, passwordHash, role],
      );
      if (inserted.rowCount) users[role] = inserted.rows[0].id;
      else {
        const existing = await pool.query('SELECT id FROM app_users WHERE lower(email)=lower($1)', [email]);
        if (!existing.rowCount) throw new Error('Could not resolve seeded account: ' + email);
        users[role] = existing.rows[0].id;
      }
    }
    const classResult = await pool.query(
      "INSERT INTO classes (name, school_level, grade, academic_year, description) VALUES ('Demo SD Kelas 5', 'SD', 5, '2026/2027', 'Synthetic local development class') ON CONFLICT (name, academic_year) DO UPDATE SET description=EXCLUDED.description RETURNING id",
    );
    const classId = classResult.rows[0].id;
    await pool.query('INSERT INTO class_teachers (class_id, teacher_id) VALUES ($1, $2) ON CONFLICT DO NOTHING', [classId, users.teacher]);
    await pool.query("INSERT INTO class_enrollments (class_id, student_id, status) VALUES ($1, $2, 'active') ON CONFLICT DO NOTHING", [classId, users.student]);
    const subjectResult = await pool.query(
      "INSERT INTO subjects (code, name, school_level) VALUES ('DEMO-MATH', 'Matematika Demo', 'SD') ON CONFLICT (code) DO UPDATE SET name=EXCLUDED.name RETURNING id",
    );
    const mappingResult = await pool.query(
      'INSERT INTO class_subjects (class_id, subject_id, lead_teacher_id) VALUES ($1, $2, $3) ON CONFLICT (class_id, subject_id) DO UPDATE SET lead_teacher_id=EXCLUDED.lead_teacher_id RETURNING id',
      [classId, subjectResult.rows[0].id, users.teacher],
    );
    await pool.query(
      "INSERT INTO learning_materials (class_subject_id, created_by, title, description, content_kind, content_data, publication_status, published_at) SELECT $1, $2, 'Pengenalan Matematika Demo', 'Synthetic material for local smoke tests', 'text', '{\"body\":\"Ini materi contoh untuk pengujian lokal.\",\"source\":\"mock-seed\"}'::jsonb, 'published', now() WHERE NOT EXISTS (SELECT 1 FROM learning_materials WHERE class_subject_id=$1 AND title='Pengenalan Matematika Demo')",
      [mappingResult.rows[0].id, users.teacher],
    );
    await pool.query('COMMIT');
    process.stdout.write('Synthetic demo data ready.\nAdmin: admin@lescadas.local\nTutor: tutor@lescadas.local\nSiswa: siswa@lescadas.local\nPassword: value supplied through DEMO_PASSWORD\n');
  } catch (error) {
    await pool.query('ROLLBACK').catch(() => undefined);
    throw error;
  } finally {
    await pool.end();
  }
}
if (require.main === module) main().catch(error => { process.stderr.write(String(error.message ?? error) + '\n'); process.exitCode = 1; });

module.exports = { assertLocalDevelopmentDatabase };

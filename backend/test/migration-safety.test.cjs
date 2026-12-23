const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const base = path.join(__dirname, '../../database/migrations');

test('initial schema migration contains core LMS tables', () => {
  const sql = fs.readFileSync(path.join(base, '001_initial_lms_schema.sql'), 'utf8');
  for (const table of ['app_users','subjects','classes','class_teachers','class_enrollments','class_subjects','learning_materials','h5p_packages','activity_attempts','student_progress','audit_events']) {
    assert.match(sql, new RegExp(`CREATE TABLE IF NOT EXISTS ${table}\\b`, 'i'));
  }
  assert.doesNotMatch(sql, /\b(DROP\s+TABLE|DROP\s+SCHEMA|TRUNCATE)\b/i);
});

test('security migration enables RLS on all user-owned LMS tables', () => {
  const sql = fs.readFileSync(path.join(base, '002_auth_sessions_rls.sql'), 'utf8');
  for (const table of ['app_users','subjects','classes','class_teachers','class_enrollments','class_subjects','learning_materials','h5p_packages','activity_attempts','student_progress','audit_events']) {
    assert.match(sql, new RegExp(`ALTER TABLE ${table} ENABLE ROW LEVEL SECURITY`, 'i'));
  }
  assert.match(sql, /CREATE TABLE IF NOT EXISTS app_sessions/i);
  assert.match(sql, /app_current_user_id/i);
  assert.match(sql, /app_current_user_role/i);
  assert.doesNotMatch(sql, /\b(DROP\s+TABLE|DROP\s+SCHEMA|TRUNCATE)\b/i);
});

test('security migration policies scope student materials and teacher results to assigned classes', () => {
  const sql = fs.readFileSync(path.join(base, '002_auth_sessions_rls.sql'), 'utf8');
  assert.match(sql, /publication_status = 'published'/i);
  assert.match(sql, /ce\.student_id = app_current_user_id\(\)/i);
  assert.match(sql, /ct\.teacher_id = app_current_user_id\(\)/i);
});

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const sql = fs.readFileSync(path.join(__dirname, '../../database/migrations/001_initial_lms_schema.sql'), 'utf8');

test('initial schema migration contains core LMS tables', () => {
  for (const table of ['app_users','subjects','classes','class_teachers','class_enrollments','class_subjects','learning_materials','h5p_packages','activity_attempts','student_progress','audit_events']) {
    assert.match(sql, new RegExp(`CREATE TABLE IF NOT EXISTS ${table}\\b`, 'i'));
  }
});

test('initial schema migration contains no destructive table operations', () => {
  assert.doesNotMatch(sql, /\\b(DROP\\s+TABLE|DROP\\s+SCHEMA|TRUNCATE)\\b/i);
});

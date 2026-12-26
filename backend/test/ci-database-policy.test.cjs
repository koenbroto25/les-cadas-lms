const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

test('CI never provisions or writes to an alternate database', () => {
  const root = path.resolve(__dirname, '../..');
  const workflow = fs.readFileSync(path.join(root, '.github/workflows/ci.yml'), 'utf8');
  assert.doesNotMatch(workflow, /^\s{4}services:/m, 'CI must not provision database services');
  assert.doesNotMatch(workflow, /postgres:\d|postgresql:\/\//i, 'CI must not start a PostgreSQL service or connect to a database');
  assert.doesNotMatch(workflow, /DATABASE_URL|PGPASSWORD|test-postgres-migrations|CREATE DATABASE|CREATE ROLE/i,
    'CI must not configure database credentials, create roles/databases, or execute migrations');
});

test('CI remains focused on source, fixture, mocked-browser, typecheck and build verification', () => {
  const root = path.resolve(__dirname, '../..');
  const workflow = fs.readFileSync(path.join(root, '.github/workflows/ci.yml'), 'utf8');
  for (const step of [
    'Validate H5P fixture packages and archive safety',
    'Typecheck all workspaces',
    'Backend typecheck and pure contract tests (no database)',
    'Frontend unit tests (no database)',
    'H5P browser playback and xAPI forwarding with mocked API',
    'Production build',
  ]) assert.ok(workflow.includes(step), 'missing CI verification step: ' + step);
});

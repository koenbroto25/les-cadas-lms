const test = require('node:test');
const assert = require('node:assert/strict');
const { assertLocalDevelopmentDatabase } = require('../scripts/seed-demo.cjs');
const { assertLocalDevelopmentDatabase: assertBootstrapTarget } = require('../scripts/bootstrap-local-db.cjs');

test('local demo seeding accepts only localhost development/test databases', () => {
  assert.doesNotThrow(() => assertLocalDevelopmentDatabase('postgres://postgres:local-only@localhost:5432/les_cadas_lms_dev'));
  assert.doesNotThrow(() => assertLocalDevelopmentDatabase('postgres://postgres:local-only@127.0.0.1:5432/les_cadas_lms_test'));
  assert.throws(() => assertLocalDevelopmentDatabase('postgres://user:secret@ep-example.neon.tech/les_cadas_lms_dev'), /Refusing to seed/);
  assert.throws(() => assertLocalDevelopmentDatabase('postgres://postgres:local-only@localhost:5432/les_cadas_lms'), /Refusing to seed/);
});

test('local schema bootstrap refuses remote hosts and non-development database names', () => {
  assert.doesNotThrow(() => assertBootstrapTarget('postgres://postgres:local-only@[::1]:5432/les_cadas_lms_dev'));
  assert.throws(() => assertBootstrapTarget('postgres://user:secret@ep-example.neon.tech/les_cadas_lms_test'), /Refusing to bootstrap/);
  assert.throws(() => assertBootstrapTarget('postgres://postgres:local-only@localhost:5432/les_cadas_lms'), /Refusing to bootstrap/);
});

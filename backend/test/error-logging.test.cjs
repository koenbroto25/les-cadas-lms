const test = require('node:test');
const assert = require('node:assert/strict');
const { safeErrorLog } = require('../dist/error-logging.js');

test('safe API log omits database messages, paths, and secrets', () => {
  const error = new Error('password=secret DATABASE_URL=postgres://user:pass@host/db /srv/private/file.sql');
  assert.equal(safeErrorLog(error), 'API request failed (Error)');
  assert.doesNotMatch(safeErrorLog(error), /secret|postgres|private|password/i);
});

test('safe API log bounds and sanitizes custom error names', () => {
  const error = new Error('sensitive detail');
  error.name = 'Bad Error\nDATABASE_URL=secret';
  assert.equal(safeErrorLog(error), 'API request failed (Error)');
  assert.equal(safeErrorLog({ message: 'sensitive detail' }), 'API request failed (UnknownError)');
});

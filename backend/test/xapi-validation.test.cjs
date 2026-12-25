const test = require('node:test');
const assert = require('node:assert/strict');
const { normalizeAnsweredStatement, classifyExistingEvent } = require('../dist/xapi.js');

const base = {
  id: 'd5e8e37e-7ef1-4c32-94e4-3ed6a3f86b40',
  actor: { objectType: 'Agent', account: { name: 'forged-browser-identity' } },
  verb: { id: 'http://adlnet.gov/expapi/verbs/answered' },
  object: { id: 'urn:les-cadas:h5p:fixture-1' },
  result: { score: { raw: 1, max: 1 }, success: true, completion: true },
};

test('accepts bounded answered statements and strips browser actor identity', () => {
  const normalized = normalizeAnsweredStatement(base);
  assert.ok(normalized);
  assert.equal(normalized.scoreRaw, 1);
  assert.equal(normalized.completion, true);
  assert.equal('actor' in normalized.payload, false);
  assert.equal(JSON.stringify(normalized.payload).includes('forged-browser-identity'), false);
});

test('rejects malformed IDs, unsupported verbs, and non-H5P objects', () => {
  assert.equal(normalizeAnsweredStatement({ ...base, id: 'not-a-uuid' }), null);
  assert.equal(normalizeAnsweredStatement({ ...base, verb: { id: 'https://example.com/verbs/viewed' } }), null);
  assert.equal(normalizeAnsweredStatement({ ...base, object: { id: 'https://example.com/activity' } }), null);
});

test('rejects invalid, negative, unbounded, or inconsistent scores', () => {
  for (const score of [
    { raw: -1, max: 1 }, { raw: 2, max: 1 }, { raw: 1, max: 0 },
    { raw: 1, max: 1001 }, { raw: '1', max: 1 }, { raw: 1, max: Infinity },
  ]) {
    assert.equal(normalizeAnsweredStatement({ ...base, result: { ...base.result, score } }), null);
  }
});

test('requires completion boolean and boolean success when supplied', () => {
  assert.equal(normalizeAnsweredStatement({ ...base, result: { ...base.result, completion: 'yes' } }), null);
  assert.equal(normalizeAnsweredStatement({ ...base, result: { ...base.result, success: 'yes' } }), null);
});

test('classifies event replay only when actor, material, and normalized payload all match', () => {
  const existing = { student_id: 'student-a', material_id: 'material-a', same_payload: true };
  assert.equal(classifyExistingEvent(existing, 'student-a', 'material-a'), 'duplicate');
  assert.equal(classifyExistingEvent(existing, 'student-b', 'material-a'), 'event_id_conflict');
  assert.equal(classifyExistingEvent(existing, 'student-a', 'material-b'), 'event_id_conflict');
  assert.equal(classifyExistingEvent({ ...existing, same_payload: false }, 'student-a', 'material-a'), 'event_id_conflict');
  assert.equal(classifyExistingEvent(null, 'student-a', 'material-a'), 'not_available');
});

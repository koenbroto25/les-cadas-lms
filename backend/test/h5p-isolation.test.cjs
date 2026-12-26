const test = require('node:test');
const assert = require('node:assert/strict');
const { isH5PContentIsolationReady } = require('../dist/h5p-isolation.js');

test('untrusted H5P content remains disabled until cross-origin isolation is implemented and verified', () => {
  assert.equal(isH5PContentIsolationReady(), false);
});

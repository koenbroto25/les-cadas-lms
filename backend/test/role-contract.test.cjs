const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '../..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');

test('target role contract preserves least privilege and legacy mapping without runtime elevation', () => {
  const contract = read('docs/ROLE_CONTRACT.md');
  const auth = read('backend/src/auth.ts');
  const admin = read('backend/src/admin.ts');
  assert.match(contract, /\| `admin` \| Admin LES \| Map existing Admin accounts to Admin LES; never silently elevate to Owner \|/);
  assert.match(contract, /Parent access requires a verified, active guardian-student link/);
  assert.match(contract, /No automatic Owner promotion/);
  assert.match(auth, /role: 'admin' \| 'teacher' \| 'student'/);
  assert.match(admin, /role !== 'teacher' && role !== 'student'/);
  assert.doesNotMatch(admin, /role === 'owner'|role === 'parent'/);
});

test('Parent/Owner routes are not exposed until their authorization model is implemented', () => {
  const app = read('backend/src/app.ts');
  const sources = ['backend/src/admin.ts','backend/src/catalog.ts','backend/src/teacher.ts','backend/src/learning.ts','backend/src/xapi.ts']
    .map(file => read(file)).join('\n');
  assert.doesNotMatch(app + sources, /\/api\/(?:owner|parent)(?:\/|['"])/);
});

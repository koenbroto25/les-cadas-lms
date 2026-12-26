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
  assert.match(auth, /role: 'owner' \| 'admin' \| 'teacher' \| 'student' \| 'guardian'/);
  assert.match(admin, /role !== 'teacher' && role !== 'student'/);
  assert.doesNotMatch(admin, /role === 'owner'|role === 'parent'/);
  assert.match(admin, /AND role <> 'owner'/);
  assert.match(admin, /WHERE id = \$1 AND role <> 'owner' RETURNING/);

});

test('Owner governance route is mounted separately and has a dedicated role guard', () => {
  const app = read('backend/src/app.ts');
  const owner = read('backend/src/owner.ts');
  const sources = ['backend/src/admin.ts','backend/src/catalog.ts','backend/src/teacher.ts','backend/src/learning.ts','backend/src/xapi.ts']
    .map(file => read(file)).join('\n');
  assert.match(app, /app\.use\('\/api\/owner', ownerRouter\)/);
  assert.match(owner, /ownerRouter\.use\(requireAuth, requireOwner\)/);
  assert.match(owner, /authorizeRole\(request\.authUser\?\.role, \['owner'\], 'owner_required'\)/);
  assert.doesNotMatch(sources, /\/api\/(?:owner|parent)(?:\/|['"])/);
});

test('Admin can author and manage H5P materials while Tutor remains class-scoped', () => {
  const learning = read('backend/src/learning.ts');
  const workspace = read('frontend/src/LearningWorkspace.tsx');
  const app = read('frontend/src/App.tsx');
  const routes = read('frontend/src/routing/role-routes.ts');
  assert.match(learning, /router\.post\('\/teacher\/materials', requireRole\('teacher', 'admin'\)/);
  assert.match(learning, /\(\$3 = 'admin' OR ct\.teacher_id = \$2\)/);
  assert.match(learning, /\(\$9 = 'admin' OR ct\.teacher_id = \$2\)/);
  assert.match(workspace, /type Role = 'admin' \| 'teacher' \| 'student'/);
  assert.match(routes, /admin: \['Ringkasan', 'Pengguna', 'Kelas', 'Mata pelajaran', 'Materi', 'Keuangan', 'Keamanan akun'\]/);
  assert.match(app, /user\.role === 'admin' && active === 'Materi'/);
});

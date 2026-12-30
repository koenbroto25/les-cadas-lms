const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '../..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');

test('B1 Owner and Admin remain distinct server-enforced roles', () => {
  const owner = read('backend/src/owner.ts');
  const admin = read('backend/src/admin.ts');
  assert.match(owner, /ownerRouter\.use\(requireAuth, requireOwner\)/);
  assert.match(owner, /authorizeRole\(request\.authUser\?\.role, \['owner'\]/);
  assert.match(owner, /app_owner_governance_overview/);
  assert.match(owner, /app_owner_audit_page/);
  assert.match(admin, /router\.use\(requireAuth, requireAdmin\)/);
  assert.match(admin, /authorizeRole\(request\.authUser\?\.role, \['admin'\]/);
  assert.match(admin, /role <> 'owner'/);
});

test('B2 Tutor assignment and Student enrollment/publication scopes are enforced in SQL', () => {
  const learning = read('backend/src/learning.ts');
  const teacher = read('backend/src/teacher.ts');
  assert.match(learning, /ct\.teacher_id = \$1/);
  assert.match(teacher, /ct\.teacher_id = \$2/);
  assert.match(learning, /lm\.publication_status = 'published'/);
  assert.match(learning, /ce\.student_id = \$1 AND ce\.status = 'active'/);
  assert.match(learning, /published_enrolled_material_not_found/);
  assert.match(learning, /isH5PContentIsolationReady/);
});

test('B2 Student material reads, progress opening and H5P assets fail closed outside active published enrollment', () => {
  const learning = read('backend/src/learning.ts');
  const studentMaterials = learning.match(/router\.get\('\/student\/materials',[\s\S]*?\n\}\);/);
  const studentOpen = learning.match(/router\.post\('\/student\/materials\/:materialId\/open',[\s\S]*?\n\}\);/);
  const studentH5p = learning.match(/router\.get\('\/student\/materials\/:materialId\/h5p-content\/\*',[\s\S]*?\n\}\);/);
  assert.ok(studentMaterials, 'student material route must exist');
  assert.ok(studentOpen, 'student open route must exist');
  assert.ok(studentH5p, 'student H5P asset route must exist');
  assert.match(studentMaterials[0], /ce\.student_id = \$1 AND ce\.status = 'active'/);
  assert.match(studentMaterials[0], /c\.is_active = true/);
  assert.match(studentMaterials[0], /lm\.publication_status = 'published'/);
  assert.match(studentOpen[0], /lm\.publication_status = 'published'/);
  assert.match(studentOpen[0], /c\.is_active = true/);
  assert.match(studentOpen[0], /ce\.student_id = \$1 AND ce\.status = 'active'/);
  assert.match(studentOpen[0], /published_enrolled_material_not_found/);
  assert.match(studentH5p[0], /lm\.publication_status='published'/);
  assert.match(studentH5p[0], /ce\.student_id=\$2 AND ce\.status='active'/);
  assert.match(studentH5p[0], /isH5PContentIsolationReady\(\)/);
});

test('B2 Tutor material mutation and preview remain limited to assigned classes and drafts', () => {
  const learning = read('backend/src/learning.ts');
  const update = learning.match(/router\.patch\('\/teacher\/materials\/:materialId',[\s\S]*?\n\}\);/);
  const preview = learning.match(/router\.get\('\/teacher\/materials\/:materialId\/h5p-preview\/\*',[\s\S]*?\n\}\);/);
  assert.ok(update, 'teacher material update route must exist');
  assert.ok(preview, 'teacher H5P preview route must exist');
  assert.match(update[0], /ct\.teacher_id = \$2/);
  assert.match(update[0], /publish_requires_validation_gate|h5p_isolated_origin_required/);
  assert.match(preview[0], /ct\.teacher_id=\$2/);
  assert.match(preview[0], /lm\.publication_status=\\'draft\\'/);
  assert.match(preview[0], /isH5PContentIsolationReady\(\)/);
});

test('B3 Guardian reads require the authenticated active relationship and revoke is present', () => {
  const guardian = read('backend/src/guardian.ts');
  assert.match(guardian, /router\.use\(requireAuth, guardianOnly\)/);
  assert.match(guardian, /psl\.guardian_id = \$1 AND psl\.status = 'active'/);
  assert.match(guardian, /psl\.guardian_id = \$1 AND psl\.student_id = \$2 AND psl\.status = 'active'/);
  assert.match(guardian, /hashSessionToken/);
  assert.match(guardian, /router\.delete\('\/children\/:studentId'/);
});

test('B4 OpenAPI inventory is complete by route count and operationId uniqueness', () => {
  const spec = JSON.parse(read('docs/openapi.json'));
  const operations = Object.entries(spec.paths).flatMap(([route, methods]) =>
    Object.entries(methods).map(([method, operation]) => ({ route, method, operation })));
  assert.equal(spec.openapi, '3.1.0');
  assert.equal(operations.length, 65);
  const ids = operations.map(item => item.operation.operationId);
  assert.equal(new Set(ids).size, 65);
  for (const item of operations) {
    assert.ok(Array.isArray(item.operation['x-required-roles']), item.route + ' roles');
    assert.ok(item.operation.responses?.['200'] || item.operation.responses?.['201'] || item.operation.responses?.['202'] || item.operation.responses?.['204'],
      item.route + ' success response');
  }
});

test('B5 Finance handlers use permission/contract/service boundaries and repository transitions', () => {
  const finance = read('backend/src/finance.ts');
  const contract = read('backend/src/finance-contract.ts');
  const service = read('backend/src/finance-service.ts');
  const repository = read('backend/src/finance-repository.ts');
  assert.match(finance, /validateFinancePaymentDraft/);
  assert.match(finance, /financeService\./);
  assert.match(contract, /finance\.payment.verify/);
  assert.match(contract, /validateFinanceDecision/);
  assert.match(service, /this\.repository\.recordPayment/);
  for (const transition of ['finance_record_payment','finance_issue_invoice','finance_submit_package_proposal',
    'finance_submit_expense','finance_dispatch_notification_outbox','finance_verify_payment',
    'finance_reject_payment','finance_decide_expense','finance_decide_settings_proposal']) {
    assert.ok(repository.includes(transition), 'missing repository transition: ' + transition);
  }
});

test('B6 backup script protects credentials and produces integrity evidence without restoring Production', () => {
  const script = read('scripts/backup-neon.ps1');
  const runbook = read('docs/PRODUCTION_BACKUP_RECOVERY_RUNBOOK.md');
  assert.match(script, /DATABASE_URL must be supplied through the process environment/);
  assert.match(script, /PGPASSWORD/);
  assert.match(script, /--format=custom/);
  assert.match(script, /Get-FileHash .*SHA256/);
  assert.match(script, /pgRestore\.Source --list/);
  assert.match(script, /full restore drill not performed/);
  assert.match(runbook, /Do not run pg_restore against Production as a test/);
});

test('B7 automated accessibility suite includes all five workspaces and WCAG 2.1 A/AA', () => {
  const suite = read('frontend/tests/role-workspaces.spec.ts');
  for (const role of ['owner','admin','teacher','student','guardian']) {
    assert.ok(suite.includes("'" + role + "'"), 'missing role coverage: ' + role);
  }
  assert.match(suite, /wcag21a/);
  assert.match(suite, /wcag21aa/);
  assert.match(suite, /375/);
  assert.match(suite, /mobile workspace keeps account identity and logout reachable/);
});

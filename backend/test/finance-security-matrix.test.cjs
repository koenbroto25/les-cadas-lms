const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '../..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');

const expectedFinanceRoles = {
  'GET /billing/invoices': ['student', 'guardian'],
  'GET /admin/invoices': ['admin'],
  'POST /admin/payments': ['admin'],
  'GET /admin/students': ['admin'],
  'GET /admin/packages': ['admin'],
  'POST /admin/invoices': ['admin'],
  'POST /admin/package-proposals': ['admin'],
  'POST /admin/expenses': ['admin'],
  'GET /owner/reconciliation': ['owner'],
  'POST /owner/notifications/dispatch': ['owner'],
  'GET /owner/overview': ['owner'],
  'GET /owner/approvals': ['owner'],
  'POST /owner/payments/:id/verify': ['owner'],
  'POST /owner/payments/:id/reject': ['owner'],
  'POST /owner/expenses/:id/decision': ['owner'],
  'POST /owner/settings/:id/decision': ['owner'],
  'GET /notifications': ['owner', 'admin', 'teacher', 'student', 'guardian'],
  'POST /notifications/:id/read': ['owner', 'admin', 'teacher', 'student', 'guardian'],
};

test('Finance route inventory has an explicit least-privilege role matrix', () => {
  const source = read('backend/src/finance.ts');
  assert.match(source, /financeRouter\.use\(requireAuth\)/);

  const actual = {};
  const declarations = [...source.matchAll(/financeRouter\.(get|post|put|patch|delete)\('([^']+)',\s*requireRoles\(\[([^\]]+)\],/g)];
  for (const declaration of declarations) {
    const [, method, route, roleSource] = declaration;
    const roles = [...roleSource.matchAll(/'([^']+)'/g)].map(match => match[1]);
    actual[`${method.toUpperCase()} ${route}`] = roles;
  }

  assert.deepEqual(actual, expectedFinanceRoles);
  assert.equal(declarations.length, 18, 'update the Finance security matrix when routes change');
});

test('Every Finance route executes database work in the authenticated actor transaction context', () => {
  const source = read('backend/src/finance.ts');
  const declarations = [...source.matchAll(/financeRouter\.(?:get|post|put|patch|delete)\(/g)];
  assert.equal(declarations.length, 18);

  for (let index = 0; index < declarations.length; index += 1) {
    const start = declarations[index].index;
    const end = declarations[index + 1]?.index ?? source.length;
    const route = source.slice(start, end);
    const routeName = route.split('\n', 1)[0];
    assert.match(route, /withUserContext\(request\.authUser!/,
      routeName + ' must use the authenticated actor transaction context');
  }

  assert.match(source, /WHERE recipient_user_id = \$1[\s\S]*?\[request\.authUser!\.id\]/,
    'notification reads must be constrained to the authenticated recipient');
  assert.match(source, /WHERE id = \$1 AND recipient_user_id = \$2[\s\S]*?\[notificationId, request\.authUser!\.id\]/,
    'notification read updates must be constrained to the authenticated recipient');
});

test('Every Finance SQL transition invoked by the API exists as a locked-down SECURITY DEFINER function', () => {
  const api = read('backend/src/finance.ts');
  const repository = read('backend/src/finance-repository.ts');
  const migrations = [
    read('database/migrations/013_finance_transaction_functions.sql'),
    read('database/migrations/014_finance_payment_rejection.sql'),
  ].join('\n').toLowerCase();
  const invoked = [...repository.matchAll(/public\.(finance_[a-z_]+)\s*\(/gi)]
    .map(match => match[1].toLowerCase());
  const functions = [...new Set(invoked)];

  assert.deepEqual(functions.sort(), [
    'finance_decide_expense',
    'finance_decide_settings_proposal',
    'finance_dispatch_notification_outbox',
    'finance_issue_invoice',
    'finance_record_payment',
    'finance_reject_payment',
    'finance_submit_expense',
    'finance_submit_package_proposal',
    'finance_verify_payment',
  ].sort());

  for (const name of functions) {
    const declaration = new RegExp(
      'create or replace function public\\.' + name + '\\([\\s\\S]*?\\$function\\$;',
    );
    const match = migrations.match(declaration);
    assert.ok(match, name + ' must be declared in the ordered Finance migrations');
    const body = match[0];
    assert.match(body, /security definer/, name + ' must use SECURITY DEFINER');
    assert.match(body, /set search_path\s*=\s*pg_catalog\s*,\s*public/, name + ' must pin search_path');
    assert.match(migrations, new RegExp('revoke all on function public\\.' + name + '\\([^;]*?\\) from public'));
    assert.match(migrations, new RegExp('grant execute on function public\\.' + name + '\\([^;]*?\\) to les_cadas_runtime'));
  }
});

test('Finance schema keeps ledger writes behind transition functions and recipient-scoped RLS', () => {
  const schema = read('database/migrations/012_finance_core.sql').toLowerCase();
  const rejection = read('database/migrations/014_finance_payment_rejection.sql').toLowerCase();

  const rlsBlock = schema.match(/foreach table_name in array array\[([\s\S]*?)\] loop/);
  assert.ok(rlsBlock, 'Finance tables must be processed by the common RLS block');
  for (const table of [
    'finance_packages',
    'finance_settings_proposals',
    'student_subscriptions',
    'payment_invoices',
    'payment_transactions',
    'payment_evidence',
    'finance_notification_preferences',
    'finance_expenses',
    'finance_approvals',
    'finance_cashbook_entries',
    'finance_audit_events',
    'finance_notification_outbox',
    'finance_notifications',
  ]) {
    assert.ok(rlsBlock[1].includes("'" + table + "'"), table + ' must be included in the RLS block');
  }
  assert.match(schema, /alter table public\.%i enable row level security/);
  assert.match(schema, /alter table public\.%i force row level security/);
  assert.match(schema, /revoke all on table public\.%i from les_cadas_runtime/);

  assert.doesNotMatch(schema, /grant update\s+on public\.payment_transactions/);
  assert.doesNotMatch(schema, /grant delete\s+on public\.(payment_transactions|finance_cashbook_entries)/);
  assert.match(schema, /finance_notifications_recipient_read[\s\S]*?recipient_user_id = public\.app_current_user_id\(\)/);
  assert.match(schema, /finance_notifications_recipient_update[\s\S]*?recipient_user_id = public\.app_current_user_id\(\)/);
  assert.match(rejection, /finance_reject_payment[\s\S]*?for update[\s\S]*?finance\.payment\.rejected/);
});

test('Admin package proposal API accepts only initial version one', () => {
  const source = read('backend/src/finance.ts');
  assert.match(source, /Number\.isSafeInteger\(payload\.amountIdr\)[\s\S]*?payload\.version !== 1/);
});

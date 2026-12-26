const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { resolve } = require('node:path');

const readMigration = name => readFileSync(
  resolve(__dirname, '../../database/migrations/' + name),
  'utf8',
).toLowerCase();
const guardian = readMigration('010_guardian_student_links.sql');
const owner = readMigration('011_owner_role_rls.sql');
const finance = readMigration('012_finance_core.sql');
const functions = readMigration('013_finance_transaction_functions.sql');
const rejection = readMigration('014_finance_payment_rejection.sql');

test('Finance migration chain declares ordered dependencies and role prerequisites', () => {
  assert.match(guardian, /values \('010_guardian_student_links'/);
  assert.match(owner, /values \('011_owner_role_rls'/);
  assert.match(finance, /depends on prepared migrations 010/);
  assert.match(finance, /values \('012_finance_core'/);
  assert.match(functions, /depends on 012_finance_core/);
  assert.match(functions, /values \('013_finance_transaction_functions'/);
  assert.match(rejection, /depends on 012_finance_core and 013_finance_transaction_functions/);
  assert.match(rejection, /values \('014_finance_payment_rejection'/);
});

test('Finance tables enforce RLS and runtime direct privileges remain least-privilege', () => {
  assert.match(finance, /alter table public\.%i enable row level security/);
  assert.match(finance, /alter table public\.%i force row level security/);
  assert.match(finance, /revoke all on table public\.%i from les_cadas_runtime/);
  assert.match(finance, /grant select on public\.finance_packages/);
  assert.doesNotMatch(finance, /grant update\s+on public\.payment_transactions/);
  assert.doesNotMatch(finance, /grant delete\s+on public\.(payment_transactions|finance_cashbook_entries)/);
});

test('Owner transition functions are security-definer with PUBLIC revoked and runtime execute granted', () => {
  for (const name of [
    'finance_verify_payment',
    'finance_decide_expense',
    'finance_decide_settings_proposal',
    'finance_record_payment',
    'finance_issue_invoice',
    'finance_submit_package_proposal',
    'finance_submit_expense',
    'finance_dispatch_notification_outbox',
  ]) {
    assert.match(functions, new RegExp('create or replace function public\\.' + name + '\\('));
    assert.match(functions, new RegExp(name + '[\\s\\S]*?security definer'));
    assert.match(functions, new RegExp('revoke all on function public\\.' + name));
    assert.match(functions, new RegExp('grant execute on function public\\.' + name + '[\\s\\S]*?to les_cadas_runtime'));
  }
  assert.match(rejection, /security definer/);
  assert.match(rejection, /revoke all on function public\.finance_reject_payment\(uuid, text\) from public/);
  assert.match(rejection, /grant execute on function public\.finance_reject_payment\(uuid, text\) to les_cadas_runtime/);
});

test('Guardian and Owner RLS boundaries are distinct and token columns are not granted to runtime', () => {
  assert.match(guardian, /parent_student_links_guardian_read/);
  assert.match(guardian, /parent_student_links_owner_read/);
  assert.match(guardian, /revoke all on table public\.parent_student_links from les_cadas_runtime/);
  assert.match(guardian, /grant select \(id, guardian_id, student_id, status, accepted_at, revoked_at, created_at, updated_at\)/);
  assert.doesNotMatch(guardian, /grant select \([^)]*invitation_token_hash/);
  assert.match(owner, /app_users_owner_visibility_guard/);
  assert.match(owner, /app_users_owner_insert_guard/);
  assert.match(owner, /app_auth_bootstrap_first_owner/);
});

test('Rejection metadata is all-or-none, constrained to rejected status, and legacy-safe', () => {
  assert.match(rejection, /payment_transactions_rejection_metadata_consistency_check/);
  assert.match(rejection, /rejected_by is null and rejection_reason is null and rejected_at is null/);
  assert.match(rejection, /status = 'rejected'[\s\S]*?rejected_by is not null[\s\S]*?rejection_reason is not null[\s\S]*?rejected_at is not null/);
  assert.match(rejection, /length\(trim\(rejection_reason\)\) between 3 and 500/);
  assert.match(rejection, /rejected_by <> recorded_by/);
  assert.match(rejection, /not valid/);
});

test('Owner rejection locks pending receipt and writes audit/outbox without touching cashbook', () => {
  const start = rejection.indexOf('create or replace function public.finance_reject_payment(');
  const end = rejection.indexOf('$function$;', start);
  assert.ok(start >= 0 && end > start);
  const fn = rejection.slice(start, end);
  assert.match(fn, /app_current_user_role\(\) is distinct from 'owner'/);
  assert.match(fn, /where id = p_transaction_id[\s\S]*?for update/);
  assert.match(fn, /v_payment\.status <> 'pending_verification'/);
  assert.match(fn, /v_payment\.recorded_by = v_actor/);
  assert.match(fn, /v_payment\.transaction_kind <> 'receipt'/);
  assert.match(fn, /set status = 'rejected'[\s\S]*?rejected_by = v_actor[\s\S]*?rejection_reason = trim\(p_reason\)[\s\S]*?rejected_at = pg_catalog\.now\(\)/);
  assert.match(fn, /finance\.payment\.rejected/);
  assert.match(fn, /parent_student_links/);
  assert.doesNotMatch(fn, /finance_cashbook_entries/);
});

test('Package proposals remain create-only through API, SQL submission and Owner approval', () => {
  assert.match(functions, /p_proposal_kind is null or p_proposal_kind <> 'package_create'/);
  assert.match(functions, /coalesce\(p_payload ->> 'version', ''\) <> '1'/);

  const start = functions.indexOf('create or replace function public.finance_decide_settings_proposal(');
  const end = functions.indexOf('$function$;', start);
  assert.ok(start >= 0 && end > start);
  const decision = functions.slice(start, end);
  assert.match(decision, /p_decision = 'approved' and v_proposal\.proposal_kind <> 'package_create'/);
  assert.match(decision, /coalesce\(v_proposal\.payload ->> 'version', ''\) <> '1'/);
  assert.match(decision, /where code = v_code/);
  assert.doesNotMatch(decision, /package_update/);
  assert.doesNotMatch(decision, /update public\.finance_packages set is_active = false/);
});

test('Runtime cannot bypass Finance transition functions with direct workflow inserts', () => {
  assert.doesNotMatch(finance, /grant insert on public\.(finance_settings_proposals|payment_invoices|payment_transactions|finance_expenses|finance_approvals)/);
  assert.match(finance, /grant insert on public\.payment_evidence, public\.finance_notification_preferences/);
});

const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { resolve } = require('node:path');

const migration = readFileSync(
  resolve(__dirname, '../../database/migrations/013_finance_transaction_functions.sql'),
  'utf8',
);
const normalized = migration.toLowerCase();
const financeCore = readFileSync(
  resolve(__dirname, '../../database/migrations/012_finance_core.sql'),
  'utf8',
).toLowerCase();
const rejectionMigration = readFileSync(
  resolve(__dirname, '../../database/migrations/014_finance_payment_rejection.sql'),
  'utf8',
).toLowerCase();

test('finance transition migration is explicitly source-only and additive', () => {
  assert.match(normalized, /source-only implementation draft/);
  assert.match(normalized, /depends on 012_finance_core/);
  assert.doesNotMatch(normalized, /\bdrop\s+(table|schema|database|column|constraint)\b/);
  assert.doesNotMatch(normalized, /\btruncate\s+/);
  assert.doesNotMatch(normalized, /\bdelete\s+from\b/);
});

test('privileged finance transitions are security-definer and Owner-only', () => {
  for (const fn of [
    'finance_verify_payment',
    'finance_decide_expense',
    'finance_decide_settings_proposal',
  ]) {
    assert.match(normalized, new RegExp('create or replace function public\\.' + fn + '\\('));
    assert.match(normalized, new RegExp(fn + '[\\s\\S]*?security definer'));
    assert.match(normalized, new RegExp(fn + '[\\s\\S]*?app_current_user_role\\(\\) is distinct from \'owner\''));
    assert.match(normalized, new RegExp('revoke all on function public\\.' + fn));
    assert.match(normalized, new RegExp('grant execute on function public\\.' + fn + '[\\s\\S]*?to les_cadas_runtime'));
  }
});

test('payment verification locks the row and posts cashbook, audit and private outbox atomically', () => {
  assert.match(normalized, /where id = p_transaction_id\s+for update/);
  assert.match(normalized, /recorded_by = v_actor/);
  assert.match(normalized, /insert into public\.finance_cashbook_entries/);
  assert.match(normalized, /insert into public\.finance_audit_events/);
  assert.match(normalized, /insert into public\.finance_notification_outbox/);
  assert.match(normalized, /on conflict \(event_key, recipient_user_id\) do nothing/);
});

test('expense and package decisions reject self-approval and lock pending rows', () => {
  assert.match(normalized, /where id = p_expense_id\s+for update/);
  assert.match(normalized, /v_expense\.requested_by = v_actor/);
  assert.match(normalized, /where id = p_proposal_id\s+for update/);
  assert.match(normalized, /v_proposal\.requested_by = v_actor/);
  assert.match(normalized, /package code already exists or initial version is invalid/);
  assert.match(normalized, /v_proposal\.proposal_kind <> 'package_create'/);
  assert.match(normalized, /coalesce\(v_proposal\.payload ->> 'version', ''\) <> '1'/);
  assert.doesNotMatch(normalized, /package_update/);
  assert.doesNotMatch(normalized, /update public\.finance_packages set is_active = false/);
  assert.match(normalized, /billing policy activation is not implemented/);
});


test('Admin payment recording is atomic, idempotent, balance-bounded and auditable', () => {
  assert.match(normalized, /create or replace function public\.finance_record_payment\(/);
  assert.match(normalized, /finance_record_payment[\s\S]*?security definer/);
  assert.match(normalized, /finance_record_payment[\s\S]*?app_current_user_role\(\) is distinct from 'admin'/);
  assert.match(normalized, /where recorded_by = v_actor and idempotency_key = p_idempotency_key/);
  assert.match(normalized, /for update/);
  assert.match(normalized, /payment exceeds remaining invoice balance/);
  assert.match(normalized, /finance\.payment\.recorded/);
  assert.match(normalized, /payment_pending:/);
  assert.match(normalized, /revoke all on function public\.finance_record_payment/);
  assert.match(normalized, /grant execute on function public\.finance_record_payment[\s\S]*?to les_cadas_runtime/);
});


test('invoice issuance uses active server-side package pricing and advisory idempotency lock', () => {
  assert.ok(normalized.includes('create or replace function public.finance_issue_invoice('));
  assert.ok(normalized.includes('language plpgsql security definer'));
  assert.ok(normalized.includes("app_current_user_role() is distinct from 'admin'"));
  assert.ok(normalized.includes('where id=p_package_id and is_active=true for share'));
  assert.ok(normalized.includes('pg_advisory_xact_lock(hashtextextended'));
  assert.ok(normalized.includes('finance.invoice.issued'));
  assert.ok(normalized.includes('grant execute on function public.finance_issue_invoice'));
});

test('package and expense proposals are atomic, idempotent and audited', () => {
  for (const fn of ['finance_submit_package_proposal','finance_submit_expense']) {
    assert.ok(normalized.includes('create or replace function public.' + fn + '('));
    assert.ok(normalized.includes('grant execute on function public.' + fn));
  }
  assert.ok(normalized.includes('finance.package.proposed'));
  assert.match(normalized, /p_proposal_kind <> 'package_create'/);
  assert.ok(normalized.includes('finance.expense.proposed'));
  assert.ok(normalized.includes('pg_advisory_xact_lock(hashtextextended'));
});

test('outbox dispatcher locks queued events and materializes recipient-scoped in-app notifications', () => {
  assert.ok(normalized.includes('create or replace function public.finance_dispatch_notification_outbox'));
  assert.ok(normalized.includes('for update skip locked'));
  assert.ok(normalized.includes('insert into public.finance_notifications'));
  assert.ok(normalized.includes('in_app_enabled=false'));
  assert.ok(normalized.includes('grant execute on function public.finance_dispatch_notification_outbox'));
});



test('payment balance reservation releases rejected and voided receipts only', () => {
  const tableStart = financeCore.indexOf('create table if not exists public.payment_transactions');
  const tableEnd = financeCore.indexOf(String.fromCharCode(10) + ');', tableStart);
  assert.ok(tableStart >= 0 && tableEnd > tableStart, 'payment transaction table definition must be present');
  const paymentTable = financeCore.slice(tableStart, tableEnd);
  assert.ok(paymentTable.includes("status in ('pending_verification', 'verified', 'rejected', 'voided')"));

  const fnStart = normalized.indexOf('create or replace function public.finance_record_payment(');
  const fnEnd = normalized.indexOf('$function$;', fnStart);
  assert.ok(fnStart >= 0 && fnEnd > fnStart, 'payment recording function must be present');
  const recordFunction = normalized.slice(fnStart, fnEnd);
  assert.ok(recordFunction.includes("transaction_kind = 'receipt'"));
  assert.ok(recordFunction.includes("status not in ('rejected', 'voided')"));
  assert.ok(recordFunction.includes('where invoice_id = p_invoice_id'));
});

test('Owner payment verification is terminal-state safe and does not repost verified receipts', () => {
  const fnStart = normalized.indexOf('create or replace function public.finance_verify_payment(');
  const fnEnd = normalized.indexOf('$function$;', fnStart);
  assert.ok(fnStart >= 0 && fnEnd > fnStart, 'payment verification function must be present');
  const verifyFunction = normalized.slice(fnStart, fnEnd);
  assert.ok(verifyFunction.includes('where id = p_transaction_id'));
  assert.ok(verifyFunction.includes('for update'));
  assert.ok(verifyFunction.includes("if v_payment.status = 'verified' then"));
  assert.ok(verifyFunction.includes("return query select false, 'verified'"));
  assert.ok(verifyFunction.includes("if v_payment.status <> 'pending_verification'"));
  assert.ok(verifyFunction.includes("raise exception 'payment cannot be verified'"));
  assert.ok(verifyFunction.includes('insert into public.finance_cashbook_entries'));
  assert.ok(verifyFunction.includes('on conflict (source_kind, source_id, entry_kind) do nothing'));
});


test('Owner payment rejection is atomic, reasoned, self-reject protected and auditable', () => {
  const fnStart = rejectionMigration.indexOf('create or replace function public.finance_reject_payment(');
  const fnEnd = rejectionMigration.indexOf('$function$;', fnStart);
  assert.ok(fnStart >= 0 && fnEnd > fnStart, 'payment rejection function must exist');
  const fn = rejectionMigration.slice(fnStart, fnEnd);
  assert.ok(fn.includes("app_current_user_role() is distinct from 'owner'"));
  assert.ok(fn.includes('where id = p_transaction_id'));
  assert.ok(fn.includes('for update'));
  assert.ok(fn.includes("v_payment.status <> 'pending_verification'"));
  assert.ok(fn.includes('v_payment.recorded_by = v_actor'));
  assert.ok(fn.includes("set status = 'rejected'"));
  assert.ok(fn.includes('rejected_by = v_actor'));
  assert.ok(fn.includes('rejection_reason = trim(p_reason)'));
  assert.ok(fn.includes('finance.payment.rejected'));
  assert.ok(fn.includes('payment_rejected:'));
  assert.ok(rejectionMigration.includes('revoke all on function public.finance_reject_payment(uuid, text) from public'));
  assert.ok(rejectionMigration.includes('grant execute on function public.finance_reject_payment(uuid, text) to les_cadas_runtime'));
  assert.ok(rejectionMigration.includes("values ('014_finance_payment_rejection'"));
});


test('payment rejection migration is additive and never mutates the cashbook', () => {
  assert.match(rejectionMigration, /add column if not exists rejected_by/);
  assert.match(rejectionMigration, /add column if not exists rejection_reason/);
  assert.match(rejectionMigration, /add column if not exists rejected_at/);
  assert.match(rejectionMigration, /not valid/);
  assert.doesNotMatch(rejectionMigration, /\bdrop\s+(table|schema|database|column)\b|\bdelete\s+from\b|\btruncate\b/);
  const fnStart = rejectionMigration.indexOf('create or replace function public.finance_reject_payment(');
  const fnEnd = rejectionMigration.indexOf('$function$;', fnStart);
  const fn = rejectionMigration.slice(fnStart, fnEnd);
  assert.doesNotMatch(fn, /finance_cashbook_entries/);
  assert.match(fn, /finance\.payment\.rejected/);
  assert.match(fn, /parent_student_links/);
});

test('migration registers version 013 exactly once', () => {
  assert.equal((normalized.match(/insert into public\.schema_migrations/g) ?? []).length, 1);
  assert.match(normalized, /values \('013_finance_transaction_functions'/);
});

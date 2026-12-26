const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { resolve } = require('node:path');

const migration = readFileSync(
  resolve(__dirname, '../../database/migrations/012_finance_core.sql'),
  'utf8',
);
const normalized = migration.toLowerCase().replace(/\r/g, '');
const guardianMigration = readFileSync(resolve(__dirname, '../../database/migrations/010_guardian_student_links.sql'), 'utf8').toLowerCase().replace(/\r/g, '');

test('finance migration is source-only additive and does not destroy existing data', () => {
  assert.match(normalized, /source-only draft/);
  assert.doesNotMatch(normalized, /\bdrop\s+(table|schema|database|column|constraint)\b/);
  assert.doesNotMatch(normalized, /\btruncate\s+/);
  assert.doesNotMatch(normalized, /\bdelete\s+from\b/);
});

test('finance schema uses integer IDR and immutable transaction records', () => {
  assert.match(normalized, /amount_idr bigint not null check \(amount_idr > 0\)/);
  assert.match(normalized, /transaction_kind in \('receipt', 'refund', 'reversal'\)/);
  assert.match(normalized, /status in \('pending_verification', 'verified', 'rejected', 'voided'\)/);
  assert.match(normalized, /unique \(recorded_by, idempotency_key\)/);
  assert.match(normalized, /revoke all on table public\.%i from les_cadas_runtime/);
  assert.doesNotMatch(normalized, /grant\s+(all|update|delete)\s+on\s+public\.payment_transactions\s+to\s+les_cadas_runtime/);
});

test('all finance tables enable and force row-level security', () => {
  const tables = [
    'finance_packages', 'finance_settings_proposals', 'student_subscriptions',
    'payment_invoices', 'payment_transactions', 'payment_evidence',
    'finance_notification_preferences', 'finance_expenses',
    'finance_approvals', 'finance_cashbook_entries', 'finance_audit_events',
    'finance_notification_outbox', 'finance_notifications',
  ];
  const loop = normalized.match(/foreach table_name in array array\[([\s\S]*?)\] loop/);
  assert.ok(loop, 'finance RLS table loop must exist');
  const protectedTables = [...loop[1].matchAll(/'([a-z_]+)'/g)].map(match => match[1]).sort();
  assert.deepEqual(protectedTables, [...tables].sort());
  assert.match(normalized, /enable row level security/);
  assert.match(normalized, /force row level security/);
  assert.match(normalized, /create policy payment_evidence_read/);
  assert.match(normalized, /create policy finance_notification_preferences_update/);
});

test('maker-checker and guardian/student visibility are explicit in RLS policies', () => {
  assert.match(normalized, /requested_by = public\.app_current_user_id\(\)/);
  assert.match(normalized, /decided_by <> requested_by/);
  assert.match(normalized, /public\.app_current_user_role\(\) = 'admin'/);
  assert.match(normalized, /public\.app_current_user_role\(\) = 'owner'/);
  assert.match(normalized, /psl\.status = 'active'/);
  assert.match(normalized, /invoice\.student_id = public\.app_current_user_id\(\)/);
  assert.match(normalized, /recipient_user_id = public\.app_current_user_id\(\)/);
});


test('FORCE RLS permits only the intended SECURITY DEFINER transition contexts', () => {
  for (const policy of [
    'payment_transactions_owner_update',
    'finance_packages_owner_insert',
    'finance_packages_owner_update',
    'finance_settings_proposals_owner_update',
    'finance_expenses_owner_update',
    'finance_cashbook_owner_insert',
    'finance_audit_actor_insert',
    'finance_outbox_actor_insert',
    'finance_outbox_owner_read',
    'finance_outbox_owner_update',
    'finance_preferences_owner_read',
    'finance_notifications_owner_insert',
  ]) assert.ok(normalized.includes('create policy ' + policy), 'missing RLS policy ' + policy);
  assert.ok(normalized.includes('actor_user_id = public.app_current_user_id()'));
  assert.ok(normalized.includes('posted_by = public.app_current_user_id()'));
  assert.ok(normalized.includes("finance_outbox_owner_update on public.finance_notification_outbox for update\nusing (public.app_current_user_role() = 'owner')"));
});


test('Owner can resolve active guardian links for payment notices without token metadata access', () => {
  assert.ok(guardianMigration.includes("create policy parent_student_links_owner_read\non public.parent_student_links for select\nusing (public.app_current_user_role() = 'owner')"));
  assert.ok(guardianMigration.includes('grant select (id, guardian_id, student_id, status, accepted_at, revoked_at, created_at, updated_at)'));
  assert.ok(!guardianMigration.includes('grant select (invitation_token_hash'));
});

test('migration is numbered 012 and registers one version', () => {
  assert.equal((normalized.match(/insert into public\.schema_migrations/g) ?? []).length, 1);
  assert.match(normalized, /values \('012_finance_core'/);
});

process.env.NODE_ENV = 'test';

const test = require('node:test');
const assert = require('node:assert/strict');
const supertest = require('supertest');
const { app } = require('../dist/app.js');
const { setPoolForTests } = require('../dist/db.js');

const USERS = {
  owner: { id: '11000000-0000-4000-8000-000000000001', role: 'owner' },
  admin: { id: '22000000-0000-4000-8000-000000000002', role: 'admin' },
  teacher: { id: '33000000-0000-4000-8000-000000000003', role: 'teacher' },
  student: { id: '44000000-0000-4000-8000-000000000004', role: 'student' },
  guardian: { id: '55000000-0000-4000-8000-000000000005', role: 'guardian' },
};
const COOKIE = 'les_cadas_session=finance-route-test-session';
const ORIGIN = 'http://127.0.0.1:4173';

class FinanceRoutePool {
  role = 'admin';
  connectCount = 0;
  calls = [];
  schemaMissing = false;

  async query(sql) {
    if (sql.includes('app_auth_lookup_session')) {
      const user = USERS[this.role];
      return { rows: [{ id: user.id, email: this.role + '@example.invalid', full_name: 'Finance Fixture', role: user.role }], rowCount: 1 };
    }
    throw new Error('Unexpected pool query: ' + sql);
  }

  async connect() {
    this.connectCount += 1;
    const pool = this;
    return {
      query: async (sql, params = []) => {
        pool.calls.push({ sql, params });
        if (['BEGIN', 'COMMIT', 'ROLLBACK', 'SET LOCAL ROLE les_cadas_runtime'].includes(sql.trim())) return { rows: [], rowCount: 0 };
        if (sql.includes('set_config(')) return { rows: [], rowCount: 1 };
        if (pool.schemaMissing) {
          const error = new Error('finance schema not installed');
          error.code = '42P01';
          throw error;
        }
        if (sql.includes('finance_issue_invoice')) return { rows: [{ invoice_id: '77000000-0000-4000-8000-000000000007', invoice_number: 'LC-20261226-AB12CD34', total_amount_idr: 300000, replay: false }], rowCount: 1 };
        if (sql.includes('finance_submit_package_proposal')) return { rows: [{ proposal_id: '88000000-0000-4000-8000-000000000008', proposal_status: 'pending', replay: false }], rowCount: 1 };
        if (sql.includes('finance_submit_expense')) return { rows: [{ expense_id: '99000000-0000-4000-8000-000000000009', expense_status: 'pending', replay: false }], rowCount: 1 };
        if (sql.includes('finance_dispatch_notification_outbox')) return { rows: [{ processed: 3, delivered: 2, skipped: 1 }], rowCount: 1 };
        if (sql.includes('WITH ledger AS')) return { rows: [{ ledger_income_idr: '100', verified_payment_income_idr: '100', ledger_expense_idr: '50', approved_expense_idr: '50', entry_count: 2, income_difference_idr: '0', expense_difference_idr: '0' }], rowCount: 1 };
        if (sql.includes("FROM public.app_users WHERE role='student'")) return { rows: [{ id: USERS.student.id, full_name: 'Student Fixture', email: 'student@example.invalid' }], rowCount: 1 };
        if (sql.includes('FROM public.finance_packages')) return { rows: [{ id: 'aa000000-0000-4000-8000-00000000000a', code: 'SMP-Q', name: 'SMP Quarter', program: 'SMP', billing_cycle: 'quarterly', amount_idr: '300000', version: 1 }], rowCount: 1 };
        if (sql.includes('finance_record_payment')) {
          return { rows: [{ payment_id: '66000000-0000-4000-8000-000000000006',
            payment_status: 'pending_verification', replay: false }], rowCount: 1 };
        }
        if (sql.includes('finance_verify_payment')) return { rows: [{ applied: true, payment_status: 'verified' }], rowCount: 1 };
        if (sql.includes('finance_reject_payment')) return { rows: [{ applied: true, payment_status: 'rejected' }], rowCount: 1 };
        if (sql.includes('finance_decide_expense')) return { rows: [{ applied: true, expense_status: 'approved' }], rowCount: 1 };
        if (sql.includes('finance_decide_settings_proposal')) return { rows: [{ applied: true, proposal_status: 'approved' }], rowCount: 1 };
        if (sql.includes('FROM public.payment_invoices invoice') && sql.includes('student.full_name')) return { rows: [], rowCount: 0 };
        if (sql.includes('FROM public.payment_invoices invoice')) return { rows: [], rowCount: 0 };
        if (sql.includes('FROM public.finance_notifications')) return { rows: [], rowCount: 0 };
        if (sql.includes('FROM public.finance_cashbook_entries')) return { rows: [{ invoice_count: 0, pending_payments: 0,
          pending_expenses: 0, pending_settings: 0, total_income_idr: '0', total_expense_idr: '0' }], rowCount: 1 };
        if (sql.includes('SELECT * FROM (')) return { rows: [], rowCount: 0 };
        if (sql.includes('UPDATE public.finance_notifications')) return { rows: [{ id: params[0], read_at: '2026-12-26T00:00:00.000Z' }], rowCount: 1 };
        throw new Error('Unhandled finance SQL: ' + sql);
      },
      release: () => undefined,
    };
  }
}

const pool = new FinanceRoutePool();
setPoolForTests(pool);

function requestAs(role, method, path, body) {
  pool.role = role;
  let call = supertest(app)[method](path).set('Cookie', COOKIE);
  if (method !== 'get' && method !== 'delete') call = call.set('Origin', ORIGIN);
  if (body !== undefined) call = call.send(body);
  return call;
}

test('finance API requires a session and rejects roles before opening transactions', async () => {
  pool.connectCount = 0;
  const anonymous = await supertest(app).get('/api/finance/owner/overview');
  assert.equal(anonymous.status, 401);
  assert.equal(pool.connectCount, 0);

  const denied = await requestAs('teacher', 'get', '/api/finance/owner/approvals');
  assert.equal(denied.status, 403);
  assert.equal(denied.body.error, 'owner_required');
  assert.equal(pool.connectCount, 0);

  const studentDenied = await requestAs('student', 'post', '/api/finance/admin/payments', {});
  assert.equal(studentDenied.status, 403);
  assert.equal(studentDenied.body.error, 'finance_payment_record_forbidden');
  assert.equal(pool.connectCount, 0);
});

test('Admin records a pending payment with server-derived actor and idempotency key', async () => {
  pool.calls = [];
  const response = await requestAs('admin', 'post', '/api/finance/admin/payments', {
    invoiceId: '33000000-0000-4000-8000-000000000003',
    amount: 250000,
    method: 'bank_transfer',
    reference: 'TRANSFER-001',
    idempotencyKey: 'finance-route-idempotency-01',
  });
  assert.equal(response.status, 201);
  assert.equal(response.body.payment.status, 'pending_verification');
  const record = pool.calls.find(item => item.sql.includes('finance_record_payment'));
  assert.ok(record, 'payment recording must use the atomic database function');
  assert.deepEqual(record.params, [
    '33000000-0000-4000-8000-000000000003', 250000, 'bank_transfer',
    'TRANSFER-001', 'finance-route-idempotency-01',
  ]);
});

test('malformed payment and Owner decisions fail before opening transactions', async () => {
  pool.connectCount = 0;
  const malformed = await requestAs('admin', 'post', '/api/finance/admin/payments', {
    invoiceId: 'not-a-uuid', amount: 1, method: 'cash', idempotencyKey: 'short',
  });
  assert.equal(malformed.status, 400);
  assert.equal(pool.connectCount, 0);

  const invalidDecision = await requestAs('owner', 'post',
    '/api/finance/owner/payments/not-a-uuid/verify', { reason: 'Verified' });
  assert.equal(invalidDecision.status, 400);
  assert.equal(pool.connectCount, 0);
});

test('Owner finance overview and approval queue return database-backed empty states', async () => {
  const overview = await requestAs('owner', 'get', '/api/finance/owner/overview');
  assert.equal(overview.status, 200);
  assert.equal(overview.body.overview.pending_payments, 0);

  const approvals = await requestAs('owner', 'get', '/api/finance/owner/approvals');
  assert.equal(approvals.status, 200);
  assert.deepEqual(approvals.body.approvals, []);
});

test('student and guardian billing reads are role-scoped and return empty database results', async () => {
  const student = await requestAs('student', 'get', '/api/finance/billing/invoices');
  assert.equal(student.status, 200);
  assert.deepEqual(student.body.invoices, []);

  const guardian = await requestAs('guardian', 'get', '/api/finance/billing/invoices');
  assert.equal(guardian.status, 200);
  assert.deepEqual(guardian.body.invoices, []);
});

test('uninstalled finance schema fails closed with a clear 503 contract', async () => {
  pool.schemaMissing = true;
  const response = await requestAs('owner', 'get', '/api/finance/owner/approvals');
  assert.equal(response.status, 503);
  assert.equal(response.body.error, 'finance_schema_not_ready');
  pool.schemaMissing = false;
});


test('Admin invoice issuance uses active package and server-side pricing transaction function', async () => {
  pool.calls = [];
  const response = await requestAs('admin', 'post', '/api/finance/admin/invoices', {
    studentId: USERS.student.id, packageId: 'aa000000-0000-4000-8000-00000000000a',
    periodStart: '2026-12-01', periodEnd: '2027-02-28', dueAt: '2026-12-31',
    discountAmount: 0, idempotencyKey: 'invoice-issue-idempotency-01',
  });
  assert.equal(response.status, 201);
  assert.equal(response.body.invoice.total_amount_idr, 300000);
  const call = pool.calls.find(item => item.sql.includes('finance_issue_invoice'));
  assert.ok(call);
  assert.equal(call.params[0], USERS.student.id);
  assert.equal(call.params[5], 0);
});

test('Admin package and expense proposals call atomic transaction functions', async () => {
  const packageResponse = await requestAs('admin', 'post', '/api/finance/admin/package-proposals', {
    proposalKind: 'package_create',
    package: { code: 'SMP-Q', name: 'SMP Quarter', program: 'SMP', billingCycle: 'quarterly', amountIdr: 300000, version: 1 },
    reason: 'Paket baru', idempotencyKey: 'package-proposal-key-001',
  });
  assert.equal(packageResponse.status, 201);
  assert.ok(pool.calls.some(item => item.sql.includes('finance_submit_package_proposal')));

  const expenseResponse = await requestAs('admin', 'post', '/api/finance/admin/expenses', {
    category: 'Operasional', description: 'Pembelian alat tulis', amountIdr: 125000,
    expenseDate: '2026-12-26', payee: 'Toko ATK', idempotencyKey: 'expense-proposal-key-001',
  });
  assert.equal(expenseResponse.status, 201);
  assert.ok(pool.calls.some(item => item.sql.includes('finance_submit_expense')));
});

test('Owner can reject a pending payment with a reason through the atomic transition function', async () => {
  pool.calls = [];
  const response = await requestAs('owner', 'post',
    '/api/finance/owner/payments/66000000-0000-4000-8000-000000000006/reject',
    { reason: 'Bukti transfer tidak sesuai' });
  assert.equal(response.status, 200);
  assert.deepEqual(response.body.result, { applied: true, payment_status: 'rejected' });
  const call = pool.calls.find(item => item.sql.includes('finance_reject_payment'));
  assert.ok(call, 'Owner rejection must use the database transition function');
  assert.deepEqual(call.params, ['66000000-0000-4000-8000-000000000006', 'Bukti transfer tidak sesuai']);
});

test('non-Owner and malformed payment rejection fail before opening a transaction', async () => {
  pool.connectCount = 0;
  const denied = await requestAs('admin', 'post',
    '/api/finance/owner/payments/66000000-0000-4000-8000-000000000006/reject',
    { reason: 'Bukti tidak sesuai' });
  assert.equal(denied.status, 403);
  assert.equal(pool.connectCount, 0);

  const malformed = await requestAs('owner', 'post',
    '/api/finance/owner/payments/not-a-uuid/reject', { reason: 'Tidak sesuai' });
  assert.equal(malformed.status, 400);
  assert.equal(pool.connectCount, 0);
});

test('Owner can dispatch private in-app outbox and read reconciliation differences', async () => {
  const dispatch = await requestAs('owner', 'post', '/api/finance/owner/notifications/dispatch', { limit: 50 });
  assert.equal(dispatch.status, 200);
  assert.equal(dispatch.body.dispatch.delivered, 2);
  assert.ok(pool.calls.some(item => item.sql.includes('finance_dispatch_notification_outbox')));

  const reconciliation = await requestAs('owner', 'get', '/api/finance/owner/reconciliation');
  assert.equal(reconciliation.status, 200);
  assert.equal(reconciliation.body.balanced, true);
  assert.equal(reconciliation.body.reconciliation.income_difference_idr, '0');
});

test('Admin student lookup returns only active student records', async () => {
  const response = await requestAs('admin', 'get', '/api/finance/admin/students');
  assert.equal(response.status, 200);
  assert.equal(response.body.students[0].id, USERS.student.id);
});

test('unsupported package update proposals fail closed before opening a transaction', async () => {
  pool.connectCount = 0;
  const response = await requestAs('admin', 'post', '/api/finance/admin/package-proposals', {
    proposalKind: 'package_update',
    package: { code: 'SMP-Q', name: 'SMP Quarter Revised', program: 'SMP', billingCycle: 'quarterly', amountIdr: 350000, version: 2 },
    reason: 'Perubahan harga paket', idempotencyKey: 'package-update-disabled-001',
  });
  assert.equal(response.status, 400);
  assert.equal(response.body.error, 'invalid_package_proposal_payload');
  assert.equal(pool.connectCount, 0, 'unsupported update must be rejected before opening a DB transaction');
});

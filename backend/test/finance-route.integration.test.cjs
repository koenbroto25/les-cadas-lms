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
        if (sql.includes('WHERE recorded_by = $1 AND idempotency_key = $2')) return { rows: [], rowCount: 0 };
        if (sql.includes('INSERT INTO public.payment_transactions')) {
          return { rows: [{ id: '66000000-0000-4000-8000-000000000006', invoice_id: params[0],
            amount_idr: params[1], method: params[2], external_reference: params[3],
            status: 'pending_verification', created_at: '2026-12-26T00:00:00.000Z' }], rowCount: 1 };
        }
        if (sql.includes('finance_verify_payment')) return { rows: [{ applied: true, payment_status: 'verified' }], rowCount: 1 };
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
  const insert = pool.calls.find(item => item.sql.includes('INSERT INTO public.payment_transactions'));
  assert.ok(insert);
  assert.equal(insert.params[4], USERS.admin.id);
  assert.equal(insert.params[5], 'finance-route-idempotency-01');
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

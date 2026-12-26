const test = require('node:test');
const assert = require('node:assert/strict');
const {
  calculateInvoiceFinancialState,
  canApproveFinanceRequest,
  canReadStudentFinance,
  resolveFinanceNotificationRecipients,
} = require('../dist/finance-domain.js');

const transaction = (id, amountMinor, kind = 'receipt', status = 'verified') => ({
  id, amountMinor, kind, status,
});

test('only verified receipts reduce invoice balance', () => {
  const state = calculateInvoiceFinancialState(300000, [
    transaction('verified-1', 100000),
    transaction('pending-1', 50000, 'receipt', 'pending_verification'),
    transaction('rejected-1', 25000, 'receipt', 'rejected'),
    transaction('voided-1', 25000, 'receipt', 'voided'),
  ], '2027-01-31T00:00:00.000Z', '2027-01-10T00:00:00.000Z');

  assert.deepEqual(state, {
    verifiedPaidAmount: 100000,
    balanceDue: 200000,
    creditAmount: 0,
    paymentStatus: 'partial',
    overdue: false,
  });
});

test('multiple verified receipts can settle an invoice and overpayment is visible as credit', () => {
  const state = calculateInvoiceFinancialState(300000, [
    transaction('receipt-1', 150000),
    transaction('receipt-2', 175000),
  ], '2027-01-31T00:00:00.000Z', '2027-01-10T00:00:00.000Z');

  assert.equal(state.verifiedPaidAmount, 325000);
  assert.equal(state.balanceDue, 0);
  assert.equal(state.creditAmount, 25000);
  assert.equal(state.paymentStatus, 'paid');
});

test('verified refund/reversal is a compensating entry and can reopen balance', () => {
  const state = calculateInvoiceFinancialState(300000, [
    transaction('receipt-1', 300000),
    transaction('refund-1', 50000, 'refund'),
  ], '2027-01-31T00:00:00.000Z', '2027-01-10T00:00:00.000Z');

  assert.equal(state.verifiedPaidAmount, 250000);
  assert.equal(state.balanceDue, 50000);
  assert.equal(state.paymentStatus, 'partial');
});

test('overdue is independent from payment status and only applies to an unpaid balance', () => {
  const overdue = calculateInvoiceFinancialState(100000, [
    transaction('part-1', 50000),
  ], '2027-01-01T00:00:00.000Z', '2027-01-02T00:00:00.000Z');
  const settled = calculateInvoiceFinancialState(100000, [
    transaction('full-1', 100000),
  ], '2027-01-01T00:00:00.000Z', '2027-01-02T00:00:00.000Z');

  assert.equal(overdue.paymentStatus, 'partial');
  assert.equal(overdue.overdue, true);
  assert.equal(settled.paymentStatus, 'paid');
  assert.equal(settled.overdue, false);
});

test('invalid money, duplicate transactions and excessive refunds are rejected', () => {
  assert.throws(() => calculateInvoiceFinancialState(-1, [], '2027-01-01', '2027-01-02'), /invoice_total/);
  assert.throws(() => calculateInvoiceFinancialState(0, [], '2027-01-01', '2027-01-02'), /invoice_total/);
  assert.throws(() => calculateInvoiceFinancialState(100, [transaction('bad', 0)], '2027-01-01'), /transaction_amount/);
  assert.throws(() => calculateInvoiceFinancialState(100, [
    transaction('same', 50), transaction('same', 50),
  ], '2027-01-01'), /duplicate_or_missing/);
  assert.throws(() => calculateInvoiceFinancialState(100, [
    transaction('receipt', 50), transaction('refund', 60, 'refund'),
  ], '2027-01-01'), /refunds_exceed/);
  assert.throws(() => calculateInvoiceFinancialState(100, [
    { id: 'invalid-kind', amountMinor: 10, kind: 'unknown', status: 'verified' },
  ], '2027-01-01'), /invalid_finance_transaction_kind/);
  assert.throws(() => calculateInvoiceFinancialState(100, [
    { id: 'invalid-status', amountMinor: 10, kind: 'receipt', status: 'approved' },
  ], '2027-01-01'), /invalid_finance_transaction_status/);
});

test('only a different Owner can approve a finance request', () => {
  assert.equal(canApproveFinanceRequest('admin-1', { id: 'owner-1', role: 'owner' }), true);
  assert.equal(canApproveFinanceRequest('owner-1', { id: 'owner-1', role: 'owner' }), false);
  assert.equal(canApproveFinanceRequest('admin-1', { id: 'admin-2', role: 'admin' }), false);
  assert.equal(canApproveFinanceRequest('admin-1', { id: 'teacher-1', role: 'teacher' }), false);
});

test('student finance reads are scoped to self and verified guardian links', () => {
  assert.equal(canReadStudentFinance({ id: 'student-1', role: 'student' }, 'student-1'), true);
  assert.equal(canReadStudentFinance({ id: 'student-1', role: 'student' }, 'student-2'), false);
  assert.equal(canReadStudentFinance({ id: 'guardian-1', role: 'guardian' }, 'student-1', ['student-1']), true);
  assert.equal(canReadStudentFinance({ id: 'guardian-1', role: 'guardian' }, 'student-2', ['student-1']), false);
  assert.equal(canReadStudentFinance({ id: 'teacher-1', role: 'teacher' }, 'student-1', ['student-1']), false);
});


test('payment notifications target the student, verified guardians and Owner without duplicates', () => {
  assert.deepEqual(resolveFinanceNotificationRecipients('payment_verified', {
    studentId: 'student-1',
    verifiedGuardianIds: ['guardian-1', 'guardian-1'],
    ownerIds: ['owner-1', 'owner-1'],
  }), ['student-1', 'guardian-1', 'owner-1']);
});

test('finance proposal notifications go to Owner and decision notices return to requester', () => {
  assert.deepEqual(resolveFinanceNotificationRecipients('settings_proposed', {
    ownerIds: ['owner-1'],
    requesterId: 'admin-1',
  }), ['owner-1']);
  assert.deepEqual(resolveFinanceNotificationRecipients('expense_decided', {
    ownerIds: ['owner-1'],
    requesterId: 'admin-1',
  }), ['admin-1']);
});

test('notification recipient resolution ignores empty identifiers', () => {
  assert.deepEqual(resolveFinanceNotificationRecipients('invoice_issued', {
    studentId: '',
    verifiedGuardianIds: ['guardian-1', ''],
    ownerIds: ['owner-1'],
  }), ['guardian-1', 'owner-1']);
});

const test = require('node:test');
const assert = require('node:assert/strict');
const {
  hasFinancePermission,
  canTransitionFinanceApproval,
  validateFinanceDecision,
  validateFinanceInvoiceDraft,
  validateFinancePaymentDraft,
} = require('../dist/finance-contract');

const studentId = '11111111-1111-4111-8111-111111111111';
const packageId = '22222222-2222-4222-8222-222222222222';
const invoiceId = '33333333-3333-4333-8333-333333333333';
const approvalId = '44444444-4444-4444-8444-444444444444';
const key = 'finance-test-key-0001';

test('finance permissions preserve Admin maker and Owner checker separation', () => {
  assert.equal(hasFinancePermission('admin', 'finance.invoice.propose'), true);
  assert.equal(hasFinancePermission('admin', 'finance.payment.record'), true);
  assert.equal(hasFinancePermission('admin', 'finance.payment.verify'), false);
  assert.equal(hasFinancePermission('owner', 'finance.payment.verify'), true);
  assert.equal(hasFinancePermission('owner', 'finance.invoice.propose'), false);
  assert.equal(hasFinancePermission('teacher', 'finance.read.aggregate'), false);
  assert.equal(hasFinancePermission('student', 'finance.read.own'), true);
  assert.equal(hasFinancePermission('guardian', 'finance.read.own'), true);
});

test('approval state transitions are one-way and terminal', () => {
  assert.equal(canTransitionFinanceApproval('pending', 'approved'), true);
  assert.equal(canTransitionFinanceApproval('pending', 'rejected'), true);
  assert.equal(canTransitionFinanceApproval('pending', 'changes_requested'), true);
  assert.equal(canTransitionFinanceApproval('approved', 'rejected'), false);
  assert.equal(canTransitionFinanceApproval('rejected', 'approved'), false);
  assert.equal(canTransitionFinanceApproval('changes_requested', 'approved'), false);
});

test('approval decision validator requires reason and idempotency key', () => {
  assert.deepEqual(validateFinanceDecision({
    approvalId, decision: 'approved', reason: 'Dokumen sesuai', idempotencyKey: key,
  }), { approvalId, decision: 'approved', reason: 'Dokumen sesuai', idempotencyKey: key });
  assert.equal(validateFinanceDecision({ approvalId, decision: 'approved', reason: 'ok', idempotencyKey: key }), null);
  assert.equal(validateFinanceDecision({ approvalId, decision: 'approved', reason: 'Valid', idempotencyKey: 'short' }), null);
  assert.equal(validateFinanceDecision({ approvalId: 'not-a-uuid', decision: 'approved', reason: 'Valid', idempotencyKey: key }), null);
  assert.equal(validateFinanceDecision(null), null);
});

test('invoice draft validator accepts integer IDR and ordered period', () => {
  assert.deepEqual(validateFinanceInvoiceDraft({
    studentId, packageId, periodStart: '2026-01-01', periodEnd: '2026-03-31',
    dueAt: '2026-01-10', totalAmount: 1500000, discountAmount: 100000,
    idempotencyKey: key,
  }), {
    studentId, packageId, periodStart: '2026-01-01', periodEnd: '2026-03-31',
    dueAt: '2026-01-10', totalAmount: 1500000, discountAmount: 100000,
    idempotencyKey: key,
  });
});

test('invoice draft validator rejects float, invalid dates and excessive discount', () => {
  const valid = {
    studentId, packageId, periodStart: '2026-01-01', periodEnd: '2026-03-31',
    dueAt: '2026-01-10', totalAmount: 1500000, discountAmount: 0, idempotencyKey: key,
  };
  assert.equal(validateFinanceInvoiceDraft({ ...valid, totalAmount: 1500000.5 }), null);
  assert.equal(validateFinanceInvoiceDraft({ ...valid, discountAmount: 1500001 }), null);
  assert.equal(validateFinanceInvoiceDraft({ ...valid, periodStart: '2026-04-01' }), null);
  assert.equal(validateFinanceInvoiceDraft({ ...valid, dueAt: 'not-a-date' }), null);
  assert.equal(validateFinanceInvoiceDraft({ ...valid, dueAt: '2026-02-31' }), null);
  assert.equal(validateFinanceInvoiceDraft({ ...valid, dueAt: '2026-02-28' })?.dueAt, '2026-02-28');
  assert.equal(validateFinanceInvoiceDraft({ ...valid, studentId: 'bad' }), null);
});

test('payment draft validator accepts supported manual methods only', () => {
  assert.deepEqual(validateFinancePaymentDraft({
    invoiceId, amount: 500000, method: 'bank_transfer', reference: 'TRX-001',
    idempotencyKey: key,
  }), {
    invoiceId, amount: 500000, method: 'bank_transfer', reference: 'TRX-001',
    idempotencyKey: key,
  });
  assert.equal(validateFinancePaymentDraft({
    invoiceId, amount: 500000.25, method: 'cash', idempotencyKey: key,
  }), null);
  assert.equal(validateFinancePaymentDraft({
    invoiceId, amount: 500000, method: 'crypto', idempotencyKey: key,
  }), null);
  assert.equal(validateFinancePaymentDraft({
    invoiceId, amount: 500000, method: 'cash', idempotencyKey: 'short',
  }), null);
});

const test = require('node:test');
const assert = require('node:assert/strict');
const { FinanceRepository } = require('../dist/finance-repository.js');
const { FinanceService } = require('../dist/finance-service.js');
function fakeClient(row = { payment_id: 'pay-1', payment_status: 'pending_verification', replay: false }) {
  const calls = [];
  return { calls, async query(sql, params = []) { calls.push({ sql, params }); return { rows: [row], rowCount: 1 }; } };
}
test('Finance repository centralizes all privileged transition SQL contracts', async () => {
  const repository = new FinanceRepository(); const client = fakeClient();
  await repository.recordPayment(client, { invoiceId:'i-1', amount:250000, method:'bank_transfer', reference:'REF-1', idempotencyKey:'payment-idempotency-001' });
  await repository.issueInvoice(client, { studentId:'s-1', packageId:'pkg-1', periodStart:'2026-12-01', periodEnd:'2026-12-31', dueAt:'2026-12-15', discountAmount:0, idempotencyKey:'invoice-idempotency-001' });
  await repository.submitPackageProposal(client, { code:'SMP-Q', name:'SMP Quarter' }, 'Initial package', 'package-idempotency-001');
  await repository.submitExpense(client, { category:'Utilities', description:'Classroom supplies', amountIdr:10000, expenseDate:'2026-12-01', payee:null, idempotencyKey:'expense-idempotency-001' });
  await repository.dispatchNotificationOutbox(client, 50);
  await repository.verifyPayment(client, 'payment-1', 'Evidence checked');
  await repository.rejectPayment(client, 'payment-2', 'Evidence insufficient');
  await repository.decideExpense(client, 'expense-1', 'approved', 'Receipt checked');
  await repository.decideSettingsProposal(client, 'proposal-1', 'rejected', 'Outside policy');
  assert.equal(client.calls.length, 9);
  const expected = ['finance_record_payment','finance_issue_invoice','finance_submit_package_proposal','finance_submit_expense','finance_dispatch_notification_outbox','finance_verify_payment','finance_reject_payment','finance_decide_expense','finance_decide_settings_proposal'];
  expected.forEach((name, index) => assert.match(client.calls[index].sql, new RegExp(name)));
  assert.deepEqual(client.calls[0].params, ['i-1',250000,'bank_transfer','REF-1','payment-idempotency-001']);
  assert.equal(JSON.parse(client.calls[2].params[1]).code, 'SMP-Q');
});
test('Finance service preserves payment response and idempotent replay contract', async () => {
  const service = new FinanceService();
  const client = fakeClient({ payment_id:'pay-1', payment_status:'pending_verification', replay:true });
  const result = await service.recordPayment(client, { invoiceId:'invoice-1', amount:125000, method:'cash', reference:null, idempotencyKey:'payment-replay-key-001' });
  assert.deepEqual(result, { row:{ id:'pay-1', invoice_id:'invoice-1', amount_idr:125000, method:'cash', external_reference:null, status:'pending_verification' }, replay:true });
});
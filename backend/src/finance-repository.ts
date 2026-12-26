import type { PoolClient } from 'pg';
import type { FinancePaymentDraft } from './finance-contract';

type FinanceDbClient = Pick<PoolClient, 'query'>;
type FinanceRow = Record<string, unknown>;

async function firstRow(client: FinanceDbClient, sql: string, params: unknown[] = []): Promise<FinanceRow | null> {
  const result = await client.query(sql, params);
  return (result.rows[0] as FinanceRow | undefined) ?? null;
}

/**
 * Finance repository: the only application layer that knows SQL transition
 * function names and positional contracts. The caller owns the actor transaction.
 */
export class FinanceRepository {
  recordPayment(client: FinanceDbClient, draft: FinancePaymentDraft): Promise<FinanceRow | null> {
    return firstRow(client, 'SELECT * FROM public.finance_record_payment($1, $2, $3, $4, $5)',
      [draft.invoiceId, draft.amount, draft.method, draft.reference, draft.idempotencyKey]);
  }
  issueInvoice(client: FinanceDbClient, input: { studentId: string; packageId: string; periodStart: string; periodEnd: string; dueAt: string; discountAmount: number; idempotencyKey: string }): Promise<FinanceRow | null> {
    return firstRow(client, 'SELECT * FROM public.finance_issue_invoice($1,$2,$3,$4,$5,$6,$7)',
      [input.studentId, input.packageId, input.periodStart, input.periodEnd, input.dueAt, input.discountAmount, input.idempotencyKey]);
  }
  submitPackageProposal(client: FinanceDbClient, payload: Record<string, string>, reason: string, key: string): Promise<FinanceRow | null> {
    return firstRow(client, 'SELECT * FROM public.finance_submit_package_proposal($1,$2::jsonb,$3,$4)',
      ['package_create', JSON.stringify(payload), reason, key]);
  }
  submitExpense(client: FinanceDbClient, input: { category: string; description: string; amountIdr: number; expenseDate: string; payee: string | null; idempotencyKey: string }): Promise<FinanceRow | null> {
    return firstRow(client, 'SELECT * FROM public.finance_submit_expense($1,$2,$3,$4,$5,$6)',
      [input.category, input.description, input.amountIdr, input.expenseDate, input.payee, input.idempotencyKey]);
  }
  dispatchNotificationOutbox(client: FinanceDbClient, limit: number): Promise<FinanceRow | null> {
    return firstRow(client, 'SELECT * FROM public.finance_dispatch_notification_outbox($1)', [limit]);
  }
  verifyPayment(client: FinanceDbClient, id: string, reason: string): Promise<FinanceRow | null> {
    return firstRow(client, 'SELECT * FROM public.finance_verify_payment($1, $2)', [id, reason]);
  }
  rejectPayment(client: FinanceDbClient, id: string, reason: string): Promise<FinanceRow | null> {
    return firstRow(client, 'SELECT * FROM public.finance_reject_payment($1, $2)', [id, reason]);
  }
  decideExpense(client: FinanceDbClient, id: string, decision: string, reason: string): Promise<FinanceRow | null> {
    return firstRow(client, 'SELECT * FROM public.finance_decide_expense($1, $2, $3)', [id, decision, reason]);
  }
  decideSettingsProposal(client: FinanceDbClient, id: string, decision: string, reason: string): Promise<FinanceRow | null> {
    return firstRow(client, 'SELECT * FROM public.finance_decide_settings_proposal($1, $2, $3)', [id, decision, reason]);
  }
}
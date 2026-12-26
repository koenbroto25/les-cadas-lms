import type { PoolClient } from 'pg';
import type { FinancePaymentDraft } from './finance-contract';
import { FinanceRepository } from './finance-repository';
type FinanceDbClient = Pick<PoolClient, 'query'>;
type FinanceRow = Record<string, unknown>;

/** Finance application service. Authorization and transaction boundaries stay in HTTP handlers. */
export class FinanceService {
  constructor(private readonly repository: FinanceRepository = new FinanceRepository()) {}
  async recordPayment(client: FinanceDbClient, draft: FinancePaymentDraft): Promise<{ row: Record<string, unknown> | null; replay: boolean }> {
    const result = await this.repository.recordPayment(client, draft);
    return {
      row: result ? { id: result.payment_id, invoice_id: draft.invoiceId, amount_idr: draft.amount,
        method: draft.method, external_reference: draft.reference, status: result.payment_status } : null,
      replay: Boolean(result?.replay),
    };
  }
  issueInvoice(client: FinanceDbClient, input: Parameters<FinanceRepository['issueInvoice']>[1]): Promise<FinanceRow | null> { return this.repository.issueInvoice(client, input); }
  submitPackageProposal(client: FinanceDbClient, payload: Record<string, string>, reason: string, key: string): Promise<FinanceRow | null> { return this.repository.submitPackageProposal(client, payload, reason, key); }
  submitExpense(client: FinanceDbClient, input: Parameters<FinanceRepository['submitExpense']>[1]): Promise<FinanceRow | null> { return this.repository.submitExpense(client, input); }
  dispatchNotificationOutbox(client: FinanceDbClient, limit: number): Promise<FinanceRow | null> { return this.repository.dispatchNotificationOutbox(client, limit); }
  verifyPayment(client: FinanceDbClient, id: string, reason: string): Promise<FinanceRow | null> { return this.repository.verifyPayment(client, id, reason); }
  rejectPayment(client: FinanceDbClient, id: string, reason: string): Promise<FinanceRow | null> { return this.repository.rejectPayment(client, id, reason); }
  decideExpense(client: FinanceDbClient, id: string, decision: string, reason: string): Promise<FinanceRow | null> { return this.repository.decideExpense(client, id, decision, reason); }
  decideSettingsProposal(client: FinanceDbClient, id: string, decision: string, reason: string): Promise<FinanceRow | null> { return this.repository.decideSettingsProposal(client, id, decision, reason); }
}
export const financeService = new FinanceService();
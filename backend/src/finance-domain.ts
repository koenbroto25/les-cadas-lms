export type FinanceTransactionKind = 'receipt' | 'refund' | 'reversal';
export type FinanceTransactionStatus = 'pending_verification' | 'verified' | 'rejected' | 'voided';

export type FinanceTransaction = {
  id: string;
  amountMinor: number;
  kind: FinanceTransactionKind;
  status: FinanceTransactionStatus;
};

export type InvoiceFinancialState = {
  verifiedPaidAmount: number;
  balanceDue: number;
  creditAmount: number;
  paymentStatus: 'unpaid' | 'partial' | 'paid';
  overdue: boolean;
};

function assertPositiveSafeInteger(value: number, field: string): void {
  if (!Number.isSafeInteger(value) || value <= 0) {
    throw new RangeError(field + '_must_be_a_positive_safe_integer');
  }
}

/**
 * Calculates an invoice from verified ledger transactions only.
 * Pending, rejected and voided records never reduce the amount due.
 * Refunds and reversals are represented as positive compensating entries.
 */
export function calculateInvoiceFinancialState(
  invoiceTotal: number,
  transactions: readonly FinanceTransaction[],
  dueAt: string | Date,
  asOf: string | Date = new Date(),
): InvoiceFinancialState {
  if (!Number.isSafeInteger(invoiceTotal) || invoiceTotal <= 0) {
    throw new RangeError('invoice_total_must_be_a_positive_safe_integer');
  }

  const seenIds = new Set<string>();
  let receipts = 0;
  let deductions = 0;

  for (const transaction of transactions) {
    if (!transaction.id || seenIds.has(transaction.id)) {
      throw new Error('duplicate_or_missing_finance_transaction_id');
    }
    seenIds.add(transaction.id);
    assertPositiveSafeInteger(transaction.amountMinor, 'transaction_amount');
    if (!['receipt', 'refund', 'reversal'].includes(transaction.kind)) {
      throw new Error('invalid_finance_transaction_kind');
    }
    if (!['pending_verification', 'verified', 'rejected', 'voided'].includes(transaction.status)) {
      throw new Error('invalid_finance_transaction_status');
    }

    if (transaction.status !== 'verified') continue;
    if (transaction.kind === 'receipt') receipts += transaction.amountMinor;
    else deductions += transaction.amountMinor;

    if (!Number.isSafeInteger(receipts) || !Number.isSafeInteger(deductions)) {
      throw new RangeError('finance_amount_exceeds_safe_integer');
    }
  }

  if (deductions > receipts) {
    throw new Error('verified_refunds_exceed_verified_receipts');
  }

  const verifiedPaidAmount = receipts - deductions;
  const balanceDue = Math.max(0, invoiceTotal - verifiedPaidAmount);
  const creditAmount = Math.max(0, verifiedPaidAmount - invoiceTotal);
  const paymentStatus = verifiedPaidAmount === 0
    ? 'unpaid'
    : balanceDue === 0 ? 'paid' : 'partial';

  const dueTime = new Date(dueAt).getTime();
  const currentTime = new Date(asOf).getTime();
  if (!Number.isFinite(dueTime) || !Number.isFinite(currentTime)) {
    throw new Error('invalid_invoice_date');
  }

  return {
    verifiedPaidAmount,
    balanceDue,
    creditAmount,
    paymentStatus,
    overdue: balanceDue > 0 && dueTime < currentTime,
  };
}

export type FinanceActor = {
  id: string;
  role: 'owner' | 'admin' | 'teacher' | 'student' | 'guardian';
};

/** Owner-only maker-checker approval; the requester cannot approve their own request. */
export function canApproveFinanceRequest(
  requesterId: string,
  approver: FinanceActor,
): boolean {
  return approver.role === 'owner'
    && requesterId.length > 0
    && approver.id.length > 0
    && requesterId !== approver.id;
}

/** Record-level read policy helper. Guardian IDs must come from a server-side verified-link query. */
export function canReadStudentFinance(
  actor: FinanceActor,
  studentId: string,
  verifiedLinkedStudentIds: readonly string[] = [],
): boolean {
  if (!actor.id || !studentId) return false;
  if (actor.role === 'owner' || actor.role === 'admin') return true;
  if (actor.role === 'student') return actor.id === studentId;
  if (actor.role === 'guardian') return verifiedLinkedStudentIds.includes(studentId);
  return false;
}


export type FinanceNotificationEvent =
  | 'invoice_issued'
  | 'payment_reminder'
  | 'payment_recorded'
  | 'payment_verified'
  | 'payment_rejected'
  | 'payment_overdue'
  | 'expense_submitted'
  | 'expense_decided'
  | 'settings_proposed'
  | 'settings_decided';

export type FinanceNotificationContext = {
  studentId?: string;
  verifiedGuardianIds?: readonly string[];
  ownerIds: readonly string[];
  requesterId?: string;
};

/**
 * Resolves recipients from trusted server-side identity/link queries.
 * Never pass recipient IDs supplied by a browser request into this function.
 */
export function resolveFinanceNotificationRecipients(
  event: FinanceNotificationEvent,
  context: FinanceNotificationContext,
): string[] {
  const unique = (values: readonly (string | undefined)[]) =>
    [...new Set(values.filter((value): value is string => typeof value === 'string' && value.trim().length > 0))];

  if (event === 'expense_submitted' || event === 'settings_proposed') {
    return unique(context.ownerIds);
  }
  if (event === 'expense_decided' || event === 'settings_decided') {
    return unique([context.requesterId]);
  }
  return unique([
    context.studentId,
    ...(context.verifiedGuardianIds ?? []),
    ...context.ownerIds,
  ]);
}

export type FinanceRole = 'owner' | 'admin' | 'teacher' | 'student' | 'guardian';
export type FinancePermission =
  | 'finance.read.aggregate'
  | 'finance.read.own'
  | 'finance.invoice.propose'
  | 'finance.payment.record'
  | 'finance.expense.propose'
  | 'finance.approval.read'
  | 'finance.payment.verify'
  | 'finance.settings.approve'
  | 'finance.expense.approve'
  | 'finance.refund.approve'
  | 'finance.audit.read';

const ROLE_PERMISSIONS: Record<FinanceRole, readonly FinancePermission[]> = {
  owner: [
    'finance.read.aggregate', 'finance.approval.read', 'finance.payment.verify',
    'finance.settings.approve', 'finance.expense.approve', 'finance.refund.approve',
    'finance.audit.read',
  ],
  admin: [
    'finance.read.aggregate', 'finance.invoice.propose', 'finance.payment.record',
    'finance.expense.propose',
  ],
  teacher: [],
  student: ['finance.read.own'],
  guardian: ['finance.read.own'],
};

/** UI visibility is never authorization: call this policy from every protected API handler. */
export function hasFinancePermission(role: FinanceRole, permission: FinancePermission): boolean {
  return ROLE_PERMISSIONS[role].includes(permission);
}

export type FinanceApprovalKind = 'settings' | 'payment' | 'expense' | 'refund' | 'correction';
export type FinanceApprovalState = 'pending' | 'approved' | 'rejected' | 'changes_requested';

const APPROVAL_TRANSITIONS: Record<FinanceApprovalState, readonly FinanceApprovalState[]> = {
  pending: ['approved', 'rejected', 'changes_requested'],
  approved: [],
  rejected: [],
  changes_requested: [],
};

/** Approval decisions are terminal. A new proposal is required after rejection/change request. */
export function canTransitionFinanceApproval(
  current: FinanceApprovalState,
  next: FinanceApprovalState,
): boolean {
  return APPROVAL_TRANSITIONS[current].includes(next);
}

export type FinanceDecision = {
  approvalId: string;
  decision: Exclude<FinanceApprovalState, 'pending'>;
  reason: string;
  idempotencyKey: string;
};

/** Runtime validation at the HTTP boundary; never trust TypeScript types from JSON. */
export function validateFinanceDecision(value: unknown): FinanceDecision | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  const input = value as Record<string, unknown>;
  const approvalId = typeof input.approvalId === 'string' ? input.approvalId.trim() : '';
  const decision = input.decision;
  const reason = typeof input.reason === 'string' ? input.reason.trim() : '';
  const idempotencyKey = typeof input.idempotencyKey === 'string' ? input.idempotencyKey.trim() : '';
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(approvalId)) return null;
  if (decision !== 'approved' && decision !== 'rejected' && decision !== 'changes_requested') return null;
  if (reason.length < 3 || reason.length > 500) return null;
  if (!/^[A-Za-z0-9._:-]{16,128}$/.test(idempotencyKey)) return null;
  return { approvalId, decision, reason, idempotencyKey };
}

export type FinanceInvoiceDraft = {
  studentId: string;
  packageId: string;
  periodStart: string;
  periodEnd: string;
  dueAt: string;
  totalAmount: number;
  discountAmount: number;
  idempotencyKey: string;
};

function validDate(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\\d{4}-\\d{2}-\\d{2}$/.test(value)) return false;
  const parsed = new Date(value + 'T00:00:00.000Z');
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

/** IDR amounts are integer rupiah; floating-point currency is rejected. */
export function validateFinanceInvoiceDraft(value: unknown): FinanceInvoiceDraft | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  const input = value as Record<string, unknown>;
  const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  if (typeof input.studentId !== 'string' || !uuid.test(input.studentId)) return null;
  if (typeof input.packageId !== 'string' || !uuid.test(input.packageId)) return null;
  if (!validDate(input.periodStart) || !validDate(input.periodEnd) || !validDate(input.dueAt)) return null;
  if (input.periodEnd < input.periodStart) return null;
  if (!Number.isSafeInteger(input.totalAmount) || (input.totalAmount as number) <= 0) return null;
  if (!Number.isSafeInteger(input.discountAmount) || (input.discountAmount as number) < 0
    || (input.discountAmount as number) > (input.totalAmount as number)) return null;
  if (typeof input.idempotencyKey !== 'string' || !/^[A-Za-z0-9._:-]{16,128}$/.test(input.idempotencyKey)) return null;
  return {
    studentId: input.studentId, packageId: input.packageId,
    periodStart: input.periodStart, periodEnd: input.periodEnd, dueAt: input.dueAt,
    totalAmount: input.totalAmount as number, discountAmount: input.discountAmount as number,
    idempotencyKey: input.idempotencyKey,
  };
}

export type FinancePaymentDraft = {
  invoiceId: string;
  amount: number;
  method: 'cash' | 'bank_transfer' | 'e_wallet' | 'other';
  reference: string | null;
  idempotencyKey: string;
};

export function validateFinancePaymentDraft(value: unknown): FinancePaymentDraft | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  const input = value as Record<string, unknown>;
  const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  if (typeof input.invoiceId !== 'string' || !uuid.test(input.invoiceId)) return null;
  if (!Number.isSafeInteger(input.amount) || (input.amount as number) <= 0) return null;
  if (!['cash', 'bank_transfer', 'e_wallet', 'other'].includes(String(input.method))) return null;
  const reference = input.reference === undefined || input.reference === null ? null
    : typeof input.reference === 'string' && input.reference.trim().length <= 160 ? input.reference.trim() : undefined;
  if (reference === undefined) return null;
  if (typeof input.idempotencyKey !== 'string' || !/^[A-Za-z0-9._:-]{16,128}$/.test(input.idempotencyKey)) return null;
  return {
    invoiceId: input.invoiceId, amount: input.amount as number,
    method: input.method as FinancePaymentDraft['method'], reference,
    idempotencyKey: input.idempotencyKey,
  };
}

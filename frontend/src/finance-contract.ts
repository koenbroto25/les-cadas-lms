export type FinancePaymentStatus = 'unpaid' | 'partial' | 'paid';
export type FinanceTransactionStatus = 'pending_verification' | 'verified' | 'rejected' | 'voided';
export type FinanceApprovalStatus = 'pending' | 'approved' | 'rejected' | 'changes_requested';
export type FinanceNotificationStatus = 'queued' | 'sent' | 'failed' | 'read';

export type FinanceInvoiceSummary = {
  id: string;
  invoiceNumber: string;
  studentId: string;
  studentName: string;
  program: 'SD' | 'SMP' | 'TKA' | 'special';
  periodStart: string;
  periodEnd: string;
  totalAmount: number;
  verifiedPaidAmount: number;
  balanceDue: number;
  creditAmount: number;
  paymentStatus: FinancePaymentStatus;
  overdue: boolean;
  dueAt: string;
};

export type FinancePaymentRecord = {
  id: string;
  invoiceId: string;
  amount: number;
  method: 'cash' | 'bank_transfer' | 'e_wallet' | 'other';
  status: FinanceTransactionStatus;
  recordedAt: string;
  verifiedAt: string | null;
};

export type FinanceApprovalItem = {
  id: string;
  kind: 'settings' | 'payment' | 'expense' | 'refund' | 'correction';
  status: FinanceApprovalStatus;
  requestedBy: string;
  requestedAt: string;
  summary: string;
};

export type FinanceNotificationItem = {
  id: string;
  event: string;
  title: string;
  message: string;
  createdAt: string;
  status: FinanceNotificationStatus;
};

export function formatRupiah(amount: number): string {
  if (!Number.isSafeInteger(amount) || amount < 0) {
    throw new RangeError('invalid_rupiah_amount');
  }
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function paymentStatusLabel(status: FinancePaymentStatus): string {
  switch (status) {
    case 'unpaid': return 'Belum bayar';
    case 'partial': return 'Sebagian';
    case 'paid': return 'Lunas';
  }
}

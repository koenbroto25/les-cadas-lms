import { Badge, Group } from '@mantine/core';
import type { FinancePaymentStatus } from './finance-contract';
import { paymentStatusLabel } from './finance-contract';

const statusColor: Record<FinancePaymentStatus, string> = {
  unpaid: 'gray',
  partial: 'yellow',
  paid: 'green',
};

/** Shared payment-state presentation; overdue remains a separate condition. */
export default function FinanceStatusBadge({
  status,
  overdue = false,
}: {
  status: FinancePaymentStatus;
  overdue?: boolean;
}) {
  return <Group gap={6} wrap="wrap">
    <Badge color={statusColor[status]} variant="light">{paymentStatusLabel(status)}</Badge>
    {overdue && status !== 'paid' && <Badge color="red" variant="light">Jatuh tempo</Badge>}
  </Group>;
}

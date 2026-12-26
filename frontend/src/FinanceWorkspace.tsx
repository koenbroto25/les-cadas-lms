import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Alert, Badge, Button, Card, Group, NumberInput, Select, Stack, Table, Text, TextInput, Title } from '@mantine/core';
import FinanceStatusBadge from './FinanceStatusBadge';
import { formatRupiah, type FinancePaymentStatus } from './finance-contract';

type Invoice = {
  id: string;
  invoice_number: string;
  student_id: string;
  student_name: string;
  period_start: string;
  period_end: string;
  total_amount_idr: string | number;
  discount_amount_idr: string | number;
  verified_paid_amount_idr: string | number;
  due_at: string;
};

type Approval = {
  kind: 'payment' | 'expense' | 'settings';
  id: string;
  requested_by: string;
  created_at: string;
  amount_idr: string | null;
  status: string;
  reference_id: string | null;
};

async function api<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    credentials: 'same-origin',
    ...init,
    headers: { ...(init?.headers ?? {}), ...(init?.body ? { 'Content-Type': 'application/json' } : {}) },
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error ?? 'Permintaan Finance belum dapat diproses.');
  return data as T;
}

function invoiceState(invoice: Invoice): { due: number; status: FinancePaymentStatus; overdue: boolean } {
  const total = Number(invoice.total_amount_idr);
  const discount = Number(invoice.discount_amount_idr);
  const paid = Number(invoice.verified_paid_amount_idr);
  const due = Math.max(0, total - discount - paid);
  return {
    due,
    status: paid <= 0 ? 'unpaid' : due <= 0 ? 'paid' : 'partial',
    overdue: due > 0 && invoice.due_at < new Date().toISOString().slice(0, 10),
  };
}

export function AdminFinanceWorkspace() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [amounts, setAmounts] = useState<Record<string, number | string>>({});
  const [methods, setMethods] = useState<Record<string, string>>({});
  const [references, setReferences] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const load = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const result = await api<{ invoices: Invoice[] }>('/api/finance/admin/invoices');
      setInvoices(result.invoices);
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Tagihan belum dapat dimuat.'); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { void load(); }, [load]);

  async function recordPayment(event: FormEvent<HTMLFormElement>, invoice: Invoice) {
    event.preventDefault();
    const amount = Number(amounts[invoice.id]);
    if (!Number.isSafeInteger(amount) || amount <= 0) { setError('Nominal pembayaran harus berupa rupiah bulat positif.'); return; }
    setBusyId(invoice.id); setError(''); setNotice('');
    try {
      await api('/api/finance/admin/payments', {
        method: 'POST',
        body: JSON.stringify({
          invoiceId: invoice.id, amount,
          method: methods[invoice.id] ?? 'bank_transfer',
          reference: references[invoice.id]?.trim() || null,
          idempotencyKey: 'finance-ui-' + crypto.randomUUID(),
        }),
      });
      setAmounts(current => ({ ...current, [invoice.id]: '' }));
      setReferences(current => ({ ...current, [invoice.id]: '' }));
      setNotice('Pembayaran dicatat dan menunggu verifikasi Owner. Status lunas belum berubah.');
      await load();
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Pembayaran belum dapat dicatat.'); }
    finally { setBusyId(''); }
  }

  return <section className="management finance-workspace">
    <Group justify="space-between" align="flex-end" mb="md">
      <div><Text className="eyebrow">FINANCE · ADMIN</Text><Title order={2}>Tagihan dan pencatatan pembayaran</Title></div>
      <Button variant="light" onClick={() => void load()} loading={loading}>Muat ulang</Button>
    </Group>
    <Alert color="blue" title="Alur maker-checker">Admin mencatat pembayaran. Pembayaran tetap berstatus menunggu verifikasi sampai Owner menyetujuinya.</Alert>
    {error && <Alert color="red" title="Belum berhasil" role="alert">{error}</Alert>}
    {notice && <Alert color="green" title="Tercatat" role="status">{notice}</Alert>}
    {loading ? <Text role="status">Memuat data tagihan…</Text> : invoices.length === 0
      ? <Card withBorder><Text fw={600}>Belum ada tagihan</Text><Text size="sm" c="dimmed">Daftar akan muncul setelah invoice dibuat melalui proses paket dan penagihan.</Text></Card>
      : <Stack gap="md">{invoices.map(invoice => {
        const state = invoiceState(invoice);
        return <Card key={invoice.id} withBorder radius="md">
          <Group justify="space-between" align="flex-start">
            <div><Text fw={700}>{invoice.invoice_number}</Text><Text size="sm">{invoice.student_name}</Text>
              <Text size="xs" c="dimmed">{invoice.period_start} – {invoice.period_end} · Jatuh tempo {invoice.due_at}</Text></div>
            <FinanceStatusBadge status={state.status} overdue={state.overdue}/>
          </Group>
          <Table mt="sm" withTableBorder>
            <Table.Tbody>
              <Table.Tr><Table.Td>Total</Table.Td><Table.Td ta="right">{formatRupiah(Number(invoice.total_amount_idr))}</Table.Td></Table.Tr>
              <Table.Tr><Table.Td>Diskon</Table.Td><Table.Td ta="right">{formatRupiah(Number(invoice.discount_amount_idr))}</Table.Td></Table.Tr>
              <Table.Tr><Table.Td>Terverifikasi</Table.Td><Table.Td ta="right">{formatRupiah(Number(invoice.verified_paid_amount_idr))}</Table.Td></Table.Tr>
              <Table.Tr><Table.Td fw={700}>Sisa tagihan</Table.Td><Table.Td ta="right" fw={700}>{formatRupiah(state.due)}</Table.Td></Table.Tr>
            </Table.Tbody>
          </Table>
          <form onSubmit={event => void recordPayment(event, invoice)}>
            <Group align="end" mt="md" grow>
              <NumberInput label="Nominal pembayaran (IDR)" min={1} allowDecimal={false} allowNegative={false}
                value={amounts[invoice.id] ?? ''} onChange={value => setAmounts(current => ({ ...current, [invoice.id]: value }))}/>
              <Select label="Metode" data={[{value:'bank_transfer',label:'Transfer bank'},{value:'cash',label:'Tunai'},{value:'e_wallet',label:'E-wallet'},{value:'other',label:'Lainnya'}]}
                value={methods[invoice.id] ?? 'bank_transfer'} onChange={value => setMethods(current => ({ ...current, [invoice.id]: value ?? 'bank_transfer' }))}/>
              <TextInput label="Referensi (opsional)" value={references[invoice.id] ?? ''}
                onChange={event => setReferences(current => ({ ...current, [invoice.id]: event.currentTarget.value }))}/>
              <Button type="submit" loading={busyId === invoice.id} disabled={state.due === 0}>Catat pembayaran</Button>
            </Group>
          </form>
        </Card>;
      })}</Stack>}
  </section>;
}

export function OwnerFinanceWorkspace() {
  const [approvals, setApprovals] = useState<Approval[]>([]);
  const [reason, setReason] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const load = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const result = await api<{ approvals: Approval[] }>('/api/finance/owner/approvals');
      setApprovals(result.approvals);
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Daftar persetujuan belum dapat dimuat.'); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { void load(); }, [load]);

  async function decide(item: Approval, decision: string) {
    const explanation = reason[item.id]?.trim() ?? '';
    if (explanation.length < 3) { setError('Alasan keputusan minimal 3 karakter.'); return; }
    setBusyId(item.id); setError(''); setNotice('');
    const endpoint = item.kind === 'payment'
      ? '/api/finance/owner/payments/' + item.id + '/verify'
      : item.kind === 'expense'
        ? '/api/finance/owner/expenses/' + item.id + '/decision'
        : '/api/finance/owner/settings/' + item.id + '/decision';
    const body = item.kind === 'payment' ? { reason: explanation } : { decision, reason: explanation };
    try {
      await api(endpoint, { method: 'POST', body: JSON.stringify(body) });
      setNotice('Keputusan berhasil diproses dan dicatat.');
      setReason(current => ({ ...current, [item.id]: '' }));
      await load();
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Keputusan belum dapat diproses.'); }
    finally { setBusyId(''); }
  }

  return <section className="management finance-workspace">
    <Group justify="space-between" align="flex-end" mb="md">
      <div><Text className="eyebrow">FINANCE · OWNER</Text><Title order={2}>Pusat verifikasi dan persetujuan</Title></div>
      <Button variant="light" onClick={() => void load()} loading={loading}>Muat ulang</Button>
    </Group>
    <Alert color="blue" title="Kontrol Owner">Setiap keputusan memerlukan alasan. Pemohon tidak dapat menyetujui pengajuannya sendiri. Keputusan yang sudah final tidak dapat dibalik melalui tombol ini.</Alert>
    {error && <Alert color="red" title="Belum berhasil" role="alert">{error}</Alert>}
    {notice && <Alert color="green" title="Selesai" role="status">{notice}</Alert>}
    {loading ? <Text role="status">Memuat antrean persetujuan…</Text> : approvals.length === 0
      ? <Card withBorder><Text fw={600}>Tidak ada persetujuan tertunda</Text><Text size="sm" c="dimmed">Antrean akan terisi saat Admin mengajukan pembayaran, pengeluaran, atau perubahan paket.</Text></Card>
      : <Stack gap="md">{approvals.map(item => <Card withBorder key={item.kind + item.id}>
        <Group justify="space-between">
          <div><Badge variant="light">{item.kind === 'payment' ? 'Verifikasi pembayaran' : item.kind === 'expense' ? 'Persetujuan pengeluaran' : 'Perubahan paket'}</Badge>
            <Text fw={700} mt={6}>{item.amount_idr ? formatRupiah(Number(item.amount_idr)) : item.reference_id ?? 'Pengajuan pengaturan'}</Text>
            <Text size="xs" c="dimmed">Diajukan {new Date(item.created_at).toLocaleString('id-ID')}</Text></div>
          <Badge color="yellow">Menunggu</Badge>
        </Group>
        <TextInput mt="sm" label="Alasan / catatan keputusan" value={reason[item.id] ?? ''}
          onChange={event => setReason(current => ({ ...current, [item.id]: event.currentTarget.value }))}
          maxLength={500} placeholder="Tuliskan alasan keputusan"/>
        <Group mt="sm">
          {item.kind === 'payment'
            ? <Button loading={busyId === item.id} onClick={() => void decide(item, 'approved')}>Verifikasi pembayaran</Button>
            : <><Button loading={busyId === item.id} onClick={() => void decide(item, 'approved')}>Setujui</Button>
              <Button variant="light" color="red" loading={busyId === item.id} onClick={() => void decide(item, 'rejected')}>Tolak</Button>
              {item.kind === 'settings' && <Button variant="default" loading={busyId === item.id} onClick={() => void decide(item, 'changes_requested')}>Minta revisi</Button>}</>}
        </Group>
      </Card>)}</Stack>}
  </section>;
}

export function StudentGuardianBillingWorkspace() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let alive = true;
    setLoading(true); setError('');
    api<{ invoices: Invoice[] }>('/api/finance/billing/invoices')
      .then(result => { if (alive) setInvoices(result.invoices); })
      .catch(cause => { if (alive) setError(cause instanceof Error ? cause.message : 'Tagihan belum dapat dimuat.'); })
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, [retry]);

  return <section className="management finance-workspace">
    <Group justify="space-between" align="flex-end" mb="md">
      <div><Text className="eyebrow">FINANCE · INFORMASI TAGIHAN</Text><Title order={2}>Tagihan belajar</Title></div>
      <Button variant="light" onClick={() => setRetry(value => value + 1)} loading={loading}>Muat ulang</Button>
    </Group>
    <Alert color="blue" title="Informasi baca saja">Status pembayaran hanya berubah setelah Admin mencatat pembayaran dan Owner memverifikasinya. Halaman ini tidak menyediakan tombol pembayaran atau perubahan data keuangan.</Alert>
    {error && <Alert color="red" title="Belum berhasil" role="alert">{error}</Alert>}
    {loading ? <Text role="status">Memuat tagihan…</Text> : invoices.length === 0
      ? <Card withBorder><Text fw={600}>Belum ada tagihan</Text><Text size="sm" c="dimmed">Tagihan akan tampil setelah Admin menerbitkan invoice.</Text></Card>
      : <Stack gap="md">{invoices.map(invoice => {
        const state = invoiceState(invoice);
        return <Card withBorder key={invoice.id}>
          <Group justify="space-between" align="flex-start">
            <div><Text fw={700}>{invoice.invoice_number}</Text>
              {invoice.student_name && <Text size="sm">{invoice.student_name}</Text>}
              <Text size="xs" c="dimmed">{invoice.period_start} – {invoice.period_end}</Text>
            </div>
            <FinanceStatusBadge status={state.status} overdue={state.overdue}/>
          </Group>
          <Table mt="sm" withTableBorder>
            <Table.Tbody>
              <Table.Tr><Table.Td>Total</Table.Td><Table.Td ta="right">{formatRupiah(Number(invoice.total_amount_idr))}</Table.Td></Table.Tr>
              <Table.Tr><Table.Td>Diskon</Table.Td><Table.Td ta="right">{formatRupiah(Number(invoice.discount_amount_idr))}</Table.Td></Table.Tr>
              <Table.Tr><Table.Td>Terverifikasi</Table.Td><Table.Td ta="right">{formatRupiah(Number(invoice.verified_paid_amount_idr))}</Table.Td></Table.Tr>
              <Table.Tr><Table.Td fw={700}>Sisa tagihan</Table.Td><Table.Td ta="right" fw={700}>{formatRupiah(state.due)}</Table.Td></Table.Tr>
            </Table.Tbody>
          </Table>
          <Text size="xs" c="dimmed" mt="xs">Jatuh tempo: {invoice.due_at}</Text>
        </Card>;
      })}</Stack>}
  </section>;
}

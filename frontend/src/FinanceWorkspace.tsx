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
  details?: Record<string, unknown>;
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
    <Alert color="blue" title="Alur maker-checker">Admin mencatat pembayaran. Pembayaran tetap menunggu keputusan Owner. Owner dapat memverifikasi atau menolak dengan alasan; penolakan tidak menghapus catatan pembayaran.</Alert>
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
                onChange={event => { const value = event.currentTarget.value; setReferences(current => ({ ...current, [invoice.id]: value })); }}/>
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
      ? '/api/finance/owner/payments/' + item.id + (decision === 'rejected' ? '/reject' : '/verify')
      : item.kind === 'expense'
        ? '/api/finance/owner/expenses/' + item.id + '/decision'
        : '/api/finance/owner/settings/' + item.id + '/decision';
    const body = item.kind === 'payment' ? { reason: explanation } : { decision, reason: explanation };
    try {
      const response = await api<{ result?: { applied?: boolean; payment_status?: string } }>(
        endpoint, { method: 'POST', body: JSON.stringify(body) },
      );
      if (item.kind === 'payment' && response.result?.applied === false) {
        await load();
        const status = response.result.payment_status ?? 'unknown';
        setError(status === 'not_found'
          ? 'Pembayaran tidak ditemukan. Antrean telah diperbarui.'
          : 'Pembayaran sudah tidak menunggu verifikasi (status: ' + status + '). Antrean telah diperbarui.');
        return;
      }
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
            <Text size="xs" c="dimmed">Diajukan {new Date(item.created_at).toLocaleString('id-ID')}</Text>
            <Text size="sm" mt={6}>{item.kind === 'expense'
              ? String(item.details?.category ?? 'Pengeluaran') + ' · ' + String(item.details?.description ?? '') + ' · ' + String(item.details?.expense_date ?? '')
              : item.kind === 'settings'
                ? String(item.details?.reason ?? 'Pengajuan perubahan paket')
                : 'Metode: ' + String(item.details?.method ?? '-') + ' · Bukti: ' + String(item.details?.evidence_count ?? 0)}</Text>
            {item.kind === 'settings' && <Text size="xs" c="dimmed">{JSON.stringify(item.details?.payload ?? {})}</Text>}
          </div>
          <Badge color="yellow">Menunggu</Badge>
        </Group>
        <TextInput mt="sm" label="Alasan / catatan keputusan" value={reason[item.id] ?? ''}
          onChange={event => { const value = event.currentTarget.value; setReason(current => ({ ...current, [item.id]: value })); }}
          maxLength={500} placeholder="Tuliskan alasan keputusan"/>
        <Group mt="sm">
          {item.kind === 'payment'
            ? <><Button loading={busyId === item.id} onClick={() => void decide(item, 'approved')}>Verifikasi pembayaran</Button>
              <Button data-testid="owner-payment-reject" aria-label="Tolak pembayaran" variant="light" color="red" loading={busyId === item.id} onClick={() => void decide(item, 'rejected')}>Tolak pembayaran</Button></>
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


type FinancePackage = { id: string; code: string; name: string; program: string; billing_cycle: string; amount_idr: string | number; version: number };
type FinanceStudent = { id: string; full_name: string; email: string };

export function AdminFinanceOperationsWorkspace() {
  const [packages, setPackages] = useState<FinancePackage[]>([]);
  const [students, setStudents] = useState<FinanceStudent[]>([]);
  const [studentId, setStudentId] = useState('');
  const [packageId, setPackageId] = useState('');
  const [periodStart, setPeriodStart] = useState('');
  const [periodEnd, setPeriodEnd] = useState('');
  const [dueAt, setDueAt] = useState('');
  const [discount, setDiscount] = useState<number | string>(0);
  const [packageDraft, setPackageDraft] = useState({ code: '', name: '', program: 'SMP', billingCycle: 'quarterly', amountIdr: 0, reason: '' });
  const [expense, setExpense] = useState({ category: '', description: '', amountIdr: 0, expenseDate: '', payee: '' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const loadPackages = useCallback(async () => {
    try {
      const [packageResult, studentResult] = await Promise.all([
        api<{ packages: FinancePackage[] }>('/api/finance/admin/packages'),
        api<{ students: FinanceStudent[] }>('/api/finance/admin/students'),
      ]);
      setPackages(packageResult.packages);
      setStudents(studentResult.students);
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Paket tidak dapat dimuat.'); }
  }, []);
  useEffect(() => { void loadPackages(); }, [loadPackages]);

  async function submit(url: string, body: Record<string, unknown>, success: string) {
    setBusy(true); setError(''); setNotice('');
    try {
      await api(url, { method: 'POST', body: JSON.stringify({ ...body, idempotencyKey: 'finance-' + crypto.randomUUID() }) });
      setNotice(success);
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Pengajuan gagal.'); }
    finally { setBusy(false); }
  }

  return <section className="management finance-workspace">
    <Title order={3}>Operasional keuangan Admin</Title>
    <Text size="sm" c="dimmed">Penerbitan invoice memakai harga paket aktif dari server. Pengajuan paket dan pengeluaran memerlukan keputusan Owner.</Text>
    {error && <Alert color="red" role="alert">{error}</Alert>}
    {notice && <Alert color="green" role="status">{notice}</Alert>}
    <Card withBorder>
      <Title order={4}>Terbitkan invoice</Title>
      <Stack gap="sm" mt="sm">
        <Select searchable label="Siswa aktif" data={students.map(item => ({ value: item.id, label: item.full_name + " · " + item.email }))} value={studentId} onChange={value => setStudentId(value ?? "")} placeholder="Pilih siswa"/>
        <Select label="Paket aktif" data={packages.map(item => ({ value: item.id, label: item.code + ' · ' + item.name + ' · ' + formatRupiah(Number(item.amount_idr)) }))} value={packageId} onChange={value => setPackageId(value ?? '')}/>
        <Group grow>
          <TextInput type="date" label="Periode mulai" value={periodStart} onChange={e => setPeriodStart(e.currentTarget.value)}/>
          <TextInput type="date" label="Periode akhir" value={periodEnd} onChange={e => setPeriodEnd(e.currentTarget.value)}/>
          <TextInput type="date" label="Jatuh tempo" value={dueAt} onChange={e => setDueAt(e.currentTarget.value)}/>
        </Group>
        <NumberInput label="Diskon (IDR)" min={0} allowDecimal={false} value={discount} onChange={setDiscount}/>
        {packageId && <Text size="sm">Harga paket: {formatRupiah(Number(packages.find(item => item.id === packageId)?.amount_idr ?? 0))}. Harga ditentukan server, bukan dari browser.</Text>}
        <Button loading={busy} disabled={!studentId || !packageId || !periodStart || !periodEnd || !dueAt}
          onClick={() => void submit('/api/finance/admin/invoices', { studentId, packageId, periodStart, periodEnd, dueAt, discountAmount: Number(discount) || 0 }, 'Invoice berhasil diterbitkan atau permintaan dikenali sebagai pengulangan.')}>Terbitkan invoice</Button>
      </Stack>
    </Card>
    <Card withBorder>
      <Title order={4}>Ajukan paket baru</Title>
      <Text size="sm" c="dimmed">Pengajuan ini hanya membuat paket baru. Perubahan harga atau detail paket yang sudah aktif dinonaktifkan sampai alur versioning dan target paket tersedia.</Text>
      <Stack gap="sm" mt="sm">
        <TextInput label="Kode paket" value={packageDraft.code} onChange={e => setPackageDraft(v => ({...v,code:e.currentTarget.value}))}/>
        <TextInput label="Nama paket" value={packageDraft.name} onChange={e => setPackageDraft(v => ({...v,name:e.currentTarget.value}))}/>
        <Group grow>
          <Select label="Program" data={['SD','SMP','TKA','special']} value={packageDraft.program} onChange={v => setPackageDraft(d => ({...d,program:v ?? 'SMP'}))}/>
          <Select label="Siklus" data={[{value:'monthly',label:'Bulanan'},{value:'quarterly',label:'3 bulanan'},{value:'custom',label:'Khusus'}]} value={packageDraft.billingCycle} onChange={v => setPackageDraft(d => ({...d,billingCycle:v ?? 'quarterly'}))}/>
        </Group>
        <NumberInput label="Harga IDR" min={1} allowDecimal={false} value={packageDraft.amountIdr} onChange={v => setPackageDraft(d => ({...d,amountIdr:Number(v)||0}))}/>
        <TextInput label="Alasan pengajuan" value={packageDraft.reason} onChange={e => setPackageDraft(v => ({...v,reason:e.currentTarget.value}))}/>
        <Button loading={busy} disabled={!packageDraft.code || !packageDraft.name || packageDraft.amountIdr <= 0 || packageDraft.reason.trim().length < 3}
          onClick={() => void submit('/api/finance/admin/package-proposals', { proposalKind:'package_create', package:{...packageDraft,version:1}, reason:packageDraft.reason }, 'Pengajuan paket dikirim ke Owner.')}>Ajukan paket baru</Button>
      </Stack>
    </Card>
    <Card withBorder>
      <Title order={4}>Ajukan pengeluaran</Title>
      <Stack gap="sm" mt="sm">
        <TextInput label="Kategori" value={expense.category} onChange={e => setExpense(v => ({...v,category:e.currentTarget.value}))}/>
        <TextInput label="Deskripsi" value={expense.description} onChange={e => setExpense(v => ({...v,description:e.currentTarget.value}))}/>
        <Group grow>
          <NumberInput label="Nominal IDR" min={1} allowDecimal={false} value={expense.amountIdr} onChange={v => setExpense(d => ({...d,amountIdr:Number(v)||0}))}/>
          <TextInput type="date" label="Tanggal pengeluaran" value={expense.expenseDate} onChange={e => setExpense(v => ({...v,expenseDate:e.currentTarget.value}))}/>
        </Group>
        <TextInput label="Penerima (opsional)" value={expense.payee} onChange={e => setExpense(v => ({...v,payee:e.currentTarget.value}))}/>
        <Button loading={busy} disabled={!expense.category || !expense.description || expense.amountIdr<=0 || !expense.expenseDate}
          onClick={() => void submit('/api/finance/admin/expenses', expense, 'Pengajuan pengeluaran dikirim ke Owner.')}>Ajukan pengeluaran</Button>
      </Stack>
    </Card>
  </section>;
}

export function OwnerFinanceOperationsWorkspace() {
  const [report, setReport] = useState<Record<string, string | number> | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  async function reconcile() {
    setBusy(true); setError('');
    try {
      const result = await api<{ reconciliation: Record<string,string|number>; balanced: boolean }>('/api/finance/owner/reconciliation');
      setReport(result.reconciliation);
      setNotice(result.balanced ? 'Cashbook cocok dengan transaksi sumber.' : 'Ditemukan selisih. Periksa rincian sebelum melakukan koreksi.');
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Rekonsiliasi gagal dimuat.'); }
    finally { setBusy(false); }
  }
  async function dispatch() {
    setBusy(true); setError(''); setNotice('');
    try {
      const result = await api<{dispatch:{processed:number;delivered:number;skipped:number}}>('/api/finance/owner/notifications/dispatch',{method:'POST',body:JSON.stringify({limit:100})});
      setNotice('Outbox diproses: ' + result.dispatch.processed + ', notifikasi dibuat: ' + result.dispatch.delivered + ', dilewati karena preferensi: ' + result.dispatch.skipped + '.');
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Dispatcher gagal.'); }
    finally { setBusy(false); }
  }
  return <section className="management finance-workspace">
    <Title order={3}>Rekonsiliasi dan notifikasi</Title>
    <Group>
      <Button loading={busy} onClick={() => void dispatch()}>Proses outbox (maks. 100)</Button>
      <Button variant="light" loading={busy} onClick={() => void reconcile()}>Periksa rekonsiliasi</Button>
    </Group>
    {error && <Alert color="red" role="alert">{error}</Alert>}
    {notice && <Alert color="blue" role="status">{notice}</Alert>}
    {report && <Card withBorder>
      <Title order={4}>Cashbook vs sumber transaksi</Title>
      <Table>
        <Table.Tbody>
          <Table.Tr><Table.Td>Saldo pemasukan cashbook</Table.Td><Table.Td ta="right">{formatRupiah(Number(report.ledger_income_idr))}</Table.Td></Table.Tr>
          <Table.Tr><Table.Td>Pembayaran terverifikasi</Table.Td><Table.Td ta="right">{formatRupiah(Number(report.verified_payment_income_idr))}</Table.Td></Table.Tr>
          <Table.Tr><Table.Td>Selisih pemasukan</Table.Td><Table.Td ta="right">{formatRupiah(Number(report.income_difference_idr))}</Table.Td></Table.Tr>
          <Table.Tr><Table.Td>Pengeluaran cashbook</Table.Td><Table.Td ta="right">{formatRupiah(Number(report.ledger_expense_idr))}</Table.Td></Table.Tr>
          <Table.Tr><Table.Td>Pengeluaran disetujui</Table.Td><Table.Td ta="right">{formatRupiah(Number(report.approved_expense_idr))}</Table.Td></Table.Tr>
          <Table.Tr><Table.Td>Selisih pengeluaran</Table.Td><Table.Td ta="right">{formatRupiah(Number(report.expense_difference_idr))}</Table.Td></Table.Tr>
        </Table.Tbody>
      </Table>
    </Card>}
  </section>;
}


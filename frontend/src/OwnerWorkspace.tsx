import { useEffect, useState } from 'react';
import { apiGet } from './services/api-client';
import { Alert, Badge, Button, Card, Group, SimpleGrid, Stack, Table, Text, TextInput, Title } from '@mantine/core';

type OwnerAuditEvent = { id: number; actor_user_id: string | null; actor_name: string | null; actor_role: string | null; action: string; entity_type: string; entity_id: string | null; created_at: string };
type OwnerAuditData = { events: OwnerAuditEvent[]; pagination: { page: number; pageSize: number; total: number; totalPages: number } };
type AuditFilters = { action: string; entityType: string; from: string; to: string };

type OwnerOverviewData = {
  users: { total: number; active_admins: number; active_tutors: number; active_students: number; active_guardians: number };
  classes: { total: number; active: number };
  materials: { total: number; published: number };
  recentAudit: { action: string; entity_type: string; created_at: string }[];
};

const metrics = (data: OwnerOverviewData) => [
  { label: 'Total akun', value: data.users.total, detail: 'Seluruh akun terdaftar' },
  { label: 'Admin aktif', value: data.users.active_admins, detail: 'Pengelola operasional' },
  { label: 'Tutor aktif', value: data.users.active_tutors, detail: 'Pengajar terdaftar' },
  { label: 'Siswa aktif', value: data.users.active_students, detail: 'Akun siswa aktif' },
  { label: 'Wali aktif', value: data.users.active_guardians, detail: 'Akun wali aktif' },
  { label: 'Kelas aktif', value: data.classes.active, detail: data.classes.total + ' kelas terdaftar' },
  { label: 'Materi terbit', value: data.materials.published, detail: data.materials.total + ' materi terdaftar' },
];

export default function OwnerWorkspace({ section }: { section: string }) {
  const [data, setData] = useState<OwnerOverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [retry, setRetry] = useState(0);
  const [auditData, setAuditData] = useState<OwnerAuditData | null>(null);
  const [auditLoading, setAuditLoading] = useState(false);
  const [auditError, setAuditError] = useState('');
  const [auditPage, setAuditPage] = useState(1);
  const [auditRetry, setAuditRetry] = useState(0);
  const [draftFilters, setDraftFilters] = useState<AuditFilters>({ action: '', entityType: '', from: '', to: '' });
  const [appliedFilters, setAppliedFilters] = useState<AuditFilters>({ action: '', entityType: '', from: '', to: '' });

  useEffect(() => {
    let alive = true;
    setLoading(true);
    setError('');
    apiGet<{ overview: OwnerOverviewData }>('/api/owner/overview')
      .then(result => { if (alive) setData(result.overview); })
      .catch(cause => { if (alive) setError(cause instanceof Error ? cause.message : 'Gagal memuat data governance.'); })
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, [retry]);


  useEffect(() => {
    if (section !== 'Audit') return;
    let alive = true;
    const params = new URLSearchParams({ page: String(auditPage), pageSize: '25' });
    if (appliedFilters.action) params.set('action', appliedFilters.action);
    if (appliedFilters.entityType) params.set('entityType', appliedFilters.entityType);
    if (appliedFilters.from) params.set('from', appliedFilters.from);
    if (appliedFilters.to) params.set('to', appliedFilters.to);
    setAuditLoading(true);
    setAuditError('');
    setAuditData(null);
    apiGet<{ audit: OwnerAuditData }>('/api/owner/audit?' + params.toString())
      .then(result => { if (alive) setAuditData(result.audit); })
      .catch(cause => { if (alive) setAuditError(cause instanceof Error ? cause.message : 'Gagal memuat audit log.'); })
      .finally(() => { if (alive) setAuditLoading(false); });
    return () => { alive = false; };
  }, [section, auditPage, appliedFilters, auditRetry]);

  const title = section === 'Audit' ? 'Aktivitas audit terbaru' : section === 'Governance' ? 'Governance LES CADAS' : 'Ringkasan Owner';

  return <section className="management owner-workspace" aria-labelledby="owner-workspace-title">
    <Group justify="space-between" align="flex-end" mb="md">
      <div><Text className="eyebrow">OWNER CONSOLE</Text><Title order={2} id="owner-workspace-title">{title}</Title></div>
      <Badge color="dark" variant="light">Akses Owner</Badge>
    </Group>
    {error && <Alert color="red" title="Data belum tersedia" role="alert">{error}<Button variant="subtle" size="compact-sm" onClick={() => setRetry(value => value + 1)}>Coba lagi</Button></Alert>}
    {loading && <Text role="status">Memuat ringkasan governance…</Text>}
    {!loading && data && section !== 'Audit' && <SimpleGrid cols={{ base: 1, xs: 2, lg: 3 }} spacing="md">
      {metrics(data).map(item => <Card key={item.label} withBorder radius="md" padding="lg">
        <Text size="sm" c="dimmed">{item.label}</Text>
        <Title order={2} mt={6}>{item.value}</Title>
        <Text size="xs" c="dimmed" mt={4}>{item.detail}</Text>
      </Card>)}
    </SimpleGrid>}
    {!loading && data && section === 'Audit' && <Text size="sm" c="dimmed" mb="md">Audit log governance dengan filter server-side. Metadata internal dan kredensial tidak ditampilkan.</Text>}
    {!loading && data && section === 'Governance' && <Card withBorder mt="lg" radius="md">
      <Title order={3} size="md">Batas kewenangan</Title>
      <Text size="sm" mt="xs">Owner mengawasi konfigurasi dan akun. Admin LES tetap menjalankan operasional kelas dan pengguna. Pembuatan atau perubahan role Owner tidak tersedia melalui form publik maupun Admin.</Text>
      <Text size="sm" mt="xs">Data di bawah adalah agregat; password hash, token undangan, dan data kredensial tidak ditampilkan.</Text>
    </Card>}
    {!loading && data && section !== 'Audit' && <Card withBorder mt="lg" radius="md">
      <Title order={3} size="md" mb="sm">Aktivitas terbaru</Title>
      {data.recentAudit.length === 0 ? <Text size="sm" c="dimmed">Belum ada aktivitas audit.</Text> : <Table.ScrollContainer minWidth={420}>
        <Table striped highlightOnHover>
          <Table.Thead><Table.Tr><Table.Th>Aksi</Table.Th><Table.Th>Objek</Table.Th><Table.Th>Waktu</Table.Th></Table.Tr></Table.Thead>
          <Table.Tbody>{data.recentAudit.map((item, index) => <Table.Tr key={item.action + item.created_at + index}>
            <Table.Td>{item.action}</Table.Td><Table.Td>{item.entity_type}</Table.Td><Table.Td>{new Date(item.created_at).toLocaleString('id-ID')}</Table.Td>
          </Table.Tr>)}</Table.Tbody>
        </Table>
      </Table.ScrollContainer>}
    </Card>}
    {!loading && section === 'Audit' && <Card withBorder mt="lg" radius="md">
      <Title order={3} size="md" mb="sm">Audit log</Title>
      <Group grow align="flex-end" wrap="wrap">
        <TextInput label="Filter aksi" placeholder="Contoh: user.created" maxLength={120} value={draftFilters.action} onChange={event => { const value = event.currentTarget.value; setDraftFilters(previous => ({ ...previous, action: value })); }} />
        <TextInput label="Jenis objek" placeholder="app_user" maxLength={80} value={draftFilters.entityType} onChange={event => { const value = event.currentTarget.value; setDraftFilters(previous => ({ ...previous, entityType: value })); }} />
      </Group>
      <Group grow align="flex-end" mt="sm" wrap="wrap">
        <TextInput type="date" label="Dari tanggal" value={draftFilters.from} onChange={event => { const value = event.currentTarget.value; setDraftFilters(previous => ({ ...previous, from: value })); }} />
        <TextInput type="date" label="Sampai tanggal" value={draftFilters.to} onChange={event => { const value = event.currentTarget.value; setDraftFilters(previous => ({ ...previous, to: value })); }} />
        <Button onClick={() => { setAuditPage(1); setAppliedFilters(draftFilters); }}>Terapkan filter</Button>
        <Button variant="default" onClick={() => { const empty = { action: '', entityType: '', from: '', to: '' }; setDraftFilters(empty); setAppliedFilters(empty); setAuditPage(1); }}>Reset</Button>
      </Group>
      {auditError && <Alert color="red" role="alert" mt="md">{auditError}<Button variant="subtle" size="compact-sm" onClick={() => setAuditRetry(value => value + 1)}>Coba lagi</Button></Alert>}
      {auditLoading && <Text role="status" mt="md">Memuat audit log…</Text>}
      {!auditLoading && !auditError && auditData && <><Table.ScrollContainer minWidth={760} mt="md">
        <Table striped highlightOnHover aria-label="Audit log Owner">
          <Table.Thead><Table.Tr><Table.Th>Waktu</Table.Th><Table.Th>Aksi</Table.Th><Table.Th>Objek</Table.Th><Table.Th>ID objek</Table.Th><Table.Th>Pelaku</Table.Th><Table.Th>Peran</Table.Th></Table.Tr></Table.Thead>
          <Table.Tbody>{auditData.events.map(event => <Table.Tr key={event.id}>
            <Table.Td>{new Date(event.created_at).toLocaleString('id-ID')}</Table.Td><Table.Td>{event.action}</Table.Td><Table.Td>{event.entity_type}</Table.Td>
            <Table.Td>{event.entity_id ?? '—'}</Table.Td><Table.Td>{event.actor_name ?? 'Akun tidak tersedia'}</Table.Td><Table.Td>{event.actor_role ?? '—'}</Table.Td>
          </Table.Tr>)}
          {auditData.events.length === 0 && <Table.Tr><Table.Td colSpan={6}>Tidak ada aktivitas yang cocok dengan filter.</Table.Td></Table.Tr>}</Table.Tbody>
        </Table>
      </Table.ScrollContainer>
      <Group justify="space-between" mt="md">
        <Text size="sm" c="dimmed">{auditData.pagination.total} aktivitas · halaman {auditData.pagination.page} dari {auditData.pagination.totalPages}</Text>
        <Group><Button variant="default" disabled={auditLoading || auditPage <= 1} onClick={() => setAuditPage(value => Math.max(1, value - 1))}>Sebelumnya</Button>
          <Button variant="default" disabled={auditLoading || auditPage >= auditData.pagination.totalPages} onClick={() => setAuditPage(value => value + 1)}>Berikutnya</Button></Group>
      </Group></>}
    </Card>}
    {!loading && !data && !error && <Stack gap="xs"><Text>Belum ada data governance.</Text></Stack>}
  </section>;
}

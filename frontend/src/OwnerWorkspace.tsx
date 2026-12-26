import { useEffect, useState } from 'react';
import { apiGet } from './services/api-client';
import { Alert, Badge, Button, Card, Group, SimpleGrid, Stack, Table, Text, Title } from '@mantine/core';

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
    {!loading && data && section === 'Audit' && <Alert color="blue" title="Cakupan audit saat ini">Tampilan ini hanya memuat maksimal 8 aktivitas terbaru dari ringkasan governance. Pencarian, filter, pagination, dan detail aktor belum tersedia; halaman ini bukan audit log lengkap.</Alert>}
    {!loading && data && section === 'Governance' && <Card withBorder mt="lg" radius="md">
      <Title order={3} size="md">Batas kewenangan</Title>
      <Text size="sm" mt="xs">Owner mengawasi konfigurasi dan akun. Admin LES tetap menjalankan operasional kelas dan pengguna. Pembuatan atau perubahan role Owner tidak tersedia melalui form publik maupun Admin.</Text>
      <Text size="sm" mt="xs">Data di bawah adalah agregat; password hash, token undangan, dan data kredensial tidak ditampilkan.</Text>
    </Card>}
    {!loading && data && <Card withBorder mt="lg" radius="md">
      <Title order={3} size="md" mb="sm">{section === 'Audit' ? 'Maksimal 8 aktivitas terbaru' : 'Aktivitas terbaru'}</Title>
      {data.recentAudit.length === 0 ? <Text size="sm" c="dimmed">Belum ada aktivitas audit.</Text> : <Table.ScrollContainer minWidth={420}>
        <Table striped highlightOnHover>
          <Table.Thead><Table.Tr><Table.Th>Aksi</Table.Th><Table.Th>Objek</Table.Th><Table.Th>Waktu</Table.Th></Table.Tr></Table.Thead>
          <Table.Tbody>{data.recentAudit.map((item, index) => <Table.Tr key={item.action + item.created_at + index}>
            <Table.Td>{item.action}</Table.Td><Table.Td>{item.entity_type}</Table.Td><Table.Td>{new Date(item.created_at).toLocaleString('id-ID')}</Table.Td>
          </Table.Tr>)}</Table.Tbody>
        </Table>
      </Table.ScrollContainer>}
    </Card>}
    {!loading && !data && !error && <Stack gap="xs"><Text>Belum ada data governance.</Text></Stack>}
  </section>;
}

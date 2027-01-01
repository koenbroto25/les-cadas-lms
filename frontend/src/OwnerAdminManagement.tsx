import { useCallback, useEffect, useState } from 'react';
import { Alert, Badge, Button, Card, Group, Modal, PasswordInput, Stack, Table, Text, TextInput, Title } from '@mantine/core';
import { apiDelete, apiGet, apiPatch, apiPost } from './services/api-client';

type AdminAccount = { id: string; email: string; full_name: string; is_active: boolean; created_at: string; updated_at: string };
type AdminListResponse = { admins: AdminAccount[] };
type FormState = { fullName: string; email: string; password: string };
const emptyForm: FormState = { fullName: '', email: '', password: '' };

export default function OwnerAdminManagement() {
  const [admins, setAdmins] = useState<AdminAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [editing, setEditing] = useState<AdminAccount | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [resetTarget, setResetTarget] = useState<AdminAccount | null>(null);
  const [newPassword, setNewPassword] = useState('');
  const [revision, setRevision] = useState(0);

  const load = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const result = await apiGet<AdminListResponse>('/api/owner/admins');
      setAdmins(result.admins);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Daftar Admin belum dapat dimuat.');
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { void load(); }, [load, revision]);

  function startEdit(admin: AdminAccount) {
    setEditing(admin);
    setForm({ fullName: admin.full_name, email: admin.email, password: '' });
  }

  async function createAdmin(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError(''); setNotice('');
    try {
      await apiPost('/api/owner/admins', { fullName: form.fullName.trim(), email: form.email.trim(), password: form.password });
      setCreateOpen(false); setForm(emptyForm); setNotice('Akun Admin berhasil dibuat.'); setRevision(value => value + 1);
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Akun Admin gagal dibuat.'); }
    finally { setBusy(false); }
  }

  async function saveEdit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (!editing) return;
    setBusy(true); setError(''); setNotice('');
    try {
      await apiPatch('/api/owner/admins/' + encodeURIComponent(editing.id), { fullName: form.fullName.trim(), email: form.email.trim() });
      setEditing(null); setNotice('Identitas Admin diperbarui.'); setRevision(value => value + 1);
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Perubahan gagal disimpan.'); }
    finally { setBusy(false); }
  }

  async function action(path: string, body?: unknown, success = 'Tindakan berhasil diproses.') {
    setBusy(true); setError(''); setNotice('');
    try {
      await apiPost(path, body);
      setNotice(success); setResetTarget(null); setNewPassword(''); setRevision(value => value + 1);
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Tindakan gagal diproses.'); }
    finally { setBusy(false); }
  }

  return <section className="management owner-admin-management" aria-labelledby="owner-admin-title">
    <Group justify="space-between" align="flex-end" mb="md">
      <div><Text className="eyebrow">OWNER CONSOLE · AKSES TERBATAS</Text><Title order={2} id="owner-admin-title">Manajemen Admin</Title>
        <Text c="dimmed" size="sm" mt={4}>Kelola akun Administrator LES. Menu ini hanya tersedia untuk Owner.</Text></div>
      <Button onClick={() => { setForm(emptyForm); setCreateOpen(true); }}>Tambah Admin</Button>
    </Group>
    <Alert color="blue" title="Batas kewenangan" mb="md">Owner dapat membuat, mengubah identitas, mengatur ulang password, mencabut sesi, dan menonaktifkan Admin. Akun Owner tidak ditampilkan dan tidak dapat diubah dari halaman ini. Penghapusan permanen tersedia hanya jika tidak ada relasi data operasional yang mengunci akun; jika masih ada referensi, nonaktifkan akun agar histori tetap utuh.</Alert>
    {error && <Alert color="red" role="alert" mb="md">{error}{' '}<Button variant="subtle" size="compact-sm" onClick={() => setRevision(value => value + 1)}>Coba lagi</Button></Alert>}
    {notice && <Alert color="green" role="status" mb="md">{notice}</Alert>}
    <Card withBorder radius="md">
      <Group justify="space-between" mb="sm"><Title order={3} size="md">Akun Administrator</Title><Badge variant="light">{admins.length} akun</Badge></Group>
      {loading ? <Text role="status">Memuat daftar Admin…</Text> : admins.length === 0 ? <Stack gap="xs" py="lg">
        <Text fw={600}>Belum ada akun Admin</Text><Text size="sm" c="dimmed">Buat akun Administrator setelah bootstrap Owner selesai dan Anda berhasil masuk sebagai Owner.</Text>
        <Group><Button onClick={() => { setForm(emptyForm); setCreateOpen(true); }}>Buat Admin pertama</Button></Group>
      </Stack> : <Table.ScrollContainer minWidth={760}>
        <Table striped highlightOnHover aria-label="Daftar akun Admin">
          <Table.Thead><Table.Tr><Table.Th>Nama</Table.Th><Table.Th>Email</Table.Th><Table.Th>Status</Table.Th><Table.Th>Dibuat</Table.Th><Table.Th>Aksi</Table.Th></Table.Tr></Table.Thead>
          <Table.Tbody>{admins.map(admin => <Table.Tr key={admin.id}>
            <Table.Td fw={600}>{admin.full_name}</Table.Td><Table.Td>{admin.email}</Table.Td>
            <Table.Td><Badge color={admin.is_active ? 'green' : 'gray'}>{admin.is_active ? 'Aktif' : 'Nonaktif'}</Badge></Table.Td>
            <Table.Td>{new Date(admin.created_at).toLocaleDateString('id-ID')}</Table.Td>
            <Table.Td><Group gap="xs" wrap="wrap">
              <Button size="compact-xs" variant="light" onClick={() => startEdit(admin)}>Edit</Button>
              <Button size="compact-xs" variant="default" onClick={() => { setResetTarget(admin); setNewPassword(''); }}>Reset password</Button>
              <Button size="compact-xs" variant="default" disabled={busy} onClick={() => void action('/api/owner/admins/' + encodeURIComponent(admin.id) + '/revoke-sessions', undefined, 'Seluruh sesi Admin dicabut.')}>Cabut sesi</Button>
              {admin.is_active
                ? <Button size="compact-xs" color="red" variant="light" disabled={busy} onClick={() => { if (window.confirm('Nonaktifkan ' + admin.full_name + '? Sesi aktif akan dicabut dan akun tidak dapat login.')) void action('/api/owner/admins/' + encodeURIComponent(admin.id) + '/deactivate', undefined, 'Admin dinonaktifkan dan sesi dicabut.'); }}>Nonaktifkan</Button>
                : <Button size="compact-xs" color="green" variant="light" disabled={busy} onClick={() => void action('/api/owner/admins/' + encodeURIComponent(admin.id) + '/reactivate', undefined, 'Admin diaktifkan kembali.')}>Aktifkan</Button>}
              <Button size="compact-xs" color="red" variant="subtle" disabled={busy} onClick={() => {
                if (!window.confirm('Hapus permanen akun ' + admin.full_name + '? Penghapusan hanya berhasil jika tidak ada data operasional yang masih merujuk akun ini.')) return;
                setBusy(true); setError(''); setNotice('');
                void apiDelete('/api/owner/admins/' + encodeURIComponent(admin.id))
                  .then(() => { setNotice('Akun Admin dihapus permanen.'); setRevision(value => value + 1); })
                  .catch(cause => setError(cause instanceof Error ? cause.message : 'Akun Admin gagal dihapus.'))
                  .finally(() => setBusy(false));
              }}>Hapus permanen</Button>
            </Group></Table.Td>
          </Table.Tr>)}</Table.Tbody>
        </Table>
      </Table.ScrollContainer>}
    </Card>

    <Modal opened={createOpen} onClose={() => setCreateOpen(false)} title="Buat akun Admin" centered>
      <form onSubmit={createAdmin}><Stack>
        <TextInput label="Nama lengkap" value={form.fullName} onChange={event => setForm(value => ({ ...value, fullName: event.currentTarget.value }))} required maxLength={160} />
        <div className="mantine-InputWrapper-root"><label className="mantine-InputWrapper-label" htmlFor="owner-admin-create-email">Email login</label><input className="mantine-Input-input" id="owner-admin-create-email" name="email" aria-label="Email login" type="email" autoComplete="off" value={form.email} onChange={event => setForm(value => ({ ...value, email: event.currentTarget.value }))} required maxLength={254} /></div>
        <PasswordInput label="Password sementara" description="Minimal 12 karakter. Sampaikan melalui kanal aman, bukan audit log." autoComplete="new-password" value={form.password} onChange={event => setForm(value => ({ ...value, password: event.currentTarget.value }))} minLength={12} required />
        <Group justify="flex-end"><Button variant="default" onClick={() => setCreateOpen(false)}>Batal</Button><Button type="submit" loading={busy}>Buat Admin</Button></Group>
      </Stack></form>
    </Modal>

    <Modal opened={Boolean(editing)} onClose={() => setEditing(null)} title="Ubah identitas Admin" centered>
      <form onSubmit={saveEdit}><Stack>
        <TextInput label="Nama lengkap" value={form.fullName} onChange={event => setForm(value => ({ ...value, fullName: event.currentTarget.value }))} required maxLength={160} />
        <div className="mantine-InputWrapper-root"><label className="mantine-InputWrapper-label" htmlFor="owner-admin-edit-email">Email login</label><input className="mantine-Input-input" id="owner-admin-edit-email" name="email" aria-label="Email login" type="email" value={form.email} onChange={event => setForm(value => ({ ...value, email: event.currentTarget.value }))} required maxLength={254} /></div>
        <Group justify="flex-end"><Button variant="default" onClick={() => setEditing(null)}>Batal</Button><Button type="submit" loading={busy}>Simpan perubahan</Button></Group>
      </Stack></form>
    </Modal>

    <Modal opened={Boolean(resetTarget)} onClose={() => setResetTarget(null)} title="Reset password Admin" centered>
      <Stack>
        <Text size="sm">Password baru untuk <b>{resetTarget?.full_name}</b>. Sesi aktif akan dicabut setelah reset.</Text>
        <PasswordInput label="Password baru" autoComplete="new-password" value={newPassword} onChange={event => setNewPassword(event.currentTarget.value)} minLength={12} />
        <Group justify="flex-end"><Button variant="default" onClick={() => setResetTarget(null)}>Batal</Button><Button loading={busy} disabled={newPassword.length < 12 || !resetTarget} onClick={() => resetTarget && void action('/api/owner/admins/' + encodeURIComponent(resetTarget.id) + '/password', { password: newPassword }, 'Password direset dan sesi lama dicabut.')}>Simpan password baru</Button></Group>
      </Stack>
    </Modal>
  </section>;
}

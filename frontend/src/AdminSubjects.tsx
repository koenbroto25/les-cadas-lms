import { useEffect, useState, type FormEvent } from 'react';
import { Alert, Button, Select, Table, TextInput } from '@mantine/core';

type Subject = { id: string; code: string; name: string; school_level: 'SD' | 'SMP' | 'TKA'; is_active: boolean };
type ClassItem = { id: string; name: string; school_level: string; grade: number; academic_year: string };
async function api<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, { credentials: 'same-origin', ...init, headers: { ...(init?.headers ?? {}), ...(init?.body ? { 'Content-Type': 'application/json' } : {}) } });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error ?? 'Permintaan tidak dapat diproses.');
  return data as T;
}
export default function AdminSubjects() {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [classes, setClasses] = useState<ClassItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [editingId, setEditingId] = useState('');
  async function load() {
    setLoading(true); setError('');
    try {
      const [subjectData, classData] = await Promise.all([
        api<{ subjects: Subject[] }>('/api/admin/subjects'),
        api<{ classes: ClassItem[] }>('/api/admin/classes'),
      ]);
      setSubjects(subjectData.subjects); setClasses(classData.classes);
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Gagal memuat katalog.'); }
    finally { setLoading(false); }
  }
  useEffect(() => { void load(); }, []);
  async function toggleSubject(subject: Subject) {
    setBusy(true); setError(''); setSuccess('');
    try {
      await api('/api/admin/subjects/' + subject.id, { method: 'PATCH', body: JSON.stringify({ isActive: !subject.is_active }) });
      setSuccess('Status mata pelajaran diperbarui.'); await load();
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Gagal memperbarui status mata pelajaran.'); }
    finally { setBusy(false); }
  }
  async function createSubject(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError(''); setSuccess('');
    const form = new FormData(event.currentTarget);
    try {
      await api('/api/admin/subjects', { method: 'POST', body: JSON.stringify({ code: form.get('code'), name: form.get('name'), schoolLevel: form.get('schoolLevel') }) });
      event.currentTarget.reset(); setSuccess('Mata pelajaran berhasil ditambahkan.'); await load();
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Gagal menambah mata pelajaran.'); }
    finally { setBusy(false); }
  }
  async function renameSubject(event: FormEvent<HTMLFormElement>, subject: Subject) {
    event.preventDefault(); setBusy(true); setError(''); setSuccess('');
    const form = new FormData(event.currentTarget);
    try {
      await api('/api/admin/subjects/' + subject.id, { method: 'PATCH', body: JSON.stringify({ name: form.get('name') }) });
      setEditingId(''); setSuccess('Nama mata pelajaran diperbarui.'); await load();
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Gagal mengubah nama mata pelajaran.'); }
    finally { setBusy(false); }
  }
  async function assignSubject(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError(''); setSuccess('');
    const form = new FormData(event.currentTarget);
    try {
      await api('/api/admin/classes/' + String(form.get('classId')) + '/subjects', { method: 'POST', body: JSON.stringify({ subjectId: form.get('subjectId') }) });
      setSuccess('Mata pelajaran berhasil ditautkan ke kelas.');
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Gagal menautkan mata pelajaran.'); }
    finally { setBusy(false); }
  }
  return <section className="management">
    <div className="section-heading"><div><p className="eyebrow">KATALOG AKADEMIK</p><h2>Mata pelajaran</h2></div><span className="data-note">Katalog terhubung ke API</span></div>
    {error && <Alert color="red" title="Permintaan belum berhasil" role="alert" mb="md">{error}</Alert>}
    {success && <Alert color="green" title="Berhasil" role="status" mb="md">{success}</Alert>}
    <form className="management-form" onSubmit={createSubject}>
      <h3>Tambah mata pelajaran</h3>
      <div className="form-grid">
        <TextInput label="Kode" name="code" required minLength={2} maxLength={24} pattern="[A-Za-z0-9_-]+" placeholder="MAT-SD"/>
        <TextInput label="Nama" name="name" required minLength={2} maxLength={120} placeholder="Matematika"/>
        <Select label="Jenjang" name="schoolLevel" data={['SD', 'SMP', 'TKA']} defaultValue="SD" allowDeselect={false}/>
      </div>
      <Button type="submit" className="primary-button compact" loading={busy}>Tambah katalog</Button>
    </form>
    <form className="management-form" onSubmit={assignSubject}>
      <h3>Tautkan mata pelajaran ke kelas</h3>
      <div className="form-grid">
        <Select label="Kelas" name="classId" required placeholder="Pilih kelas" data={classes.map(item => ({
          value: item.id, label: item.name + ' · ' + item.school_level + ' ' + item.grade + ' · ' + item.academic_year,
        }))} searchable nothingFoundMessage="Kelas tidak ditemukan"/>
        <Select label="Mata pelajaran" name="subjectId" required placeholder="Pilih mata pelajaran" data={subjects.filter(subject => subject.is_active).map(item => ({
          value: item.id, label: item.name + ' (' + item.school_level + ')',
        }))} searchable nothingFoundMessage="Mata pelajaran tidak ditemukan"/>
      </div>
      <Button type="submit" className="primary-button compact" loading={busy} disabled={classes.length === 0 || subjects.every(subject => !subject.is_active)}>Tautkan ke kelas</Button>
    </form>
    <div className="management-table-wrap">
      <Table.ScrollContainer minWidth={720}>
        <Table striped highlightOnHover aria-label="Katalog mata pelajaran">
          <Table.Thead><Table.Tr><Table.Th scope="col">Kode</Table.Th><Table.Th scope="col">Mata pelajaran</Table.Th><Table.Th scope="col">Jenjang</Table.Th><Table.Th scope="col">Status</Table.Th><Table.Th scope="col">Aksi</Table.Th></Table.Tr></Table.Thead>
          <Table.Tbody>
            {loading ? <Table.Tr><Table.Td colSpan={5}>Memuat katalog...</Table.Td></Table.Tr>
              : subjects.map(item => <Table.Tr key={item.id}>
                <Table.Td>{item.code}</Table.Td>
                <Table.Td>{editingId === item.id
                  ? <form onSubmit={event => void renameSubject(event, item)}>
                    <TextInput aria-label={`Nama mata pelajaran ${item.code}`} name="name" defaultValue={item.name} required minLength={2} maxLength={120}/>
                    <Button type="submit" variant="subtle" size="compact-sm" loading={busy}>Simpan</Button>
                    <Button type="button" variant="subtle" size="compact-sm" onClick={() => setEditingId('')}>Batal</Button>
                  </form> : item.name}</Table.Td>
                <Table.Td>{item.school_level}</Table.Td><Table.Td>{item.is_active ? 'Aktif' : 'Nonaktif'}</Table.Td>
                <Table.Td>
                  <Button type="button" variant="subtle" size="compact-sm" disabled={busy} onClick={() => setEditingId(item.id)}>Edit nama</Button>
                  <Button type="button" variant="subtle" size="compact-sm" disabled={busy} onClick={() => void toggleSubject(item)}>{item.is_active ? 'Nonaktifkan' : 'Aktifkan'}</Button>
                </Table.Td>
              </Table.Tr>)}
            {!loading && subjects.length === 0 && <Table.Tr><Table.Td colSpan={5}>Katalog masih kosong. Tambahkan mata pelajaran pertama.</Table.Td></Table.Tr>}
          </Table.Tbody>
        </Table>
      </Table.ScrollContainer>
    </div>
  </section>;
}

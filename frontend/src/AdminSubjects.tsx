import { useEffect, useState, type FormEvent } from 'react';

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
    {error && <p className="management-alert error" role="alert">{error}</p>}
    {success && <p className="management-alert success" role="status">{success}</p>}
    <form className="management-form" onSubmit={createSubject}>
      <h3>Tambah mata pelajaran</h3>
      <div className="form-grid">
        <label>Kode<input name="code" required minLength={2} maxLength={24} pattern="[A-Za-z0-9_-]+" placeholder="MAT-SD"/></label>
        <label>Nama<input name="name" required minLength={2} maxLength={120} placeholder="Matematika"/></label>
        <label>Jenjang<select name="schoolLevel" defaultValue="SD"><option value="SD">SD</option><option value="SMP">SMP</option><option value="TKA">TKA</option></select></label>
      </div>
      <button className="primary-button compact" disabled={busy}>Tambah katalog</button>
    </form>
    <form className="management-form" onSubmit={assignSubject}>
      <h3>Tautkan mata pelajaran ke kelas</h3>
      <div className="form-grid">
        <label>Kelas<select name="classId" required defaultValue=""><option value="" disabled>Pilih kelas</option>{classes.map(item=><option key={item.id} value={item.id}>{item.name} · {item.school_level} {item.grade} · {item.academic_year}</option>)}</select></label>
        <label>Mata pelajaran<select name="subjectId" required defaultValue=""><option value="" disabled>Pilih mata pelajaran</option>{subjects.filter(subject=>subject.is_active).map(item=><option key={item.id} value={item.id}>{item.name} ({item.school_level})</option>)}</select></label>
      </div>
      <button className="primary-button compact" disabled={busy || classes.length===0 || subjects.length===0}>Tautkan ke kelas</button>
    </form>
    <div className="management-table-wrap"><table className="management-table"><thead><tr><th>Kode</th><th>Mata pelajaran</th><th>Jenjang</th><th>Status</th><th>Aksi</th></tr></thead><tbody>
      {loading ? <tr><td colSpan={5}>Memuat katalog...</td></tr> : subjects.map(item=><tr key={item.id}><td>{item.code}</td><td>{editingId===item.id?<form onSubmit={event=>void renameSubject(event,item)}><input aria-label={`Nama mata pelajaran ${item.code}`} name="name" defaultValue={item.name} required minLength={2} maxLength={120}/><button className="text-button" disabled={busy}>Simpan</button><button type="button" className="text-button" onClick={()=>setEditingId('')}>Batal</button></form>:item.name}</td><td>{item.school_level}</td><td>{item.is_active?'Aktif':'Nonaktif'}</td><td><button className="text-button" disabled={busy} onClick={()=>setEditingId(item.id)}>Edit nama</button><button className="text-button" disabled={busy} onClick={()=>void toggleSubject(item)}>{item.is_active?'Nonaktifkan':'Aktifkan'}</button></td></tr>)}
      {!loading && subjects.length===0 && <tr><td colSpan={5}>Katalog masih kosong. Tambahkan mata pelajaran pertama.</td></tr>}
    </tbody></table></div>
  </section>;
}

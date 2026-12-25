import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import PasswordInput from './PasswordInput';

type Section = 'users' | 'classes';
type AdminUser = { id: string; email: string; full_name: string; role: 'admin' | 'teacher' | 'student' | 'guardian'; is_active: boolean; created_at: string };
type PageInfo = { page: number; pageSize: number; total: number; totalPages: number };
type AdminClass = { id: string; name: string; school_level: 'SD' | 'SMP'; grade: number; academic_year: string; description: string | null; is_active: boolean; student_count: number; teachers: { id: string; fullName: string }[]; students: { id: string; fullName: string; status: 'active' | 'suspended' | 'completed' }[] };

async function api<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, { credentials: 'same-origin', ...init, headers: { ...(init?.headers ?? {}), ...(init?.body ? { 'Content-Type': 'application/json' } : {}) } });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error ?? 'Permintaan tidak dapat diproses.');
  return data as T;
}

export default function AdminManagement({ section }: { section: Section }) {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [classes, setClasses] = useState<AdminClass[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pageInfo, setPageInfo] = useState<PageInfo>({ page: 1, pageSize: 50, total: 0, totalPages: 1 });
  const [editingClassId, setEditingClassId] = useState('');
  const [tutorSearch, setTutorSearch] = useState('');
  const [studentSearch, setStudentSearch] = useState('');
  const [tutors, setTutors] = useState<AdminUser[]>([]);
  const [students, setStudents] = useState<AdminUser[]>([]);
  const [guardians, setGuardians] = useState<AdminUser[]>([]);
  const [invitationToken, setInvitationToken] = useState('');
  const [accountOptionsRetry, setAccountOptionsRetry] = useState(0);
  const loadRequestId = useRef(0);

  const load = useCallback(async () => {
    const requestId = ++loadRequestId.current;
    setLoading(true); setError('');
    const query = new URLSearchParams({ page: String(page), pageSize: '50', search });
    try {
      if (section === 'users') {
        const data = await api<{ users: AdminUser[]; pagination: PageInfo }>('/api/admin/users?' + query.toString());
        if (requestId !== loadRequestId.current) return;
        setUsers(data.users); setPageInfo(data.pagination);
      } else {
        const classData = await api<{ classes: AdminClass[]; pagination: PageInfo }>('/api/admin/classes?' + query.toString());
        if (requestId !== loadRequestId.current) return;
        setClasses(classData.classes); setPageInfo(classData.pagination);
      }
    } catch (cause) {
      if (requestId === loadRequestId.current) setError(cause instanceof Error ? cause.message : 'Gagal memuat data.');
    } finally {
      if (requestId === loadRequestId.current) setLoading(false);
    }
  }, [section, page, search]);

  useEffect(() => { void load(); }, [load]);

  useEffect(() => {
    if (section !== 'users') return;
    let current = true;
    const guardianQuery = new URLSearchParams({ page: '1', pageSize: '100', role: 'guardian', isActive: 'true' });
    const studentQuery = new URLSearchParams({ page: '1', pageSize: '100', role: 'student', isActive: 'true' });
    Promise.all([
      api<{ users: AdminUser[] }>('/api/admin/users?' + guardianQuery.toString()),
      api<{ users: AdminUser[] }>('/api/admin/users?' + studentQuery.toString()),
    ]).then(([guardianData, studentData]) => {
      if (current) { setGuardians(guardianData.users); setStudents(studentData.users); }
    }).catch(cause => { if (current) setError(cause instanceof Error ? cause.message : 'Gagal memuat akun wali dan siswa.'); });
    return () => { current = false; };
  }, [section, accountOptionsRetry]);

  useEffect(() => {
    if (section !== 'classes') return;
    let current = true;
    const teacherQuery = new URLSearchParams({ page: '1', pageSize: '100', role: 'teacher', isActive: 'true', search: tutorSearch });
    const studentQuery = new URLSearchParams({ page: '1', pageSize: '100', role: 'student', isActive: 'true', search: studentSearch });
    Promise.all([
      api<{ users: AdminUser[] }>('/api/admin/users?' + teacherQuery.toString()),
      api<{ users: AdminUser[] }>('/api/admin/users?' + studentQuery.toString()),
    ]).then(([teacherData, studentData]) => {
      if (current) { setTutors(teacherData.users); setStudents(studentData.users); }
    }).catch(cause => { if (current) setError(cause instanceof Error ? cause.message : 'Gagal mencari akun penugasan.'); });
    return () => { current = false; };
  }, [section, tutorSearch, studentSearch]);

  async function createUser(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError(''); setSuccess('');
    const target = event.currentTarget;
    const form = new FormData(target);
    try {
      await api('/api/admin/users', { method: 'POST', body: JSON.stringify({
        fullName: form.get('fullName'), email: form.get('email'), password: form.get('password'), role: form.get('role'),
      }) });
      target.reset(); setSuccess('Akun berhasil dibuat.'); await load(); setAccountOptionsRetry(value => value + 1);
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Gagal membuat akun.'); }
    finally { setBusy(false); }
  }

  async function createGuardianInvitation(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError(''); setSuccess(''); setInvitationToken('');
    const target = event.currentTarget;
    const form = new FormData(target);
    try {
      const result = await api<{ invitationToken: string; expiresAt: string }>('/api/admin/guardians/' + String(form.get('guardianId')) + '/invitations', {
        method: 'POST',
        body: JSON.stringify({ studentId: form.get('studentId'), guardianConsentConfirmed: form.get('guardianConsentConfirmed') === 'on' }),
      });
      setInvitationToken(result.invitationToken);
      setSuccess('Undangan dibuat. Token hanya ditampilkan pada sesi ini; salin dan kirim melalui kanal aman.');
      target.reset();
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : '';
      setError(message === 'link_already_exists'
        ? 'Tautan masih aktif atau undangan masih berlaku. Token baru hanya dapat diterbitkan setelah tautan dicabut atau undangan kedaluwarsa dan verifikasi diperbarui.'
        : 'Undangan belum dapat dibuat.');
    }
    finally { setBusy(false); }
  }

  async function updateUser(user: AdminUser) {
    setBusy(true); setError(''); setSuccess('');
    try {
      await api('/api/admin/users/' + user.id, { method: 'PATCH', body: JSON.stringify({ isActive: !user.is_active }) });
      setSuccess('Status akun diperbarui.'); await load();
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Gagal memperbarui akun.'); }
    finally { setBusy(false); }
  }

  async function resetPassword(event: FormEvent<HTMLFormElement>, user: AdminUser) {
    event.preventDefault(); setBusy(true); setError(''); setSuccess('');
    const form = event.currentTarget;
    const data = new FormData(form);
    try {
      await api('/api/admin/users/' + user.id, { method: 'PATCH', body: JSON.stringify({ password: data.get('password') }) });
      form.reset();
      setSuccess('Password diperbarui dan seluruh sesi akun lama dicabut.');
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Gagal memperbarui password.'); }
    finally { setBusy(false); }
  }

  async function createClass(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError(''); setSuccess('');
    const target = event.currentTarget;
    const form = new FormData(target);
    try {
      await api('/api/admin/classes', { method: 'POST', body: JSON.stringify({
        name: form.get('name'), schoolLevel: form.get('schoolLevel'), grade: Number(form.get('grade')),
        academicYear: form.get('academicYear'), description: form.get('description'),
      }) });
      target.reset(); setSuccess('Kelas berhasil dibuat.'); await load();
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Gagal membuat kelas.'); }
    finally { setBusy(false); }
  }

  async function toggleClass(item: AdminClass) {
    setBusy(true); setError(''); setSuccess('');
    try {
      await api('/api/admin/classes/' + item.id, { method: 'PATCH', body: JSON.stringify({ isActive: !item.is_active }) });
      setSuccess('Status kelas diperbarui.'); await load();
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Gagal memperbarui kelas.'); }
    finally { setBusy(false); }
  }

  async function updateClass(event: FormEvent<HTMLFormElement>, item: AdminClass) {
    event.preventDefault(); setBusy(true); setError(''); setSuccess('');
    const form = new FormData(event.currentTarget);
    try {
      await api('/api/admin/classes/' + item.id, { method: 'PATCH', body: JSON.stringify({ name: form.get('name'), description: form.get('description') }) });
      setEditingClassId(''); setSuccess('Metadata kelas diperbarui.'); await load();
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Gagal memperbarui metadata kelas.'); }
    finally { setBusy(false); }
  }

  async function addMember(event: FormEvent<HTMLFormElement>, classId: string, kind: 'teachers' | 'students') {
    event.preventDefault(); setBusy(true); setError(''); setSuccess('');
    const form = new FormData(event.currentTarget);
    const idKey = kind === 'teachers' ? 'teacherId' : 'studentId';
    try {
      await api('/api/admin/classes/' + classId + '/' + kind, { method: 'POST', body: JSON.stringify({ [idKey]: form.get(idKey) }) });
      setSuccess(kind === 'teachers' ? 'Tutor ditetapkan ke kelas.' : 'Siswa berhasil didaftarkan.'); await load();
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Gagal memperbarui kelas.'); }
    finally { setBusy(false); }
  }

  async function removeTeacher(classId: string, teacherId: string) {
    setBusy(true); setError(''); setSuccess('');
    try {
      await api('/api/admin/classes/' + classId + '/teachers/' + teacherId, { method: 'DELETE' });
      setSuccess('Penugasan tutor dilepas.'); await load();
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Gagal melepas tutor.'); }
    finally { setBusy(false); }
  }

  async function updateEnrollment(classId: string, studentId: string, status: 'active' | 'suspended' | 'completed') {
    setBusy(true); setError(''); setSuccess('');
    try {
      await api('/api/admin/classes/' + classId + '/students/' + studentId, { method: 'PATCH', body: JSON.stringify({ status }) });
      setSuccess('Status pendaftaran siswa diperbarui.'); await load();
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Gagal memperbarui pendaftaran.'); }
    finally { setBusy(false); }
  }

  return <section className="management">
    <div className="section-heading"><div><p className="eyebrow">ADMINISTRASI</p><h2>{section === 'users' ? 'Pengelolaan pengguna' : 'Pengelolaan kelas'}</h2></div><span className="data-note">Terhubung ke API</span></div>
    {error && <p className="management-alert error" role="alert">{error} <button type="button" className="text-button" onClick={()=>void load()}>Coba lagi</button></p>}
    {success && <p className="management-alert success" role="status">{success}</p>}
    <form className="management-form" onSubmit={event=>{event.preventDefault();setPage(1);void load();}}><label>Cari {section === 'users' ? 'pengguna' : 'kelas'}<input value={search} onChange={event=>{setSearch(event.target.value);setPage(1);}} placeholder={section === 'users' ? 'Nama atau email' : 'Nama kelas atau tahun ajaran'} maxLength={120}/></label></form>
    {section === 'users' ? <>
      <form className="management-form" onSubmit={createUser}>
        <h3>Tambah akun Tutor, Siswa, atau Wali</h3>
        <div className="form-grid">
          <label>Nama lengkap<input name="fullName" required minLength={2} maxLength={160}/></label>
          <label>Email<input name="email" type="email" required maxLength={254}/></label>
          <div className="password-field"><label htmlFor="new-user-password">Password awal</label><PasswordInput id="new-user-password" name="password" required minLength={12} maxLength={256} autoComplete="new-password"/></div>
          <label>Peran<select name="role" defaultValue="teacher"><option value="teacher">Tutor</option><option value="student">Siswa</option><option value="guardian">Wali siswa</option></select></label>
        </div>
        <button className="primary-button compact" disabled={busy}>{busy ? 'Memproses...' : 'Buat akun'}</button>
      </form>
      <form className="management-form" onSubmit={createGuardianInvitation}>
        <h3>Undang wali untuk menautkan siswa</h3>
        <p className="management-empty">Verifikasi identitas dan kewenangan wali terlebih dahulu. Wali juga harus masuk ke akunnya dan menerima token secara eksplisit.</p>
        <div className="form-grid">
          <label>Akun wali aktif<select name="guardianId" required defaultValue=""><option value="" disabled>Pilih wali</option>{guardians.map(item => <option key={item.id} value={item.id}>{item.full_name} · {item.email}</option>)}</select></label>
          <label>Akun siswa aktif<select name="studentId" required defaultValue=""><option value="" disabled>Pilih siswa</option>{students.map(item => <option key={item.id} value={item.id}>{item.full_name} · {item.email}</option>)}</select></label>
          <label className="wide guardian-consent-check"><input type="checkbox" name="guardianConsentConfirmed" required/> Saya telah memverifikasi identitas dan kewenangan wali serta memperoleh persetujuan awal untuk mengirim undangan.</label>
        </div>
        <button className="primary-button compact" disabled={busy || guardians.length === 0 || students.length === 0}>{busy ? 'Membuat undangan...' : 'Buat token undangan'}</button>
        {invitationToken && <div className="guardian-invitation-token" role="status"><b>Token undangan — tampil sekali</b><code>{invitationToken}</code><button type="button" className="text-button" onClick={() => void navigator.clipboard?.writeText(invitationToken)}>Salin token</button><small>Token berlaku tujuh hari. Berikan hanya kepada wali yang telah diverifikasi.</small></div>}
        {guardians.length === 0 && <p className="management-empty">Buat akun dengan peran Wali siswa terlebih dahulu.</p>}
      </form>
      <div className="management-table-wrap"><table className="management-table"><thead><tr><th>Nama</th><th>Email</th><th>Peran</th><th>Status</th><th>Aksi</th></tr></thead><tbody>
        {loading ? <tr><td colSpan={5}>Memuat data...</td></tr> : users.map(user=><tr key={user.id}><td>{user.full_name}</td><td>{user.email}</td><td>{user.role === 'teacher' ? 'Tutor' : user.role === 'student' ? 'Siswa' : user.role === 'guardian' ? 'Wali siswa' : 'Admin'}</td><td><span className={user.is_active ? 'status-active' : 'status-inactive'}>{user.is_active ? 'Aktif' : 'Nonaktif'}</span></td><td>{user.role !== 'admin' && <><button className="text-button" disabled={busy} onClick={()=>void updateUser(user)}>{user.is_active ? 'Nonaktifkan' : 'Aktifkan'}</button><form onSubmit={event=>void resetPassword(event,user)}><PasswordInput aria-label={`Password baru untuk ${user.full_name}`} name="password" minLength={12} maxLength={256} autoComplete="new-password" placeholder="Password baru" required/><button className="text-button" disabled={busy}>Reset password</button></form></>}</td></tr>)}
        {!loading && users.length === 0 && <tr><td colSpan={5}>Belum ada akun. Tambahkan tutor atau siswa pertama.</td></tr>}
      </tbody></table></div>
      <div className="list-pagination"><span>{pageInfo.total} pengguna · halaman {pageInfo.page} dari {pageInfo.totalPages}</span><button className="text-button" disabled={loading||page<=1} onClick={()=>setPage(value=>Math.max(1,value-1))}>Sebelumnya</button><button className="text-button" disabled={loading||page>=pageInfo.totalPages} onClick={()=>setPage(value=>value+1)}>Berikutnya</button></div>
    </> : <>
      <form className="management-form" onSubmit={createClass}>
        <h3>Buat kelas baru</h3>
        <div className="form-grid">
          <label>Nama kelas<input name="name" required minLength={2} maxLength={120} placeholder="Contoh: Matematika SD 5A"/></label>
          <label>Jenjang<select name="schoolLevel" defaultValue="SD"><option value="SD">SD</option><option value="SMP">SMP</option></select></label>
          <label>Kelas/tingkat<input name="grade" type="number" min={1} max={9} required defaultValue={5}/></label>
          <label>Tahun ajaran<input name="academicYear" required pattern="\d{4}/\d{4}" placeholder="2026/2027"/></label>
          <label className="wide">Keterangan<input name="description" maxLength={1000}/></label>
        </div>
        <button className="primary-button compact" disabled={busy}>{busy ? 'Memproses...' : 'Buat kelas'}</button>
      </form>
      <div className="form-grid assignment-search"><label>Cari tutor aktif<input value={tutorSearch} onChange={event=>setTutorSearch(event.target.value)} maxLength={120} placeholder="Nama atau email tutor"/></label><label>Cari siswa aktif<input value={studentSearch} onChange={event=>setStudentSearch(event.target.value)} maxLength={120} placeholder="Nama atau email siswa"/></label></div>
      <div className="class-list">
        {loading ? <p>Memuat kelas...</p> : classes.map(item=><article className="class-admin-card" key={item.id}>
          <div className="class-admin-heading"><div><b>{item.name}</b><small>{item.school_level} · Kelas {item.grade} · {item.academic_year} · {item.is_active ? 'Aktif' : 'Nonaktif'}</small></div><span>{item.student_count} siswa</span></div>
          {editingClassId===item.id ? <form className="management-form" onSubmit={event=>void updateClass(event,item)}><label>Nama kelas<input name="name" defaultValue={item.name} required minLength={2} maxLength={120}/></label><label>Keterangan<input name="description" defaultValue={item.description??''} maxLength={1000}/></label><button className="primary-button compact" disabled={busy}>Simpan perubahan</button><button type="button" className="text-button" onClick={()=>setEditingClassId('')}>Batal</button></form> : <button className="text-button" disabled={busy} onClick={()=>setEditingClassId(item.id)}>Edit metadata</button>}
          <button className="text-button" disabled={busy} onClick={()=>void toggleClass(item)}>{item.is_active ? 'Nonaktifkan kelas' : 'Aktifkan kelas'}</button>
          <div className="class-teachers">{item.teachers.length ? item.teachers.map(teacher=><span className="class-member" key={teacher.id}><span>{teacher.fullName}</span><button className="text-button" aria-label={`Lepas tutor ${teacher.fullName}`} disabled={busy} onClick={()=>void removeTeacher(item.id,teacher.id)}>Lepas</button></span>) : 'Belum ada tutor ditetapkan'}</div>
          {item.students.length > 0 && <div className="class-enrollments"><b>Pendaftaran siswa</b>{item.students.map(student=><label key={student.id}>{student.fullName}<select aria-label={`Status siswa ${student.fullName} di ${item.name}`} value={student.status} disabled={busy} onChange={event=>void updateEnrollment(item.id,student.id,event.target.value as 'active'|'suspended'|'completed')}><option value="active">Aktif</option><option value="suspended">Ditangguhkan</option><option value="completed">Selesai</option></select></label>)}</div>}
          <div className="class-actions">
            <form onSubmit={event=>void addMember(event,item.id,'teachers')}><select name="teacherId" required defaultValue=""><option value="" disabled>Pilih tutor</option>{tutors.map(tutor=><option key={tutor.id} value={tutor.id}>{tutor.full_name}</option>)}</select><button disabled={busy || tutors.length===0}>Tetapkan tutor</button></form>
            <form onSubmit={event=>void addMember(event,item.id,'students')}><select name="studentId" required defaultValue=""><option value="" disabled>Pilih siswa</option>{students.map(student=><option key={student.id} value={student.id}>{student.full_name}</option>)}</select><button disabled={busy || students.length===0}>Daftarkan siswa</button></form>
          </div>
        </article>)}
        {!loading && classes.length===0 && <p className="management-empty">Belum ada kelas. Buat kelas pertama untuk memulai.</p>}
      </div>
      <div className="list-pagination"><span>{pageInfo.total} kelas · halaman {pageInfo.page} dari {pageInfo.totalPages}</span><button className="text-button" disabled={loading||page<=1} onClick={()=>setPage(value=>Math.max(1,value-1))}>Sebelumnya</button><button className="text-button" disabled={loading||page>=pageInfo.totalPages} onClick={()=>setPage(value=>value+1)}>Berikutnya</button></div>
    </>}
  </section>;
}

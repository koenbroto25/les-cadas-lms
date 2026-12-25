import { useEffect, useState } from 'react';

type ClassItem = { id: string; name: string; academic_year: string };
type Student = { id: string; full_name: string; email: string; enrolled_at: string };
type Result = { student_id: string; student_name: string; material_id: string; material_title: string; attempts_count: number; best_score: number | null; completed: boolean | null; last_completed_at: string | null };
async function get<T>(url: string): Promise<T> {
  const response = await fetch(url, { credentials: 'same-origin' });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error ?? 'Gagal memuat data.');
  return data as T;
}
export default function TeacherClassInsights({ mode }: { mode: 'students' | 'results' }) {
  const [classes, setClasses] = useState<ClassItem[]>([]);
  const [selected, setSelected] = useState('');
  const [students, setStudents] = useState<Student[]>([]);
  const [results, setResults] = useState<Result[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [retryKey, setRetryKey] = useState(0);
  useEffect(() => {
    let active = true;
    get<{ classes: ClassItem[] }>('/api/teacher/classes').then(data => {
      if (active) { setClasses(data.classes); setSelected(data.classes[0]?.id ?? ''); }
    }).catch(cause => active && setError(cause instanceof Error ? cause.message : 'Gagal memuat kelas.'))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [retryKey]);
  useEffect(() => {
    if (!selected) {
      setStudents([]);
      setResults([]);
      setError('');
      setLoading(false);
      return;
    }
    let active = true; setLoading(true); setError('');
    const request = mode === 'students'
      ? get<{ students: Student[] }>('/api/teacher/classes/' + selected + '/students').then(data => { if (active) setStudents(data.students); })
      : get<{ results: Result[] }>('/api/teacher/results?classId=' + encodeURIComponent(selected)).then(data => { if (active) setResults(data.results); });
    request.catch(cause => active && setError(cause instanceof Error ? cause.message : 'Gagal memuat ringkasan.'))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [mode, selected, retryKey]);
  return <section className="management">
    <div className="section-heading"><div><p className="eyebrow">RUANG TUTOR</p><h2>{mode==='students'?'Daftar siswa':'Hasil belajar'}</h2></div></div>
    {error && <p className="management-alert error" role="alert">{error} <button type="button" className="text-button" onClick={()=>setRetryKey(value=>value+1)}>Coba lagi</button></p>}
    <label className="management-form" htmlFor="teacher-class-select">Pilih kelas
      <select id="teacher-class-select" aria-label="Pilih kelas" value={selected} onChange={event=>setSelected(event.target.value)}>
        <option value="">Pilih kelas</option>{classes.map(item=><option key={item.id} value={item.id}>{item.name} · {item.academic_year}</option>)}
      </select>
    </label>
    {loading ? <p className="management-empty" role="status">Memuat data...</p>
      : classes.length === 0 ? <div className="empty-state" role="status"><div className="empty-icon" aria-hidden="true">✦</div><div><b>Belum ada kelas yang ditugaskan</b><p>Admin perlu menetapkan kelas kepada akun Tutor ini. Setelah ditugaskan, daftar siswa dan hasil belajar akan tampil di sini.</p></div></div>
      : !selected ? <div className="empty-state" role="status"><div><b>Pilih kelas untuk melanjutkan</b><p>Pilih salah satu kelas yang ditugaskan untuk melihat data siswa.</p></div></div>
      : mode==='students' ? <div className="management-table-wrap"><table className="management-table"><thead><tr><th>Nama siswa</th><th>Email</th><th>Terdaftar</th></tr></thead><tbody>{students.map(item=><tr key={item.id}><td>{item.full_name}</td><td>{item.email}</td><td>{new Date(item.enrolled_at).toLocaleDateString('id-ID')}</td></tr>)}{students.length===0&&<tr><td colSpan={3}>Belum ada siswa aktif pada kelas ini.</td></tr>}</tbody></table></div>
      : <div className="management-table-wrap"><table className="management-table"><thead><tr><th>Siswa</th><th>Materi</th><th>Percobaan</th><th>Nilai terbaik</th><th>Status</th></tr></thead><tbody>{results.map((item,index)=><tr key={item.student_id+'-'+item.material_id+'-'+index}><td>{item.student_name}</td><td>{item.material_title}</td><td>{item.attempts_count}</td><td>{item.best_score??'—'}</td><td>{item.completed?'Selesai':'Belum selesai'}</td></tr>)}{results.length===0&&<tr><td colSpan={5}>Belum ada aktivitas siswa pada kelas ini.</td></tr>}</tbody></table></div>}
  </section>;
}

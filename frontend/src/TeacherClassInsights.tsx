import { useEffect, useState } from 'react';
import { Alert, Button, Select, Table, Text } from '@mantine/core';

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
    setLoading(true);
    get<{ classes: ClassItem[] }>('/api/teacher/classes').then(data => {
      if (active) {
        setClasses(data.classes);
        setSelected(current => data.classes.some(item => item.id === current) ? current : data.classes[0]?.id ?? '');
      }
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
    let active = true;
    setLoading(true);
    setError('');
    const request = mode === 'students'
      ? get<{ students: Student[] }>('/api/teacher/classes/' + encodeURIComponent(selected) + '/students')
        .then(data => { if (active) setStudents(data.students); })
      : get<{ results: Result[] }>('/api/teacher/results?classId=' + encodeURIComponent(selected))
        .then(data => { if (active) setResults(data.results); });
    request.catch(cause => active && setError(cause instanceof Error ? cause.message : 'Gagal memuat ringkasan.'))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [mode, selected, retryKey]);

  return <section className="management">
    <div className="section-heading">
      <div><p className="eyebrow">RUANG TUTOR</p><h2>{mode === 'students' ? 'Daftar siswa' : 'Hasil belajar'}</h2></div>
    </div>
    {error && <Alert color="red" title="Data tidak dapat dimuat" role="alert" mb="md">
      {error} <Button type="button" variant="subtle" size="compact-sm" onClick={() => setRetryKey(value => value + 1)}>Coba lagi</Button>
    </Alert>}
    {classes.length > 0 && <Select
      label="Pilih kelas"
      aria-label="Pilih kelas"
      data={classes.map(item => ({ value: item.id, label: item.name + ' · ' + item.academic_year }))}
      value={selected || null}
      onChange={value => setSelected(value ?? '')}
      placeholder="Pilih kelas"
      disabled={loading && classes.length === 0}
      searchable
      nothingFoundMessage="Kelas tidak ditemukan"
      mb="md"
    />}
    {loading ? <Text className="management-empty" role="status">Memuat data...</Text>
      : classes.length === 0 ? <div className="empty-state" role="status">
        <div className="empty-icon" aria-hidden="true">✦</div>
        <div><b>Belum ada kelas yang ditugaskan</b><p>Admin perlu menetapkan kelas kepada akun Tutor ini. Setelah ditugaskan, daftar siswa dan hasil belajar akan tampil di sini.</p></div>
      </div>
      : !selected ? <div className="empty-state" role="status">
        <div><b>Pilih kelas untuk melanjutkan</b><p>Pilih salah satu kelas yang ditugaskan untuk melihat data siswa.</p></div>
      </div>
      : mode === 'students' ? <div className="management-table-wrap">
        <Table.ScrollContainer minWidth={650}>
          <Table striped highlightOnHover aria-label="Daftar siswa pada kelas terpilih">
            <Table.Thead><Table.Tr><Table.Th scope="col">Nama siswa</Table.Th><Table.Th scope="col">Email</Table.Th><Table.Th scope="col">Terdaftar</Table.Th></Table.Tr></Table.Thead>
            <Table.Tbody>
              {students.map(item => <Table.Tr key={item.id}>
                <Table.Td>{item.full_name}</Table.Td><Table.Td>{item.email}</Table.Td>
                <Table.Td>{new Date(item.enrolled_at).toLocaleDateString('id-ID')}</Table.Td>
              </Table.Tr>)}
              {students.length === 0 && <Table.Tr><Table.Td colSpan={3}>Belum ada siswa aktif pada kelas ini.</Table.Td></Table.Tr>}
            </Table.Tbody>
          </Table>
        </Table.ScrollContainer>
      </div> : <div className="management-table-wrap">
        <Table.ScrollContainer minWidth={650}>
          <Table striped highlightOnHover aria-label="Hasil belajar siswa pada kelas terpilih">
            <Table.Thead><Table.Tr><Table.Th scope="col">Siswa</Table.Th><Table.Th scope="col">Materi</Table.Th><Table.Th scope="col">Percobaan</Table.Th><Table.Th scope="col">Nilai terbaik</Table.Th><Table.Th scope="col">Status</Table.Th></Table.Tr></Table.Thead>
            <Table.Tbody>
              {results.map((item, index) => <Table.Tr key={item.student_id + '-' + item.material_id + '-' + index}>
                <Table.Td>{item.student_name}</Table.Td><Table.Td>{item.material_title}</Table.Td>
                <Table.Td>{item.attempts_count}</Table.Td><Table.Td>{item.best_score ?? '—'}</Table.Td>
                <Table.Td>{item.completed ? 'Selesai' : 'Belum selesai'}</Table.Td>
              </Table.Tr>)}
              {results.length === 0 && <Table.Tr><Table.Td colSpan={5}>Belum ada aktivitas siswa pada kelas ini.</Table.Td></Table.Tr>}
            </Table.Tbody>
          </Table>
        </Table.ScrollContainer>
      </div>}
  </section>;
}

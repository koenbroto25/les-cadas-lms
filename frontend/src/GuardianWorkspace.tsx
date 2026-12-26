import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Alert, Button, Table, Text, TextInput } from '@mantine/core';

type GuardianChild = {
  student_id: string;
  full_name: string;
  class_count: number;
  material_count: number;
  completed_count: number;
  average_score: number;
};
type ChildDetail = {
  child: { id: string; full_name: string };
  classes: { id: string; name: string; school_level: string; grade: number; academic_year: string }[];
  progress: {
    material_id: string; title: string; completion_status: string; best_score: number | null;
    attempts_count: number; last_accessed_at: string | null; completed_at: string | null;
  }[];
};

function formatActivityDate(value: string | null): string {
  if (!value) return '—';
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return '—';
  return new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'Asia/Makassar',
  }).format(date);
}

async function api<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    credentials: 'same-origin',
    ...init,
    headers: { ...(init?.headers ?? {}), ...(init?.body ? { 'Content-Type': 'application/json' } : {}) },
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error ?? 'Permintaan tidak dapat diproses.');
  return data as T;
}

export default function GuardianWorkspace() {
  const [children, setChildren] = useState<GuardianChild[]>([]);
  const [selectedId, setSelectedId] = useState('');
  const [detail, setDetail] = useState<ChildDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [token, setToken] = useState('');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [revoking, setRevoking] = useState(false);

  const loadChildren = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const result = await api<{ children: GuardianChild[] }>('/api/guardian/children');
      setChildren(result.children);
      setSelectedId(current => result.children.some(child => child.student_id === current)
        ? current : result.children[0]?.student_id ?? '');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Data anak belum dapat dimuat.');
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { void loadChildren(); }, [loadChildren]);

  useEffect(() => {
    // Clear the previous child's private progress immediately when selection changes.
    setDetail(null);
    setError('');
    if (!selectedId) { setDetailLoading(false); return; }
    let alive = true;
    setDetailLoading(true);
    api<ChildDetail>('/api/guardian/children/' + encodeURIComponent(selectedId))
      .then(value => { if (alive) setDetail(value); })
      .catch(cause => { if (alive) setError(cause instanceof Error ? cause.message : 'Detail belajar belum dapat dimuat.'); })
      .finally(() => { if (alive) setDetailLoading(false); });
    return () => { alive = false; };
  }, [selectedId]);

  async function revokeLink() {
    if (!selectedId || !window.confirm('Hentikan akses wali ke progres siswa ini?')) return;
    setRevoking(true); setError(''); setSuccess('');
    try {
      await api('/api/guardian/children/' + encodeURIComponent(selectedId), { method: 'DELETE' });
      setDetail(null);
      setSuccess('Tautan wali telah dihentikan. Akses progres anak ini tidak lagi tersedia.');
      await loadChildren();
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Tautan belum dapat dihentikan.'); }
    finally { setRevoking(false); }
  }

  async function acceptInvitation(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError(''); setSuccess('');
    try {
      const result = await api<{ child: { studentName: string } }>('/api/guardian/invitations/accept', {
        method: 'POST', body: JSON.stringify({ token: token.trim() }),
      });
      setToken('');
      setSuccess('Hubungan wali dengan ' + result.child.studentName + ' berhasil dikonfirmasi.');
      await loadChildren();
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : '';
      setError(message === 'invitation_invalid_expired_or_already_used'
        ? 'Token tidak valid, sudah digunakan, atau telah kedaluwarsa.'
        : 'Undangan belum dapat diterima.');
    } finally { setBusy(false); }
  }

  return <section className="management guardian-workspace">
    <div className="section-heading">
      <div><p className="eyebrow">PENDAMPINGAN KELUARGA</p><h2>Ruang wali siswa</h2></div>
      <span className="data-note">Akses baca saja</span>
    </div>
    <p className="management-empty">Pantau kelas dan progres belajar anak yang telah ditautkan melalui undangan resmi. Wali tidak dapat mengubah nilai, materi, atau data siswa.</p>
    {error && <Alert color="red" title="Permintaan belum berhasil" role="alert" mb="md">{error}</Alert>}
    {success && <Alert color="green" title="Informasi" role="status" mb="md">{success}</Alert>}
    <form className="management-form" onSubmit={acceptInvitation}>
      <h3>Terima undangan tautan siswa</h3>
      <TextInput id="guardian-invitation-token" label="Token undangan dari Admin" value={token}
        onChange={event => setToken(event.currentTarget.value)} minLength={32} maxLength={128}
        autoComplete="off" required placeholder="Tempel token undangan" size="md" />
      <Button type="submit" className="primary-button compact" loading={busy}
        disabled={busy || token.trim().length < 32}>Setujui tautan siswa</Button>
      <small className="management-empty">Token hanya dapat digunakan sekali dan berlaku tujuh hari sejak dibuat.</small>
    </form>
    <div className="section-heading"><div><p className="eyebrow">DAFTAR TAUTAN AKTIF</p><h2>Anak yang terhubung</h2></div>
      <Button variant="subtle" className="text-button" type="button" onClick={() => void loadChildren()} loading={loading}>Muat ulang</Button>
    </div>
    {loading ? <p className="management-empty">Memuat daftar siswa...</p> : children.length === 0
      ? <div className="empty-state"><div className="empty-icon" aria-hidden="true">✦</div><div><b>Belum ada siswa yang ditautkan</b><p>Masukkan token undangan setelah Admin melakukan verifikasi identitas dan memberikan undangan.</p></div></div>
      : <div className="class-list">
        {children.map(child => <Button variant="default" fullWidth type="button"
          className={'class-admin-card guardian-child-card' + (selectedId === child.student_id ? ' selected' : '')}
          key={child.student_id} onClick={() => setSelectedId(child.student_id)}
          aria-pressed={selectedId === child.student_id}>
          <span className="class-admin-heading"><span><b>{child.full_name}</b><small>{child.class_count} kelas · {child.material_count} materi</small></span>
            <span>{child.completed_count} selesai</span></span>
        </Button>)}
      </div>}
    {detailLoading && <Text className="management-empty" role="status">Memuat progres siswa terpilih...</Text>}
    {detail && <section className="guardian-child-detail" aria-live="polite">
      <div className="section-heading"><div><p className="eyebrow">RINGKASAN SISWA</p><h2>{detail.child.full_name}</h2></div><Button type="button" variant="subtle" className="text-button" loading={revoking}
        onClick={() => void revokeLink()}>Hentikan tautan</Button></div>
      <div className="stat-grid">
        <article className="stat-card"><span>Kelas aktif</span><strong>{detail.classes.length}</strong><small>Kelas yang diikuti</small></article>
        <article className="stat-card"><span>Materi selesai</span><strong>{detail.progress.filter(item => item.completion_status === 'completed').length}</strong><small>Dari progres yang tercatat</small></article>
        <article className="stat-card"><span>Rata-rata skor terbaik</span><strong>{detail.progress.filter(item => item.best_score !== null).length
          ? Math.round(detail.progress.reduce((sum, item) => sum + (item.best_score ?? 0), 0) / detail.progress.filter(item => item.best_score !== null).length) + '%'
          : '—'}</strong><small>Berdasarkan materi dengan skor</small></article>
      </div>
      <h3>Kelas yang diikuti</h3>
      {detail.classes.length ? <ul className="guardian-class-list">{detail.classes.map(item =>
        <li key={item.id}><b>{item.name}</b><span>{item.school_level} · Kelas {item.grade} · {item.academic_year}</span></li>)}</ul>
        : <p className="management-empty">Belum ada kelas aktif.</p>}
      <h3>Progres materi</h3>
      <div className="management-table-wrap">
        <Table.ScrollContainer minWidth={820}>
          <Table striped highlightOnHover className="management-table" aria-label="Progres materi siswa">
            <Table.Thead><Table.Tr><Table.Th scope="col">Materi</Table.Th><Table.Th scope="col">Status</Table.Th><Table.Th scope="col">Skor terbaik</Table.Th><Table.Th scope="col">Percobaan</Table.Th><Table.Th scope="col">Terakhir dibuka</Table.Th></Table.Tr></Table.Thead>
            <Table.Tbody>
              {detail.progress.map(item => <Table.Tr key={item.material_id}>
                <Table.Td>{item.title}</Table.Td>
                <Table.Td>{item.completion_status === 'completed' ? 'Selesai' : item.completion_status === 'in_progress' ? 'Berjalan' : 'Belum mulai'}</Table.Td>
                <Table.Td>{item.best_score === null ? '—' : Math.round(item.best_score) + '%'}</Table.Td>
                <Table.Td>{item.attempts_count}</Table.Td>
                <Table.Td>{formatActivityDate(item.last_accessed_at)}</Table.Td>
              </Table.Tr>)}
              {detail.progress.length === 0 && <Table.Tr><Table.Td colSpan={5}>Belum ada progres materi yang tercatat.</Table.Td></Table.Tr>}
            </Table.Tbody>
          </Table>
        </Table.ScrollContainer>
      </div>
    </section>}
  </section>;
}

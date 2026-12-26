import { useEffect, useState } from 'react';

type DashboardCard = { label: string; value: string; note: string };
type AdminUserSummary = { active_students: number; active_teachers: number };
type AdminClassSummary = { active: number };
type TeacherClassRow = { student_count: number; material_count: number };
type StudentClassRow = { published_material_count: number };
type StudentMaterialRow = { id: string };
type StudentProgressRow = { completion_status: string; attempts_count: number };
type GuardianChildRow = { student_id: string; full_name: string; class_count: number; material_count: number; completed_count: number };
import AdminManagement from './AdminManagement';
import LearningWorkspace from './LearningWorkspace';
import AdminSubjects from './AdminSubjects';
import TeacherClassInsights from './TeacherClassInsights';
import AccountSecurity from './AccountSecurity';
import AdminPortal from './AdminPortal';
import GuardianWorkspace from './GuardianWorkspace';
import OwnerWorkspace from './OwnerWorkspace';
import { AdminFinanceOperationsWorkspace, AdminFinanceWorkspace, OwnerFinanceOperationsWorkspace, OwnerFinanceWorkspace, StudentGuardianBillingWorkspace } from './FinanceWorkspace';
import { Anchor, Button, Paper, PasswordInput as MantinePasswordInput, Stack, Text, TextInput, Title } from '@mantine/core';
import BrandLogo from './BrandLogo';

type User = { id: string; email: string; fullName: string; role: 'owner' | 'admin' | 'teacher' | 'student' | 'guardian' };
type AuthState = 'loading' | 'signed_out' | 'signed_in';

const roleLabel: Record<User['role'], string> = { owner: 'Owner', admin: 'Administrator', teacher: 'Tutor', student: 'Siswa', guardian: 'Wali Siswa' };
const navItems: Record<User['role'], string[]> = {
  owner: ['Ringkasan', 'Governance', 'Keuangan', 'Audit', 'Keamanan akun'],
  admin: ['Ringkasan', 'Pengguna', 'Kelas', 'Mata pelajaran', 'Materi', 'Keuangan', 'Keamanan akun'],
  teacher: ['Ringkasan', 'Kelas saya', 'Daftar siswa', 'Materi', 'Hasil belajar', 'Keamanan akun'],
  student: ['Beranda', 'Kelas saya', 'Materi belajar', 'Progres', 'Tagihan', 'Keamanan akun'],
  guardian: ['Ringkasan', 'Anak saya', 'Tagihan', 'Keamanan akun'],
};

function Login({ onLogin }: { onLogin: (user: User) => void }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true); setError('');
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST', credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error === 'database_unavailable' ? 'Layanan login belum terhubung ke database.' : 'Email atau password tidak sesuai.');
      onLogin(data.user as User);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Tidak dapat menghubungi server.');
    } finally { setBusy(false); }
  }

  return <main className="login-page">
    <section className="login-brand">
      <BrandLogo className="login-brand-logo" />
      <p className="eyebrow">LES CADAS · BALIKPAPAN</p>
      <h1>Bukan sekadar belajar.<br/><em>Belajar menjadi lebih cerdas.</em></h1>
      <p>Ruang belajar untuk siswa, tutor, wali siswa, dan pengelola LES CADAS.</p>
      <div className="login-orbit" aria-hidden="true">✳</div>
    </section>
    <section className="login-panel">
      <Paper className="login-card cadas-login-card" radius="lg" p="xl" shadow="sm" withBorder>
        <Stack gap="md">
          <Text className="eyebrow">LEARNING SPACE</Text>
          <Title order={2}>Selamat datang</Title>
          <Text className="muted">Masuk untuk melanjutkan kegiatan belajar.</Text>
          <form onSubmit={submit} className="cadas-login-form">
            <TextInput id="email" label="Email" type="email" autoComplete="username" value={email}
              onChange={event => setEmail(event.currentTarget.value)} placeholder="nama@email.com" required maxLength={254} size="md"/>
            <MantinePasswordInput id="password" label="Password" autoComplete="current-password" value={password}
              onChange={event => setPassword(event.currentTarget.value)} placeholder="Masukkan password" required maxLength={256} size="md"
              visible={passwordVisible} onVisibilityChange={setPasswordVisible}
              visibilityToggleButtonProps={{ 'aria-label': passwordVisible ? 'Sembunyikan' : 'Tampilkan' }}/>
            {error && <Text className="form-error" role="alert">{error}</Text>}
            <Button type="submit" fullWidth loading={busy} size="md" mt="sm">Masuk ke LMS</Button>
          </form>
          <Text className="login-footnote">Akun diberikan oleh Admin LES CADAS. <Anchor href="/admin">Masuk khusus Admin</Anchor>.</Text>
        </Stack>
      </Paper>
    </section>
  </main>;
}
function Dashboard({ user, onLogout }: { user: User; onLogout: () => void }) {
  const [active, setActive] = useState(() => {
    const requested = new URLSearchParams(window.location.search).get('section');
    return requested && navItems[user.role].includes(requested) ? requested : navItems[user.role][0];
  });
  useEffect(() => {
    const restore = () => {
      const requested = new URLSearchParams(window.location.search).get('section');
      setActive(requested && navItems[user.role].includes(requested) ? requested : navItems[user.role][0]);
    };
    window.addEventListener('popstate', restore);
    return () => window.removeEventListener('popstate', restore);
  }, [user.role]);
  function navigateTo(section: string) {
    const url = new URL(window.location.href);
    if (section === navItems[user.role][0]) url.searchParams.delete('section');
    else url.searchParams.set('section', section);
    window.history.pushState({ section }, '', url);
    setActive(section);
  }
  const firstName = user.fullName.trim().split(/\s+/)[0] || 'Pengguna';
  const [cards, setCards] = useState<DashboardCard[]>([]);
  const [metricsLoading, setMetricsLoading] = useState(true);
  const [metricsError, setMetricsError] = useState('');
  const [metricsRetry, setMetricsRetry] = useState(0);

  useEffect(() => {
    let active = true;
    async function read<T>(url: string): Promise<T> {
      const response = await fetch(url, { credentials: 'same-origin' });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error ?? 'Gagal memuat ringkasan.');
      return data as T;
    }
    async function loadMetrics() {
      setMetricsLoading(true);
      setMetricsError('');
      try {
        let next: DashboardCard[];
        if (user.role === 'owner') {
          next = [];
        } else if (user.role === 'admin') {
          const [userData, classData] = await Promise.all([
            read<{ users: unknown[]; summary: AdminUserSummary }>('/api/admin/users'),
            read<{ classes: unknown[]; summary: AdminClassSummary }>('/api/admin/classes'),
          ]);
          next = [
            { label: 'Total siswa aktif', value: String(userData.summary.active_students), note: 'Akun siswa terdaftar' },
            { label: 'Tutor aktif', value: String(userData.summary.active_teachers), note: 'Akun tutor terdaftar' },
            { label: 'Kelas aktif', value: String(classData.summary.active), note: 'Kelas dalam sistem' },
          ];
        } else if (user.role === 'teacher') {
          const data = await read<{ classes: TeacherClassRow[] }>('/api/teacher/classes');
          next = [
            { label: 'Kelas saya', value: String(data.classes.length), note: 'Kelas yang ditugaskan' },
            { label: 'Siswa aktif', value: String(data.classes.reduce((sum, item) => sum + item.student_count, 0)), note: 'Total siswa pada kelas' },
            { label: 'Materi', value: String(data.classes.reduce((sum, item) => sum + item.material_count, 0)), note: 'Materi pada kelas' },
          ];
        } else if (user.role === 'student') {
          const [classData, materialData, progressData] = await Promise.all([
            read<{ classes: StudentClassRow[] }>('/api/student/classes'),
            read<{ materials: StudentMaterialRow[] }>('/api/student/materials'),
            read<{ progress: StudentProgressRow[] }>('/api/student/progress'),
          ]);
          next = [
            { label: 'Kelas saya', value: String(classData.classes.length), note: 'Kelas aktif yang diikuti' },
            { label: 'Materi belajar', value: String(materialData.materials.length), note: 'Materi yang tersedia' },
            { label: 'Materi selesai', value: String(progressData.progress.filter(item => item.completion_status === 'completed').length), note: 'Progres belajar tercatat' },
          ];
        } else {
          const data = await read<{ children: GuardianChildRow[] }>('/api/guardian/children');
          next = [
            { label: 'Anak terhubung', value: String(data.children.length), note: 'Tautan wali yang telah disetujui' },
            { label: 'Kelas aktif', value: String(data.children.reduce((sum, child) => sum + child.class_count, 0)), note: 'Total kelas seluruh anak' },
            { label: 'Materi selesai', value: String(data.children.reduce((sum, child) => sum + child.completed_count, 0)), note: 'Progres selesai tercatat' },
          ];
        }
        if (active) setCards(next);
      } catch (cause) {
        if (active) setMetricsError(cause instanceof Error ? cause.message : 'Ringkasan belum dapat dimuat.');
      } finally {
        if (active) setMetricsLoading(false);
      }
    }
    void loadMetrics();
    return () => { active = false; };
  }, [user.role, metricsRetry]);

  async function logout() {
    await fetch('/api/auth/logout', { method: 'POST', credentials: 'same-origin' }).catch(() => undefined);
    onLogout();
  }

  return <main className="app-shell">
    <aside className="sidebar"><div className="brand-lockup"><BrandLogo className="sidebar-brand-logo" /></div>
      <div className="side-caption">MENU UTAMA</div><nav aria-label="Navigasi utama">{navItems[user.role].map(item=><Button key={item} fullWidth justify="flex-start" variant={active===item?'light':'subtle'} color={active===item?'cadasNavy':'gray'} className={active===item?'nav-item active':'nav-item'} aria-current={active===item?'page':undefined} onClick={()=>navigateTo(item)}>{item}</Button>)}</nav>
      <div className="sidebar-bottom"><div className="side-avatar">{firstName.slice(0,1).toUpperCase()}</div><div className="side-user"><b>{user.fullName}</b><small>{roleLabel[user.role]}</small></div><Button className="logout-button" variant="subtle" color="white" onClick={logout} aria-label="Keluar">Keluar</Button></div>
    </aside>
    <section className="workspace"><header className="topbar"><span>LES CADAS / {active.toUpperCase()}</span><span className="topbar-role">{roleLabel[user.role]}</span></header>
      <section className="welcome"><div><p className="eyebrow">RUANG BELAJAR LES CADAS</p><h1>{user.role==='student'?'Halo,':'Selamat datang,'}<br/><em>{firstName}.</em></h1><p>{user.role==='admin'?'Kelola kelas, tutor, siswa, dan materi pembelajaran dari satu tempat.':user.role==='teacher'?'Pantau kelas dan siapkan pengalaman belajar terbaik untuk siswa.':user.role==='guardian'?'Pantau kelas dan perkembangan belajar anak melalui tautan wali yang telah disetujui.':user.role==='owner'?'Pantau governance, akun, kelas, materi, dan aktivitas sistem LES CADAS.':'Semua kegiatan belajarmu akan tersusun rapi di sini.'}</p></div><div className="welcome-symbol" aria-hidden="true">✳</div></section>
      {active === 'Keamanan akun' ? (
        <AccountSecurity />
      ) : user.role === 'admin' && active === 'Keuangan' ? (
        <><AdminFinanceWorkspace /><AdminFinanceOperationsWorkspace /></>
      ) : user.role === 'admin' && active === 'Mata pelajaran' ? (
        <AdminSubjects />
      ) : user.role === 'admin' && active === 'Materi' ? (
        <LearningWorkspace role="admin" section={active} />
      ) : user.role === 'teacher' && (active === 'Daftar siswa' || active === 'Hasil belajar') ? (
        <TeacherClassInsights mode={active === 'Daftar siswa' ? 'students' : 'results'} />
      ) : (user.role === 'student' || user.role === 'guardian') && active === 'Tagihan' ? (
        <StudentGuardianBillingWorkspace />
      ) : user.role === 'guardian' && active === 'Anak saya' ? (
        <GuardianWorkspace />
      ) : user.role === 'owner' && active === 'Keuangan' ? (
        <><OwnerFinanceWorkspace /><OwnerFinanceOperationsWorkspace /></>
      ) : user.role === 'owner' ? (
        <OwnerWorkspace section={active} />
      ) : user.role !== 'admin' && user.role !== 'guardian' && active !== navItems[user.role][0] ? (
        <LearningWorkspace role={user.role} section={active} />
      ) : user.role === 'admin' && (active === 'Pengguna' || active === 'Kelas') ? (
        <AdminManagement section={active === 'Pengguna' ? 'users' : 'classes'} />
      ) : (
        <>
      <div className="section-heading"><div><p className="eyebrow">RINGKASAN</p><h2>{active==='Ringkasan'||active==='Beranda'?'Aktivitas hari ini':active}</h2></div><span className="data-note">Ringkasan data aktual</span></div>
      {metricsError && <p className="management-alert error" role="alert">{metricsError} <button className="text-button" onClick={()=>setMetricsRetry(value=>value+1)}>Coba lagi</button></p>}
      <div className="stat-grid">{cards.map(card=><Paper component="article" withBorder radius="md" shadow="xs" className="stat-card" key={card.label}><span>{card.label}</span><strong aria-live="polite">{metricsLoading ? '…' : card.value}</strong><small>{card.note}</small></Paper>)}</div>
      <Paper component="section" withBorder radius="md" className="empty-state"><div className="empty-icon" aria-hidden="true">✦</div><div><b>{user.role==='admin'?'Mulai siapkan ruang belajar':user.role==='teacher'?'Kelas yang ditugaskan akan muncul di sini':user.role==='guardian'?'Tautkan siswa melalui undangan Admin':'Perjalanan belajarmu dimulai di sini'}</b><p>{user.role==='admin'?'Tambahkan akun tutor dan siswa, lalu susun kelas serta mata pelajaran.':user.role==='teacher'?'Setelah Admin menetapkan kelas, daftar siswa dan materi akan tampil di sini.':user.role==='guardian'?'Setelah undangan diterima, ringkasan kelas dan progres belajar anak akan muncul di menu Anak saya.':'Setelah Admin mendaftarkan akun dan kelasmu, materi pembelajaran akan muncul di halaman ini.'}</p></div></Paper>

        </>
      )}
      <footer>LES CADAS · Balikpapan <span>Belajar jadi lebih mudah.</span></footer>
    </section>
  </main>;
}

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [state, setState] = useState<AuthState>('loading');
  useEffect(() => {
    let alive = true;
    fetch('/api/auth/me', { credentials: 'same-origin' })
      .then(async response => response.ok ? response.json() : null)
      .then(data => { if (alive) { setUser(data?.user ?? null); setState(data?.user ? 'signed_in' : 'signed_out'); } })
      .catch(() => { if (alive) setState('signed_out'); });
    return () => { alive = false; };
  }, []);
  if (window.location.pathname.startsWith('/admin')) return <AdminPortal />;
  if (state === 'loading') return <main className="loading-screen"><BrandLogo className="loading-brand-logo" /><p>Menyiapkan ruang belajar...</p></main>;
  if (!user) return <Login onLogin={next=>{setUser(next);setState('signed_in');}}/>;
  return <Dashboard user={user} onLogout={()=>{setUser(null);setState('signed_out');}}/>;
}

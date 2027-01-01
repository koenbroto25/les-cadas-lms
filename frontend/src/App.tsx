import { useEffect, useState } from 'react';
import { roleNavigation, resolveRoleSection, roleSectionPath } from './routing/role-routes';
import { apiGet, apiPost } from './services/api-client';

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
import OwnerAdminManagement from './OwnerAdminManagement';
import { AdminFinanceOperationsWorkspace, AdminFinanceWorkspace, OwnerFinanceOperationsWorkspace, OwnerFinanceWorkspace, StudentGuardianBillingWorkspace } from './FinanceWorkspace';
import { Anchor, Button, Paper, PasswordInput as MantinePasswordInput, Stack, Text, TextInput, Title } from '@mantine/core';
import BrandLogo from './BrandLogo';

type User = { id: string; email: string; fullName: string; role: 'owner' | 'admin' | 'teacher' | 'student' | 'guardian' };
type AuthState = 'loading' | 'signed_out' | 'signed_in';

const roleLabel: Record<User['role'], string> = { owner: 'Owner', admin: 'Administrator', teacher: 'Tutor', student: 'Siswa', guardian: 'Wali Siswa' };
const navItems = roleNavigation;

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
      const data = await apiPost<{ user: User }>('/api/auth/login', { email, password });
      onLogin(data.user);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Tidak dapat menghubungi server.');
    } finally { setBusy(false); }
  }

  return <main className="login-page cadas-homepage">
    <section className="login-brand cadas-homepage-hero" aria-labelledby="homepage-title">
      <div className="homepage-brand-top">
        <BrandLogo className="login-brand-logo" />
        <span className="homepage-brand-caption">LEARNING SPACE</span>
      </div>
      <div className="homepage-hero-copy">
        <p className="eyebrow">LES CADAS · BALIKPAPAN</p>
        <h1 id="homepage-title">Belajar lebih terarah.<br/><em>Tumbuh lebih cerdas.</em></h1>
        <p className="homepage-intro">Satu ruang belajar untuk menghubungkan kegiatan siswa, tutor, wali siswa, dan pengelola LES CADAS.</p>
        <div className="homepage-role-list" aria-label="Ruang pengguna">
          <span><i aria-hidden="true">01</i> Siswa</span>
          <span><i aria-hidden="true">02</i> Tutor</span>
          <span><i aria-hidden="true">03</i> Wali siswa</span>
          <span><i aria-hidden="true">04</i> Pengelola</span>
        </div>
      </div>
      <div className="homepage-hero-foot">
        <span className="homepage-asterisk" aria-hidden="true">✳</span>
        <span>Belajar jadi lebih mudah.</span>
        <span className="homepage-location">BALIKPAPAN · INDONESIA</span>
      </div>
    </section>
    <section className="login-panel cadas-homepage-panel" aria-labelledby="login-title">
      <div className="homepage-panel-inner">
        <div className="homepage-panel-heading">
          <span className="homepage-panel-kicker"><span aria-hidden="true" /> PORTAL BELAJAR</span>
          <span className="homepage-panel-index">01 / 01</span>
        </div>
        <Paper className="login-card cadas-login-card" radius="lg" p="xl" shadow="sm" withBorder>
          <Stack gap="md">
            <div className="homepage-login-heading">
              <Text className="eyebrow">SELAMAT DATANG KEMBALI</Text>
              <Title id="login-title" order={2}>Masuk ke ruang belajar.</Title>
              <Text className="muted">Gunakan akun LES CADAS untuk melanjutkan aktivitas belajar.</Text>
            </div>
            <form onSubmit={submit} className="cadas-login-form">
              <TextInput id="email" label="Email" type="email" autoComplete="username" value={email}
                onChange={event => setEmail(event.currentTarget.value)} placeholder="nama@email.com" required maxLength={254} size="md"/>
              <MantinePasswordInput id="password" label="Password" autoComplete="current-password" value={password}
                onChange={event => setPassword(event.currentTarget.value)} placeholder="Masukkan password" required maxLength={256} size="md"
                visible={passwordVisible} onVisibilityChange={setPasswordVisible}
                visibilityToggleButtonProps={{ 'aria-label': passwordVisible ? 'Sembunyikan' : 'Tampilkan' }}/>
              {error && <Text className="form-error" role="alert">{error}</Text>}
              <Button type="submit" fullWidth loading={busy} size="md" mt="sm">Masuk ke LMS <span aria-hidden="true">→</span></Button>
            </form>
            <div className="homepage-login-divider"><span>AKSES PENGGUNA</span></div>
            <Text className="login-footnote">Akun diberikan oleh Admin LES CADAS. <Anchor href="/admin">Masuk khusus Admin</Anchor>.</Text>
          </Stack>
        </Paper>
        <div className="homepage-panel-foot">
          <span>© LES CADAS</span>
          <span>Ruang belajar, satu langkah lebih maju.</span>
        </div>
      </div>
    </section>
  </main>;
}
function Dashboard({ user, onLogout }: { user: User; onLogout: () => void }) {
  const [active, setActive] = useState(() => {
    return resolveRoleSection(user.role, window.location.pathname, window.location.search);
  });
  useEffect(() => {
    const restore = () => {
      setActive(resolveRoleSection(user.role, window.location.pathname, window.location.search));
    };
    window.addEventListener('popstate', restore);
    return () => window.removeEventListener('popstate', restore);
  }, [user.role]);
  function navigateTo(section: string) {
    const path = roleSectionPath(user.role, section);
    window.history.pushState({ section }, '', path);
    setActive(section);
  }
  useEffect(() => {
    const current = new URL(window.location.href);
    const canonicalPath = roleSectionPath(user.role, active);
    const hadLegacySection = current.searchParams.has('section');
    if (current.pathname !== canonicalPath || hadLegacySection) {
      current.searchParams.delete('section');
      const query = current.searchParams.toString();
      window.history.replaceState({ section: active }, '', canonicalPath + (query ? `?${query}` : '') + current.hash);
    }
  }, [user.role, active]);
  const firstName = user.fullName.trim().split(/\s+/)[0] || 'Pengguna';
  const [cards, setCards] = useState<DashboardCard[]>([]);
  const [metricsLoading, setMetricsLoading] = useState(true);
  const [metricsError, setMetricsError] = useState('');
  const [metricsRetry, setMetricsRetry] = useState(0);

  useEffect(() => {
    let active = true;
    async function read<T>(url: string): Promise<T> {
      return apiGet<T>(url);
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
    await apiPost('/api/auth/logout').catch(() => undefined);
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
      ) : user.role === 'owner' && active === 'Manajemen Admin' ? (\n        <OwnerAdminManagement />\n      ) : user.role === 'owner' ? (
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
    const expireSession = () => { setUser(null); setState('signed_out'); };
    window.addEventListener('lescadas:unauthorized', expireSession);
    return () => window.removeEventListener('lescadas:unauthorized', expireSession);
  }, []);
  useEffect(() => {
    let alive = true;
    apiGet<{ user: User }>('/api/auth/me')
      .then(data => { if (alive) { setUser(data.user ?? null); setState(data.user ? 'signed_in' : 'signed_out'); } })
      .catch(() => { if (alive) setState('signed_out'); });
    return () => { alive = false; };
  }, []);
  if (window.location.pathname.startsWith('/admin')) return <AdminPortal />;
  if (state === 'loading') return <main className="loading-screen"><BrandLogo className="loading-brand-logo" /><p>Menyiapkan ruang belajar...</p></main>;
  if (!user) return <Login onLogin={next=>{window.history.replaceState({}, '', roleSectionPath(next.role, resolveRoleSection(next.role, window.location.pathname, window.location.search)));setUser(next);setState('signed_in');}}/>;
  return <Dashboard user={user} onLogout={()=>{setUser(null);setState('signed_out');}}/>;
}

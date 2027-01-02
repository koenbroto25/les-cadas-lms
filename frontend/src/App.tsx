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
import OwnerPortal from './OwnerPortal';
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

function Hero({ onLogin }: { onLogin: () => void }) {
  return <main className="public-site">
    <header className="public-header">
      <BrandLogo className="public-logo" />
      <nav aria-label="Navigasi utama"><a href="#mata-pelajaran">Mata pelajaran</a><a href="#cara-belajar">Cara belajar</a><Button onClick={onLogin} className="public-header-cta">Masuk LMS <span aria-hidden="true">↗</span></Button></nav>
    </header>
    <section className="public-hero" aria-labelledby="public-hero-title">
      <div className="public-hero-copy">
        <span className="public-kicker"><i aria-hidden="true"/> RUANG BELAJAR LES CADAS</span>
        <h1 id="public-hero-title">Cara cerdas.<br/><em>Belajar jadi seru!</em></h1>
        <p className="public-tagline">Bukan sekedar belajar. Belajar menjadi lebih cerdas.</p>
        <p className="public-intro">Temukan pengalaman belajar yang membuatmu aktif mencoba, disiplin berlatih, dan semakin percaya diri menguasai Matematika.</p>
        <div className="public-actions"><Button onClick={onLogin} className="public-primary">Mulai belajar <span aria-hidden="true">→</span></Button><a className="public-secondary" href="#mata-pelajaran">Lihat pelajaran <span aria-hidden="true">↘</span></a></div>
        <div className="public-proof"><span className="proof-star">✳</span><span>Pelan-pelan paham. Selangkah demi selangkah makin CADAS.</span></div>
      </div>
      <div className="public-hero-art" aria-label="Ilustrasi matematika dan semangat belajar">
        <div className="public-orbit orbit-one"/><div className="public-orbit orbit-two"/>
        <div className="public-equation-card"><small>TANTANGAN HARI INI</small><strong>3 × 4 = ?</strong><span>Yuk, temukan jawabannya!</span></div>
        <div className="public-mascot" aria-hidden="true"><span className="mascot-eyes">●　●</span><span className="mascot-smile">⌣</span><b>✦</b></div>
        <div className="public-sticker sticker-yellow">IDE HEBAT! ✨</div>
        <div className="public-sticker sticker-pink">＋ − × ÷</div>
        <div className="public-progress-card"><span>LANGKAH BELAJAR</span><b>Terus bertumbuh!</b><i><u/></i></div>
      </div>
    </section>
    <section className="public-subjects" id="mata-pelajaran">
      <div className="public-section-heading"><span className="public-kicker">MULAI DARI SINI</span><h2>Petualangan belajar<br/>dimulai dari satu pelajaran.</h2><p>Pelajari yang tersedia sekarang. Materi lainnya akan hadir bertahap.</p></div>
      <div className="public-subject-grid">
        <article className="public-subject-card math-subject"><span className="subject-emoji" aria-hidden="true">🔢</span><div><small>TERSEDIA SEKARANG</small><h3>Matematika</h3><p>Asah logika, pahami konsep, dan pecahkan tantangan.</p></div><span className="subject-arrow" aria-hidden="true">↗</span></article>
        <article className="public-subject-card coming-subject"><span className="subject-emoji" aria-hidden="true">📚</span><div><small>COMING SOON</small><h3>Bahasa Indonesia</h3><p>Belajar memahami dan merangkai kata.</p></div></article>
        <article className="public-subject-card coming-subject"><span className="subject-emoji" aria-hidden="true">🧪</span><div><small>COMING SOON</small><h3>IPA</h3><p>Jelajahi pertanyaan tentang alam.</p></div></article>
        <article className="public-subject-card coming-subject"><span className="subject-emoji" aria-hidden="true">🌏</span><div><small>COMING SOON</small><h3>IPS</h3><p>Kenali manusia dan dunia sekitar.</p></div></article>
        <article className="public-subject-card coming-subject"><span className="subject-emoji" aria-hidden="true">🌙</span><div><small>COMING SOON</small><h3>PAI</h3><p>Tumbuh dalam pengetahuan dan kebaikan.</p></div></article>
      </div>
    </section>
    <section className="public-how" id="cara-belajar">
      <div><span className="public-kicker">BELAJAR DENGAN LANGKAH YANG JELAS</span><h2>Pahami dulu.<br/><em>Lalu kuasai.</em></h2><p>Setiap materi mengajakmu membangun pemahaman, mencoba strategi, dan menerapkannya pada tantangan baru.</p></div>
      <div className="public-steps"><article><b>01</b><h3>Pahami</h3><p>Kenali konsep dan contoh dasarnya.</p></article><article><b>02</b><h3>Latih</h3><p>Kerjakan soal untuk menguatkan pemahaman.</p></article><article><b>03</b><h3>Terapkan</h3><p>Gunakan kemampuanmu pada soal baru.</p></article></div>
    </section>
    <footer className="public-footer"><BrandLogo className="public-footer-logo"/><span>Bukan sekedar belajar. Belajar menjadi lebih cerdas.</span><Button variant="subtle" onClick={onLogin}>Masuk LMS ↗</Button></footer>
  </main>;
}

function Login({ onLogin, onBack }: { onLogin: (user: User) => void; onBack: () => void }) {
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

  return <main className="cadas-login-page">
    <section className="cadas-login-visual">
      <button className="login-back-link" onClick={onBack}>← Kembali ke beranda</button>
      <BrandLogo className="cadas-login-logo"/>
      <div className="login-visual-copy"><span className="public-kicker">SELAMAT DATANG DI LES CADAS</span><h1>Siap belajar<br/><em>lebih cerdas?</em></h1><p>Bukan sekedar belajar. Belajar menjadi lebih cerdas.</p></div>
      <div className="login-visual-decoration" aria-hidden="true"><span>＋</span><b>✳</b><i>÷</i></div>
      <span className="login-visual-foot">RUANG BELAJAR · BALIKPAPAN</span>
    </section>
    <section className="cadas-login-panel">
      <div className="cadas-login-inner">
        <div className="login-panel-top"><span><i/> PORTAL BELAJAR</span><span>01 — LOGIN</span></div>
        <Paper className="cadas-login-card" radius="lg" p="xl" shadow="sm" withBorder>
          <Stack gap="md">
            <div className="login-heading">
              <Text className="public-kicker">HALO, SELAMAT DATANG!</Text>
              <Title id="login-title" order={2}>Masuk ke akunmu.</Title>
              <Text className="muted">Lanjutkan perjalanan belajar bersama LES CADAS.</Text>
            </div>
            <form onSubmit={submit} className="cadas-login-form">
              <TextInput id="email" label="Email" type="email" autoComplete="username" value={email}
                onChange={event => setEmail(event.currentTarget.value)} placeholder="nama@email.com" required maxLength={254} size="md"/>
              <MantinePasswordInput id="password" label="Kata sandi" autoComplete="current-password" value={password}
                onChange={event => setPassword(event.currentTarget.value)} placeholder="Masukkan kata sandi" required maxLength={256} size="md"
                visible={passwordVisible} onVisibilityChange={setPasswordVisible}
                visibilityToggleButtonProps={{ 'aria-label': passwordVisible ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi' }}/>
              {error && <Text className="form-error" role="alert">{error}</Text>}
              <Button type="submit" fullWidth loading={busy} size="md" mt="sm">Masuk ke LMS <span aria-hidden="true">→</span></Button>
            </form>
            <div className="login-divider"><span>AKSES PENGGUNA</span></div>
            <Text className="login-footnote">Akun diberikan oleh Admin LES CADAS. <Anchor href="/admin">Masuk khusus Admin</Anchor> · <Anchor href="/owner">Masuk Owner</Anchor>.</Text>
          </Stack>
        </Paper>
        <div className="login-panel-foot"><span>© LES CADAS</span><span>Belajar cerdas, tumbuh percaya diri.</span></div>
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
      <section className="workspace"><header className="topbar"><span>LES CADAS / {active}</span><span className="topbar-role">{roleLabel[user.role]}</span></header>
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
      ) : user.role === 'teacher' && active === 'Kelas saya' ? (
        <LearningWorkspace role="teacher" section={active} />
      ) : user.role === 'teacher' && active === 'Materi' ? (
        <LearningWorkspace role="teacher" section={active} />
      ) : (user.role === 'student' || user.role === 'guardian') && active === 'Tagihan' ? (
        <StudentGuardianBillingWorkspace />
      ) : user.role === 'guardian' && active === 'Anak saya' ? (
        <GuardianWorkspace />
      ) : user.role === 'owner' && active === 'Keuangan' ? (
        <><OwnerFinanceWorkspace /><OwnerFinanceOperationsWorkspace /></>
      ) : user.role === 'owner' && active === 'Manajemen Admin' ? (
        <OwnerAdminManagement />
      ) : user.role === 'owner' && active === 'Audit' ? (
        <OwnerWorkspace section={active} />
      ) : user.role === 'owner' && active === 'Governance' ? (
        <OwnerWorkspace section={active} />
      ) : user.role === 'owner' ? (
        <OwnerWorkspace section={active} />
      ) : user.role === 'admin' && active === 'Pengguna' ? (
        <AdminManagement section="users" />
      ) : user.role === 'admin' && active === 'Kelas' ? (
        <AdminManagement section="classes" />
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
  const [publicView, setPublicView] = useState<'hero' | 'login'>(() => window.location.pathname === '/login' ? 'login' : 'hero');
  useEffect(() => {
    const expireSession = () => { setUser(null); setState('signed_out'); setPublicView('login'); };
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
  function openLogin() {
    window.history.pushState({}, '', '/login');
    setPublicView('login');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  function openHero() {
    window.history.pushState({}, '', '/');
    setPublicView('hero');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  useEffect(() => {
    const syncView = () => setPublicView(window.location.pathname === '/login' ? 'login' : 'hero');
    window.addEventListener('popstate', syncView);
    return () => window.removeEventListener('popstate', syncView);
  }, []);
  if (window.location.pathname.startsWith('/owner')) return <OwnerPortal />;
  if (window.location.pathname.startsWith('/admin')) return <AdminPortal />;
  if (state === 'loading') return <main className="loading-screen"><BrandLogo className="loading-brand-logo" /><p>Menyiapkan ruang belajar...</p></main>;
  if (!user) return publicView === 'login' ? <Login onBack={openHero} onLogin={next=>{window.history.replaceState({}, '', roleSectionPath(next.role, resolveRoleSection(next.role, window.location.pathname, window.location.search)));setUser(next);setState('signed_in');}}/> : <Hero onLogin={openLogin}/>;
  return <Dashboard user={user} onLogout={()=>{setUser(null);setState('signed_out');setPublicView('hero');window.history.replaceState({}, '', '/');}}/>;
}

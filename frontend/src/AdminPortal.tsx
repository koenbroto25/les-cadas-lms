import { useEffect, useState, type FormEvent } from 'react';
import { Alert, Button, TextInput } from '@mantine/core';
import PasswordInput from './PasswordInput';
import BrandLogo from './BrandLogo';

type Mode = 'login' | 'register' | 'forgot' | 'reset';

export default function AdminPortal() {
  const [mode, setMode] = useState<Mode>(new URLSearchParams(window.location.search).has('token') ? 'reset' : 'login');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [hasAdmin, setHasAdmin] = useState<boolean | null>(null);
  const [email, setEmail] = useState('');

  useEffect(() => {
    let alive = true;
    fetch('/api/auth/admin/bootstrap/status', { credentials: 'same-origin' })
      .then(async response => response.ok ? response.json() : null)
      .then(data => { if (alive && data) setHasAdmin(data.available !== true); })
      .catch(() => undefined);
    fetch('/api/auth/me', { credentials: 'same-origin' })
      .then(async response => response.ok ? response.json() : null)
      .then(data => {
        if (!alive || !data?.user) return;
        if (data.user.role === 'admin') window.location.replace('/');
        else {
          void fetch('/api/auth/logout', { method: 'POST', credentials: 'same-origin' });
          setError('Halaman ini khusus Administrator. Silakan gunakan halaman masuk sesuai peran Anda.');
        }
      })
      .catch(() => undefined);
    return () => { alive = false; };
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true); setError(''); setNotice('');
    const form = event.currentTarget;
    const data = new FormData(form);
    try {
      let endpoint = '';
      let payload: Record<string, string> = {};
      if (mode === 'login') {
        endpoint = '/api/auth/login';
        payload = { email: String(data.get('email') ?? ''), password: String(data.get('password') ?? '') };
      } else if (mode === 'register') {
        endpoint = '/api/auth/admin/bootstrap';
        payload = {
          email: String(data.get('email') ?? ''),
          fullName: String(data.get('fullName') ?? ''),
          password: String(data.get('password') ?? ''),
          bootstrapToken: String(data.get('bootstrapToken') ?? ''),
        };
      } else if (mode === 'forgot') {
        endpoint = '/api/auth/admin/password/forgot';
        payload = { email: String(data.get('email') ?? '') };
      } else {
        endpoint = '/api/auth/admin/password/reset';
        payload = {
          token: new URLSearchParams(window.location.search).get('token') ?? '',
          password: String(data.get('password') ?? ''),
        };
      }
      const response = await fetch(endpoint, {
        method: 'POST', credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        const messages: Record<string, string> = {
          invalid_email_or_password: 'Email atau password Admin tidak sesuai.',
          bootstrap_not_authorized: 'Token bootstrap tidak valid atau belum dikonfigurasi.',
          admin_already_exists: 'Admin pertama sudah dibuat. Registrasi awal telah ditutup.',
          invalid_bootstrap_payload: 'Periksa nama, email, dan password. Password minimal 12 karakter.',
          password_recovery_not_configured: 'Layanan email reset belum dikonfigurasi. Hubungi pengelola sistem.',
          recovery_delivery_unavailable: 'Email reset belum dapat dikirim. Coba kembali nanti.',
          reset_link_invalid_or_expired: 'Tautan reset tidak valid atau sudah kedaluwarsa.',
          invalid_reset_payload: 'Tautan reset atau format password tidak valid.',
          database_unavailable: 'Database belum dapat dihubungi.',
        };
        throw new Error(messages[result.error] ?? 'Permintaan belum dapat diproses.');
      }
      if (mode === 'login') {
        if (result.user?.role !== 'admin') {
          await fetch('/api/auth/logout', { method: 'POST', credentials: 'same-origin' });
          throw new Error('Akun ini bukan akun Administrator.');
        }
        window.location.replace('/');
        return;
      }
      if (mode === 'register') {
        form.reset();
        setHasAdmin(true);
        setMode('login');
        setNotice('Admin pertama berhasil dibuat. Silakan masuk menggunakan email dan password baru.');
      } else if (mode === 'forgot') {
        setNotice('Jika email tersebut terdaftar sebagai Admin, tautan reset akan dikirim. Periksa kotak masuk dan folder spam.');
        form.reset();
      } else {
        setNotice('Password Admin berhasil diperbarui. Semua sesi lama telah dicabut. Silakan login.');
        window.history.replaceState({}, '', '/admin');
        setMode('login');
        form.reset();
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Permintaan belum dapat diproses.');
    } finally { setBusy(false); }
  }

  const title = mode === 'login' ? 'Masuk Admin' : mode === 'register' ? 'Buat Admin pertama' : mode === 'forgot' ? 'Lupa password?' : 'Buat password baru';
  return <main className="login-page admin-login-page">
    <section className="login-brand admin-login-brand">
      <BrandLogo className="login-brand-logo" />
      <p className="eyebrow">LES CADAS · ADMINISTRATOR</p>
      <h1>Ruang kendali,<br/><em>lebih terarah.</em></h1>
      <p>Portal khusus pengelola LES CADAS untuk mengatur kelas, tutor, siswa, dan kegiatan belajar.</p>
      <div className="login-orbit" aria-hidden="true">✳</div>
    </section>
    <section className="login-panel">
      <div className="login-card">
        <p className="eyebrow">ADMIN ACCESS</p>
        <h2>{title}</h2>
        <p className="muted">{mode === 'login' ? 'Gunakan akun Administrator LES CADAS.' : mode === 'register' ? 'Registrasi hanya dibuka untuk bootstrap Admin pertama dengan token khusus.' : mode === 'forgot' ? 'Masukkan email Admin. Jika terdaftar, tautan reset akan dikirim.' : 'Tautan reset hanya berlaku sekali dan memiliki batas waktu.'}</p>
        {error && <Alert color="red" title="Permintaan belum berhasil" role="alert" mb="md">{error}</Alert>}
        {notice && <Alert color="green" title="Informasi" role="status" mb="md">{notice}</Alert>}
        <form onSubmit={submit}>
          {mode === 'register' && <>
            <TextInput id="admin-full-name" name="fullName" label="Nama lengkap" autoComplete="name" required minLength={2} maxLength={160} placeholder="Nama Administrator"/>
            <label htmlFor="bootstrap-token">Token bootstrap</label>
            <PasswordInput id="bootstrap-token" name="bootstrapToken" autoComplete="off" required minLength={32} maxLength={256} placeholder="Token khusus dari pengelola"/>
          </>}
          {mode !== 'reset' && <>
            <TextInput id="admin-email" name="email" label="Email" type="email" autoComplete="username" required maxLength={254} value={email} onChange={e=>setEmail(e.currentTarget.value)} placeholder="admin@email.com"/>
          </>}
          {(mode === 'login' || mode === 'register' || mode === 'reset') && <>
            <label htmlFor="admin-password">{mode === 'login' ? 'Password' : 'Password baru'}</label>
            <PasswordInput id="admin-password" name="password" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} required minLength={mode === 'login' ? 1 : 12} maxLength={256} placeholder={mode === 'login' ? 'Masukkan password' : 'Minimal 12 karakter'}/>
          </>}
          {mode === 'forgot' && <input type="hidden" name="purpose" value="admin-password-reset"/>}
          <Button type="submit" className="primary-button" loading={busy}>{mode === 'login' ? 'Masuk sebagai Admin' : mode === 'register' ? 'Buat akun Admin' : mode === 'forgot' ? 'Kirim tautan reset' : 'Simpan password baru'}</Button>
        </form>
        <div className="admin-auth-links">
          {mode === 'login' && <>
            <Button type="button" variant="subtle" className="text-button" onClick={()=>{setError('');setNotice('');setMode('forgot');}}>Lupa password?</Button>
            {hasAdmin === false && <Button type="button" variant="subtle" className="text-button" onClick={()=>setMode('register')}>Registrasi Admin pertama</Button>}
          </>}
          {mode !== 'login' && <Button type="button" variant="subtle" className="text-button" onClick={()=>{setError('');setNotice('');setMode('login');}}>Kembali ke login Admin</Button>}
        </div>
        <p className="login-footnote">Akses ini hanya untuk role Administrator. Tutor dan siswa menggunakan halaman masuk utama.</p>
      </div>
    </section>
  </main>;
}

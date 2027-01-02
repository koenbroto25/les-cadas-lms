import { useEffect, useState, type FormEvent } from 'react';
import { Alert, Anchor, Button, PasswordInput, Stack, Text, TextInput, Title } from '@mantine/core';
import BrandLogo from './BrandLogo';
import { apiGet, apiPost, ApiError } from './services/api-client';

type Mode = 'login' | 'bootstrap';
type AuthUser = { role: string };

export default function OwnerPortal() {
  const initialMode: Mode = window.location.pathname === '/owner/bootstrap' ? 'bootstrap' : 'login';
  const [mode, setMode] = useState<Mode>(initialMode);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    let alive = true;
    apiGet<{ user?: AuthUser }>('/api/auth/me').then(async data => {
      if (!alive || !data?.user) return;
      if (data.user.role === 'owner') {
        window.location.replace('/workspace/owner');
        return;
      }
      await apiPost('/api/auth/logout').catch(() => undefined);
      if (alive) setError('Portal ini khusus Owner. Gunakan portal sesuai peran akun Anda.');
    }).catch(() => undefined);
    return () => { alive = false; };
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError('');
    setNotice('');
    const form = event.currentTarget;
    const values = new FormData(form);
    try {
      if (mode === 'login') {
        const result = await apiPost<{ user?: AuthUser }>('/api/auth/login', {
          email: String(values.get('email') ?? ''),
          password: String(values.get('password') ?? ''),
        });
        if (result.user?.role !== 'owner') {
          await apiPost('/api/auth/logout').catch(() => undefined);
          throw new Error('Akun ini bukan akun Owner. Akses ditolak.');
        }
        window.location.replace('/workspace/owner');
        return;
      }
      await apiPost('/api/auth/owner/bootstrap', {
        fullName: String(values.get('fullName') ?? ''),
        email: String(values.get('email') ?? ''),
        password: String(values.get('password') ?? ''),
        bootstrapToken: String(values.get('bootstrapToken') ?? ''),
      });
      form.reset();
      window.history.replaceState({}, '', '/owner');
      setMode('login');
      setNotice('Bootstrap Owner berhasil. Akun Owner asli telah dibuat. Silakan masuk menggunakan email dan password tersebut.');
    } catch (cause) {
      const code = cause instanceof ApiError ? cause.code : '';
      const messages: Record<string, string> = {
        invalid_email_or_password: 'Email atau password tidak sesuai.',
        owner_bootstrap_not_authorized: 'Token bootstrap tidak valid atau belum dikonfigurasi.',
        http_404: mode === 'login' ? 'Endpoint login tidak ditemukan pada deployment ini. Periksa routing API deployment.' : 'Endpoint bootstrap tidak ditemukan pada deployment ini. Periksa routing API deployment.',
        owner_already_exists: 'Akun Owner pertama sudah dibuat. Bootstrap tidak dapat diulang.',
        invalid_owner_bootstrap_payload: 'Periksa nama, email, dan password. Password minimal 12 karakter.',
        database_unavailable: 'Database belum dapat dihubungi.',
      };
      setError(messages[code] ?? (cause instanceof Error ? cause.message : 'Permintaan belum dapat diproses.'));
    } finally {
      setBusy(false);
    }
  }

  return <main className="login-page owner-login-page">
    <section className="login-brand owner-login-brand">
      <BrandLogo className="login-brand-logo" />
      <p className="eyebrow">LES CADAS · OWNER</p>
      <h1>Governance,<br/><em>tetap terkendali.</em></h1>
      <p>Portal privat pemilik platform untuk bootstrap Owner pertama dan mengelola akun Administrator LES CADAS.</p>
      <div className="login-orbit" aria-hidden="true">✳</div>
    </section>
    <section className="login-panel">
      <div className="login-card owner-login-card">
        <p className="eyebrow">OWNER ACCESS</p>
        <Title order={2}>{mode === 'login' ? 'Masuk sebagai Owner' : 'Bootstrap Owner pertama'}</Title>
        <Text className="muted" mt="xs">{mode === 'login'
          ? 'Gunakan akun Owner asli yang telah dibuat melalui bootstrap.'
          : 'Pembuatan akun Owner hanya dapat dilakukan satu kali menggunakan token rahasia dari environment backend.'}</Text>
        {error && <Alert color="red" title="Akses belum berhasil" role="alert" mt="md">{error}</Alert>}
        {notice && <Alert color="green" title="Bootstrap selesai" role="status" mt="md">{notice}</Alert>}
        <form onSubmit={submit}>
          {mode === 'bootstrap' && <>
            <TextInput id="owner-full-name" name="fullName" label="Nama lengkap Owner" autoComplete="name" required minLength={2} maxLength={160} placeholder="Nama Owner" />
            <TextInput id="owner-email" name="email" label="Email Owner" type="email" autoComplete="username" required maxLength={254} placeholder="owner@email.com" />
            <PasswordInput id="owner-bootstrap-token" name="bootstrapToken" label="Token bootstrap" autoComplete="off" required minLength={32} maxLength={256} placeholder="Token rahasia backend" />
            <PasswordInput id="owner-password" name="password" label="Password Owner" autoComplete="new-password" required minLength={12} maxLength={256} placeholder="Minimal 12 karakter" />
          </>}
          {mode === 'login' && <>
            <TextInput id="owner-login-email" name="email" label="Email Owner" type="email" autoComplete="username" required maxLength={254} placeholder="owner@email.com" />
            <PasswordInput id="owner-login-password" name="password" label="Password" autoComplete="current-password" required maxLength={256} placeholder="Masukkan password Owner" />
          </>}
          <Button type="submit" className="primary-button" fullWidth loading={busy}>{mode === 'login' ? 'Masuk ke Owner Console' : 'Buat akun Owner pertama'}</Button>
        </form>
        <Stack gap={6} mt="md">
          {mode === 'login'
            ? <Text className="login-footnote">Belum membuat akun Owner? <Anchor href="/owner/bootstrap">Jalankan bootstrap pertama</Anchor>.</Text>
            : <Button variant="subtle" onClick={() => { setMode('login'); setError(''); setNotice(''); window.history.replaceState({}, '', '/owner'); }}>Kembali ke login Owner</Button>}
          <Text className="login-footnote">Owner adalah akun asli pemilik platform, bukan akun simulasi. Token bootstrap tidak disimpan di browser setelah permintaan.</Text>
          <Text className="login-footnote"><Anchor href="/">Kembali ke beranda LES CADAS</Anchor> · <Anchor href="/admin">Portal Admin LES</Anchor></Text>
        </Stack>
      </div>
    </section>
  </main>;
}

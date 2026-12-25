import { useState, type FormEvent } from 'react';
import { Alert, Button } from '@mantine/core';
import PasswordInput from './PasswordInput';

export default function AccountSecurity() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  async function changePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true); setError(''); setSuccess('');
    const form = event.currentTarget;
    const data = new FormData(form);
    const currentPassword = String(data.get('currentPassword') ?? '');
    const newPassword = String(data.get('newPassword') ?? '');
    const confirmPassword = String(data.get('confirmPassword') ?? '');
    if (newPassword !== confirmPassword) {
      setError('Konfirmasi password baru tidak sama.');
      setBusy(false);
      return;
    }
    try {
      const response = await fetch('/api/auth/password/change', {
        method: 'POST', credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        const messages: Record<string, string> = {
          current_password_incorrect: 'Password saat ini tidak sesuai.',
          invalid_password_format: 'Password baru harus 12–256 karakter.',
          password_must_change: 'Password baru harus berbeda dari password saat ini.',
        };
        throw new Error(messages[result.error] ?? 'Password belum dapat diperbarui.');
      }
      form.reset();
      setSuccess('Password berhasil diperbarui. Sesi pada perangkat lain telah dicabut.');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Password belum dapat diperbarui.');
    } finally { setBusy(false); }
  }

  return <section className="management">
    <div className="section-heading"><div><p className="eyebrow">KEAMANAN AKUN</p><h2>Ubah password</h2></div></div>
    <p className="management-empty">Gunakan password baru minimal 12 karakter. Sesi pada perangkat lain akan dicabut; sesi ini tetap aktif.</p>
    {error && <Alert color="red" title="Permintaan belum berhasil" role="alert" mb="md">{error}</Alert>}
    {success && <Alert color="green" title="Berhasil" role="status" mb="md">{success}</Alert>}
    <form className="management-form" onSubmit={changePassword}>
      <div className="form-grid">
        <div className="password-field"><label htmlFor="current-password">Password saat ini</label><PasswordInput id="current-password" name="currentPassword" autoComplete="current-password" required maxLength={256}/></div>
        <div className="password-field"><label htmlFor="new-password">Password baru</label><PasswordInput id="new-password" name="newPassword" autoComplete="new-password" required minLength={12} maxLength={256}/></div>
        <div className="password-field"><label htmlFor="confirm-new-password">Konfirmasi password baru</label><PasswordInput id="confirm-new-password" name="confirmPassword" autoComplete="new-password" required minLength={12} maxLength={256}/></div>
      </div>
      <Button type="submit" className="primary-button compact" loading={busy}>Perbarui password</Button>
    </form>
  </section>;
}

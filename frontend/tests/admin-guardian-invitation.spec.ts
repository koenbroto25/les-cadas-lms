import { test, expect } from '@playwright/test';

const admin = {
  id: 'a1000000-0000-4000-8000-000000000001',
  email: 'admin.guardian@example.invalid',
  fullName: 'Admin Uji',
  role: 'admin',
};
const guardianId = 'a2000000-0000-4000-8000-000000000002';
const studentId = 'a3000000-0000-4000-8000-000000000003';
const student = {
  id: studentId, email: 'student.guardian@example.invalid',
  full_name: 'Siswa Terdaftar', role: 'student', is_active: true,
};
const guardian = {
  id: guardianId, email: 'guardian.new@example.invalid',
  full_name: 'Wali Baru', role: 'guardian', is_active: true,
};

test('Admin creates a Guardian account and issues a consent invitation only after verification', async ({ page }) => {
  const guardians: typeof guardian[] = [];
  let invitationIssued = false;
  const token = 'guardian-invitation-token-'.padEnd(43, 'x');

  await page.route('**/api/**', async route => {
    const request = route.request();
    const url = new URL(request.url());
    const method = request.method();
    if (url.pathname === '/api/auth/me') {
      return route.fulfill({ status: 401, contentType: 'application/json', body: JSON.stringify({ error: 'authentication_required' }) });
    }
    if (url.pathname === '/api/auth/login' && method === 'POST') {
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ user: admin }) });
    }
    if (url.pathname === '/api/auth/logout' && method === 'POST') return route.fulfill({ status: 204, body: '' });
    if (url.pathname === '/api/admin/users' && method === 'GET') {
      const role = url.searchParams.get('role');
      const users = role === 'guardian' ? guardians : role === 'student' ? [student] : [...guardians, student];
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({
        users, pagination: { page: 1, pageSize: 50, total: users.length, totalPages: 1 },
        summary: { active_students: 1, active_teachers: 0, active_guardians: guardians.length },
      }) });
    }
    if (url.pathname === '/api/admin/classes' && method === 'GET') {
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({
        classes: [], pagination: { page: 1, pageSize: 50, total: 0, totalPages: 1 }, summary: { active: 0 },
      }) });
    }
    if (url.pathname === '/api/admin/users' && method === 'POST') {
      const body = request.postDataJSON() as { fullName: string; email: string; role: string };
      if (body.role !== 'guardian') {
        return route.fulfill({ status: 400, contentType: 'application/json', body: JSON.stringify({ error: 'unexpected_role' }) });
      }
      guardians.push({ ...guardian, full_name: body.fullName, email: body.email });
      return route.fulfill({ status: 201, contentType: 'application/json', body: JSON.stringify({ user: guardians[0] }) });
    }
    if (url.pathname === '/api/admin/guardians/' + guardianId + '/invitations' && method === 'POST') {
      const body = request.postDataJSON() as { studentId: string; guardianConsentConfirmed: boolean };
      if (body.studentId !== studentId || body.guardianConsentConfirmed !== true) {
        return route.fulfill({ status: 400, contentType: 'application/json', body: JSON.stringify({ error: 'guardian_consent_confirmation_required' }) });
      }
      invitationIssued = true;
      return route.fulfill({ status: 201, contentType: 'application/json', body: JSON.stringify({
        status: 'invited', invitationToken: token, expiresAt: '2027-01-01T00:00:00.000Z',
      }) });
    }
    return route.fulfill({ status: 404, contentType: 'application/json', body: JSON.stringify({ error: 'unmocked_api_' + url.pathname }) });
  });

  await page.goto('/login');
  await page.getByLabel('Email').fill(admin.email);
  await page.getByRole('textbox', { name: 'Kata sandi' }).fill('Admin-Guardian-Journey-Password-2026!');
  await page.getByRole('button', { name: 'Masuk ke LMS' }).click();
  await page.getByRole('button', { name: 'Pengguna' }).click();

  await page.getByLabel('Nama lengkap').fill('Wali Baru');
  await page.getByLabel('Email').fill(guardian.email);
  await page.getByLabel('Password awal').fill('Guardian-Initial-Password-2026!');
  await page.getByRole('textbox', { name: 'Peran' }).click();
  await page.getByRole('option', { name: 'Wali siswa' }).click();
  await page.getByRole('button', { name: 'Buat akun' }).click();
  await expect(page.getByRole('status')).toContainText('Akun berhasil dibuat.');

  await page.getByRole('textbox', { name: 'Akun wali aktif' }).click();
  await expect(page.getByRole('option', { name: /Wali Baru/ })).toBeVisible();
  await page.getByRole('option', { name: /Wali Baru/ }).click();
  await page.getByRole('textbox', { name: 'Akun siswa aktif' }).click();
  await expect(page.getByRole('option', { name: /Siswa Terdaftar/ })).toBeVisible();
  await page.getByRole('option', { name: /Siswa Terdaftar/ }).click();
  await page.locator('input[name="guardianConsentConfirmed"]').check();
  await page.getByRole('button', { name: 'Buat token undangan' }).click();

  await expect.poll(() => invitationIssued).toBe(true);
  await expect(page.getByText(token)).toBeVisible();
  await expect(page.getByText('Token undangan — tampil sekali')).toBeVisible();
});

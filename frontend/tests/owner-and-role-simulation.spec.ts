import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const owner = { id: '00000000-0000-4000-8000-000000000001', email: 'owner@example.invalid', fullName: 'Owner CADAS', role: 'owner' };

test('Owner bootstrap portal creates the first real Owner account through the protected backend endpoint', async ({ page }) => {
  let payload: Record<string, string> | null = null;
  await page.route('**/api/**', async route => {
    const url = new URL(route.request().url());
    if (url.pathname === '/api/auth/me') return route.fulfill({ status: 401, contentType: 'application/json', body: JSON.stringify({ error: 'authentication_required' }) });
    if (url.pathname === '/api/auth/owner/bootstrap') {
      payload = route.request().postDataJSON() as Record<string, string>;
      return route.fulfill({ status: 201, contentType: 'application/json', body: JSON.stringify({ status: 'first_owner_created' }) });
    }
    return route.fulfill({ status: 404, contentType: 'application/json', body: JSON.stringify({ error: 'not_found' }) });
  });

  await page.goto('/owner/bootstrap');
  await expect(page.getByRole('heading', { name: 'Bootstrap Owner pertama' })).toBeVisible();
  await page.getByLabel('Nama lengkap Owner').fill('Owner CADAS');
  await page.getByLabel('Email Owner').fill(owner.email);
  await page.getByLabel('Token bootstrap').fill('owner-bootstrap-test-token-12345678901234567890');
  await page.getByLabel('Password Owner').fill('Owner-Test-Password-2027!');
  await page.getByRole('button', { name: 'Buat akun Owner pertama' }).click();
  await expect(page.getByRole('status')).toContainText('Bootstrap Owner berhasil');
  expect(payload).toMatchObject({
    fullName: 'Owner CADAS',
    email: owner.email,
    bootstrapToken: 'owner-bootstrap-test-token-12345678901234567890',
    password: 'Owner-Test-Password-2027!',
  });
  await expect(page).toHaveURL(/\/owner$/);
});

test('Owner portal accepts only Owner sessions and rejects an Admin account', async ({ page }) => {
  await page.route('**/api/**', async route => {
    const url = new URL(route.request().url());
    if (url.pathname === '/api/auth/me') return route.fulfill({ status: 401, contentType: 'application/json', body: JSON.stringify({ error: 'authentication_required' }) });
    if (url.pathname === '/api/auth/login') return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ user: { ...owner, role: 'admin' } }) });
    if (url.pathname === '/api/auth/logout') return route.fulfill({ status: 204, body: '' });
    return route.fulfill({ status: 404, contentType: 'application/json', body: JSON.stringify({ error: 'not_found' }) });
  });
  await page.goto('/owner');
  await page.getByLabel('Email Owner').fill('admin@example.invalid');
  await page.getByRole('textbox', { name: 'Password' }).fill('Admin-Test-Password-2027!');
  await page.getByRole('button', { name: 'Masuk ke Owner Console' }).click();
  await expect(page.getByRole('alert')).toContainText('bukan akun Owner');
  await expect(page).toHaveURL(/\/owner$/);
});

test('Owner portal allows a real Owner session and is accessible', async ({ page }) => {
  let authenticated = false;
  await page.route('**/api/**', async route => {
    const url = new URL(route.request().url());
    if (url.pathname === '/api/auth/me') return authenticated ? route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ user: owner }) }) : route.fulfill({ status: 401, contentType: 'application/json', body: JSON.stringify({ error: 'authentication_required' }) });
    if (url.pathname === '/api/auth/login') { authenticated = true; return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ user: owner }) }); }
    if (url.pathname === '/api/owner/overview') return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ overview: { users: { total: 1, active_admins: 0, active_tutors: 0, active_students: 0, active_guardians: 0 }, classes: { total: 0, active: 0 }, materials: { total: 0, published: 0 }, recentAudit: [] } }) });
    return route.fulfill({ status: 404, contentType: 'application/json', body: JSON.stringify({ error: 'not_found' }) });
  });
  await page.goto('/owner');
  await page.getByLabel('Email Owner').fill(owner.email);
  await page.getByRole('textbox', { name: 'Password' }).fill('Owner-Test-Password-2027!');
  await page.getByRole('button', { name: 'Masuk ke Owner Console' }).click();
  await expect(page).toHaveURL(url => url.pathname === '/workspace/owner');
  await expect(page.getByRole('heading', { name: 'Ringkasan Owner' })).toBeVisible();
  const scan = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
  expect(scan.violations).toEqual([]);
});

const simulatedAccounts = [
  { role: 'admin', email: 'admin.simulasi@lescadas.test', password: 'Simulasi-Admin-2027!', fullName: 'Admin Simulasi' },
  { role: 'teacher', email: 'tutor.simulasi@lescadas.test', password: 'Simulasi-Tutor-2027!', fullName: 'Tutor Simulasi' },
  { role: 'student', email: 'siswa.simulasi@lescadas.test', password: 'Simulasi-Siswa-2027!', fullName: 'Siswa Simulasi' },
  { role: 'guardian', email: 'wali.simulasi@lescadas.test', password: 'Simulasi-Wali-2027!', fullName: 'Wali Simulasi' },
] as const;

for (const account of simulatedAccounts) {
  test('simulation fixture can authenticate and open the ' + account.role + ' workspace', async ({ page }) => {
    await page.route('**/api/**', async route => {
      const url = new URL(route.request().url());
      if (url.pathname === '/api/auth/me') return route.fulfill({ status: 401, contentType: 'application/json', body: JSON.stringify({ error: 'authentication_required' }) });
      if (url.pathname === '/api/auth/login') {
        const body = route.request().postDataJSON() as { email: string; password: string };
        if (body.email !== account.email || body.password !== account.password) return route.fulfill({ status: 401, contentType: 'application/json', body: JSON.stringify({ error: 'invalid_email_or_password' }) });
        return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ user: { id: '00000000-0000-4000-8000-000000000002', email: account.email, fullName: account.fullName, role: account.role } }) });
      }
      if (url.pathname === '/api/admin/users') return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ users: [], summary: { active_students: 0, active_teachers: 0 } }) });
      if (url.pathname === '/api/admin/classes') return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ classes: [], summary: { active: 0 } }) });
      if (url.pathname === '/api/teacher/classes') return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ classes: [] }) });
      if (url.pathname === '/api/student/classes') return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ classes: [] }) });
      if (url.pathname === '/api/student/materials') return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ materials: [] }) });
      if (url.pathname === '/api/student/progress') return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ progress: [] }) });
      if (url.pathname === '/api/guardian/children') return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ children: [] }) });
      return route.fulfill({ status: 404, contentType: 'application/json', body: JSON.stringify({ error: 'not_found' }) });
    });

    await page.goto('/login');
    await page.getByLabel('Email').fill(account.email);
    await page.getByRole('textbox', { name: 'Kata sandi' }).fill(account.password);
    await page.getByRole('button', { name: 'Masuk ke LMS' }).click();
    await expect(page).toHaveURL(new RegExp('/workspace/' + account.role));
    await expect(page.getByText(account.fullName, { exact: true })).toBeVisible();
  });
}


test('Owner can manage the full Admin account lifecycle from the Owner workspace', async ({ page }) => {
  let authenticated = false;
  const admins: Array<{ id: string; email: string; full_name: string; is_active: boolean; created_at: string; updated_at: string }> = [];
  const adminId = '22000000-0000-4000-8000-000000000002';
  await page.route('**/api/**', async route => {
    const url = new URL(route.request().url());
    const path = url.pathname;
    if (path === '/api/auth/me') return authenticated ? route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ user: owner }) }) : route.fulfill({ status: 401, contentType: 'application/json', body: JSON.stringify({ error: 'authentication_required' }) });
    if (path === '/api/auth/login') { authenticated = true; return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ user: owner }) }); }
    if (path === '/api/owner/overview') return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ overview: { users: { total: 1, active_admins: 0, active_tutors: 0, active_students: 0, active_guardians: 0 }, classes: { total: 0, active: 0 }, materials: { total: 0, published: 0 }, recentAudit: [] } }) });
    if (path === '/api/owner/admins' && route.request().method() === 'GET') return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ admins }) });
    if (path === '/api/owner/admins' && route.request().method() === 'POST') {
      const body = route.request().postDataJSON() as { email: string; fullName: string };
      admins.push({ id: adminId, email: body.email, full_name: body.fullName, is_active: true, created_at: '2027-01-01T00:00:00.000Z', updated_at: '2027-01-01T00:00:00.000Z' });
      return route.fulfill({ status: 201, contentType: 'application/json', body: JSON.stringify({ admin: admins[0] }) });
    }
    if (path === '/api/owner/admins/' + adminId && route.request().method() === 'PATCH') {
      const body = route.request().postDataJSON() as { email: string; fullName: string };
      admins[0].email = body.email; admins[0].full_name = body.fullName;
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ admin: admins[0] }) });
    }
    if (path === '/api/owner/admins/' + adminId + '/password') return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ status: 'password_reset', sessionsRevoked: true }) });
    if (path === '/api/owner/admins/' + adminId + '/revoke-sessions') return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ status: 'sessions_revoked' }) });
    if (path === '/api/owner/admins/' + adminId + '/deactivate') {
      admins[0].is_active = false;
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ status: 'admin_deactivated' }) });
    }
    if (path === '/api/owner/admins/' + adminId + '/reactivate') {
      admins[0].is_active = true;
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ status: 'admin_reactivated' }) });
    }
    if (path === '/api/owner/admins/' + adminId && route.request().method() === 'DELETE') {
      admins.splice(0, 1);
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ status: 'admin_deleted' }) });
    }
    return route.fulfill({ status: 404, contentType: 'application/json', body: JSON.stringify({ error: 'not_found' }) });
  });

  await page.goto('/owner');
  await page.getByLabel('Email Owner').fill(owner.email);
  await page.getByRole('textbox', { name: 'Password' }).fill('Owner-Test-Password-2027!');
  await page.getByRole('button', { name: 'Masuk ke Owner Console' }).click();
  await expect(page).toHaveURL(url => url.pathname === '/workspace/owner');
  await page.getByRole('button', { name: 'Manajemen Admin' }).click();

  await page.getByRole('button', { name: 'Tambah Admin' }).click();
  await page.getByLabel('Nama lengkap').fill('Admin Lifecycle');
  const createEmail = page.locator('#owner-admin-create-email');
  await expect(createEmail).toBeVisible();
  await createEmail.fill('admin.lifecycle@example.invalid');
  await page.getByLabel('Password sementara').fill('Admin-Lifecycle-Password-2027!');
  await page.getByRole('button', { name: 'Buat Admin', exact: true }).click();
  await expect(page.getByText('Admin Lifecycle', { exact: true })).toBeVisible();

  await page.getByRole('button', { name: 'Edit' }).click();
  await page.getByLabel('Nama lengkap').last().fill('Admin Updated');
  await page.locator('#owner-admin-edit-email').fill('admin.updated@example.invalid');
  await page.getByRole('button', { name: 'Simpan perubahan' }).click();
  await expect(page.getByText('Admin Updated', { exact: true })).toBeVisible();

  await page.getByRole('button', { name: 'Reset password' }).click();
  await page.getByLabel('Password baru').fill('Admin-Reset-Password-2027!');
  await page.getByRole('button', { name: 'Simpan password baru' }).click();
  await expect(
    page.getByText('Password direset dan sesi lama dicabut.', { exact: true })
  ).toBeVisible();

  await page.getByRole('button', { name: 'Cabut sesi' }).click();
  await expect(
    page.getByText('Seluruh sesi Admin dicabut.', { exact: true })
  ).toBeVisible();

  page.on('dialog', dialog => dialog.accept());
  await page.getByRole('button', { name: 'Nonaktifkan' }).click();
  await expect(page.getByRole('button', { name: 'Aktifkan' })).toBeVisible();
  await page.getByRole('button', { name: 'Aktifkan' }).click();
  await expect(page.getByText('Admin diaktifkan kembali')).toBeVisible();

  await page.getByRole('button', { name: 'Hapus permanen' }).click();
  await expect(page.getByText('Belum ada akun Admin')).toBeVisible();
});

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
  await page.getByLabel('Password').fill('Admin-Test-Password-2027!');
  await page.getByRole('button', { name: 'Masuk ke Owner Console' }).click();
  await expect(page.getByRole('alert')).toContainText('bukan akun Owner');
  await expect(page).toHaveURL(/\/owner$/);
});

test('Owner portal allows a real Owner session and is accessible', async ({ page }) => {
  await page.route('**/api/**', async route => {
    const url = new URL(route.request().url());
    if (url.pathname === '/api/auth/me') return route.fulfill({ status: 401, contentType: 'application/json', body: JSON.stringify({ error: 'authentication_required' }) });
    if (url.pathname === '/api/auth/login') return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ user: owner }) });
    if (url.pathname === '/api/owner/overview') return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ overview: { users: { total: 1, active_admins: 0, active_tutors: 0, active_students: 0, active_guardians: 0 }, classes: { total: 0, active: 0 }, materials: { total: 0, published: 0 }, recentAudit: [] } }) });
    return route.fulfill({ status: 404, contentType: 'application/json', body: JSON.stringify({ error: 'not_found' }) });
  });
  await page.goto('/owner');
  await page.getByLabel('Email Owner').fill(owner.email);
  await page.getByLabel('Password').fill('Owner-Test-Password-2027!');
  await page.getByRole('button', { name: 'Masuk ke Owner Console' }).click();
  await expect(page).toHaveURL(/\/workspace\/owner$/);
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
    await page.getByLabel('Kata sandi').fill(account.password);
    await page.getByRole('button', { name: 'Masuk ke LMS' }).click();
    await expect(page).toHaveURL(new RegExp('/workspace/' + account.role));
    await expect(page.getByText(account.fullName, { exact: true })).toBeVisible();
  });
}

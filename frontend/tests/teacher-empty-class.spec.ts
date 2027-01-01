import { test, expect } from '@playwright/test';

const tutor = {
  id: '51000000-0000-4000-8000-000000000005',
  email: 'tutor.empty@example.invalid',
  fullName: 'Tutor Tanpa Kelas',
  role: 'teacher',
};

test('Tutor workspace explains clearly when no class has been assigned', async ({ page }) => {
  await page.route('**/api/**', async route => {
    const url = new URL(route.request().url());
    const method = route.request().method();

    if (url.pathname === '/api/auth/me') {
      return route.fulfill({ status: 401, contentType: 'application/json', body: JSON.stringify({ error: 'authentication_required' }) });
    }
    if (url.pathname === '/api/auth/login' && method === 'POST') {
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ user: tutor }) });
    }
    if (url.pathname === '/api/auth/logout' && method === 'POST') {
      return route.fulfill({ status: 204, body: '' });
    }
    if (url.pathname === '/api/teacher/classes') {
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ classes: [] }) });
    }
    return route.fulfill({ status: 404, contentType: 'application/json', body: JSON.stringify({ error: 'unmocked_api_' + url.pathname }) });
  });

  await page.goto('/login');
  await page.getByLabel('Email').fill(tutor.email);
  await page.getByRole('textbox', { name: 'Kata sandi' }).fill('Tutor-Empty-Class-Test-2026!');
  await page.getByRole('button', { name: 'Masuk ke LMS' }).click();

  await page.getByRole('button', { name: 'Daftar siswa' }).click();
  await expect(page.getByRole('heading', { name: 'Daftar siswa' })).toBeVisible();
  await expect(page.getByText('Belum ada kelas yang ditugaskan')).toBeVisible();
  await expect(page.getByText('Admin perlu menetapkan kelas kepada akun Tutor ini.')).toBeVisible();
  await expect(page.getByRole('status')).toContainText('Admin perlu menetapkan kelas');
  await expect(page.getByRole('combobox', { name: 'Pilih kelas' })).toHaveCount(0);
  await page.getByRole('button', { name: 'Materi', exact: true }).click();
  await expect(page.getByText('Belum ada kelas yang ditugaskan kepada Anda.')).toBeVisible();
  await expect(page.getByRole('textbox', { name: 'Kelas' })).toHaveCount(0);
});

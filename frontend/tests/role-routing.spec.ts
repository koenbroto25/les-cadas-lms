import { test, expect } from '@playwright/test';

test('role route registry resolves allowed sections and rejects cross-role paths', async ({ page }) => {
  await page.route('**/api/**', async route => {
    const url = new URL(route.request().url());
    if (url.pathname === '/api/auth/me') return route.fulfill({ status: 401, contentType: 'application/json', body: '{"error":"unauthorized"}' });
    if (url.pathname === '/api/auth/login') return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ user: { id: 'u1', email: 'owner@example.invalid', fullName: 'Owner Route', role: 'owner' } }) });
    if (url.pathname === '/api/owner/overview') return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ overview: { users: {}, classes: {}, materials: {}, recentAudit: [] } }) });
    return route.fulfill({ status: 200, contentType: 'application/json', body: '{}' });
  });
  await page.goto('/workspace/admin/users');
  await page.getByLabel('Email').fill('owner@example.invalid');
  await page.getByLabel('Password').fill('Integration-Password-2026!');
  await page.getByRole('button', { name: 'Masuk ke LMS' }).click();
  await expect(page).toHaveURL(/\/workspace\/owner$/);
  await expect(page.locator('.topbar-role')).toHaveText('Owner');
  await page.goto('/workspace/owner/audit');
  await expect(page.getByRole('button', { name: 'Audit' })).toHaveAttribute('aria-current', 'page');
  await page.goto('/workspace/admin/users');
  await expect(page.getByRole('button', { name: 'Ringkasan' })).toHaveAttribute('aria-current', 'page');
});

test('legacy section query remains compatible while navigation writes canonical paths', async ({ page }) => {
  await page.route('**/api/**', async route => {
    const url = new URL(route.request().url());
    if (url.pathname === '/api/auth/me') return route.fulfill({ status: 401, contentType: 'application/json', body: '{"error":"unauthorized"}' });
    if (url.pathname === '/api/auth/login') return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ user: { id: 'u2', email: 'admin@example.invalid', fullName: 'Admin Route', role: 'admin' } }) });
    if (url.pathname === '/api/admin/users') return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ users: [], summary: { active_students: 0, active_teachers: 0 } }) });
    if (url.pathname === '/api/admin/classes') return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ classes: [], summary: { active: 0 } }) });
    return route.fulfill({ status: 200, contentType: 'application/json', body: '{}' });
  });
  await page.goto('/?section=Pengguna');
  await page.getByLabel('Email').fill('admin@example.invalid');
  await page.getByLabel('Password').fill('Integration-Password-2026!');
  await page.getByRole('button', { name: 'Masuk ke LMS' }).click();
  await expect(page.getByRole('button', { name: 'Pengguna' })).toHaveAttribute('aria-current', 'page');
  await page.getByRole('button', { name: 'Kelas', exact: true }).click();
  await expect(page).toHaveURL(/\/workspace\/admin\/classes$/);
});

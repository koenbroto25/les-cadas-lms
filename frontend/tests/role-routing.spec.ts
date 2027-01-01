import { test, expect, type Page, type Route } from '@playwright/test';
type Role = 'owner' | 'admin' | 'teacher' | 'student' | 'guardian';
const account = (role: Role) => ({ id: 'route-user', email: role+'@example.invalid', fullName: role.toUpperCase()+' Route', role });
async function setup(page: Page, role: Role) {
  let authenticated = false;
  let expireAdminUsers = false;
  await page.route('**/api/**', async (route: Route) => {
    const request = route.request();
    const url = new URL(request.url());
    if (url.pathname === '/api/auth/me') return route.fulfill(authenticated
      ? { status: 200, contentType: 'application/json', body: JSON.stringify({ user: account(role) }) }
      : { status: 401, contentType: 'application/json', body: '{"error":"unauthorized"}' });
    if (url.pathname === '/api/auth/login' && request.method() === 'POST') {
      authenticated = true;
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ user: account(role) }) });
    }
    if (url.pathname === '/api/auth/logout') return route.fulfill({ status: 204, body: '' });
    if (url.pathname === '/api/owner/overview') return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ overview: { users: { total: 0, active_admins: 0, active_tutors: 0, active_students: 0, active_guardians: 0 }, classes: { total: 0, active: 0 }, materials: { total: 0, published: 0 }, recentAudit: [] } }) });
    if (url.pathname === '/api/admin/users') {
      if (expireAdminUsers) return route.fulfill({ status: 401, contentType: 'application/json', body: '{"error":"unauthorized"}' });
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ users: [], pagination: { page: 1, pageSize: 50, total: 0, totalPages: 1 }, summary: { active_students: 0, active_teachers: 0 } }) });
    }
    if (url.pathname === '/api/admin/classes') return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ classes: [], pagination: { page: 1, pageSize: 50, total: 0, totalPages: 1 }, summary: { active: 0 } }) });
    if (url.pathname === '/api/teacher/classes') return route.fulfill({ status: 200, contentType: 'application/json', body: '{"classes":[]}' });
    if (url.pathname === '/api/student/classes') return route.fulfill({ status: 200, contentType: 'application/json', body: '{"classes":[]}' });
    if (url.pathname === '/api/student/materials') return route.fulfill({ status: 200, contentType: 'application/json', body: '{"materials":[]}' });
    if (url.pathname === '/api/student/progress') return route.fulfill({ status: 200, contentType: 'application/json', body: '{"progress":[]}' });
    if (url.pathname === '/api/guardian/children') return route.fulfill({ status: 200, contentType: 'application/json', body: '{"children":[]}' });
    return route.fulfill({ status: 200, contentType: 'application/json', body: '{}' });
  });
  return {
    login: async () => {
      await page.goto('/login');
      await page.getByLabel('Email').fill(role+'@example.invalid');
      await page.getByRole('textbox', { name: 'Kata sandi' }).fill('Integration-Password-2026!');
      await page.getByRole('button', { name: 'Masuk ke LMS' }).click();
    },
    expireUsers: () => { expireAdminUsers = true; },
  };
}
test('role route metadata guards cross-role paths and preserves authenticated deep links after refresh', async ({ page }) => {
  await setup(page, 'owner');
  await page.goto('/login');
  await page.getByLabel('Email').fill('owner@example.invalid');
  await page.getByRole('textbox', { name: 'Kata sandi' }).fill('Integration-Password-2026!');
  await page.getByRole('button', { name: 'Masuk ke LMS' }).click();
  await expect(page).toHaveURL(/\/workspace\/owner$/);
  await expect(page.locator('.topbar-role')).toHaveText('Owner');
  await page.goto('/workspace/owner/audit');
  await expect(page.getByRole('button', { name: 'Audit' })).toHaveAttribute('aria-current', 'page');
  await page.reload();
  await expect(page).toHaveURL(/\/workspace\/owner\/audit$/);
  await expect(page.getByRole('button', { name: 'Audit' })).toHaveAttribute('aria-current', 'page');
  await page.goto('/workspace/admin/users');
  await expect(page).toHaveURL(/\/workspace\/owner$/);
  await expect(page.getByRole('button', { name: 'Ringkasan' })).toHaveAttribute('aria-current', 'page');
});
test('legacy section query migrates to canonical path and browser history restores active navigation', async ({ page }) => {
  await setup(page, 'admin');
  await page.goto('/login');
  await page.getByLabel('Email').fill('admin@example.invalid');
  await page.getByRole('textbox', { name: 'Kata sandi' }).fill('Integration-Password-2026!');
  await page.getByRole('button', { name: 'Masuk ke LMS' }).click();
  await expect(page).toHaveURL(/\/workspace\/admin\/users$/);
  await page.goto('/?section=Pengguna');
  await expect(page).toHaveURL(/\/workspace\/admin\/users$/);
  await expect(page.getByRole('button', { name: 'Pengguna' })).toHaveAttribute('aria-current', 'page');
  await expect(page.getByRole('button', { name: 'Kelas', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Kelas', exact: true }).click();
  await expect(page).toHaveURL(/\/workspace\/admin\/classes$/);
  await page.goBack();
  await expect(page.getByRole('button', { name: 'Pengguna' })).toHaveAttribute('aria-current', 'page');
  await page.reload();
  await expect(page).toHaveURL(/\/workspace\/admin\/users$/);
});
test('expired API session clears authenticated workspace and returns to login', async ({ page }) => {
  const mock = await setup(page, 'admin');
  await mock.login();
  await expect(page.locator('.topbar-role')).toHaveText('Administrator');
  await page.waitForLoadState('networkidle');

  // Move away from the default Users section before expiring the session.
  // Returning to Users must issue a fresh API request rather than relying on
  // a click to an already-active navigation item (which may be a no-op).
  await page.getByRole('button', { name: 'Kelas', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Kelas', exact: true })).toHaveAttribute('aria-current', 'page');
  mock.expireUsers();
  await page.getByRole('button', { name: 'Pengguna', exact: true }).click();

  await expect(page.getByRole('button', { name: 'Masuk ke LMS' })).toBeVisible();
  await expect(page.getByLabel('Email')).toBeVisible();
  await expect(page.locator('.topbar-role')).toHaveCount(0);
});
test('API error envelope is normalized and surfaced without rendering stale dashboard data', async ({ page }) => {
  await page.route('**/api/**', async (route: Route) => {
    const url = new URL(route.request().url());
    if (url.pathname === '/api/auth/me') return route.fulfill({ status: 401, contentType: 'application/json', body: '{"error":"unauthorized"}' });
    if (url.pathname === '/api/auth/login') return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ user: account('admin') }) });
    if (url.pathname === '/api/admin/users' || url.pathname === '/api/admin/classes') return route.fulfill({ status: 503, contentType: 'application/json', body: '{"error":"database_unavailable"}' });
    return route.fulfill({ status: 200, contentType: 'application/json', body: '{}' });
  });
  await page.goto('/login');
  await page.getByLabel('Email').fill('admin@example.invalid');
  await page.getByRole('textbox', { name: 'Kata sandi' }).fill('Integration-Password-2026!');
  await page.getByRole('button', { name: 'Masuk ke LMS' }).click();
  await expect(page.getByRole('alert')).toContainText('database_unavailable');
});

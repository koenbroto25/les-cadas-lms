import { test, expect, type Page, type Route } from '@playwright/test';

const tutor = {
  id: '00000000-0000-4000-8000-000000000003',
  email: 'tutor.acceptance@example.invalid',
  fullName: 'Tutor Acceptance',
  role: 'teacher',
};

async function json(route: Route, body: unknown, status = 200) {
  await route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(body) });
}

async function tutorSession(page: Page, options: { classes?: unknown[]; failFirstMetrics?: boolean; failClassCall?: number } = {}) {
  let authenticated = false;
  let dashboardCalls = 0;
  let workspaceCalls = 0;
  const classes = options.classes ?? [];
  await page.route('**/api/**', async route => {
    const request = route.request();
    const url = new URL(request.url());
    if (url.pathname === '/api/auth/me') {
      return authenticated ? json(route, { user: tutor }) : json(route, { error: 'authentication_required' }, 401);
    }
    if (url.pathname === '/api/auth/login' && request.method() === 'POST') {
      authenticated = true;
      return json(route, { user: tutor });
    }
    if (url.pathname === '/api/auth/logout' && request.method() === 'POST') {
      authenticated = false;
      return route.fulfill({ status: 204, body: '' });
    }
    if (url.pathname === '/api/teacher/classes') {
      // Dashboard loads this endpoint while the Tutor overview is selected.
      // Once the user opens the class/material workspace, that component
      // issues its own request to the same endpoint; track the two separately.
      const isDashboardRequest = !new URL(page.url()).pathname.endsWith('/materials') &&
        !['/workspace/teacher/my-classes','/workspace/teacher/materials'].includes(new URL(page.url()).pathname);
      if (isDashboardRequest) {
        dashboardCalls += 1;
        if (options.failFirstMetrics && dashboardCalls === 1) {
          return json(route, { error: 'teacher_metrics_unavailable' }, 503);
        }
      } else {
        workspaceCalls += 1;
        if (workspaceCalls === options.failClassCall) {
          return json(route, { error: 'teacher_class_list_unavailable' }, 503);
        }
      }
      return json(route, { classes });
    }
    if (url.pathname.startsWith('/api/teacher/classes/') && url.pathname.endsWith('/materials')) {
      return json(route, { materials: [] });
    }
    if (url.pathname === '/api/auth/password/change') return json(route, { status: 'password_changed', otherSessionsRevoked: true });
    return json(route, { error: 'unmocked_api_' + url.pathname }, 500);
  });
  return {
    login: async () => {
      await page.getByLabel('Email').fill(tutor.email);
      await page.getByLabel('Password').fill('Tutor-Acceptance-Password-2026!');
      await page.getByRole('button', { name: 'Masuk ke LMS' }).click();
    },
    getDashboardCalls: () => dashboardCalls,
    getWorkspaceCalls: () => workspaceCalls,
  };
}

test('Tutor can open a canonical deep link, refresh it, and is redirected away from another role route', async ({ page }) => {
  const session = await tutorSession(page, { classes: [{
    id: 'b1e8e7d2-7c11-4d7f-8c89-17a6b5f4a001',
    name: 'Kelas Acceptance',
    school_level: 'SD',
    grade: 5,
    academic_year: '2026/2027',
    student_count: 0,
    material_count: 0,
    subjects: [],
  }] });
  await page.goto('/workspace/teacher/my-classes');
  await session.login();
  const nav = page.getByRole('navigation', { name: 'Navigasi utama' });
  await expect(page).toHaveURL(/\/workspace\/teacher\/my-classes$/);
  await expect(nav.getByRole('button', { name: 'Kelas saya', exact: true })).toHaveAttribute('aria-current', 'page');
  await page.getByRole('textbox', { name: 'Kelas' }).click();
  await expect(page.getByRole('option', { name: 'Kelas Acceptance · 2026/2027' })).toBeVisible();

  await page.reload();
  await expect(page).toHaveURL(/\/workspace\/teacher\/my-classes$/);
  await expect(nav.getByRole('button', { name: 'Kelas saya', exact: true })).toHaveAttribute('aria-current', 'page');

  await page.goto('/workspace/admin/users');
  await expect(page).toHaveURL(/\/workspace\/teacher$/);
  await expect(page.locator('.topbar-role')).toHaveText('Tutor');
  await expect(nav.getByRole('button', { name: 'Ringkasan', exact: true })).toHaveAttribute('aria-current', 'page');
});

test('Tutor workspace gives a safe empty state when no class is assigned', async ({ page }) => {
  const session = await tutorSession(page, { classes: [] });
  await page.goto('/');
  await session.login();
  await page.getByRole('button', { name: 'Kelas saya', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Kelas dan materi' })).toBeVisible();
  await expect(page.getByText('Belum ada kelas yang ditugaskan kepada Anda.')).toBeVisible();
});

test('Tutor dashboard reports a metrics API error and recovers on retry', async ({ page }) => {
  const session = await tutorSession(page, { failFirstMetrics: true, classes: [{
    id: 'b1e8e7d2-7c11-4d7f-8c89-17a6b5f4a001',
    name: 'Kelas Pulih',
    school_level: 'SD',
    grade: 5,
    academic_year: '2026/2027',
    student_count: 2,
    material_count: 3,
    subjects: [],
  }] });
  await page.goto('/');
  await session.login();
  await expect.poll(() => session.getDashboardCalls()).toBe(1);
  await expect(page.getByText('Coba lagi', { exact: true })).toBeVisible();
  await page.getByText('Coba lagi', { exact: true }).click();
  await expect(page.locator('.stat-card').nth(0).locator('strong')).toHaveText('1');
  await expect(page.locator('.stat-card').nth(1).locator('strong')).toHaveText('2');
  await expect(page.locator('.stat-card').nth(2).locator('strong')).toHaveText('3');
  expect(session.getDashboardCalls()).toBe(2);
});

test('Tutor class list distinguishes loading from empty and retries a failed assignment request', async ({ page }) => {
  const session = await tutorSession(page, { failClassCall: 2, classes: [{
    id: 'b1e8e7d2-7c11-4d7f-8c89-17a6b5f4a001',
    name: 'Kelas Setelah Retry',
    school_level: 'SD',
    grade: 5,
    academic_year: '2026/2027',
    student_count: 1,
    material_count: 0,
    subjects: [],
  }] });
  await page.goto('/');
  await session.login();
  await expect.poll(() => session.getDashboardCalls()).toBe(1);
  await page.getByRole('button', { name: 'Kelas saya', exact: true }).click();
  await expect.poll(() => session.getWorkspaceCalls()).toBe(1);
  await expect(page.getByText('Coba lagi', { exact: true })).toBeVisible();
  await expect(page.getByText('Memuat kelas yang ditugaskan...')).toHaveCount(0);
  await page.getByText('Coba lagi', { exact: true }).click();
  await expect(page.getByText('Kelas Setelah Retry')).toBeVisible();
  expect(session.getWorkspaceCalls()).toBe(2);
});

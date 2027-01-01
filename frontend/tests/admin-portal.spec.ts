import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('Admin portal exposes a separate sign-in and guarded first-Admin registration', async ({ page }) => {
  let bootstrapPayload: Record<string, string> | null = null;
  await page.route('**/api/**', async route => {
    const url = new URL(route.request().url());
    if (url.pathname === '/api/auth/admin/bootstrap/status') {
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ available: true }) });
    }
    if (url.pathname === '/api/auth/me') {
      return route.fulfill({ status: 401, contentType: 'application/json', body: JSON.stringify({ error: 'authentication_required' }) });
    }
    if (url.pathname === '/api/auth/admin/bootstrap') {
      bootstrapPayload = route.request().postDataJSON() as Record<string, string>;
      return route.fulfill({ status: 201, contentType: 'application/json', body: JSON.stringify({ status: 'first_admin_created' }) });
    }
    return route.fulfill({ status: 404, contentType: 'application/json', body: JSON.stringify({ error: 'not_found' }) });
  });

  await page.goto('/admin');
  await expect(page.getByRole('heading', { name: 'Masuk Admin' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Registrasi Admin pertama' })).toBeVisible();
  await page.getByRole('button', { name: 'Registrasi Admin pertama' }).click();
  await expect(page.getByRole('heading', { name: 'Buat Admin pertama' })).toBeVisible();
  await page.getByLabel('Nama lengkap').fill('Admin Uji');
  await page.getByLabel('Token bootstrap').fill('test-only-bootstrap-token-1234567890');
  await page.getByLabel('Email').fill('admin@example.invalid');
  await page.getByLabel('Password baru').fill('Admin-Test-Password-2026!');
  await page.getByRole('button', { name: 'Buat akun Admin' }).click();
  await expect(page.getByRole('status')).toContainText('Admin pertama berhasil dibuat');
  expect(bootstrapPayload).toMatchObject({
    email: 'admin@example.invalid',
    fullName: 'Admin Uji',
    bootstrapToken: 'test-only-bootstrap-token-1234567890',
    password: 'Admin-Test-Password-2026!',
  });
});

test('Admin portal forgot-password flow uses the recovery endpoint', async ({ page }) => {
  let requestedEmail = '';
  await page.route('**/api/**', async route => {
    const url = new URL(route.request().url());
    if (url.pathname === '/api/auth/admin/bootstrap/status') {
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ available: false }) });
    }
    if (url.pathname === '/api/auth/me') {
      return route.fulfill({ status: 401, contentType: 'application/json', body: JSON.stringify({ error: 'authentication_required' }) });
    }
    if (url.pathname === '/api/auth/admin/password/forgot') {
      requestedEmail = String((route.request().postDataJSON() as { email: string }).email);
      return route.fulfill({ status: 202, contentType: 'application/json', body: JSON.stringify({ status: 'if_account_exists_email_sent' }) });
    }
    return route.fulfill({ status: 404, contentType: 'application/json', body: JSON.stringify({ error: 'not_found' }) });
  });

  await page.goto('/admin');
  await page.getByRole('button', { name: 'Lupa password?' }).click();
  await expect(page.getByRole('heading', { name: 'Lupa password?' })).toBeVisible();
  await page.getByLabel('Email').fill('admin@example.invalid');
  await page.getByRole('button', { name: 'Kirim tautan reset' }).click();
  await expect(page.getByRole('status')).toContainText('Jika email tersebut terdaftar');
  expect(requestedEmail).toBe('admin@example.invalid');
});

test('Admin reset-password deep link accepts a new password once', async ({ page }) => {
  let resetPayload: Record<string, string> | null = null;
  await page.route('**/api/**', async route => {
    const url = new URL(route.request().url());
    if (url.pathname === '/api/auth/admin/bootstrap/status') {
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ available: false }) });
    }
    if (url.pathname === '/api/auth/me') {
      return route.fulfill({ status: 401, contentType: 'application/json', body: JSON.stringify({ error: 'authentication_required' }) });
    }
    if (url.pathname === '/api/auth/admin/password/reset') {
      resetPayload = route.request().postDataJSON() as Record<string, string>;
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ status: 'password_reset', sessionsRevoked: true }) });
    }
    return route.fulfill({ status: 404, contentType: 'application/json', body: JSON.stringify({ error: 'not_found' }) });
  });

  await page.goto('/admin/reset-password?token=0123456789abcdef0123456789abcdef0123456789abcdef');
  await expect(page.getByRole('heading', { name: 'Buat password baru' })).toBeVisible();
  await page.getByLabel('Password baru').fill('New-Admin-Password-2026!');
  await page.getByRole('button', { name: 'Simpan password baru' }).click();
  await expect(page.getByRole('status')).toContainText('Password Admin berhasil diperbarui');
  expect(resetPayload).toMatchObject({
    token: '0123456789abcdef0123456789abcdef0123456789abcdef',
    password: 'New-Admin-Password-2026!',
  });
});

test('password visibility toggle preserves values on the main sign-in form', async ({ page }) => {
  await page.goto('/login');
  const brandLogo = page.locator('.cadas-login-logo');
  await expect(brandLogo).toBeVisible();
  await expect(brandLogo).toHaveAttribute('src', '/brand/CADAS%20Cara%20Cerdas%20Logo-1.png');
  expect(await brandLogo.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
  await expect(page.locator('.cadas-login-card')).toBeVisible();
  const password = page.getByRole('textbox', { name: 'Kata sandi' });
  await password.fill('Main-Login-Test-2026!');
  await expect(password).toHaveAttribute('type', 'password');
  await page.getByRole('button', { name: 'Tampilkan kata sandi' }).click();
  await expect(password).toHaveAttribute('type', 'text');
  await expect(password).toHaveValue('Main-Login-Test-2026!');
  await page.getByRole('button', { name: 'Sembunyikan kata sandi' }).click();
  await expect(password).toHaveAttribute('type', 'password');
  await expect(password).toHaveValue('Main-Login-Test-2026!');
});

test('password visibility toggle works for Admin bootstrap token and password', async ({ page }) => {
  await page.route('**/api/**', async route => {
    const url = new URL(route.request().url());
    if (url.pathname === '/api/auth/admin/bootstrap/status') {
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ available: true }) });
    }
    if (url.pathname === '/api/auth/me') {
      return route.fulfill({ status: 401, contentType: 'application/json', body: JSON.stringify({ error: 'authentication_required' }) });
    }
    return route.fulfill({ status: 404, contentType: 'application/json', body: JSON.stringify({ error: 'not_found' }) });
  });

  await page.goto('/admin');
  await page.getByRole('button', { name: 'Registrasi Admin pertama' }).click();
  const token = page.getByLabel('Token bootstrap');
  const password = page.getByLabel('Password baru');
  await token.fill('bootstrap-test-token-12345678901234567890');
  await password.fill('Admin-Visibility-Test-2026!');
  await expect(token).toHaveAttribute('type', 'password');
  await expect(password).toHaveAttribute('type', 'password');
  await page.getByRole('button', { name: 'Lihat' }).nth(0).click();
  await expect(token).toHaveAttribute('type', 'text');
  await expect(token).toHaveValue('bootstrap-test-token-12345678901234567890');
  await page.getByRole('button', { name: 'Lihat' }).click();
  await expect(password).toHaveAttribute('type', 'text');
  await expect(password).toHaveValue('Admin-Visibility-Test-2026!');
});


test('main LMS homepage presents CADAS identity and remains accessible on mobile', async ({ page }) => {
  await page.route('**/api/auth/me', route => route.fulfill({
    status: 401, contentType: 'application/json', body: JSON.stringify({ error: 'authentication_required' }),
  }));
  await page.goto('/');
  await expect(page.getByRole('heading', { name: /Cara cerdas\.\s*Belajar jadi seru!/ })).toBeVisible();
  await expect(page.locator('.public-tagline')).toContainText('Bukan sekedar belajar.');
  await expect(page.getByRole('heading', { name: /Petualangan belajar dimulai dari satu pelajaran/ })).toBeVisible();
  const subjects = page.locator('.public-subject-grid');
  await expect(subjects).toContainText('Matematika');
  await expect(subjects).toContainText('Bahasa Indonesia');
  const logo = page.locator('.public-logo');
  await expect(logo).toBeVisible();
  await expect(logo).toHaveAttribute('src', '/brand/CADAS%20Cara%20Cerdas%20Logo-1.png');
  expect(await logo.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
  await expect(page.getByRole('button', { name: 'Masuk LMS', exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: /Mulai belajar/ })).toBeVisible();

  const desktopA11y = await new AxeBuilder({ page }).analyze();
  expect(desktopA11y.violations).toEqual([]);
  await page.setViewportSize({ width: 390, height: 844 });
  const mobile = await page.evaluate(() => ({
    width: document.documentElement.scrollWidth,
    viewport: window.innerWidth,
    hero: document.querySelector('.public-hero')?.getBoundingClientRect().height ?? 0,
    panel: document.querySelector('.public-subjects')?.getBoundingClientRect().height ?? 0,
  }));
  expect(mobile.width).toBeLessThanOrEqual(mobile.viewport);
  expect(mobile.hero).toBeGreaterThan(250);
  expect(mobile.panel).toBeGreaterThan(400);
  const mobileA11y = await new AxeBuilder({ page }).analyze();
  expect(mobileA11y.violations).toEqual([]);
});

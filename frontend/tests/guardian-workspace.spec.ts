import { test, expect } from '@playwright/test';

const guardian = {
  id: '80000000-0000-4000-8000-000000000008',
  email: 'guardian@example.invalid',
  fullName: 'Wali Uji',
  role: 'guardian',
};
const studentId = '90000000-0000-4000-8000-000000000009';
const invitationToken = 'a'.repeat(43);

test('Guardian accepts a one-time invitation, reads linked progress, and can revoke consent', async ({ page }) => {
  let linked = false;
  let invitationUsed = false;
  await page.route('**/api/**', async route => {
    const request = route.request();
    const url = new URL(request.url());
    const method = request.method();
    if (url.pathname === '/api/auth/me') {
      return route.fulfill({ status: 401, contentType: 'application/json', body: JSON.stringify({ error: 'authentication_required' }) });
    }
    if (url.pathname === '/api/auth/login' && method === 'POST') {
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ user: guardian }) });
    }
    if (url.pathname === '/api/auth/logout' && method === 'POST') {
      return route.fulfill({ status: 204, body: '' });
    }
    if (url.pathname === '/api/guardian/children' && method === 'GET') {
      const children = linked ? [{
        student_id: studentId, full_name: 'Siswa Uji', class_count: 1,
        material_count: 2, completed_count: 1, average_score: '85.0',
      }] : [];
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ children }) });
    }
    if (url.pathname === '/api/guardian/invitations/accept' && method === 'POST') {
      const body = request.postDataJSON() as { token: string };
      if (body.token !== invitationToken || linked || invitationUsed) {
        return route.fulfill({ status: 404, contentType: 'application/json', body: JSON.stringify({ error: 'invitation_invalid_expired_or_already_used' }) });
      }
      linked = true;
      invitationUsed = true;
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({
        status: 'accepted', child: { studentId, studentName: 'Siswa Uji' },
      }) });
    }
    if (url.pathname === '/api/guardian/children/' + studentId && method === 'GET') {
      if (!linked) return route.fulfill({ status: 404, contentType: 'application/json', body: JSON.stringify({ error: 'linked_student_not_found' }) });
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({
        child: { id: studentId, full_name: 'Siswa Uji' },
        classes: [{ id: 'a0000000-0000-4000-8000-00000000000a', name: 'Matematika SD 5A', school_level: 'SD', grade: 5, academic_year: '2026/2027' }],
        progress: [{ material_id: 'b0000000-0000-4000-8000-00000000000b', title: 'Pecahan', completion_status: 'completed', best_score: 85, attempts_count: 1, last_accessed_at: '2026-12-25T09:00:00.000Z', completed_at: null }],
      }) });
    }
    if (url.pathname === '/api/guardian/children/' + studentId && method === 'DELETE') {
      linked = false;
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ status: 'revoked' }) });
    }
    return route.fulfill({ status: 404, contentType: 'application/json', body: JSON.stringify({ error: 'unmocked_api_' + url.pathname }) });
  });

  await page.goto('/login');
  await page.getByLabel('Email').fill(guardian.email);
  await page.getByRole('textbox', { name: 'Kata sandi' }).fill('Guardian-Journey-Password-2026!');
  await page.getByRole('button', { name: 'Masuk ke LMS' }).click();
  await page.getByRole('button', { name: 'Anak saya' }).click();

  await expect(page.getByRole('heading', { name: 'Ruang wali siswa' })).toBeVisible();
  await expect(page.getByText('Belum ada siswa yang ditautkan')).toBeVisible();
  await page.getByLabel('Token undangan dari Admin').fill(invitationToken);
  await page.getByRole('button', { name: 'Setujui tautan siswa' }).click();
  await expect(page.getByText('Hubungan wali dengan Siswa Uji berhasil dikonfirmasi.')).toBeVisible();
  const childCard = page.getByRole('button', { name: /Siswa Uji/ });
  await expect(childCard).toBeVisible();
  await childCard.click();

  await expect(page.getByRole('heading', { name: 'Siswa Uji' })).toBeVisible();
  await expect(page.getByText('Matematika SD 5A')).toBeVisible();
  await expect(page.getByText('Pecahan', { exact: true })).toBeVisible();
  await expect(page.getByRole('cell', { name: '85%' })).toBeVisible();
  await expect(page.getByRole('cell', { name: /25 Des 2026/ })).toBeVisible();

  page.once('dialog', dialog => dialog.accept());
  await page.getByRole('button', { name: 'Hentikan tautan' }).click();
  await expect(page.getByRole('status')).toContainText('Tautan wali telah dihentikan');
  await expect(page.getByText('Belum ada siswa yang ditautkan')).toBeVisible();

  const revokedDetailStatus = await page.evaluate(async id => {
    const response = await fetch('/api/guardian/children/' + id);
    return response.status;
  }, studentId);
  expect(revokedDetailStatus).toBe(404);

  await page.getByLabel('Token undangan dari Admin').fill(invitationToken);
  await page.getByRole('button', { name: 'Setujui tautan siswa' }).click();
  await expect(page.getByText('Token tidak valid, sudah digunakan, atau telah kedaluwarsa.')).toBeVisible();
});


test('Guardian selection clears the previous child detail while the next child loads', async ({ page }) => {
  const firstId = '91000000-0000-4000-8000-000000000001';
  const secondId = '92000000-0000-4000-8000-000000000002';
  await page.route('**/api/**', async route => {
    const request = route.request();
    const url = new URL(request.url());
    if (url.pathname === '/api/auth/me') {
      return route.fulfill({ status: 401, contentType: 'application/json', body: JSON.stringify({ error: 'authentication_required' }) });
    }
    if (url.pathname === '/api/auth/login') {
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ user: guardian }) });
    }
    if (url.pathname === '/api/auth/logout') return route.fulfill({ status: 204, body: '' });
    if (url.pathname === '/api/guardian/children' && request.method() === 'GET') {
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ children: [
        { student_id: firstId, full_name: 'Anak Pertama', class_count: 1, material_count: 1, completed_count: 1, average_score: 90 },
        { student_id: secondId, full_name: 'Anak Kedua', class_count: 1, material_count: 1, completed_count: 0, average_score: 0 },
      ] }) });
    }
    if (url.pathname === '/api/guardian/children/' + firstId) {
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({
        child: { id: firstId, full_name: 'Anak Pertama' }, classes: [],
        progress: [{ material_id: 'a1000000-0000-4000-8000-000000000001', title: 'Materi Rahasia Anak Pertama', completion_status: 'completed', best_score: 90, attempts_count: 1, last_accessed_at: null, completed_at: null }],
      }) });
    }
    if (url.pathname === '/api/guardian/children/' + secondId) {
      await new Promise(resolve => setTimeout(resolve, 350));
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({
        child: { id: secondId, full_name: 'Anak Kedua' }, classes: [],
        progress: [{ material_id: 'a2000000-0000-4000-8000-000000000002', title: 'Materi Anak Kedua', completion_status: 'in_progress', best_score: null, attempts_count: 1, last_accessed_at: null, completed_at: null }],
      }) });
    }
    return route.fulfill({ status: 404, contentType: 'application/json', body: JSON.stringify({ error: 'unmocked_api_' + url.pathname }) });
  });

  await page.goto('/login');
  await page.getByLabel('Email').fill(guardian.email);
  await page.getByRole('textbox', { name: 'Kata sandi' }).fill('Guardian-Journey-Password-2026!');
  await page.getByRole('button', { name: 'Masuk ke LMS' }).click();
  await page.getByRole('button', { name: 'Anak saya' }).click();

  await expect(page.getByRole('heading', { name: 'Anak Pertama' })).toBeVisible();
  await expect(page.getByText('Materi Rahasia Anak Pertama')).toBeVisible();
  await page.getByRole('button', { name: /Anak Kedua/ }).click();

  await expect(page.getByRole('heading', { name: 'Anak Pertama' })).toHaveCount(0);
  await expect(page.getByText('Materi Rahasia Anak Pertama')).toHaveCount(0);
  await expect(page.getByRole('status')).toContainText('Memuat progres siswa terpilih');
  await expect(page.getByRole('heading', { name: 'Anak Kedua' })).toBeVisible();
  await expect(page.getByText('Materi Anak Kedua')).toBeVisible();
});

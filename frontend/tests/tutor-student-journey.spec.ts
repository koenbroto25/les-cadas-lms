import { test, expect, type Route } from '@playwright/test';

const classId = 'b1e8e7d2-7c11-4d7f-8c89-17a6b5f4a001';
const subjectId = '00000000-0000-4000-8000-000000000002';
const materialId = '5c13cbd3-69ea-4baf-ad12-6da09f6d4e33';
const tutor = { id: '00000000-0000-4000-8000-000000000003', email: 'tutor.journey@example.invalid', fullName: 'Tutor Journey', role: 'teacher' };
const student = { id: '00000000-0000-4000-8000-000000000004', email: 'student.journey@example.invalid', fullName: 'Student Journey', role: 'student' };

async function json(route: Route, body: unknown, status = 200) {
  await route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(body) });
}

test('Tutor uploads H5P draft while preview and publication stay fail-closed; Student cannot access it', async ({ page }) => {
  let activeUser = tutor;
  let material: Record<string, any> | null = null;
  let uploadRequests = 0;
  let previewRequests = 0;
  let previewGrantRequests = 0;
  let publishRequests = 0;

  await page.route('**/api/**', async route => {
    const request = route.request();
    const url = new URL(request.url());
    const method = request.method();
    const pathname = url.pathname;

    // The test deliberately exercises the real fail-closed contract. Never rewrite
    // authenticated H5P asset URLs to same-origin fixtures.
    if (pathname.includes('/h5p-preview/')) {
      previewRequests += 1;
      return json(route, { error: 'h5p_isolated_origin_required' }, 409);
    }
    if (pathname.includes('/h5p-content/')) {
      return json(route, { error: 'h5p_isolated_origin_required' }, 409);
    }
    if (pathname === '/api/teacher/materials/' + materialId + '/h5p-grant') {
      previewGrantRequests += 1;
      return json(route, { error: 'h5p_isolated_origin_required' }, 409);
    }

    if (pathname === '/api/auth/me') return json(route, { error: 'authentication_required' }, 401);
    if (pathname === '/api/auth/login' && method === 'POST') {
      const body = request.postDataJSON() as { email: string };
      activeUser = body.email === student.email ? student : tutor;
      return json(route, { user: activeUser });
    }
    if (pathname === '/api/auth/logout' && method === 'POST') return json(route, {}, 204);

    if (pathname === '/api/teacher/classes') return json(route, { classes: [
      { id: classId, name: 'Kelas Journey', school_level: 'SD', grade: 5, academic_year: '2026/2027',
        student_count: 1, material_count: material ? 1 : 0, subjects: [{ id: subjectId, name: 'Matematika' }] },
    ] });
    if (pathname === '/api/teacher/classes/' + classId + '/materials') {
      return json(route, { materials: material ? [material] : [] });
    }
    if (pathname === '/api/teacher/materials' && method === 'POST') {
      material = {
        id: materialId, title: 'H5P Perkalian Kelas 5', description: 'Materi H5P untuk perjalanan uji',
        content_kind: 'h5p', content_data: { fixtureKey: 'sd-mathematics', packageAvailable: false },
        publication_status: 'draft', sort_order: 0, subject_name: 'Matematika',
      };
      return json(route, { material: { id: materialId } }, 201);
    }
    if (pathname === '/api/teacher/materials/' + materialId + '/h5p-package' && method === 'PUT') {
      if (!material) return json(route, { error: 'material_not_found' }, 404);
      uploadRequests += 1;
      if (uploadRequests === 1) return json(route, { error: 'temporary_upload_failure' }, 503);
      material.content_data = {
        fixtureKey: 'sd-mathematics', packageAvailable: true, packageVersion: 1, packageSha256: 'a'.repeat(64),
      };
      return json(route, { status: 'valid', version: 1, sha256: 'a'.repeat(64),
        validation: { mainLibrary: 'H5P.LesCadasQuiz', libraryCount: 1, fileCount: 6, uncompressedBytes: 3523 } });
    }
    if (pathname === '/api/teacher/materials/' + materialId && method === 'PATCH') {
      if (!material) return json(route, { error: 'material_not_found' }, 404);
      const patch = request.postDataJSON() as { publicationStatus?: string };
      if (patch.publicationStatus === 'published') {
        publishRequests += 1;
        return json(route, { error: 'h5p_isolated_origin_required' }, 409);
      }
      return json(route, { material });
    }
    if (pathname === '/api/student/classes') return json(route, { classes: [
      { id: classId, name: 'Kelas Journey', school_level: 'SD', grade: 5, academic_year: '2026/2027',
        subjects: [{ id: subjectId, name: 'Matematika' }] },
    ] });
    if (pathname === '/api/student/materials') return json(route, { materials: [] });
    if (pathname === '/api/student/progress') return json(route, { progress: [] });
    return json(route, { error: 'unmocked_api_' + pathname }, 500);
  });

  await page.goto('/login');
  await page.getByLabel('Email').fill(tutor.email);
  await page.getByRole('textbox', { name: 'Kata sandi' }).fill('Journey-Test-Password-2026!');
  await page.getByRole('button', { name: 'Masuk ke LMS' }).click();
  await page.getByRole('button', { name: 'Materi', exact: true }).click();
  await page.getByRole('textbox', { name: 'Mata pelajaran' }).click();
  await page.getByRole('option', { name: 'Matematika' }).click();
  await page.getByLabel('Judul').fill('H5P Perkalian Kelas 5');
  await page.getByRole('textbox', { name: 'Jenis' }).click();
  await page.getByRole('option', { name: 'Paket H5P' }).click();
  await page.getByLabel('Berkas H5P (.h5p)').setInputFiles({
    name: 'sd-mathematics.h5p', mimeType: 'application/zip', buffer: Buffer.from('synthetic-h5p-upload'),
  });
  await page.getByRole('button', { name: 'Simpan draft' }).click();
  await expect(page.getByRole('alert')).toContainText('Draft “H5P Perkalian Kelas 5” sudah tersimpan');
  const recoveryCard = page.locator('.class-admin-card').filter({ hasText: 'H5P Perkalian Kelas 5' });
  await recoveryCard.getByLabel('Unggah atau ganti paket H5P (.h5p)').setInputFiles({
    name: 'sd-mathematics-retry.h5p', mimeType: 'application/zip', buffer: Buffer.from('synthetic-h5p-retry-upload'),
  });
  await recoveryCard.getByRole('button', { name: 'Unggah dan validasi' }).click();
  await expect(recoveryCard.getByText('Paket H5P tervalidasi dan tersimpan')).toBeVisible();
  expect(uploadRequests).toBe(2);

  await recoveryCard.getByRole('button', { name: 'Pratinjau H5P' }).click();
  await expect(recoveryCard.getByRole('alert')).toContainText('Paket H5P unggahan sementara dinonaktifkan demi keamanan');
  expect(previewGrantRequests).toBe(1);
  expect(previewRequests).toBe(0);
  await recoveryCard.getByRole('button', { name: 'Publikasikan' }).click();
  await expect.poll(() => publishRequests).toBe(1);
  await expect(recoveryCard.getByText('draft', { exact: true })).toBeVisible();

  await page.getByRole('button', { name: 'Keluar' }).click();
  await expect(page).toHaveURL(url => url.pathname === '/');
  await page.locator('.public-header-cta').click();
  await expect(page).toHaveURL(url => url.pathname === '/login');
  await page.getByLabel('Email').fill(student.email);
  await page.getByRole('textbox', { name: 'Kata sandi' }).fill('Journey-Test-Password-2026!');
  await page.getByRole('button', { name: 'Masuk ke LMS' }).click();
  await page.getByRole('button', { name: 'Materi belajar' }).click();
  await expect(page.getByText('H5P Perkalian Kelas 5', { exact: true })).toHaveCount(0);
  await expect(page.locator('iframe.h5p-iframe')).toHaveCount(0);
});

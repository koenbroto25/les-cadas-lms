import { test, expect, type Page, type Route } from '@playwright/test';

const classId = 'b1e8e7d2-7c11-4d7f-8c89-17a6b5f4a001';
const subjectId = '00000000-0000-4000-8000-000000000002';
const materialId = '5c13cbd3-69ea-4baf-ad12-6da09f6d4e33';
const tutor = { id: '00000000-0000-4000-8000-000000000003', email: 'tutor.journey@example.invalid', fullName: 'Tutor Journey', role: 'teacher' };
const student = { id: '00000000-0000-4000-8000-000000000004', email: 'student.journey@example.invalid', fullName: 'Student Journey', role: 'student' };

async function json(route: Route, body: unknown, status = 200) {
  await route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(body) });
}

test('Tutor authors, uploads, previews and publishes H5P; Student completes it; Tutor sees results', async ({ page }) => {
  let activeUser = tutor;
  let material: Record<string, any> | null = null;
  let progress: Record<string, any> | null = null;
  let attemptCount = 0;
  let receivedXapi = 0;
  let uploadRequests = 0;
  let learnerState: unknown[] = [];

  await page.route('**/api/**', async route => {
    const request = route.request();
    const url = new URL(request.url());
    const method = request.method();
    const pathname = url.pathname;

    // Reuse the repository's deterministic fixture package as the browser asset source
    // for both Tutor preview and Student playback; no external storage or database is used.
    const previewMarker = '/h5p-preview/';
    const studentMarker = '/h5p-content/';
    if (pathname.includes(previewMarker) || pathname.includes(studentMarker)) {
      const marker = pathname.includes(previewMarker) ? previewMarker : studentMarker;
      const assetPath = pathname.split(marker)[1];
      url.pathname = '/h5p-fixtures/sd-mathematics/' + assetPath;
      return route.continue({ url: url.toString() });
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
      if (patch.publicationStatus) material.publication_status = patch.publicationStatus;
      return json(route, { material });
    }
    if (pathname === '/api/teacher/results') return json(route, { results: progress ? [
      { student_id: student.id, student_name: student.fullName, material_id: materialId,
        material_title: 'H5P Perkalian Kelas 5', attempts_count: attemptCount, best_score: 100,
        completed: true, last_completed_at: '2026-12-25T00:00:00.000Z' },
    ] : [] });

    if (pathname === '/api/student/classes') return json(route, { classes: [
      { id: classId, name: 'Kelas Journey', school_level: 'SD', grade: 5, academic_year: '2026/2027',
        subjects: [{ id: subjectId, name: 'Matematika' }] },
    ] });
    if (pathname === '/api/student/materials') return json(route, { materials:
      material?.publication_status === 'published' ? [{
        id: materialId, title: 'H5P Perkalian Kelas 5', description: 'Materi H5P untuk perjalanan uji',
        content_kind: 'h5p', content_data: material.content_data, class_name: 'Kelas Journey',
        subject_name: 'Matematika', completion_status: progress?.completion_status ?? 'not_started',
      }] : [] });
    if (pathname === '/api/student/progress') return json(route, { progress: progress ? [{
      material_id: materialId, title: 'H5P Perkalian Kelas 5', completion_status: progress.completion_status,
      best_score: progress.best_score, attempts_count: progress.attempts_count,
      last_accessed_at: '2026-12-25T00:00:00.000Z', completed_at: '2026-12-25T00:00:00.000Z',
    }] : [] });
    if (pathname === '/api/student/materials/' + materialId + '/open' && method === 'POST') {
      return material?.publication_status === 'published'
        ? json(route, { status: 'opened' })
        : json(route, { error: 'published_enrolled_material_not_found' }, 404);
    }
    if (pathname === '/api/student/materials/' + materialId + '/h5p-state') {
      if (method === 'GET') return json(route, { contentUserData: learnerState });
      if (method === 'PUT') {
        const body = request.postDataJSON() as { contentUserData?: unknown[] };
        learnerState = body.contentUserData ?? [];
        return json(route, { status: 'saved', saved: learnerState.length });
      }
    }
    if (pathname === '/api/student/materials/' + materialId + '/xapi' && method === 'POST') {
      receivedXapi += 1;
      attemptCount += 1;
      progress = { completion_status: 'completed', best_score: 100, attempts_count: attemptCount };
      return json(route, { status: 'recorded', attemptNumber: attemptCount });
    }
    return json(route, { error: 'unmocked_api_' + pathname }, 500);
  });

  await page.goto('/');
  await page.getByLabel('Email').fill(tutor.email);
  await page.getByLabel('Password').fill('Journey-Test-Password-2026!');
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

  await page.getByRole('button', { name: 'Pratinjau H5P' }).click();
  const tutorPreview = page.frameLocator('iframe.h5p-iframe').locator('.h5p-content');
  await expect(tutorPreview.locator('input[type="radio"]')).toHaveCount(3);
  await expect(page.getByText('Mode pratinjau Tutor — hasil dan status siswa tidak dicatat.')).toBeVisible();
  expect(receivedXapi).toBe(0);

  await page.getByRole('button', { name: 'Publikasikan' }).click();
  await expect(page.locator('.class-admin-heading').getByText('published')).toBeVisible();
  await expect(recoveryCard.getByRole('button', { name: 'Pratinjau H5P' })).toHaveCount(0);

  await page.getByRole('button', { name: 'Keluar' }).click();
  await page.getByLabel('Email').fill(student.email);
  await page.getByLabel('Password').fill('Journey-Test-Password-2026!');
  await page.getByRole('button', { name: 'Masuk ke LMS' }).click();
  await page.getByRole('button', { name: 'Materi belajar' }).click();
  await page.getByRole('button', { name: 'Mulai belajar' }).click();
  const studentActivity = page.frameLocator('iframe.h5p-iframe').locator('.h5p-content');
  await expect(studentActivity.locator('input[type="radio"]')).toHaveCount(3);
  await studentActivity.locator('input[type="radio"]').nth(1).check();
  await studentActivity.getByRole('button', { name: 'Check answer' }).click();
  await expect.poll(() => receivedXapi).toBe(1);
  await expect(page.getByText('Hasil belajar tersimpan.')).toBeVisible();

  await page.getByRole('button', { name: 'Keluar' }).click();
  await page.getByLabel('Email').fill(tutor.email);
  await page.getByLabel('Password').fill('Journey-Test-Password-2026!');
  await page.getByRole('button', { name: 'Masuk ke LMS' }).click();
  await page.getByRole('button', { name: 'Hasil belajar' }).click();
  await expect(page.getByRole('heading', { name: 'Hasil belajar' })).toBeVisible();
  await expect(page.getByText('H5P Perkalian Kelas 5', { exact: true })).toBeVisible();
  await expect(page.getByText('Selesai', { exact: true })).toBeVisible();
});

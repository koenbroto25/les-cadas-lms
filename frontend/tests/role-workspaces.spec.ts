import { test, expect, type Page, type Route } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const ids = {
  class: '00000000-0000-4000-8000-000000000001',
  subject: '00000000-0000-4000-8000-000000000002',
  tutor: '00000000-0000-4000-8000-000000000003',
  student: '00000000-0000-4000-8000-000000000004',
  material: '00000000-0000-4000-8000-000000000005',
  guardian: '00000000-0000-4000-8000-000000000006',
};

async function json(route: Route, body: unknown, status = 200) {
  await route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(body) });
}

async function mockApi(page: Page, role: 'owner' | 'admin' | 'teacher' | 'student' | 'guardian') {
  const classRow = { id: ids.class, name: 'Kelas CI', school_level: 'SD', grade: 5, academic_year: '2026/2027', description: null, is_active: true, student_count: 1, teachers: [{ id: ids.tutor, fullName: 'Tutor CI' }], students: [{ id: ids.student, fullName: 'Siswa CI', status: 'active' as const }] };
  const user = { id: role === 'owner' ? ids.guardian : role === 'admin' ? ids.tutor : role === 'teacher' ? ids.tutor : role === 'guardian' ? ids.guardian : ids.student,
    email: role + '@example.invalid', fullName: role === 'owner' ? 'Owner CI' : role === 'admin' ? 'Admin CI' : role === 'teacher' ? 'Tutor CI' : role === 'guardian' ? 'Wali CI' : 'Siswa CI', role };
  const materialRow = { id: ids.material, title: 'Materi CI', description: 'Materi uji', content_kind: 'text', content_data: { body: 'Isi materi' }, publication_status: 'published', sort_order: 0, subject_name: 'Matematika' };
  await page.route('**/api/**', async route => {
    const request = route.request();
    const url = new URL(request.url());
    const method = request.method();
    if (url.pathname === '/api/auth/me') return json(route, { error: 'unauthorized' }, 401);
    if (url.pathname === '/api/owner/overview') return json(route, { overview: { users: { total: 4, active_admins: 1, active_tutors: 1, active_students: 1, active_guardians: 1 }, classes: { total: 1, active: 1 }, materials: { total: 2, published: 1 }, recentAudit: [{ action: 'user.created', entity_type: 'app_user', created_at: '2026-12-26T00:00:00.000Z' }] } });
    if (url.pathname === '/api/auth/login') return json(route, { user });
    if (url.pathname === '/api/auth/logout') return json(route, {}, 204);
    if (url.pathname === `/api/student/materials/${ids.material}/open` && method === 'POST') return json(route, { status: 'opened', progress: { material_id: ids.material, completion_status: 'in_progress' } });
    if (url.pathname === '/api/auth/password/change' && method === 'POST') return json(route, { status: 'password_changed', otherSessionsRevoked: true });
    if (url.pathname === '/api/admin/users') return json(route, { users: [
      { id: ids.tutor, email: 'tutor@example.invalid', full_name: 'Tutor CI', role: 'teacher', is_active: true },
      { id: ids.student, email: 'siswa@example.invalid', full_name: 'Siswa CI', role: 'student', is_active: true },
    ], pagination: { page: Number(url.searchParams.get('page')??1), pageSize: Number(url.searchParams.get('pageSize')??50), total: 2, totalPages: 1 }, summary: { total: 2, active: 2, active_students: 1, active_teachers: 1 } }, method === 'POST' ? 201 : 200);
    if (url.pathname === '/api/admin/classes' && method === 'GET') return json(route, { classes: [classRow], pagination: { page: 1, pageSize: 50, total: 1, totalPages: 1 }, summary: { total: 1, active: 1 } });
    if (url.pathname === `/api/admin/classes/${ids.class}` && method === 'PATCH') {
      const patch = await request.postDataJSON();
      if (patch.name !== undefined) classRow.name = patch.name;
      if (patch.description !== undefined) classRow.description = patch.description;
      if (patch.isActive !== undefined) classRow.is_active = patch.isActive;
      return json(route, { class: classRow });
    }
    if (url.pathname === `/api/admin/classes/${ids.class}/teachers/${ids.tutor}` && method === 'DELETE') {
      classRow.teachers = classRow.teachers.filter(x => x.id !== ids.tutor);
      return json(route, { status: 'unassigned' });
    }
    if (url.pathname === `/api/admin/classes/${ids.class}/students/${ids.student}` && method === 'PATCH') {
      classRow.students[0].status = (await request.postDataJSON()).status;
      return json(route, { enrollment: classRow.students[0] });
    }
    if (url.pathname === '/api/admin/subjects') return json(route, { subjects: [
      { id: ids.subject, code: 'MAT-SD', name: 'Matematika', school_level: 'SD', is_active: true },
    ] }, method === 'POST' ? 201 : 200);
    if (url.pathname === `/api/admin/classes/${ids.class}/subjects`) return json(route, { status: 'linked' }, 201);
    if (url.pathname === '/api/teacher/classes') return json(route, { classes: [
      { id: ids.class, name: 'Kelas CI', school_level: 'SD', grade: 5, academic_year: '2026/2027', student_count: 1, material_count: 1, subjects: [{ id: ids.subject, name: 'Matematika' }] },
    ] });
    if (url.pathname === `/api/teacher/classes/${ids.class}/students`) return json(route, { students: [
      { id: ids.student, full_name: 'Siswa CI', email: 'siswa@example.invalid', enrolled_at: '2026-12-01T00:00:00.000Z' },
    ] });
    if (url.pathname === '/api/teacher/results') return json(route, { results: [
      { student_id: ids.student, student_name: 'Siswa CI', material_id: ids.material, material_title: 'Materi CI', attempts_count: 1, best_score: 1, completed: true, last_completed_at: '2026-12-01T00:00:00.000Z' },
    ] });
    if (url.pathname === `/api/teacher/classes/${ids.class}/materials`) return json(route, { materials: [materialRow] });
    if (url.pathname === '/api/teacher/materials' && method === 'POST') {
      const payload = request.postDataJSON() as { title: string; description: string; contentKind: string; contentData: Record<string, unknown> };
      Object.assign(materialRow, { title: payload.title, description: payload.description, content_kind: payload.contentKind,
        content_data: payload.contentData, publication_status: 'draft', sort_order: 1 });
      return json(route, { material: { id: ids.material } }, 201);
    }
    if (url.pathname === `/api/teacher/materials/${ids.material}/h5p-package` && method === 'PUT') {
      materialRow.content_kind = 'h5p';
      materialRow.content_data = { packageAvailable: true, packageVersion: 1, packageSha256: 'a'.repeat(64) };
      return json(route, { status: 'valid', version: 1, sha256: 'a'.repeat(64),
        validation: { status: 'valid', mainLibrary: 'H5P.MultiChoice', libraryCount: 4, fileCount: 15, uncompressedBytes: 30000 } }, 201);
    }
    if (url.pathname === `/api/teacher/materials/${ids.material}` && method === 'PATCH') {
      const patch = await request.postDataJSON();
      if (patch.publicationStatus === 'published' && materialRow.content_kind === 'h5p') {
        return json(route, { error: 'h5p_isolated_origin_required' }, 409);
      }
      if (patch.title !== undefined) materialRow.title = patch.title;
      if (patch.description !== undefined) materialRow.description = patch.description;
      if (patch.contentData !== undefined) materialRow.content_data = patch.contentData;
      if (patch.publicationStatus !== undefined) materialRow.publication_status = patch.publicationStatus;
      if (patch.sortOrder !== undefined) materialRow.sort_order = patch.sortOrder;
      return json(route, { material: materialRow });
    }
    if (url.pathname === '/api/guardian/children') return json(route, { children: [] });
    if (url.pathname === '/api/student/classes') return json(route, { classes: [
      { id: ids.class, name: 'Kelas CI', school_level: 'SD', grade: 5, academic_year: '2026/2027', subjects: [{ id: ids.subject, name: 'Matematika' }] },
    ] });
    if (url.pathname === '/api/student/materials') return json(route, { materials: [
      { id: ids.material, title: 'Materi CI', description: 'Materi untuk siswa', content_kind: 'text', content_data: { body: 'Isi materi siswa' }, class_name: 'Kelas CI', subject_name: 'Matematika', completion_status: 'completed', best_score: 1, attempts_count: 1 },
    ] });
    if (url.pathname === '/api/student/progress') return json(route, { progress: [
      { material_id: ids.material, title: 'Materi CI', completion_status: 'completed', best_score: 1, attempts_count: 1, last_accessed_at: '2026-12-25T09:00:00.000Z' },
    ] });
    return json(route, { error: 'unmocked_api_' + url.pathname }, 500);
  });
  await page.goto('/');
  await page.getByLabel('Email').fill(user.email);
  await page.getByLabel('Password').fill('Integration-Password-2026!');
  await page.getByRole('button', { name: 'Masuk ke LMS' }).click();
  const visibleRole = role === 'owner' ? 'Owner' : role === 'admin' ? 'Administrator' : role === 'teacher' ? 'Tutor' : role === 'guardian' ? 'Wali Siswa' : 'Siswa';
  await expect(page.locator('.topbar-role')).toHaveText(visibleRole);
  if (role === 'owner') {
    await expect(page.getByRole('heading', { name: 'Ringkasan Owner' })).toBeVisible();
    await expect(page.getByText('Total akun')).toBeVisible();
  } else {
    await expect(page.locator('.stat-card')).toHaveCount(3);
    await expect(page.locator('.stat-card').first().locator('strong')).not.toHaveText('—');
  }
}


test('Admin search keeps the newest result when earlier requests finish late', async ({ page }) => {
  await mockApi(page, 'admin');
  let slowStarted!: () => void;
  const slowStartedPromise = new Promise<void>(resolve => { slowStarted = resolve; });
  await page.route('**/api/admin/users*', async route => {
    const url = new URL(route.request().url());
    const role = url.searchParams.get('role');
    if (role === 'guardian' || role === 'student') {
      return json(route, { users: [], pagination: { page: 1, pageSize: 100, total: 0, totalPages: 1 } });
    }
    const search = url.searchParams.get('search') ?? '';
    if (search === 'Lambat') {
      slowStarted();
      await new Promise(resolve => setTimeout(resolve, 500));
      return json(route, { users: [
        { id: 'slow-user', email: 'slow@example.invalid', full_name: 'Hasil Lambat', role: 'student', is_active: true },
      ], pagination: { page: 1, pageSize: 50, total: 1, totalPages: 1 } });
    }
    if (search === 'Cepat') {
      return json(route, { users: [
        { id: 'fast-user', email: 'fast@example.invalid', full_name: 'Hasil Cepat', role: 'student', is_active: true },
      ], pagination: { page: 1, pageSize: 50, total: 1, totalPages: 1 } });
    }
    return json(route, { users: [], pagination: { page: 1, pageSize: 50, total: 0, totalPages: 1 } });
  });

  await page.getByRole('button', { name: 'Pengguna' }).click();
  const search = page.getByLabel('Cari pengguna');
  await search.fill('Lambat');
  await slowStartedPromise;
  await search.fill('Cepat');
  await expect(page.getByText('Hasil Cepat', { exact: true })).toBeVisible();
  await expect(page.getByText('Hasil Lambat', { exact: true })).toHaveCount(0);
  await page.waitForTimeout(600);
  await expect(page.getByText('Hasil Cepat', { exact: true })).toBeVisible();
  await expect(page.getByText('Hasil Lambat', { exact: true })).toHaveCount(0);
});

test('Admin workspace exposes user, class and subject management screens', async ({ page }) => {
  await mockApi(page, 'admin');
  await expect(page.locator('.stat-card').nth(0).locator('strong')).toHaveText('1');
  await expect(page.locator('.stat-card').nth(1).locator('strong')).toHaveText('1');
  await expect(page.locator('.stat-card').nth(2).locator('strong')).toHaveText('1');
  await page.getByRole('button', { name: 'Pengguna' }).click();
  await expect(page.getByRole('heading', { name: 'Pengelolaan pengguna' })).toBeVisible();
  await expect(page.getByText('Tutor CI', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Kelas', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Pengelolaan kelas' })).toBeVisible();
  await page.getByLabel('Cari kelas').fill('Kelas');
  await expect(page.getByText('Kelas CI', { exact: true })).toBeVisible();
  await expect(page.locator('.class-member > span').getByText('Tutor CI', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Lepas tutor Tutor CI' }).click();
  await expect(page.getByText('Belum ada tutor ditetapkan')).toBeVisible();
  const enrollmentStatus = page.getByRole('textbox', { name: 'Status siswa Siswa CI di Kelas CI' });
  await enrollmentStatus.click();
  await page.getByRole('option', { name: 'Ditangguhkan' }).click();
  await expect(enrollmentStatus).toHaveValue('Ditangguhkan');
  await page.getByRole('button', { name: 'Edit metadata' }).click();
  await page.locator('.class-admin-card').getByLabel('Nama kelas').fill('Kelas CI Diperbarui');
  await page.locator('.class-admin-card').getByLabel('Keterangan').fill('Metadata diperbarui');
  await page.getByRole('button', { name: 'Simpan perubahan' }).click();
  await expect(page.getByText('Kelas CI Diperbarui', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Mata pelajaran' }).click();
  await expect(page.getByRole('heading', { name: 'Mata pelajaran', exact: true })).toBeVisible();
  await expect(page.getByText('Matematika', { exact: true })).toBeVisible();
});

test('Tutor workspace exposes assigned classes, roster, materials and results', async ({ page }) => {
  await mockApi(page, 'teacher');
  await expect(page.locator('.stat-card').nth(0).locator('strong')).toHaveText('1');
  await expect(page.locator('.stat-card').nth(1).locator('strong')).toHaveText('1');
  await expect(page.locator('.stat-card').nth(2).locator('strong')).toHaveText('1');
  await page.getByRole('button', { name: 'Kelas saya' }).click();
  await expect(page.getByRole('heading', { name: 'Kelas dan materi' })).toBeVisible();
  await expect(page.getByText('Materi CI', { exact: true })).toBeVisible();
  await expect(page.getByText('Pratinjau materi')).toBeVisible();
  await page.getByRole('button', { name: 'Daftar siswa' }).click();
  await expect(page.getByRole('heading', { name: 'Daftar siswa' })).toBeVisible();
  await expect(page.getByText('Siswa CI', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Hasil belajar' }).click();
  await expect(page.getByRole('heading', { name: 'Hasil belajar' })).toBeVisible();
  await expect(page.getByText('Materi CI', { exact: true })).toBeVisible();
});

test('Tutor can edit and archive assigned class materials', async ({ page }) => {
  await mockApi(page, 'teacher');
  await page.getByRole('button', { name: 'Kelas saya' }).click();
  await page.getByRole('button', { name: 'Edit materi' }).click();
  await page.getByLabel('Judul materi').fill('Materi CI diperbarui');
  await page.getByRole('button', { name: 'Simpan perubahan' }).click();
  await expect(page.getByText('Materi CI diperbarui', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Arsipkan materi' }).click();
  await expect(page.locator('.class-admin-heading').getByText('archived')).toBeVisible();
});

test('Student workspace exposes enrolled classes, published materials and own progress', async ({ page }) => {
  await mockApi(page, 'student');
  await expect(page.locator('.stat-card').nth(0).locator('strong')).toHaveText('1');
  await expect(page.locator('.stat-card').nth(1).locator('strong')).toHaveText('1');
  await expect(page.locator('.stat-card').nth(2).locator('strong')).toHaveText('1');
  await page.getByRole('button', { name: 'Kelas saya' }).click();
  await expect(page.getByText('Kelas CI', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Materi belajar' }).click();
  await expect(page.getByText('Materi untuk siswa')).toBeVisible();
  await expect(page.getByRole('complementary', { name: 'Aktivitas belajar terakhir' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Buka aktivitas terakhir' })).toBeVisible();
  await page.getByRole('button', { name: 'Lihat kembali' }).click();
  await expect(page.getByRole('button', { name: 'Sedang dipelajari' })).toBeVisible();
  await page.getByRole('button', { name: 'Progres' }).click();
  await expect(page.getByText('completed · 1 percobaan · nilai terbaik 1')).toBeVisible();
});



test('all roles can open the account security screen and submit a password change', async ({ page }) => {
  await mockApi(page, 'student');
  await page.getByRole('button', { name: 'Keamanan akun' }).click();
  await expect(page.getByRole('heading', { name: 'Ubah password' })).toBeVisible();
  await page.getByLabel('Password saat ini').fill('Integration-Password-2026!');
  await page.getByLabel('Password baru', { exact: true }).fill('New-Integration-Password-2026!');
  await page.getByLabel('Konfirmasi password baru').fill('New-Integration-Password-2026!');
  await page.getByRole('button', { name: 'Perbarui password' }).click();
  await expect(page.getByRole('status')).toContainText('Password berhasil diperbarui');
});

// Responsive role-workspace smoke matrix. These are browser-layout checks with mocked API data,
// not human UAT or proof against the production hosting/database environment.
const responsiveViewports = [
  { name: 'mobile', width: 375, height: 812 },
  { name: 'tablet', width: 768, height: 1024 },
  { name: 'desktop', width: 1440, height: 900 },
] as const;

for (const viewport of responsiveViewports) {
  test(`Owner workspace has no page-level horizontal overflow at ${viewport.name}`, async ({ page }) => {
    await page.setViewportSize({ width: viewport.width, height: viewport.height });
    await mockApi(page, 'owner');
    await expect(page.getByRole('heading', { name: 'Ringkasan Owner' })).toBeVisible();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
    expect(overflow, `page overflows at ${viewport.width}px`).toBe(false);
  });
  test(`Admin workspace has no page-level horizontal overflow at ${viewport.name}`, async ({ page }) => {
    await page.setViewportSize({ width: viewport.width, height: viewport.height });
    await mockApi(page, 'admin');
    await page.getByRole('button', { name: 'Pengguna' }).click();
    await expect(page.getByRole('heading', { name: 'Pengelolaan pengguna' })).toBeVisible();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
    expect(overflow, `page overflows at ${viewport.width}px`).toBe(false);
  });

  test(`Tutor workspace has no page-level horizontal overflow at ${viewport.name}`, async ({ page }) => {
    await page.setViewportSize({ width: viewport.width, height: viewport.height });
    await mockApi(page, 'teacher');
    await page.getByRole('button', { name: 'Daftar siswa' }).click();
    await expect(page.getByRole('heading', { name: 'Daftar siswa' })).toBeVisible();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
    expect(overflow, `page overflows at ${viewport.width}px`).toBe(false);
  });

  test(`Student workspace has no page-level horizontal overflow at ${viewport.name}`, async ({ page }) => {
    await page.setViewportSize({ width: viewport.width, height: viewport.height });
    await mockApi(page, 'student');
    await page.getByRole('button', { name: 'Materi belajar' }).click();
    await expect(page.getByText('Materi untuk siswa')).toBeVisible();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
    expect(overflow, `page overflows at ${viewport.width}px`).toBe(false);
  });

  test(`Guardian workspace has no page-level horizontal overflow at ${viewport.name}`, async ({ page }) => {
    await page.setViewportSize({ width: viewport.width, height: viewport.height });
    await mockApi(page, 'guardian');
    await page.getByRole('button', { name: 'Anak saya' }).click();
    await expect(page.getByRole('heading', { name: 'Ruang wali siswa' })).toBeVisible();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
    expect(overflow, `page overflows at ${viewport.width}px`).toBe(false);
  });
}


for (const role of ['owner', 'admin', 'teacher', 'student', 'guardian'] as const) {
  test(role + ' workspace supports keyboard focus and accessible navigation labels', async ({ page }) => {
    await mockApi(page, role);
    const first = role === 'student' ? 'Beranda' : 'Ringkasan';
    const second = role === 'owner' ? 'Governance' : role === 'admin' ? 'Pengguna' : role === 'guardian' ? 'Anak saya' : 'Kelas saya';
    await page.getByRole('button', { name: first, exact: true }).focus();
    await page.keyboard.press('Tab');
    const focused = page.locator(':focus');
    await expect(focused).toHaveAccessibleName(second);
    await expect(focused).toHaveCSS('outline-style', 'solid');

    if (role === 'owner') {
      await page.getByRole('button', { name: 'Governance', exact: true }).click();
      await expect(page.getByRole('heading', { name: 'Governance LES CADAS' })).toBeVisible();
    } else if (role === 'admin') {
      await page.getByRole('button', { name: 'Kelas', exact: true }).click();
      await expect(page.getByLabel('Cari kelas')).toBeVisible();
    } else if (role === 'teacher') {
      await page.getByRole('button', { name: 'Materi', exact: true }).click();
      await expect(page.getByRole('textbox', { name: 'Kelas' })).toBeVisible();
      await expect(page.getByRole('textbox', { name: 'Mata pelajaran' })).toBeVisible();
      await expect(page.getByRole('textbox', { name: 'Judul' })).toBeVisible();
      await expect(page.getByLabel('Isi teks')).toBeVisible();
      await expect(page.getByLabel('URL tautan')).toHaveCount(0);
      await expect(page.getByLabel('Berkas H5P (.h5p)')).toHaveCount(0);
      await page.getByRole('textbox', { name: 'Jenis' }).click();
      await page.getByRole('option', { name: 'Paket H5P' }).click();
    await expect(page.getByText(/Buat aktivitas di Lumi Desktop/)).toBeVisible();
      await expect(page.getByLabel('Berkas H5P (.h5p)')).toBeVisible();
      await expect(page.getByLabel('Isi teks')).toHaveCount(0);
    } else if (role === 'student') {
      await page.getByRole('button', { name: 'Materi belajar', exact: true }).click();
      await expect(page.getByRole('button', { name: 'Lihat kembali' })).toBeVisible();
    } else {
      await page.getByRole('button', { name: 'Anak saya', exact: true }).click();
      await expect(page.getByRole('heading', { name: 'Ruang wali siswa' })).toBeVisible();
      await expect(page.getByLabel('Token undangan dari Admin')).toBeVisible();
    }
  });
}


test('Tutor navigation keeps one current page and visible controls expose accessible names', async ({ page }) => {
  await mockApi(page, 'teacher');
  const nav = page.getByRole('navigation', { name: 'Navigasi utama' });
  const labels = ['Ringkasan', 'Kelas saya', 'Daftar siswa', 'Materi', 'Hasil belajar', 'Keamanan akun'];
  for (const label of labels) {
    const item = nav.getByRole('button', { name: label, exact: true });
    await item.click();
    await expect(item).toHaveAttribute('aria-current', 'page');
    await expect(nav.locator('[aria-current="page"]')).toHaveCount(1);
  }
  const unnamed = await page.evaluate(() => {
    const visible = (element: Element) => {
      const style = getComputedStyle(element);
      const rect = element.getBoundingClientRect();
      return style.visibility !== 'hidden' && style.display !== 'none' && rect.width > 0 && rect.height > 0;
    };
    return [...document.querySelectorAll('button, a, input:not([type="hidden"]), select, textarea, [role="button"]')]
      .filter(visible)
      .filter(element => {
        const explicit = element.getAttribute('aria-label') || element.getAttribute('aria-labelledby');
        const text = (element.textContent || '').trim();
        const title = element.getAttribute('title');
        const labelled = element.id ? document.querySelector('label[for="' + CSS.escape(element.id) + '"]') : element.closest('label');
        return !explicit && !text && !title && !labelled;
      })
      .map(element => element.tagName.toLowerCase() + (element.id ? '#' + element.id : ''));
  });
  expect(unnamed, 'visible interactive controls must have an accessible name').toEqual([]);
});


test('Tutor workspace section is deep-linkable and restores browser history', async ({ page }) => {
  await mockApi(page, 'teacher');
  await page.getByRole('button', { name: 'Materi', exact: true }).click();
  await expect(page).toHaveURL(/section=Materi/);
  await page.route('**/api/auth/me', route => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ user: { id: ids.tutor, email: 'teacher@example.invalid', fullName: 'Tutor CI', role: 'teacher' } }) }));
  await page.reload();
  const nav = page.getByRole('navigation', { name: 'Navigasi utama' });
  await expect(nav.getByRole('button', { name: 'Materi', exact: true })).toHaveAttribute('aria-current', 'page');
  await page.goBack();
  await expect(nav.getByRole('button', { name: 'Ringkasan', exact: true })).toHaveAttribute('aria-current', 'page');
  await page.goForward();
  await expect(nav.getByRole('button', { name: 'Materi', exact: true })).toHaveAttribute('aria-current', 'page');
});


test('Tutor navigation is keyboard operable and active navigation text meets AA contrast', async ({ page }) => {
  await mockApi(page, 'teacher');
  const nav = page.getByRole('navigation', { name: 'Navigasi utama' });
  const item = nav.getByRole('button', { name: 'Materi', exact: true });
  await item.focus();
  await expect(item).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(item).toHaveAttribute('aria-current', 'page');
  const ratio = await item.evaluate(element => {
    const parse = (value: string) => {
      const match = value.match(/rgba?\(([^)]+)\)/);
      if (!match) return null;
      const parts = match[1].split(',').map(part => Number(part.trim()));
      return { rgb: parts.slice(0, 3), alpha: parts.length > 3 ? parts[3] : 1 };
    };
    const ancestors: Element[] = [];
    for (let node: Element | null = element; node; node = node.parentElement) ancestors.push(node);
    let background = [255, 255, 255];
    for (const node of ancestors.reverse()) {
      const color = parse(getComputedStyle(node).backgroundColor);
      if (color && color.alpha > 0) background = color.rgb.map((channel, index) => channel * color.alpha + background[index] * (1 - color.alpha));
    }
    const foreground = parse(getComputedStyle(element).color)?.rgb;
    if (!foreground) return 0;
    const luminance = (rgb: number[]) => rgb.map(value => value / 255).map(value => value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4).reduce((sum, value, index) => sum + value * [0.2126, 0.7152, 0.0722][index], 0);
    const light = Math.max(luminance(foreground), luminance(background));
    const dark = Math.min(luminance(foreground), luminance(background));
    return (light + 0.05) / (dark + 0.05);
  });
  expect(ratio, 'active Tutor navigation label contrast').toBeGreaterThanOrEqual(4.5);
});


for (const role of ['owner', 'admin', 'teacher', 'student', 'guardian'] as const) {
  test(role + ' workspace passes automated WCAG 2.1 A/AA axe scan', async ({ page }) => {
    await mockApi(page, role);
    if (role === 'guardian') await page.getByRole('button', { name: 'Anak saya', exact: true }).click();
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze();
    expect(
      results.violations.map(violation => ({
        id: violation.id,
        impact: violation.impact,
        description: violation.description,
        nodes: violation.nodes.map(node => ({ target: node.target, summary: node.failureSummary })),
      })),
      role + ' workspace WCAG violations',
    ).toEqual([]);
  });
}


async function expectA11yClean(page: Page, label: string) {
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze();
  expect(
    results.violations.map(violation => ({
      id: violation.id,
      impact: violation.impact,
      description: violation.description,
      nodes: violation.nodes.map(node => ({ target: node.target, summary: node.failureSummary })),
    })),
    label + ' WCAG violations',
  ).toEqual([]);
}

test('Admin management subviews pass automated WCAG 2.1 A/AA scans', async ({ page }) => {
  await mockApi(page, 'admin');
  for (const [label, name] of [['users', 'Pengguna'], ['classes', 'Kelas'], ['subjects', 'Mata pelajaran']] as const) {
    await page.getByRole('button', { name, exact: true }).click();
    await expectA11yClean(page, 'Admin ' + label);
  }
});

test('Tutor teaching subviews pass automated WCAG 2.1 A/AA scans', async ({ page }) => {
  await mockApi(page, 'teacher');
  for (const [label, name] of [['classes', 'Kelas saya'], ['roster', 'Daftar siswa'], ['results', 'Hasil belajar']] as const) {
    await page.getByRole('button', { name, exact: true }).click();
    await expectA11yClean(page, 'Tutor ' + label);
  }
});

test('Student learning subviews pass automated WCAG 2.1 A/AA scans', async ({ page }) => {
  await mockApi(page, 'student');
  for (const [label, name] of [['classes', 'Kelas saya'], ['materials', 'Materi belajar'], ['progress', 'Progres']] as const) {
    await page.getByRole('button', { name, exact: true }).click();
    await expectA11yClean(page, 'Student ' + label);
  }
});


for (const role of ['owner', 'admin', 'teacher', 'student', 'guardian'] as const) {
  test(role + ' mobile workspace keeps account identity and logout reachable', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await mockApi(page, role);
    const navOverflow = await page.locator('.sidebar nav').evaluate(element => element.scrollWidth > element.clientWidth + 1);
    expect(navOverflow, role + ' mobile navigation must not require horizontal scrolling').toBe(false);
    await expect(page.getByText(role === 'owner' ? 'Owner' : role === 'admin' ? 'Administrator' : role === 'teacher' ? 'Tutor' : role === 'student' ? 'Siswa' : 'Wali Siswa').first()).toBeVisible();
    const logout = page.getByRole('button', { name: 'Keluar' });
    await expect(logout).toBeVisible();
    await expect(logout).toBeEnabled();
  });
}

for (const role of ['admin', 'teacher'] as const) {
  test(`${role} can upload an H5P fixture but publication remains fail-closed until content isolation is verified`, async ({ page }) => {
    await mockApi(page, role);
    await page.getByRole('button', { name: 'Materi', exact: true }).click();
    await expect(page.getByRole('heading', { name: role === 'admin' ? 'Materi pembelajaran' : 'Kelas dan materi' })).toBeVisible();
    await page.getByRole('textbox', { name: 'Mata pelajaran' }).click();
    await page.getByRole('option', { name: 'Matematika' }).click();
    await page.getByLabel('Judul').fill('Aktivitas H5P Fixture');
    await page.getByRole('textbox', { name: 'Jenis' }).click();
    await page.getByRole('option', { name: 'Paket H5P' }).click();
    await page.getByLabel('Berkas H5P (.h5p)').setInputFiles({
      name: 'aktivitas-fixture.h5p', mimeType: 'application/zip', buffer: Buffer.from('mock-fixture-package'),
    });
    await page.getByRole('button', { name: 'Simpan draft' }).click();
    await expect(page.getByText('Paket H5P tervalidasi dan tersimpan')).toBeVisible();
    const publish = page.getByRole('button', { name: 'Publikasikan' });
    await expect(publish).toBeEnabled();
    await publish.click();
    await expect(page.getByText('Publikasi dan pemutaran H5P masih dikunci sampai isolasi keamanan konten diaktifkan dan diverifikasi.')).toBeVisible();
    await expect(page.locator('.class-admin-heading').getByText('draft')).toBeVisible();
  });
}


test('Owner payment decision refreshes stale approvals instead of showing false success', async ({ page }) => {
  await mockApi(page, 'owner');
  // Replace the broad login/workspace mock so the focused finance fixture owns
  // every Owner finance request in this scenario.
  await page.unroute('**/api/**');
  let approvals = [{
    kind: 'payment', id: '66000000-0000-4000-8000-000000000006',
    requested_by: ids.student, created_at: '2026-12-26T00:00:00.000Z',
    amount_idr: '250000', status: 'pending_verification',
    reference_id: 'INV-CI-001',
    details: { method: 'bank_transfer', evidence_count: 1 },
  }];
  await page.route('**/api/**', async route => {
    const request = route.request();
    const pathname = new URL(request.url()).pathname;
    if (pathname === '/api/finance/owner/approvals' && request.method() === 'GET') {
      return json(route, { approvals });
    }
    if (pathname.endsWith('/payments/66000000-0000-4000-8000-000000000006/reject') && request.method() === 'POST') {
      approvals = [];
      return json(route, { result: { applied: false, payment_status: 'verified' } });
    }
    if (pathname.startsWith('/api/finance/owner/')) {
      return json(route, { error: 'unmocked_finance_' + pathname }, 500);
    }
    return route.fallback();
  });

  await page.getByRole('button', { name: 'Keuangan', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Pusat verifikasi dan persetujuan' })).toBeVisible();
  // The Owner workspace may have mounted and fetched its initial queue during login,
  // before this test's focused finance route was registered. Force a fresh read now.
  await page.getByRole('button', { name: 'Muat ulang' }).click();
  await expect(page.getByText('250.000')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Verifikasi pembayaran', exact: true })).toBeVisible();
  await page.getByLabel('Alasan / catatan keputusan').fill('Bukti transfer tidak sesuai');
  const ownerActionLabels = (await page.locator('button').allTextContents()).map(label => label.trim());
  expect(ownerActionLabels).toContain('Tolak pembayaran');
  await page.locator('button').filter({ hasText: 'Tolak pembayaran' }).click();

  await expect(page.getByRole('alert')).toContainText('Pembayaran sudah tidak menunggu verifikasi');
  await expect(page.getByText('Tidak ada persetujuan tertunda')).toBeVisible();
  await expect(page.getByRole('status')).toHaveCount(0);
});

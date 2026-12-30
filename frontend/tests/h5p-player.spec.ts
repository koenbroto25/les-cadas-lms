import { test, expect } from '@playwright/test';

const student = { id: '9f6b82a0-ff23-4bca-a4a8-73e7b12c5f01', email: 'student.fixture@example.invalid', fullName: 'Fixture Student', role: 'student' };
const materialId = '3a91a9c1-47c8-4f8d-8b90-4b8e7d4b2c11';

for (const fixture of [
  { key: 'sd-mathematics', title: 'SD Mathematics — Basic Multiplication' },
  { key: 'smp-english', title: 'SMP English — Reading Comprehension' },
]) {
  test(`plays ${fixture.key} and forwards a bounded answered xAPI event`, async ({ page }) => {
    const received: Array<{ statement: Record<string, any> }> = [];
    page.on('pageerror', error => console.log('BROWSER_PAGE_ERROR', error.stack ?? error.message));
    page.on('console', message => { if (message.type() === 'error') console.log('BROWSER_CONSOLE_ERROR', message.text()); });
    page.on('requestfailed', request => console.log('REQUEST_FAILED', request.method(), request.url(), request.failure()?.errorText));
    page.on('response', async response => {
      const url = response.url();
      if (url.includes('/h5p-fixtures/') || url.includes('/h5p-player/')) {
        const type = response.headers()['content-type'] ?? '';
        const body = await response.text().catch(() => '');
        console.log('PLAYER_ASSET_RESPONSE', response.status(), type, url, JSON.stringify(body.slice(0, 120)));
      } else if (response.status() >= 400) {
        console.log('HTTP_ERROR', response.status(), url);
      }
    });
    await page.route('**/api/auth/me', route => route.fulfill({ json: { user: student } }));
    await page.route('**/api/student/classes', route => route.fulfill({ json: { classes: [
      { id: 'b1e8e7d2-7c11-4d7f-8c89-17a6b5f4a001', name: 'Kelas Uji', school_level: 'SD', grade: 5, academic_year: '2026/2027', subjects: [] },
    ] } }));
    await page.route('**/api/student/materials', route => route.fulfill({ json: { materials: [
      { id: materialId, title: fixture.title, description: 'Fixture browser test', content_kind: 'h5p',
        content_data: { fixtureKey: fixture.key }, class_name: 'Kelas Uji', subject_name: 'Uji', completion_status: 'not_started' },
    ] } }));
    await page.route('**/api/student/progress', route => route.fulfill({ json: { progress: [] } }));
    await page.route('**/api/student/materials/*/open', route => route.fulfill({ status: 200, json: { status: 'opened' } }));
  await page.route('**/api/student/materials/*/h5p-state', route => route.fulfill({ json: { contentUserData: [] } }));
    await page.route('**/api/student/materials/*/xapi', async route => {
      const body = route.request().postDataJSON() as { statement: Record<string, any> };
      received.push(body);
      await route.fulfill({ status: 200, json: { status: 'recorded' } });
    });

    await page.goto('/');
    await page.getByRole('button', { name: 'Materi belajar' }).click();
    await expect(page.getByRole('button', { name: 'Mulai belajar' })).toBeVisible();
    await page.getByRole('button', { name: 'Mulai belajar' }).click();
    for (const asset of ['/h5p-fixtures/' + fixture.key + '/h5p.json', '/h5p-fixtures/' + fixture.key + '/content/content.json', '/h5p-fixtures/' + fixture.key + '/libraries/H5P.LesCadasQuiz-1.0/library.json', '/h5p-player/frame.bundle.js']) {
      const assetResult = await page.evaluate(async url => { const response = await fetch(url); return { status: response.status, type: response.headers.get('content-type'), prefix: (await response.text()).slice(0, 60) }; }, asset);
      console.log('STATIC_ASSET', asset, JSON.stringify(assetResult));
    }
    const activity = page.frameLocator('iframe.h5p-iframe').locator('.h5p-content');
    await expect(activity.locator('input[type="radio"]')).toHaveCount(3);
    await activity.locator('input[type="radio"]').nth(1).check();
    await activity.getByRole('button', { name: 'Check answer' }).click();
    await expect.poll(() => received.length).toBe(1);
    const statement = received[0].statement;
    expect(statement.id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i);
    expect(statement.verb.id).toBe('http://adlnet.gov/expapi/verbs/answered');
    expect(statement.object.id).toBe('urn:les-cadas:h5p:' + materialId);
    expect(statement.result.score.raw).toBe(1);
    expect(statement.result.score.max).toBe(1);
    expect(statement.result.completion).toBe(true);
    await expect(page.getByText('Hasil belajar tersimpan.')).toBeVisible();
    await page.getByRole('button', { name: 'Beranda' }).click();
    await page.getByRole('button', { name: 'Materi belajar' }).click();
    await page.getByRole('button', { name: 'Mulai belajar' }).click();
    await expect(page.frameLocator('iframe.h5p-iframe').locator('.h5p-content input[type="radio"]')).toHaveCount(3);
  });
}

test('uploaded H5P package explains that playback is paused until isolated content origin is ready', async ({ page }) => {
  const packageMaterial = '4b02b9d2-5f2c-4a8a-9d4a-6a5f0d2e1c33';
  await page.route('**/api/auth/me', route => route.fulfill({ json: { user: student } }));
  await page.route('**/api/student/classes', route => route.fulfill({ json: { classes: [
    { id: 'b1e8e7d2-7c11-4d7f-8c89-17a6b5f4a001', name: 'Kelas Uji', school_level: 'SD', grade: 5, academic_year: '2026/2027', subjects: [] },
  ] } }));
  await page.route('**/api/student/materials', route => route.fulfill({ json: { materials: [
    { id: packageMaterial, title: 'Paket H5P Terunggah', description: 'Paket tervalidasi', content_kind: 'h5p',
      content_data: { packageAvailable: true, packageVersion: 1 }, class_name: 'Kelas Uji', subject_name: 'Uji', completion_status: 'not_started' },
  ] } }));
  await page.route('**/api/student/progress', route => route.fulfill({ json: { progress: [] } }));
  await page.route('**/api/student/materials/*/open', route => route.fulfill({ status: 200, json: { status: 'opened' } }));
  await page.route('**/api/student/materials/' + packageMaterial + '/h5p-grant', route =>
    route.fulfill({ status: 503, json: { error: 'h5p_isolated_origin_required' } }));
  let grantRequests = 0;
  await page.route('**/api/student/materials/' + packageMaterial + '/h5p-grant', route => {
    grantRequests += 1;
    return route.fulfill({ status: 503, json: { error: 'h5p_isolated_origin_required' } });
  });
  let manifestRequests = 0;
  await page.route('**/api/student/materials/' + packageMaterial + '/h5p-content/h5p.json', async route => {
    manifestRequests += 1;
    await route.fulfill({ status: 503, json: { error: 'h5p_isolated_origin_required' } });
  });

  await page.goto('/');
  await page.getByRole('button', { name: 'Materi belajar' }).click();
  await page.getByRole('button', { name: 'Mulai belajar' }).click();
  await expect(page.getByRole('alert')).toContainText('Paket H5P unggahan sementara dinonaktifkan demi keamanan');
  await expect(page.getByRole('alert')).toContainText('origin H5P terisolasi siap');
  await expect(page.locator('iframe.h5p-iframe')).toHaveCount(0);
  expect(grantRequests).toBe(1);
  expect(manifestRequests).toBe(0);
});

test('recovers from a transient H5P manifest load failure when Tutor/Student retries', async ({ page }) => {
  const studentUser = { id: '9f6b82a0-ff23-4bca-a4a8-73e7b12c5f01', email: 'student.fixture@example.invalid', fullName: 'Fixture Student', role: 'student' };
  const material = '3a91a9c1-47c8-4f8d-8b90-4b8e7d4b2c11';
  let manifestRequests = 0;
  await page.route('**/h5p-fixtures/sd-mathematics/h5p.json', async route => {
    manifestRequests += 1;
    if (manifestRequests === 1) return route.fulfill({ status: 503, body: 'temporary fixture failure' });
    return route.continue();
  });
  await page.route('**/api/auth/me', route => route.fulfill({ json: { user: studentUser } }));
  await page.route('**/api/student/classes', route => route.fulfill({ json: { classes: [{ id: 'b1e8e7d2-7c11-4d7f-8c89-17a6b5f4a001', name: 'Kelas Uji', school_level: 'SD', grade: 5, academic_year: '2026/2027', subjects: [] }] } }));
  await page.route('**/api/student/materials', route => route.fulfill({ json: { materials: [{ id: material, title: 'SD Mathematics — Basic Multiplication', description: 'Fixture browser test', content_kind: 'h5p', content_data: { fixtureKey: 'sd-mathematics' }, class_name: 'Kelas Uji', subject_name: 'Uji', completion_status: 'not_started' }] } }));
  await page.route('**/api/student/progress', route => route.fulfill({ json: { progress: [] } }));
  await page.route('**/api/student/materials/*/open', route => route.fulfill({ status: 200, json: { status: 'opened' } }));
  await page.route('**/api/student/materials/*/h5p-state', route => route.fulfill({ json: { contentUserData: [] } }));
  await page.route('**/api/student/materials/*/xapi', route => route.fulfill({ status: 200, json: { status: 'recorded' } }));
  await page.goto('/');
  await page.getByRole('button', { name: 'Materi belajar' }).click();
  await page.getByRole('button', { name: 'Mulai belajar' }).click();
  await expect(page.getByRole('alert')).toBeVisible();
  await page.getByRole('button', { name: 'Coba muat ulang aktivitas' }).click();
  await expect(page.frameLocator('iframe.h5p-iframe').locator('.h5p-content input[type="radio"]')).toHaveCount(3);
  expect(manifestRequests).toBeGreaterThanOrEqual(2);
});


test('multiple H5P instances isolate xAPI and remove listeners after unmount', async ({ page }) => {
  const firstId = '3a91a9c1-47c8-4f8d-8b90-4b8e7d4b2c11';
  const secondId = '4b02bac2-58d9-4a9e-9c01-5c9f8e5c3d22';
  const received: Array<{ statement: Record<string, any> }> = [];
  const studentUser = { ...student, fullName: 'Multi Player Student' };
  const classId = 'b1e8e7d2-7c11-4d7f-8c89-17a6b5f4a001';
  await page.route('**/api/auth/me', route => route.fulfill({ json: { user: studentUser } }));
  await page.route('**/api/student/classes', route => route.fulfill({ json: { classes: [
    { id: classId, name: 'Kelas Uji', school_level: 'SD', grade: 5, academic_year: '2026/2027', subjects: [] },
  ] } }));
  await page.route('**/api/student/materials', route => route.fulfill({ json: { materials: [
    { id: firstId, title: 'H5P Pertama', description: 'Instance pertama', content_kind: 'h5p',
      content_data: { fixtureKey: 'sd-mathematics' }, class_name: 'Kelas Uji', subject_name: 'Uji', completion_status: 'not_started' },
    { id: secondId, title: 'H5P Kedua', description: 'Instance kedua', content_kind: 'h5p',
      content_data: { fixtureKey: 'sd-mathematics' }, class_name: 'Kelas Uji', subject_name: 'Uji', completion_status: 'not_started' },
  ] } }));
  await page.route('**/api/student/progress', route => route.fulfill({ json: { progress: [] } }));
  await page.route('**/api/student/materials/*/open', route => route.fulfill({ status: 200, json: { status: 'opened' } }));
  await page.route('**/api/student/materials/*/h5p-state', route => route.fulfill({ json: { contentUserData: [] } }));
  await page.route('**/api/student/materials/*/xapi', async route => {
    received.push(route.request().postDataJSON() as { statement: Record<string, any> });
    await route.fulfill({ status: 200, json: { status: 'recorded' } });
  });

  await page.goto('/');
  await page.getByRole('button', { name: 'Materi belajar' }).click();
  const cards = page.locator('.class-admin-card');
  await cards.nth(0).getByRole('button', { name: 'Mulai belajar' }).click();
  await cards.nth(1).getByRole('button', { name: 'Mulai belajar' }).click();
  await expect(page.locator('.h5p-activity')).toHaveCount(2);
  await expect(cards.nth(0).frameLocator('iframe.h5p-iframe').locator('.h5p-content input[type="radio"]')).toHaveCount(3);
  await expect(cards.nth(1).frameLocator('iframe.h5p-iframe').locator('.h5p-content input[type="radio"]')).toHaveCount(3);

  for (const [index, expectedId] of [[0, firstId], [1, secondId]] as const) {
    const activity = cards.nth(index).frameLocator('iframe.h5p-iframe').locator('.h5p-content');
    await activity.locator('input[type="radio"]').nth(1).check();
    await activity.getByRole('button', { name: 'Check answer' }).click();
    await expect.poll(() => received.length).toBe(index + 1);
    expect(received[index].statement.object.id).toBe('urn:les-cadas:h5p:' + expectedId);
  }

  await page.getByRole('button', { name: 'Beranda' }).click();
  await expect(page.locator('.h5p-activity')).toHaveCount(0);
  const dispatched = await page.evaluate(async (id) => {
    const probe = document.createElement('iframe');
    document.body.append(probe);
    probe.contentWindow?.postMessage({ source: 'les-cadas-h5p', type: 'xapi', statement: {
      id: crypto.randomUUID(), verb: { id: 'http://adlnet.gov/expapi/verbs/answered' },
      object: { id: 'urn:les-cadas:h5p:' + id }, result: { score: { raw: 1, max: 1 }, completion: true },
    } }, location.origin);
    await new Promise(resolve => setTimeout(resolve, 50));
    probe.remove();
    return true;
  }, firstId);
  expect(dispatched).toBe(true);
  await page.waitForTimeout(100);
  expect(received).toHaveLength(2);

  // Re-mount a player after navigation and verify exactly one fresh listener is active.
  await page.getByRole('button', { name: 'Materi belajar' }).click();
  const firstCard = page.locator('.class-admin-card').filter({ hasText: 'H5P Pertama' });
  await firstCard.getByRole('button', { name: 'Mulai belajar' }).click();
  await expect(firstCard.frameLocator('iframe.h5p-iframe').locator('.h5p-content input[type="radio"]')).toHaveCount(3);
  await expect(firstCard.getByText('Pilih jawaban dan kirim untuk menyimpan hasil.')).toBeVisible();
  const dispatchAnswered = async () => page.evaluate((id) => {
    const dispatcher = (window as Window & { H5P?: { externalDispatcher?: { trigger?: (name: string, event: unknown) => void } } }).H5P?.externalDispatcher;
    if (typeof dispatcher?.trigger !== 'function') return false;
    dispatcher.trigger('xAPI', { data: { statement: {
      id: crypto.randomUUID(),
      verb: { id: 'http://adlnet.gov/expapi/verbs/answered' },
      object: { id: 'urn:les-cadas:h5p:' + id },
      result: { score: { raw: 1, max: 1 }, completion: true },
    } } });
    return true;
  }, firstId);
  const remountedActivity = firstCard.frameLocator('iframe.h5p-iframe').locator('.h5p-content');
  await remountedActivity.locator('input[type="radio"]').nth(1).check();
  await remountedActivity.getByRole('button', { name: 'Check answer' }).click();
  await expect.poll(() => received.length).toBe(3);
  await page.getByRole('button', { name: 'Beranda' }).click();
  await expect(page.locator('.h5p-activity')).toHaveCount(0);
  expect(await dispatchAnswered()).toBe(true);
  await page.waitForTimeout(100);
  expect(received).toHaveLength(3);
});


test('keeps the same logical attempt when a student reloads an unfinished activity', async ({ page }) => {
  const received: Array<{ statement: Record<string, any> }> = [];
  let eventCount = 0;
  await page.route('**/api/auth/me', route => route.fulfill({ json: { user: student } }));
  await page.route('**/api/student/classes', route => route.fulfill({ json: { classes: [
    { id: 'b1e8e7d2-7c11-4d7f-8c89-17a6b5f4a001', name: 'Kelas Uji', school_level: 'SD', grade: 5, academic_year: '2026/2027', subjects: [] },
  ] } }));
  await page.route('**/api/student/materials', route => route.fulfill({ json: { materials: [
    { id: materialId, title: 'SD Mathematics — Basic Multiplication', description: 'Attempt continuity fixture', content_kind: 'h5p',
      content_data: { fixtureKey: 'sd-mathematics' }, class_name: 'Kelas Uji', subject_name: 'Uji', completion_status: 'not_started' },
  ] } }));
  await page.route('**/api/student/progress', route => route.fulfill({ json: { progress: [] } }));
  await page.route('**/api/student/materials/*/open', route => route.fulfill({ status: 200, json: { status: 'opened' } }));
  await page.route('**/api/student/materials/*/h5p-state', route => route.fulfill({ json: { contentUserData: [] } }));
  await page.route('**/api/student/materials/*/xapi', async route => {
    const body = route.request().postDataJSON() as { statement: Record<string, any> };
    eventCount += 1;
    if (eventCount === 1) body.statement.result.completion = false;
    received.push(body);
    await route.fulfill({ status: 200, json: { status: 'recorded' } });
  });

  const sendUnfinishedAnswer = async () => {
    const previousCount = received.length;
    const player = page.frameLocator('iframe.h5p-iframe');
    await expect(player.locator('.h5p-content input[type="radio"]')).toHaveCount(3);
    await player.locator('.h5p-content').evaluate((_element, id) => {
      window.parent.postMessage({
        source: 'les-cadas-h5p',
        type: 'xapi',
        statement: {
          id: crypto.randomUUID(),
          verb: { id: 'http://adlnet.gov/expapi/verbs/answered' },
          object: { id: 'urn:les-cadas:h5p:' + id },
          result: { completion: false },
        },
      }, location.origin);
    }, materialId);
    await expect.poll(() => received.length).toBe(previousCount + 1);
  };

  await page.goto('/');
  await page.getByRole('button', { name: 'Materi belajar' }).click();
  await page.getByRole('button', { name: 'Mulai belajar' }).click();
  await sendUnfinishedAnswer();
  const originalRegistration = received[0].statement.context.registration;
  const storageKey = 'les-cadas:h5p:registration:' + encodeURIComponent(materialId);
  expect(originalRegistration).toBeTruthy();
  expect(received[0].statement.result.completion).toBe(false);
  await expect.poll(() => page.evaluate(key => sessionStorage.getItem(key), storageKey)).toBe(originalRegistration);

  await page.getByRole('button', { name: 'Beranda' }).click();
  await expect.poll(() => page.evaluate(key => sessionStorage.getItem(key), storageKey)).toBe(originalRegistration);
  await page.reload();
  await expect.poll(() => page.evaluate(key => sessionStorage.getItem(key), storageKey)).toBe(originalRegistration);
  await page.getByRole('button', { name: 'Materi belajar' }).click();
  await page.getByRole('button', { name: 'Mulai belajar' }).click();
  await sendUnfinishedAnswer();

  expect(received).toHaveLength(2);
  expect(received[1].statement.context.registration).toBe(originalRegistration);
});


test('restores the last saved H5P interaction state after a full page reload', async ({ page }) => {
  let savedState: Array<{ dataType: 'state'; previousState: string; subContentId: string }> = [];
  await page.route('**/api/auth/me', route => route.fulfill({ json: { user: student } }));
  await page.route('**/api/student/classes', route => route.fulfill({ json: { classes: [
    { id: 'b1e8e7d2-7c11-4d7f-8c89-17a6b5f4a001', name: 'Kelas Uji', school_level: 'SD', grade: 5, academic_year: '2026/2027', subjects: [] },
  ] } }));
  await page.route('**/api/student/materials', route => route.fulfill({ json: { materials: [
    { id: materialId, title: 'SD Mathematics — Basic Multiplication', description: 'Resume fixture', content_kind: 'h5p',
      content_data: { fixtureKey: 'sd-mathematics' }, class_name: 'Kelas Uji', subject_name: 'Uji', completion_status: 'in_progress' },
  ] } }));
  await page.route('**/api/student/progress', route => route.fulfill({ json: { progress: [] } }));
  await page.route('**/api/student/materials/*/open', route => route.fulfill({ status: 200, json: { status: 'opened' } }));
  await page.route('**/api/student/materials/*/xapi', route => route.fulfill({ status: 200, json: { status: 'recorded' } }));
  await page.route('**/api/student/materials/*/h5p-state', async route => {
    if (route.request().method() === 'GET') {
      await route.fulfill({ json: { contentUserData: savedState } });
      return;
    }
    const body = route.request().postDataJSON() as { contentUserData: typeof savedState };
    savedState = body.contentUserData;
    await route.fulfill({ json: { status: 'saved', saved: savedState.length } });
  });

  await page.goto('/');
  await page.getByRole('button', { name: 'Materi belajar' }).click();
  await page.getByRole('button', { name: 'Mulai belajar' }).click();
  const activity = page.frameLocator('iframe.h5p-iframe').locator('.h5p-content');
  await expect(activity.locator('input[type="radio"]')).toHaveCount(3);
  await activity.locator('input[type="radio"]').nth(1).check();

  await expect.poll(() => savedState.length, { timeout: 15000 }).toBeGreaterThan(0);
  expect(savedState[0].dataType).toBe('state');
  expect(JSON.parse(savedState[0].previousState)).toEqual({ selectedAnswer: 1 });

  await page.reload();
  await page.getByRole('button', { name: 'Materi belajar' }).click();
  await page.getByRole('button', { name: 'Mulai belajar' }).click();
  const restoredActivity = page.frameLocator('iframe.h5p-iframe').locator('.h5p-content');
  await expect(restoredActivity.locator('input[type="radio"]')).toHaveCount(3);
  await expect(restoredActivity.locator('input[type="radio"]').nth(1)).toBeChecked();
});

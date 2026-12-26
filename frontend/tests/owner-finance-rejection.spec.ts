import { test, expect } from '@playwright/test';

const paymentId = '66000000-0000-4000-8000-000000000006';
const owner = {
  id: '77000000-0000-4000-8000-000000000007',
  email: 'owner@example.invalid',
  fullName: 'Owner Finance CI',
  role: 'owner',
};
const pendingPayment = {
  kind: 'payment',
  id: paymentId,
  requested_by: '88000000-0000-4000-8000-000000000008',
  created_at: '2026-12-26T08:00:00.000Z',
  amount_idr: '250000',
  status: 'pending_verification',
  reference_id: '99000000-0000-4000-8000-000000000009',
  details: { method: 'bank_transfer', evidence_count: 1 },
};

test('Owner Finance opens from query navigation and handles a stale payment rejection', async ({ page }) => {
  const apiCalls: Array<{ method: string; path: string; body?: unknown }> = [];
  let approvalReads = 0;
  let rejectionSubmitted = false;

  await page.route('**/api/**', async route => {
    const request = route.request();
    const url = new URL(request.url());
    const method = request.method();
    const path = url.pathname;
    let body: unknown;
    if (method === 'POST' && request.postData()) {
      try { body = request.postDataJSON(); } catch { body = undefined; }
    }
    apiCalls.push({ method, path, body });

    if (path === '/api/auth/me') {
      return route.fulfill({ status: 401, contentType: 'application/json', body: JSON.stringify({ error: 'unauthorized' }) });
    }
    if (path === '/api/auth/login' && method === 'POST') {
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ user: owner }) });
    }
    if (path === '/api/owner/overview') {
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({
        overview: { users: { total: 4, active_admins: 1, active_tutors: 1, active_students: 1, active_guardians: 1 },
          classes: { total: 1, active: 1 }, materials: { total: 1, published: 1 }, recentAudit: [] },
      }) });
    }
    if (path === '/api/finance/owner/approvals' && method === 'GET') {
      approvalReads += 1;
      const approvals = rejectionSubmitted ? [] : [pendingPayment];
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ approvals }) });
    }
    if (path === `/api/finance/owner/payments/${paymentId}/reject` && method === 'POST') {
      rejectionSubmitted = true;
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({
        result: { applied: false, payment_status: 'verified' },
      }) });
    }
    return route.fulfill({ status: 404, contentType: 'application/json', body: JSON.stringify({ error: 'unmocked_api_' + path }) });
  });

  await page.goto('/');
  await page.getByLabel('Email').fill(owner.email);
  await page.getByLabel('Password').fill('Owner-Fixture-Password-2026!');
  await page.getByRole('button', { name: 'Masuk ke LMS' }).click();
  await expect(page.locator('.topbar-role')).toHaveText('Owner');

  const approvalsResponse = page.waitForResponse(response =>
    response.url().includes('/api/finance/owner/approvals') && response.request().method() === 'GET',
  );
  await page.getByRole('button', { name: 'Keuangan', exact: true }).click();
  await expect(page).toHaveURL(/\?section=Keuangan$/);
  await expect(page.getByRole('heading', { name: 'Pusat verifikasi dan persetujuan' })).toBeVisible();

  const approvals = await approvalsResponse;
  expect(approvals.status()).toBe(200);
  expect((await approvals.json()).approvals[0].kind).toBe('payment');
  await expect(page.getByRole('button', { name: 'Verifikasi pembayaran', exact: true })).toBeVisible();
  await expect(page.getByText(/250\.000/)).toBeVisible();
  await page.getByLabel('Alasan / catatan keputusan').fill('Bukti transfer perlu diperiksa ulang');
  const ownerFinanceDom = await page.evaluate(() => ({
    sections: Array.from(document.querySelectorAll('.finance-workspace')).map(section => ({ className: section.className, text: section.textContent, html: section.innerHTML.slice(-3000) })),
    buttons: Array.from(document.querySelectorAll('button')).map(button => ({ text: button.textContent, aria: button.getAttribute('aria-label'), testId: button.getAttribute('data-testid'), html: button.outerHTML })),
  }));
  console.log('OWNER_FINANCE_DOM', JSON.stringify(ownerFinanceDom));
  const rejectButton = page.getByRole('button', { name: 'Tolak pembayaran', exact: true });
  await expect(rejectButton).toBeVisible();

  const rejectionResponse = page.waitForResponse(response =>
    response.url().endsWith(`/api/finance/owner/payments/${paymentId}/reject`) && response.request().method() === 'POST',
  );
  await rejectButton.click();
  const response = await rejectionResponse;
  expect(response.status()).toBe(200);
  expect(await response.json()).toEqual({ result: { applied: false, payment_status: 'verified' } });

  await expect(page.getByRole('alert')).toContainText('Pembayaran sudah tidak menunggu verifikasi (status: verified)');
  await expect(page.getByText('Tidak ada persetujuan tertunda')).toBeVisible();
  expect(approvalReads).toBeGreaterThanOrEqual(3);
  expect(apiCalls.some(call => call.path === '/api/finance/owner/approvals' && call.method === 'GET')).toBe(true);
  expect(apiCalls.some(call => call.path === `/api/finance/owner/payments/${paymentId}/reject`
    && call.method === 'POST' && (call.body as { reason?: string })?.reason === 'Bukti transfer perlu diperiksa ulang')).toBe(true);
});

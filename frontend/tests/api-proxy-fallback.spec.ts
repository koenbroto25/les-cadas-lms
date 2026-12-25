import { test, expect } from '@playwright/test';

test('unmocked API calls use the deterministic test stub instead of a refused proxy', async ({ request }) => {
  const response = await request.get('http://127.0.0.1:4173/api/__playwright_unmocked_probe');
  expect(response.status()).toBe(501);
  expect(response.headers()['x-les-cadas-test-api']).toBe('unmocked');
  await expect(response.json()).resolves.toMatchObject({
    error: 'test_api_unmocked',
    method: 'GET',
    path: '/api/__playwright_unmocked_probe',
  });
});

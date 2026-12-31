import { test, expect } from '@playwright/test';
import { createServer } from 'node:http';
import { generateKeyPairSync } from 'node:crypto';
import { createH5PContentHost } from '../../backend/dist/h5p-content-host.js';
import { issueH5PGrant } from '../../backend/dist/h5p-grants.js';

const keyPair = generateKeyPairSync('ed25519');
const privateKey = keyPair.privateKey.export({ type: 'pkcs8', format: 'pem' }).toString();
const publicKey = keyPair.publicKey.export({ type: 'spki', format: 'pem' }).toString();
const materialId = '3a91a9c1-47c8-4f8d-8b90-4b8e7d4b2c11';
const subjectId = '9f6b82a0-ff23-4bca-a4a8-73e7b12c5f01';
const storageKey = materialId + '/' + 'c'.repeat(64);

test('serves a grant-scoped asset across distinct browser origins without sending LMS cookies', async ({ page, context, baseURL }) => {
  const lmsOrigin = new URL(baseURL!).origin;
  const host = createH5PContentHost({
    publicKey,
    parentOrigin: lmsOrigin,
    isGrantRevoked: async () => false,
    readAsset: async (key, path) => key === storageKey && path === 'content/content.json'
      ? { bytes: Buffer.from('{"origin":"isolated"}'), contentType: 'application/json' } : null,
  });
  let observedCookie: string | undefined;
  let observedAllowOrigin: string | undefined;
  const server = createServer((request, response) => {
    observedCookie = request.headers.cookie;
    host(request, response);
    const allowOrigin = response.getHeader('Access-Control-Allow-Origin');
    observedAllowOrigin = typeof allowOrigin === 'string' ? allowOrigin : undefined;
  });
  await new Promise<void>(resolve => server.listen(0, '0.0.0.0', resolve));
  const address = server.address();
  if (!address || typeof address === 'string') throw new Error('content host did not bind');
  const contentOrigin = 'http://localhost:' + address.port;
  const grant = issueH5PGrant({
    materialId, storageKey, subjectId, assetPrefix: 'content',
    privateKey, ttlSeconds: 120,
  });
  try {
    await context.addCookies([{ name: 'les_cadas_session', value: 'lms-only-cookie', url: lmsOrigin }]);
    await page.goto(baseURL!);
    const result = await page.evaluate(async ({ url, expectedOrigin }) => {
      const response = await fetch(url, { mode: 'cors', credentials: 'omit', cache: 'no-store' });
      return {
        status: response.status,
        body: await response.text(),
        origin: expectedOrigin,
      };
    }, {
      url: contentOrigin + '/asset/' + encodeURIComponent(grant) + '/content/content.json',
      expectedOrigin: lmsOrigin,
    });
    expect(contentOrigin).not.toBe(lmsOrigin);
    expect(result.status).toBe(200);
    expect(result.body).toBe('{"origin":"isolated"}');
    expect(observedAllowOrigin).toBe(lmsOrigin);
    expect(observedCookie).toBeUndefined();
  } finally {
    await new Promise<void>((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
  }
});

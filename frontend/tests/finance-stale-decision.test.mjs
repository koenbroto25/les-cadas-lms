import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const sourceUrl = new URL('../src/FinanceWorkspace.tsx', import.meta.url);
const source = await readFile(fileURLToPath(sourceUrl), 'utf8');

test('Owner stale payment decisions refresh approvals without showing false success', () => {
  assert.match(source, /response\.result\?\.applied === false/);
  assert.match(source, /await load\(\);[\s\S]*?Pembayaran tidak ditemukan/);
  assert.match(source, /Pembayaran sudah tidak menunggu verifikasi/);
  assert.match(source, /payment_status/);
  assert.match(source, /data-testid="owner-payment-reject"/);
});

test('Owner payment rejection action remains restricted to payment approvals', () => {
  assert.match(source, /item\.kind === 'payment'[\s\S]*?owner-payment-reject/);
  assert.match(source, /decide\(item, 'rejected'\)/);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { createXapiEventQueue } from '../src/xapi-event-queue.mjs';

const ok = data => ({ ok: true, status: 200, data });
const fail = status => ({ ok: false, status, error: 'failure' });

test('serializes consecutive answered events in arrival order', async () => {
  const order = [];
  let release;
  const gate = new Promise(resolve => { release = resolve; });
  const queue = createXapiEventQueue({ send: async statement => {
    order.push('start:' + statement.id);
    if (statement.id === 'event-1') await gate;
    order.push('end:' + statement.id);
    return ok({ status: 'recorded' });
  }});
  const first = queue.enqueue({ id: 'event-1' });
  const second = queue.enqueue({ id: 'event-2' });
  await Promise.resolve();
  assert.deepEqual(order, ['start:event-1']);
  release();
  await Promise.all([first, second]);
  assert.deepEqual(order, ['start:event-1', 'end:event-1', 'start:event-2', 'end:event-2']);
});

test('retries transient server failures with the identical statement ID', async () => {
  const ids = [];
  let attempt = 0;
  const queue = createXapiEventQueue({ send: async statement => {
    ids.push(statement.id);
    attempt += 1;
    return attempt < 3 ? fail(503) : ok({ status: 'recorded' });
  }});
  await queue.enqueue({ id: 'stable-event-id', result: { score: { raw: 1, max: 2 } } });
  assert.deepEqual(ids, ['stable-event-id', 'stable-event-id', 'stable-event-id']);
});

test('does not retry validation or authorization failures', async () => {
  let attempts = 0;
  const errors = [];
  const queue = createXapiEventQueue({ send: async () => { attempts += 1; return fail(403); }, onError: e => errors.push(e.message) });
  await assert.rejects(queue.enqueue({ id: 'event-403' }));
  assert.equal(attempts, 1);
  assert.equal(errors.length, 1);
});

test('preserves duplicate event IDs for backend idempotency', async () => {
  const ids = [];
  const queue = createXapiEventQueue({ send: async statement => { ids.push(statement.id); return ok({ status: 'recorded' }); } });
  await queue.enqueue({ id: 'duplicate-id' });
  await queue.enqueue({ id: 'duplicate-id' });
  assert.deepEqual(ids, ['duplicate-id', 'duplicate-id']);
});

test('isolates global H5P dispatcher events to the matching material instance', async () => {
  const { isXapiEventForMaterial } = await import('../src/xapi-event-queue.mjs');
  const event = { object: { id: 'urn:les-cadas:h5p:material-a' } };
  assert.equal(isXapiEventForMaterial(event, 'material-a'), true);
  assert.equal(isXapiEventForMaterial(event, 'material-b'), false);
  assert.equal(isXapiEventForMaterial({ object: { id: 'urn:other' } }, 'material-a'), false);
  assert.equal(isXapiEventForMaterial(null, 'material-a'), false);
});

test('continues processing later events after a prior event exhausts transient retries', async () => {
  const calls = [];
  const queue = createXapiEventQueue({ maxAttempts: 2, send: async statement => {
    calls.push(statement.id);
    return statement.id === 'event-fails' ? fail(503) : ok({ status: 'recorded' });
  }});
  await assert.rejects(queue.enqueue({ id: 'event-fails' }), /failure/);
  const result = await queue.enqueue({ id: 'event-after-failure' });
  assert.deepEqual(result, { status: 'recorded' });
  assert.deepEqual(calls, ['event-fails', 'event-fails', 'event-after-failure']);
});

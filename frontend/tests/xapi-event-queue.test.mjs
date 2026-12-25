import test from 'node:test';
import assert from 'node:assert/strict';
import { completeXapiRegistration, createXapiEventQueue, getOrCreateXapiRegistration } from '../src/xapi-event-queue.mjs';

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

test('keeps one logical attempt registration across player remount and page reload', () => {
  const values = new Map();
  const sessionStorage = {
    getItem: key => values.has(key) ? values.get(key) : null,
    setItem: (key, value) => values.set(key, value),
    removeItem: key => values.delete(key),
  };
  let generated = 0;
  const createId = () => 'registration-' + (++generated);
  const firstMount = getOrCreateXapiRegistration(sessionStorage, 'material-a', createId);
  const remount = getOrCreateXapiRegistration(sessionStorage, 'material-a', createId);
  // A fresh module/storage consumer models a page reload in the same browser tab.
  const afterReload = getOrCreateXapiRegistration(sessionStorage, 'material-a', createId);
  assert.equal(firstMount, 'registration-1');
  assert.equal(remount, firstMount);
  assert.equal(afterReload, firstMount);
  assert.equal(generated, 1);
});

test('starts a new logical attempt only after completion was persisted', () => {
  const values = new Map();
  const sessionStorage = {
    getItem: key => values.has(key) ? values.get(key) : null,
    setItem: (key, value) => values.set(key, value),
    removeItem: key => values.delete(key),
  };
  let generated = 0;
  const createId = () => 'registration-' + (++generated);
  const first = getOrCreateXapiRegistration(sessionStorage, 'material-b', createId);
  assert.equal(completeXapiRegistration(sessionStorage, 'material-b', 'another-registration'), false);
  assert.equal(getOrCreateXapiRegistration(sessionStorage, 'material-b', createId), first);
  assert.equal(completeXapiRegistration(sessionStorage, 'material-b', first), true);
  const nextAttempt = getOrCreateXapiRegistration(sessionStorage, 'material-b', createId);
  assert.equal(nextAttempt, 'registration-2');
  assert.notEqual(nextAttempt, first);
});

test('does not share registrations between different materials', () => {
  const values = new Map();
  const sessionStorage = {
    getItem: key => values.has(key) ? values.get(key) : null,
    setItem: (key, value) => values.set(key, value),
    removeItem: key => values.delete(key),
  };
  let generated = 0;
  const createId = () => 'registration-' + (++generated);
  assert.notEqual(
    getOrCreateXapiRegistration(sessionStorage, 'material-one', createId),
    getOrCreateXapiRegistration(sessionStorage, 'material-two', createId),
  );
});

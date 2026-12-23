const test = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const { app } = require('../dist/app.js');

test('GET /api/health returns service liveness', async () => {
  const response = await request(app).get('/api/health');
  assert.equal(response.status, 200);
  assert.deepEqual(response.body, { status: 'ok', service: 'les-cadas-api' });
});

test('GET /api/ready refuses readiness when DATABASE_URL is absent', async () => {
  const response = await request(app).get('/api/ready');
  assert.equal(response.status, 503);
  assert.deepEqual(response.body, { status: 'not_ready', database: 'not_configured' });
});

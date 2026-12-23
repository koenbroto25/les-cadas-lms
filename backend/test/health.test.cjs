const test=require('node:test');const assert=require('node:assert/strict');const request=require('supertest');const {app}=require('../dist/app.js');
test('GET /api/health returns readiness payload',async()=>{const r=await request(app).get('/api/health');assert.equal(r.status,200);assert.deepEqual(r.body,{status:'ok',service:'les-cadas-api'});});

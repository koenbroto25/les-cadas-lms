const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '../..');
const modules = [['Auth','backend/src/auth.ts','/api/auth','authRouter'],['Owner','backend/src/owner.ts','/api/owner','ownerRouter'],['Admin','backend/src/admin.ts','/api/admin','router'],['Catalog','backend/src/catalog.ts','/api/admin','router'],['Tutor','backend/src/teacher.ts','/api/teacher','router'],['Learning','backend/src/learning.ts','/api','router'],['xAPI','backend/src/xapi.ts','/api/student','router'],['Guardian','backend/src/guardian.ts','/api/guardian','router'],['Finance','backend/src/finance.ts','/api/finance','financeRouter']];
const norm = route => route.replace(/:([A-Za-z0-9_]+)/g, '{$1}').replace(/\*/g, '{assetPath}');
test('OpenAPI inventory contains every source route declaration exactly once', () => {
 const spec = JSON.parse(fs.readFileSync(path.join(root,'docs/openapi.json'),'utf8')); const source=[];
 for (const [tag,file,prefix,obj] of modules) {
  const content=fs.readFileSync(path.join(root,file),'utf8');
  const re=new RegExp("^\\s*"+obj+"\\.(get|post|put|patch|delete)\\('([^']+)'",'gm');
  for (const m of content.matchAll(re)) source.push({method:m[1],path:norm(prefix+m[2])});
 }
 const declared=[]; for (const [path,ops] of Object.entries(spec.paths)) for (const method of Object.keys(ops)) declared.push({method,path});
 const key=x=>x.method+' '+x.path;
 assert.deepEqual(declared.map(key).sort(),source.map(key).sort()); assert.equal(source.length,65);
});
test('OpenAPI route entries declare cookie security, role annotations and schema maturity', () => {
 const spec=JSON.parse(fs.readFileSync(path.join(root,'docs/openapi.json'),'utf8'));
 assert.equal(spec.openapi,'3.1.0'); assert.ok(spec.components.securitySchemes.cookieAuth);
 for (const operations of Object.values(spec.paths)) for (const op of Object.values(operations)) {
  assert.ok(Array.isArray(op['x-required-roles']));
  assert.ok(['inventory-only; endpoint-specific request/response schemas remain to be completed','request-defined-response-pending','request-response-defined'].includes(op['x-schema-status']));
 }
 assert.equal(spec.paths['/api/auth/admin/bootstrap'].post['x-bootstrap-token-field'],'bootstrapToken');
 assert.equal(spec.paths['/api/auth/owner/bootstrap'].post['x-bootstrap-token-field'],'bootstrapToken');
 assert.ok(!spec.paths['/api/auth/admin/bootstrap'].post.parameters.some(p=>p.in==='header'&&p.name.includes('Bootstrap-Token')));
 //
});
test('all request-body schema references resolve to declared components', () => {
 const spec=JSON.parse(fs.readFileSync(path.join(root,'docs/openapi.json'),'utf8'));
 const schemas=spec.components?.schemas ?? {};
 for (const [route,methods] of Object.entries(spec.paths)) for (const [method,operation] of Object.entries(methods)) {
  const requestSchema=operation.requestBody?.content?.['application/json']?.schema;
  const requestRef=requestSchema?.$ref;
  if (requestRef) assert.ok(schemas[requestRef.split('/').at(-1)], method.toUpperCase()+' '+route+' request references missing '+requestRef);
  for (const [status,response] of Object.entries(operation.responses ?? {})) {
   const responseRef=response.content?.['application/json']?.schema?.$ref;
   if (responseRef) assert.ok(schemas[responseRef.split('/').at(-1)], method.toUpperCase()+' '+route+' '+status+' response references missing '+responseRef);
  }
 }
});

test('OpenAPI operation identifiers are unique and inventory-only debt remains explicit', () => {
 const spec = JSON.parse(fs.readFileSync(path.join(root,'docs/openapi.json'),'utf8'));
 const operations = Object.entries(spec.paths).flatMap(([path, methods]) => Object.entries(methods).map(([method, operation]) => ({ path, method, operation })));
 const ids = operations.map(({ operation }) => operation.operationId);
 assert.equal(ids.length, 65);
 assert.equal(new Set(ids).size, ids.length, 'operationId values must be unique for generated clients and traceability');
 const inventoryOnly = operations.filter(({ operation }) => operation['x-schema-status'] === 'inventory-only; endpoint-specific request/response schemas remain to be completed');
 const responsePending = operations.filter(({ operation }) => operation['x-schema-status'] === 'request-defined-response-pending');
 assert.equal(inventoryOnly.length, 62, 'update the API gap report when endpoint schema coverage changes');
 assert.equal(responsePending.length, 0, 'request-defined operations must have endpoint-specific response schemas');
  const complete = operations.filter(({ operation }) => operation['x-schema-status'] === 'request-response-defined');
  assert.equal(complete.length, 3, 'update the API gap report when endpoint schema coverage changes');
});

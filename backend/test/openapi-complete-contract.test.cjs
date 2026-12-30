const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const spec = JSON.parse(fs.readFileSync(path.join(__dirname, '../../docs/openapi.json'), 'utf8'));
const operations = Object.entries(spec.paths).flatMap(([route, methods]) => Object.entries(methods).map(([method, operation]) => ({ route, method, operation })));

test('all 67 inventoried API operations have endpoint-specific response contracts', () => {
  assert.equal(operations.length, 67);
  for (const { route, method, operation } of operations) {
    assert.equal(operation['x-schema-status'], 'request-response-defined', method.toUpperCase() + ' ' + route);
    const success = Object.entries(operation.responses).filter(([status]) => status.startsWith('2'));
    assert.ok(success.length > 0, method.toUpperCase() + ' ' + route + ' must document a success status');
    for (const [status, response] of success) {
      const schema = response.content?.['application/json']?.schema ?? response.content?.['application/octet-stream']?.schema;
      if (status === '204') assert.equal(response.content, undefined);
      else {
        assert.ok(schema, method.toUpperCase() + ' ' + route + ' ' + status + ' schema missing');
        assert.notEqual(schema.$ref, '#/components/schemas/GenericObject', method.toUpperCase() + ' ' + route + ' ' + status);
      }
    }
  }
});

test('path parameters are declared and required for every templated route', () => {
  for (const { route, method, operation } of operations) {
    const names = [...route.matchAll(/\{([^}]+)\}/g)].map(match => match[1]);
    for (const name of names) {
      const parameter = operation.parameters?.find(item => item.in === 'path' && item.name === name);
      assert.ok(parameter, method.toUpperCase() + ' ' + route + ' missing path parameter ' + name);
      assert.equal(parameter.required, true);
      if (name === 'assetPath') assert.equal(parameter.schema?.type, 'string');
      else if (route === '/api/finance/notifications/{id}/read') assert.match(parameter.schema?.pattern ?? '', /1,18/);
      else assert.equal(parameter.schema?.format, 'uuid');
    }
  }
});

test('Finance payment request contract matches runtime validator bounds', () => {
  const schema = spec.paths['/api/finance/admin/payments'].post.requestBody.content['application/json'].schema;
  assert.deepEqual(schema.required, ['invoiceId', 'amount', 'method', 'idempotencyKey']);
  assert.equal(schema.properties.amount.minimum, 1);
  assert.deepEqual(schema.properties.method.enum, ['cash', 'bank_transfer', 'e_wallet', 'other']);
  assert.equal(schema.properties.reference.maxLength, 160);
  assert.match(schema.properties.idempotencyKey.pattern, /16,128/);
});

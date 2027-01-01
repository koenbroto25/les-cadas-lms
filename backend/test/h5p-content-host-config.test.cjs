const test = require('node:test');
const assert = require('node:assert/strict');
const { readH5PContentHostConfig } = require('../dist/h5p-content-host-config.js');

const valid = {
  H5P_GRANT_PUBLIC_KEY: '-----BEGIN PUBLIC KEY-----\\n' + 'x'.repeat(80) + '\\n-----END PUBLIC KEY-----',
  H5P_PARENT_ORIGIN: 'https://les-cadas-lms-apphubsite.vercel.app',
  KV_REST_API_URL: 'https://redis.example.test',
  KV_REST_API_READ_ONLY_TOKEN: 'read-only-token',
  H5P_BLOB_SIGNER_URL: 'https://les-cadas-lms-apphubsite.vercel.app/api/h5p/blob-read-url',
};

test('content host accepts documented Vercel KV read-only environment names', () => {
  const config = readH5PContentHostConfig(valid);
  assert.equal(config.redisUrl, valid.KV_REST_API_URL);
  assert.equal(config.redisReadOnlyToken, valid.KV_REST_API_READ_ONLY_TOKEN);
  assert.equal(config.port, 8080);
});

test('content host supports portable Upstash read-only aliases', () => {
  const env = {
    ...valid,
    KV_REST_API_URL: '',
    KV_REST_API_READ_ONLY_TOKEN: '',
    UPSTASH_REDIS_REST_URL: 'https://upstash.example.test',
    UPSTASH_REDIS_REST_READ_ONLY_TOKEN: 'upstash-read-only',
  };
  const config = readH5PContentHostConfig(env);
  assert.equal(config.redisUrl, env.UPSTASH_REDIS_REST_URL);
  assert.equal(config.redisReadOnlyToken, env.UPSTASH_REDIS_REST_READ_ONLY_TOKEN);
});

test('content host never falls back to the LMS read-write token', () => {
  const env = { ...valid, KV_REST_API_READ_ONLY_TOKEN: '', UPSTASH_REDIS_REST_READ_ONLY_TOKEN: '', KV_REST_API_TOKEN: 'write-token' };
  assert.throws(() => readH5PContentHostConfig(env), /h5p_content_host_configuration_invalid/);
});

test('content host rejects insecure signer URL and invalid port', () => {
  assert.throws(() => readH5PContentHostConfig({ ...valid, H5P_BLOB_SIGNER_URL: 'http://example.test/api/h5p/blob-read-url' }), /h5p_content_host_configuration_invalid/);
  assert.throws(() => readH5PContentHostConfig({ ...valid, PORT: '70000' }), /h5p_content_host_configuration_invalid/);
});

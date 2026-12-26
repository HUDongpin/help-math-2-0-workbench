import assert from 'node:assert/strict';
import test from 'node:test';

import {loadLrsConfig} from '../lib/lrs-config.server';

function enabledEnvironment(
  overrides: Record<string, string | undefined> = {},
): NodeJS.ProcessEnv {
  return {
    NODE_ENV: 'test',
    LRS_ENABLED: 'true',
    LRS_ENDPOINT: 'https://lrs.example.test/xapi',
    LRS_USERNAME: 'test-user',
    LRS_PASSWORD: 'test-password',
    LRS_ACTOR_HMAC_SECRET: 'test-only-hmac-secret-that-is-at-least-32-bytes',
    ...overrides,
  };
}

test('LRS config uses the exact explicit variable names and normalizes the endpoint', () => {
  const result = loadLrsConfig(enabledEnvironment());
  assert.equal(result.ok, true);
  if (!result.ok) return;
  assert.equal(result.config.endpoint, 'https://lrs.example.test/xapi/');
  assert.equal(result.config.xapiVersion, '1.0.3');
  assert.equal(result.config.requestTimeoutMs, 8_000);
});

test('LRS config rejects aliases, insecure URLs, URL credentials, and unsupported versions', () => {
  assert.deepEqual(loadLrsConfig({
    NODE_ENV: 'test',
    LRS_ENABLED: 'true',
    LRS_ENDPOINT: 'https://lrs.example.test/xapi/',
    LRS_KEY: 'not-an-accepted-alias',
    LRS_SECRET: 'not-an-accepted-alias',
    LRS_ACTOR_HMAC_SECRET: 'test-only-hmac-secret-that-is-at-least-32-bytes',
  }), {ok: false, reason: 'missing-credentials'});
  assert.deepEqual(loadLrsConfig(enabledEnvironment({
    LRS_ENDPOINT: 'http://lrs.example.test/xapi/',
  })), {ok: false, reason: 'invalid-endpoint'});
  assert.deepEqual(loadLrsConfig(enabledEnvironment({
    LRS_ENDPOINT: 'https://user:password@lrs.example.test/xapi/',
  })), {ok: false, reason: 'invalid-endpoint'});
  assert.deepEqual(loadLrsConfig(enabledEnvironment({
    LRS_XAPI_VERSION: '2.0.0',
  })), {ok: false, reason: 'invalid-version'});
});

test('previous identity keys are explicit, bounded, and fail closed on malformed configuration', () => {
  const retiredAt = new Date(Date.now() - 1_000).toISOString();
  const entry = {secret: 'previous-test-secret-'.repeat(3), retiredAt};
  const loaded = loadLrsConfig(enabledEnvironment({LRS_IDENTITY_PREVIOUS_KEYS: JSON.stringify([entry])}));
  assert.ok(loaded.ok);
  assert.deepEqual(loaded.config.previousIdentityKeys, [{secret: entry.secret, retiredAtMs: Date.parse(retiredAt)}]);
  for (const raw of [
    '', '{', '{}', JSON.stringify([entry, entry]), JSON.stringify(Array(4).fill(entry)),
    JSON.stringify([{...entry, secret: 'short'}]),
    JSON.stringify([{...entry, secret: entry.secret + ' '}]),
    JSON.stringify([{...entry, retiredAt: 'not-a-date'}]),
    JSON.stringify([{...entry, retiredAt: new Date(Date.now() + 6 * 60_000).toISOString()}]),
    JSON.stringify([{...entry, unexpected: true}]),
  ]) {
    assert.deepEqual(loadLrsConfig(enabledEnvironment({LRS_IDENTITY_PREVIOUS_KEYS: raw})),
      {ok: false, reason: 'invalid-previous-identity-keys'});
  }
  assert.equal(loadLrsConfig(enabledEnvironment()).ok, true, 'existing configuration remains supported');
});

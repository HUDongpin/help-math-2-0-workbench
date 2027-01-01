import assert from 'node:assert/strict';
import test, {mock} from 'node:test';

// Run with --experimental-test-module-mocks --conditions=react-server.
let providerCalls = 0;
let providerSession: {userId: string | null; sessionId: string | null} | undefined;
mock.module('@clerk/nextjs/server', {namedExports: {
  auth: async () => {
    providerCalls += 1;
    if (!providerSession) throw new Error('Provider auth is forbidden in this fixture');
    return providerSession;
  },
}});
const {GET} = await import('../app/api/auth/session/route');
const {readAuthSession} = await import('../lib/clerk-auth-session.server');

async function isolatedAuth(mode: string, enabled: string, check: () => Promise<void>) {
  const fixture = {
    NODE_ENV: mode,
    CLERK_LOCAL_AUTH_ENABLED: enabled,
    CLERK_LOCAL_AUTH_ORIGIN: 'http://127.0.0.1:43261',
    NEXT_PUBLIC_CLERK_KEYLESS_DISABLED: 'true',
    NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY: 'pk_test_cmV2aWV3LWZpeHR1cmUuY2xlcmsuYWNjb3VudHMuZGV2JA',
    CLERK_SECRET_KEY: 'sk_test_synthetic_review_fixture',
  };
  const saved = Object.fromEntries(Object.keys(fixture).map(key => [key, process.env[key]]));
  const originalFetch = globalThis.fetch;
  let requests = 0;
  providerCalls = 0;
  globalThis.fetch = async () => {requests += 1; throw new Error('External requests are forbidden in this fixture');};
  try {
    Object.assign(process.env, fixture);
    await check();
    assert.equal(requests, 0);
  } finally {
    globalThis.fetch = originalFetch;
    providerSession = undefined;
    for (const [key, value] of Object.entries(saved)) {
      if (value === undefined) delete process.env[key]; else process.env[key] = value;
    }
  }
}

function assertPrivate(response: Response) {
  assert.match(response.headers.get('Cache-Control') ?? '', /private, no-store/);
  assert.match(response.headers.get('X-Robots-Tag') ?? '', /noindex, nofollow/);
}

for (const {name, mode, enabled} of [
  {name: 'production remains closed with the local flag and synthetic key forms', mode: 'production', enabled: 'true'},
  {name: 'disabled development auth does not contact the provider', mode: 'development', enabled: 'false'},
]) {
  test(name, () => isolatedAuth(mode, enabled, async () => {
    assert.deepEqual(await readAuthSession(), {status: 'disabled'});
    const response = await GET();
    assert.equal(response.status, 404);
    assert.equal(await response.text(), 'Not Found');
    assertPrivate(response);
    assert.equal(providerCalls, 0);
  }));
}

for (const session of [
  {userId: null, sessionId: null},
  {userId: 'synthetic-private-subject', sessionId: null},
  {userId: null, sessionId: 'synthetic-private-session'},
]) {
  test(`incomplete provider identity is signed out: ${JSON.stringify(session)}`, () => isolatedAuth('development', 'true', async () => {
    providerSession = session;
    assert.deepEqual(await readAuthSession(), {status: 'signed-out'});
    const response = await GET();
    assert.equal(response.status, 401);
    assert.deepEqual(await response.json(), {ok: false, status: 'signed-out'});
    assertPrivate(response);
    assert.equal(providerCalls, 2);
  }));
}

test('signed-in response discloses status without provider subject or session identifiers', () => isolatedAuth('development', 'true', async () => {
  providerSession = {userId: 'synthetic-private-subject', sessionId: 'synthetic-private-session'};
  assert.deepEqual(await readAuthSession(), {provider: 'clerk', providerSubject: providerSession.userId,
    sessionId: providerSession.sessionId, status: 'signed-in'});
  const response = await GET();
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), {ok: true, provider: 'clerk', status: 'signed-in'});
  assertPrivate(response);
  assert.equal(providerCalls, 2);
}));

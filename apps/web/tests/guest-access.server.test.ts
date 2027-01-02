import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import test from 'node:test';

import {NextRequest} from 'next/server';
import {CURRENT_JS_1751_PUBLIC_PRODUCTION, CURRENT_JS_1751_PUBLIC_PROJECT} from '../lib/current-js-1751-public-production';
import {DELETE, GET, POST} from '../app/api/guest-access/route';
import {GUEST_ACCESS_ENV, guestAccessEnabled, guestCredential, isGuestCredential} from '../lib/guest-access.server';

const password = 'abcde-fghij-kmnpq-23456';
const pair = (name: string) => `${name}:${createHash('sha256').update(`${name}.${password}`).digest('hex')}`;
const env = {[GUEST_ACCESS_ENV]: `${pair('guest-1')}, ${pair('guest-2')}`};

test('guest access is off without a usable setting', () => {
  for (const value of [undefined, '', 'guest-1', `guest-1:${password}`, 'guest-1:abc:def']) {
    assert.equal(guestAccessEnabled({[GUEST_ACCESS_ENV]: value}), false);
    assert.equal(guestCredential('guest-1', password, {[GUEST_ACCESS_ENV]: value}), null);
  }
});

test('only the matching username and password are accepted', () => {
  const first = guestCredential(' Guest-1 ', password.toUpperCase(), env);
  assert.ok(first && !first.includes(password));
  assert.ok(isGuestCredential(first, env));
  assert.notEqual(first, guestCredential('guest-1', password, env));
  assert.ok(isGuestCredential(guestCredential('guest-2', password, env)!, env));
  for (const [name, secret] of [
    ['guest-3', password], ['guest-1', 'abcde-fghij-kmnpq-23457'], ['guest-1', ''], [null, null], ['guest-1', {}],
  ]) assert.equal(guestCredential(name, secret, env), null);
});

test('a cookie stops working when its guest is removed', () => {
  const cookie = guestCredential('guest-1', password, env)!;
  assert.equal(isGuestCredential(cookie, env), true);
  assert.equal(isGuestCredential(cookie, {[GUEST_ACCESS_ENV]: pair('guest-2')}), false);
  for (const value of [undefined, '', 'guest-1', `guest-1.${password}`, cookie.replace('guest-1', 'guest-2'), `${cookie}.x`]) assert.equal(isGuestCredential(value, env), false);
});

test('the route signs guests in and out for this site only', async t => {
  const send = (body: string, origin = 'https://www.helpmath.ai') => POST(new Request('https://www.helpmath.ai/api/guest-access', {
    body, headers: {host: 'www.helpmath.ai', origin}, method: 'POST',
  }));
  const valid = JSON.stringify({username: 'guest-1', password});
  const original = process.env;
  process.env = {...original, NODE_ENV: 'production', VERCEL_ENV: 'production',
    VERCEL_PROJECT_ID: CURRENT_JS_1751_PUBLIC_PROJECT, LRS_ENABLED: 'false', CLERK_LOCAL_AUTH_ENABLED: 'false',
    HELP_MATH_1751_PUBLIC_PRODUCTION: CURRENT_JS_1751_PUBLIC_PRODUCTION,
    HELP_MATH_1751_PUBLIC_PRODUCTION_BUILD: CURRENT_JS_1751_PUBLIC_PRODUCTION};
  t.after(() => { process.env = original; });
  const status = (cookie = '', site = 'same-origin') => GET(new NextRequest('https://www.helpmath.ai/api/guest-access', {
    headers: {host: 'www.helpmath.ai', cookie, 'sec-fetch-site': site},
  }));
  delete process.env[GUEST_ACCESS_ENV];
  assert.equal(status().status, 404);
  assert.equal((await send(valid)).status, 404);
  process.env[GUEST_ACCESS_ENV] = env[GUEST_ACCESS_ENV];
  for (const change of [{LRS_ENABLED: 'true'}, {CLERK_LOCAL_AUTH_ENABLED: 'true'}, {VERCEL_ENV: 'preview'}]) {
    const allowed = process.env;
    process.env = {...allowed, ...change};
    assert.equal(status().status, 404);
    assert.equal((await send(valid)).status, 404);
    process.env = allowed;
  }
  assert.deepEqual(await status().json(), {invited: false});

  const accepted = await send(valid);
  assert.equal(accepted.status, 204);
  assert.match(accepted.headers.get('set-cookie')!, /^hm_guest_access=guest-1\.[^;]+;.*Secure; HttpOnly; SameSite=lax/iu);
  const cookie = accepted.headers.get('set-cookie')!.split(';')[0]!;
  assert.ok(!cookie.includes(password));
  assert.match(accepted.headers.get('set-cookie')!, /Path=\/api\/guest-access;/u);
  assert.equal(status(cookie, 'cross-site').status, 403);
  const confirmed = status(cookie);
  assert.deepEqual(await confirmed.json(), {invited: true});
  assert.equal(confirmed.headers.get('cache-control'), 'private, no-store, max-age=0');
  assert.equal(confirmed.headers.get('set-cookie'), null);
  assert.equal(accepted.headers.get('cache-control'), 'private, no-store, max-age=0');
  for (const [body, status] of [['{}', 401], ['null', 401], ['no', 400], [JSON.stringify({username: 'x'.repeat(2_000)}), 400]] as const) {
    const refused = await send(body);
    assert.equal(refused.status, status);
    assert.equal(refused.headers.get('set-cookie'), null);
  }
  assert.equal((await send(valid, 'https://example.org')).status, 403);

  const out = await DELETE(new Request('https://www.helpmath.ai/api/guest-access', {
    headers: {host: 'www.helpmath.ai', origin: 'https://www.helpmath.ai'}, method: 'DELETE',
  }));
  assert.match(out.headers.get('set-cookie')!, /^hm_guest_access=;.*Max-Age=0/iu);
});

import assert from 'node:assert/strict';
import test from 'node:test';

import {PILOT_BLOCKED_HEADER, pilotHost, texasEnabled} from '../lib/texas-pilot-access';

const env = {HELP_MATH_TEXAS_PILOT: '1'};
const open = (headers: Record<string, string>) => texasEnabled(env, pilotHost(new Headers(headers)));

test('the pilot opens for every local name, directly or after a locale rewrite', () => {
  for (const host of ['localhost', '127.0.0.1:4376', '[::1]:4376']) {
    assert.equal(open({host}), true, host);
    assert.equal(open({host: '127.0.0.1:4376', 'x-forwarded-host': host}), true, host);
  }
});

test('a public name stays blocked when a rewrite replaces Host with loopback', () => {
  assert.equal(open({host: 'www.helpmath.ai'}), false);
  assert.equal(open({host: '127.0.0.1:4376', 'x-forwarded-host': 'www.helpmath.ai'}), false);
  assert.equal(open({host: 'www.helpmath.ai', 'x-forwarded-host': '127.0.0.1'}), false);
  assert.equal(open({host: '127.0.0.1', 'x-forwarded-host': 'www.helpmath.ai, 127.0.0.1'}), false);
  assert.equal(open({host: '127.0.0.1', 'x-forwarded-host': '127.0.0.1.example.com'}), false);
  assert.equal(open({host: '127.0.0.1', 'x-forwarded-host': ''}), false);
  assert.equal(open({host: '127.0.0.1', [PILOT_BLOCKED_HEADER]: '1'}), false);
  assert.equal(open({}), false);
});

test('local names cannot override the flag or the Vercel block', () => {
  const host = pilotHost(new Headers({host: '127.0.0.1'}));
  assert.equal(texasEnabled({}, host), false);
  assert.equal(texasEnabled({...env, VERCEL: '1'}, host), false);
  assert.equal(texasEnabled({...env, VERCEL_ENV: 'preview'}, host), false);
  // The practice sign-in may run with the pilot, under the same limits.
  const practice = {...env, HELP_MATH_TRIAL_DEMO: '1'};
  assert.equal(texasEnabled(practice, host), true);
  assert.equal(texasEnabled(practice, 'www.helpmath.ai'), false);
  assert.equal(texasEnabled({...practice, VERCEL: '1'}, host), false);
});

import assert from 'node:assert/strict';
import test from 'node:test';

import {trialDemoEnabled, trialLimitsCourse} from '../lib/trial-demo-access';

const demo = {NODE_ENV: 'development', HELP_MATH_TRIAL_DEMO: '1'};

test('the demo requires an explicit local opt-in and a loopback host', () => {
  assert.equal(trialDemoEnabled({NODE_ENV: 'development'}, 'localhost'), false);
  for (const host of ['127.0.0.1:3275', 'localhost', '[::1]:3000']) {
    assert.equal(trialDemoEnabled(demo, host), true);
  }
  for (const host of [null, 'example.org', 'localhost.example.org', '192.168.0.8:3275']) {
    assert.equal(trialDemoEnabled(demo, host), false);
  }
});

test('deployed environments, account login and LRS stay separate from the demo', () => {
  for (const config of [
    {NODE_ENV: 'production'}, {VERCEL: '1'}, {VERCEL_ENV: 'preview'},
    {CLERK_LOCAL_AUTH_ENABLED: 'true'}, {LRS_ENABLED: 'true'},
  ]) {
    assert.equal(trialDemoEnabled({...demo, ...config}, 'localhost:3275'), false);
  }
});

test('the five-minute preview never limits a Grades 6-8 lesson', () => {
  for (const path of ['/courses/3/1', '/es/courses/5/13', '/en/courses/4/3', '/courses/3-5']) {
    assert.equal(trialLimitsCourse(path), true, path);
  }
  for (const path of ['/', '/account', '/courses/shared/nms002/1', '/es/courses/shared/geo001/8', '/en/courses/shared/dat001/7', '/courses/6/1']) {
    assert.equal(trialLimitsCourse(path), false, path);
  }
});

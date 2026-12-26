import assert from 'node:assert/strict';
import test from 'node:test';

import {
  isG678LocalOnlyAnimationId,
  loadClientAnimationModule,
} from '../lib/load-animation-module.client';

test('client loader routes only canonical shared placement IDs to local-only registry', () => {
  assert.equal(isG678LocalOnlyAnimationId('shared-alg001-l06-p040'), true);
  assert.equal(isG678LocalOnlyAnimationId('course-g04-l03-in-002'), false);
  assert.equal(isG678LocalOnlyAnimationId('shared-alg001-l6-p040'), false);
  assert.equal(isG678LocalOnlyAnimationId('../shared-alg001-l06-p040'), false);
});

test('production client loader closes shared modules before importing local registry', async () => {
  const original = process.env.NODE_ENV;
  try {
    Reflect.set(process.env, 'NODE_ENV', 'production');
    assert.equal(
      await loadClientAnimationModule('shared-alg001-l06-p040'),
      undefined,
    );
  } finally {
    if (original === undefined) Reflect.deleteProperty(process.env, 'NODE_ENV');
    else Reflect.set(process.env, 'NODE_ENV', original);
  }
});

test('the default loader table is empty and the maintained table resolves a page on demand', async () => {
  assert.equal(await loadClientAnimationModule('shared-alg001-l06-p040'), undefined);
  // A computed path keeps the 2,282 pages out of the web typecheck.
  const registry = await import(new URL('../../../packages/demos/src/local-only-animation-registry.ts', import.meta.url).href);
  assert.equal(registry.registeredLocalOnlyAnimationKeys.length, 2282);
  const animationModule = await registry.loadLocalOnlyAnimationModule('shared-alg001-l06-p040');
  assert.equal(animationModule?.key, 'shared-alg001-l06-p040');
  assert.equal(animationModule?.maturity, 'private-current-js');
});

import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import test from 'node:test';

import type {AnimationModule} from '@helpmath/demos/animation-registry';

const fixture: AnimationModule = {
  key: 'shared-nms002-l01-p001',
  clock: 'renderer',
  movie: {stage: {width: 800, height: 600}, fps: 12, frameCount: 12, durationMs: 1000},
  scenarios: [{id: 'default', label: 'Default'}],
  audioCues: [],
  maturity: 'private-current-js',
  Renderer: () => null,
  getFrameState: () => null,
};

test('only a valid host-clocked animation resolves the prototype catalog', async () => {
  const catalog = '@helpmath/demos/prototype-manifest';
  const importingModules: string[] = [];
  const hooks = registerHooks({
    resolve(specifier, context, next) {
      if (specifier === catalog) importingModules.push(context.parentURL ?? '');
      return next(specifier, context);
    },
  });
  try {
    const {prepareAnimationRuntimeModule} = await import('../components/g678/animation-runtime');
    assert.deepEqual(await prepareAnimationRuntimeModule(fixture, fixture.key, false), {module: fixture});
    assert.equal(await prepareAnimationRuntimeModule(fixture, 'different-animation', false), undefined);
    assert.equal(await prepareAnimationRuntimeModule(undefined, fixture.key, false), undefined);
    assert.equal(importingModules.length, 0, 'renderer-clocked startup loaded the prototype catalog');

    const host = {...fixture, key: 'conversion-1-2', clock: 'host' as const};
    const prepared = await prepareAnimationRuntimeModule(host, host.key, false);
    assert.equal(prepared?.module, host);
    assert.deepEqual(prepared?.prototypeRuntime?.stage, {width: 780, height: 379});
    assert.equal(prepared?.prototypeRuntime?.frameCount, 109);
    assert(importingModules.some(url => url.endsWith('/g678/animation-runtime.tsx')));

    const withoutPrototype = {...fixture, key: 'no-prototype-for-this-host', clock: undefined};
    const fallback = await prepareAnimationRuntimeModule(withoutPrototype, withoutPrototype.key, false);
    assert.equal(fallback?.module, withoutPrototype);
    assert.equal(fallback?.prototypeRuntime, undefined);
  } finally {
    hooks.deregister();
  }
});

import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import test from 'node:test';
import {loadClientAnimationModule} from '../lib/load-animation-module.client';

// A Grades 6-8 build swaps the maintained loader table in for the empty default
// (next.config.ts). Do the same here, so the gate itself is what these tests check.
const realTable = new URL('../../../packages/demos/src/local-only-animation-registry.ts', import.meta.url).href;
registerHooks({resolve: (specifier, context, next) =>
  next(specifier === '@helpmath/demos/local-only-animation-registry' ? realTable : specifier, context)});

const sourceCanvasIds = ['004', '047', '051'].map(page => `shared-nms002-l07-p${page}`);
const keys = [
  'NODE_ENV', 'HELP_MATH_G678_COMPILED_LOCAL_QA', 'HELP_MATH_G678_PROTECTED_VERCEL_PREVIEW',
  'HELP_MATH_G678_CURRENT_JS_EXPERIENCE',
] as const;
async function withEnvironment(
  local: string | undefined,
  hosted: string | undefined,
  action: () => Promise<void>,
  experience?: string,
) {
  const before = Object.fromEntries(keys.map(key => [key, process.env[key]]));
  try {
    for (const [index, value] of ['production', local, hosted, experience].entries()) {
      const key = keys[index]!;
      if (value === undefined) Reflect.deleteProperty(process.env, key);
      else Reflect.set(process.env, key, value);
    }
    await action();
  } finally {
    for (const key of keys) {
      if (before[key] === undefined) Reflect.deleteProperty(process.env, key);
      else Reflect.set(process.env, key, before[key]);
    }
  }
}

test('default production generic course loader denies local NMS HFR and source-canvas pages', async () => {
  for (const value of [undefined, '0', 'true']) await withEnvironment(value, value, async () => {
    for (const id of [...sourceCanvasIds, 'shared-nms002-l07-p005', 'shared-nms002-l07-p006', 'shared-nms002-l07-p007']) {
      assert.equal(await loadClientAnimationModule(id), undefined, id);
    }
  });
});

test('protected hosted course loader resolves real registered renderers with the local QA flag off', async () => {
  await withEnvironment('0', '1', async () => {
    for (const id of ['shared-nms002-l01-p001', ...sourceCanvasIds]) {
      const animationModule = await loadClientAnimationModule(id);
      assert.equal(animationModule?.key, id);
      assert.equal(animationModule?.maturity, 'private-current-js');
      assert.equal(typeof animationModule?.Renderer, 'function');
    }
    assert.equal(await loadClientAnimationModule('shared-nms002-l99-p999'), undefined);
  });
});

test('compiled local course loader resolves the three registered NMS source-canvas modules', async () => {
  await withEnvironment('1', '0', async () => {
    for (const id of sourceCanvasIds) {
      const animationModule = await loadClientAnimationModule(id);
      assert.equal(animationModule?.key, id);
      assert.equal(animationModule?.maturity, 'private-current-js');
      assert.equal(typeof animationModule?.Renderer, 'function');
    }
  });
});

test('the public shared-course build resolves the same registered pages', async () => {
  await withEnvironment('0', '0', async () => {
    for (const id of ['shared-dat001-l04-p027', 'shared-geo001-l11-p042', 'shared-dat001-l05-p004',
      'shared-nms002-l11-p014']) {
      const animationModule = await loadClientAnimationModule(id);
      assert.equal(animationModule?.key, id);
      assert.equal(animationModule?.maturity, 'private-current-js');
    }
    assert.equal(await loadClientAnimationModule('shared-dat001-l04-p999'), undefined);
  }, '1');
  await withEnvironment('0', '0', async () => {
    assert.equal(await loadClientAnimationModule('shared-dat001-l04-p027'), undefined);
  }, '0');
});

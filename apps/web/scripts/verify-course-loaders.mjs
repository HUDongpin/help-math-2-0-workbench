import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {registerHooks} from 'node:module';
import {loadClientAnimationModule} from '../lib/load-animation-module.client.ts';

// next.config.ts replaces the non-public stub only in a build with a shared-course profile.
const realTable = new URL('../../../packages/demos/src/local-only-animation-registry.ts', import.meta.url).href;
registerHooks({resolve: (specifier, context, next) =>
  next(specifier === '@helpmath/demos/local-only-animation-registry' ? realTable : specifier, context)});

const ids = JSON.parse(readFileSync(0, 'utf8'));
assert.equal(ids.length, 4033);
for (const id of new Set(ids)) {
  const loaded = await loadClientAnimationModule(id);
  assert.equal(loaded?.key, id, `Incorrect or missing module for ${id}`);
  assert(loaded.Renderer && loaded.movie?.frameCount > 0, `Unusable renderer for ${id}`);
}
console.log(`Loaded ${new Set(ids).size} distinct animation modules for ${ids.length} placements.`);

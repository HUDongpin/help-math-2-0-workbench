import assert from 'node:assert/strict';
import test from 'node:test';
import {NextRequest} from 'next/server';

import {lessonRendererDelivery} from '../../../packages/demos/src/lesson-renderer-delivery';
import variants from '../../../packages/demos/src/lesson-renderers.json';
import {CURRENT_JS_1751_PUBLIC_PRODUCTION as profile} from '../lib/current-js-1751-public-production';
import {CONTROLLED_CURRENT_JS_PREVIEW as preview} from '../lib/controlled-current-js-preview';
import {proxyForRequest} from '../proxy';

test('renderer variants require the public build, matching original and exact delivery digest', async t => {
  const env = process.env as Record<string, string | undefined>;
  const keys = ['NODE_ENV', 'VERCEL_ENV', 'HELP_MATH_CONTROLLED_CURRENT_JS_PREVIEW_BUILD',
    'HELP_MATH_CONTROLLED_CURRENT_JS_PREVIEW_LOCAL', 'HELP_MATH_1751_PUBLIC_PRODUCTION',
    'HELP_MATH_1751_PUBLIC_PRODUCTION_LOCAL', 'HELP_MATH_1751_PUBLIC_PRODUCTION_BUILD'];
  const previous = keys.map(key => env[key]);
  t.after(() => keys.forEach((key, i) => {
    if (previous[i] === undefined) delete env[key];
    else env[key] = previous[i];
  }));
  delete env.VERCEL_ENV;
  env.NODE_ENV = 'production';
  env.HELP_MATH_CONTROLLED_CURRENT_JS_PREVIEW_BUILD = preview;
  env.HELP_MATH_1751_PUBLIC_PRODUCTION = profile;
  env.HELP_MATH_1751_PUBLIC_PRODUCTION_LOCAL = profile;
  const get = (path: string) => proxyForRequest(new NextRequest('http://127.0.0.1:3211' + path, {headers: {host: '127.0.0.1:3211'}}));
  assert.equal(variants.length, 13);
  for (const {id, sha256, original} of variants) {
    const source = `/flash-assets/courses/${id}/canvas-renderer.js`;
    const path = `/lesson-renderers/${sha256}.js`;
    const url = path + '?sha256=' + sha256;
    env.HELP_MATH_1751_PUBLIC_PRODUCTION_BUILD = profile;
    assert.deepEqual(lessonRendererDelivery(source, original), {assetSource: path, assetSha256: sha256});
    assert.deepEqual(lessonRendererDelivery(source, undefined), lessonRendererDelivery(source, original));
    assert.equal(lessonRendererDelivery(source, 'a'.repeat(64)), undefined);
    const res = await get(url);
    assert.equal(res.status, 200, id);
    assert.equal(res.headers.get('cache-control'), 'private, max-age=31536000, immutable');
    const denied = await get(path);
    assert.equal(denied.status, 404, path);
    assert.match(denied.headers.get('cache-control') ?? '', /no-store/u);
    for (const invalid of [path, path + '?sha256=' + original, url + '&sha256=' + sha256]) {
      assert.equal((await get(invalid)).status, 404, invalid);
    }
    delete env.HELP_MATH_1751_PUBLIC_PRODUCTION_BUILD;
    env.HELP_MATH_CONTROLLED_CURRENT_JS_PREVIEW_LOCAL = preview;
    assert.equal(lessonRendererDelivery(source, original), undefined);
    assert.equal((await get(url)).status, 404);
  }
});

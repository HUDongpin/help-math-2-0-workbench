import assert from 'node:assert/strict';
import test from 'node:test';

import {NextRequest} from 'next/server';

import {
  assertG678VercelProductionConfiguration,
  g678SharedCourseOrigin,
  g678VercelProductionOrigin,
  g678VercelProductionStoreId,
  isG678CurrentJsExperienceEnabled,
  matchG678CurrentJsExperienceCoursePath,
  isG678CalibrationAssetPath,
  isG678CalibrationProductPath,
  isG678LocalPreviewEnabled,
  isG678LocalPreviewRequestHeaders,
  isG678LocalPreviewRequestUrl,
  isG678SameOriginCanvasAssetRequest,
  isG678ModuleCode,
  isG678ModuleCoursePath,
} from '../lib/g678-preview-policy';
import {proxyForRequest} from '../proxy';

const productionEnv = {
  HELP_MATH_G678_RELEASE_RUNTIME_ROOT: undefined,
  NODE_ENV: 'production',
  VERCEL: '1',
  VERCEL_ENV: 'production',
  VERCEL_TARGET_ENV: 'production',
  VERCEL_PROJECT_ID: 'prj_q3v5Ue0zCL1T9rzTFD21KpNc5tzu',
  VERCEL_URL: 'staged-build.vercel.app',
  BLOB_STORE_ID: 'store_LocalTest',
  HELP_MATH_G678_PRODUCTION_STORE_ID: 'store_LocalTest',
};

async function withEnvironment<T>(
  values: Readonly<Record<string, string | undefined>>,
  callback: () => Promise<T>,
) {
  const original = Object.fromEntries(
    Object.keys(values).map((key) => [key, process.env[key]]),
  );
  try {
    for (const [key, value] of Object.entries(values)) {
      if (value === undefined) Reflect.deleteProperty(process.env, key);
      else Reflect.set(process.env, key, value);
    }
    return await callback();
  } finally {
    for (const [key, value] of Object.entries(original)) {
      if (value === undefined) Reflect.deleteProperty(process.env, key);
      else Reflect.set(process.env, key, value);
    }
  }
}

test('G6-G8 module route policy is narrow and module-aware', () => {
  assert.equal(isG678ModuleCoursePath('/courses/6/nms002/1'), true);
  assert.equal(isG678ModuleCoursePath('/courses/8/DAT001/08'), true);
  assert.equal(isG678ModuleCoursePath('/courses/5/nms002/1'), false);
  assert.equal(isG678ModuleCoursePath('/courses/6/nms002'), false);
  assert.equal(isG678ModuleCoursePath('/courses/6/nms002/1/extra'), false);
  assert.equal(isG678ModuleCode('NMS002'), true);
  assert.equal(isG678ModuleCode('XYZ999'), false);
});

test('a production runtime requires its own private store and exact hosted profile', () => {
  assert.equal(g678VercelProductionStoreId(productionEnv), 'store_LocalTest');
  assert.doesNotThrow(() => assertG678VercelProductionConfiguration(productionEnv));
  for (const overrides of [
    {VERCEL_ENV: 'preview'}, {VERCEL_TARGET_ENV: 'preview'}, {VERCEL_PROJECT_ID: 'other'},
    {HELP_MATH_G678_RELEASE_RUNTIME_ROOT: '/tmp/objects'}, {BLOB_STORE_ID: 'store_Other'},
    {BLOB_STORE_ID: 'store_2CMTBNZ8i1n19Jxw', HELP_MATH_G678_PRODUCTION_STORE_ID: 'store_2CMTBNZ8i1n19Jxw'},
  ]) {
    const wrong = {...productionEnv, ...overrides};
    assert.equal(g678VercelProductionStoreId(wrong), null);
    assert.throws(() => assertG678VercelProductionConfiguration(wrong), /G678_PRODUCTION_REQUIRES/);
  }
  assert.doesNotThrow(() => assertG678VercelProductionConfiguration({NODE_ENV: 'production'}));
  assert.throws(() => assertG678VercelProductionConfiguration({
    ...productionEnv, HELP_MATH_G678_PRODUCTION_STORE_ID: undefined, BLOB_STORE_ID: undefined,
  }), /G678_PRODUCTION_REQUIRES/);
});

test('the public shared experience is the exact production profile and source-module route', async () => {
  const experience = {...productionEnv, HELP_MATH_G678_CURRENT_JS_EXPERIENCE: '1'};
  assert.equal(isG678CurrentJsExperienceEnabled(experience), true);
  assert.equal(isG678CurrentJsExperienceEnabled(productionEnv), false);
  assert.equal(isG678CurrentJsExperienceEnabled({...experience, VERCEL_ENV: 'preview'}), false);
  assert.deepEqual(matchG678CurrentJsExperienceCoursePath('/es/courses/shared/dat001/8'),
    {moduleCode: 'DAT001', lessonNumber: 8});
  for (const path of ['/courses/shared/dat001/9', '/courses/shared/dat001/04',
    '/courses/shared/other001/4', '/courses/shared/dat001/4/extra', '/courses/7/dat001/4']) {
    assert.equal(matchG678CurrentJsExperienceCoursePath(path), null, path);
  }
  const request = (path: string, method = 'GET') => new NextRequest('https://www.helpmath.ai' + path,
    {method, headers: {host: 'www.helpmath.ai'}});
  await withEnvironment(experience, async () => {
    const english = await proxyForRequest(request('/courses/shared/dat001/4?mode=focus'));
    assert.equal(new URL(english.headers.get('x-middleware-rewrite')!).pathname, '/en/courses/shared/dat001/4');
    assert.match(english.headers.get('cache-control') ?? '', /no-store/);
    assert.match(english.headers.get('x-robots-tag') ?? '', /noindex/);
    assert.equal((await proxyForRequest(request('/es/courses/shared/dat001/4'))).headers.get('x-middleware-next'), '1');
    for (const path of ['/courses/shared/dat001/9', '/courses/shared/unknown001/1',
      '/en/migration-status/g678-course/dat001/4']) {
      assert.equal((await proxyForRequest(request(path))).status, 404, path);
    }
    assert.equal((await proxyForRequest(request('/courses/shared/dat001/4', 'POST'))).status, 404);
  });
  await withEnvironment({...productionEnv, HELP_MATH_G678_CURRENT_JS_EXPERIENCE: '0'}, async () => {
    assert.equal((await proxyForRequest(request('/courses/shared/dat001/4'))).status, 404);
  });
});

test('production runtime admits only the named HTTPS origins at the routing boundary', () => {
  for (const host of ['helpmath.ai', 'www.helpmath.ai', productionEnv.VERCEL_URL]) {
    const url = new URL('https://' + host);
    const headers = new Headers({host, 'x-forwarded-host': host, 'x-forwarded-proto': 'https'});
    assert.equal(g678VercelProductionOrigin(headers, url, productionEnv), url.origin);
    assert.equal(g678VercelProductionOrigin(headers, new URL('http://' + host), productionEnv), null);
    headers.set('x-forwarded-host', 'other.vercel.app');
    assert.equal(g678VercelProductionOrigin(headers, url, productionEnv), null);
  }
  assert.equal(g678VercelProductionOrigin(new Headers({host: 'other.vercel.app'}),
    new URL('https://other.vercel.app'), productionEnv), null);
});

test('production middleware preserves the canonical module route and keeps the review path closed', async () => {
  await withEnvironment(productionEnv, async () => {
    const request = (path: string) => new NextRequest('https://www.helpmath.ai' + path,
      {headers: {host: 'www.helpmath.ai'}});
    const canonical = await proxyForRequest(request('/es/courses/7/dat001/4'));
    assert.equal(canonical.headers.get('x-middleware-next'), '1');
    assert.equal(canonical.headers.get('x-middleware-rewrite'), null);
    const english = await proxyForRequest(request('/courses/7/dat001/4?mode=focus'));
    assert.equal(new URL(english.headers.get('x-middleware-rewrite')!).pathname, '/en/courses/7/dat001/4');
    for (const path of ['/es/migration-status/g678-course/dat001/4', '/es/courses/7/4?moduleCode=DAT001']) {
      assert.equal((await proxyForRequest(request(path))).status, 404);
    }
  });
});

test('G6-G8 calibration product paths accept only canonical placement identities', () => {
  assert.equal(isG678CalibrationProductPath(
    '/migration-status/g678-calibration/shared-nms002-l01-p001',
  ), true);
  assert.equal(isG678CalibrationProductPath(
    '/migration-status/g678-calibration/shared-geo001-l06-p002/host',
  ), true);
  assert.equal(isG678CalibrationProductPath(
    '/migration-status/g678-calibration/shared-geo001-l07-p003-candidate',
  ), true);
  assert.equal(isG678CalibrationProductPath(
    '/migration-status/g678-calibration/shared-dat001-l02-p002-candidate',
  ), true);
  assert.equal(isG678CalibrationProductPath(
    '/migration-status/g678-calibration/shared-dat001-l02-p002-candidate/extra',
  ), false);
  assert.equal(isG678CalibrationProductPath(
    '/migration-status/g678-calibration/shared-geo001-l07-p003-candidate/extra',
  ), false);
  assert.equal(isG678CalibrationProductPath(
    '/migration-status/g678-calibration/shared-geo001-l06-p002/host/extra',
  ), false);
  assert.equal(isG678CalibrationProductPath(
    '/migration-status/g678-calibration/shared-xyz999-l01-p001',
  ), false);
  assert.equal(isG678CalibrationProductPath(
    '/migration-status/g678-calibration/../../source',
  ), false);
  assert.equal(isG678CalibrationAssetPath(
    '/flash-assets/g678-local/shared-dat001-l05-p040/canvas-renderer.js',
  ), true);
  assert.equal(isG678CalibrationAssetPath(
    '/flash-assets/g678-local/shared-dat001-l05-p040/member-manifest.json',
  ), false);
});

test('G6-G8 local preview requires an explicit non-production opt-in', () => {
  assert.equal(isG678LocalPreviewEnabled({NODE_ENV: 'development'}), false);
  assert.equal(isG678LocalPreviewEnabled({
    NODE_ENV: 'development',
    HELP_MATH_G678_LOCAL_PREVIEW: 'true',
    HELP_MATH_G678_LOCAL_PREVIEW_BIND: '127.0.0.1',
  }), true);
  assert.equal(isG678LocalPreviewEnabled({
    NODE_ENV: 'production',
    HELP_MATH_G678_LOCAL_PREVIEW: 'true',
  }), false);
  assert.equal(isG678LocalPreviewEnabled({
    NODE_ENV: 'development',
    VERCEL_ENV: 'preview',
    HELP_MATH_G678_LOCAL_PREVIEW: 'true',
    HELP_MATH_G678_LOCAL_PREVIEW_BIND: '127.0.0.1',
  }), false);
  const enabled = {
    NODE_ENV: 'development',
    HELP_MATH_G678_LOCAL_PREVIEW: 'true',
    HELP_MATH_G678_LOCAL_PREVIEW_BIND: '127.0.0.1',
  };
  assert.equal(isG678LocalPreviewRequestUrl(
    new URL('http://127.0.0.1:3317/local'), enabled,
  ), true);
  assert.equal(isG678LocalPreviewRequestUrl(
    new URL('http://localhost:3317/local'), enabled,
  ), true);
  assert.equal(isG678LocalPreviewRequestUrl(
    new URL('http://192.168.1.20:3317/local'), enabled,
  ), false);
  assert.equal(isG678LocalPreviewRequestHeaders(new Headers({
    host: '127.0.0.1:3317',
  }), enabled), true);
  assert.equal(isG678LocalPreviewRequestHeaders(new Headers({
    host: '127.0.0.1:3317',
    'x-forwarded-host': 'www.helpmath.ai',
  }), enabled), false);
  const localAssetUrl = new URL(
    'http://127.0.0.1:3317/flash-assets/g678-local/example.js',
  );
  assert.equal(isG678SameOriginCanvasAssetRequest(new Headers({
    origin: 'http://127.0.0.1:3317',
    referer: 'http://127.0.0.1:3317/local-page',
    'sec-fetch-dest': 'script',
    'sec-fetch-mode': 'cors',
    'sec-fetch-site': 'same-origin',
  }), localAssetUrl), true);
  assert.equal(isG678SameOriginCanvasAssetRequest(new Headers({
    referer: 'https://evil.example/attack',
    'sec-fetch-dest': 'script',
    'sec-fetch-mode': 'no-cors',
    'sec-fetch-site': 'cross-site',
  }), localAssetUrl), false);
});

test('proxy hard-closes Grades 6-8 lesson and asset paths without local opt-in', async () => {
  const product = 'https://www.helpmath.ai/en/migration-status/' +
    'g678-course/nms002/1';
  const asset = 'https://www.helpmath.ai/flash-assets/g678-local/' +
    'shared-nms002-l01-p001/hfr/shared-nms002-l01-p001.data.json';
  for (const environment of [
    {NODE_ENV: 'production', HELP_MATH_G678_LOCAL_PREVIEW: 'true'},
    {NODE_ENV: 'development', HELP_MATH_G678_LOCAL_PREVIEW: undefined},
  ]) {
    await withEnvironment(environment, async () => {
      assert.equal((await proxyForRequest(new NextRequest(product))).status, 404);
      assert.equal((await proxyForRequest(new NextRequest(asset))).status, 404);
    });
  }
  await withEnvironment({
    NODE_ENV: 'development',
    HELP_MATH_G678_LOCAL_PREVIEW: 'true',
    HELP_MATH_G678_LOCAL_PREVIEW_BIND: '127.0.0.1',
  }, async () => {
    assert.equal((await proxyForRequest(new NextRequest(product))).status, 404);
    assert.equal((await proxyForRequest(new NextRequest(asset))).status, 404);
    const localProduct = product.replace(
      'https://www.helpmath.ai', 'http://127.0.0.1:3317',
    );
    const localAsset = asset.replace(
      'https://www.helpmath.ai', 'http://127.0.0.1:3317',
    );
    const productResponse = await proxyForRequest(new NextRequest(localProduct));
    const sameOriginHeaders = {
      host: '127.0.0.1:3317',
      referer: 'http://127.0.0.1:3317/en/migration-status/' +
        'g678-course/nms002/1',
      'sec-fetch-dest': 'empty',
      'sec-fetch-mode': 'cors',
      'sec-fetch-site': 'same-origin',
    };
    const assetResponse = await proxyForRequest(new NextRequest(localAsset, {
      headers: sameOriginHeaders,
    }));
    assert.equal(productResponse.status, 200);
    assert.equal(assetResponse.status, 200);
    assert.equal(productResponse.headers.get('x-robots-tag'),
      'noindex, nofollow, noarchive');
    assert.equal(productResponse.headers.get('cache-control'),
      'private, no-store, max-age=0');
    assert.equal((await proxyForRequest(new NextRequest(localAsset, {
      headers: {
        ...sameOriginHeaders,
        referer: 'https://evil.example/attack',
        'sec-fetch-site': 'cross-site',
      },
    }))).status, 404);
  });
  await withEnvironment({
    NODE_ENV: 'development',
    VERCEL_ENV: 'preview',
    HELP_MATH_G678_LOCAL_PREVIEW: 'true',
    HELP_MATH_G678_LOCAL_PREVIEW_BIND: '127.0.0.1',
  }, async () => {
    const localProduct = product.replace(
      'https://www.helpmath.ai', 'http://127.0.0.1:3317',
    );
    const localAsset = asset.replace(
      'https://www.helpmath.ai', 'http://127.0.0.1:3317',
    );
    assert.equal((await proxyForRequest(
      new NextRequest(localProduct)
    )).status, 404);
    assert.equal((await proxyForRequest(
      new NextRequest(localAsset)
    )).status, 404);
  });
});

test('hosted registered lessons stay on the named Vercel deployment in the exact Preview project', async () => {
  const host = 'helpmath-web-cp2282-example.vercel.app';
  const branch = 'helpmath-web-git-review.vercel.app';
  const configuration = {
    NODE_ENV: 'production',
    HELP_MATH_G678_COMPILED_LOCAL_QA: undefined,
    HELP_MATH_G678_RELEASE_RUNTIME_ROOT: undefined,
    HELP_MATH_G678_PROTECTED_VERCEL_PREVIEW: '1',
    VERCEL: '1',
    VERCEL_ENV: 'preview',
    VERCEL_TARGET_ENV: 'preview',
    VERCEL_PROJECT_ID: 'prj_q3v5Ue0zCL1T9rzTFD21KpNc5tzu',
    VERCEL_URL: host,
    VERCEL_BRANCH_URL: branch,
    BLOB_STORE_ID: 'store_2CMTBNZ8i1n19Jxw',
  } satisfies Record<string, string | undefined>;
  const createRequest = (urlHost: string, pathname: string, headers: Record<string, string> = {},
    method = 'GET') =>
    new NextRequest(`https://${urlHost}${pathname}`, {headers: {host: urlHost, ...headers}, method});

  await withEnvironment(configuration, async () => {
    for (const origin of [host, branch]) {
      for (const prefix of ['', '/es']) {
        const path = `${prefix}/courses/shared/nms002/7?mode=focus`;
        const response = await proxyForRequest(createRequest(origin, path));
        assert.equal(response.status, 200);
        assert.match(response.headers.get('cache-control') ?? '', /private, no-store/u);
        assert.match(response.headers.get('x-robots-tag') ?? '', /noindex/u);
        if (prefix) assert.equal(response.headers.get('x-middleware-next'), '1');
        else assert.equal(new URL(response.headers.get('x-middleware-rewrite')!).pathname, '/en/courses/shared/nms002/7');
      }
    }
    for (const locale of ['en', 'es']) {
      const response = await proxyForRequest(createRequest(host, `/${locale}/courses/6/nms002/7`));
      assert.equal(response.status, 200);
      assert.equal(response.headers.get('x-middleware-rewrite'),
        `https://${host}/${locale}/migration-status/g678-course/nms002/7`);
      assert.match(response.headers.get('cache-control') ?? '', /private, no-store/u);
      assert.match(response.headers.get('x-robots-tag') ?? '', /noindex/u);
    }
    for (const request of [
      createRequest('other.vercel.app', '/es/courses/shared/nms002/7'),
      createRequest(host, '/courses/shared/dat001/9'),
      createRequest(host, '/courses/shared/nms002/7', {}, 'POST'),
      createRequest(branch, '/es/courses/shared/nms002/7', {'x-forwarded-host': host}),
      createRequest('www.helpmath.ai', '/en/courses/6/nms002/7'),
      createRequest(host, '/en/courses/6/nms002/7', {'x-forwarded-host': 'www.helpmath.ai'}),
      createRequest(host, '/en/courses/6/nms002/7', {}, 'POST'),
      createRequest(host, '/en/migration-status/g678-hfr/shared-nms002-l07-p001/candidate'),
      createRequest(host, '/en/migration-status/g678-calibration/shared-nms002-l07-p001'),
    ]) assert.equal((await proxyForRequest(request)).status, 404);
  });

  for (const override of [
    {VERCEL_ENV: 'production'}, {VERCEL_TARGET_ENV: 'custom-preview'},
    {VERCEL_PROJECT_ID: 'prj_other'}, {BLOB_STORE_ID: 'store_other'},
    {HELP_MATH_G678_PROTECTED_VERCEL_PREVIEW: undefined}, {VERCEL_URL: undefined},
  ]) await withEnvironment({...configuration, ...override}, async () => {
    assert.equal((await proxyForRequest(createRequest(host, '/en/courses/6/nms002/7'))).status, 404);
    assert.equal((await proxyForRequest(createRequest(host, '/courses/shared/nms002/7'))).status, 404);
  });
});

const localQa = {
  NODE_ENV: 'production', VERCEL: undefined, VERCEL_ENV: undefined, VERCEL_URL: undefined,
  HELP_MATH_G678_COMPILED_LOCAL_QA: '1', HELP_MATH_G678_LOCAL_PREVIEW: '1',
  HELP_MATH_G678_LOCAL_PREVIEW_BIND: '127.0.0.1',
};

test('the local QA build opens the public shared route on loopback only', async () => {
  const path = '/courses/shared/dat001/4';
  const origin = (host: string, env: Readonly<Record<string, string | undefined>> = localQa, more = {}) =>
    g678SharedCourseOrigin(new Headers({host, ...more}), new URL('http://' + host + path), env);
  assert.equal(origin('127.0.0.1:3611'), 'http://127.0.0.1:3611');
  for (const host of ['helpmath.ai', '192.168.1.8:3611', '127.0.0.1.example.com:3611']) assert.equal(origin(host), null, host);
  assert.equal(origin('localhost:3611', localQa, {'x-forwarded-host': '127.0.0.1:3611'}), 'http://localhost:3611');
  for (const forwarded of ['www.helpmath.ai', '127.0.0.1:3612', '127.0.0.1:3611, www.helpmath.ai', '192.168.1.8:3611', '']) {
    assert.equal(origin('127.0.0.1:3611', localQa, {'x-forwarded-host': forwarded}), null, forwarded);
  }
  assert.equal(origin('127.0.0.1:3611', localQa, {'x-forwarded-proto': 'https'}), null);
  for (const closed of [{HELP_MATH_G678_COMPILED_LOCAL_QA: '0'}, {VERCEL: '1'}, {VERCEL_ENV: 'production'},
    {HELP_MATH_G678_LOCAL_PREVIEW_BIND: '0.0.0.0'}, {NODE_ENV: 'development'}]) {
    assert.equal(origin('127.0.0.1:3611', {...localQa, ...closed}), null, JSON.stringify(closed));
  }
  // A production profile never accepts loopback, even with the local switches set.
  assert.equal(origin('127.0.0.1:3611', {...localQa, ...productionEnv, HELP_MATH_G678_CURRENT_JS_EXPERIENCE: '1'}), null);
  const request = (url: string, method = 'GET') => new NextRequest('http://127.0.0.1:3611' + url,
    {method, headers: {host: '127.0.0.1:3611'}});
  await withEnvironment(localQa, async () => {
    const spanish = await proxyForRequest(request('/es' + path + '?mode=focus'));
    assert.equal(spanish.headers.get('x-middleware-next'), '1');
    assert.match(spanish.headers.get('x-robots-tag') ?? '', /noindex/);
    assert.match(spanish.headers.get('cache-control') ?? '', /no-store/);
    // English has no prefix. Next forwards that rewrite to itself as "localhost".
    const english = await proxyForRequest(request(path + '?mode=focus'));
    assert.equal(new URL(english.headers.get('x-middleware-rewrite')!).pathname, '/en' + path);
    assert.equal((await proxyForRequest(request('/courses/shared/dat001/9'))).status, 404);
    assert.equal((await proxyForRequest(request(path, 'POST'))).status, 404);
  });
  await withEnvironment({...localQa, HELP_MATH_G678_COMPILED_LOCAL_QA: '0'}, async () => {
    assert.equal((await proxyForRequest(request(path))).status, 404);
  });
});

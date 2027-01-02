import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {NextRequest} from 'next/server';

import {CONTROLLED_CURRENT_JS_PREVIEW, CONTROLLED_PREVIEW_COURSES} from '../lib/controlled-current-js-preview';
import {CURRENT_JS_1751_PUBLIC_PRODUCTION} from '../lib/current-js-1751-public-production';
import {elementaryRecordingAllowed} from '../lib/elementary-recording-access';
import {proxyForRequest} from '../proxy';
import quiz from '../../../packages/demos/src/math-quiz-readings.json';
import lesson from '../../../packages/demos/src/math-lesson-readings.json';

const origin = 'http://127.0.0.1:3467';
const local = new URL(origin);
const headers = (path: string) => new Headers({
  host: local.host,
  referer: origin + path,
  'sec-fetch-site': 'same-origin',
  'sec-fetch-mode': 'no-cors',
  'sec-fetch-dest': 'audio',
  range: 'bytes=0-',
});

test('elementary playback follows exact course membership for both languages, including the shared G5 quiz', () => {
  const pack = JSON.parse(readFileSync(new URL('../../../deployment/current-js-controlled-preview-v2/manifest.json', import.meta.url), 'utf8'));
  const recordings = pack.entries.filter((file: {assetPath: string}) => file.assetPath.endsWith('.mp3'));
  const courses = new Map(CONTROLLED_PREVIEW_COURSES.map(course => [course.releaseId, course.href]));
  assert.equal(recordings.length, 19304);
  let shared = 0;
  for (const {assetPath, releaseId} of recordings) {
    const segments = assetPath.split('/');
    const owner = courses.get(releaseId);
    assert(owner);
    assert(elementaryRecordingAllowed(segments, 'GET', headers(owner), origin), assetPath);
    assert(elementaryRecordingAllowed(segments, 'HEAD', headers('/es' + owner), origin), assetPath);
    const other = owner.startsWith('/courses/3/1?') ? '/courses/4/1' : '/courses/3/1';
    assert(!elementaryRecordingAllowed(segments, 'GET', headers(other), origin), assetPath);
    if (owner.startsWith('/courses/5/8?') && elementaryRecordingAllowed(segments, 'GET', headers('/courses/5/5'), origin)) {
      assert(assetPath.startsWith('courses/course-g05-l05-fq-001/audio/'));
      shared++;
    }
  }
  assert.equal(shared, 10);
});

test('both recording routes deny direct, cross-site and other-lesson access before serving bytes', async () => {
  const env = process.env as Record<string, string | undefined>;
  const profile = {
    NODE_ENV: 'production',
    HELP_MATH_CONTROLLED_CURRENT_JS_PREVIEW_BUILD: CONTROLLED_CURRENT_JS_PREVIEW,
    HELP_MATH_1751_PUBLIC_PRODUCTION_BUILD: CURRENT_JS_1751_PUBLIC_PRODUCTION,
    HELP_MATH_1751_PUBLIC_PRODUCTION: CURRENT_JS_1751_PUBLIC_PRODUCTION,
    HELP_MATH_1751_PUBLIC_PRODUCTION_LOCAL: CURRENT_JS_1751_PUBLIC_PRODUCTION,
  };
  const previous = new Map([...Object.keys(profile), 'VERCEL_ENV'].map(key => [key, env[key]]));
  Object.assign(env, profile);
  delete env.VERCEL_ENV;
  try {
    for (const prefix of ['/flash-assets/', '/current-js-preview-assets/']) {
      for (const [key, pin] of [...Object.entries(quiz), ...Object.entries(lesson)]) {
        const path = origin + prefix + 'math-revisions/' + key;
        const owner = key.includes('course-g03-') ? '/courses/3/1' : '/courses/4/2';
        const read = (digest: string, ref = owner) =>
          proxyForRequest(new NextRequest(path + digest, {headers: headers(ref)}));
        const search = '?sha256=' + pin.sha256;
        const result = await read(search, '/es' + owner);
        assert.equal(result.status, 200, key);
        assert.match(result.headers.get('cache-control') ?? '', /private, no-store/);
        assert.equal(result.headers.get('cross-origin-resource-policy'), 'same-origin');
        if (prefix === '/flash-assets/') assert.equal(result.headers.get('x-middleware-rewrite'),
          'http://localhost:' + local.port + '/current-js-preview-assets/math-revisions/' + key + search);
        assert.equal((await read(search, '/courses/4/3')).status, 404);
        assert.equal((await read('?sha256=' + pin.originalSha256)).status, 404);
        assert.equal((await read(search + '&extra=1')).status, 404);
        assert.equal((await read('')).status, 404);
      }
      const url = origin + prefix + 'courses/course-g03-l01-ir-001-f1ec7620/audio/source-intro-0.mp3';
      const request = async (h: Headers, method='GET') => proxyForRequest(new NextRequest(url, {headers: h, method}));
      const audio = headers('/courses/3/1?mode=focus');
      const fetchHeaders = headers('/es/courses/3/1');
      fetchHeaders.set('sec-fetch-dest', 'empty');
      fetchHeaders.set('sec-fetch-mode', 'cors');
      for (const h of [audio, fetchHeaders]) {
        const result = await request(h);
        assert.equal(result.status, 200);
        assert.match(result.headers.get('cache-control') ?? '', /private, no-store/);
        assert.match(result.headers.get('x-robots-tag') ?? '', /noindex/);
      }
      // The local Next rewrite changes Host on its second hop only.
      const forwarded = new Headers(audio);
      forwarded.set('host', 'localhost:' + local.port);
      forwarded.set('x-forwarded-host', local.host);
      assert.equal((await request(forwarded)).status, prefix === '/current-js-preview-assets/' ? 200 : 404);
      for (const host of ['127.0.0.1:1234', 'example.invalid', '127.0.0.1:3467, example.invalid']) {
        forwarded.set('x-forwarded-host', host);
        assert.equal((await request(forwarded)).status, 404);
      }
      const bare = new Headers({host: local.host});
      assert.equal((await request(bare)).status, 404);
      assert.equal((await request(bare, 'HEAD')).status, 404);
      assert.equal((await request(audio, 'POST')).status, 404);
      for (const [key, value] of Object.entries({
        'sec-fetch-dest': 'document', 'sec-fetch-site': 'cross-site', 'sec-fetch-mode': 'navigate',
        origin: 'https://wrong.invalid', referer: 'https://wrong.invalid/courses/3/1',
      })) {
        const rejected = new Headers(audio);
        rejected.set(key, value);
        assert.equal((await request(rejected)).status, 404);
      }
      for (const path of ['/courses/3/2', '/es/courses/4/1', '/?screen=lessons', '/courses/shared/geo001/3']) {
        assert.equal((await request(headers(path))).status, 404);
      }
    }
  } finally {
    for (const [key, value] of previous) {
      if (value === undefined) delete env[key];
      else env[key] = value;
    }
  }
});

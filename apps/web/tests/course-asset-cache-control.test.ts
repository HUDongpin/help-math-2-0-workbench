import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {createRequire} from 'node:module';
import test from 'node:test';
import {fileURLToPath} from 'node:url';

import {
  CURRENT_JS_1751_PUBLIC_PRODUCTION,
  CURRENT_JS_1751_PUBLIC_PROJECT,
} from '../lib/current-js-1751-public-production';
import {CONTROLLED_CURRENT_JS_PREVIEW} from '../lib/controlled-current-js-preview';
import {G678_VERCEL_PREVIEW_STORE_ID} from '../lib/g678-preview-policy';

const require = createRequire(import.meta.url);
const {pathToRegexp} = require('next/dist/compiled/path-to-regexp') as {
  pathToRegexp: (path: string, keys: unknown[], options: {delimiter: string; sensitive: boolean; strict: boolean}) => RegExp;
};

const webRoot = fileURLToPath(new URL('..', import.meta.url));
const thisFile = fileURLToPath(import.meta.url);

type HeaderRule = {
  source: string;
  headers: {key: string; value: string}[];
};

const COURSE_REVALIDATE = 'public, max-age=0, must-revalidate';
const NO_STORE = 'private, no-store, max-age=0';
const canvasRenderer = '/flash-assets/courses/course-g04-l10-rw-002/canvas-renderer.js';
const hostComposite = '/flash-assets/courses/shell-course-g04-l03-index-local/host-composite-assets/lesson-shell-mc-back-text.svg';
const lessonBackground = '/lesson-backgrounds/lesson-shell-mc-back-text.102f0ddeec5ede88.svg';
const lessonRenderer = '/lesson-renderers/0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef.js';
const LESSON_RENDERER_IMMUTABLE = 'private, max-age=31536000, immutable';

function matches(source: string, pathname: string) {
  return pathToRegexp(source, [], {delimiter: '/', sensitive: false, strict: false}).test(pathname);
}

function lastCacheControl(rules: HeaderRule[], pathname: string) {
  let value: string | undefined;
  for (const rule of rules) {
    if (!matches(rule.source, pathname)) continue;
    const header = rule.headers.find((item) => item.key.toLowerCase() === 'cache-control');
    if (header) value = header.value;
  }
  return value;
}

let controlledHeaders: HeaderRule[] | undefined;

const production = {
  VERCEL: '1',
  VERCEL_ENV: 'production',
  VERCEL_TARGET_ENV: 'production',
  VERCEL_PROJECT_ID: CURRENT_JS_1751_PUBLIC_PROJECT,
  VERCEL_URL: 'staged-build.vercel.app',
  HELP_MATH_1751_PUBLIC_PRODUCTION: CURRENT_JS_1751_PUBLIC_PRODUCTION,
  CURRENT_JS_SHOWCASE_G5_L4_AUDIO_ENABLED: 'true',
  BLOB_STORE_ID: 'store_LocalTest',
  HELP_MATH_G678_PRODUCTION_STORE_ID: 'store_LocalTest',
};

function evaluateConfig(profile: Record<string, string | undefined>) {
  return spawnSync(process.execPath, ['--import', 'tsx', thisFile], {
    cwd: webRoot,
    encoding: 'utf8',
    env: {
      PATH: process.env.PATH,
      HOME: process.env.HOME,
      TMPDIR: process.env.TMPDIR,
      NODE_ENV: 'production',
      ...profile,
      PRINT_CONTROLLED_CACHE_HEADERS: '1',
    },
  });
}

function loadControlledHeaders(): HeaderRule[] {
  if (controlledHeaders) return controlledHeaders;
  const child = evaluateConfig(production);
  assert.equal(child.status, 0, `${child.stderr}\n${child.stdout}`);
  const match = /--CACHE-RULES-START--\n([\s\S]*?)\n--CACHE-RULES-END--/u.exec(child.stdout);
  assert.ok(match, child.stdout);
  controlledHeaders = JSON.parse(match[1]!) as HeaderRule[];
  return controlledHeaders;
}

if (process.env.PRINT_CONTROLLED_CACHE_HEADERS === '1') {
  const {default: nextConfig} = await import('../next.config');
  if (process.env.VERCEL_ENV === 'production') {
    assert.equal(nextConfig.env?.HELP_MATH_1751_PUBLIC_PRODUCTION_BUILD, CURRENT_JS_1751_PUBLIC_PRODUCTION);
    assert.equal(nextConfig.env?.HELP_MATH_G678_CURRENT_JS_EXPERIENCE, '1');
    assert.equal(nextConfig.env?.HELP_MATH_G678_PREVIEW_DEPLOYMENT_HOST, '');
    assert.equal(nextConfig.env?.HELP_MATH_G678_PREVIEW_BRANCH_HOST, '');
  }
  if (process.env.VERCEL_ENV === 'preview' || process.env.VERCEL_ENV === 'production') {
    assert.deepEqual(nextConfig.outputFileTracingIncludes?.proxy, ['./.next/g678-core-scripts.json']);
  }
  if (process.env.VERCEL_ENV === 'preview') {
    assert.equal(nextConfig.env?.HELP_MATH_G678_CURRENT_JS_EXPERIENCE, '0');
    assert.equal(nextConfig.env?.HELP_MATH_G678_CURRENT_JS_DEPLOYMENT_HOST, '');
    assert.equal(nextConfig.env?.HELP_MATH_G678_PREVIEW_DEPLOYMENT_HOST, process.env.VERCEL_URL);
    assert.equal(nextConfig.env?.HELP_MATH_G678_PREVIEW_BRANCH_HOST, process.env.VERCEL_BRANCH_URL);
    const traces = nextConfig.outputFileTracingIncludes!;
    for (const route of ['/*', '/**/courses/**', '/flash-assets/g678-local/**']) {
      assert.ok(traces[route]?.includes('./.g678-preview-inputs/REGISTERED-COURSES.json'), route);
    }
    assert.ok(traces['/flash-assets/g678-local/**']?.includes('./.g678-preview-inputs/assets/MANIFEST.json'));
  }
  const headers = nextConfig.headers;
  if (!headers) throw new Error('next.config headers() is missing');
  const rules = await headers();
  process.stdout.write(`\n--CACHE-RULES-START--\n${JSON.stringify(rules)}\n--CACHE-RULES-END--\n`);
  process.exit(0);
}

test('production config rejects a missing grade band, disabled G5 audio or disabled trial and demo', () => {
  for (const [overrides, error] of [
    [{HELP_MATH_1751_PUBLIC_PRODUCTION: undefined}, /requires both the G3-G5/],
    [{HELP_MATH_G678_PRODUCTION_STORE_ID: undefined}, /G678_PRODUCTION_REQUIRES/],
    [{VERCEL_TARGET_ENV: undefined, HELP_MATH_G678_PRODUCTION_STORE_ID: undefined}, /requires both the G3-G5/],
    [{CURRENT_JS_SHOWCASE_G5_L4_AUDIO_ENABLED: undefined}, /requires CURRENT_JS_SHOWCASE_G5_L4_AUDIO_ENABLED/],
    [{CURRENT_JS_SHOWCASE_G5_L4_AUDIO_ENABLED: 'false'}, /requires CURRENT_JS_SHOWCASE_G5_L4_AUDIO_ENABLED/],
    [{LRS_ENABLED: 'true'}, /requires the guest trial and teacher demo/],
    [{CLERK_LOCAL_AUTH_ENABLED: 'true'}, /requires the guest trial and teacher demo/],
  ] as const) {
    const child = evaluateConfig({...production, ...overrides});
    assert.notEqual(child.status, 0, Object.keys(overrides).join(', '));
    assert.match(child.stderr, error);
  }
});

test('protected Preview and public loopback builds remain independent of production-only flags', () => {
  for (const profile of [
    {
      VERCEL: '1',
      VERCEL_ENV: 'preview',
      VERCEL_TARGET_ENV: 'preview',
      VERCEL_PROJECT_ID: CURRENT_JS_1751_PUBLIC_PROJECT,
      VERCEL_URL: 'preview-build.vercel.app',
      VERCEL_BRANCH_URL: 'preview-branch.vercel.app',
      HELP_MATH_CONTROLLED_CURRENT_JS_PREVIEW: CONTROLLED_CURRENT_JS_PREVIEW,
      HELP_MATH_G678_PROTECTED_VERCEL_PREVIEW: '1',
      BLOB_STORE_ID: G678_VERCEL_PREVIEW_STORE_ID,
    },
    {
      HELP_MATH_1751_PUBLIC_PRODUCTION: CURRENT_JS_1751_PUBLIC_PRODUCTION,
      HELP_MATH_1751_PUBLIC_PRODUCTION_LOCAL: CURRENT_JS_1751_PUBLIC_PRODUCTION,
    },
    {
      HELP_MATH_1751_PUBLIC_PRODUCTION: CURRENT_JS_1751_PUBLIC_PRODUCTION,
      HELP_MATH_1751_PUBLIC_PRODUCTION_LOCAL: CURRENT_JS_1751_PUBLIC_PRODUCTION,
      HELP_MATH_G678_COMPILED_LOCAL_QA: '1',
      HELP_MATH_G678_LOCAL_PREVIEW: '1',
      HELP_MATH_G678_LOCAL_PREVIEW_BIND: '127.0.0.1',
    },
  ]) {
    const child = evaluateConfig(profile);
    assert.equal(child.status, 0, child.stderr);
  }
});

test('public 1751 course assets revalidate and are not immutable or no-store', () => {
  const rules = loadControlledHeaders();
  assert.equal(lastCacheControl(rules, canvasRenderer), COURSE_REVALIDATE);
  assert.equal(lastCacheControl(rules, '/flash-assets/courses/course-g03-l02-in-024/canvas-renderer.js'), COURSE_REVALIDATE);
  assert.doesNotMatch(COURSE_REVALIDATE, /immutable|no-store/u);
  for (const recording of ['courses/course-g03-l01-ir-001-f1ec7620/audio/source-intro-0.mp3',
    'audio/courses/course-g03-l01-ts-008/es.mp3', 'courses/course-g05-l04-fq-audio/audio/EA/Q1.mp3']) {
    assert.equal(lastCacheControl(rules, '/flash-assets/' + recording), NO_STORE);
    assert.equal(lastCacheControl(rules, '/current-js-preview-assets/' + recording), NO_STORE);
  }
  assert.equal(lastCacheControl(rules, hostComposite), NO_STORE);
  assert.equal(lastCacheControl(rules, lessonRenderer), LESSON_RENDERER_IMMUTABLE);
  assert.doesNotMatch(lastCacheControl(rules, lessonRenderer) ?? '', /no-store/u);
  assert.equal(lastCacheControl(rules, lessonBackground), 'public, max-age=31536000, immutable');
  assert.equal(rules.at(-1)?.source, '/lesson-backgrounds/:file*');
});

test('public 1751 documents stay private, no-cache and other static files stay no-store', () => {
  const rules = loadControlledHeaders();
  for (const path of ['/', '/en', '/courses/4/3', '/es/courses/4/3']) {
    assert.equal(lastCacheControl(rules, path), 'private, no-cache', path);
  }
  for (const path of ['/favicon.ico', '/learning-theme-bootstrap.js', '/api/auth/session', '/flash-assets/other.svg', '/current-js-preview-assets/x.js']) {
    assert.equal(lastCacheControl(rules, path), NO_STORE, path);
  }
  assert.equal(lastCacheControl(rules, lessonRenderer), LESSON_RENDERER_IMMUTABLE);
});

import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {createRequire} from 'node:module';
import test from 'node:test';
import {fileURLToPath} from 'node:url';

import {
  CURRENT_JS_1751_PUBLIC_PRODUCTION,
  CURRENT_JS_1751_PUBLIC_PROJECT,
} from '../lib/current-js-1751-public-production';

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

function loadControlledHeaders(): HeaderRule[] {
  if (controlledHeaders) return controlledHeaders;
  const child = spawnSync(process.execPath, ['--import', 'tsx', thisFile], {
    cwd: webRoot,
    encoding: 'utf8',
    env: {
      PATH: process.env.PATH,
      HOME: process.env.HOME,
      TMPDIR: process.env.TMPDIR,
      NODE_ENV: 'production',
      VERCEL_ENV: 'production',
      VERCEL_PROJECT_ID: CURRENT_JS_1751_PUBLIC_PROJECT,
      HELP_MATH_1751_PUBLIC_PRODUCTION: CURRENT_JS_1751_PUBLIC_PRODUCTION,
      PRINT_CONTROLLED_CACHE_HEADERS: '1',
    },
  });
  assert.equal(child.status, 0, `${child.stderr}\n${child.stdout}`);
  const match = /--CACHE-RULES-START--\n([\s\S]*?)\n--CACHE-RULES-END--/u.exec(child.stdout);
  assert.ok(match, child.stdout);
  controlledHeaders = JSON.parse(match[1]!) as HeaderRule[];
  return controlledHeaders;
}

if (process.env.PRINT_CONTROLLED_CACHE_HEADERS === '1') {
  const {default: nextConfig} = await import('../next.config');
  const headers = nextConfig.headers;
  if (!headers) throw new Error('next.config headers() is missing');
  const rules = await headers();
  process.stdout.write(`\n--CACHE-RULES-START--\n${JSON.stringify(rules)}\n--CACHE-RULES-END--\n`);
  process.exit(0);
}

test('public 1751 course assets revalidate and are not immutable or no-store', () => {
  const rules = loadControlledHeaders();
  assert.equal(lastCacheControl(rules, canvasRenderer), COURSE_REVALIDATE);
  assert.equal(lastCacheControl(rules, '/flash-assets/courses/course-g03-l02-in-024/canvas-renderer.js'), COURSE_REVALIDATE);
  assert.doesNotMatch(COURSE_REVALIDATE, /immutable|no-store/u);
  assert.equal(lastCacheControl(rules, hostComposite), NO_STORE);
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
});

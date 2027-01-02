#!/usr/bin/env node
/** Verify the Grades 6-8 pack, build or start the loopback host for Grades 3-8, or stage pinned metadata for Vercel Preview. */
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {createHash} from 'node:crypto';
import {createReadStream} from 'node:fs';
import {copyFile, lstat, mkdir, mkdtemp, readFile, readdir, realpath, rename, rm} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

import {G678_RELEASE_RUNTIME_LOCK as lock, G678_VERCEL_PREVIEW_INPUT_DIR} from '../apps/web/lib/g678-release-runtime-lock.ts';

const workspace = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const web = path.join(workspace, 'apps/web');

async function readLockFile(root, file, pin) {
  const fullPath = path.join(root, file);
  const st = await lstat(fullPath);
  assert(st.isFile() && st.nlink === 1 && st.size === pin.bytes && await realpath(fullPath) === fullPath, file);
  const bytes = await readFile(fullPath);
  assert.equal(createHash('sha256').update(bytes).digest('hex'), pin.sha256, file);
  return JSON.parse(bytes.toString('utf8'));
}

async function verifyRuntime(runtime, full) {
  assert.equal(await realpath(runtime), runtime, 'physical release input directory');
  const assetRoot = path.join(runtime, 'assets');
  assert.equal(await realpath(assetRoot), assetRoot, 'physical release asset directory');
  const [catalog, manifest] = await Promise.all([
    readLockFile(runtime, 'REGISTERED-COURSES.json', lock.courses),
    readLockFile(assetRoot, 'MANIFEST.json', lock.assets),
  ]);
  assert.deepEqual([catalog.checkpointSha256, manifest.checkpoint.verifiedSha256], [lock.checkpointSha256, lock.checkpointSha256]);
  assert.deepEqual([catalog.sourceManifestSha256, manifest.registration.sourceOrderSha256], [lock.sourceManifestSha256, lock.sourceManifestSha256]);
  const courseOrder = catalog.lessons.map(lesson => [lesson.moduleCode, lesson.lessonNumber,
    lesson.descriptor.pages.map(page => page.animationId)]);
  assert.deepEqual(courseOrder, manifest.lessons.map(lesson => [lesson.moduleCode, lesson.moduleLesson, lesson.animationIds]));
  const ids = courseOrder.flatMap(course => course[2]);
  assert(courseOrder.length === 44 && ids.length === 2282 && new Set(ids).size === 2282);
  const objects = new Map();
  for (const image of Object.values(manifest.assets)) {
    assert.match(image.sha256, /^[a-f0-9]{64}$/u);
    assert.equal(image.path, `objects/${image.sha256.slice(0, 2)}/${image.sha256}`);
    assert(Number.isSafeInteger(image.bytes) && image.bytes > 0);
    assert(objects.get(image.path) === undefined || objects.get(image.path) === image.bytes);
    objects.set(image.path, image.bytes);
  }
  assert.equal(Math.max(...objects.values()), lock.maxObjectBytes);
  for (const id of ids) {
    const page = manifest.pages[id];
    assert(page?.dataResource === `${id}.data.json` && manifest.assets[`${id}/${page.dataResource}`]?.sourceSha256 === page.sourceSha256,
      `missing release input for ${id}`);
  }

  if (full) {
    const found = [];
    const objectRoot = path.join(assetRoot, 'objects');
    for (const dir of await readdir(objectRoot)) {
      assert.match(dir, /^[a-f0-9]{2}$/u);
      assert.equal(await realpath(path.join(objectRoot, dir)), path.join(objectRoot, dir));
      for (const file of await readdir(path.join(objectRoot, dir))) found.push(`objects/${dir}/${file}`);
    }
    assert.deepEqual(found.sort(), [...objects.keys()].sort(), 'the pack contains the exact locked object set');
    for (let i = 0; i < found.length; i += 12) {
      await Promise.all(found.slice(i, i + 12).map(async entry => {
        const file = path.join(assetRoot, entry);
        const before = await lstat(file, {bigint: true});
        assert(before.isFile() && before.nlink === 1n && before.size === BigInt(objects.get(entry)), entry);
        const hash = createHash('sha256');
        for await (const buffer of createReadStream(file)) hash.update(buffer);
        assert.equal(hash.digest('hex'), path.basename(entry), entry);
        const after = await lstat(file, {bigint: true});
        assert(['ino', 'dev', 'ctimeNs', 'mtimeNs', 'size', 'nlink'].every(key => before[key] === after[key]), entry);
      }));
    }
  }

  return {lessons: courseOrder.length, pages: ids.length, assets: Object.keys(manifest.assets).length,
    objects: objects.size, verifiedObjectBytes: full ? [...objects.values()].reduce((sum, size) => sum + size, 0) : null};
}

async function prepareVercelInputs(runtime) {
  const target = path.join(web, G678_VERCEL_PREVIEW_INPUT_DIR);
  const documents = [
    ['REGISTERED-COURSES.json', lock.courses],
    ['assets/MANIFEST.json', lock.assets],
  ];

  const existing = await lstat(target).catch(error => {
    if (error.code === 'ENOENT') return undefined;
    throw error;
  });
  if (!existing) {
    const staged = await mkdtemp(target + '-');
    try {
      await mkdir(path.join(staged, 'assets'));
      for (const [name, pin] of documents) {
        await copyFile(path.join(runtime, name), path.join(staged, name));
        await readLockFile(staged, name, pin);
      }
      await rename(staged, target).catch(error => {
        if (error.code !== 'EEXIST' && error.code !== 'ENOTEMPTY') throw error;
      });
    } finally {
      await rm(staged, {recursive: true, force: true});
    }
  }

  assert.equal(await realpath(target), target);
  assert.deepEqual((await readdir(target)).sort(), ['REGISTERED-COURSES.json', 'assets']);
  assert.deepEqual(await readdir(path.join(target, 'assets')), ['MANIFEST.json']);
  for (const [name, pin] of documents) await readLockFile(target, name, pin);
  return target;
}

const [operation, runtimeArgument, portArg] = process.argv.slice(2);
assert(['verify', 'verify-inputs', 'build', 'start', 'prepare-vercel-inputs'].includes(operation) && runtimeArgument &&
  (operation === 'start' || portArg === undefined),
  'usage: node scripts/g678-release-local.mjs verify|verify-inputs|build|start|prepare-vercel-inputs RUNTIME [port]');
const runtime = path.resolve(runtimeArgument);
const port = portArg ?? '3467';
assert(/^[1-9]\d{3,4}$/u.test(port) && Number(port) <= 65535, 'valid loopback port');
const check = await verifyRuntime(runtime, operation === 'verify' || operation === 'prepare-vercel-inputs');
if (operation === 'verify-inputs') {
  assert.deepEqual((await readdir(runtime)).sort(), ['REGISTERED-COURSES.json', 'assets'], 'Only course metadata may enter the build');
  assert.deepEqual(await readdir(path.join(runtime, 'assets')), ['MANIFEST.json'], 'Keep media in the private store');
}
if (operation === 'prepare-vercel-inputs') {
  console.log(JSON.stringify({...check, vercelPreviewInputs: await prepareVercelInputs(runtime)}));
} else {
  console.log(JSON.stringify(check));
}
if (operation === 'build') {
  const texas = spawn(process.execPath, [path.join(workspace, 'scripts/prepare-texas-release.mjs')], {stdio: 'inherit'});
  assert.equal(await new Promise((resolve, reject) => {
    texas.once('error', reject);
    texas.once('exit', resolve);
  }), 0, 'Texas release preparation failed');
  await import('../packages/demos/scripts/build-glossary-chunks.mjs');
}
if (operation === 'build' || operation === 'start') {
  const next = path.join(workspace, 'node_modules/next/dist/bin/next');
  const args = operation === 'build' ? ['build', '--webpack'] : ['start', '--hostname', '127.0.0.1', '--port', port];
  // Respect a lower process limit supplied by the local test runner.
  const limit = Number(process.env.NODE_OPTIONS?.match(/--max-old-space-size=(\d+)/u)?.[1] ?? Infinity);
  const heap = `--max-old-space-size=${Math.min(limit, operation === 'build' ? 18432 : 8192)}`;
  const child = spawn(process.execPath, [heap, next, ...args], {
    cwd: web, stdio: 'inherit',
    env: {
      PATH: `${path.dirname(process.execPath)}:/usr/bin:/bin:/usr/sbin:/sbin`,
      LC_ALL: 'C', NODE_ENV: 'production', NEXT_TELEMETRY_DISABLED: '1',
      NODE_OPTIONS: heap,
      HELP_MATH_TEXAS_RELEASE: process.env.HELP_MATH_TEXAS_RELEASE === '1' ? '1' : '0',
      HELP_MATH_G678_LOCAL_PREVIEW: '1', HELP_MATH_G678_LOCAL_PREVIEW_BIND: '127.0.0.1',
      HELP_MATH_G678_COMPILED_LOCAL_QA: '1',
      HELP_MATH_G678_RELEASE_RUNTIME_ROOT: runtime,
      // The same loopback host also serves the Grades 3-5 course as in production.
      HELP_MATH_1751_PUBLIC_PRODUCTION: 'current-js-1751-public-production-v1',
      HELP_MATH_1751_PUBLIC_PRODUCTION_LOCAL: 'current-js-1751-public-production-v1',
      CURRENT_JS_SHOWCASE_G5_L4_AUDIO_ENABLED: 'true',
      CLERK_LOCAL_AUTH_ENABLED: 'false', CLERK_PRODUCTION_SSO_ENABLED: 'false', LRS_ENABLED: 'false',
      RAYON_NUM_THREADS: '2', CIRCLE_NODE_TOTAL: '2',
    },
  });
  for (const signal of ['SIGINT', 'SIGTERM']) process.once(signal, () => child.kill(signal));
  process.exitCode = await new Promise((resolve, reject) => {
    child.on('error', reject);
    child.on('exit', (code, signal) => resolve(code ?? (signal === 'SIGINT' ? 130 : 1)));
  });
}

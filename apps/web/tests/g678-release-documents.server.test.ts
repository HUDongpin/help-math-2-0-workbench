import assert from 'node:assert/strict';
import {mkdtemp, readFile, realpath, rename, rm, writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import test from 'node:test';
import {readG678ReleaseCourse} from '../lib/g678-release-runtime.server';

test('concurrent requests share a verified catalog and reject a changed file until it is restored', async () => {
  const root = await mkdtemp(path.join(await realpath(tmpdir()), 'g678-catalog-'));
  const file = path.join(root, 'REGISTERED-COURSES.json');
  const flags = {
    NODE_ENV: 'production', HELP_MATH_G678_COMPILED_LOCAL_QA: '1',
    HELP_MATH_G678_LOCAL_PREVIEW: '1', HELP_MATH_G678_LOCAL_PREVIEW_BIND: '127.0.0.1',
    HELP_MATH_G678_RELEASE_RUNTIME_ROOT: root,
  };
  const before = Object.fromEntries(Object.keys(flags).map(key => [key, process.env[key]]));
  try {
    Object.assign(process.env, flags);
    const bytes = await readFile(new URL('../.g678-preview-inputs/REGISTERED-COURSES.json', import.meta.url));
    await writeFile(file, bytes);
    const read = () => readG678ReleaseCourse('NMS002', 1);
    const [first, second, third] = await Promise.all([read(), read(), read()]);
    assert(first && second && third);
    assert.strictEqual(first.descriptor.pages, second.descriptor.pages);
    assert.strictEqual(first.descriptor.pages, third.descriptor.pages);
    const wrong = Buffer.from(bytes);
    wrong[10] ^= 1;
    await writeFile(file + '.wrong', wrong);
    await rename(file + '.wrong', file);
    for (const attempt of await Promise.allSettled([read(), read()])) {
      assert.equal(attempt.status, 'rejected');
      assert.match(attempt.reason.message, /fingerprint/);
    }
    await writeFile(file + '.restored', bytes);
    await rename(file + '.restored', file);
    const restored = await read();
    assert(restored);
    assert.notStrictEqual(restored.descriptor.pages, first.descriptor.pages);
    assert.equal(restored.descriptor.pages.length, first.descriptor.pages.length);
  } finally {
    for (const [key, value] of Object.entries(before)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
    await rm(root, {recursive: true, force: true});
  }
});

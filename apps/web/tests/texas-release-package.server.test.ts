import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {
  copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync,
  rmSync, symlinkSync, unlinkSync, writeFileSync,
} from 'node:fs';
import {join, resolve} from 'node:path';
import test from 'node:test';

const root = resolve(import.meta.dirname, '../../..');

test('only current bilingual recordings ship, with verified server-only lesson data', async t => {
  // Isolate generated files from any local course server or concurrent build.
  const sandbox = mkdtempSync(join(root, '.texas-release-test-'));
  t.after(() => rmSync(sandbox, {recursive: true, force: true}));
  const src = 'curriculum/texas/pilot';
  const input = join(sandbox, src);
  mkdirSync(input, {recursive: true});
  for (const name of ['runtime.json', 'paths.json', 'lesson-titles.json']) {
    copyFileSync(join(root, src, name), join(input, name));
  }
  symlinkSync(join(root, src, 'audio'), join(input, 'audio'), 'dir');
  const script = 'scripts/prepare-texas-release.mjs';
  mkdirSync(join(sandbox, 'scripts'));
  copyFileSync(join(root, script), join(sandbox, script));
  const audio = join(sandbox, 'apps/web/public/texas-audio');
  const bundle = join(sandbox, 'apps/web/server-assets/texas-release/runtime.json');
  function prepare(flag: string, check = false, failure?: RegExp) {
    const result = spawnSync(process.execPath, [script, ...(check ? ['--check'] : [])], {
      cwd: sandbox, encoding: 'utf8', env: {...process.env, HELP_MATH_TEXAS_RELEASE: flag},
    });
    if (failure) {
      assert.notEqual(result.status, 0);
      assert.match(result.stderr, failure);
    } else {
      assert.equal(result.status, 0, result.stderr);
    }
  }

  prepare('true');
  assert(!existsSync(audio) && !existsSync(bundle));
  prepare('1');
  prepare('1', true);
  const pack = readFileSync(bundle, 'utf8');
  assert(!pack.includes('speechKey') && !pack.includes(root));
  assert.equal(readdirSync(audio).length, 3236);
  const unexpected = join(audio, 'unrelated.mp3');
  writeFileSync(unexpected, 'not managed by this script');
  prepare('0', false, /Unexpected Texas audio inventory/);
  assert.equal(readFileSync(unexpected, 'utf8'), 'not managed by this script');
  unlinkSync(unexpected);
  const first = readdirSync(audio)[0];
  writeFileSync(join(audio, first), 'changed');
  prepare('1', true, /Recording mismatch/);
  copyFileSync(join(input, 'audio', first), join(audio, first));

  await t.test('read only verified data and enforce the gate even after a cache hit', async () => {
    const {getTexasRelease} = await import('../lib/texas-release.server');
    const previous = process.env.HELP_MATH_TEXAS_RELEASE;
    const cwd = process.cwd();
    mkdirSync(join(sandbox, 'catalog'));
    writeFileSync(join(sandbox, 'catalog/animations.json'), '[]');
    try {
      process.chdir(sandbox);
      process.env.HELP_MATH_TEXAS_RELEASE = '1';
      writeFileSync(bundle, pack.replace('Perimeter', 'Tampered'));
      assert.throws(getTexasRelease, /integrity/);
      writeFileSync(bundle, pack);
      const data = getTexasRelease();
      const steps = data.topics.flatMap(topic => topic.steps);
      assert.equal(steps.length, 270);
      assert.equal(new Set(steps.map(s => s.unit)).size, 58);
      assert(steps.every(step => step.lessonTitle.length === 2 && step.lessonTitle.every(Boolean)));
      assert.deepEqual(Object.values(data.tracks).map(t => t.name).sort(), readdirSync(audio).sort());
      process.env.HELP_MATH_TEXAS_RELEASE = '0';
      assert.throws(getTexasRelease, /disabled/);
    } finally {
      process.chdir(cwd);
      if (previous === undefined) delete process.env.HELP_MATH_TEXAS_RELEASE;
      else process.env.HELP_MATH_TEXAS_RELEASE = previous;
    }
  });
  prepare('0');
  prepare('0', true);
  assert(!existsSync(bundle));
  assert.deepEqual(readdirSync(audio), []);
});

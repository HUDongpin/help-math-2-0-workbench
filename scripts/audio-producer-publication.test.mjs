import assert from 'node:assert/strict';
import {fork} from 'node:child_process';
import {mkdtemp, rm, writeFile} from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
const observations = [];
const allModes = ['private-write', 'private-sync', 'derived-write', 'derived-sync', 'private-normal', 'private-umask',
  'private-existing-alias', 'private-collision', 'derived-normal', 'derived-hardlink', 'derived-alias',
  'derived-ancestor-alias', 'derived-target-swap', 'derived-check'];
const modes = process.env.HELP_MATH_PUBLICATION_MODES?.split(',') ?? allModes;
assert.ok(modes.every(mode => allModes.includes(mode)));
const modules = JSON.parse(process.env.HELP_MATH_PUBLICATION_MODULES ?? '{}');
for (const mode of modes) test(`isolated audio publication: ${mode}`, async t => {
  const root = await mkdtemp(path.join(os.tmpdir(), 'helpmath-producer-publication-'));
  t.after(() => rm(root, {recursive:true, force:true}));
  const child = fork(new URL('./fixtures/audio-producer-publication.mjs', import.meta.url),
    [JSON.stringify({root, mode, module:modules[mode.startsWith('private-') ? 'private' : 'derived']})],
    {execArgv:['--experimental-test-module-mocks'], stdio:['ignore', 'ignore', 'pipe', 'ipc']});
  let row, stderr = '';
  child.on('message', value => {row = value;}); child.stderr.on('data', value => {stderr += value;});
  const code = await new Promise((resolve, reject) => {child.once('error', reject); child.once('exit', (value, signal) => signal ? reject(new Error(signal)) : resolve(value));});
  assert.equal(code, 0, stderr); assert.ok(row, stderr); observations.push(row);
  assert.equal(row.actualSourceSha256, row.sourceSha256);
  if (mode.endsWith('-write') || mode.endsWith('-sync')) {
    assert.equal(row.error?.code, 'EIO');
    assert.deepEqual(row.afterFirst, row.prior, 'Failed write or file sync must preserve canonical bytes and metadata');
    assert.deepEqual(row.firstStages, []); assert.equal(row.recoveryError, undefined);
    assert.equal(row.final.bytes, row.expected); assert.equal(row.final.mode, 0o644); assert.equal(row.final.nlink, 1);
    assert.ok(row.syncCalls >= 1); return;
  }
  if (['derived-hardlink', 'derived-alias', 'derived-ancestor-alias'].includes(mode)) {
    assert.ok(row.error); assert.deepEqual(row.afterFirst, row.prior); assert.deepEqual(row.firstStages, []);
    if (mode === 'derived-alias') assert.equal(row.finalAlias, true);
    if (mode === 'derived-ancestor-alias') assert.equal(row.ancestorAlias, true);
    return;
  }
  if (mode === 'derived-target-swap') {
    assert.match(row.error?.message ?? '', /target changed/u);
    assert.equal(row.final.bytes, 'foreign concurrent derived bytes\n');
    assert.deepEqual(row.retainedOriginal, row.prior); assert.deepEqual(row.firstStages, []); return;
  }
  if (mode === 'private-collision') {
    assert.equal(row.error?.code, 'EEXIST'); assert.equal(row.final.bytes, 'foreign private output\n');
    assert.equal(row.final.mode, 0o600); assert.deepEqual(row.firstStages, []); return;
  }
  assert.equal(row.error, undefined);
  if (mode === 'derived-check') {
    assert.match(row.checkError.message, /stale or unsafe/u);
    assert.equal(row.final.bytes, 'synthetic changed check bytes\n'); return;
  }
  assert.equal(row.final.bytes, row.expected); assert.deepEqual(row.firstStages, []);
  if (mode === 'private-existing-alias') {
    assert.equal(row.result, 'verified-existing'); assert.equal(row.finalAlias, true); assert.deepEqual(row.final, row.prior);
  } else {
    assert.equal(row.final.mode, mode === 'private-umask' ? 0o600 : 0o644);
    assert.equal(row.final.nlink, 1); assert.ok(row.syncCalls >= 1);
  }
});
test.after(async () => {
  if (process.env.HELP_MATH_PUBLICATION_OBSERVATIONS) await writeFile(process.env.HELP_MATH_PUBLICATION_OBSERVATIONS, JSON.stringify(observations, null, 2) + '\n');
});

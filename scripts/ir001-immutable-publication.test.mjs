import assert from 'node:assert/strict';
import {fork} from 'node:child_process';
import {mkdtemp, rm, writeFile} from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import {fileURLToPath} from 'node:url';

const modes = ['write', 'sync', 'close', 'chmod', 'normal', 'umask', 'check', 'different', 'metadata', 'hardlink', 'collision', 'alias'];
const observations = [];
for (const mode of modes) test(`IR001 immutable publication boundary: ${mode}`, {timeout: 20_000}, async t => {
  const root = await mkdtemp(path.join(os.tmpdir(), 'helpmath-ir001-publication-'));
  t.after(() => rm(root, {recursive: true, force: true}));
  const child = fork(new URL('./fixtures/ti003-immutable-publication.mjs', import.meta.url),
    [JSON.stringify({root, mode, exportName: 'publishIr001AudioAsset',
      module: process.env.HELP_MATH_IR001_PRODUCER_MODULE ?? fileURLToPath(new URL('./materialize-g4-l3-ir001-random-audio-candidate.mjs', import.meta.url))})],
    {execArgv: ['--experimental-test-module-mocks'], stdio: ['ignore', 'ignore', 'pipe', 'ipc']});
  const timeout = setTimeout(() => child.kill('SIGTERM'), 15_000);
  let row, stderr = '';
  child.on('message', value => {row = value;});
  child.stderr.on('data', value => {stderr += value;});
  const code = await new Promise((resolve, reject) => {
    child.once('error', reject);
    child.once('exit', (value, signal) => signal ? reject(new Error(signal)) : resolve(value));
  }).finally(() => clearTimeout(timeout));
  assert.equal(code, 0, stderr); assert.ok(row, stderr); observations.push(row);
  assert.equal(row.sourceAfterSha256, row.expectedSha256, 'Synthetic source must stay exact');
  if (['write', 'sync', 'close', 'chmod'].includes(mode)) {
    assert.equal(row.error?.code, 'EIO');
    assert.equal(row.afterFirst, null, 'A failed publication must not leave a poisoned canonical output');
    assert.deepEqual(row.firstStages, []);
    assert.equal(row.retryError, undefined);
    assert.deepEqual(row.final, {bytes: row.expected, mode: 0o444, nlink: 1});
  } else if (['different', 'metadata', 'hardlink', 'alias'].includes(mode)) {
    assert.ok(row.error);
    assert.deepEqual(row.afterFirst, row.prior);
    assert.deepEqual(row.firstStages, []);
  } else if (mode === 'collision') {
    assert.equal(row.error?.code, 'EEXIST');
    assert.deepEqual(row.final, {bytes: 'foreign concurrent output\n', mode: 0o600, nlink: 1});
    assert.deepEqual(row.firstStages, []);
  } else {
    assert.equal(row.error, undefined);
    assert.deepEqual(row.final, {bytes: row.expected, mode: 0o444, nlink: 1});
    assert.deepEqual(row.firstStages, []);
    if (mode === 'check') assert.equal(row.outputWriteOpens, 0, 'Read-only check must not stage or mutate');
  }
});
test.after(async () => {
  if (process.env.HELP_MATH_IR001_OBSERVATIONS) {
    await writeFile(process.env.HELP_MATH_IR001_OBSERVATIONS, JSON.stringify(observations, null, 2) + '\n');
  }
});

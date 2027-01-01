import assert from 'node:assert/strict';
import {fork} from 'node:child_process';
import {createHash} from 'node:crypto';
import {mkdir, mkdtemp, readFile, readdir, stat, writeFile} from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import {fileURLToPath} from 'node:url';

const modes = ['write', 'sync', 'close', 'normal', 'umask', 'existing', 'existing-alias', 'existing-hardlink',
  'different', 'collision', 'foreign-slot-write', 'foreign-slot-swap', 'crash-write', 'crash-sync', 'crash-commit','existing-write-denied','existing-append-denied','directory-create-denied'];
const observations = [];
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
async function inspect(file) {
  try {const information = await stat(file); return {bytes: (await readFile(file)).toString(),
    mode: information.mode & 0o777, nlink: information.nlink, ino: information.ino};}
  catch (error) {if (error.code === 'ENOENT') return null; throw error;}
}
async function stages(target) {
  return Promise.all((await readdir(path.dirname(target))).filter(name => name.endsWith('.tmp'))
    .map(async name => ({name, ...await inspect(path.join(path.dirname(target), name))})));
}
async function invoke(t, options) {
  const child = fork(new URL('./fixtures/in008-private-publication.mjs', import.meta.url), [JSON.stringify(options)],
    {execArgv: ['--experimental-test-module-mocks'], stdio: ['ignore', 'ignore', 'pipe', 'ipc']});
  let row, ready, stderr = '';
  child.stderr.on('data', value => {stderr += value;});
  child.on('message', value => {
    if (value.kind === 'crash-ready') {ready = value; child.kill('SIGKILL');}
    else row = value;
  });
  const timeout = setTimeout(() => child.kill('SIGTERM'), 15_000);
  t.after(() => {clearTimeout(timeout); if (child.exitCode === null && child.signalCode === null) child.kill('SIGTERM');});
  const outcome = await new Promise((resolve, reject) => {
    child.once('error', reject); child.once('exit', (code, signal) => resolve({code, signal}));
  });
  clearTimeout(timeout);
  if (options.mode.startsWith('crash-')) {
    assert.ok(ready, stderr); assert.deepEqual(outcome, {code: null, signal: 'SIGKILL'});
    return {...ready, killedOwnedPid: child.pid, outcome};
  }
  assert.deepEqual(outcome, {code: 0, signal: null}, stderr); assert.ok(row, stderr);
  return row;
}

for (const mode of modes) test(`IN016 private publication: ${mode}`, {timeout:25_000,skip:mode.endsWith('-denied')&&process.platform!=='darwin'?'Native macOS ACL fixture required':false}, async t => {
  const parent = process.env.HELP_MATH_IN016_FIXTURE_PARENT ?? os.tmpdir();
  await mkdir(parent, {recursive: true});
  const root = await mkdtemp(path.join(parent, 'helpmath-in016-publication-'));
  const module = process.env.HELP_MATH_IN016_PRODUCER_MODULE
    ?? fileURLToPath(new URL('./materialize-g4-l10-in016-private-audio.mjs', import.meta.url));
  const row = await invoke(t, {root, mode, module, exportName:'publishIn016PrivateAudioFile'});
  if (mode.startsWith('crash-')) {
    row.afterFirst = await inspect(row.target); row.firstStages = await stages(row.target);
    row.sourceAfterSha256 = hash(await readFile(path.join(root, 'input.bytes')));
    row.recovery = await invoke(t, {root, mode:'retry',retry:true,module,exportName:'publishIn016PrivateAudioFile'});
    row.final = await inspect(row.target); row.finalStages = await stages(row.target);
  }
  observations.push(row);
  assert.equal(row.sourceAfterSha256, row.expectedSha256, 'Synthetic input bytes stay exact');
  if (['write', 'sync', 'close'].includes(mode)) {
    assert.equal(row.error?.code, 'EIO');
    assert.equal(row.afterFirst, null, 'Failed pre-publication operations must not expose canonical bytes');
    assert.deepEqual(row.firstStages, []); assert.equal(row.retryError, undefined);
    assert.equal(row.final.bytes, row.expected); assert.equal(row.final.mode, 0o644); assert.equal(row.final.nlink, 1);
  } else if (['crash-write', 'crash-sync'].includes(mode)) {
    assert.equal(row.afterFirst, null, 'A killed writer before commit must leave the canonical output absent');
    assert.equal(row.firstStages.length, 1, 'Owned hard-exit staging is retained, not swept');
    assert.equal(row.firstStages[0].bytes, mode === 'crash-write' ? row.expected.slice(0, 7) : row.expected);
    assert.equal(row.recovery.error, undefined); assert.equal(row.final.bytes, row.expected);
    assert.deepEqual(row.finalStages, row.firstStages, 'Retry must preserve the previous process staging');
  } else if (mode === 'crash-commit') {
    assert.equal(row.afterFirst.bytes, row.expected); assert.equal(row.afterFirst.mode, 0o644);
    assert.equal(row.recovery.result, 'verified-existing'); assert.equal(row.recovery.error, undefined);
    assert.deepEqual(row.final, row.afterFirst); assert.deepEqual(row.finalStages, row.firstStages);
    if (row.phase === 'canonical-linked') {
      assert.equal(row.firstStages.length, 1); assert.equal(row.afterFirst.nlink, 2);
      assert.equal(row.firstStages[0].ino, row.afterFirst.ino, 'Commit can precede owned staging unlink; no global cleanup claim');
    }
  } else if (['foreign-slot-write', 'foreign-slot-swap'].includes(mode)) {
    assert.ok(row.error, 'Changed acquired output must not report successful publication');
    assert.equal(row.acquiredSlotAfter.bytes, 'foreign concurrent publication bytes\n');
    assert.equal(row.acquiredSlotAfter.mode, 0o600);
    assert.equal(row.retainedOriginal.bytes, mode === 'foreign-slot-write' ? row.expected.slice(0, 7) : row.expected);
    if (row.acquiredSlot.endsWith('.tmp')) assert.equal(row.afterFirst, null);
  } else if (mode === 'collision') {
    assert.equal(row.error?.code, 'EEXIST'); assert.equal(row.final.bytes, 'foreign concurrent publication bytes\n');
    assert.equal(row.final.mode, 0o600); assert.deepEqual(row.firstStages, []);
  } else if (mode === 'directory-create-denied') {
    assert.equal(row.nativeCreateError?.code,'EACCES');assert.equal(row.error?.code,'EACCES');assert.equal(row.afterFirst,null);assert.deepEqual(row.firstStages,[]);
  } else if (mode === 'different') {
    assert.ok(row.error); assert.deepEqual(row.final, row.prior); assert.deepEqual(row.firstStages, []);
  } else if (mode.startsWith('existing')) {
    assert.equal(row.error, undefined); assert.equal(row.result, 'verified-existing');
    assert.deepEqual(row.final, row.prior); assert.deepEqual(row.firstStages, []);
    if(mode==='existing-write-denied'){assert.equal(row.nativeWriteOpenError?.code,'EACCES');assert.equal(row.acquiredSlot,undefined,'Matching existing output must be verified without a writer');}
    if(mode==='existing-append-denied'){assert.equal(row.nativeWriteOpenAllowed,true);assert.equal(row.nativeAppendOpenErrorBefore?.code,'EACCES');assert.equal(row.nativeAppendOpenErrorAfter?.code,'EACCES');assert.equal(row.acquiredSlot,undefined);}
  } else {
    assert.equal(row.error, undefined); assert.equal(row.final.bytes, row.expected);
    assert.equal(row.final.mode, mode === 'umask' ? 0o600 : 0o644); assert.equal(row.final.nlink, 1);
    assert.deepEqual(row.firstStages, []); assert.ok(row.syncCalls >= 1);
  }
});
test.after(async () => {
  if (process.env.HELP_MATH_IN016_OBSERVATIONS) {
    await writeFile(process.env.HELP_MATH_IN016_OBSERVATIONS, JSON.stringify(observations, null, 2) + '\n');
  }
});

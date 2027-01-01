import assert from 'node:assert/strict';
import {fork} from 'node:child_process';
import {mkdir, mkdtemp, readFile, readdir, stat, writeFile} from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';

const producers = [
  {name: 'TI003', file: 'materialize-g4-l3-ti003-event-audio-candidate.mjs', exportName: 'emitTi003DerivedAudioOutput'},
  {name: 'IR001', file: 'materialize-g4-l3-ir001-random-audio-candidate.mjs', exportName: 'emitIr001DerivedAudioOutput'},
];
const modes = ['write-existing','write-new','normal','umask','check','stale-check','final-alias','parent-alias','hardlink','target-collision','readonly','acl-write-denied','acl-write-denied-after-stage','acl-append-denied','kill-existing','kill-new'];
const observations = [];
const info = async file => {
  try {const s = await stat(file); return {bytes: (await readFile(file)).toString(), mode: s.mode & 0o777, nlink: s.nlink};}
  catch (error) {if (error.code === 'ENOENT') return null; throw error;}
};
async function run(t, options) {
  const child = fork(new URL('./fixtures/main-timeline-derived-publication.mjs', import.meta.url), [JSON.stringify(options)],
    {execArgv: ['--experimental-test-module-mocks'], stdio: ['ignore','ignore','pipe','ipc']});
  let row, stderr = '';
  child.on('message', value => {row = value;}); child.stderr.on('data', value => {stderr += value;});
  const timer = setTimeout(() => child.kill('SIGTERM'), 15_000);
  t.after(() => {clearTimeout(timer); if (child.exitCode === null && child.signalCode === null) child.kill('SIGTERM');});
  const outcome = await new Promise((resolve, reject) => {
    child.once('error', reject); child.once('exit', (code, signal) => resolve({code, signal}));
  });
  clearTimeout(timer); return {row, outcome, stderr};
}
for (const producer of producers) for (const mode of modes) test(`${producer.name} derived publication: ${mode}`, {
  timeout: 35_000,
  skip: mode.startsWith('acl-') && process.platform !== 'darwin' ? 'Native macOS ACL fixture required' : false,
}, async t => {
  const parent = process.env.HELP_MATH_TI_IR_DERIVED_FIXTURE_PARENT ?? os.tmpdir();
  await mkdir(parent, {recursive: true}); const root = await mkdtemp(path.join(parent, 'helpmath-main-derived-'));
  const modules = JSON.parse(process.env.HELP_MATH_TI_IR_DERIVED_MODULES ?? '{}');
  const options = {root, mode, exportName: producer.exportName, module: modules[producer.name] ?? fileURLToPath(new URL('./' + producer.file, import.meta.url))};
  const first = await run(t, options); assert.ok(first.row, first.stderr);
  const row = first.row; row.producer = producer.name; row.fixtureRoot = root;
  if (mode.startsWith('kill-')) {
    assert.deepEqual(first.outcome, {code: null, signal: 'SIGKILL'}, first.stderr);
    assert.equal(row.phase, 'kill-during-write');
    row.afterCrash = await info(path.join(root,'outputs','derived.bytes'));
    row.firstStages = (await readdir(path.join(root,'outputs'))).filter(n => n.endsWith('.tmp'));
    row.stageHashes = {};
    for (const name of row.firstStages) row.stageHashes[name] = createHash('sha256').update(await readFile(path.join(root,'outputs',name))).digest('hex');
    const resumed = await run(t, {...options, mode: 'retry', resume: true});
    assert.deepEqual(resumed.outcome, {code: 0, signal: null}, resumed.stderr); assert.ok(resumed.row, resumed.stderr);
    row.resumed = resumed.row; observations.push(row);
    assert.deepEqual(row.afterCrash, row.prior, 'Actual precommit process kill must preserve the prior complete target or absence');
    assert.equal(row.firstStages.length, 1, 'Hard-exit staging is retained as uncommitted history');
    assert.equal(row.resumed.error, undefined); assert.equal(row.resumed.after.bytes, row.expected);
    assert.equal(row.resumed.after.mode, mode === 'kill-new' ? 0o644 : 0o600); assert.equal(row.resumed.after.nlink, 1);
    assert.deepEqual(row.resumed.stages, row.firstStages, 'Retry must retain the prior killed process staging');
    for (const [name, hash] of Object.entries(row.stageHashes)) assert.equal(createHash('sha256').update(await readFile(path.join(root,'outputs',name))).digest('hex'), hash);
    return;
  }
  assert.deepEqual(first.outcome, {code: 0, signal: null}, first.stderr); observations.push(row);
  assert.deepEqual(row.stages, []);
  if (mode.startsWith('write-')) {
    assert.equal(row.error?.code,'EIO'); assert.deepEqual(row.after,row.prior,'Interrupted replacement must preserve the prior complete target or absence');
  } else if (['final-alias','parent-alias','hardlink','readonly','stale-check','acl-write-denied','acl-write-denied-after-stage'].includes(mode)) {
    assert.ok(row.error); assert.deepEqual(row.after,row.prior); if (row.sharedAfter) assert.deepEqual(row.sharedAfter,row.prior);
  } else if (mode === 'acl-append-denied') {
    assert.equal(row.nativeWriteOpenAllowed,true); assert.equal(row.nativeAppendOpenErrorBefore?.code,'EACCES');
    assert.equal(row.nativeAppendOpenErrorAfter?.code,'EACCES','A permitted overwrite must not silently remove the append restriction');
    if(row.error)assert.deepEqual(row.after,row.prior,'Unsupported ACL replacement must fail before mutation');
  } else if (mode === 'target-collision') {
    assert.ok(row.error); assert.deepEqual(row.after,{bytes:'foreign concurrent derived document\n',mode:0o600,nlink:1});
  } else {
    assert.equal(row.error,undefined); assert.equal(row.after.bytes,row.expected); assert.equal(row.after.mode,0o600); assert.equal(row.after.nlink,1);
  }
  if (mode.startsWith('acl-write-')) {
    assert.equal(row.nativeWriteAccessError?.code,'EACCES'); assert.equal(row.nativeWriteOpenError?.code,'EACCES');
    if (mode === 'acl-write-denied') {assert.equal(row.error?.code,'EACCES'); assert.equal(row.stageWriteOpens,0,'Denied target must not acquire replacement staging');}
  }
  if (['check','stale-check'].includes(mode)) {assert.equal(row.outputWriteOpens,0); assert.equal(row.globalWriteCalls,0);}
});
test.after(async () => {
  if (process.env.HELP_MATH_TI_IR_DERIVED_OBSERVATIONS) await writeFile(process.env.HELP_MATH_TI_IR_DERIVED_OBSERVATIONS,JSON.stringify(observations,null,2)+'\n');
});

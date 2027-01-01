import assert from 'node:assert/strict';
import {fork} from 'node:child_process';
import {mkdir, mkdtemp, writeFile} from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import {fileURLToPath} from 'node:url';

const observations = [];
for (const producer of [
  {name: 'main-timeline', file: 'materialize-g4-l3-main-timeline-audio-candidates.mjs', exportName: 'emitG4L3MainTimelineDerivedAudioOutput'},
  {name: 'G5L4', file: 'materialize-g5-l4-current-js-audio-candidates.mjs', exportName: 'emitG5L4DerivedAudioOutput'},
]) test(`${producer.name} derived replacement respects native write-deny ACL despite writable mode bits`, {timeout: 20_000, skip: process.platform !== 'darwin' ? 'Native macOS ACL fixture required' : false}, async t => {
  const parent = process.env.HELP_MATH_DERIVED_PERMISSION_FIXTURE_PARENT ?? os.tmpdir();
  await mkdir(parent, {recursive: true});
  const root = await mkdtemp(path.join(parent, 'helpmath-main-derived-'));
  const overrides = JSON.parse(process.env.HELP_MATH_DERIVED_PERMISSION_MODULES ?? '{}');
  const module = overrides[producer.name] ?? fileURLToPath(new URL('./' + producer.file, import.meta.url));
  const child = fork(new URL('./fixtures/main-timeline-derived-publication.mjs', import.meta.url),
    [JSON.stringify({root, mode: 'acl-write-denied', module, exportName: producer.exportName})],
    {execArgv: ['--experimental-test-module-mocks'], stdio: ['ignore', 'ignore', 'pipe', 'ipc']});
  let row, stderr = '';
  child.on('message', value => {row = value;}); child.stderr.on('data', value => {stderr += value;});
  const timeout = setTimeout(() => child.kill('SIGTERM'), 15_000);
  t.after(() => {clearTimeout(timeout); if (child.exitCode === null && child.signalCode === null) child.kill('SIGTERM');});
  const outcome = await new Promise((resolve, reject) => {child.once('error', reject); child.once('exit', (code, signal) => resolve({code, signal}));});
  clearTimeout(timeout); assert.deepEqual(outcome, {code: 0, signal: null}, stderr); assert.ok(row, stderr);
  row.producer = producer.name; row.fixtureRoot = root; observations.push(row);
  assert.equal(row.prior.mode, 0o600, 'Mode bits alone permit writing; the ACL is the refusal authority');
  assert.equal(row.nativeWriteAccessError?.code, 'EACCES');
  assert.equal(row.nativeWriteOpenError?.code, 'EACCES');
  assert.equal(row.error?.code, 'EACCES', 'Replacement must preserve existing write authorization');
  assert.deepEqual(row.after, row.prior); assert.deepEqual(row.stages, []);
  assert.equal(row.stageWriteOpens, 0, 'A denied existing target must not acquire replacement staging');
});
for (const producer of [
  {name: 'main-timeline', file: 'materialize-g4-l3-main-timeline-audio-candidates.mjs', exportName: 'emitG4L3MainTimelineDerivedAudioOutput'},
  {name: 'G5L4', file: 'materialize-g5-l4-current-js-audio-candidates.mjs', exportName: 'emitG5L4DerivedAudioOutput'},
  {name: 'visible-companion', file: 'materialize-g4-l3-visible-companion-audio-candidates.mjs', exportName: 'emitG4L3VisibleCompanionDerivedAudioOutput'},
]) test(`${producer.name} permitted overwrite preserves a native append-deny restriction`, {timeout: 20_000, skip: process.platform !== 'darwin' ? 'Native macOS ACL fixture required' : false}, async t => {
  const parent = process.env.HELP_MATH_DERIVED_PERMISSION_FIXTURE_PARENT ?? os.tmpdir();
  await mkdir(parent, {recursive: true}); const root = await mkdtemp(path.join(parent,'helpmath-main-derived-'));
  const overrides = JSON.parse(process.env.HELP_MATH_DERIVED_PERMISSION_MODULES ?? '{}');
  const module = overrides[producer.name] ?? fileURLToPath(new URL('./' + producer.file, import.meta.url));
  const child = fork(new URL('./fixtures/main-timeline-derived-publication.mjs',import.meta.url),
    [JSON.stringify({root,mode:'acl-append-denied',module,exportName:producer.exportName})],
    {execArgv:['--experimental-test-module-mocks'],stdio:['ignore','ignore','pipe','ipc']});
  let row,stderr='';child.on('message',value=>{row=value;});child.stderr.on('data',value=>{stderr+=value;});
  const timeout=setTimeout(()=>child.kill('SIGTERM'),15_000);
  t.after(()=>{clearTimeout(timeout);if(child.exitCode===null&&child.signalCode===null)child.kill('SIGTERM');});
  const outcome=await new Promise((resolve,reject)=>{child.once('error',reject);child.once('exit',(code,signal)=>resolve({code,signal}));});
  clearTimeout(timeout);assert.deepEqual(outcome,{code:0,signal:null},stderr);assert.ok(row,stderr);row.producer=producer.name;row.fixtureRoot=root;observations.push(row);
  assert.equal(row.nativeWriteOpenAllowed,true);assert.equal(row.nativeAppendOpenErrorBefore?.code,'EACCES');
  assert.equal(row.nativeAppendOpenErrorAfter?.code,'EACCES','Replacement must retain access restrictions');
  assert.deepEqual(row.stages,[]);if(row.error)assert.deepEqual(row.after,row.prior,'Unsupported ACL must be refused before mutation');
});
test.after(async () => {
  if (process.env.HELP_MATH_DERIVED_PERMISSION_OBSERVATIONS) {
    await writeFile(process.env.HELP_MATH_DERIVED_PERMISSION_OBSERVATIONS, JSON.stringify(observations, null, 2) + '\n');
  }
});

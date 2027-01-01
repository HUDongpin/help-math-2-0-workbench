import assert from 'node:assert/strict';
import {fork} from 'node:child_process';
import {mkdir, mkdtemp, writeFile} from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import {fileURLToPath} from 'node:url';

const modes = ['write', 'sync', 'close', 'chmod', 'normal', 'umask', 'check', 'different', 'metadata', 'hardlink', 'collision', 'alias', 'directory-sync', 'check-missing', 'parent-alias', 'parent-alias-check'];
const observations = [];
for (const mode of modes) test(`Visible-companion immutable publication boundary: ${mode}`, {timeout: 20_000}, async t => {
  await mkdir(process.env.HELP_MATH_VISIBLE_COMPANION_FIXTURE_PARENT ?? os.tmpdir(), {recursive: true});
  const root = await mkdtemp(path.join(process.env.HELP_MATH_VISIBLE_COMPANION_FIXTURE_PARENT ?? os.tmpdir(), 'helpmath-visible-companion-publication-'));
  const child = fork(new URL('./fixtures/ti003-immutable-publication.mjs', import.meta.url),
    [JSON.stringify({root, mode, exportName: 'publishG4L3VisibleCompanionAudioAsset',
      module: process.env.HELP_MATH_VISIBLE_COMPANION_PRODUCER_MODULE ?? fileURLToPath(new URL('./materialize-g4-l3-visible-companion-audio-candidates.mjs', import.meta.url))})],
    {execArgv: ['--experimental-test-module-mocks'], stdio: ['ignore', 'ignore', 'pipe', 'ipc']});
  const timeout = setTimeout(() => child.kill('SIGTERM'), 15_000);
  t.after(() => {clearTimeout(timeout); if (child.exitCode === null && child.signalCode === null) child.kill('SIGTERM');});
  let row, stderr = '';
  child.on('message', value => {row = value;});
  child.stderr.on('data', value => {stderr += value;});
  const code = await new Promise((resolve, reject) => {
    child.once('error', reject);
    child.once('exit', (value, signal) => signal ? reject(new Error(signal)) : resolve(value));
  }).finally(() => clearTimeout(timeout));
  assert.equal(code, 0, stderr); assert.ok(row, stderr); row.fixtureRoot=root; observations.push(row);
  assert.equal(row.sourceAfterSha256, row.expectedSha256, 'Synthetic source must stay exact');
  if (['write', 'sync', 'close', 'chmod'].includes(mode)) {
    assert.equal(row.error?.code, 'EIO');
    assert.equal(row.afterFirst, null, 'A failed pre-publication operation must not expose a canonical output');
    assert.deepEqual(row.firstStages, []);
    assert.equal(row.retryError, undefined);
    assert.deepEqual(row.final, {bytes: row.expected, mode: 0o444, nlink: 1});
  } else if (mode === 'directory-sync') {
    assert.equal(row.error?.code, 'EIO');
    assert.deepEqual(row.afterFirst, {bytes: row.expected, mode: 0o444, nlink: 1});
    assert.deepEqual(row.firstStages, []);
    assert.equal(row.directorySyncCalls, 1, 'Directory sync remains after exclusive publication');
  } else if (mode === 'check-missing') {
    assert.equal(row.error?.code, 'ENOENT');
    assert.equal(row.afterFirst, null);
    assert.equal(row.outputWriteOpens, 0);
    assert.deepEqual(row.firstStages, []);
  } else if (['different', 'metadata', 'hardlink', 'alias', 'parent-alias', 'parent-alias-check'].includes(mode)) {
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
    if (mode === 'normal' || mode === 'umask') assert.equal(row.directorySyncCalls, 1);
    if (mode === 'check') assert.equal(row.outputWriteOpens, 0, 'Read-only check must not stage or mutate');
  }
});
test.after(async () => {
  if (process.env.HELP_MATH_VISIBLE_COMPANION_ASSET_OBSERVATIONS) {
    await writeFile(process.env.HELP_MATH_VISIBLE_COMPANION_ASSET_OBSERVATIONS, JSON.stringify(observations, null, 2) + '\n');
  }
});

const derivedObservations=[];
for(const mode of ['write-existing','write-new','normal','umask','check','stale-check','final-alias','parent-alias','hardlink','target-collision','readonly','acl-write-denied'])
 test(`Visible-companion derived publication boundary: ${mode}`,{timeout:20_000,skip:mode==='acl-write-denied'&&process.platform!=='darwin'?'Native macOS ACL fixture required':false},async t=>{
  await mkdir(process.env.HELP_MATH_VISIBLE_COMPANION_FIXTURE_PARENT ?? os.tmpdir(),{recursive:true});
  const root=await mkdtemp(path.join(process.env.HELP_MATH_VISIBLE_COMPANION_FIXTURE_PARENT ?? os.tmpdir(),'helpmath-main-derived-'));
  const child=fork(new URL('./fixtures/main-timeline-derived-publication.mjs',import.meta.url),[JSON.stringify({root,mode,exportName:'emitG4L3VisibleCompanionDerivedAudioOutput',module:process.env.HELP_MATH_VISIBLE_COMPANION_PRODUCER_MODULE??fileURLToPath(new URL('./materialize-g4-l3-visible-companion-audio-candidates.mjs',import.meta.url))})],{execArgv:['--experimental-test-module-mocks'],stdio:['ignore','ignore','pipe','ipc']});
  const timeout=setTimeout(()=>child.kill('SIGTERM'),15_000);t.after(()=>{clearTimeout(timeout);if(child.exitCode===null&&child.signalCode===null)child.kill('SIGTERM');});let row,stderr='';child.on('message',value=>{row=value;});child.stderr.on('data',value=>{stderr+=value;});
  const code=await new Promise((resolve,reject)=>{child.once('error',reject);child.once('exit',(value,signal)=>signal?reject(new Error(signal)):resolve(value));}).finally(()=>clearTimeout(timeout));
  assert.equal(code,0,stderr);assert.ok(row,stderr);row.fixtureRoot=root; derivedObservations.push(row);assert.deepEqual(row.stages,[]);
  if(mode.startsWith('write-')){assert.equal(row.error?.code,'EIO');assert.deepEqual(row.after,row.prior,'Interrupted replacement must preserve the complete prior target or its absence');}
  else if(['final-alias','parent-alias','hardlink','readonly','stale-check','acl-write-denied'].includes(mode)){assert.ok(row.error);assert.deepEqual(row.after,row.prior);if(row.sharedAfter)assert.deepEqual(row.sharedAfter,row.prior);}
  else if(mode==='target-collision'){assert.ok(row.error);assert.deepEqual(row.after,{bytes:'foreign concurrent derived document\n',mode:0o600,nlink:1});}
  else{assert.equal(row.error,undefined);assert.equal(row.after.bytes,row.expected);assert.equal(row.after.mode,0o600,'Existing permission or new-file umask contract remains');assert.equal(row.after.nlink,1);}
  if(mode==='acl-write-denied'){assert.equal(row.nativeWriteAccessError.code,'EACCES');assert.equal(row.nativeWriteOpenError.code,'EACCES');assert.equal(row.error?.code,'EACCES');assert.equal(row.stageWriteOpens,0);}
  if(['check','stale-check'].includes(mode)){assert.equal(row.stageWriteOpens,0);assert.equal(row.globalWriteCalls,0);}
 });
test.after(async()=>{if(process.env.HELP_MATH_VISIBLE_COMPANION_DERIVED_OBSERVATIONS)await writeFile(process.env.HELP_MATH_VISIBLE_COMPANION_DERIVED_OBSERVATIONS,JSON.stringify(derivedObservations,null,2)+'\n');});

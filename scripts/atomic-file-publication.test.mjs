import assert from 'node:assert/strict';
import {fork} from 'node:child_process';
import {lstat, mkdtemp, mkdir, readFile, readdir, rm, symlink, writeFile} from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import {writeAtomicFile} from './lib/atomic-file-publication.mjs';

async function fixture(t) {
  const root=await mkdtemp(path.join(os.tmpdir(),'helpmath-atomic-publication-'));
  t.after(()=>rm(root,{recursive:true,force:true}));
  const output=path.join(root,'catalog','completion-ledger.json');
  await mkdir(path.dirname(output));await writeFile(output,'{"previous":true}\n');
  return {root,output};
}
async function run(options) {
  const child=fork(new URL('./fixtures/atomic-file-publication.mjs',import.meta.url),[JSON.stringify(options)],{
    execArgv:['--experimental-test-module-mocks'],stdio:['ignore','ignore','pipe','ipc']});
  let result,stderr='';child.stderr.on('data',data=>{stderr+=data;});
  child.on('message',message=>{result=message;});
  await new Promise((resolve,reject)=>{child.once('error',reject);child.once('exit',(code,signal)=>{if(code!==0&&code!==86)reject(new Error(`worker ${code}/${signal}: ${stderr}`));else resolve();});});
  assert.ok(result,stderr);return result;
}
test('create-only publication produces complete bytes and releases only its staging file',async t=>{
  const f=await fixture(t),output=path.join(f.root,'catalog','created.mp3');
  await writeAtomicFile(output,Buffer.from('verified bytes'),{overwrite:false});
  assert.equal(await readFile(output,'utf8'),'verified bytes');
  assert.equal((await lstat(output)).nlink,1);
  assert.deepEqual((await readdir(path.dirname(output))).sort(),['completion-ledger.json','created.mp3']);
});
test('create-only publication preserves an existing canonical file and cleans its own stage',async t=>{
  const f=await fixture(t);
  await assert.rejects(writeAtomicFile(f.output,'replacement',{overwrite:false}),{code:'EEXIST'});
  assert.equal(await readFile(f.output,'utf8'),'{"previous":true}\n');
  assert.deepEqual(await readdir(path.dirname(f.output)),['completion-ledger.json']);
});
test('create-only publication refuses an existing final alias without changing it or its target',async t=>{
  const f=await fixture(t),alias=path.join(f.root,'catalog','alias.mp3');
  await symlink(f.output,alias);
  await assert.rejects(writeAtomicFile(alias,'replacement',{overwrite:false}),{code:'EEXIST'});
  assert.ok((await lstat(alias)).isSymbolicLink());
  assert.equal(await readFile(f.output,'utf8'),'{"previous":true}\n');
  assert.equal((await readdir(path.dirname(alias))).length,2);
});
test('concurrent create-only writers publish one complete winner without replacing it',async t=>{
  const f=await fixture(t),output=path.join(f.root,'catalog','created.mp3');
  const values=['first complete bytes','second complete bytes'];
  const results=await Promise.allSettled(values.map(value=>writeAtomicFile(output,value,{overwrite:false})));
  assert.equal(results.filter(x=>x.status==='fulfilled').length,1);
  const failed=results.find(x=>x.status==='rejected');assert.equal(failed.reason.code,'EEXIST');
  assert.ok(values.includes(await readFile(output,'utf8')));
  assert.equal((await lstat(output)).nlink,1);
  assert.equal((await readdir(path.dirname(output))).length,2);
});
test('concurrent completion writes in one process preserve each owned stage and both complete',async t=>{
  const f=await fixture(t),result=await run({...f,kind:'ledger',mode:'concurrent'});
  assert.equal(result.firstStageAfterSecond,true,JSON.stringify(result));
  assert.deepEqual(result.results.map(x=>x.status),['fulfilled','fulfilled']);
  assert.equal(new Set(result.stages).size,2);
  assert.deepEqual(result.remaining,[]);
  assert.equal(JSON.parse(await readFile(f.output,'utf8')).summary.strictComplete,0);
});
for(const kind of ['ledger','pipeline']) {
  test(`${kind} exclusive staging collision preserves the foreign file`,async t=>{
    const f=await fixture(t),result=await run({...f,kind,mode:'collision'});
    assert.equal(result.results[0].status,'rejected',JSON.stringify(result));
    assert.equal(result.results[0].code,'EEXIST');
    assert.equal(result.remaining.length,1);
    assert.equal(result.remaining[0].bytes,'foreign staging bytes\n');
    if(kind==='ledger')assert.equal(await readFile(f.output,'utf8'),'{"previous":true}\n');
  });
  test(`${kind} partial write failure removes only its own stage and keeps prior output`,async t=>{
    const f=await fixture(t),result=await run({...f,kind,mode:'partial'});
    assert.equal(result.results[0].status,'rejected');assert.equal(result.results[0].code,'EIO');
    assert.deepEqual(result.remaining,[],JSON.stringify(result));
    if(kind==='ledger')assert.equal(await readFile(f.output,'utf8'),'{"previous":true}\n');
  });
  test(`${kind} write and cleanup errors both remain visible while staging is retained`,async t=>{
    const f=await fixture(t),result=await run({...f,kind,mode:'partial-cleanup'});
    assert.equal(result.results[0].status,'rejected');
    assert.ok(result.results[0].errors,JSON.stringify(result));
    assert.deepEqual(result.results[0].errors.map(x=>x.code),['EIO','EACCES']);
    assert.match(result.results[0].message,/physical partial write/);
    assert.match(result.results[0].message,/cleanup denied/);
    assert.equal(result.remaining.length,1);
    if(kind==='ledger')assert.equal(await readFile(f.output,'utf8'),'{"previous":true}\n');
  });
  test(`${kind} physical rename failure cleans owned staging and preserves a foreign target directory`,async t=>{
    const f=await fixture(t);
    if(kind==='ledger')await rm(f.output);
    const result=await run({...f,kind,mode:'rename-failure'});
    assert.equal(result.results[0].status,'rejected');
    assert.equal(result.results[0].code,'EISDIR');
    assert.deepEqual(result.remaining,[],JSON.stringify(result));
    const output=kind==='ledger'?f.output:path.join(f.root,'pipeline','runs',(await readdir(path.join(f.root,'pipeline','runs')))[0],'receipt.json');
    assert.equal(await readFile(path.join(output,'foreign.marker'),'utf8'),'foreign target directory\n');
  });
  test(`${kind} a link added during validation cannot expose canonical output to the linked writer`,async t=>{
    const f=await fixture(t),result=await run({...f,kind,mode:'late-link'});
    assert.equal(result.results[0].status,'rejected',JSON.stringify(result));
    assert.equal(result.results[0].code,'ATOMIC_STAGE_CHANGED');
    assert.equal(result.remaining.length,1);
    assert.equal(result.remaining[0].bytes,'fixture linked writer change\n');
    const linked=path.join(f.root,'foreign-linked-stage.bin');
    assert.equal(await readFile(linked,'utf8'),'fixture linked writer change\n');
    const left=await lstat(linked),right=await lstat(result.remaining[0].file);
    assert.equal(left.ino,right.ino);assert.equal(left.nlink,2);
    if(kind==='ledger')assert.equal(result.canonicalAfterLinkedWrite,'{"previous":true}\n');
    else assert.equal(JSON.parse(result.canonicalAfterLinkedWrite).status,'running');
  });
  for(const mode of ['replacement','corruption'])test(`${kind} ${mode} of a staged file is preserved and never published`,async t=>{
    const f=await fixture(t),result=await run({...f,kind,mode});
    assert.equal(result.results[0].status,'rejected',JSON.stringify(result));
    assert.equal(result.results[0].code,'ATOMIC_STAGE_CHANGED');
    assert.equal(result.remaining.length,1);assert.equal(result.remaining[0].bytes,'{"foreign":true}\n');
    if(kind==='ledger')assert.equal(await readFile(f.output,'utf8'),'{"previous":true}\n');
  });
}
test('pipeline hard exit leaves the last canonical receipt complete and uncommitted staging retained',async t=>{
  const f=await fixture(t),crashed=await run({...f,kind:'pipeline',mode:'exit'});
  assert.equal(crashed.type,'crash');assert.equal(JSON.parse(crashed.canonical).status,'running');
  assert.deepEqual(JSON.parse(crashed.canonical).stages,[]);
  assert.equal(JSON.parse(crashed.staged).status,'partial');
  const resumed=await run({...f,kind:'pipeline',mode:'normal'});
  assert.equal(resumed.results[0].value.receipt.status,'partial');
  assert.equal(resumed.results[0].value.receipt.acceptanceEffect,'none');
  assert.equal(await readFile(crashed.stage,'utf8'),crashed.staged);
  assert.equal(await readFile(crashed.target,'utf8'),crashed.canonical);
});

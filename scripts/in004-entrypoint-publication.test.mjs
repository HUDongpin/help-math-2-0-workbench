import assert from 'node:assert/strict';
import {fork} from 'node:child_process';
import {createHash} from 'node:crypto';
import {copyFile,mkdir,mkdtemp,readFile,readdir,stat,writeFile} from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import {fileURLToPath} from 'node:url';
const observations=[];
const modes=['normal','umask','existing-audio','stale-audio','audio-existing-alias','audio-existing-hardlink','audio-write','audio-swap','crash-audio-write','crash-audio-commit','audio-directory-denied','audio-match-directory-denied','generated-write-existing','generated-write-new','generated-normal','generated-readonly','generated-write-denied','generated-append-denied','generated-alias','generated-hardlink','generated-parent-alias','generated-swap','crash-generated-write','bad-source','bad-payload'];
const hash=b=>createHash('sha256').update(b).digest('hex');
const inspect=async p=>{try{const s=await stat(p),b=await readFile(p);return {sha256:hash(b),bytes:b.length,mode:s.mode&0o777,nlink:s.nlink,ino:s.ino};}catch(e){if(e.code==='ENOENT')return null;throw e;}};
const stages=async r=>{const rows=[];for(const d of [path.dirname(r.audio),path.dirname(r.generated)])for(const n of await readdir(d))if(n.endsWith('.tmp'))rows.push({path:path.join(d,n),...await inspect(path.join(d,n))});return rows;};
async function prepareDefaultBinding(){
 if(process.env.HELP_MATH_IN004_BINDING)return process.env.HELP_MATH_IN004_BINDING;
 const actualRoot=fileURLToPath(new URL('..',import.meta.url));
 const report='reports/g4-l3-embedded-audio-archive.json';const page=JSON.parse(await readFile(path.join(actualRoot,report),'utf8')).items.find(x=>x.animationId==='course-g04-l03-in-004');assert.ok(page);
 const generated='packages/demos/src/g4-l3-in004-feedback-audio.generated.ts',roles={};
 for(const [domain,role]of [['sprite-55','correct'],['sprite-155','wrong'],['sprite-159','complete']]){const x=page.embeddedAudio.soundStreams.find(x=>x.ownerDomainId===domain);assert.ok(x);roles[role]={archivePath:x.payload.archivePath,sha256:x.payload.sha256};}
 const names=[report,page.source.swf.path,...Object.values(roles).map(x=>x.archivePath)];const parent=process.env.HELP_MATH_IN004_FIXTURE_PARENT??os.tmpdir();await mkdir(parent,{recursive:true});const root=await mkdtemp(path.join(parent,'helpmath-in004-bindings-'));const inputs={};
 for(const n of [...names,generated]){const bytes=await readFile(path.join(actualRoot,n));inputs[n]={sha256:hash(bytes),bytes:bytes.length};if(names.includes(n)){const dest=path.join(root,n);await mkdir(path.dirname(dest),{recursive:true});await copyFile(path.join(actualRoot,n),dest);}}
 assert.equal(inputs[page.source.swf.path].sha256,page.source.swf.expectedSha256);for(const x of Object.values(roles))assert.equal(inputs[x.archivePath].sha256,x.sha256);
 const binding=path.join(root,'fixture-binding.json');await writeFile(binding,JSON.stringify({boundInputRoot:root,in004GateInputs:names,protectedIn004Inputs:inputs,in004Roles:roles,in004GeneratedPath:generated},null,2)+'\n');return binding;
}
const exactBinding=await prepareDefaultBinding();
async function invoke(t,options){
 const child=fork(new URL('./fixtures/in004-entrypoint-publication.mjs',import.meta.url),[JSON.stringify(options)],{execArgv:['--experimental-test-module-mocks'],stdio:['ignore','ignore','pipe','ipc']});let row,ready,stderr='';child.stderr.on('data',x=>stderr+=x);child.on('message',x=>{if(x.kind==='crash-ready'){ready=x;child.kill('SIGKILL');}else row=x;});const timeout=setTimeout(()=>child.kill('SIGTERM'),20000);t.after(()=>{clearTimeout(timeout);if(child.exitCode===null&&child.signalCode===null)child.kill('SIGTERM');});const outcome=await new Promise((resolve,reject)=>{child.once('error',reject);child.once('exit',(code,signal)=>resolve({code,signal}));});clearTimeout(timeout);
 if(options.mode.startsWith('crash-')){assert.ok(ready,stderr);assert.deepEqual(outcome,{code:null,signal:'SIGKILL'});return {...ready,killedOwnedPid:child.pid,outcome};}
 assert.deepEqual(outcome,{code:0,signal:null},stderr);assert.ok(row,stderr);return row;
}
for(const mode of modes)test(`IN004 full entrypoint: ${mode}`,{timeout:35000,skip:mode.endsWith('-denied')&&process.platform!=='darwin'?'Native macOS ACL fixture required':false},async t=>{
 const binding=exactBinding;
 const parent=process.env.HELP_MATH_IN004_FIXTURE_PARENT??os.tmpdir();await mkdir(parent,{recursive:true});const root=await mkdtemp(path.join(parent,'helpmath-in004-publication-'));
 const module=process.env.HELP_MATH_IN004_PRODUCER_MODULE??fileURLToPath(new URL('./materialize-g4-l3-in004-feedback-audio.mjs',import.meta.url));let row=await invoke(t,{root,mode,module,binding});
 if(mode.startsWith('crash-')){row.afterAudio=await inspect(row.audio);row.afterGenerated=await inspect(row.generated);row.firstStages=await stages(row);row.recovery=await invoke(t,{root,mode:'retry',module,binding,retry:true});row.finalStages=await stages(row);row.finalGenerated=await inspect(row.generated);}
 observations.push(row);
 if(!mode.startsWith('crash-'))assert.deepEqual(row.finalInputs,row.beforeInputs,'Real cloned source gate inputs must stay exact during producer execution');
 if(mode==='audio-write'){assert.equal(row.error?.code,'EIO');assert.equal(row.finalAudio,null);assert.equal(row.finalGenerated,null);assert.deepEqual(row.stages,[]);}
 else if(mode==='audio-swap'){assert.ok(row.error);assert.equal(row.acquiredSlotAfter.sha256,row.foreignSha256);assert.equal(row.finalGenerated,null);if(row.acquiredSlot.endsWith('.tmp'))assert.equal(row.finalAudio,null);}
 else if(mode==='crash-audio-write'){assert.equal(row.afterAudio,null);assert.equal(row.recovery.error,undefined);assert.equal(row.recovery.finalAudio.sha256,row.expectedAudioSha256);assert.deepEqual(row.finalStages,row.firstStages);}
 else if(mode==='crash-generated-write'){assert.equal(row.afterGenerated.sha256,row.oldGeneratedSha256);assert.equal(row.recovery.error,undefined);assert.equal(row.finalGenerated.sha256,row.expectedGeneratedSha256);assert.deepEqual(row.finalStages,row.firstStages);}
 else if(mode==='crash-audio-commit'){assert.equal(row.afterAudio.sha256,row.expectedAudioSha256);assert.equal(row.recovery.error,undefined);assert.deepEqual(row.finalStages,row.firstStages);if(row.phase==='audio-linked'){assert.equal(row.afterAudio.nlink,2);assert.equal(row.firstStages[0].ino,row.afterAudio.ino);}}
 else if(['generated-write-existing','generated-write-new'].includes(mode)){assert.equal(row.error?.code,'EIO');if(mode.endsWith('-new'))assert.equal(row.finalGenerated,null);else assert.deepEqual(row.finalGenerated,row.priorGenerated);assert.deepEqual(row.stages,[]);}
 else if(['generated-readonly','generated-write-denied','generated-append-denied','generated-alias','generated-hardlink','generated-parent-alias'].includes(mode)){assert.ok(row.error);assert.deepEqual(row.finalGenerated,row.priorGenerated);assert.deepEqual(row.stages,[]);if(mode==='generated-readonly'||mode==='generated-write-denied')assert.equal(row.nativeWriteError?.code,'EACCES');if(mode==='generated-append-denied'){assert.equal(row.nativeWriteAllowed,true);assert.equal(row.nativeAppendBefore?.code,'EACCES');assert.equal(row.nativeAppendAfter?.code,'EACCES');assert.equal(row.error.code,'DERIVED_TARGET_ACL_UNSUPPORTED');}}
 else if(mode==='generated-swap'){assert.ok(row.error);assert.equal(row.finalGenerated.sha256,row.foreignSha256);assert.deepEqual(row.stages,[]);}
 else if(['bad-source','bad-payload','stale-audio','audio-directory-denied'].includes(mode)){assert.ok(row.error);assert.equal(row.finalGenerated,null);if(mode==='stale-audio')assert.deepEqual(row.finalAudio,row.priorAudio);else assert.equal(row.finalAudio,null);assert.deepEqual(row.stages,[]);if(mode==='bad-source')assert.match(row.error.message,/preserved source hash mismatch/);if(mode==='bad-payload')assert.match(row.error.message,/archive hash mismatch/);if(mode==='audio-directory-denied')assert.equal(row.nativeCreateError?.code,'EACCES');}
 else{assert.equal(row.error,undefined);assert.equal(row.finalGenerated.sha256,row.expectedGeneratedSha256);const b=JSON.parse(await readFile(binding,'utf8'));for(const [role,x]of Object.entries(b.in004Roles))assert.equal(row.outputs[role].sha256,x.sha256);assert.deepEqual(row.stages,[]);if(mode==='umask')assert.equal(row.finalGenerated.mode,0o600);if(mode==='generated-normal')assert.equal(row.finalGenerated.mode,0o600);if(mode.startsWith('audio-existing-')||mode==='existing-audio')assert.deepEqual(row.finalAudio,row.priorAudio);if(mode==='audio-match-directory-denied')assert.equal(row.nativeCreateError?.code,'EACCES');}
});
test.after(async()=>{if(process.env.HELP_MATH_IN004_OBSERVATIONS)await writeFile(process.env.HELP_MATH_IN004_OBSERVATIONS,JSON.stringify(observations,null,2)+'\n');});

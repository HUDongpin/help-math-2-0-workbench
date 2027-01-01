import * as fs from 'node:fs/promises';
import {constants} from 'node:fs';
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {mock} from 'node:test';

const options=JSON.parse(process.argv[2]);
if(!/^helpmath-in004-publication-/.test(path.basename(options.root)))throw new Error('Owned IN004 fixture required');
const root=await fs.realpath(options.root),hash=b=>createHash('sha256').update(b).digest('hex');
const manifest=JSON.parse(await fs.readFile(options.binding,'utf8'));
for(const n of manifest.in004GateInputs){
 const dest=path.join(root,n);await fs.mkdir(path.dirname(dest),{recursive:true});
 if(!options.retry)await fs.copyFile(path.join(manifest.boundInputRoot,n),dest);
 if(hash(await fs.readFile(dest))!==manifest.protectedIn004Inputs[n].sha256&&!options.retry)throw new Error('Real source clone binding changed');
}
const audio=path.join(root,'public/flash-assets/courses/course-g04-l03-in-004/audio/feedback-correct.mp3');
const generated=path.join(root,manifest.in004GeneratedPath);
await fs.mkdir(path.dirname(audio),{recursive:true});await fs.mkdir(path.dirname(generated),{recursive:true});
const expectedAudio=await fs.readFile(path.join(root,manifest.in004Roles.correct.archivePath));
const oldGenerated=Buffer.from('synthetic existing generated file; preserve failed publication\n');
const foreign=Buffer.from('foreign concurrent publication bytes\n');
const inspect=async p=>{try{const s=await fs.stat(p),ls=await fs.lstat(p),b=await fs.readFile(p);return {sha256:hash(b),bytes:b.length,mode:s.mode&0o777,nlink:s.nlink,ino:s.ino,symlink:ls.isSymbolicLink()};}catch(e){if(e.code==='ENOENT')return null;throw e;}};
const stages=async()=>{const all=[];for(const dir of [path.dirname(audio),path.dirname(generated)])for(const n of await fs.readdir(dir))if(n.endsWith('.tmp'))all.push({path:path.join(dir,n),...await inspect(path.join(dir,n))});return all;};
const setAcl=(file,rule)=>{const p=spawnSync('/bin/chmod',['+a',rule,file],{encoding:'utf8'});if(p.status!==0)throw new Error('Native ACL setup failed: '+p.stderr);};
let nativeWriteError,nativeAppendBefore,nativeAppendAfter,nativeCreateError,nativeWriteAllowed;
const probe=async(file,flags)=>{try{const h=await fs.open(file,flags);await h.close();return null;}catch(e){return {code:e.code,message:e.message};}};
if(!options.retry){
 if(['existing-audio','audio-match-directory-denied','audio-existing-alias','audio-existing-hardlink'].includes(options.mode)){
  for(const [role,x]of Object.entries(manifest.in004Roles)){const p=path.join(path.dirname(audio),'feedback-'+role+'.mp3');await fs.writeFile(p,await fs.readFile(path.join(root,x.archivePath)),{mode:0o400});}
  if(options.mode==='audio-existing-alias'){await fs.rename(audio,audio+'.physical');await fs.symlink(audio+'.physical',audio);}
  if(options.mode==='audio-existing-hardlink')await fs.link(audio,audio+'.shared');
 }
 if(options.mode==='stale-audio')await fs.writeFile(audio,foreign,{mode:0o400});
 if(options.mode.startsWith('generated-')||options.mode==='crash-generated-write')await fs.writeFile(generated,oldGenerated,{mode:0o600});
 if(options.mode==='generated-write-new')await fs.unlink(generated);
 if(options.mode==='generated-readonly')await fs.chmod(generated,0o400);
 if(options.mode==='generated-alias'){await fs.rename(generated,generated+'.physical');await fs.symlink(generated+'.physical',generated);}
 if(options.mode==='generated-hardlink')await fs.link(generated,generated+'.shared');
 if(options.mode==='generated-parent-alias'){await fs.rename(path.dirname(generated),path.dirname(generated)+'.physical');await fs.symlink(path.dirname(generated)+'.physical',path.dirname(generated));}
 if(options.mode==='bad-source'){const p=path.join(root,manifest.in004GateInputs[1]);await fs.chmod(p,0o600);await fs.appendFile(p,Buffer.from('negative source fixture'));}
 if(options.mode==='bad-payload'){const p=path.join(root,manifest.in004Roles.correct.archivePath);await fs.chmod(p,0o600);await fs.appendFile(p,Buffer.from('negative payload fixture'));}
 if(options.mode==='umask')process.umask(0o077);
 if(['audio-directory-denied','audio-match-directory-denied'].includes(options.mode)){
  setAcl(path.dirname(audio),'everyone deny add_file');nativeCreateError=await probe(path.join(path.dirname(audio),'native-probe.bytes'),'wx');if(nativeCreateError?.code!=='EACCES')throw new Error('Native create denial required');
 }
 if(options.mode==='generated-write-denied'){setAcl(generated,'everyone deny write,append');nativeWriteError=await probe(generated,constants.O_WRONLY);if(nativeWriteError?.code!=='EACCES')throw new Error('Native write denial required');}
 if(options.mode==='generated-readonly'){nativeWriteError=await probe(generated,constants.O_WRONLY);if(nativeWriteError?.code!=='EACCES')throw new Error('Native readonly denial required');}
 if(options.mode==='generated-append-denied'){setAcl(generated,'everyone deny append');nativeWriteAllowed=(await probe(generated,constants.O_WRONLY))===null;nativeAppendBefore=await probe(generated,constants.O_WRONLY|constants.O_APPEND);if(!nativeWriteAllowed||nativeAppendBefore?.code!=='EACCES')throw new Error('Native append-only denial required');}
}
const producerSource=await fs.readFile(options.module,'utf8');
const identity={producerPath:options.module,producerSourceSha256:hash(Buffer.from(producerSource)),mode:options.mode,root,audio,generated,expectedAudioSha256:hash(expectedAudio),expectedGeneratedSha256:manifest.protectedIn004Inputs[manifest.in004GeneratedPath].sha256,oldGeneratedSha256:hash(oldGenerated),foreignSha256:hash(foreign)};
const priorAudio=await inspect(audio),priorGenerated=await inspect(generated),beforeInputs={};
for(const n of manifest.in004GateInputs)beforeInputs[n]=hash(await fs.readFile(path.join(root,n)));
let armed=true,acquiredSlot;
const encode=e=>({code:e.code,message:e.message});const fail=()=>Object.assign(new Error('Synthetic IN004 publication failure'),{code:'EIO'});
process.on('message',()=>{});
const crashReady=async(phase,slot)=>{process.send({...identity,kind:'crash-ready',phase,slot,priorAudio,priorGenerated,beforeInputs});await new Promise(()=>{});};
const swap=async file=>{await fs.rename(file,file+'.retained-original');await fs.writeFile(file,foreign,{flag:'wx',mode:0o600});};
const matches=(file,target)=>String(file)===target||(path.dirname(String(file))===path.dirname(target)&&path.basename(String(file)).includes(path.basename(target))&&String(file).endsWith('.tmp'));
async function writeAction(file,bytes,write){
 const isAudio=matches(file,audio),isGenerated=matches(file,generated);
 if(armed&&((isAudio&&['audio-write','crash-audio-write'].includes(options.mode))||(isGenerated&&['generated-write-existing','generated-write-new','crash-generated-write'].includes(options.mode)))){
  acquiredSlot=String(file);armed=false;await write(Buffer.from(bytes).subarray(0,7));if(options.mode.startsWith('crash-'))return crashReady('partial-write',String(file));throw fail();
 }
 if(armed&&isGenerated&&options.mode==='generated-swap'&&String(file)===generated){armed=false;await swap(generated);}
 const result=await write(bytes);
 if(armed&&isAudio&&options.mode==='audio-swap'){armed=false;acquiredSlot=String(file);await swap(String(file));}
 if(armed&&isGenerated&&options.mode==='generated-swap'){armed=false;acquiredSlot=String(file);await swap(generated);}
 if(armed&&isAudio&&options.mode==='crash-audio-commit'&&String(file)===audio)return crashReady('canonical-written',String(file));
 return result;
}
const writeFile=(file,bytes,...args)=>writeAction(file,bytes,b=>fs.writeFile(file,b,...args));
const open=async(file,flags,...args)=>{
 const h=await fs.open(file,flags,...args);const writable=typeof flags==='string'?/[wa+]/u.test(flags):(flags&constants.O_WRONLY)!==0;
 if(writable&&String(file).endsWith('.tmp'))acquiredSlot=String(file);
 return new Proxy(h,{get(handle,key){if(key==='writeFile')return bytes=>writeAction(file,bytes,b=>handle.writeFile(b));const v=Reflect.get(handle,key,handle);return typeof v==='function'?v.bind(handle):v;}});
};
const link=async(from,to)=>{const v=await fs.link(from,to);if(armed&&String(to)===audio&&options.mode==='crash-audio-commit')return crashReady('audio-linked',String(from));return v;};
mock.module('node:fs/promises',{namedExports:{...Object.fromEntries(Object.entries(fs).filter(([k])=>k!=='default')),writeFile,open,link}});
const loaded=producerSource.replace(/^(import[^\n]*?from )(["'])(\.\.?\/[^"']+)\2/gmu,(_m,prefix,q,n)=>`${prefix}${q}${new URL(n,pathToFileURL(options.module)).href}${q}`);
const isolated=path.join(root,'scripts/materialize-g4-l3-in004-feedback-audio.mjs');await fs.mkdir(path.dirname(isolated),{recursive:true});await fs.writeFile(isolated,loaded,{mode:0o600});
let error;try{await import(pathToFileURL(isolated).href);}catch(e){error=encode(e);}
if(options.mode==='generated-append-denied')nativeAppendAfter=await probe(generated,constants.O_WRONLY|constants.O_APPEND);
const finalInputs={};for(const n of manifest.in004GateInputs)finalInputs[n]=hash(await fs.readFile(path.join(root,n)));
const outputs={};for(const role of Object.keys(manifest.in004Roles))outputs[role]=await inspect(path.join(path.dirname(audio),'feedback-'+role+'.mp3'));
process.send({...identity,kind:'result',error,priorAudio,priorGenerated,finalAudio:await inspect(audio),finalGenerated:await inspect(generated),outputs,stages:await stages(),acquiredSlot,acquiredSlotAfter:acquiredSlot?await inspect(acquiredSlot):null,retainedOriginal:acquiredSlot?await inspect(acquiredSlot+'.retained-original'):null,beforeInputs,finalInputs,nativeWriteError,nativeCreateError,nativeWriteAllowed,nativeAppendBefore,nativeAppendAfter,instrumentation:'Full actual IN004 entrypoint on exact physical source clones. Only relative import URLs normalized for isolated execution; source/SWF/payload hash gates unchanged. No historical/audio/acceptance renewal.'});process.disconnect();

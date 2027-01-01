import * as fs from 'node:fs/promises';
import {constants} from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import {mock} from 'node:test';
import {spawnSync} from 'node:child_process';
const options=JSON.parse(process.argv[2]);
if(!/^helpmath-main-derived-/.test(path.basename(options.root)))throw new Error('Owned synthetic root required');
const root=await fs.realpath(options.root),target=path.join(root,'outputs','derived.bytes');
const expected=Buffer.from('next complete synthetic derived document; no learning content\n');
const previous=Buffer.from('previous complete synthetic derived document\n');
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
await fs.mkdir(path.dirname(target),{recursive:true});
if(!options.resume&&!['write-new','umask','kill-new'].includes(options.mode))await fs.writeFile(target,options.mode==='check'?expected:previous,{mode:options.mode==='readonly'?0o444:0o600});
let shared;
if(options.mode==='final-alias'){shared=target+'.foreign';await fs.rename(target,shared);await fs.symlink(path.basename(shared),target);}
if(options.mode==='parent-alias'){const foreign=path.join(root,'foreign');await fs.rename(path.dirname(target),foreign);await fs.symlink('foreign',path.dirname(target));shared=path.join(foreign,path.basename(target));}
if(options.mode==='hardlink'){shared=target+'.shared';await fs.link(target,shared);}
if(options.mode==='umask')process.umask(0o077);
const info=async p=>fs.stat(p).then(async s=>({bytes:(await fs.readFile(p)).toString(),mode:s.mode&0o777,nlink:s.nlink})).catch(e=>{if(e.code==='ENOENT')return null;throw e;});
let nativeWriteAccessError,nativeWriteOpenError;
const denyNativeWrite = async () => {
 const command=spawnSync('/bin/chmod',['+a','everyone deny write,append',target],{encoding:'utf8'});
 if(command.status!==0)throw new Error('Native ACL fixture unavailable: '+command.stderr);
 try{await fs.access(target,constants.W_OK);}catch(e){nativeWriteAccessError={code:e.code,message:e.message};}
 try{const handle=await fs.open(target,constants.O_WRONLY);await handle.close();}catch(e){nativeWriteOpenError={code:e.code,message:e.message};}
 if(nativeWriteAccessError?.code!=='EACCES'||nativeWriteOpenError?.code!=='EACCES')throw new Error('Native Node access/open denial required');
};
if(options.mode==='acl-write-denied')await denyNativeWrite();
let nativeWriteOpenAllowed,nativeAppendOpenErrorBefore,nativeAppendOpenErrorAfter;
const appendProbe = async () => {try{const h=await fs.open(target,constants.O_WRONLY|constants.O_APPEND);await h.close();}catch(e){return {code:e.code,message:e.message};}};
if(options.mode==='acl-append-denied'){
 const command=spawnSync('/bin/chmod',['+a','everyone deny append',target],{encoding:'utf8'});
 if(command.status!==0)throw new Error('Native append ACL fixture unavailable: '+command.stderr);
 const handle=await fs.open(target,constants.O_WRONLY);await handle.close();nativeWriteOpenAllowed=true;
 nativeAppendOpenErrorBefore=await appendProbe();
 if(nativeAppendOpenErrorBefore?.code!=='EACCES')throw new Error('Native append denial required');
}
const prior=await info(target);let armed=true,outputWriteOpens=0,stageWriteOpens=0,globalWriteCalls=0;
const failure=()=>Object.assign(new Error('Synthetic interrupted derived write'),{code:'EIO'});
const killDuringWrite=async()=>{await new Promise((resolve,reject)=>process.send({phase:'kill-during-write',mode:options.mode,producerSourceSha256:hash(Buffer.from(original)),expected:expected.toString(),prior,outputWriteOpens,stageWriteOpens,globalWriteCalls},error=>error?reject(error):resolve()));process.kill(process.pid,'SIGKILL');await new Promise(()=>{});};
const owns=p=>String(p).startsWith(root+path.sep)&&String(p).includes(path.basename(target));
const collide=async()=>{armed=false;await fs.rename(target,target+'.retained-prior');await fs.writeFile(target,'foreign concurrent derived document\n',{flag:'wx',mode:0o600});};
const writeFile=async(file,bytes,...args)=>{
 if(armed&&String(file)===target){
  globalWriteCalls++;
  if(options.mode==='target-collision')await collide();
  else if(options.mode==='acl-write-denied-after-stage'){armed=false;await denyNativeWrite();}
  else if(options.mode.startsWith('kill-')){armed=false;await fs.writeFile(file,Buffer.from(bytes).subarray(0,7),...args);await killDuringWrite();}
  else if(options.mode.startsWith('write-')){armed=false;await fs.writeFile(file,Buffer.from(bytes).subarray(0,7),...args);throw failure();}
 }
 return fs.writeFile(file,bytes,...args);
};
const open=async(file,flags,...args)=>{
 const writable=typeof flags==='string'?/[wa+]/.test(flags):(flags&constants.O_WRONLY)!==0;
 if(owns(file)&&writable){outputWriteOpens++;if(String(file).endsWith('.tmp'))stageWriteOpens++;}
 const handle=await fs.open(file,flags,...args);
 return new Proxy(handle,{get(h,key){
  if(key==='writeFile')return async bytes=>{
   if(armed&&owns(file)){
    if(options.mode==='target-collision')await collide();
    else if(options.mode==='acl-write-denied-after-stage'){armed=false;await denyNativeWrite();}
    else if(options.mode.startsWith('kill-')){armed=false;await h.writeFile(Buffer.from(bytes).subarray(0,7));await killDuringWrite();}
    else if(options.mode.startsWith('write-')){armed=false;await h.writeFile(Buffer.from(bytes).subarray(0,7));throw failure();}
   }
   return h.writeFile(bytes);
  };
  const value=Reflect.get(h,key,h);return typeof value==='function'?value.bind(h):value;
 }});
};
mock.module('node:fs/promises',{namedExports:{...Object.fromEntries(Object.entries(fs).filter(([k])=>k!=='default')),open,writeFile}});
const moduleURL=pathToFileURL(options.module),original=await fs.readFile(moduleURL,'utf8');
let source=original.replace(/from (["'])(\.\.?\/[^"']+)\1/g,(_m,q,n)=>`from ${q}${new URL(n,moduleURL).href}${q}`);
const exportName=options.exportName??'emitG4L3MainTimelineDerivedAudioOutput';
if(!['emitG4L3MainTimelineDerivedAudioOutput','emitG4L3VisibleCompanionDerivedAudioOutput','emitG5L4DerivedAudioOutput','emitTi003DerivedAudioOutput','emitIr001DerivedAudioOutput'].includes(exportName))throw new Error('Known derived boundary required');
if(!original.includes(exportName))source+=`\nexport {emitDerived as ${exportName}};\n`;
const isolated=path.join(root,'selected-derived-boundary.mjs');await fs.writeFile(isolated,source,{mode:0o600});
const imported=await import(pathToFileURL(isolated).href);let error;
try{await imported[exportName](root,'outputs/derived.bytes',expected,['check','stale-check'].includes(options.mode));}catch(e){error={code:e.code,message:e.message};}
const stages=(await fs.readdir(path.dirname(target))).filter(n=>n.endsWith('.tmp'));
if(options.mode==='acl-append-denied')nativeAppendOpenErrorAfter=await appendProbe();
process.send({mode:options.mode,producerSourceSha256:hash(Buffer.from(original)),nativeWriteOpenAllowed,nativeAppendOpenErrorBefore,nativeAppendOpenErrorAfter,nativeWriteAccessError,nativeWriteOpenError,instrumentation:'Relative import URLs plus baseline selected-private export only; no derive/fullproducer invocation',expected:expected.toString(),prior,error,after:await info(target),sharedAfter:shared?await info(shared):null,stages,outputWriteOpens,stageWriteOpens,globalWriteCalls});process.disconnect();

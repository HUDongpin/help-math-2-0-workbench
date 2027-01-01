import * as fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {mock} from 'node:test';
const options=JSON.parse(process.argv[2]);
if(!/^helpmath-other-audio-/.test(path.basename(options.root)))throw new Error('Synthetic root required');
const root=await fs.realpath(options.root),hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const expected={},sourceHashes={};let callOptions,firstAudio,manifest;
const writeSource=async(relative,bytes)=>{await fs.mkdir(path.dirname(path.join(root,relative)),{recursive:true});await fs.writeFile(path.join(root,relative),bytes,{mode:0o600});sourceHashes[relative]=hash(bytes);};
if(options.family==='formula'){
  for(let number=1;number<=4;number++){
    const animationId=`formula-elementary-conversion-01-0${number}`,assetName=`conversion-1-${number}`,associations=[];
    for(const language of ['en','es']){
      const sourceFile=`source-assets/${assetName}-${language}.mp3`,bytes=Buffer.from(`synthetic formula ${number} ${language}\n`),output=`public/flash-assets/audio/formulas/${assetName}/${language}.mp3`;
      await writeSource(sourceFile,bytes);expected[output]={sha256:hash(bytes),mode:0o600};
      associations.push({sourceFile,observedSha256:hash(bytes),hashMatchesCatalog:true,associationStatus:'exact-basename-association',languageAssessment:{language},probe:{durationMs:1000},startFrame:null,startSemantics:'host-user-activated'});
    }
    const audit=path.join(root,'migrations',animationId,'audit');await fs.mkdir(audit,{recursive:true});await fs.writeFile(path.join(audit,'audio-runtime-evidence.json'),JSON.stringify({animationId,externalAudio:{exactAssociations:associations}}));
  }
  firstAudio=path.join(root,Object.keys(expected)[0]);manifest=path.join(root,'public/flash-assets/audio/formulas/manifest.json');callOptions={root};
  await fs.mkdir(path.dirname(firstAudio),{recursive:true});await fs.writeFile(firstAudio,'previous complete audio\n',{mode:0o600});
  await fs.writeFile(manifest,'{"previous":"complete"}\n',{mode:0o600});
  if(options.mode==='normal-alias')for(const file of [firstAudio,manifest]){await fs.rename(file,file+'.physical');await fs.symlink(file+'.physical',file);}
}else if(options.family==='rw003'){
  const prefix='public/flash-assets/courses/course-g04-l03-rw-003/audio/',generatorRelative='scripts/generator.mjs';
  await fs.mkdir(path.join(root,'scripts'),{recursive:true});await fs.writeFile(path.join(root,generatorRelative),'synthetic generator evidence\n');
  const entries=[];
  for(const [index,id]of ['embedded-stream-0001','spanish-host-narration'].entries()){
    const embedded=index===0,source=embedded?'artifacts/g4-l3-embedded-audio/fixture.mp3':'source-assets/flash/HELP MATH_ORIGINAL FILES/HELP_COURSES/ELMGR4/L3/SA/L3RW03.mp3',bytes=Buffer.from(`synthetic rw003 ${id}\n`),output=prefix+id+'.mp3';
    await writeSource(source,bytes);expected[output]={sha256:hash(bytes),mode:0o444};
    entries.push({id,role:embedded?'source-timeline-stream':'catalog-associated-host-audio',source,output,publicUrl:'/'+output.replace(/^public\//,''),bytes:bytes.length,sha256:hash(bytes),codec:'mp3',sampleRateHz:22050,channels:1,durationMs:1000,languageCandidate:embedded?'en':'es',languageEstablished:false,frameMapping:{frameDomain:'sprite-49',headFrame:embedded?1:null,firstBlockFrame:embedded?8:null,lastBlockFrame:embedded?20:null,sourceBlockCount:embedded?13:null,activation:embedded?'source-timeline':'host-user-activated-candidate'}});
  }
  firstAudio=path.join(root,entries[0].output);manifest=path.join(root,prefix+'manifest.json');callOptions={root,entries,generatorRelative};
}else throw new Error('Family rejected');
const priorAudio=await fs.readFile(firstAudio,'utf8').catch(e=>{if(e.code==='ENOENT')return null;throw e;});
const priorManifest=await fs.readFile(manifest,'utf8').catch(e=>{if(e.code==='ENOENT')return null;throw e;});
let armed=true;const syncCalls=[];let foreignStage;
const faultAt=file=>armed&&String(file).includes('/public/flash-assets/')&&((options.mode==='audio'&&String(file).includes(path.basename(firstAudio)))||(options.mode==='manifest'&&String(file).includes('manifest.json')));
const failure=()=>Object.assign(new Error('Synthetic interrupted physical partial write'),{code:'EIO'});
const copyFile=async(from,to,...args)=>{if(faultAt(to)){armed=false;await fs.writeFile(to,(await fs.readFile(from)).subarray(0,7));throw failure();}return fs.copyFile(from,to,...args);};
const writeFile=async(file,bytes,...args)=>{if(faultAt(file)){armed=false;await fs.writeFile(file,Buffer.from(bytes).subarray(0,7),...args);throw failure();}return fs.writeFile(file,bytes,...args);};
const open=async(file,...args)=>{
  const handle=await fs.open(file,...args);
  return new Proxy(handle,{get(target,key){
    if(key==='writeFile')return async bytes=>{
      if(faultAt(file)){armed=false;await target.writeFile(Buffer.from(bytes).subarray(0,7));throw failure();}
      const value=await target.writeFile(bytes);
      if(armed&&options.mode==='stage-replacement'&&String(file).includes(path.basename(firstAudio))&&String(file).endsWith('.pending')){
        armed=false;const owned=await target.stat();await fs.rename(file,file+'.retained-owned');await fs.writeFile(file,bytes,{flag:'wx',mode:0o444});const foreign=await fs.stat(file);foreignStage={file:String(file),ownedIno:owned.ino,foreignIno:foreign.ino,sha256:hash(bytes)};
      }
      return value;
    };
    if(key==='sync')return async()=>{syncCalls.push(String(file));return target.sync();};
    const value=Reflect.get(target,key,target);return typeof value==='function'?value.bind(target):value;
  }});
};
const link=async(from,to)=>{
  if(armed&&options.mode==='final-collision'&&to===firstAudio){armed=false;await fs.writeFile(to,'foreign concurrent output\n',{flag:'wx',mode:0o444});}
  return fs.link(from,to);
};
mock.module('node:fs/promises',{namedExports:{...Object.fromEntries(Object.entries(fs).filter(([n])=>n!=='default')),copyFile,writeFile,open,link}});
const modulePath=options.module??new URL(options.family==='formula'?'../sync-formula-audio-assets.mjs':'../sync-g4-l3-rw003-audio-assets.mjs',import.meta.url).href;
const imported=await import(modulePath),run=options.family==='formula'?imported.syncFormulaAudioAssets:imported.syncRw003AudioAssets;
let error,recoveryError;
try{await run(callOptions);}catch(e){error={code:e.code,message:e.message};}
const afterAudio=await fs.readFile(firstAudio,'utf8').catch(e=>{if(e.code==='ENOENT')return null;throw e;});
const afterManifest=await fs.readFile(manifest,'utf8').catch(e=>{if(e.code==='ENOENT')return null;throw e;});
armed=false;
try{await run(callOptions);await run({...callOptions,check:true});}catch(e){recoveryError={code:e.code,message:e.message};}
const actualSourceHashes={},outputs={};
for(const relative of Object.keys(sourceHashes))actualSourceHashes[relative]=hash(await fs.readFile(path.join(root,relative)));
for(const relative of Object.keys(expected)){const file=path.join(root,relative);outputs[relative]=await fs.stat(file).then(async info=>({sha256:hash(await fs.readFile(file)),mode:info.mode&0o777,nlink:info.nlink})).catch(e=>{if(e.code==='ENOENT')return null;throw e;});}
const foreignStageAfter=foreignStage?{ino:(await fs.stat(foreignStage.file)).ino,sha256:hash(await fs.readFile(foreignStage.file))}:undefined;
const result={family:options.family,mode:options.mode,error,priorAudio,priorManifest,afterAudio,afterManifest,recoveryError,sourceHashes,actualSourceHashes,expected,outputs,manifestMode:await fs.stat(manifest).then(info=>info.mode&0o777).catch(e=>{if(e.code==='ENOENT')return null;throw e;}),audioAlias:await fs.lstat(firstAudio).then(info=>info.isSymbolicLink()).catch(e=>{if(e.code==='ENOENT')return false;throw e;}),manifestAlias:await fs.lstat(manifest).then(info=>info.isSymbolicLink()).catch(e=>{if(e.code==='ENOENT')return false;throw e;}),syncCalls,foreignStage,foreignStageAfter};
process.send(result);process.disconnect();

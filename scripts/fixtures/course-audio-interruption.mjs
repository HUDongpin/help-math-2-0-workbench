import * as fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {mock} from 'node:test';
const options = JSON.parse(process.argv[2]);
if (!/^helpmath-audio-interruption-/.test(path.basename(options.root))) throw new Error('Synthetic root required');
const root = options.root, hash = bytes => createHash('sha256').update(bytes).digest('hex');
const ids = ['course-g03-l01-ts-008','course-g03-l01-vb-004','course-g04-l03-ts-006','course-g04-l03-in-009','course-g04-l09-gs-002','course-g05-l13-rw-002'];
const sourceHashes = {};
for (const [i,id] of ids.entries()) {
  const sourceFile = `source-assets/${id}.mp3`, bytes = Buffer.from(`synthetic audio fixture ${i}\n`);
  await fs.mkdir(path.join(root,'source-assets'),{recursive:true});
  await fs.writeFile(path.join(root,sourceFile),bytes); sourceHashes[sourceFile] = hash(bytes);
  const audit = path.join(root,'migrations',id,'audit'); await fs.mkdir(audit,{recursive:true});
  await fs.writeFile(path.join(audit,'audio-runtime-evidence.json'),JSON.stringify({animationId:id,acceptance:{structurallyAudited:true},externalAudio:{exactAssociations:[{sourceFile,observedSha256:hash(bytes),hashMatchesCatalog:true,associationStatus:'exact-basename-association',languageAssessment:{language:'es'},startFrame:null,startSemantics:'host-user-activated',probe:{durationMs:1234}}]}}));
}
const manifest = path.join(root,'public/flash-assets/audio/courses/manifest.json');
const firstAudio = path.join(root,`public/flash-assets/audio/courses/${ids[0]}/es.mp3`);
await fs.mkdir(path.dirname(manifest),{recursive:true});
const priorManifest = '{"prior":"complete"}\n';
await fs.writeFile(manifest,priorManifest,{mode:0o600});
let armed = true;
const interrupted = () => Object.assign(new Error('Synthetic partial write interruption'),{code:'EIO'});
const faultAt = file => armed && ((options.mode === 'audio' && String(file).includes('es.mp3')) || (options.mode === 'manifest' && String(file).includes('manifest.json')));
const copyFile = async (from,to,flags) => {
  if (faultAt(to)) { armed = false; await fs.writeFile(to,(await fs.readFile(from)).subarray(0,7),{flag:'wx'}); throw interrupted(); }
  return fs.copyFile(from,to,flags);
};
const writeFile = async (file,bytes,...args) => {
  if (faultAt(file)) { armed = false; await fs.writeFile(file,Buffer.from(bytes).subarray(0,7),...args); throw interrupted(); }
  return fs.writeFile(file,bytes,...args);
};
const open = async (file,...args) => {
  const handle = await fs.open(file,...args);
  return new Proxy(handle,{get(target,key){
    if (key === 'writeFile') return async bytes => {
      if (faultAt(file)) { armed = false; await target.writeFile(Buffer.from(bytes).subarray(0,7)); throw interrupted(); }
      return target.writeFile(bytes);
    };
    const value = Reflect.get(target,key,target); return typeof value === 'function' ? value.bind(target) : value;
  }});
};
mock.module('node:fs/promises',{namedExports:{...Object.fromEntries(Object.entries(fs).filter(([n])=>n!=='default')),copyFile,writeFile,open}});
const {syncCourseAudioAssets} = await import(options.module ?? new URL('../sync-course-audio-assets.mjs',import.meta.url).href);
let failure, recoveryFailure;
try { await syncCourseAudioAssets({root}); } catch(error) { failure = {code:error.code,message:error.message}; }
const firstAfter = await fs.readFile(firstAudio,'utf8').catch(error => {if(error.code==='ENOENT')return null;throw error;});
const manifestAfter = await fs.readFile(manifest,'utf8');
armed = false;
try { await syncCourseAudioAssets({root}); await syncCourseAudioAssets({root,check:true}); } catch(error) {recoveryFailure = {code:error.code,message:error.message};}
const actualSourceHashes = {};
for (const source of Object.keys(sourceHashes)) actualSourceHashes[source] = hash(await fs.readFile(path.join(root,source)));
const result = {mode:options.mode,failure,priorManifest,firstAfter,manifestAfter,recoveryFailure,finalManifest:await fs.readFile(manifest,'utf8'),finalManifestMode:(await fs.stat(manifest)).mode&0o777,sourceHashes,actualSourceHashes};
process.send(result); process.disconnect();

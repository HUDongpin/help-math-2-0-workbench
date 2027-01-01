import * as fs from 'node:fs/promises';
import {mock} from 'node:test';
import path from 'node:path';
const o=JSON.parse(process.argv[2]);
if (!/^helpmath-manifest-races-/.test(path.basename(o.root))) throw new Error('Fixture root rejected');
const source=path.join(o.root,'source'),evidence=path.join(source,'fixture.swf');
const outputs={csv:path.join(o.root,'output.csv'),json:path.join(o.root,'output.json'),sha256:path.join(o.root,'output.sha256')};
const before=await fs.readFile(evidence,'utf8');let jsonResolutions=0;
const realpath=async(file,...args)=>{
 if(file===outputs.json&&++jsonResolutions===2&&['late-source','late-collision'].includes(o.mode)){
  await fs.rename(file,path.join(o.root,'retained-prior-json'));
  await fs.symlink(o.mode==='late-source'?evidence:outputs.csv,file);
 }
 return fs.realpath(file,...args);
};
async function observation(status,error){
 const contents={};for(const [format,file]of Object.entries(outputs))contents[format]=await fs.readFile(file,'utf8');
 const stages=[];for(const n of await fs.readdir(o.root))if(n.endsWith('.tmp')){const bytes=await fs.readFile(path.join(o.root,n),'utf8').catch(e=>{if(e.code==='ENOENT')return null;throw e;});if(bytes!==null)stages.push({name:n,bytes});}
 return {status,error:error?{code:error.code,message:error.message}:undefined,sourceBefore:before,sourceAfter:await fs.readFile(evidence,'utf8'),contents,stages,retainedPriorJson:await fs.readFile(path.join(o.root,'retained-prior-json'),'utf8').catch(e=>{if(e.code==='ENOENT')return null;throw e;})};
}
const exit=async(code)=>{const result=await observation('interrupted');process.send(result,()=>process.exit(code));await new Promise(()=>{});};
const rename=async(from,to)=>{
 if(String(from).endsWith('.tmp')&&o.mode==='before-any')await exit(86);
 if(String(from).endsWith('.tmp')&&o.mode==='after-csv'){
  if(path.basename(to)!=='output.csv')await new Promise(()=>{});
  const value=await fs.rename(from,to);await exit(87);return value;
 }
 return fs.rename(from,to);
};
mock.module('node:fs/promises',{namedExports:{...Object.fromEntries(Object.entries(fs).filter(([n])=>n!=='default')),realpath,rename}});
const {generateLegacyManifest}=await import(o.module??new URL('../generate-legacy-manifest.mjs',import.meta.url).href);
let error;try{await generateLegacyManifest({source,...(o.mode==='late-source'?{json:outputs.json}:outputs),generatedAt:'2026-10-02T00:00:00.000Z'});}catch(e){error=e;}
process.send(await observation(error?'rejected':'fulfilled',error));process.disconnect();

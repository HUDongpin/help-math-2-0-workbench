import * as fs from 'node:fs/promises';
import {mock} from 'node:test';

const options=JSON.parse(process.argv[2]);
const physicalRename=fs.rename;
const rename=async(from,to)=>{
 if(from.includes('.staging-')&&to.startsWith(options.cacheAbsolute+'/')) {
  process.send({type:'rename-ready',from,to,pid:process.pid});
  await new Promise(resolve=>process.once('message',message=>{
   if(message.type!=='publish')throw new Error('Unexpected cache-race fixture command');
   resolve();
  }));
  try {
   const result=await physicalRename(from,to);
   process.send({type:'physical-rename',status:'published',from,to,pid:process.pid});
   return result;
  } catch(error) {
   process.send({type:'physical-rename',status:'rejected',code:error.code,errno:error.errno,from,to,pid:process.pid});
   throw error;
  }
 }
 return physicalRename(from,to);
};
mock.module('node:fs/promises',{namedExports:{...Object.fromEntries(Object.entries(fs).filter(([name])=>name!=='default')),rename}});
const {runFactory}=await import('../build-shared-page-factory.mjs');
try {
 const result=await runFactory(options.run);
 process.send({type:'result',status:'fulfilled',pid:process.pid,result});
} catch(error) {
 process.send({type:'result',status:'rejected',pid:process.pid,code:error.code,message:error.message});
} finally {process.disconnect();}

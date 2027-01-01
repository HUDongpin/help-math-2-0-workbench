import * as fs from 'node:fs/promises';
import {mock} from 'node:test';
import path from 'node:path';
import {createHash} from 'node:crypto';

const options = JSON.parse(process.argv[2]);
const stages = [];
let writeCount = 0;
let lateLinked = false;
let ready;
let release;
const firstReady = new Promise(resolve => {ready = resolve;});
const firstRelease = new Promise(resolve => {release = resolve;});
const isStage = file => typeof file === 'string' && file.endsWith('.tmp');
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const exists = async file => {
  try {await fs.lstat(file); return true;} catch (error) {if (error.code === 'ENOENT') return false; throw error;}
};
const beforeAcquire = async file => {
  if (options.mode === 'collision') await fs.writeFile(file, 'foreign staging bytes\n', {flag:'wx'});
};
const afterWrite = async file => {
  writeCount += 1;
  stages.push(file);
  if (options.mode === 'concurrent' && writeCount === 1) {
    ready(); await firstRelease;
  }
  if (options.mode === 'replacement') {
    await fs.rename(file, path.join(options.root, 'retained-owned-stage.bin'));
    await fs.writeFile(file, '{"foreign":true}\n', {flag:'wx'});
  }
  if (options.mode === 'corruption') await fs.writeFile(file, '{"foreign":true}\n');
  if (options.mode === 'exit' && writeCount === 2) {
    const target = file.startsWith(path.join(options.root, 'catalog'))
      ? options.output : path.join(path.dirname(file), 'receipt.json');
    process.send({type:'crash',pid:process.pid,stage:file,target,canonical:await fs.readFile(target,'utf8'),staged:await fs.readFile(file,'utf8')});
    process.exit(86);
  }
};
const writeFile = async (file, contents, settings) => {
  if (!isStage(file)) return fs.writeFile(file, contents, settings);
  await beforeAcquire(file);
  if (['partial','partial-cleanup'].includes(options.mode)) {
    await fs.writeFile(file, String(contents).slice(0, 12), settings);
    stages.push(file);
    throw Object.assign(new Error('fixture failure after physical partial write'), {code:'EIO'});
  }
  await fs.writeFile(file, contents, settings);
  await afterWrite(file);
};
const open = async (file, flags, ...rest) => {
  if (!isStage(file) || !String(flags).startsWith('w')) return fs.open(file, flags, ...rest);
  await beforeAcquire(file);
  const handle = await fs.open(file, flags, ...rest);
  const physicalWrite = handle.writeFile.bind(handle);
  handle.writeFile = async (contents, settings) => {
    if (['partial','partial-cleanup'].includes(options.mode)) {
      await physicalWrite(String(contents).slice(0, 12), settings);
      stages.push(file);
      throw Object.assign(new Error('fixture failure after physical partial write'), {code:'EIO'});
    }
    await physicalWrite(contents, settings);
    await afterWrite(file);
  };
  return handle;
};
const rename = async (from, to) => {
  if (isStage(from) && options.mode === 'rename-failure') {
    await fs.mkdir(to);
    await fs.writeFile(path.join(to, 'foreign.marker'), 'foreign target directory\n');
  }
  return fs.rename(from, to);
};
const unlink = async file => {
  if(isStage(file)&&options.mode==='partial-cleanup')throw Object.assign(new Error('fixture cleanup denied'),{code:'EACCES'});
  return fs.unlink(file);
};
const readFile = async (file, ...args) => {
  const bytes = await fs.readFile(file, ...args);
  if (options.mode === 'late-link' && isStage(file) && !lateLinked
    && (options.kind === 'ledger' || writeCount === 2)) {
    await fs.link(file, path.join(options.root, 'foreign-linked-stage.bin'));
    lateLinked = true;
  }
  return bytes;
};
mock.module('node:fs/promises', {namedExports:{...Object.fromEntries(Object.entries(fs).filter(([name]) => name !== 'default')), writeFile, open, rename, unlink, readFile}});
const call = options.kind === 'ledger'
  ? async () => (await import('../build-completion-ledger.mjs')).writeCompletionLedger({migrationsRoot:path.join(options.root,'missing-migrations'),output:options.output})
  : async () => (await import('../lib/flash-product-pipeline.mjs')).runPipeline({root:options.root,stages:[],tools:{node:process.version},directory:path.join(options.root,'pipeline')});
const settle = async promise => {
  try {
    const value = await promise;
    return {status:'fulfilled',value:options.kind === 'ledger' ? {summary:value.ledger.summary,serialized:value.serialized} : value};
  } catch (error) {return {status:'rejected',code:error.code,message:error.message,errors:error instanceof AggregateError ? error.errors.map(x=>({code:x.code,message:x.message})) : []};}
};
try {
  let results;
  let firstStageAfterSecond;
  if (options.mode === 'concurrent') {
    const first = call(); await firstReady;
    const second = await settle(call());
    firstStageAfterSecond = await exists(stages[0]);
    release(); results = [await settle(first), second];
  } else results = [await settle(call())];
  if (lateLinked) await fs.writeFile(path.join(options.root, 'foreign-linked-stage.bin'), 'fixture linked writer change\n');
  const canonicalAfterLinkedWrite = lateLinked ? await fs.readFile(options.kind === 'ledger' ? options.output : path.join(path.dirname(stages.at(-1)), 'receipt.json'), 'utf8') : undefined;
  const directory = options.kind === 'ledger' ? path.dirname(options.output) : path.join(options.root,'pipeline','runs');
  const remaining = [];
  const scan = async folder => {
    for (const entry of await fs.readdir(folder,{withFileTypes:true}).catch(error => {if(error.code==='ENOENT')return [];throw error;})) {
      const file = path.join(folder,entry.name);
      if(entry.isDirectory()) await scan(file);
      else if(entry.name.endsWith('.tmp')) remaining.push({file,bytes:await fs.readFile(file,'utf8')});
    }
  };
  await scan(directory);
  process.send({type:'result',pid:process.pid,kind:options.kind,mode:options.mode,results,stages,firstStageAfterSecond,remaining,canonicalAfterLinkedWrite,
    output:options.kind === 'ledger' ? await fs.readFile(options.output,'utf8').catch(error => error.code==='EISDIR' ? 'directory' : Promise.reject(error)) : undefined,
    retainedOwnedStageSha256:await fs.readFile(path.join(options.root,'retained-owned-stage.bin')).then(hash).catch(error => error.code==='ENOENT' ? null : Promise.reject(error))});
} finally {process.disconnect();}

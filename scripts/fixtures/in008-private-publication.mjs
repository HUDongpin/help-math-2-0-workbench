import * as fs from 'node:fs/promises';
import {constants} from 'node:fs';
import {createHash} from 'node:crypto';
import path from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {mock} from 'node:test';
import {spawnSync} from 'node:child_process';

const options = JSON.parse(process.argv[2]);
if (!/^helpmath-(?:in008|in016|rw004)-publication-/.test(path.basename(options.root))) throw new Error('Owned synthetic root required');
const root = await fs.realpath(options.root);
const exportName = options.exportName ?? 'publishIn008PrivateAudioFile';
if (!['publishIn008PrivateAudioFile','publishIn016PrivateAudioFile','publishRw004PrivateAudioFile'].includes(exportName)) throw new Error('Known private publication boundary required');
const relative = 'candidate/outputs/fixture.bytes';
const target = path.join(root, relative);
const expected = Buffer.from('synthetic private publication bytes; no learning/audio content\n');
const foreign = 'foreign concurrent publication bytes\n';
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
await fs.mkdir(path.dirname(target), {recursive: true});
if (!options.retry) await fs.writeFile(path.join(root, 'input.bytes'), expected, {mode: 0o600});
if (options.mode === 'umask') process.umask(0o077);
if (['existing', 'existing-alias', 'existing-hardlink', 'different','existing-write-denied','existing-append-denied'].includes(options.mode)) {
  await fs.writeFile(target + (options.mode === 'existing-alias' ? '.physical' : ''),
    options.mode === 'different' ? 'different existing bytes\n' : expected, {mode: options.mode.endsWith('-denied') ? 0o600 : 0o400});
  if (options.mode === 'existing-alias') await fs.symlink(target + '.physical', target);
  if (options.mode === 'existing-hardlink') await fs.link(target, target + '.shared');
}

let nativeWriteOpenError,nativeWriteOpenAllowed,nativeAppendOpenErrorBefore,nativeAppendOpenErrorAfter,nativeCreateError;
const probeAppend=async()=>{try{const h=await fs.open(target,constants.O_WRONLY|constants.O_APPEND);await h.close();}catch(error){return {code:error.code,message:error.message};}};
const setAcl=(file,rule)=>{const r=spawnSync('/bin/chmod',['+a',rule,file],{encoding:'utf8'});if(r.status!==0)throw new Error('Native ACL fixture unavailable: '+r.stderr);};
if(options.mode==='existing-write-denied'){
 setAcl(target,'everyone deny write,append');
 try{const h=await fs.open(target,constants.O_WRONLY);await h.close();}catch(error){nativeWriteOpenError={code:error.code,message:error.message};}
 if(nativeWriteOpenError?.code!=='EACCES')throw new Error('Native write denial required');
}
if(options.mode==='existing-append-denied'){
 setAcl(target,'everyone deny append');const h=await fs.open(target,constants.O_WRONLY);await h.close();nativeWriteOpenAllowed=true;
 nativeAppendOpenErrorBefore=await probeAppend();if(nativeAppendOpenErrorBefore?.code!=='EACCES')throw new Error('Native append denial required');
}
if(options.mode==='directory-create-denied'){
 setAcl(path.dirname(target),'everyone deny add_file');
 try{const h=await fs.open(path.join(path.dirname(target),'authorization-probe.bytes'),'wx');await h.close();}catch(error){nativeCreateError={code:error.code,message:error.message};}
 if(nativeCreateError?.code!=='EACCES')throw new Error('Native directory creation denial required');
}

const actualModule = options.module ? pathToFileURL(options.module)
  : new URL('../materialize-g4-l10-in008-private-audio.mjs', import.meta.url);
const originalSource = await fs.readFile(actualModule, 'utf8');
const identity = {producerPath: fileURLToPath(actualModule), producerSourceSha256: hash(Buffer.from(originalSource)),
  mode: options.mode, root, target, relative, expected: expected.toString(), expectedSha256: hash(expected)};
const inspect = async file => fs.stat(file).then(async information => ({bytes: (await fs.readFile(file)).toString(),
  mode: information.mode & 0o777, nlink: information.nlink, ino: information.ino}))
  .catch(error => {if (error.code === 'ENOENT') return null; throw error;});
const prior = await inspect(target);
const stages = async () => Promise.all((await fs.readdir(path.dirname(target))).filter(name => name.endsWith('.tmp'))
  .map(async name => ({name, ...await inspect(path.join(path.dirname(target), name))})));
let armed = true, acquiredSlot, syncCalls = 0;
const ownedOutput = file => String(file).startsWith(root + path.sep) && String(file).includes(path.basename(target));
const failure = () => Object.assign(new Error('Synthetic private publication failure'), {code: 'EIO'});
process.on('message', () => {});
async function crashReady(phase, slot) {
  process.send({...identity, kind: 'crash-ready', phase, slot});
  await new Promise(() => {});
}
async function replaceSlot(file) {
  armed = false;
  await fs.rename(file, file + '.retained-original');
  await fs.writeFile(file, foreign, {flag: 'wx', mode: 0o600});
}
async function collision() {
  armed = false;
  await fs.writeFile(target, foreign, {flag: 'wx', mode: 0o600});
}
const open = async (file, flags, ...args) => {
  const writable = typeof flags === 'string' ? /[wa+]/u.test(flags) : (flags & constants.O_WRONLY) !== 0;
  if (armed && options.mode === 'collision' && String(file) === target && writable) await collision();
  const handle = await fs.open(file, flags, ...args);
  if (ownedOutput(file) && writable) acquiredSlot = String(file);
  return new Proxy(handle, {get(h, key) {
    if (key === 'writeFile') return async bytes => {
      if (armed && ownedOutput(file) && ['write', 'foreign-slot-write', 'crash-write'].includes(options.mode)) {
        await h.writeFile(Buffer.from(bytes).subarray(0, 7));
        if (options.mode === 'crash-write') return crashReady('write', String(file));
        if (options.mode === 'foreign-slot-write') await replaceSlot(String(file));
        armed = false;
        throw failure();
      }
      const value = await h.writeFile(bytes);
      if (armed && ownedOutput(file) && options.mode === 'foreign-slot-swap') await replaceSlot(String(file));
      return value;
    };
    if (key === 'sync') return async () => {
      syncCalls++;
      if (armed && ownedOutput(file) && options.mode === 'sync') {armed = false; throw failure();}
      const value = await h.sync();
      if (armed && ownedOutput(file) && options.mode === 'crash-sync') return crashReady('synced-before-close', String(file));
      return value;
    };
    if (key === 'close') return async () => {
      const value = await h.close();
      if (armed && ownedOutput(file) && options.mode === 'close') {armed = false; throw failure();}
      if (armed && String(file) === target && options.mode === 'crash-commit') return crashReady('canonical-closed', String(file));
      return value;
    };
    const value = Reflect.get(h, key, h);
    return typeof value === 'function' ? value.bind(h) : value;
  }});
};
const link = async (from, to) => {
  if (armed && options.mode === 'collision' && String(to) === target) await collision();
  const value = await fs.link(from, to);
  if (armed && options.mode === 'crash-commit' && String(to) === target) return crashReady('canonical-linked', String(from));
  return value;
};
mock.module('node:fs/promises', {namedExports: {...Object.fromEntries(Object.entries(fs).filter(([key]) => key !== 'default')), open, link}});
let loadedSource = originalSource.replace(/from (["'])(\.\.?\/[^"']+)\1/gu,
  (_match, quote, relativeImport) => `from ${quote}${new URL(relativeImport, actualModule).href}${quote}`);
if (!originalSource.includes('publishMissingExact as ' + exportName)) {
  loadedSource += `\nexport {publishMissingExact as ${exportName}};\n`;
}
const isolatedModule = path.join(root, 'selected-producer-boundary.mjs');
await fs.writeFile(isolatedModule, loadedSource, {mode: 0o600});
const producer = await import(pathToFileURL(isolatedModule).href);
const run = () => producer[exportName](root, relative, expected);
const encode = error => ({code: error.code, message: error.message});
let result, error, retryError;
try {result = await run();} catch (value) {error = encode(value);}
const afterFirst = await inspect(target), firstStages = await stages();
armed = false;
if (['write', 'sync', 'close'].includes(options.mode)) {
  try {await run();} catch (value) {retryError = encode(value);}
}
if(options.mode==='existing-append-denied')nativeAppendOpenErrorAfter=await probeAppend();
process.send({...identity, kind: 'result', prior, result, error, nativeWriteOpenError,nativeWriteOpenAllowed,nativeAppendOpenErrorBefore,nativeAppendOpenErrorAfter,nativeCreateError, afterFirst, firstStages, retryError,
  final: await inspect(target), syncCalls, acquiredSlot, acquiredSlotAfter: acquiredSlot ? await inspect(acquiredSlot) : null,
  retainedOriginal: acquiredSlot ? await inspect(acquiredSlot + '.retained-original') : null,
  sourceAfterSha256: hash(await fs.readFile(path.join(root, 'input.bytes'))),
  instrumentation: 'Actual selected function only; relative import URLs normalized and baseline private export appended. No frozen/media/source derivation/full producer invocation.'});
process.disconnect();

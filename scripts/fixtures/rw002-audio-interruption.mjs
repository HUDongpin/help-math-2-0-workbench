import * as fs from 'node:fs/promises';
import {createHash} from 'node:crypto';
import path from 'node:path';
import {mock} from 'node:test';

const options = JSON.parse(process.argv[2]);
if (!/^helpmath-rw002-audio-/.test(path.basename(options.root))) throw new Error('Synthetic root required');
const root = await fs.realpath(options.root);
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const prefix = 'public/flash-assets/courses/course-g04-l03-rw-002/audio/';
const generatorRelative = 'scripts/generator.mjs';
const manifestRelative = prefix + 'manifest.json';
await fs.mkdir(path.join(root, 'scripts'), {recursive:true});
await fs.writeFile(path.join(root, generatorRelative), 'synthetic generator evidence\n');
const entries = [], sources = {};
for (const [index, id] of ['embedded-stream-0001', 'spanish-host-narration'].entries()) {
  const embedded = index === 0;
  const source = embedded ? 'artifacts/g4-l3-embedded-audio/fixture.mp3'
    : 'source-assets/flash/HELP MATH_ORIGINAL FILES/HELP_COURSES/ELMGR4/L3/SA/L3RW02.mp3';
  const bytes = Buffer.from(`synthetic RW002 ${id}\n`), output = prefix + id + '.mp3';
  await fs.mkdir(path.dirname(path.join(root, source)), {recursive:true});
  await fs.writeFile(path.join(root, source), bytes, {mode:0o600});
  sources[source] = hash(bytes);
  entries.push({id, role:embedded ? 'source-timeline-stream' : 'catalog-associated-host-audio',
    source, output, publicUrl:'/' + output.replace(/^public\//, ''), bytes:bytes.length, sha256:hash(bytes),
    codec:'mp3', sampleRateHz:22050, channels:1, durationMs:1000,
    languageCandidate:embedded ? 'en' : 'es', languageEstablished:false,
    frameMapping:{frameDomain:'sprite-421', headFrame:embedded ? 1 : null, firstBlockFrame:embedded ? 1 : null,
      lastBlockFrame:embedded ? 10 : null, sourceBlockCount:embedded ? 10 : null,
      activation:embedded ? 'source-timeline' : 'host-user-activated-candidate'}});
}
const audio = path.join(root, entries[0].output), manifest = path.join(root, manifestRelative);
const target = options.mode.includes('manifest') || options.mode === 'stage-replacement' ? manifest : audio;
const failure = () => Object.assign(new Error('Synthetic RW002 publication interruption'), {code:'EIO'});
let armed = true, foreignStage;
const matches = file => armed && String(file).includes(path.basename(target)) && String(file).includes('/public/flash-assets/');
async function replaceStage(file, bytes) {
  const owned = await fs.stat(file);
  await fs.rename(file, file + '.retained-owned');
  await fs.writeFile(file, bytes, {flag:'wx', mode:0o444});
  const foreign = await fs.stat(file);
  foreignStage = {file:String(file), ownedIno:owned.ino, foreignIno:foreign.ino, sha256:hash(bytes)};
}
const writeFile = async (file, bytes, ...args) => {
  if (matches(file) && options.mode.endsWith('-write')) {
    armed = false; await fs.writeFile(file, Buffer.from(bytes).subarray(0, 7), ...args); throw failure();
  }
  const value = await fs.writeFile(file, bytes, ...args);
  if (matches(file) && options.mode === 'stage-replacement') {armed = false; await replaceStage(file, bytes);}
  return value;
};
const chmod = async (file, ...args) => {
  if (matches(file) && options.mode.endsWith('-mode') && !options.mode.startsWith('existing-')) {armed = false; throw failure();}
  return fs.chmod(file, ...args);
};
const open = async (file, ...args) => {
  const handle = await fs.open(file, ...args);
  return new Proxy(handle, {get(targetHandle, key) {
    if (key === 'chmod') return async (...values) => {
      if (matches(file) && options.mode.endsWith('-mode') && !options.mode.startsWith('existing-')) {armed = false; throw failure();}
      return targetHandle.chmod(...values);
    };
    if (key === 'writeFile') return async bytes => {
      if (matches(file) && options.mode.endsWith('-write')) {armed = false; await targetHandle.writeFile(Buffer.from(bytes).subarray(0, 7)); throw failure();}
      const value = await targetHandle.writeFile(bytes);
      if (matches(file) && options.mode === 'stage-replacement') {armed = false; await replaceStage(file, bytes);}
      return value;
    };
    const value = Reflect.get(targetHandle, key, targetHandle);
    return typeof value === 'function' ? value.bind(targetHandle) : value;
  }});
};
const link = async (from, to) => {
  if (armed && options.mode === 'final-collision' && to === audio) {
    armed = false; await fs.writeFile(to, 'foreign concurrent output\n', {flag:'wx', mode:0o444});
  }
  return fs.link(from, to);
};
mock.module('node:fs/promises', {namedExports:{...Object.fromEntries(Object.entries(fs).filter(([key]) => key !== 'default')), writeFile, chmod, open, link}});
const {syncRw002AudioAssets:run} = await import(options.module ?? new URL('../sync-g4-l3-rw002-audio-assets.mjs', import.meta.url).href);
const call = {root, entries, generatorRelative, manifestRelative};
const info = async file => fs.stat(file).then(async value => ({bytes:(await fs.readFile(file)).toString(), sha256:hash(await fs.readFile(file)), mode:value.mode & 0o777, nlink:value.nlink, ino:value.ino}))
  .catch(error => {if (error.code === 'ENOENT') return null; throw error;});
const encode = error => ({code:error.code, message:error.message});
let error, recoveryError, checkError, priorManifest;
if (options.mode.startsWith('existing-') || options.mode === 'generator-drift') {
  armed = false; await run(call); priorManifest = await info(manifest);
  if (options.mode === 'generator-drift') await fs.writeFile(path.join(root, generatorRelative), 'changed synthetic generator\n');
  else await fs.chmod(target, 0o600);
}
try {await run(call);} catch (value) {error = encode(value);}
const afterTarget = await info(target);
const afterStages = await fs.readdir(path.dirname(target)).then(names => names.filter(name => name.includes('.pending-') || name.endsWith('.tmp')));
armed = false;
try {await run(call);} catch (value) {recoveryError = encode(value);}
try {await run({...call, check:true});} catch (value) {checkError = encode(value);}
const outputs = {};
for (const entry of entries) outputs[entry.output] = await info(path.join(root, entry.output));
const actualSources = {};
for (const source of Object.keys(sources)) actualSources[source] = hash(await fs.readFile(path.join(root, source)));
const row = {mode:options.mode, error, afterTarget, afterStages, recoveryError, checkError, sources, actualSources,
  entries, outputs, priorManifest, manifest:await info(manifest), foreignStage, foreignStageAfter:foreignStage ? await info(foreignStage.file) : undefined};
process.send(row); process.disconnect();

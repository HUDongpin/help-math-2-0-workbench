import * as fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {mock} from 'node:test';
const options = JSON.parse(process.argv[2]);
if (!/^helpmath-producer-publication-/.test(path.basename(options.root))) throw new Error('Synthetic root required');
const root = await fs.realpath(options.root), privateWriter = options.mode.startsWith('private-');
const relative = privateWriter ? 'apps/web/candidate-assets/audio/fixture.mp3' : 'reports/generated-fixture.json';
const target = path.join(root, relative), expected = Buffer.from('synthetic complete replacement bytes\n');
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
await fs.writeFile(path.join(root, 'input.bytes'), expected, {mode:0o600});
await fs.mkdir(path.dirname(target), {recursive:true});
if (!privateWriter) await fs.writeFile(target, 'previous complete derived bytes\n', {mode:0o600});
if (options.mode === 'private-umask') process.umask(0o077);
if (options.mode === 'private-existing-alias') {
  await fs.writeFile(target + '.physical', expected, {mode:0o400}); await fs.symlink(target + '.physical', target);
}
if (options.mode === 'derived-alias') {await fs.rename(target, target + '.physical'); await fs.symlink(target + '.physical', target);}
if (options.mode === 'derived-hardlink') await fs.link(target, target + '.linked');
if (options.mode === 'derived-ancestor-alias') {await fs.rename(path.dirname(target), path.dirname(target) + '.physical'); await fs.symlink(path.dirname(target) + '.physical', path.dirname(target));}
const info = async file => fs.stat(file).then(async value => ({bytes:(await fs.readFile(file)).toString(), sha256:hash(await fs.readFile(file)), mode:value.mode & 0o777, nlink:value.nlink, ino:value.ino}))
  .catch(error => {if (error.code === 'ENOENT') return null; throw error;});
const prior = await info(target); let armed = true, syncCalls = 0;
const failure = () => Object.assign(new Error('Synthetic publication operation failed'), {code:'EIO'});
const matches = file => armed && String(file).includes(path.basename(target)) && String(file).startsWith(root + path.sep);
const open = async (file, ...args) => {
  const handle = await fs.open(file, ...args);
  return new Proxy(handle, {get(targetHandle, key) {
    if (key === 'writeFile') return async bytes => {
      if (matches(file) && options.mode.endsWith('-write')) {armed = false; await targetHandle.writeFile(Buffer.from(bytes).subarray(0, 7)); throw failure();}
      const value = await targetHandle.writeFile(bytes);
      if (matches(file) && options.mode === 'derived-target-swap' && String(file).endsWith('.tmp')) {
        armed = false; await fs.rename(target, target + '.retained-original'); await fs.writeFile(target, 'foreign concurrent derived bytes\n', {flag:'wx', mode:0o600});
      }
      return value;
    };
    if (key === 'sync') return async () => {
      syncCalls++;
      if (matches(file) && options.mode.endsWith('-sync')) {armed = false; throw failure();}
      return targetHandle.sync();
    };
    const value = Reflect.get(targetHandle, key, targetHandle); return typeof value === 'function' ? value.bind(targetHandle) : value;
  }});
};
const link = async (from, to) => {
  if (armed && options.mode === 'private-collision' && to === target) {armed = false; await fs.writeFile(to, 'foreign private output\n', {flag:'wx', mode:0o600});}
  return fs.link(from, to);
};
mock.module('node:fs/promises', {namedExports:{...Object.fromEntries(Object.entries(fs).filter(([key]) => key !== 'default')), open, link}});
const module = await import(options.module ?? new URL(privateWriter ? '../materialize-g4-l10-in009-private-audio.mjs' : '../materialize-g5-l4-current-js-audio-candidates.mjs', import.meta.url).href);
const run = () => privateWriter ? module.publishIn009PrivateAudioFile(root, relative, expected) : module.emitG5L4DerivedAudioOutput(root, relative, expected, false);
let result, error, recoveryError, checkError;
const encode = value => ({code:value.code, message:value.message});
try {result = await run();} catch (value) {error = encode(value);}
const afterFirst = await info(target), firstStages = (await fs.readdir(path.dirname(target))).filter(name => name.endsWith('.tmp'));
armed = false;
if (options.mode.endsWith('-write') || options.mode.endsWith('-sync')) {
  try {await run();} catch (value) {recoveryError = encode(value);}
}
if (options.mode === 'derived-check') {
  await module.emitG5L4DerivedAudioOutput(root, relative, expected, true);
  await fs.writeFile(target, 'synthetic changed check bytes\n');
  try {await module.emitG5L4DerivedAudioOutput(root, relative, expected, true);} catch (value) {checkError = encode(value);}
}
process.send({mode:options.mode, prior, result, error, afterFirst, firstStages, recoveryError, checkError,
  final:await info(target), sourceSha256:hash(expected), actualSourceSha256:hash(await fs.readFile(path.join(root, 'input.bytes'))),
  expected:expected.toString(), syncCalls, finalAlias:(await fs.lstat(target).catch(() => null))?.isSymbolicLink() ?? false,
  retainedOriginal:await info(target + '.retained-original'), ancestorAlias:(await fs.lstat(path.dirname(target))).isSymbolicLink()});
process.disconnect();

import * as fs from 'node:fs/promises';
import {constants} from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {mock} from 'node:test';

const options = JSON.parse(process.argv[2]);
if (!/^helpmath-(?:ti003|ir001|main-timeline|visible-companion)-publication-/.test(path.basename(options.root))) throw new Error('Owned synthetic root required');
const exportName = options.exportName ?? 'publishTi003AudioAsset';
if (!['publishTi003AudioAsset', 'publishIr001AudioAsset', 'publishG4L3MainTimelineAudioAsset', 'publishG4L3VisibleCompanionAudioAsset'].includes(exportName)) throw new Error('Known immutable publication boundary required');
const root = await fs.realpath(options.root);
const expected = Buffer.from('synthetic immutable fixture bytes; no learning/audio content\n');
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const sourcePath = options.mode.startsWith('parent-alias') ? 'inputs/source.bytes' : 'fixtures/source.bytes', outputPath = 'fixtures/output.bytes';
const target = path.join(root, outputPath);
await fs.mkdir(path.dirname(target), {recursive: true});
await fs.mkdir(path.dirname(path.join(root, sourcePath)), {recursive: true});
await fs.writeFile(path.join(root, sourcePath), expected, {mode: 0o600});
if (options.mode === 'umask') process.umask(0o077);
if (['check', 'metadata', 'different', 'hardlink'].includes(options.mode)) {
  await fs.writeFile(target, options.mode === 'different' ? 'different pre-existing bytes\n' : expected,
    {mode: options.mode === 'metadata' ? 0o600 : 0o444});
}
if (options.mode === 'hardlink') await fs.link(target, target + '.linked');
if (options.mode === 'alias') {
  await fs.writeFile(target + '.physical', expected, {mode: 0o444});
  await fs.symlink(target + '.physical', target);
}
if (options.mode.startsWith('parent-alias')) {
  await fs.writeFile(target, expected, {mode: 0o444});
  const foreign = path.join(root, 'foreign');
  await fs.rename(path.dirname(target), foreign);
  await fs.symlink(foreign, path.dirname(target));
}
const info = async file => fs.stat(file).then(async value => ({bytes: (await fs.readFile(file)).toString(),
  mode: value.mode & 0o777, nlink: value.nlink})).catch(error => {if (error.code === 'ENOENT') return null; throw error;});
const prior = await info(target);
let armed = true, outputWriteOpens = 0, directorySyncCalls = 0;
const failure = () => Object.assign(new Error('Synthetic immutable publication failure'), {code: 'EIO'});
const ownedOutput = file => String(file).startsWith(root + path.sep) && String(file).includes(path.basename(target));
const collision = async () => {
  armed = false;
  await fs.writeFile(target, 'foreign concurrent output\n', {flag: 'wx', mode: 0o600});
};
const open = async (file, flags, ...args) => {
  const writable = typeof flags === 'string' ? /[wa+]/.test(flags) : (flags & constants.O_WRONLY) !== 0;
  if (ownedOutput(file) && writable) outputWriteOpens++;
  if (armed && options.mode === 'collision' && String(file) === target && writable) await collision();
  const handle = await fs.open(file, flags, ...args);
  return new Proxy(handle, {get(h, key) {
    if (key === 'writeFile') return async bytes => {
      if (armed && ownedOutput(file) && options.mode === 'write') {
        armed = false; await h.writeFile(Buffer.from(bytes).subarray(0, 7)); throw failure();
      }
      return h.writeFile(bytes);
    };
    if (key === 'sync' || key === 'chmod' || key === 'close') return async (...values) => {
      if (key === 'sync' && String(file) === path.dirname(target)) {
        directorySyncCalls++;
        if (armed && options.mode === 'directory-sync') {armed = false; throw failure();}
      }
      if (armed && ownedOutput(file) && options.mode === key) {
        armed = false;
        if (key === 'close') await h.close();
        throw failure();
      }
      return h[key](...values);
    };
    const value = Reflect.get(h, key, h);
    return typeof value === 'function' ? value.bind(h) : value;
  }});
};
const chmod = async (file, mode) => {
  if (armed && ownedOutput(file) && options.mode === 'chmod') {armed = false; throw failure();}
  return fs.chmod(file, mode);
};
const link = async (from, to) => {
  if (armed && options.mode === 'collision' && to === target) await collision();
  return fs.link(from, to);
};
mock.module('node:fs/promises', {namedExports: {...Object.fromEntries(Object.entries(fs).filter(([key]) => key !== 'default')), open, chmod, link}});
const actualModule = options.module ? pathToFileURL(options.module) : new URL('../materialize-g4-l3-ti003-event-audio-candidate.mjs', import.meta.url);
const originalSource = await fs.readFile(actualModule, 'utf8');
// Baseline selected private function is exposed only in this disposable module.
// Frozen-source derivation/top-level materialization is never invoked or forged.
let loadedSource = originalSource.replace(/from (["'])(\.\.?\/[^"']+)\1/g, (_match, quote, relative) =>
  `from ${quote}${new URL(relative, actualModule).href}${quote}`);
if (!originalSource.includes(`export async function ${exportName}`)) {
  loadedSource += `\nexport {writeAssetNoReplace as ${exportName}};\n`;
}
const isolatedModule = path.join(root, 'selected-producer-boundary.mjs');
await fs.writeFile(isolatedModule, loadedSource, {mode: 0o600});
const producer = await import(pathToFileURL(isolatedModule).href);
const run = () => producer[exportName](root, {sourcePath, outputPath, bytes: expected.length, sha256: hash(expected)}, ['check', 'check-missing', 'parent-alias-check'].includes(options.mode));
const encode = error => ({code: error.code, message: error.message});
let error, retryError;
try {await run();} catch (value) {error = encode(value);}
const afterFirst = await info(target);
const firstStages = (await fs.readdir(path.dirname(target))).filter(name => name.endsWith('.tmp'));
armed = false;
if (['write', 'sync', 'close', 'chmod'].includes(options.mode)) {
  try {await run();} catch (value) {retryError = encode(value);}
}
process.send({mode: options.mode, producerPath: fileURLToPath(actualModule), producerSourceSha256: hash(Buffer.from(originalSource)),
  instrumentation: 'Relative import URLs only; baseline private function export appended. No source derivation/full producer call.',
  expected: expected.toString(), expectedSha256: hash(expected), sourceAfterSha256: hash(await fs.readFile(path.join(root, sourcePath))),
  prior, error, afterFirst, firstStages, retryError, final: await info(target), outputWriteOpens, directorySyncCalls});
process.disconnect();

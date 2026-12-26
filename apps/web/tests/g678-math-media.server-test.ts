import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import test from 'node:test';
import {resolveG678MathRecording, type MathPageReadings} from '../lib/g678-math-recording';
import {G678_RELEASE_RUNTIME_LOCK} from '../lib/g678-release-runtime-lock';
import {readG678ReleaseAsset} from '../lib/g678-release-runtime.server';
import readings from '../lib/reviewed-math-readings.json';

const root = process.env.HELP_MATH_G678_RELEASE_RUNTIME_ROOT;
const sha = (bytes: Buffer) => createHash('sha256').update(bytes).digest('hex');
const revisions: Record<string, MathPageReadings> = readings;

test('a recording needs the exact page, data file, source and media key across both course profiles', () => {
  const [id, page] = Object.entries(revisions)[0]!;
  const [key, file] = Object.entries(page.audio)[0]!;
  const dataResource = id + '.data.json';
  const dataKey = id + '/' + dataResource;
  const data = {sha256: page.data, sourceSha256: page.source};
  const manifest = {pages: {[id]: {dataResource, sourceSha256: page.source}}, assets: {[dataKey]: data}};
  const resolve = resolveG678MathRecording;
  const found = resolve(manifest, revisions, id, key);
  assert.equal(found?.local, file);
  assert.deepEqual(found?.object, {
    sha256: file.sha256, bytes: file.bytes, sourceSha256: page.source,
    path: 'objects/' + file.sha256.slice(0, 2) + '/' + file.sha256,
  });
  assert.equal(resolve(manifest, revisions, id, 'media/math-main-xx.mp3'), undefined);
  assert.equal(resolve(manifest, revisions, id, key + '.extra'), undefined);
  assert.equal(resolve(manifest, revisions, id + '2', key), undefined);
  assert.equal(resolve({...manifest, assets: {...manifest.assets, [id + '/' + key]: data}}, revisions, id, key), undefined);
  for (const pin of [{source: '0'.repeat(64)}, {data: '1'.repeat(64)},
    {audio: {[key]: {...file, path: 'objects/another.mp3'}}},
    {audio: {[key]: {...file, bytes: 0}}}, {audio: {[key]: {...file, sha256: 'x'}}}]) {
    assert.equal(resolve(manifest, {[id]: {...page, ...pin}}, id, key), undefined);
  }
});

test('every reviewed local reading matches its independently addressed private object and pinned course',
  {skip: !root}, async () => {
    const bytes = readFileSync(join(root!, 'assets/MANIFEST.json'));
    assert.equal(sha(bytes), G678_RELEASE_RUNTIME_LOCK.assets.sha256);
    const manifest = JSON.parse(bytes.toString('utf8'));
    for (const [id, page] of Object.entries(revisions)) {
      for (const [key, file] of Object.entries(page.audio)) {
        const binding = resolveG678MathRecording(manifest, revisions, id, key);
        assert(binding, id + '/' + key);
        const actual = await readG678ReleaseAsset(id, key);
        assert(actual, id + '/' + key);
        const hash = sha(actual.bytes);
        assert.equal(hash, file.sha256);
        assert.equal(actual.bytes.length, file.bytes);
        assert.equal(binding.object.path, 'objects/' + hash.slice(0, 2) + '/' + hash);
      }
    }
    assert.equal(await readG678ReleaseAsset(Object.keys(revisions)[0]!, 'media/math-missing.mp3'), undefined);
  });

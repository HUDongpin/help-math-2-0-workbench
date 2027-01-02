import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {mkdtemp, rm, writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import test from 'node:test';
import {brotliCompressSync} from 'node:zlib';
import {assetGroups, blobReader} from './controlled-current-js-assets.mjs';

const digest = bytes => createHash('sha256').update(bytes).digest('hex');
const original = Buffer.from('verified test content');
const encoded = brotliCompressSync(original);
const entry = {
  assetPath: 'courses/test.js', sha256: digest(original), bytes: original.length,
  compressedSha256: digest(encoded), compressedBytes: encoded.length,
};
const remote = {CURRENT_JS_BLOB_BASE_URL: 'https://assets.example.invalid/pack'};
const objectName = entry.sha256 + '.br';

test('every placement maps to a consistent hash group before any object is read', async () => {
  const groups = await assetGroups();
  assert.ok(groups.size > 0);
  for (const [hash, entries] of groups) assert.ok(entries.every(entry => entry.sha256 === hash));
});

test('external directory reads verified bytes and fails on missing or changed files', async t => {
  const directory = await mkdtemp(path.join(tmpdir(), 'asset-pack-'));
  t.after(() => rm(directory, {recursive: true, force: true}));
  const read = blobReader({CURRENT_JS_BLOB_DIRECTORY: directory});
  const target = path.join(directory, objectName);
  await assert.rejects(read(entry), {code: 'ENOENT'});
  await writeFile(target, encoded);
  assert.deepEqual(await read(entry), {encoded, bytes: original});
  await assert.rejects(read({...entry, bytes: entry.bytes - 1}), {code: 'ERR_BUFFER_TOO_LARGE'});
  const changed = Buffer.alloc(encoded.length);
  await writeFile(target, changed);
  await assert.rejects(read(entry), /Compressed asset changed/);
});

test('only one trusted source and exact hash keys are allowed', async () => {
  for (const url of ['http://example.invalid', 'https://u:p@example.invalid', 'https://example.invalid/?a', 'https://example.invalid/#x', ' ']) {
    assert.throws(() => blobReader({CURRENT_JS_BLOB_BASE_URL: url}), /HTTPS/);
  }
  assert.doesNotThrow(() => blobReader({CURRENT_JS_BLOB_BASE_URL: ''}));
  assert.throws(() => blobReader({...remote, CURRENT_JS_BLOB_DIRECTORY: tmpdir()}), /exactly one/);
  assert.throws(() => blobReader({CURRENT_JS_BLOB_DIRECTORY: '../blobs'}), /absolute/);
  await assert.rejects(blobReader(remote)({...entry, sha256: '../unsafe'}), /Invalid blob key/);
});

test('HTTPS reads raw Brotli bytes by decoded hash with no redirect or fallback', async t => {
  const read = blobReader(remote);
  const get = t.mock.method(globalThis, 'fetch', async (url, options) => {
    assert.equal(url.href, remote.CURRENT_JS_BLOB_BASE_URL + '/' + objectName);
    assert.equal(options.redirect, 'error');
    assert.equal(options.headers['Accept-Encoding'], 'identity');
    assert.ok(options.signal instanceof AbortSignal);
    return new Response(encoded, {headers: {'content-length': String(encoded.length)}});
  });
  assert.deepEqual(await read(entry), {encoded, bytes: original});
  for (const init of [{status: 302}, {status: 404}, {headers: {'content-encoding': 'br'}}, {headers: {'content-length': '1'}}]) {
    get.mock.mockImplementation(async () => new Response(encoded, init));
    await assert.rejects(read(entry), /Unexpected blob response/);
  }
  get.mock.mockImplementation(async () => new Response(Buffer.alloc(encoded.length + 1)));
  await assert.rejects(read(entry), /too large/);
  get.mock.mockImplementation(async () => new Response(encoded.subarray(1)));
  await assert.rejects(read(entry), /Compressed asset changed/);
  get.mock.mockImplementation(async () => new Response(encoded));
  await assert.rejects(read({...entry, sha256: 'a'.repeat(64)}), /Decoded asset changed/);
});

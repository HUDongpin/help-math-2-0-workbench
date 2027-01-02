#!/usr/bin/env node

import {createHash} from 'node:crypto';
import {mkdir, readFile, realpath, writeFile, rename, unlink} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {promisify} from 'node:util';
import {brotliCompress, brotliDecompress, constants} from 'node:zlib';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PACK = path.join(ROOT, 'deployment/current-js-controlled-preview-v2');
const PREVIOUS_PACK = path.join(ROOT, 'deployment/current-js-controlled-preview');
const MANIFEST = path.join(PACK, 'manifest.json');
const compress = promisify(brotliCompress);
const decompress = promisify(brotliDecompress);
const digest = (bytes) => createHash('sha256').update(bytes).digest('hex');
const PROFILE = 'current-js-1751-controlled-preview-v1';

function assert(value, message) {
  if (!value) throw new Error(message);
}

function safePath(relative) {
  assert(typeof relative === 'string' && !path.isAbsolute(relative) &&
    relative.split('/').every((part) => /^[a-zA-Z0-9._-]+$/.test(part) && part !== '.' && part !== '..'),
  'Unsafe asset path');
  return path.join(ROOT, relative);
}

async function records() {
  const [production, candidate, supplement] = await Promise.all([
    readFile(path.join(ROOT, 'apps/web/config/current-js-production-assets.v1.json')).then(JSON.parse),
    readFile(path.join(ROOT, 'apps/web/config/current-js-candidate-assets.v1.json')).then(JSON.parse),
    readFile(path.join(ROOT, 'apps/web/config/current-js-controlled-preview-supplement.v1.json')).then(JSON.parse),
  ]);
  assert(production.entries.length === 1320 && candidate.entries.length === 1331, 'Asset profile count mismatch');
  assert(supplement.schemaVersion === 1 && supplement.profileId === PROFILE && Object.values(supplement.authority).every((value) => value === false), 'Supplement scope mismatch');
  const replacements = new Set(supplement.entries.map((entry) => entry.assetPath));
  assert(supplement.entries.length === replacements.size, 'Duplicate supplement path');
  return [
    ...production.entries.map((entry) => ({
      ...entry,
      source: `apps/web/${entry.storageRoot === 'public' ? 'public' : 'server-assets'}/flash-assets/${entry.assetPath}`,
      destination: `apps/web/${entry.storageRoot === 'public' ? 'public' : 'server-assets'}/flash-assets/${entry.assetPath}`,
    })),
    ...candidate.entries.filter((entry) => !replacements.has(entry.assetPath)).map((entry) => ({
      ...entry,
      source: `apps/web/candidate-assets/flash-assets/${candidate.version}/${entry.assetPath}`,
      destination: `apps/web/public/current-js-preview-assets/${entry.assetPath}`,
    })),
    ...supplement.entries,
  ];
}

async function pack() {
  const entries = await records();
  await mkdir(path.join(PACK, 'blobs'), {recursive: true});
  const byHash = new Map();
  let next = 0;
  await Promise.all(Array.from({length: 3}, async () => {
    while (next < entries.length) {
      const index = next++;
      const entry = entries[index];
      const bytes = await readFile(safePath(entry.source));
      assert(bytes.length === entry.bytes && digest(bytes) === entry.sha256, `Asset bytes changed: ${entry.assetPath}`);
      if (!byHash.has(entry.sha256)) {
        const work = (async () => {
          const cached = await readFile(path.join(PREVIOUS_PACK, 'blobs', `${entry.sha256}.br`)).catch((error) => {if (error.code !== 'ENOENT') throw error; return null;});
          const encoded = cached ?? await compress(bytes, {params: {[constants.BROTLI_PARAM_QUALITY]: 6}});
          assert(digest(await decompress(encoded)) === entry.sha256, `Compression roundtrip failed: ${entry.assetPath}`);
          await writeFile(path.join(PACK, 'blobs', `${entry.sha256}.br`), encoded, {flag: 'wx'});
          return {compressedBytes: encoded.length, compressedSha256: digest(encoded)};
        })();
        byHash.set(entry.sha256, work);
      }
      Object.assign(entry, await byHash.get(entry.sha256));
      if ((index + 1) % 250 === 0) process.stdout.write(`Packed ${index + 1}/${entries.length} assets\n`);
    }
  }));
  const unique = await Promise.all([...byHash.values()]);
  const manifest = {
    schemaVersion: 1, profileId: PROFILE, encoding: 'br',
    recordedAt: new Date().toISOString(),
    counts: {entries: entries.length, uniqueBlobs: unique.length,
      unpackedBytes: entries.reduce((sum, entry) => sum + entry.bytes, 0),
      packedBytes: unique.reduce((sum, entry) => sum + entry.compressedBytes, 0)},
    entries,
  };
  await writeFile(MANIFEST, `${JSON.stringify(manifest, null, 2)}\n`, {flag: 'wx'});
  process.stdout.write(`${JSON.stringify(manifest.counts)}\n`);
}

// The manifest keys objects by decoded SHA-256. Validate the complete mapping
// before opening the first object or creating any output.
export async function assetGroups() {
  const manifest = JSON.parse(await readFile(MANIFEST));
  const expected = await records();
  assert(manifest.schemaVersion === 1 && manifest.profileId === PROFILE && manifest.encoding === 'br', 'Wrong asset pack');
  assert(manifest.entries.length === expected.length, 'Asset pack membership mismatch');
  const fields = ['assetPath', 'bytes', 'sha256', 'storageRoot', 'releaseId', 'source', 'destination'];
  const groups = new Map();
  const destinations = new Set();
  let packedBytes = 0;
  let unpackedBytes = 0;
  for (let index = 0; index < expected.length; index++) {
    const entry = manifest.entries[index];
    assert(fields.every((field) => entry[field] === expected[index][field]), `Asset pack entry mismatch at ${index}`);
    const target = safePath(entry.destination);
    assert(!destinations.has(target), 'Duplicate asset destination');
    destinations.add(target);
    const {sha256, compressedSha256, bytes, compressedBytes} = entry;
    assert([sha256, compressedSha256].every(hash => /^[a-f0-9]{64}$/u.test(hash)) &&
      [bytes, compressedBytes].every(size => Number.isSafeInteger(size) && size > 0), 'Invalid blob metadata');
    const group = groups.get(sha256);
    if (!group) {
      groups.set(sha256, [entry]);
      packedBytes += compressedBytes;
    } else {
      assert(group[0].compressedSha256 === compressedSha256 && group[0].compressedBytes === compressedBytes &&
        group[0].bytes === bytes, 'Conflicting blob metadata');
      group.push(entry);
    }
    unpackedBytes += bytes;
  }
  const totals = {entries: expected.length, uniqueBlobs: groups.size, packedBytes, unpackedBytes};
  assert(Object.entries(totals).every(([key, value]) => value === manifest.counts[key]), 'Asset pack totals mismatch');
  return groups;
}

async function downloadBlob(url, limit) {
  const response = await fetch(url, {
    redirect: 'error', signal: AbortSignal.timeout(30_000), headers: {'Accept-Encoding': 'identity'},
  });
  const length = response.headers.get('content-length');
  if (response.status !== 200 || !response.body || response.headers.has('content-encoding') ||
      (length !== null && length !== String(limit))) {
    await response.body?.cancel();
    throw new Error(`Unexpected blob response (${response.status})`);
  }
  const data = Buffer.alloc(limit);
  let received = 0;
  for await (const chunk of response.body) {
    assert(received + chunk.byteLength <= limit, 'Blob response too large');
    data.set(chunk, received);
    received += chunk.byteLength;
  }
  return data.subarray(0, received);
}

// Both overrides are trusted build settings. Never follow redirects, use
// credentials or fall back to Git when an external store fails verification.
export function blobReader(env = process.env) {
  // An unset GitHub repository variable expands to the empty string.
  const base = env.CURRENT_JS_BLOB_BASE_URL || undefined;
  const directory = env.CURRENT_JS_BLOB_DIRECTORY;
  assert(base === undefined || directory === undefined, 'Choose exactly one external blob source');
  if (directory !== undefined) assert(path.isAbsolute(directory), 'Blob directory must be absolute');
  let prefix;
  if (base !== undefined) {
    assert(URL.canParse(base) && /^https:\/\/[^@?#\s\\]+$/u.test(base), 'Expected a credential-free HTTPS blob directory');
    prefix = new URL(base);
    prefix.pathname = prefix.pathname.replace(/\/?$/u, '/');
  }
  return async (entry) => {
    assert(/^[a-f0-9]{64}$/u.test(entry.sha256), 'Invalid blob key');
    const file = entry.sha256 + '.br';
    const encoded = prefix ? await downloadBlob(new URL(file, prefix), entry.compressedBytes)
      : await readFile(path.join(directory ?? path.join(PACK, 'blobs'), file));
    assert(encoded.length === entry.compressedBytes && digest(encoded) === entry.compressedSha256, `Compressed asset changed: ${entry.assetPath}`);
    const bytes = await decompress(encoded, {maxOutputLength: entry.bytes});
    assert(bytes.length === entry.bytes && digest(bytes) === entry.sha256, `Decoded asset changed: ${entry.assetPath}`);
    return {encoded, bytes};
  };
}

async function install(entry, bytes) {
  const target = safePath(entry.destination);
  await mkdir(path.dirname(target), {recursive: true});
  const existing = await readFile(target).catch((error) => {
    if (error.code !== 'ENOENT') throw error;
    return null;
  });
  if (existing && existing.length === entry.bytes && digest(existing) === entry.sha256) return;
  const temporary = `${target}.materialize-${process.pid}`;
  try {
    await writeFile(temporary, bytes, {flag: 'wx'});
    await rename(temporary, target);
  } finally {
    await unlink(temporary).catch((error) => {if (error.code !== 'ENOENT') throw error;});
  }
}

async function restore(action, destination) {
  const groups = await assetGroups();
  const read = blobReader();
  if (action === '--export-blobs') {
    assert(destination && path.isAbsolute(destination), 'Choose a fresh absolute directory outside the checkout');
    const parent = await realpath(path.dirname(destination));
    const relative = path.relative(await realpath(ROOT), parent);
    assert(relative === '..' || relative.startsWith('..' + path.sep), 'Export outside the checkout');
    await mkdir(destination);
  }
  let checked = 0;
  const queue = groups.values();
  // Limit concurrent network requests. Local checks keep one large decoded
  // renderer in memory at a time. Each distinct blob is read only once.
  const workers = process.env.CURRENT_JS_BLOB_BASE_URL ? 4 : 1;
  await Promise.all(Array.from({length: workers}, async () => {
    for (const entries of queue) {
      const {encoded, bytes} = await read(entries[0]);
      if (action === '--export-blobs') {
        await writeFile(path.join(destination, entries[0].sha256 + '.br'), encoded, {flag: 'wx'});
      } else if (action === '--materialize') {
        for (const entry of entries) await install(entry, bytes);
      }
      checked += entries.length;
    }
  }));
  process.stdout.write(`${JSON.stringify({checked, uniqueBlobs: groups.size, materialized: action === '--materialize', profileId: PROFILE})}\n`);
}

if (import.meta.main) {
  const action = process.argv[2];
  if (action === '--pack') await pack();
  else if (['--check', '--materialize', '--export-blobs'].includes(action)) await restore(action, process.argv[3]);
  else throw new Error('Use --pack, --materialize, --check or --export-blobs /absolute/directory');
}

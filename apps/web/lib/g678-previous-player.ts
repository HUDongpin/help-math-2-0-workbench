import {createHash} from 'node:crypto';
import {lstatSync, readFileSync} from 'node:fs';
import {join} from 'node:path';

// Build-only metadata for the last live classroom. The active loader always
// keeps its own imports. Open tabs can continue to fetch the original bytes.
export const previousPlayer = {
  filename: 'static/chunks/45410.121cc6c1ad73bf97.js',
  hostname: 'helpmath-482ohj8i8-peter-dongpin-hu-s-projects.vercel.app',
  sha256: '6ddde47d42cf0cf77709caea0f9c0c13d8819f70740608232e3dd3153e919a88',
  filenamesSha256: 'e3fa17f5839d6aeec6a818955e6a3cf034082548656ad84e7a8e5d6800951360',
  inventorySha256: '84870b33a9e2554a23e1f57078a46da63ab083c7dc4dff56f865c4b4f2d805f6',
} as const;

type FileRecord = readonly [path: string, size: number, sha256: string];
// Reviewed separately from the build. Retired names still have to be served
// byte-for-byte to open tabs. A static route normally needs no exception.
export type ReviewedFileDelta = {
  added: readonly FileRecord[];
  retired: readonly string[];
};
type ReadAsset = (name: string) => Buffer;
const sha256 = (input: string | Buffer) => createHash('sha256').update(input).digest('hex');
// Webpack names one shared lazy chunk with an 8-hex id. Next 16.3 used
// cfdfcc00; 16.4.5 emits db261188. Keep the id width exact and hex-only.
const publicFile = /^static\/(?:chunks\/(?:[0-9]+|[0-9a-f]{8})[.-][0-9a-f]{16}\.js|css\/[0-9a-f]{16}\.css)$/u;
// The archived player has a fixed URL. Only the active player is renumbered.
const player = new RegExp('^' + previousPlayer.filename.replaceAll('.', '\\.') + '$', 'u');
const lazyScript = /^static\/chunks\/[0-9]+\.[0-9a-f]{16}\.js$/u;
const namesHash = (files: readonly string[]) => sha256(files.join('\n'));
const recordsHash = (rows: readonly FileRecord[]) => sha256(JSON.stringify(rows));
function check(ok: unknown, reason: string): asserts ok {
  if (!ok) throw new Error('Classroom retention ineligible: ' + reason);
}

// Both player imports share one lazy JS chunk. Webpack can renumber it
// independently of the pinned URL that earlier tabs still request.
function sharedPlayers(files: readonly string[], shared: readonly string[]) {
  const players = shared.filter(name => lazyScript.test(name));
  check(players.length === 1 && files.includes(players[0]) && !files.includes(previousPlayer.filename),
    'unexpected active player');
  const prefix = players[0].split('.')[0] + '.';
  check(!files.some(name => name !== players[0] && name.startsWith(prefix)), 'ambiguous active player');
  return players;
}

function entry(name: string, data: Buffer): FileRecord {
  return [name, data.length, sha256(data)];
}

function matches(data: Buffer, row: FileRecord) {
  return data.length === row[1] && sha256(data) === row[2];
}

export function restorePlayerBytes(
  source: Buffer,
  currentHost: string,
  previous: {hostname: string; sha256: string},
): Buffer | null {
  if (!currentHost || currentHost === previous.hostname) return null;
  const token = Buffer.from(JSON.stringify(currentHost));
  const start = source.indexOf(token);
  if (start < 0 || start !== source.lastIndexOf(token)) return null;
  const copy = Buffer.concat([
    source.subarray(0, start),
    Buffer.from(JSON.stringify(previous.hostname)),
    source.subarray(start + token.length),
  ]);
  return sha256(copy) === previous.sha256 ? copy : null;
}

// The pinned list is the sole source of prior paths. It contains no media,
// source maps, storage addresses or executable code.
export function previousFiles(text: string): FileRecord[] {
  const rows: FileRecord[] = JSON.parse(text);
  check(Array.isArray(rows) && rows.length === 4228 && recordsHash(rows) === previousPlayer.inventorySha256,
    'previous inventory changed');
  const names = rows.map(row => row[0]);
  check(namesHash(names) === previousPlayer.filenamesSha256 && names.every(name => publicFile.test(name)),
    'previous file list changed');
  check(rows.some(([name, , hash]) => player.test(name) && hash === previousPlayer.sha256),
    'previous player does not match its inventory');
  return rows;
}

// The previous deployment's shared canvas renderer was module 6206. A change
// to that renderer can renumber the import in hundreds of otherwise identical
// lesson scripts. Only reuse a copy that matches a pinned file byte for byte.
export function restoreCanvasImports(
  active: readonly FileRecord[],
  missing: readonly FileRecord[],
  byHash: Map<string, string>,
  read: ReadAsset,
) {
  const previousModule = '6206';
  const wanted = new Map(missing.filter(row => !byHash.has(row[2])).map(row => [row[2], row]));
  const restored = new Map<string, Buffer>();
  if (!wanted.size) return restored;
  const modules = new Set<string>();
  for (const [name] of active) {
    const match = /^static\/chunks\/(\d+)-[0-9a-f]{16}\.js$/u.exec(name);
    if (!match) continue;
    modules.add(match[1]);
    // Webpack can group the renderer with other modules. Its module ID then
    // differs from the chunk ID. A candidate still needs the pinned byte hash.
    const chunk = read(name).toString('utf8');
    for (const factory of chunk.matchAll(/[,{](\d+):\([\w$]+,[\w$]+,[\w$]+\)=>\{/gu)) {
      modules.add(factory[1]);
    }
  }
  modules.delete(previousModule);
  for (const [name] of active) {
    if (!lazyScript.test(name)) continue;
    const source = read(name).toString('utf8');
    for (const id of modules) {
      const argument = '(' + id + ')';
      if (!source.includes(argument)) continue;
      const copy = Buffer.from(source.replaceAll(argument, '(' + previousModule + ')'));
      const row = wanted.get(sha256(copy));
      if (row && copy.length === row[1]) {
        restored.set(row[0], copy);
        byHash.set(row[2], row[0]);
      }
    }
  }
  return restored;
}

async function fetchOriginal(row: FileRecord) {
  const [name, size] = row;
  const url = 'https://www.helpmath.ai/_next/' + name + '?dpl=dpl_3ffrVhjMqdMVukHVJHLm3DHhQ1j8';
  const response = await fetch(url, {credentials: 'omit', redirect: 'error', signal: AbortSignal.timeout(15000)});
  const type = response.headers.get('content-type')?.split(';')[0] ?? '';
  check(response.url === url && !response.redirected && response.status === 200 && response.body &&
    (name.endsWith('.css') ? type === 'text/css' : /^(?:application|text)\/javascript$/u.test(type)),
    'prior public file unavailable');
  const reader = response.body.getReader();
  const result = Buffer.alloc(size);
  let offset = 0;
  try {
    for (;;) {
      const {value, done} = await reader.read();
      if (done) break;
      check(offset + value.byteLength <= size, 'prior file is too large');
      result.set(value, offset);
      offset += value.byteLength;
    }
  } finally {
    await reader.cancel().catch(() => undefined);
  }
  check(offset === size && matches(result, row), 'prior public file changed');
  return result;
}

export function retentionPlan(prior: readonly FileRecord[], active: readonly FileRecord[]) {
  const byName = new Map(active.map(row => [row[0], row]));
  const byHash = new Map(active.map(row => [row[2], row[0]]));
  const missing: FileRecord[] = [];
  for (const row of prior) {
    const next = byName.get(row[0]);
    if (!next) missing.push(row);
    else check(next[1] === row[1] && next[2] === row[2], 'same path has different bytes');
  }
  return {missing, byHash};
}

function checkBudget(rows: readonly FileRecord[]) {
  check(rows.length <= 64 && rows.reduce((total, row) => total + row[1], 0) <= 8388608,
    'unexpected volume of changed files');
}

// Split only explicitly pinned net additions or retirements from ordinary
// hashed replacements. Never infer permission from the generated manifest.
export function classroomChanges(
  prior: readonly FileRecord[],
  active: readonly FileRecord[],
  reviewed: ReviewedFileDelta = {added: [], retired: []},
) {
  const delta = active.length - prior.length;
  check(reviewed.added.length === Math.max(0, delta) && reviewed.retired.length === Math.max(0, -delta),
    'unexpected net file count');
  const old = new Set(prior.map(row => row[0]));
  const live = new Set(active.map(row => row[0]));
  const addedNames = new Set(reviewed.added.map(row => row[0]));
  const retiredNames = new Set(reviewed.retired);
  const additions = active.filter(row => addedNames.has(row[0]) && !old.has(row[0]));
  const retired: number[] = [];
  const removed: number[] = [];
  prior.forEach(([name], i) => {
    if (live.has(name)) return;
    if (retiredNames.has(name)) retired.push(i);
    else removed.push(i);
  });
  check(additions.every(([name, size]) => publicFile.test(name) && !player.test(name) && size > 0) &&
    recordsHash(additions) === recordsHash(reviewed.added), 'unexpected added files');
  check(retired.length === reviewed.retired.length && !retiredNames.has(previousPlayer.filename),
    'unexpected retired files');
  checkBudget(additions);
  checkBudget(retired.map(i => prior[i]));

  // Existing readers use the old inventory index to recover reused bytes.
  const bytes = new Map(prior.map((row, i) => [row[2], i]));
  const replacements = active.filter(row => !old.has(row[0]) && !addedNames.has(row[0]));
  check(replacements.length === removed.length, 'unbalanced changes');
  const changes = replacements.map(([name, size, hash], i) =>
    bytes.has(hash) ? [removed[i], name, bytes.get(hash)] : [removed[i], name, size, hash]);
  return {changes, additions, retired};
}

// Match bytes irrespective of chunk number. A numeric ID can refer to a
// different lesson in another build, even if the sets of IDs are identical.
export async function retainPreviousFiles(
  priorText: string,
  files: readonly string[],
  shared: readonly string[],
  host: string,
  read: ReadAsset,
  emit: (name: string, bytes: Buffer) => void,
  reviewed?: ReviewedFileDelta,
) {
  const prior = previousFiles(priorText);
  const expectedCount = prior.length + (reviewed?.added.length ?? 0) - (reviewed?.retired.length ?? 0);
  check(files.length === expectedCount &&
    files.every((f, i) => typeof f === 'string' && publicFile.test(f) && (i === 0 || files[i - 1] < f)),
    'invalid active file list');
  const players = sharedPlayers(files, shared);
  const active = files.map(name => entry(name, read(name)));
  const {missing, byHash} = retentionPlan(prior, active);
  const delta = classroomChanges(prior, active, reviewed);
  check(!delta.additions.some(([name]) => shared.includes(name)), 'unexpected shared addition');
  // An earlier tab must get the earlier program, even when Webpack renumbers
  // dependencies. Request only the pinned public files unavailable locally.
  const restoredImports = restoreCanvasImports(active, missing, byHash, read);
  const different = missing.filter(row => !byHash.has(row[2]));
  checkBudget(different);
  const current = read(players[0]);
  const token = Buffer.from(JSON.stringify(host));
  check(host && host !== previousPlayer.hostname && current.indexOf(token) >= 0 &&
    current.indexOf(token) === current.lastIndexOf(token) && !current.includes(previousPlayer.hostname),
    'active player hostname is not unique');
  const restored = restorePlayerBytes(current, host, previousPlayer);
  let fetched = 0;
  for (const row of missing) {
    const source = byHash.get(row[2]);
    let bytes = source ? restoredImports.get(source) ?? read(source) : null;
    if (!bytes && row[0] === previousPlayer.filename) bytes = restored;
    if (!bytes) {
      bytes = await fetchOriginal(row);
      fetched++;
    }
    check(matches(bytes, row), 'could not recover exact previous bytes');
    emit(row[0], bytes);
  }
  return {active, prior, delta, fetched, hostnameOnly: restored !== null,
    manifestSha256: sha256(read('react-loadable-manifest.json'))};
}

// The build-event reader pages by millisecond. Separate large reports into
// short bursts so a single timestamp cannot swallow a page of differences.
async function batches(label: string, rows: readonly unknown[]) {
  for (let i = 0; i < rows.length; i += 8) {
    if (i && i % 96 === 0) await new Promise<void>(resume => setTimeout(resume, 15));
    console.info('Classroom ' + label + ' ' + i / 8 + ': ' + JSON.stringify(rows.slice(i, i + 8)));
  }
}

// Read back the actual output. A complete old inventory alone cannot prove
// that the current manifest and its 44 openings still select the new files.
export function verifyClassroomOutput(
  output: string,
  snapshot: Awaited<ReturnType<typeof retainPreviousFiles>>,
  playerFor: (moduleCode: string, lessonNumber: number) => string,
) {
  const loader = readFileSync(join(output, 'react-loadable-manifest.json'));
  check(sha256(loader) === snapshot.manifestSha256, 'import mapping changed during emit');
  const manifest: Record<string, {files: string[]}> = JSON.parse(loader.toString('utf8'));
  const files = [...new Set(Object.values(manifest).flatMap(row => row.files))].sort();
  const old = snapshot.prior.map(row => row[0]);
  const priorSet = new Set(old);
  const live = new Set(files);
  const common = files.filter(name => priorSet.has(name));
  const available = [...new Set([...old, ...files])].sort();
  check(files.length === snapshot.active.length && files.every((name, i) => name === snapshot.active[i][0]),
    'active manifest changed during emit');
  const onDisk = available.map(name => {
    const path = join(output, name);
    check(lstatSync(path).isFile(), 'expected a regular file');
    return entry(name, readFileSync(path));
  });
  const retained = onDisk.filter(row => priorSet.has(row[0]));
  const active = onDisk.filter(row => live.has(row[0]));
  check(recordsHash(retained) === previousPlayer.inventorySha256 &&
    recordsHash(active) === recordsHash(snapshot.active), 'emitted bytes do not match');

  const scripts: {common: string[]; courses: Record<string, string[]>} =
    JSON.parse(readFileSync(join(output, 'g678-core-scripts.json'), 'utf8'));
  const [playerName] = sharedPlayers(files, scripts.common);
  const programs: Record<string, string[]> =
    JSON.parse(readFileSync(join(output, 'g678-opening-programs.json'), 'utf8'));
  check(Object.keys(programs).length === 44, 'incorrect opening program count');
  const current = active.find(row => row[0] === playerName);
  check(current && !live.has(previousPlayer.filename), 'invalid emitted player');
  const {changes, additions, retired} = snapshot.delta;
  const extra = new Set(additions.map(row => row[0]));
  const openings = Object.keys(scripts.courses).sort().map(id => {
    const links = [...scripts.common, ...scripts.courses[id]];
    check(/^shared-(?:alg001|dat001|geo001|nms002)-l\d{2}-p001$/u.test(id), 'invalid opening id');
    const [, code, lesson] = id.split('-');
    const page = manifest['../../packages/demos/src/registry.openings.generated.ts -> ./modules/' + id];
    const branch = manifest['components/g678/course-players.tsx -> ./' + playerFor(code, Number(lesson.slice(1)))];
    const program = programs[id];
    check(page?.files.length === 1 && branch?.files.length === 6 && program?.length === 2 &&
      /^static\/chunks\/app\/\[locale\]\/courses\/shared\/\[lesson\]\/\[moduleLesson\]\/page-[a-f0-9]{16}\.js$/u.test(program[0]) &&
      links.includes(program[0]) &&
      JSON.stringify(program.slice(1)) === JSON.stringify(page.files) &&
      branch.files.includes(playerName) &&
      [...branch.files, ...page.files].every(name => links.includes(name)), 'opening does not match its import');
    const indices = links.filter(name => live.has(name)).map(name => files.indexOf(name)).sort((a, b) => a - b);
    check(links.length === 14 && new Set(links).size === 14 && indices.length === 7 &&
      links.includes(current[0]) && !links.some(name => extra.has(name) || (priorSet.has(name) && !live.has(name))),
      'invalid opening scripts');
    return [id, indices];
  });
  check(openings.length === 44, 'incomplete opening scripts');

  console.info('Classroom common URLs: ' + common.length + ' SHA-256 ' + namesHash(common));
  console.info('Classroom current player: ' + current[0] + ' SHA-256 ' + current[2]);
  console.info('Classroom previous player: ' + previousPlayer.filename + ' SHA-256 ' + previousPlayer.sha256);
  console.info('Classroom retained URLs: ' + old.length + ' SHA-256 ' + namesHash(old));
  console.info('Classroom available URLs: ' + available.length + ' SHA-256 ' + namesHash(available));
  console.info('Classroom active bytes: ' + active.length + ' SHA-256 ' + recordsHash(active));
  console.info('Classroom retained bytes: ' + retained.length + ' SHA-256 ' + recordsHash(retained));
  console.info('Classroom available bytes: ' + onDisk.length + ' SHA-256 ' + recordsHash(onDisk));
  console.info('Classroom original reads: ' + snapshot.fetched + ' hostnameOnly ' + snapshot.hostnameOnly);
  return batches('changes', changes)
    .then(() => batches('additions', additions))
    .then(() => batches('retirements', retired))
    .then(() => batches('openings', openings));
}

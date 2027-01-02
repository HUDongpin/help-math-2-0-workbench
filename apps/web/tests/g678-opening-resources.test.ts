import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {coreScriptLinks, openingMediaIndex, openingResources, openingScripts} from '../lib/g678-opening-resources';
import {classroomChanges, previousFiles, previousPlayer, restorePlayerBytes, retainPreviousFiles, retentionPlan} from '../lib/g678-previous-player';
import {hfrAssetRequest} from '../lib/hfr-local-access';
import {restoreCanvasImports} from '../lib/g678-previous-player';

const manifest = JSON.parse(readFileSync(new URL('../.g678-preview-inputs/assets/MANIFEST.json', import.meta.url), 'utf8'));
const courses = JSON.parse(readFileSync(new URL('../.g678-preview-inputs/REGISTERED-COURSES.json', import.meta.url), 'utf8'));
const media = openingMediaIndex(manifest);

test('early response links contain only shared dependencies and the active opening scripts', () => {
  const id = 'shared-nms002-l01-p001';
  const other = 'shared-geo001-l03-p001';
  const file = 'static/chunks/45410.a4d84f261444bf7d.js';
  const player = 'static/chunks/72107.b7bb319559fb89db.js';
  const entry = 'static/chunks/app/[locale]/courses/shared/[lesson]/[moduleLesson]/page-abc.js';
  const opening = 'static/chunks/123.abc.js';
  const manifest = {common: [file], courses: {[id]: [file, player, entry, opening], [other]: ['static/chunks/456.def.js']}};
  const link = coreScriptLinks(id, manifest, '?dpl=active');
  assert.deepEqual([...link.matchAll(/<([^>]+)>; rel=preload; as=script/gu)].map(match => match[1]), [
    '/_next/' + file + '?dpl=active',
    '/_next/' + player + '?dpl=active',
    '/_next/static/chunks/app/%5Blocale%5D/courses/shared/%5Blesson%5D/%5BmoduleLesson%5D/page-abc.js?dpl=active',
    '/_next/' + opening + '?dpl=active',
  ]);
  assert.equal(coreScriptLinks('shared-nms002-l01-p002', manifest), '');
  assert.equal(coreScriptLinks('shared-nms002-l02-p001', manifest), '');
  for (const invalid of ['../other.js', 'https://other.invalid/a.js', 'static/chunks/file.mp3',
    'static/chunks/a.b.js?private=1', 'static/chunks/a.b.js\r\nx: 1', '/flash-assets/index.js']) {
    assert.equal(coreScriptLinks(id, {common: [file], courses: {[id]: [invalid]}}), '');
  }
  assert.equal(coreScriptLinks(id, {}, ''), '');
  assert.equal(coreScriptLinks(id, {
    common: Array.from({length: 16}, (_, i) => 'static/chunks/' + i + '.abc.js'),
    courses: {[id]: [player]},
  }), '');
  assert.equal(coreScriptLinks(id, {
    common: ['static/chunks/' + 'z'.repeat(2048) + '.abc.js'],
    courses: {[id]: [player]},
  }), '');
});

test('the shared document can announce its exact locale scripts with deployment queries', () => {
  const id = 'shared-dat001-l08-p001';
  const suffix = 'a'.repeat(16) + '.js';
  const query = '?dpl=dpl_' + 'a'.repeat(28);
  const common = ['65587', '5861', '46867', '78357', '45410', 'webpack', '87c73c54', '61968', 'main-app']
    .map(name => 'static/chunks/' + name + '-' + suffix);
  const locale = ['layout', 'page'].map(name => 'static/chunks/app/[locale]/' + name + '-' + suffix);
  const files = ['static/chunks/95120.' + suffix,
    'static/chunks/app/[locale]/courses/shared/[lesson]/[moduleLesson]/page-' + suffix,
    'static/chunks/36028.' + suffix];
  const courses = {[id]: files};
  const links = coreScriptLinks(id, {common: [...common, ...locale], courses}, query);
  assert(links && Buffer.byteLength(links) <= 2048);
  const urls = [...links.matchAll(/<([^>]+)>/gu)].map(m => m[1]);
  assert.deepEqual(urls, [...common, ...locale, ...files].map(file =>
    '/_next/' + file.split('/').map(encodeURIComponent).join('/') + query));
  for (const invalid of ['not-found-', 'account/page-', 'courses/[grade]/[lesson]/page-', 'layout/../page-', 'settings-']) {
    assert.equal(coreScriptLinks(id, {common: ['static/chunks/app/[locale]/' + invalid + suffix], courses}, query), '');
  }
  assert.equal(coreScriptLinks(id, {common, courses: {[id]: locale}}, query), '');
  assert.equal(coreScriptLinks(id, {common: [null], courses}, query), '');
  assert.deepEqual(openingScripts(id, {[id]: locale}, query), []);
});

test('only the exact opening files are hinted, with the existing same-lesson and audio gates', () => {
  const origin = 'http://127.0.0.1:3467';
  const settings = {NODE_ENV: 'production', HELP_MATH_G678_COMPILED_LOCAL_QA: '1',
    HELP_MATH_G678_LOCAL_PREVIEW: '1', HELP_MATH_G678_LOCAL_PREVIEW_BIND: '127.0.0.1'};
  let data = 0, audio = 0, images = 0;
  for (const lesson of courses.lessons) {
    const id = lesson.descriptor.pages[0].animationId;
    const moduleCode = lesson.moduleCode.toLowerCase();
    const route = `/courses/shared/${moduleCode}/${lesson.lessonNumber}`;
    const hints = openingResources(id, true, media);
    assert.equal(hints[0].href, `/flash-assets/g678-local/${id}/hfr/${id}.data.json`);
    assert.equal(new Set(hints.map(h => h.href)).size, hints.length);
    for (const hint of hints) {
      const url = new URL(hint.href, origin);
      assert.equal(url.origin, origin);
      assert(!url.search && !url.hash && !url.pathname.includes('objects/'));
      const image = hint.as === 'image';
      for (const prefix of ['', '/es']) {
        const request = new Headers({host: url.host, referer: origin + prefix + route + '?mode=focus',
          'sec-fetch-site': 'same-origin', 'sec-fetch-mode': image ? 'no-cors' : 'cors',
          'sec-fetch-dest': image ? 'image' : 'empty'});
        const bound = hfrAssetRequest(url, request, 'GET', settings);
        assert.equal(bound?.animationId, id, hint.href);
        assert(manifest.assets[id + '/' + bound?.resource]);
        request.set('referer', origin + prefix + '/courses/shared/' + moduleCode + '/' + (lesson.lessonNumber === 1 ? 2 : 1));
        assert.equal(hfrAssetRequest(url, request, 'GET', settings), null);
      }
      if (image) images++; else if (url.pathname.endsWith('.json')) data++; else audio++;
    }
    assert(!openingResources(id, false, media).some(h => h.href.endsWith('.mp3')));
    assert.deepEqual(openingResources(lesson.descriptor.pages[1].animationId, true, media), []);
  }
  assert.deepEqual([data, audio, images], [44, 42, 24]);
  assert.deepEqual(openingResources('course-g03-l01-ir-001', true, media), []);
  assert.deepEqual(openingResources('../other', true, media), []);
  assert(!JSON.stringify(media).includes('objects/'));
});

test('only the admitted opening program is preloaded, with the active deployment query', () => {
  const id = 'shared-nms002-l01-p001';
  const route = 'static/chunks/app/[locale]/courses/shared/[lesson]/[moduleLesson]/page-abc.js';
  const manifest = {
    [id]: [route, 'static/chunks/123.abc.js', 'static/chunks/../other.js', 'https://other.invalid/file.js'],
    'shared-nms002-l01-p002': ['static/chunks/456.js'],
  };
  assert.deepEqual(openingScripts(id, manifest, '?dpl=active'), [
    {as: 'script', href: '/_next/static/chunks/app/%5Blocale%5D/courses/shared/%5Blesson%5D/%5BmoduleLesson%5D/page-abc.js?dpl=active'},
    {as: 'script', href: '/_next/static/chunks/123.abc.js?dpl=active'},
  ]);
  assert.deepEqual(openingScripts('shared-nms002-l01-p002', manifest, ''), []);
  assert.deepEqual(openingScripts('shared-nms002-l02-p001', manifest, ''), []);
});

test('an old classroom retains exactly its own player bytes without changing the active player', () => {
  const previous = Buffer.from('const host="old.example";');
  const input = Buffer.from('const host="current.example";');
  const pin = {hostname: 'old.example', sha256: createHash('sha256').update(previous).digest('hex')};
  const copy = restorePlayerBytes(input, 'current.example', pin);
  assert.deepEqual(copy, previous);
  assert.equal(input.toString(), 'const host="current.example";');
  assert.equal(restorePlayerBytes(input, 'old.example', pin), null);
  assert.equal(restorePlayerBytes(input, 'other.example', pin), null);
  assert.equal(restorePlayerBytes(Buffer.concat([input, input]), 'current.example', pin), null);
  assert.equal(restorePlayerBytes(Buffer.concat([input, Buffer.from(' ')]), 'current.example', pin), null);
  assert.equal(restorePlayerBytes(input, 'current.example', {...pin, sha256: '0'.repeat(64)}), null);
});

const oldInventory = readFileSync(new URL('../lib/g678-prior-files.json', import.meta.url), 'utf8');

test('the production retention list contains only the verified public script and CSS files', () => {
  const rows = previousFiles(oldInventory);
  const names = rows.map(row => row[0]);
  assert.equal(rows.length, 4228);
  assert.deepEqual(names, [...new Set(names)].sort());
  assert.equal(names.filter(name => name.endsWith('.css')).length, 1);
  assert.equal(names.filter(name => name.endsWith('.js')).length, 4227);
  assert(rows.every(([, size, hash]) => Number.isSafeInteger(size) && size > 0 && /^[0-9a-f]{64}$/u.test(hash)));
  assert.deepEqual(rows.find(([name]) => name === previousPlayer.filename),
    [previousPlayer.filename, 866568, previousPlayer.sha256]);
  assert.throws(() => previousFiles(oldInventory.replace(previousPlayer.filename, '../private.js')));
  assert.throws(() => previousFiles(oldInventory.replace(previousPlayer.sha256, '0'.repeat(64))));
});

test('renumbered lessons reuse only verified bytes and same-path collisions fail closed', () => {
  const [a, b, c] = previousFiles(oldInventory);
  const moved = [b[0].replace(/[0-9a-f]{16}\.js$/u, '0123456789abcdef.js'), a[1], a[2]] as const;
  const {missing, byHash} = retentionPlan([a, b, c], [moved, c]);
  assert.deepEqual(missing, [a, b]);
  assert.equal(byHash.get(a[2]), moved[0]);
  assert(!byHash.has(b[2]));
  assert.throws(() => retentionPlan([a], [[a[0], a[1], b[2]]]), /same path/u);
  assert.throws(() => retentionPlan([b], [[b[0], b[1] + 1, b[2]]]), /same path/u);
});

test('renumbered canvas imports recover only exact archived bytes', () => {
  const canvas = 'static/chunks/41656-7a7f419e512142fe.js';
  const lesson = 'static/chunks/10029.0123456789abcdef.js';
  const previous = 'static/chunks/10029.33891d35c9d5516d.js';
  const source = Buffer.from('const canvas=t(41656);');
  const old = Buffer.from('const canvas=t(6206);');
  const hash = createHash('sha256').update(old).digest('hex');
  const active = [[canvas, 1, ''], [lesson, source.length, '']] as const;
  const plan = retentionPlan([[previous, old.length, hash]], active);
  const restored = restoreCanvasImports(active, plan.missing, plan.byHash, () => source);
  assert.deepEqual(restored.get(previous), old);
  assert.equal(plan.byHash.get(hash), previous);
  assert.equal(source.toString(), 'const canvas=t(41656);');
  for (const row of [[previous, old.length + 1, hash], [previous, old.length, '0'.repeat(64)]] as const) {
    const invalid = retentionPlan([row], active);
    assert.equal(restoreCanvasImports(active, invalid.missing, invalid.byHash, () => source).size, 0);
    assert(!invalid.byHash.has(row[2]));
  }
});

test('a shared chunk may register its canvas renderer under a different module number', () => {
  const chunk = 'static/chunks/2837-e3884092ddd81909.js';
  const script = 'static/chunks/10029.0123456789abcdef.js';
  const previous = 'static/chunks/10029.33891d35c9d5516d.js';
  const header = Buffer.from('(self.webpackChunk_N_E=self.webpackChunk_N_E||[]).push([[2837],{4802:(e,a,s)=>{},25218:(e,a,s)=>{}}]);');
  const archived = Buffer.from('const canvas=t(6206);');
  const hash = createHash('sha256').update(archived).digest('hex');
  for (const suffix of ['', 'unexpected()']) {
    const lesson = Buffer.from('const canvas=t(25218);' + suffix);
    const active = [[chunk, header.length, ''], [script, lesson.length, '']] as const;
    const plan = retentionPlan([[previous, archived.length, hash]], active);
    const restored = restoreCanvasImports(active, plan.missing, plan.byHash, name => name === chunk ? header : lesson);
    assert.deepEqual(restored.get(previous), suffix ? undefined : archived);
    assert.equal(plan.byHash.has(hash), !suffix);
  }
});

test('retention follows the renumbered shared player among other lazy chunks', async () => {
  const files = previousFiles(oldInventory).map(row => row[0]);
  const player = 'static/chunks/83712.9a76950aeea6118f.js';
  const other = 'static/chunks/95120.b7f65b986ca0a94d.js';
  const remaining = files.slice(1).filter(name => name !== previousPlayer.filename);
  const active = [player, other, ...remaining].sort();
  const shared = ['static/chunks/17300-36f4751925b0e1e4.js', player];
  const unexpected = (): never => { throw new Error('unexpected access'); };
  // A renumbered player must pass selection and reach the byte checks.
  await assert.rejects(retainPreviousFiles(oldInventory, active, shared, 'new.example', () => Buffer.alloc(0), unexpected),
    /same path has different bytes/u);
  for (const invalid of [[], [player, other]]) {
    await assert.rejects(retainPreviousFiles(oldInventory, active, invalid, 'new.example', unexpected, unexpected),
      /unexpected active player/u);
  }
});

test('active lazy files accept an 8-hex webpack chunk id and reject unsafe names', async () => {
  const files = previousFiles(oldInventory).map(row => row[0]);
  const pinned = 'static/chunks/cfdfcc00.ad9184456ae8e01c.js';
  const observed = 'static/chunks/db261188.56c9d5ea1fa4301b.js';
  const player = 'static/chunks/83712.9a76950aeea6118f.js';
  const other = 'static/chunks/95120.b7f65b986ca0a94d.js';
  const remaining = files.slice(1).filter(name => name !== previousPlayer.filename && name !== pinned);
  const active = [player, other, observed, ...remaining].sort();
  const shared = ['static/chunks/17300-36f4751925b0e1e4.js', player];
  const unexpected = (): never => { throw new Error('unexpected access'); };
  assert.equal(active.length, 4228);
  assert(active.includes(observed) && !active.includes(pinned));
  // The renamed 8-hex chunk must pass the file-list gate and reach byte checks.
  await assert.rejects(retainPreviousFiles(oldInventory, active, shared, 'new.example', () => Buffer.alloc(0), unexpected),
    /same path has different bytes/u);
  for (const invalid of [
    'static/chunks/db26118.56c9d5ea1fa4301b.js',
    'static/chunks/db261188a.56c9d5ea1fa4301b.js',
    'static/chunks/DB261188.56c9d5ea1fa4301b.js',
    'static/chunks/db261188.56c9d5ea1fa4301.js',
    'static/chunks/framework.56c9d5ea1fa4301b.js',
    'static/chunks/../db261188.56c9d5ea1fa4301b.js',
    'static/chunks/db261188.56c9d5ea1fa4301b.js.map',
  ]) {
    const list = active.map(name => name === observed ? invalid : name).sort();
    await assert.rejects(retainPreviousFiles(oldInventory, list, shared, 'new.example', unexpected, unexpected),
      /invalid active file list/u);
  }
});

test('retention refuses a missing, ambiguous, occupied or unrelated player before reading bytes', async () => {
  const files = previousFiles(oldInventory).map(row => row[0]);
  const one = 'static/chunks/45410.0101010101010101.js';
  const two = 'static/chunks/45410.0202020202020202.js';
  const active = files.map(name => name === previousPlayer.filename ? one : name).sort();
  const unexpected = (): never => { throw new Error('unexpected access'); };
  for (const list of [[], [one], files, active.slice(1), [...active, one], [two, ...active.slice(1)].sort(),
    ['../escape.js', ...active.slice(1)], ['static/chunks/a.mp3', ...active.slice(1)]]) {
    await assert.rejects(retainPreviousFiles(oldInventory, list, [one], 'new.example', unexpected, unexpected),
      /Classroom retention ineligible/u);
  }
  await assert.rejects(retainPreviousFiles(oldInventory, active, [two], 'new.example', unexpected, unexpected),
    /unexpected active player/u);
  const extra = ['static/chunks/101.0000000000000000.js', 1, 'a'.repeat(64)] as const;
  const reviewed = {added: [extra], retired: []};
  for (const list of [active, [...active, extra[0], extra[0]].sort(), [...active, '../private.js'].sort()]) {
    await assert.rejects(retainPreviousFiles(oldInventory, list, [one], 'new.example', unexpected, unexpected, reviewed),
      /invalid active file list/u);
  }
});

test('net additions require an exact path, byte length and hash separate from replacements', () => {
  const [a, b] = previousFiles(oldInventory);
  const moved = ['static/chunks/101.0000000000000000.js', a[1], a[2]] as const;
  const extra = ['static/chunks/102.0000000000000000.js', 42, 'a'.repeat(64)] as const;
  const active = [b, moved, extra];
  const reviewed = {added: [extra], retired: []};
  const changes = [[0, moved[0], 0]];
  assert.deepEqual(classroomChanges([a, b], [b, moved]), {changes, additions: [], retired: []});
  assert.deepEqual(classroomChanges([a, b], active, reviewed), {changes, additions: [extra], retired: []});
  assert.throws(() => classroomChanges([a, b], active), /net file count/);
  assert.throws(() => classroomChanges([a, b], [b, moved], reviewed), /net file count/);
  assert.throws(() => classroomChanges([a, b], active, {added: [extra, moved], retired: [a[0]]}), /net file count/);
  for (const row of [a, b, [extra[0], 43, extra[2]], [extra[0], 42, 'b'.repeat(64)]] as const) {
    assert.throws(() => classroomChanges([a, b], active, {added: [row], retired: []}), /added files/);
  }
  const another = ['static/chunks/103.0000000000000000.js', 42, extra[2]] as const;
  assert.throws(() => classroomChanges([a, b], [b, moved, another], reviewed), /added files/);
  assert.throws(() => classroomChanges([a, b], [...active, another], {added: [extra, extra], retired: []}), /added files/);
});

test('retirement leaves original bytes in the recovery plan and cannot exempt either player', () => {
  const old = previousFiles(oldInventory);
  const [a, b, c] = old;
  const player = old.find(row => row[0] === previousPlayer.filename)!;
  const replacement = ['static/chunks/105.0000000000000000.js', 7, 'a'.repeat(64)] as const;
  const prior = [a, b, c], active = [b, replacement];
  assert.deepEqual(classroomChanges(prior, active, {added: [], retired: [a[0]]}), {
    changes: [[2, ...replacement]], additions: [], retired: [0],
  });
  assert.deepEqual(retentionPlan(prior, active).missing, [a, c]);
  assert.throws(() => classroomChanges(prior, active), /net file count/);
  for (const name of [b[0], 'unknown']) {
    assert.throws(() => classroomChanges(prior, active, {added: [], retired: [name]}), /retired files/);
  }
  assert.throws(() => classroomChanges([player], [], {added: [], retired: [player[0]]}), /retired files/);
  assert.throws(() => classroomChanges([], [player], {added: [player], retired: []}), /added files/);
});

test('reviewed net changes preserve file count and byte budgets', () => {
  const prior = previousFiles(oldInventory);
  const tooMany = prior.slice(0, 65);
  const tooLarge = [[prior[0][0], 8388609, prior[0][2]]] as const;
  for (const files of [tooMany, tooLarge]) {
    assert.throws(() => classroomChanges([], files, {added: files, retired: []}), /volume of changed files/);
    assert.throws(() => classroomChanges(files, [], {added: [], retired: files.map(row => row[0])}), /volume of changed files/);
  }
});

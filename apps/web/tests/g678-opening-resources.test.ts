import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {coreScriptLinks, openingMediaIndex, openingResources, openingScripts} from '../lib/g678-opening-resources';
import {previousFiles, previousPlayer, restorePlayerBytes, retainPreviousFiles, retentionPlan} from '../lib/g678-previous-player';
import {hfrAssetRequest} from '../lib/hfr-local-access';
import {emitOpeningBrotli, openingBrotliRoutes} from '../lib/g678-opening-brotli';
import {brotliCompressSync, constants} from 'node:zlib';
import {createRequire} from 'node:module';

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
});

test('opening compression keeps the original script paths and only encodes eligible public chunks', () => {
  const file = (stem: string) => 'static/chunks/' + stem + '0123456789abcdef.js';
  const common = ['65587-', '5861-', '46867-', '78357-', 'webpack-', '87c73c54-', '61968-', '45410.'].map(file);
  const extras = ['flash-assets/g678-local/private.js', file('main-app-'), file('123-'), 'static/chunks/../a.js'];
  const original = Buffer.from('const publicLesson = 5;\n'.repeat(200));
  const outputs = new Map<string, Buffer>();
  const emit = (name: string, bytes: Buffer) => outputs.set(name, bytes);
  const old = [previousPlayer.filename, 'static/chunks/45410.6e194c884152aad2.js'];
  emitOpeningBrotli([...common, ...extras], [...old, ...extras], () => original, emit);
  assert.deepEqual([...outputs.keys()], [...common, ...old].map(name => name + '.br'));
  for (const value of outputs.values()) {
    assert.deepEqual(value, brotliCompressSync(original, {params: {
      [constants.BROTLI_PARAM_MODE]: constants.BROTLI_MODE_TEXT,
      [constants.BROTLI_PARAM_QUALITY]: 11,
    }}));
  }
  assert.throws(() => emitOpeningBrotli(common.slice(1), [], () => original, emit), /eight shared scripts/u);
  assert.throws(() => emitOpeningBrotli(common, [], () => Buffer.alloc(0), emit), /Invalid opening script/u);
});

test('Brotli routing and response headers agree for browser encodings and fallbacks', () => {
  const require = createRequire(import.meta.url);
  const {pathToRegexp} = require('next/dist/compiled/path-to-regexp');
  const {matchHas} = require('next/dist/shared/lib/router/utils/prepare-destination');
  const {headers, rewrite} = openingBrotliRoutes('static/chunks/45410.0123456789abcdef.js');
  const {source, has, missing} = rewrite;
  const route = pathToRegexp(source, [], {delimiter: '/', strict: true, sensitive: true});
  assert(route.test('/_next/static/chunks/45410.0123456789abcdef.js'));
  for (const path of [
    '/flash-assets/g678-local/45410.0123456789abcdef.js',
    '/_next/static/chunks/45410.0123456789abcdef.js.br',
    '/_next/static/chunks/45410.0123456789abcdef.mp3',
    '/_next/static/chunks/45410.0123456789abcdef.js.map',
    '/_next/static/chunks/12345.0123456789abcdef.js',
    '/_next/static/chunks/45410.0000000000000000.js',
  ]) assert(!route.test(path));
  assert.equal(rewrite.destination, source + '.br');
  assert.equal(headers[1].source, source);
  assert.deepEqual(headers[1].has, has);
  assert.deepEqual(headers[1].missing, missing);
  assert(headers[0].headers.some(h => h.key === 'Vary' && h.value === 'Accept-Encoding'));
  const matches = (encoding: string, range?: string) =>
    Boolean(matchHas({headers: {'accept-encoding': encoding, range}}, {}, has, missing));
  for (const encoding of ['br', 'gzip, deflate, br, zstd', 'gzip, br', 'BR']) {
    assert(matches(encoding));
    assert(!matches(encoding, 'bytes=0-63'));
  }
  for (const encoding of ['', 'identity', 'gzip', 'br;q=0', 'gzip,br;q=0.0', 'xbr', 'br, br;q=0']) {
    assert(!matches(encoding));
  }
});

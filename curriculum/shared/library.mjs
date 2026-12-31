// Read-only projection. Keys address source placements, never a grade-specific copy.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';

export const root = resolve(import.meta.dirname, '../..');
export const sha = data => createHash('sha256').update(data).digest('hex');
export const pad = (n, length = 3) => String(n).padStart(length, '0');

export function read(path, hash) {
  const data = readFileSync(resolve(root, path));
  if (hash) assert.equal(sha(data), hash, 'Input changed. Reconcile ' + path);
  return data.toString('utf8');
}
export const json = (path, hash) => JSON.parse(read(path, hash));

export function rows(path, columns, hash) {
  const [header, ...lines] = read(path, hash).trimEnd().split(/\r?\n/);
  const keys = columns.split(' ');
  assert.equal(header, keys.join('\t'), 'Header in ' + path);
  return lines.map((line, index) => {
    const fields = line.split('\t');
    assert(fields.length === keys.length && fields.every(v => v.trim() && v.trim() === v),
      path + ' line ' + (index + 2) + ' must have ' + keys.length + ' non-empty fields');
    return Object.fromEntries(keys.map((key, i) => [key, fields[i]]));
  });
}

function add(map, key, item) {
  assert(key && !map.has(key), 'Missing or duplicate identity ' + key);
  map.set(key, item);
}

// Every active position comes from the lesson and animation catalogs. The
// supplement marks the 350 paths added after the first screening.
function elementaryLessons() {
  const lessons = new Map(json('catalog/lessons.json').lessons.map(l => [l.path, {
    id: 'g' + pad(l.grade, 2) + '-l' + pad(l.lesson, 2),
    label: 'G' + l.grade + ' L' + l.lesson, title: l.titleDisplay, xmlHash: l.sha256,
    count: l.pageReferenceCount, pages: [],
  }]));
  const extra = new Map();
  for (const record of rows('curriculum/shared/elementary-supplement.tsv', 'ref animationId sha256',
    '33f156d075cebe8fb4001d61104ed4ab2779965ec0178e3e266cf8fd4c0e3e35')) {
    add(extra, record.ref, record);
  }
  for (const {references, source, classification: c, animationId} of json('catalog/animations.json').animations) {
    for (const ref of references.courseXml) {
      assert.equal(ref.expectedPath, source.path);
      const lesson = lessons.get(ref.sourceXmlPath);
      assert(lesson && source.path.startsWith(ref.sourceXmlPath.slice(0, -9) + c.section.code + '/'),
        'Section mismatch ' + source.path);
      const added = extra.get(source.path);
      if (added) {
        assert.deepEqual([animationId, source.sha256], [added.animationId, added.sha256], source.path);
        extra.delete(source.path);
      }
      const n = ref.occurrence;
      lesson.pages.push({
        id: lesson.id + '-placement-' + pad(n), ordinal: n, animationId, hash: source.sha256,
        section: c.section.code, title: added ? c.titleEnglish : c.titleDisplay, ref: source.path, origin: added ? 'g35' : 'catalog',
      });
    }
  }
  assert.equal(extra.size, 0, 'Supplementary pages missing from the catalog');
  for (const lesson of lessons.values()) lesson.pages.sort((a, b) => a.ordinal - b.ordinal);
  return [...lessons.values()];
}

// The middle grades use the same course list as the lesson player.
function middleLessons() {
  const {lessons} = json('apps/web/.g678-preview-inputs/REGISTERED-COURSES.json');
  return lessons.map(({descriptor: {course, source, pages}}) => {
    const id = 'shared-' + course.moduleCode.toLowerCase() + '-l' + pad(course.lesson, 2);
    const lesson = {
      id, label: course.moduleCode + ' L' + course.lesson, title: course.labels.en.text,
      xmlHash: source.sourceXmlSha256, count: course.activePageCount,
      pages: pages.map(p => {
        assert(p.placementId.startsWith(id + '-p') && p.source.assetId.startsWith('swf-'), p.placementId);
        return {id: p.placementId, ordinal: p.globalPageOrdinal, animationId: p.animationId,
          hash: p.source.assetId.slice(4), section: p.sectionCode, title: p.labels.en.text.trim(),
          ref: p.placementId, origin: 'shared'};
      }),
    };
    // Owner decision of 2026-12-12: taught in Grade 7, supplementary in Grade 8.
    if (id === 'shared-dat001-l04') lesson.planning = {primary: 7, supplementary: [8]};
    return lesson;
  });
}

export const itemId = (pageId, number) => pageId + '-q' + pad(number);

export function sharedLibrary() {
  const lessons = new Map(), pages = new Map(), byLabel = new Map(), items = new Map();
  for (const {pages: placements, ...lesson} of [...elementaryLessons(), ...middleLessons()]) {
    add(lessons, lesson.id, lesson);
    assert.equal(placements.length, lesson.count, lesson.id);
    placements.forEach((p, i) => {
      assert.equal(p.ordinal, i + 1, lesson.id);
      assert(/^[0-9a-f]{64}$/.test(p.hash) && p.animationId);
      assert(['IR','RW','VB','IN','TI','GS','TS','FQ'].includes(p.section), p.id);
      const label = lesson.label + ' P' + pad(i + 1);
      const page = {...p, label, lessonId: lesson.id};
      add(pages, p.id, page);
      add(byLabel, label, page);
    });
  }
  assert.deepEqual([lessons.size, pages.size], [73, 4033]);
  // Pin the facts used here rather than whole catalogs, which also change for unrelated reasons.
  assert.equal(sha(JSON.stringify([[...lessons.values()], [...pages.values()]])),
    '298379ef76a099cf069a670477dabfffeed559ca996c8acb5df865f90f4b0673',
    'Lesson or page sources changed. Reconcile the catalogs before updating this value.');

  // A bank's Q number stays stable even when the player draws in random order.
  const elementary = json('curriculum/shared/elementary-banks.json',
    'f88762e1af95af79df7d39eec94572360d28cb41fb46d7e6f15a5295ce41d962');
  function register(page, number, sprite, frame, task) {
    assert(page.section === 'FQ' && Number.isSafeInteger(sprite) && sprite > 0);
    assert(Number.isSafeInteger(frame) && frame === number + 1);
    const id = itemId(page.id, number);
    add(items, id, {id, pageId: page.id, number, sprite, frame, task});
  }
  for (const bank of elementary.banks) {
    const p = byLabel.get(bank.page);
    assert.deepEqual([p.animationId, p.hash, p.ref], [bank.animationId, bank.sha256, bank.ref]);
    for (let n = 1; n <= bank.questionCount; n++) register(p, n, bank.sprite, n + elementary.frameOffset);
  }
  assert.equal(items.size, 759);
  const next = new Map();
  for (const r of rows('curriculum/shared/middle-banks.tsv', 'page sprite first last task',
    '934ffb204fca3df79b4bae87b21c6419806db0a9571c80fbc17978625553a8bd')) {
    const p = pages.get(r.page);
    const first = Number(r.first), last = Number(r.last);
    assert(p?.origin === 'shared' && first === (next.get(r.page) ?? 1) && last >= first, 'Question gap in ' + r.page);
    for (let n = first; n <= last; n++) register(p, n, Number(r.sprite), n + 1, r.task);
    next.set(r.page, last + 1);
  }
  assert.deepEqual([items.size, new Set([...items.values()].map(q => q.pageId)).size], [1870, 73]);

  // Preserve both dated findings and the related positions flagged in their notes.
  // Changes on a separate repair branch do not silently clear this source snapshot.
  const holds = new Map();
  for (const r of rows('curriculum/shared/middle-holds.tsv', 'page question',
    '090b352526a900a5ad3c2ebe01ad914a86986ea7ea9b5362f4dde4d455833598')) {
    const key = r.question === '-' ? r.page : itemId(r.page, r.question);
    assert(items.has(key) || pages.has(key), key);
    add(holds, key, '原件内容待核');
  }
  for (const [key, numbers, reason] of [
    ['NMS002 L6 P039', [0], '税额一律进位与通常按分四舍五入结果不同，舍入规则待核'],
    ['DAT001 L2 P028', [0], '对象94与95把散点数据的相关性解释为因果关系'],
    ['G3 L8 P042', [0], '帮助提示把32杯写为32加仑，原始对象71与72'],
    ['NMS002 L6 P029', [0], '单利术语复核'],
    ['DAT001 L4 P039', [18,19,20], '独立双语修订版本待核'],
    ['DAT001 L1 P056', [22,24], '图表分组待核'],
    ['NMS002 L1 P047', [23], '选项实例名待核'],
    ['NMS002 L2 P064', [23], '选项实例名待核'],
    ['DAT001 L2 P053', [22], '原图学习时长与成绩的标题和年份、电价坐标轴不一致'],
  ]) {
    const p = byLabel.get(key);
    for (const n of numbers) {
      const id = n ? itemId(p.id, n) : p.id;
      assert(n ? items.has(id) : pages.has(id), key);
      add(holds, id, reason);
    }
  }
  return {lessons, pages, byLabel, items, holds};
}

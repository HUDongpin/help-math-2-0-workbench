// Read-only projection. Keys address source placements, never a grade-specific copy.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';

export const root = resolve(import.meta.dirname, '../..');
export const review = 'reports/g678-grade-review-20261219';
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

// Only the missing 350 references need an extra identity. Their XML positions
// and labels come from the same lesson catalog as the other 1,401 placements.
function elementaryLessons() {
  const lessons = new Map(json('catalog/lessons.json',
    '96602f48c3c2089ab90d63262645de267a58522dc2bae57ab3e87745f3547905').lessons.map(l => [l.path, {
    id: 'g' + pad(l.grade, 2) + '-l' + pad(l.lesson, 2),
    label: 'G' + l.grade + ' L' + l.lesson, title: l.titleDisplay, xmlHash: l.sha256,
    count: l.pageReferenceCount, pages: [],
  }]));
  function place(ref, animationId, hash, section, title, origin) {
    const lesson = lessons.get(ref.sourceXmlPath);
    assert(lesson && ref.expectedPath.startsWith(ref.sourceXmlPath.slice(0, -9) + section + '/'),
      'Section mismatch ' + ref.expectedPath);
    const n = ref.occurrence;
    lesson.pages.push({
      id: lesson.id + '-placement-' + pad(n), ordinal: n, animationId, hash, section, title,
      ref: ref.expectedPath, origin,
    });
  }
  const {animations} = json('catalog/animations.json',
    'a34521d38264a4b53351087b5ea2c5b4acdd539453cb6be1caa2f21ce32e3756');
  for (const {references, source, classification: c, animationId} of animations) {
    for (const ref of references.courseXml) {
      assert.equal(ref.expectedPath, source.path);
      place(ref, animationId, source.sha256, c.section.code, c.titleDisplay, 'catalog');
    }
  }
  const extra = new Map();
  for (const record of rows('curriculum/shared/elementary-supplement.tsv', 'ref animationId sha256',
    '33f156d075cebe8fb4001d61104ed4ab2779965ec0178e3e266cf8fd4c0e3e35')) {
    add(extra, record.ref, record);
  }
  const missing = json('catalog/missing-references.json',
    '1e315a35df38ce83cc06e0929b4356d0a132e80ea58a2b5c130c8541fb84fce4');
  for (const entry of missing.course) {
    const asset = extra.get(entry.expectedPath);
    assert(asset && !entry.exists && extra.delete(entry.expectedPath), entry.expectedPath);
    for (const ref of entry.occurrences) {
      assert.equal(ref.expectedPath, asset.ref);
      place(ref, asset.animationId, asset.sha256, ref.section.code, ref.knowledgePoint.titleEnglish, 'g35');
    }
  }
  assert.equal(extra.size, 0);
  for (const lesson of lessons.values()) lesson.pages.sort((a, b) => a.ordinal - b.ordinal);
  return [...lessons.values()];
}

function middleLessons(records) {
  const {lessons} = json('catalog/g678-shared-catalog.v1.json',
    'a1692c2a86c6771dcb104f59195b5bfdd2b5281cceff0aaeb63a3aabcf4a5657');
  const {releases} = json('catalog/g678-page-only-release-manifest.v1.json',
    '3695649f3fb9d508b4d4a3c519597395c41107e978e40a903cbbcea68c8eea2f');
  return lessons.map((l, i) => {
    const id = l.stableLessonKey;
    const r = records.find(x => x.stableLessonKey === id);
    const release = releases[i];
    assert.equal(release.stableLessonKey, id);
    assert.equal(r.xmlSha256, l.sourceXmlSha256);
    assert.equal(r.pageCount, release.members.length);
    const pages = l.pages.map((p, j) => {
      const m = release.members[j];
      assert.equal(p.sourceStatus, 'resolved-canonical');
      assert.deepEqual([p.placementId, p.animationId, p.sourceSha256, p.sectionCode, p.globalOrdinal],
        [m.placementId, m.animationId, m.source.sha256, m.sectionCode, m.ordinal]);
      return {id: p.placementId, ordinal: p.globalOrdinal, animationId: p.animationId,
        hash: p.sourceSha256, section: p.sectionCode, title: p.titleEnglish.trim(),
        ref: p.placementId, origin: 'shared'};
    });
    const lesson = {id, label: l.moduleCode + ' L' + l.lessonNumber, title: l.titleEnglish,
      xmlHash: l.sourceXmlSha256, count: r.pageCount, pages};
    if (r.ownerPlacement) {
      lesson.planning = {primary: r.ownerPlacement.primaryGrade, supplementary: r.ownerPlacement.gradeTags};
    }
    return lesson;
  });
}

export const itemId = (pageId, number) => pageId + '-q' + pad(number);

export function sharedLibrary() {
  const {records} = json(review + '/grade-mapping.reviewed.json',
    'f762eea9f42da3b276478e9980d475d8553e7a9a8ce09175f429ef69b848b614');
  const lessons = new Map(), pages = new Map(), byLabel = new Map(), items = new Map();
  for (const {pages: placements, ...lesson} of [...elementaryLessons(), ...middleLessons(records)]) {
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
  assert.deepEqual(lessons.get('shared-dat001-l04').planning, {primary: 7, supplementary: [8]});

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
  const {groups, findings} = json(review + '/quiz-task-groups.json',
    '87c2b9e19f5f19b2f28ba2edbd5f181234e31c422f6bd0ae3b8b88aaee0b307f');
  for (const group of groups) {
    const p = pages.get(group.placementId);
    assert.equal(p.lessonId, group.lessonId);
    assert.equal(p.ordinal, group.p);
    assert.equal(group.frames.length, group.last - group.first + 1);
    group.frames.forEach((frame, i) => register(p, group.first + i, group.sprite, frame, group.task));
  }
  for (const r of records) {
    for (let n = 1; n <= r.questionPoolSize; n++) assert(items.has(itemId(r.quizPageId, n)));
  }
  assert.deepEqual([items.size, new Set([...items.values()].map(q => q.pageId)).size], [1870, 73]);

  // Preserve both dated findings and the related positions flagged in their notes.
  // Changes on a separate repair branch do not silently clear this source snapshot.
  const holds = new Map();
  for (const f of findings) {
    const key = f.q ? itemId(f.placement, f.q) : f.placement;
    assert(f.q ? items.has(key) : pages.has(key), key);
    add(holds, key, f.finding);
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

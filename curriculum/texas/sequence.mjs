import assert from 'node:assert/strict';
import {itemId, json, review, rows, sharedLibrary} from '../shared/library.mjs';

const file = (name, fields) => rows('curriculum/texas/' + name + '.tsv', fields);
const words = text => text === '-' ? [] : text.split(' ');
const label = ({zh, en, es}) => ({zh, en, es});
const unique = a => [...new Set(a)];
const grades = [3, 4, 5, 6, 7, 8];
const screeningHash = 'df7e0456253d08959d98842ddf79f3a90dba5f4e4243d90fec473a4231987d21';
const roleOrder = ['context', 'model', 'practice', 'review'];

export function readPlan() {
  return {
    screen: json(review + '/texas-teks-screen.json', screeningHash),
    labels: file('standards', 'code en es'),
    units: file('units', 'unit after process zh en es'),
    progression: file('progression', 'unit codes concept prerequisites'),
    pages: file('page-links', 'code page role fit character evidence en es'),
    items: ['elementary', 'middle'].flatMap(band => file(band + '-items',
      'code page question fit evidence en es').map(r => ({...r, band}))),
    models: file('teacher-models', 'code zh en es'),
    checks: ['34', '56', '78'].flatMap(pair => file('checks-' + pair,
      'code en answerEn es answerEs zh answerZh')),
  };
}

// Prefer the teacher's written order among ready nodes. A reference to a
// different unit is an ordering constraint on the whole unit.
export function ordered(nodes, requires) {
  const pending = new Map(nodes.map(n => [n.id, n]));
  assert.equal(pending.size, nodes.length, 'Duplicate sequence node');
  const done = new Set();
  const sequence = [];
  while (pending.size) {
    const next = [...pending.values()].find(n => requires(n).every(id => done.has(id)));
    assert(next, 'Unknown prerequisite or cycle at ' + [...pending.keys()].slice(0, 3).join(', '));
    done.add(next.id);
    pending.delete(next.id);
    sequence.push(next);
  }
  return sequence;
}

function standardsFor({screen, labels}) {
  assert.deepEqual(labels.map(x => x.code), screen.rows.map(x => x.code), 'Regular TEKS codes changed');
  const standards = new Map();
  screen.rows.forEach((r, i) => {
    const grade = Number(r.code[0]);
    const type = /^[3-8]\.1[A-G]$/.test(r.code) ? 'process' : 'content';
    assert(!standards.has(r.code) && r.grade === 'G' + grade);
    assert.equal(type === 'process', r.kind === '过程', r.code);
    standards.set(r.code, {
      code: r.code, grade, type, title: {zh: r.focus, en: labels[i].en, es: labels[i].es},
      source: {section: r.section, part: r.part, page: r.page},
      // Retain the historical leads separately. Neither SST nor CCSS drives scheduling.
      screening: {kind: r.kind, refs: r.refs, note: r.note},
    });
  });
  assert.equal(standards.size, 313);
  return standards;
}

function arrange(plan, standards) {
  const byCode = new Map(), units = new Map(), concepts = new Map();
  const checks = new Map(plan.checks.map(c => [c.code, c]));
  assert.equal(checks.size, plan.checks.length, 'Duplicate exit check');
  for (const r of plan.units) {
    assert(/^[3-8]-[0-9]{2}$/.test(r.unit) && !units.has(r.unit), 'Invalid unit ' + r.unit);
    const grade = Number(r.unit[0]);
    const process = [...r.process].map(c => grade + '.1' + c);
    assert(process.length && unique(process).length === process.length);
    assert(process.every(code => standards.get(code)?.type === 'process'), 'Invalid process ' + r.unit);
    units.set(r.unit, {id: r.unit, grade, title: label(r), process, after: words(r.after), steps: []});
  }
  for (const r of plan.progression) {
    const unit = units.get(r.unit);
    const codes = words(r.codes);
    assert(unit && codes.length && /^[a-z][a-z0-9-]*$/.test(r.concept), r.codes);
    if (codes.length > 1) assert.deepEqual(codes, ['7.6F','7.12B'], 'Unreviewed combined target');
    for (const code of codes) {
      const se = standards.get(code);
      assert(se?.type === 'content' && se.grade === unit.grade && !byCode.has(code),
        'Invalid, duplicated or wrong-grade target ' + code);
    }
    const id = 'tx-' + unit.grade + '-' + r.concept;
    assert(!concepts.get(r.concept)?.includes(id), 'Duplicate concept in grade ' + id);
    const check = checks.get(codes[0]);
    assert(check, 'Missing exit check ' + codes[0]);
    checks.delete(codes[0]);
    const step = {
      id, unit: unit.id, codes, concept: r.concept, prerequisites: words(r.prerequisites),
      pageLinks: [], itemLinks: [],
      check: {id: id + '-exit-v1', origin: 'teacher-draft', prompt: label(check),
        answer: {zh: check.answerZh, en: check.answerEn, es: check.answerEs}},
    };
    for (const code of codes) {
      byCode.set(code, step);
      standards.get(code).stepId = id;
    }
    unit.steps.push(step);
    if (!concepts.has(step.concept)) concepts.set(step.concept, []);
    concepts.get(step.concept).push(id);
  }
  assert.equal(checks.size, 0, 'Exit checks outside the plan');
  assert.equal(byCode.size, 271);
  assert.equal(byCode.get('7.6F'), byCode.get('7.12B'), 'Keep one shared inference task');
  for (const u of units.values()) {
    assert(u.steps.length, 'Empty unit ' + u.id);
    for (const s of u.steps) {
      for (const c of s.prerequisites) {
        const before = byCode.get(c);
        assert(before && before !== s, 'Invalid prerequisite ' + c + ' at ' + s.id);
        if (before.unit !== u.id) u.after.push(before.unit);
      }
    }
    u.after = unique(u.after);
    assert(u.after.every(id => units.get(id)?.grade <= u.grade), 'Invalid unit prerequisite ' + u.id);
    u.steps = ordered(u.steps, step => step.prerequisites.map(c => byCode.get(c))
      .filter(x => x.unit === u.id).map(x => x.id));
  }
  const sequence = ordered([...units.values()], u => u.after);
  const courses = grades.map(grade => {
    const courseUnits = sequence.filter(u => u.grade === grade);
    const process = unique(courseUnits.flatMap(u => u.process)).sort();
    assert.equal(process.length, 7, 'Missing process skill in grade ' + grade);
    let n = 0;
    for (const u of courseUnits) for (const s of u.steps) s.ordinal = ++n;
    return {grade, process, units: courseUnits};
  });
  return {courses, concepts, byCode};
}

function connect(plan, byCode, library) {
  const {byLabel, items, holds} = library;
  for (const r of plan.screen.rows) {
    assert.deepEqual(r.refs, r.entities.map(e => e.page), r.code);
    for (const e of r.entities) {
      const p = byLabel.get(e.page);
      assert(p && p.ref === e.ref && p.section === e.section, 'Screen source mismatch ' + e.page);
    }
  }
  function resolve(row) {
    const step = byCode.get(row.code);
    const p = byLabel.get(row.page);
    assert(p && step && !holds.has(p.id), 'Unknown or held reference ' + row.code + ' ' + row.page);
    assert(['target','support'].includes(row.fit), 'Invalid fit for ' + row.page);
    return [step, p];
  }
  for (const model of plan.models) {
    const step = byCode.get(model.code);
    assert(step && !step.teacherModel, 'Invalid teacher model ' + model.code);
    step.teacherModel = label(model);
  }
  for (const r of plan.pages) {
    const [step, p] = resolve(r);
    assert(p.section !== 'FQ' && roleOrder.includes(r.role) && /^[1-9]\d*$/.test(r.character),
      'Invalid teaching page ' + p.label);
    assert(!step.pageLinks.some(x => x.pageId === p.id), 'Duplicate teaching page ' + p.label);
    step.pageLinks.push({pageId: p.id, code: r.code, role: r.role, fit: r.fit,
      character: Number(r.character), guide: {zh: r.evidence, en: r.en, es: r.es}});
  }
  for (const r of plan.items) {
    const [step, p] = resolve(r);
    assert.equal(r.band, p.origin === 'shared' ? 'middle' : 'elementary', 'Wrong bank ' + p.label);
    const match = /^([1-9]\d*)(?:-([1-9]\d*))?$/.exec(r.question);
    assert(match && p.section === 'FQ', 'Invalid question reference ' + p.label);
    const a = Number(match[1]), b = Number(match[2] ?? match[1]);
    assert(a <= b && items.has(itemId(p.id, b)), 'Unknown question ' + p.label + ' Q' + b);
    const ids = [];
    for (let n = a; n <= b; n++) {
      const id = itemId(p.id, n);
      assert(items.has(id) && !holds.has(id), 'Missing or held question ' + id);
      assert(!step.itemLinks.some(link => link.itemIds.includes(id)), 'Repeated item in ' + step.id);
      assert.equal(items.get(id).task, items.get(itemId(p.id, a)).task, 'Mixed task group at ' + id);
      ids.push(id);
    }
    step.itemLinks.push({code: r.code, fit: r.fit, pageId: p.id, itemIds: ids, guide: {zh: r.evidence, en: r.en, es: r.es}});
  }
}

const level = links => links.some(x => x.fit === 'target') ? 'target' : links.length ? 'support' : 'none';

// Select a short, non-repeating set from eligible bank positions. References
// remain available for reuse across grades without duplicating the original.
function recommend(course, library) {
  const pagesSeen = new Map(), used = new Set();
  const steps = course.units.flatMap(u => u.steps);
  function rank(step, link, previousBank) {
    const lesson = library.pages.get(link.pageId).lessonId;
    const inLesson = step.pageLinks.some(p => library.pages.get(p.pageId).lessonId === lesson);
    return (link.fit === 'support' ? 4 : 0) + (inLesson ? 0 : 2) + Number(link.pageId === previousBank);
  }
  for (const step of steps) {
    step.pageLinks.sort((a,b) => roleOrder.indexOf(a.role) - roleOrder.indexOf(b.role));
    for (const link of step.pageLinks) {
      if (pagesSeen.has(link.pageId)) link.revisitOf = pagesSeen.get(link.pageId);
      else pagesSeen.set(link.pageId, step.id);
    }
    step.pageEvidence = level(step.pageLinks);
    step.itemEvidence = level(step.itemLinks);
    assert(step.pageLinks.length || step.teacherModel, 'Missing teaching stage ' + step.id);
    step.suggestedItemIds = [];
    step.itemLinks.sort((a, b) => rank(step, a) - rank(step, b));
  }
  // Give steps with few alternatives first choice. Offer everyone a first
  // question before considering a second, preferably from a different bank.
  const byChoice = [...steps].sort((a,b) => a.itemLinks.length - b.itemLinks.length);
  for (const slot of [0,1]) {
    for (const fit of ['target','support']) {
      for (const step of byChoice) {
        const picks = step.suggestedItemIds;
        if (picks.length !== slot) continue;
        const prior = library.items.get(picks[0])?.pageId;
        const choices = step.itemLinks.filter(l => l.fit === fit && !l.itemIds.includes(picks[0]))
          .sort((a,b) => rank(step,a,prior) - rank(step,b,prior));
        const id = choices.flatMap(l => l.itemIds).find(id => !used.has(id));
        if (id) {
          picks.push(id);
          used.add(id);
        }
      }
    }
  }
}

export function compileTexas(plan = readPlan(), library = sharedLibrary()) {
  const standards = standardsFor(plan);
  const {courses, concepts, byCode} = arrange(plan, standards);
  connect(plan, byCode, library);
  for (const course of courses) recommend(course, library);
  const {a, b} = plan.screen.sources;
  return {
    schemaVersion: 1, edition: 'HELP Math 2.0 · Texas TEKS', scope: 'regular-grades-3-8',
    version: 'tx-math-2012-20261219-v1', status: 'teacher-planning-draft',
    sources: {a, b, index: 'https://tea.texas.gov/laws-and-rules/texas-administrative-code/19-tac-chapter-111',
      creditReporting: 'https://www.consumerfinance.gov/ask-cfpb/how-long-does-information-stay-on-my-credit-report-en-323/',
      screenSha256: screeningHash, screenDate: plan.screen.checkedOn},
    standards: Object.fromEntries(standards), concepts: Object.fromEntries(concepts), courses,
    library: Object.fromEntries(['lessons','pages','items','holds'].map(key => [key, Object.fromEntries(library[key])])),
  };
}

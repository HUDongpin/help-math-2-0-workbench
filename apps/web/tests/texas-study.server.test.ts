import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import test from 'node:test';
import {POST} from '../app/api/texas/check/route';
import type {Localized, PilotData} from '../lib/texas-pilot';
import {getTexasRelease} from '../lib/texas-release.server';
import {studyCards, studyLesson, checkPractice} from '../lib/texas-study-data.server';

const source = new URL('../../../curriculum/texas/pilot/', import.meta.url);
const read = (name: string) => JSON.parse(readFileSync(new URL(name+'.json', source), 'utf8'));
const pilot: PilotData = read('runtime');
const titles: Record<string, Localized> = read('lesson-titles');
const keys: Record<string, {practice: string; check: string; retest: number[]}> = read('expected-answers');
const steps = pilot.topics.flatMap(t => t.steps);
for (const step of steps) step.lessonTitle = titles[step.codes.join('+')];
const cards = studyCards(pilot);

test('58 units follow the source sequence, with local finance numbering and one combined sampling lesson', () => {
  const sequence = readFileSync(new URL('../progression.tsv', source), 'utf8').trim().split(/\r?\n/).slice(1);
  assert.deepEqual(cards.map(c => [c.unit, c.codes.join(' ')]), sequence.map(row => row.split('\t').slice(0,2)));
  assert.equal(cards.length, 270);
  assert.equal(new Set(cards.map(c => c.unit)).size, 58);
  assert.equal(new Set(cards.map(c => c.href)).size, 270);
  assert.equal(new Set(cards.flatMap(c => c.codes)).size, 271);
  const units = new Map<string, number>();
  for (const card of cards) {
    const step = steps.find(s => s.id === card.id)!;
    const [grade, unit] = step.unit.split('-');
    const index = (units.get(step.unit) ?? 0) + 1;
    units.set(step.unit, index);
    assert.deepEqual(card, {
      id: step.id, grade: Number(grade), unit: step.unit, unitTitle: step.unitTitle,
      title: titles[step.codes.join('+')], objective: step.title, codes: step.codes, revision: step.revision,
      href: '/texas/grade-' + grade + '/unit-' + unit + '/lesson-' + String(index).padStart(2, '0'),
    });
  }
  assert.deepEqual(['7-09','7-10','8-10'].map(unit => units.get(unit)), [3,3,7]);
  assert.deepEqual(cards.filter(c => c.codes.length > 1).map(c => c.codes), [['7.6F', '7.12B']]);
});

test('every lesson projects exactly its bilingual prompts, learner fields and selected clips', () => {
  const allClips = new Set<string>();
  for (const card of cards) {
    const src = steps.find(s => s.id === card.id)!;
    const task = src.retest!;
    const lesson = studyLesson(pilot, cards, card);
    assert.deepEqual(Object.keys(lesson).sort(), ['card','lab','prior','siblings','step','tracks']);
    assert.deepEqual(lesson.card, card);
    assert.deepEqual(lesson.siblings, cards.filter(c => c.unit === card.unit));
    for (const c of lesson.prior) assert.deepEqual(c, cards.find(p => p.id === c.id && p.id !== card.id));
    // The worked example is interactive. Only the example board can contain
    // model solutions. Neither practice questions nor retests expose their keys.
    assert.deepEqual(lesson.step, {
      id: src.id, revision: src.revision, unit: src.unit, grade: src.grade, codes: src.codes,
      unitTitle: src.unitTitle, lessonTitle: card.title, title: src.title, short: src.short,
      board: src.board, terms: src.terms, cues: src.cues, clip: src.clip, prompt: src.prompt, concept: src.concept,
      questions: src.questions.map(({id, kind, prompt, choices, hint, clip}) =>
        ({id, kind, prompt, choices, hint, clip})),
      retest: {id: task.id, clip: task.clip, prompt: task.prompt, fields: task.fields.map(({label}) => ({label}))},
    }, card.id);
    const clips = [src, ...src.questions, task].flatMap(item => item.clip);
    assert.deepEqual(Object.keys(lesson.tracks).sort(), [...clips].sort(), card.id);
    for (const key of clips) {
      assert.deepEqual(lesson.tracks[key], pilot.tracks[key]);
      allClips.add(key);
    }
    const serialized = JSON.stringify(lesson, (field, value) => field === 'board' ? undefined : value);
    assert.doesNotMatch(serialized, /"(?:answer|alternatives|why|rubric|guide|pages|model|references|sourceHash)":/);
  }
  assert.equal(allClips.size, 3236);
});

test('all 1,078 questions and 270 retests check against the independent key, including alternate solutions', () => {
  let guided = 0, retests = 0;
  for (const s of steps) {
    const key = keys[s.codes[0]];
    const letters = key.practice + key.check;
    const base = {step: s.id, revision: s.revision};
    for (const [i, q] of s.questions.entries()) {
      const correct = 'ABC'.indexOf(letters[i]);
      assert(correct >= 0 && correct < q.choices.length);
      for (let response = 0; response < q.choices.length; response++) {
        assert.deepEqual(checkPractice(pilot, {...base, question: q.id, response}),
          response === correct ? {correct: true, why: q.why} : {correct: false}, q.id);
      }
      guided++;
    }
    const task = s.retest!;
    const item = {...base, question: task.id};
    for (const response of [key.retest, ...task.alternatives ?? []]) {
      assert.deepEqual(checkPractice(pilot, {...item, response}), {correct: true, why: task.why}, task.id);
    }
    const wrong = key.retest.with(0, key.retest[0] === 1 ? 2 : 1);
    assert.deepEqual(checkPractice(pilot, {...item, response: wrong}), {correct: false, why: task.why}, task.id);
    retests++;
  }
  assert.deepEqual([guided, retests], [1078,270]);
});

test('the check endpoint enforces the release gate, request bounds, step revision and answer shape', async t => {
  // Exercise the real server loader in a disposable workspace without requiring a prior build.
  const dir = mkdtempSync(join(tmpdir(), 'texas-study-'));
  const cwd = process.cwd(), previous = process.env.HELP_MATH_TEXAS_RELEASE;
  t.after(() => {
    process.chdir(cwd);
    if (previous === undefined) delete process.env.HELP_MATH_TEXAS_RELEASE;
    else process.env.HELP_MATH_TEXAS_RELEASE = previous;
    rmSync(dir, {recursive: true, force: true});
  });
  const web = join(dir, 'apps/web');
  const bundle = join(web, 'server-assets/texas-release');
  mkdirSync(bundle, {recursive: true});
  process.chdir(web);
  const s = steps[0], q = s.questions[0], task = s.retest!;
  const base = {step: s.id, revision: s.revision};
  const valid = {...base, question: q.id, response: q.answer};
  const retest = {...base, question: task.id, response: keys[s.codes[0]].retest};
  const call = async (body: BodyInit, status: number, headers: Record<string,string> = {}) => {
    const response = await POST(new Request('http://localhost/api/texas/check', {
      method: 'POST', headers: {'Content-Type': 'application/json; charset=utf-8', ...headers}, body,
    }));
    assert.equal(response.status, status);
    assert.equal(response.headers.get('cache-control'), 'private, no-store');
    assert.equal(response.headers.get('x-robots-tag'), 'noindex');
    if (status !== 200) assert.equal(await response.text(), '');
    else return response.json();
  };
  delete process.env.HELP_MATH_TEXAS_RELEASE;
  await call(JSON.stringify(valid), 404);
  process.env.HELP_MATH_TEXAS_RELEASE = '1';
  const sha256 = createHash('sha256').update(JSON.stringify(pilot)).digest('hex');
  writeFileSync(join(bundle, 'runtime.json'), JSON.stringify({schema: 'help-math-texas-release-v1', data: pilot, sha256}));
  assert.deepEqual(studyCards(getTexasRelease()), cards);
  assert.deepEqual(await call(JSON.stringify(valid), 200), {correct: true, why: q.why});
  assert.deepEqual(await call(JSON.stringify({...valid, response: (q.answer+1)%3}), 200), {correct: false});
  assert.deepEqual(await call(JSON.stringify(retest), 200), {correct: true, why: task.why});
  for (const bad of [
    null, [], {}, 0, {...valid, step: 'missing'}, {...valid, revision: steps[1].revision},
    {...valid, question: steps[1].questions[0].id}, {...valid, question: 0}, {...valid, grade: 100},
    ...[-1, q.choices.length, 0.5, '0', null, true, []].map(response => ({...valid, response})),
    ...[0, [], retest.response.slice(1), [...retest.response,0], retest.response.with(0, -1),
      retest.response.with(0, 1e12), retest.response.map(String), [null,null,null]].map(response => ({...retest, response})),
  ]) {
    assert.equal(checkPractice(pilot, bad), null);
    await call(JSON.stringify(bad), 400);
  }
  assert.equal(checkPractice(pilot, {...retest, response: new Array(task.fields.length)}), null);
  await call('{', 400);
  await call(new Uint8Array([0xff]), 400);
  await call('é'.repeat(1025), 413);
  await call(JSON.stringify(valid), 415, {'Content-Type': 'text/plain'});
  await call(JSON.stringify(valid), 403, {'sec-fetch-site': 'cross-site'});
  process.env.HELP_MATH_TEXAS_RELEASE = '0';
  await call(JSON.stringify(valid), 404);
  assert.throws(getTexasRelease, /disabled/);
});

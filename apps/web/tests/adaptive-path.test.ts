import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import test from 'node:test';

import {ADAPTIVE_TOPIC, freshOpen, needsHelp, pathHold, pathLimit, recordOnPath} from '../lib/adaptive-path';
import {playStudent} from '../lib/skill-mastery-sample';
import {
  attachFresh, FRESH_SET, nextStepIndex, restorePilot, stepDone,
  type FreshBank, type Judgment, type PilotAction, type PilotData, type PilotProgress,
} from '../lib/texas-pilot';

const folder = resolve(import.meta.dirname, '../../../curriculum/texas/pilot');
const read = (name: string) => JSON.parse(readFileSync(resolve(folder, name), 'utf8'));
const pilot = attachFresh(read('runtime.json') as PilotData, read('fresh-runtime.json') as FreshBank);
const topic = pilot.topics.find(t => t.id === ADAPTIVE_TOPIC)!;
const play = (...work: string[]) => playStudent(pilot, topic, work);
const act = (p: PilotProgress, n: number, action: {type: 'review'} | {type: 'explore'} | {type: 'judge'; decision: Judgment}) =>
  recordOnPath(pilot, p, {...action, topic: topic.id, step: topic.steps[n].id} as PilotAction);
const judge = (p: PilotProgress, n: number, decision: Judgment) => act(p, n, {type: 'judge', decision});

test('each step builds on the step before it, so holding a step checks its prerequisite', () => {
  topic.steps.forEach((s, n) => assert.deepEqual(s.prerequisites, n ? [topic.steps[n - 1].codes[0]] : []));
});

test('strong work opens the next step without a review', () => {
  const p = play('rrrrr', 'rrrrr');
  assert.equal(pathHold(topic, p), null);
  assert.equal(pathLimit(topic, p), 2);
  assert(act(p, 2, {type: 'explore'}).work[topic.steps[2].id]);
});

// Answer the next new question on a step, right or wrong.
function fresh(p: PilotProgress, n: number, marks: string) {
  const s = topic.steps[n];
  for (const mark of marks) {
    const q = s.fresh![p.work[s.id].fresh?.length ?? 0];
    const value = mark === 'r' ? q.answer : q.choices ? (q.answer + 1) % 3 : q.answer + 1;
    p = recordOnPath(pilot, p, {type: 'fresh', topic: topic.id, step: s.id, question: q.id, value});
  }
  return p;
}

test('weak work leads to a review, then new questions, then the next step', () => {
  const p = play('rrrrr', 'wwwww');
  assert(stepDone(topic.steps[1], p));
  assert.deepEqual(pathHold(topic, p), {index: 1, by: 'mastery', stage: 'review'});
  assert.equal(act(p, 2, {type: 'explore'}), p, 'a link cannot skip the review');
  assert.equal(act(p, 0, {type: 'review'}), p, 'another example does not count');
  assert.equal(fresh(p, 1, 'r'), p, 'new questions wait for the review');
  const reviewed = act(p, 1, {type: 'review'});
  assert.equal(pathHold(topic, reviewed)?.stage, 'check');
  assert.equal(act(reviewed, 1, {type: 'review'}), reviewed);
  assert.equal(pathLimit(topic, fresh(reviewed, 1, 'rr')), 1, 'two answers are not a set');
  const done = fresh(reviewed, 1, 'rrr');
  assert.equal(pathLimit(topic, done), 2);
  assert.deepEqual(done.work[topic.steps[1].id].answers, p.work[topic.steps[1].id].answers);
});

test('a second weak set ends the loop, opens the path and asks for the teacher', () => {
  const step = topic.steps[1];
  let p = fresh(act(play('rrrrr', 'wwwww'), 1, {type: 'review'}), 1, 'wrw');
  assert.deepEqual(pathHold(topic, p), {index: 1, by: 'mastery', stage: 'review'});
  assert.equal(needsHelp(topic, step, p), false);
  p = fresh(act(p, 1, {type: 'review'}), 1, 'www');
  assert.equal(pathHold(topic, p), null);
  assert.equal(pathLimit(topic, p), 2);
  assert(needsHelp(topic, step, p));
  assert.equal(needsHelp(topic, step, judge(p, 1, 'advance')), false);
  p = act(judge(p, 1, 'reteach'), 1, {type: 'review'});
  assert.equal(pathHold(topic, p)?.stage, 'wait', 'no new questions left, so the teacher decides');
});

test('a student who is not held may choose new questions until mastery shows', () => {
  const p = play('rrrrr');
  assert(freshOpen(topic, 0, p), 'step 3.2B has too few answers to show mastery by itself');
  const done = fresh(p, 0, 'rrr');
  assert.equal(pathLimit(topic, done), 1);
  assert.equal(freshOpen(topic, 0, done), false);
  assert.equal(fresh(done, 0, 'r'), done);
  assert.equal(freshOpen(topic, 1, play('rrrrr', 'rrrrr')), false, 'already mastered');
});

test('new answers are checked before they are saved or restored', () => {
  const p = act(play('rrrrr', 'wwwww'), 1, {type: 'review'}), s = topic.steps[1];
  const send = (question: string, value: number) =>
    recordOnPath(pilot, p, {type: 'fresh', topic: topic.id, step: s.id, question, value});
  assert.equal(send(s.fresh![1].id, 1), p, 'out of order');
  for (const value of [-1, 3, .5, NaN]) assert.equal(send(s.fresh![0].id, value), p);
  const saved = fresh(p, 1, 'rw');
  assert.deepEqual(restorePilot(pilot, JSON.stringify(saved)), saved);
  const forged = structuredClone(saved);
  forged.work[s.id].fresh = [0, 5, 99];
  forged.work[s.id].reviewedAt = 9;
  const restored = restorePilot(pilot, JSON.stringify(forged)).work[s.id];
  assert.deepEqual(restored.fresh, [0, 5]);
  assert.equal(restored.reviewedAt, undefined);
});

test('the new questions have the right answers, in both languages, and leave the lesson file alone', () => {
  // Worked out here from the prompts, not copied from the question file.
  const key: Record<string, string[]> = {
    '3.2B': ['3 thousands', String(4 * 10), 'It is worth 10 times as much.', '2 ten-thousands', String(6000 / 100), '70,000'],
    '3.2A': ['60,000 + 500 + 20', String(30000 + 900 + 4), '53 hundreds', '10,000 + 8,000 + 40 + 7', String(80000 + 2000 + 60), '24 thousands'],
    '3.2D': ['<', String(Math.max(70450, 70540, 70504)), '9,870 < 10,020 < 10,200', '>', String(Math.min(31908, 31098, 31890)), '98,999 < 99,100 < 100,000'],
    '3.2C': ['47,000 and 48,000', String(Math.round(5830 / 100) * 100), '70,000 because 72,900 is before 75,000.', '25,000',
      String(Math.round(18640 / 1000) * 1000), '80,000 because 84,300 is before 85,000.'],
  };
  for (const s of topic.steps) {
    assert.equal(s.fresh!.length, 2 * FRESH_SET);
    assert.deepEqual(s.fresh!.map(q => q.choices ? q.choices[q.answer][0] : String(q.answer)), key[s.codes[0]]);
    for (let set = 0; set < 2; set++) assert.equal(s.fresh!.slice(set * 3, set * 3 + 3).filter(q => !q.choices).length, 1);
    for (const q of s.fresh!) {
      const numbers = (text: string) => text.match(/\d[\d,]*\d|\d/g) ?? [];
      for (const pair of [q.prompt, q.why, ...(q.choices ?? [])]) assert.deepEqual(new Set(numbers(pair[0])), new Set(numbers(pair[1])), q.id);
      for (const clip of q.clip) assert(readFileSync(resolve(folder, 'fresh-audio', pilot.tracks[clip].name)).length > 1000);
    }
  }
  const plain = read('runtime.json') as PilotData;
  assert.equal(pilot.revision, plain.revision);
  pilot.topics.forEach((t, i) => t.steps.forEach((s, j) => assert.equal(s.revision, plain.topics[i].steps[j].revision)));
  assert.equal(pilot.topics.flatMap(t => t.steps).filter(s => s.fresh).length, 4);
});

test('three answers can show a problem but never block a student who is doing well', () => {
  assert.equal(pathHold(topic, play('rrwww'))?.index, 0);
  assert.equal(pathHold(topic, play('wwrrr')), null);
  assert.equal(pathHold(topic, play('hhhhr')), null);
});

test('Move ahead opens the path whatever the estimate says', () => {
  const p = judge(play('rrrrr', 'wwwww'), 1, 'advance');
  assert.equal(pathHold(topic, p), null);
  assert.equal(pathLimit(topic, p), 2);
});

test('Reteach holds even strong work, and neither a review nor right answers release it', () => {
  let p = judge(play('rrrrr', 'rrrrr'), 1, 'reteach');
  assert.deepEqual(pathHold(topic, p), {index: 1, by: 'teacher', stage: 'review'});
  p = act(p, 1, {type: 'review'});
  assert.equal(pathHold(topic, p)?.stage, 'check');
  p = fresh(p, 1, 'rrr');
  assert.deepEqual(pathHold(topic, p), {index: 1, by: 'teacher', stage: 'wait'});
  assert.equal(pathLimit(topic, judge(p, 1, 'advance')), 2);
  const again = judge(judge(p, 1, 'explain'), 1, 'reteach');
  assert.equal(pathHold(topic, again)?.stage, 'review', 'a new request needs a new review');
});

test('Ask for an explanation leaves the decision to the estimate', () => {
  assert.equal(pathHold(topic, judge(play('rrrrr', 'rrrrr'), 1, 'explain')), null);
  assert.equal(pathHold(topic, judge(play('rrrrr', 'wwwww'), 1, 'explain'))?.by, 'mastery');
});

test('a late Reteach brings the path back and keeps finished work and stars', () => {
  const p = play('rrrrr', 'rrrrr', 'rrrrr');
  const held = judge(p, 0, 'reteach');
  assert.equal(pathLimit(topic, held), 0);
  assert.equal(nextStepIndex(topic, held), 3);
  assert.equal(act(held, 3, {type: 'explore'}), held);
  for (const s of topic.steps.slice(1, 3)) assert.deepEqual(held.work[s.id], p.work[s.id]);
  assert.equal(pathLimit(topic, judge(held, 0, 'advance')), 3);
});

test('a hold on the last step keeps the path open for review', () => {
  const p = play('rrrrr', 'rrrrr', 'rrrrr', 'wwwww');
  assert.equal(pathLimit(topic, p), 3);
  assert.equal(pathLimit(topic, fresh(act(p, 3, {type: 'review'}), 3, 'rrr')), 4);
});

test('reviews survive saving, and a forged review on unfinished work is dropped', () => {
  const p = act(play('rrrrr', 'wwwww'), 1, {type: 'review'});
  assert.deepEqual(restorePilot(pilot, JSON.stringify(p)), p);
  const forged = structuredClone(play('rrrrr', 'rr...'));
  forged.work[topic.steps[1].id].reviewedAt = 0;
  assert.equal(restorePilot(pilot, JSON.stringify(forged)).work[topic.steps[1].id].reviewedAt, undefined);
});

test('no other unit is held', () => {
  for (const other of pilot.topics.filter(t => t !== topic)) {
    const work = Object.fromEntries(other.steps.map(s => [s.id, {
      revision: s.revision, explored: true, hints: [], judgment: 'reteach' as const, retest: s.retest?.fields.map(() => 1),
      answers: s.questions.map(q => [(q.answer + 1) % q.choices.length, q.answer]),
    }]));
    const p: PilotProgress = {assigned: null, work};
    assert.equal(pathHold(other, p), null);
    assert.equal(pathLimit(other, p), nextStepIndex(other, p));
  }
});

test('the public Texas lessons never join the trial', () => {
  // Releases are built from runtime.json alone, so they carry no new questions.
  const release = read('runtime.json') as PilotData;
  assert(release.topics.every(t => t.steps.every(s => !('fresh' in s))));
  const script = readFileSync(resolve(folder, '../../../scripts/prepare-texas-release.mjs'), 'utf8');
  assert.match(script, /runtime\.json/);
  assert.doesNotMatch(script, /fresh/);

  // The public player names a one-lesson topic after its unit. Weak work there holds nothing.
  const step = release.topics.find(t => t.id === ADAPTIVE_TOPIC)!.steps[0];
  const unit = {...release.topics[0], id: step.unit, steps: [step]};
  const p = play('wwwww');
  assert(stepDone(step, p));
  assert.equal(pathHold(unit, p), null);
  assert.equal(pathLimit(unit, p), 1);
  assert.equal(freshOpen(unit, 0, p), false);
});

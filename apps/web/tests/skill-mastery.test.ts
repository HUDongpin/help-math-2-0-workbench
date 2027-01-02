import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import test from 'node:test';

import {BKT, CHECK_GUESS, estimateSkill, MASTERY, MIN_EVIDENCE, stepEvidence, updateMastery} from '../lib/skill-mastery';
import {MADE_UP_STUDENTS, MASTERY_TOPIC, playStudent} from '../lib/skill-mastery-sample';
import {attachFresh, restorePilot, stepDone, type FreshBank, type PilotData} from '../lib/texas-pilot';

const folder = resolve(import.meta.dirname, '../../../curriculum/texas/pilot');
const read = (name: string) => JSON.parse(readFileSync(resolve(folder, name), 'utf8'));
const pilot = attachFresh(read('runtime.json') as PilotData, read('fresh-runtime.json') as FreshBank);
const topic = pilot.topics.find(t => t.id === MASTERY_TOPIC)!;
const play = (...work: string[]) => playStudent(pilot, topic, work);
const estimates = (work: readonly string[]) => {
  const progress = playStudent(pilot, topic, work);
  return topic.steps.map(s => estimateSkill(s, progress.work[s.id]));
};

test('one answer follows the published BKT update', () => {
  // By hand: .3*.9/(.3*.9+.7/3) = .536424, then + 10% of the remainder.
  assert(Math.abs(updateMastery(.3, true, 1 / 3) - .582781) < 1e-5);
  // By hand: .3*.1/(.3*.1+.7*2/3) = .060403, then + 10% of the remainder.
  assert(Math.abs(updateMastery(.3, false, 1 / 3) - .154362) < 1e-5);
});

test('an estimate stays a probability, and a right answer always beats a wrong one', () => {
  for (let known = .01; known < 1; known += .01) for (const guess of [.05, .25, 1 / 3]) {
    const right = updateMastery(known, true, guess), wrong = updateMastery(known, false, guess);
    assert(wrong > 0 && right > wrong && right <= 1);
  }
});

test('only the first try counts, although every retry ends at the right answer', () => {
  const step = topic.steps[1];
  const wrong = play('rrrrr', 'wwwww').work[step.id];
  assert(step.questions.every((q, i) => wrong.answers[i].at(-1) === q.answer));
  assert(stepEvidence(step, wrong).every(o => !o.correct));
  assert(estimateSkill(step, wrong).probability < BKT.prior);
});

test('a hint before the first try gives no evidence, a later hint changes nothing', () => {
  const step = topic.steps[1];
  const before = play('rrrrr', 'hrrrr').work[step.id];
  assert.equal(stepEvidence(step, before).length, 4);
  const after = play('rrrrr', 'wrrrr').work[step.id];
  const hinted = {...after, hints: [0], hintAt: {0: 1}};
  assert.deepEqual(stepEvidence(step, hinted), stepEvidence(step, after));
  assert.equal(stepEvidence(step, {...after, hints: [0]}).length, 4, 'unknown hint time');
});

test('questions for an earlier skill are not credited to this one', () => {
  const step = topic.steps[0];
  assert.equal(step.questions.filter(q => q.kind === 'practice' && q.fit === 'support').length, 2);
  const estimate = estimateSkill(step, play('rrrrr').work[step.id]);
  assert.equal(estimate.evidence, 3);
  assert(estimate.probability >= MASTERY);
  assert.equal(estimate.status, 'not-enough', 'a high estimate cannot replace missing evidence');
});

test('new questions count as a finished set, and let the first step show mastery', () => {
  const step = topic.steps[0];
  const two = play('rrrrr/rr').work[step.id], three = play('rrrrr/rrr').work[step.id];
  assert.equal(estimateSkill(step, two).evidence, 3, 'an unfinished set does not count yet');
  assert.equal(estimateSkill(step, three).evidence, 6);
  assert.equal(estimateSkill(step, three).status, 'mastered');
  assert.deepEqual(stepEvidence(step, three).slice(3).map(o => o.guess), [1 / 3, CHECK_GUESS, 1 / 3]);
});

test('three right new answers lift even the weakest work to mastery, and one mistake there does not', () => {
  const step = topic.steps[1];
  const status = (marks: string) => estimateSkill(step, play('rrrrr', 'wwwww/' + marks).work[step.id]).status;
  assert.equal(status('rrr'), 'mastered');
  for (const marks of ['wrr', 'rwr', 'rrw']) assert.equal(status(marks), 'learning', marks);
});

test('no work means the starting value and no claim', () => {
  assert.deepEqual(estimateSkill(topic.steps[0], undefined),
    {probability: BKT.prior, evidence: 0, correct: 0, status: 'not-enough'});
});

test('the made-up students obey the lesson rules and show different results', () => {
  for (const s of MADE_UP_STUDENTS) {
    const progress = playStudent(pilot, topic, s.work);
    assert.deepEqual(restorePilot(pilot, JSON.stringify(progress)), progress, s.name);
  }
  const by = Object.fromEntries(MADE_UP_STUDENTS.map(s => [s.name, estimates(s.work).map(e => e.status)]));
  assert.deepEqual(by.Maya, ['mastered', 'mastered', 'mastered', 'mastered']);
  assert.deepEqual(by.Nina, ['learning', 'learning', 'learning', 'not-enough']);
  assert.equal(by.Omar[1], 'mastered');
  assert.equal(by.Leo[3], 'not-enough');
  // Nina finished three steps without mastering them. Completion and mastery are different things.
  const nina = playStudent(pilot, topic, MADE_UP_STUDENTS.at(-1)!.work);
  assert.equal(topic.steps.filter(s => stepDone(s, nina)).length, 3);
});

test('guessing rarely looks like mastery and knowing the skill usually does', () => {
  let x = 123456789;
  const random = () => { x ^= x << 13; x ^= x >>> 17; x ^= x << 5; return (x >>> 0) / 2 ** 32; };
  const step = topic.steps[1], runs = 4000;
  const rate = (question: number, check: number) => {
    let n = 0;
    for (let k = 0; k < runs; k++) {
      const marks = step.questions.map(() => random() < question ? 'r' : 'w').join('') + (random() < check ? 'r' : 'w');
      if (estimateSkill(step, play('rrrrr', marks).work[step.id]).status === 'mastered') n++;
    }
    return n / runs;
  };
  const guesser = rate(1 / 3, .05), knower = rate(.9, .9);
  console.log(`guesser ${(guesser * 100).toFixed(1)}%, knower ${(knower * 100).toFixed(1)}%, minimum evidence ${MIN_EVIDENCE}`);
  assert(guesser < .05);
  assert(knower > .7);
});

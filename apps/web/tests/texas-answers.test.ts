import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import test from 'node:test';

import {ADAPTIVE_TOPIC, recordOnPath} from '../lib/adaptive-path';
import {SCHOOL_USERS} from '../lib/school-sign-in-demo';
import {estimateSkill} from '../lib/skill-mastery';
import {playStudent} from '../lib/skill-mastery-sample';
import {MAX_TEXAS_ANSWERS, parseTexasAnswers, texasAnswer, texasAnswersKey, type TexasAnswer} from '../lib/texas-answers';
import {
  GUEST_LEARNER, lessonLearner, PRACTICE_LEARNER, TEACHER_PREVIEW, TEXAS_LEARNERS, viewedLearner,
} from '../lib/texas-learners';
import {
  attachFresh, emptyPilot, pilotStorageKey,
  type FreshBank, type PilotAction, type PilotData,
} from '../lib/texas-pilot';

const folder = resolve(import.meta.dirname, '../../../curriculum/texas/pilot');
const read = (name: string) => JSON.parse(readFileSync(resolve(folder, name), 'utf8'));
const pilot = attachFresh(read('runtime.json') as PilotData, read('fresh-runtime.json') as FreshBank);
const topic = pilot.topics.find(t => t.id === ADAPTIVE_TOPIC)!;
const step = topic.steps[0];
const at = {topic: topic.id, step: step.id};
const setting = {language: 'es', spanishSupport: true, at: 1_798_000_000_000} as const;

test('each student keeps separate work, and earlier work keeps its place', () => {
  assert.equal(pilotStorageKey(pilot, GUEST_LEARNER.id), 'helpmath:texas-pilot:v2:' + pilot.revision);
  const students = SCHOOL_USERS.filter(({role}) => role === 'student');
  const learners = [lessonLearner(null), lessonLearner({role: 'student', schoolUser: null}),
    lessonLearner({role: 'teacher', schoolUser: null}),
    ...students.map(schoolUser => lessonLearner({role: 'student', schoolUser}))];
  assert.equal(new Set(learners.map(({id}) => pilotStorageKey(pilot, id))).size, learners.length);
  assert.equal(new Set(learners.map(({id}) => texasAnswersKey(id))).size, learners.length);
  assert.equal(lessonLearner({role: null, schoolUser: null}), GUEST_LEARNER);
  const teacher = SCHOOL_USERS.find(({role}) => role === 'teacher')!;
  assert.equal(lessonLearner({role: 'teacher', schoolUser: teacher}), TEACHER_PREVIEW);
});

test('a teacher can open every student, but not the preview or an edited choice', () => {
  for (const learner of TEXAS_LEARNERS) assert.equal(viewedLearner(learner.id), learner);
  assert.equal(viewedLearner(null), PRACTICE_LEARNER);
  assert.equal(viewedLearner(TEACHER_PREVIEW.id), PRACTICE_LEARNER);
  assert.equal(viewedLearner('someone-else'), PRACTICE_LEARNER);
});

test('every scored answer gives one record with its skill, try, hint and language', () => {
  let progress = emptyPilot();
  const log: TexasAnswer[] = [];
  const send = (action: PilotAction) => {
    const next = recordOnPath(pilot, progress, action);
    assert.notEqual(next, progress);
    progress = next;
    const answer = texasAnswer(pilot, next, action, setting);
    if (answer) log.push(answer);
  };
  send({type: 'explore', ...at});
  const [first, ...others] = step.questions;
  send({type: 'answer', ...at, question: first.id, choice: (first.answer + 1) % first.choices.length});
  send({type: 'hint', ...at, question: first.id});
  send({type: 'answer', ...at, question: first.id, choice: first.answer});
  for (const q of others) send({type: 'answer', ...at, question: q.id, choice: q.answer});
  send({type: 'submit', ...at, question: step.retest!.id, values: step.retest!.fields.map(f => f.answer)});
  const fresh = step.fresh![0];
  send({type: 'fresh', ...at, question: fresh.id, value: fresh.answer});

  assert.equal(log.length, 2 + others.length + 2, 'opening the example and the hint are not answers');
  assert.deepEqual(log.slice(0, 2).map(a => [a.question, a.attempt, a.correct, a.hint]),
    [[first.id, 1, false, false], [first.id, 2, true, true]]);
  assert.deepEqual(log.slice(-2).map(a => [a.kind, a.question, a.correct]),
    [['independent', step.retest!.id, true], ['new', fresh.id, true]]);
  assert(log.every(a => a.topic === topic.id && a.step === step.id && a.language === 'es' && a.spanishSupport));
  const support = new Set(step.questions.filter(q => q.kind === 'practice' && q.fit === 'support').map(q => q.id));
  assert(log.every(a => a.skill === (support.has(a.question) ? null : '3.2B')));
  assert.deepEqual(Object.keys(log[0]).sort(), ['at', 'attempt', 'correct', 'hint', 'kind', 'language', 'question',
    'skill', 'spanishSupport', 'step', 'topic'], 'nothing in a record names a student');
  assert.deepEqual(parseTexasAnswers(JSON.stringify(log)), log);
});

test('a question for an earlier skill is not recorded against this one', () => {
  for (const t of pilot.topics) for (const s of t.steps) for (const [i, q] of s.questions.entries()) {
    if (q.kind !== 'practice' || q.fit !== 'support') continue;
    const answers: number[][] = [];
    answers[i] = [q.answer];
    const saved = {...emptyPilot(), work: {[s.id]: {revision: s.revision, explored: true, answers, hints: []}}};
    assert.equal(texasAnswer(pilot, saved, {type: 'answer', topic: t.id, step: s.id, question: q.id, choice: q.answer}, setting)?.skill, null);
    return;
  }
  assert.fail('The pilot has no support question to test.');
});

test('damaged records are dropped and the list stays bounded', () => {
  const good = {topic: topic.id, step: step.id, skill: '3.2B', question: 'q', kind: 'check', attempt: 1, correct: true, hint: false, ...setting};
  assert.deepEqual(parseTexasAnswers('not json'), []);
  assert.deepEqual(parseTexasAnswers(null), []);
  assert.deepEqual(parseTexasAnswers(JSON.stringify([good, {...good, name: 'Ana'}, {...good, attempt: 0}])), [good]);
  assert.equal(parseTexasAnswers(JSON.stringify(Array(MAX_TEXAS_ANSWERS + 5).fill(good))).length, MAX_TEXAS_ANSWERS);
});

test('help from Nova before a first try leaves that answer out of the estimate', () => {
  // The lesson saves Nova's answer as a hint, so a helped answer adds no evidence.
  const alone = playStudent(pilot, topic, ['rrrrr']).work[step.id];
  const helped = playStudent(pilot, topic, ['rrhrr']).work[step.id];
  assert.equal(estimateSkill(step, helped).evidence, estimateSkill(step, alone).evidence - 1);
});

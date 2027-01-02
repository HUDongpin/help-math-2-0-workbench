import assert from 'node:assert/strict';
import test from 'node:test';

import {AVM1, ASArray} from '../src/hfr/avm';
import {finishedFinalQuizScore, isFinalQuizPage} from '../src/hfr/source-page-completion';
import {clearQuizAttempt, clearQuizRecords, parseQuizRecord, readQuizRecord, recordFinishedQuiz, startQuiz, type SavedQuiz} from '../src/quiz-record';
import {createCourseG04L03Fq002InteractionState, reduceCourseG04L03Fq002Interaction} from '../src/timelines/course-g04-l03-fq-002-quiz-interaction';

type State = ReturnType<typeof createCourseG04L03Fq002InteractionState>;
type Action = Parameters<typeof reduceCourseG04L03Fq002Interaction>[1];
const quiz: SavedQuiz<State, Action> = {
  animationId: 'course-g04-l03-fq-002',
  answers: ['answer'],
  create: createCourseG04L03Fq002InteractionState,
  reduce: reduceCourseG04L03Fq002Interaction,
  progress: ({questionOrder, responses, score}) => ({answered: responses.length, correct: score, total: questionOrder.length}),
};
function answer(count: number, seed = 3) {
  let state = quiz.create(seed);
  const actions: Action[] = [];
  for (let i = 0; i < count; i++) {
    const action: Action = {type: 'answer', questionId: state.currentQuestion!.id,
      sequenceNumber: state.sequenceNumber!, optionId: state.currentQuestion!.correctOptionId};
    state = quiz.reduce(state, action);
    actions.push(action);
  }
  return {state, attempt: {...quiz.progress(state), seed, replay: 0, actions}};
}

test('a student who returns gets the same questions and answers', () => {
  const {attempt, state} = answer(4);
  // The saved question order wins over the seed offered on the new visit.
  const resumed = startQuiz(quiz, 0, 0, JSON.parse(JSON.stringify(attempt)));
  assert.deepEqual(resumed.state, state);
  assert.equal(startQuiz(quiz, 0, 0, answer(10).attempt).state.phase, 'results');
});

test('Replay starts again and changing language does not', () => {
  const {attempt} = answer(4);
  assert.equal(startQuiz(quiz, 0, 1, attempt).state.responses.length, 0);
  assert.equal(startQuiz(quiz, 0, 1, {...attempt, replay: 1}).state.responses.length, 4);
});

test('a changed or damaged attempt starts again', () => {
  const {attempt} = answer(4);
  for (const broken of [{...attempt, correct: 1}, {...attempt, seed: 4}, {...attempt, actions: [{type: 'replay'}]}]) {
    assert.equal(startQuiz(quiz, 0, 0, broken).state.responses.length, 0);
  }
  for (const value of [null, '{', 'null', '{"version":2,"at":1}']) assert.equal(parseQuizRecord(value), null);
  assert.deepEqual(parseQuizRecord('{"version":1,"at":1,"attempt":{"total":3},"finished":{"correct":9,"total":3}}'), {version: 1, at: 1});
});

test('scores are stored in this browser and cleared with the lesson', t => {
  const saved = new Map<string, string>();
  Object.assign(globalThis, {window: {localStorage: {
    getItem: (key: string) => saved.get(key) ?? null,
    setItem: (key: string, value: string) => saved.set(key, value),
    removeItem: (key: string) => saved.delete(key),
  }}});
  t.after(() => Reflect.deleteProperty(globalThis, 'window'));
  recordFinishedQuiz('a', {correct: 7, total: 10});
  recordFinishedQuiz('b', {correct: 11, total: 10});
  assert.deepEqual(readQuizRecord('a')?.finished, {correct: 7, total: 10});
  assert.equal(readQuizRecord('b'), null);
  // Replay in the lesson controls drops the answers and keeps the last score.
  const {attempt} = answer(4);
  saved.set('helpmath:quiz:v1:a', JSON.stringify({version: 1, at: 1, attempt, finished: {correct: 7, total: 10}}));
  saved.set('helpmath:quiz:v1:c', JSON.stringify({version: 1, at: 1, attempt}));
  clearQuizAttempt('a');
  clearQuizAttempt('b');
  clearQuizAttempt('c');
  assert.equal(readQuizRecord('a')?.attempt, undefined);
  assert.deepEqual(readQuizRecord('a')?.finished, {correct: 7, total: 10});
  assert.equal(readQuizRecord('c'), null);
  clearQuizRecords(['a', 'b']);
  assert.equal(saved.size, 0);
});

test('a Grades 6–8 quiz gives a score only after its last question', () => {
  const globals = new Map<string, unknown>();
  const rt = Object.create(AVM1.prototype);
  const list = (length: number) => new ASArray(rt, Array(length).fill('Q1'));
  assert.equal(finishedFinalQuizScore(globals), null);
  globals.set('totalQuestionsCount', '10').set('arrayCorrectAnswer', list(6)).set('arrayWrongAnswer', list(3));
  assert.equal(finishedFinalQuizScore(globals), null);
  globals.set('arrayWrongAnswer', list(4));
  assert.deepEqual(finishedFinalQuizScore(globals), {correct: 6, total: 10});
  const lessonPagesByFile = {L3FQ01: 'intro', L3FQ02: 'questions'};
  assert.equal(isFinalQuizPage({key: 'questions', lessonPagesByFile}), true);
  assert.equal(isFinalQuizPage({key: 'intro', lessonPagesByFile}), false);
});

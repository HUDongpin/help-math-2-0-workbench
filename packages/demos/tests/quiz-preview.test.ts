import assert from 'node:assert/strict';
import {beforeEach, test} from 'node:test';
import {createElement} from 'react';
import {flushSync} from 'react-dom';
import {createRoot} from 'react-dom/client';

import {quizNeedsAnswers, QuizPreviewProvider, readQuizRecord, useSavedQuiz, type SavedQuiz} from '../src/quiz-record';

const ID = 'preview-quiz';
const KEY = `helpmath:quiz:v1:${ID}`;
type State = {answered: number};
type Action = {type: 'answer'} | {type: 'reset'};
const quiz: SavedQuiz<State, Action> = {
  animationId: ID,
  answers: ['answer'],
  create: () => ({answered: 0}),
  reduce: state => ({answered: state.answered + 1}),
  progress: ({answered}) => ({answered, correct: answered, total: 2}),
};

// The quiz below draws nothing, so React needs only a container and storage.
const saved = new Map<string, string>();
const calls: string[] = [];
const events = new EventTarget();
const document = {nodeType: 9, addEventListener() {}, removeEventListener() {}, activeElement: null};
const container = () => ({nodeType: 1, nodeName: 'DIV', tagName: 'DIV', namespaceURI: 'http://www.w3.org/1999/xhtml',
  ownerDocument: document, addEventListener() {}, removeEventListener() {}, textContent: ''});
Object.assign(document, {defaultView: events});
Object.assign(globalThis, {
  document,
  window: Object.assign(events, {document, HTMLIFrameElement: class {}, localStorage: {
    getItem: (key: string) => (calls.push('read'), saved.get(key) ?? null),
    setItem: (key: string, value: string) => (calls.push('write'), saved.set(key, value)),
    removeItem: (key: string) => (calls.push('remove'), saved.delete(key)),
  }}),
});

function open(preview: boolean) {
  let current!: readonly [State, (action: Action) => void];
  function Quiz() {
    current = useSavedQuiz(quiz, {seed: 1});
    return null;
  }
  const root = createRoot(container() as unknown as HTMLElement);
  const draw = () => root.render(createElement(QuizPreviewProvider, {value: preview}, createElement(Quiz)));
  flushSync(draw);
  return {
    answered: () => current[0].answered,
    // The second render flushes the effects of the first.
    send: (action: Action) => {flushSync(() => current[1](action)); flushSync(draw);},
    close: () => flushSync(() => root.unmount()),
  };
}

beforeEach(() => {
  saved.clear();
  calls.length = 0;
});

test('a student’s answers are saved and come back', () => {
  const first = open(false);
  first.send({type: 'answer'});
  first.close();
  assert.equal(readQuizRecord(ID)?.attempt?.answered, 1);
  const second = open(false);
  assert.equal(second.answered(), 1);
  second.close();
});

test('a teacher preview never reads, writes or clears the student’s saved quiz', () => {
  const student = open(false);
  student.send({type: 'answer'});
  student.close();
  const before = saved.get(KEY);
  assert.ok(before);
  calls.length = 0;

  const preview = open(true);
  assert.equal(preview.answered(), 0, 'the preview starts with an empty quiz');
  preview.send({type: 'answer'});
  preview.send({type: 'answer'});
  assert.equal(preview.answered(), 2, 'the preview quiz still works');
  preview.send({type: 'reset'});
  assert.equal(preview.answered(), 0);
  preview.close();
  assert.deepEqual(calls, []);
  assert.equal(saved.get(KEY), before);

  // Finishing the preview must not count as the student finishing this quiz.
  const back = open(false);
  assert.equal(back.answered(), 1);
  assert.equal(quizNeedsAnswers(ID), true);
  back.close();
});

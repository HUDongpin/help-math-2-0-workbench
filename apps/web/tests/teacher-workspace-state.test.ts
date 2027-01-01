import assert from 'node:assert/strict';
import test from 'node:test';

import {TEACHER_ATTENTION_SAMPLE, TEACHER_ROSTER_SAMPLE} from '../lib/learning-platform-sample-data';
import {TEACHER_CLASS} from '../lib/teacher-class-sample';
import {masteryLevel, percent, summarizeClass} from '../lib/teacher-class-summary';
import {parseTeacherWorkspace, TEACHER_WORKSPACE_DEFAULT} from '../lib/teacher-workspace-state';

test('class totals come from the listed students', () => {
  const summary = summarizeClass(TEACHER_CLASS);
  assert.equal(summary.students, 24);
  assert.equal(summary.englishLearners, 11);
  assert.equal(summary.working, 19);
  assert.equal(summary.questions, 37);
  assert.equal(summary.spanishQuestions, 12);
  assert.equal(percent(summary.negativeNumbers), '61%');
  assert.ok(summary.startingEnglishLearners <= summary.startingNegatives);
  assert.equal(new Set(TEACHER_CLASS.map(({name}) => name)).size, 24);
  for (const {name} of TEACHER_ATTENTION_SAMPLE) {
    assert.ok(TEACHER_CLASS.some((student) => student.name === name));
  }
  for (const {questions: [total, spanish]} of TEACHER_CLASS) assert.ok(spanish <= total);
  assert.deepEqual(
    TEACHER_CLASS.slice(0, 8).map(({name, englishLearner, values}) => ({name, englishLearner, values})),
    TEACHER_ROSTER_SAMPLE,
  );
  assert.equal(summarizeClass([]).negativeNumbers, 0);
});

test('mastery levels use the limits in the legend', () => {
  assert.deepEqual([0.49, 0.5, 0.79, 0.8].map(masteryLevel), ['starting', 'developing', 'developing', 'strong']);
});

test('saved teacher choices survive, and damaged ones fall back', () => {
  assert.equal(parseTeacherWorkspace(null), TEACHER_WORKSPACE_DEFAULT);
  for (const raw of ['{', 'null', '[]x', '{"reviewed":"Hugo S."}', '{"steps":[1]}']) {
    assert.equal(parseTeacherWorkspace(raw), TEACHER_WORKSPACE_DEFAULT);
  }
  const saved = parseTeacherWorkspace('{"reviewed":["Nobody","Hugo S.","Hugo S."],"steps":["TI","IR"],"words":[]}');
  assert.deepEqual(saved.reviewed, ['Hugo S.']);
  assert.deepEqual(saved.steps, ['IR', 'TI']);
  assert.deepEqual(saved.words, []);
  assert.deepEqual(saved.nova, TEACHER_WORKSPACE_DEFAULT.nova);
});

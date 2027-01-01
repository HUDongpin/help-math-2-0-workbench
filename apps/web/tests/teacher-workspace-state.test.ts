import assert from 'node:assert/strict';
import test from 'node:test';

import {TEACHER_ROSTER_SAMPLE} from '../lib/learning-platform-sample-data';
import {SCHOOL_CLASSES} from '../lib/school-sign-in-demo';
import {importedClass, SAMPLE_CLASSES} from '../lib/teacher-class-sample';
import {masteryLevel, percent, summarizeClass} from '../lib/teacher-class-summary';
import {
  nextSchoolDay,
  parseTeacherWorkspace,
  TEACHER_WORKSPACE_DEFAULT,
  toggled,
} from '../lib/teacher-workspace-state';

test('class totals come from the listed students', () => {
  const [period2, period4] = SAMPLE_CLASSES;
  const summary = summarizeClass(period2.results!.students, period2.results!.focus);
  assert.equal(summary.students, 24);
  assert.equal(summary.englishLearners, 11);
  assert.equal(summary.working, 19);
  assert.equal(summary.questions, 37);
  assert.equal(summary.spanishQuestions, 12);
  assert.equal(percent(summary.focusMastery), '61%');
  assert.deepEqual(
    period2.results!.students.slice(0, 8).map(({name, englishLearner, values}) => ({name, englishLearner, values})),
    TEACHER_ROSTER_SAMPLE,
  );
  assert.equal(summarizeClass(period4.results!.students, 1).students, 18);
  assert.equal(summarizeClass([], 1).focusMastery, 0);
});

test('each sample class is complete and keeps its own students', () => {
  const names = [...SAMPLE_CLASSES, ...SCHOOL_CLASSES].flatMap(({students}) => students);
  assert.equal(new Set(names).size, names.length);
  for (const {results, students} of SAMPLE_CLASSES) {
    assert.ok(results);
    for (const {name, aid} of results.checkIns) {
      assert.ok(students.includes(name));
      if (aid.kind === 'text') assert.ok(!aid.text.includes(aid.answer));
    }
    for (const {questions: [total, spanish], values} of results.students) {
      assert.ok(spanish <= total);
      assert.equal(values.length, results.skills.en.length);
    }
    assert.ok(summarizeClass(results.students, results.focus).startingFocus > 0);
  }
});

test('an imported class has names and no invented results', () => {
  for (const item of SCHOOL_CLASSES) {
    const {lesson, results, students} = importedClass(item);
    assert.equal(lesson, null);
    assert.equal(results, null);
    assert.equal(students, item.students);
  }
});

test('mastery levels use the limits in the legend', () => {
  assert.deepEqual([0.49, 0.5, 0.79, 0.8].map(masteryLevel), ['starting', 'developing', 'developing', 'strong']);
});

test('saved teacher choices survive, and damaged ones fall back', () => {
  for (const raw of [null, '{', 'null', '[]', '{"classes":[]}', '{"classes":{"period-2":{"date":"soon"}}}',
    '{"classes":{"period-2":{"reviewed":"Hugo S."}}}']) {
    assert.equal(parseTeacherWorkspace(raw), TEACHER_WORKSPACE_DEFAULT);
  }
  const saved = {classId: 'period-4', classes: {'period-4': {
    reviewed: ['Nora B.'], lesson: '5-5', date: '2027-01-04', plans: {'5-5': {steps: ['IR'], words: []}},
  }}};
  assert.deepEqual(parseTeacherWorkspace(JSON.stringify(saved)), saved);
  assert.deepEqual(toggled(['a', 'b'], 'a'), ['b']);
  assert.deepEqual(toggled(['b'], 'a'), ['b', 'a']);
});

test('the next school day skips weekends and crosses month ends', () => {
  assert.equal(nextSchoolDay('2027-01-04'), '2027-01-05');
  assert.equal(nextSchoolDay('2027-01-01'), '2027-01-04');
  assert.equal(nextSchoolDay('2027-01-02'), '2027-01-04');
  assert.equal(nextSchoolDay('2026-12-31'), '2027-01-01');
});

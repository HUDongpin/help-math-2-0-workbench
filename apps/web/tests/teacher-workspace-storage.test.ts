import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import test from 'node:test';

import {
  addStudentNote, parseTeacherWorkspace, readTeacherWorkspace, saveClassChoices, subscribeTeacherWorkspace,
  TEACHER_WORKSPACE_DEFAULT,
} from '../lib/teacher-workspace-state';
import {clearStudentNotes, TEACHER_WORKSPACE_STORAGE_KEY} from '../lib/teacher-workspace-storage';

function browser(blocked = false) {
  const saved = new Map<string, string>();
  const refuse = () => {throw new Error('storage is blocked');};
  Object.defineProperty(globalThis, 'window', {configurable: true, value: {
    addEventListener() {}, removeEventListener() {},
    localStorage: blocked ? {getItem: refuse, setItem: refuse} : {
      getItem: (key: string) => saved.get(key) ?? null,
      setItem: (key: string, value: string) => saved.set(key, value),
    },
  }});
  return saved;
}

for (const blocked of [false, true]) {
  test(`signing out removes only the notes${blocked ? ' when storage is blocked' : ''}`, () => {
    const saved = browser(blocked);
    saveClassChoices('period-2', {lesson: '4-3'});
    addStudentNote('period-2', 'Ana R.', 'Needs a number line');
    assert.equal(readTeacherWorkspace().classes['period-2'].notes?.['Ana R.'].length, 1);
    let told = 0;
    const stop = subscribeTeacherWorkspace(() => {told += 1;});
    clearStudentNotes();
    assert.deepEqual(readTeacherWorkspace().classes, {'period-2': {lesson: '4-3'}});
    assert.equal(told, 1);
    clearStudentNotes();
    assert.equal(told, 1, 'nothing left to clear');
    stop();
    if (!blocked) assert.doesNotMatch(saved.get(TEACHER_WORKSPACE_STORAGE_KEY)!, /number line/u);
  });
}

test('damaged saved choices do not stop a sign-out', () => {
  for (const raw of ['{', 'null', '[]', '{"classes":null}', '{"classes":{"a":null}}']) {
    const saved = browser();
    saved.set(TEACHER_WORKSPACE_STORAGE_KEY, raw);
    assert.doesNotThrow(clearStudentNotes, raw);
    assert.equal(saved.get(TEACHER_WORKSPACE_STORAGE_KEY), raw);
  }
});

test('saved choices need usable values; unknown fields are dropped', () => {
  const day = '2027-01-04';
  const choices = {
    reviewed: ['Ana R.'], nova: [], lesson: '4-3', date: day, teks: 'grade-4',
    plans: {'4-3': {steps: ['Warm up'], words: []}, '4-4': {}},
    notes: {'Ana R.': [{id: 'a', date: day, text: 'Needs a number line'}]},
  };
  const saved = {classId: 'period-2', classes: {'period-2': choices, 'period-4': {}}};
  const parse = (value: unknown) => parseTeacherWorkspace(JSON.stringify(value));
  assert.deepEqual(parse(saved), saved);
  assert.deepEqual(parse({...saved, extra: 1, classes: {...saved.classes, 'period-4': {extra: 1}}}), saved);
  for (const change of [
    {reviewed: 'Ana R.'}, {reviewed: ['']}, {nova: Array(61).fill('x')}, {lesson: 'x'.repeat(81)}, {lesson: null},
    {date: '4 January'}, {teks: 7}, {plans: []}, {plans: {'4-3': {steps: [1]}}}, {notes: {'Ana R.': {}}},
    {notes: {'Ana R.': [{id: 'a', date: day}]}}, {notes: {'Ana R.': [{id: 'a', date: day, text: 'x'.repeat(501)}]}},
    {notes: {'Ana R.': Array(21).fill(choices.notes['Ana R.'][0])}},
  ]) {
    assert.equal(parse({...saved, classes: {'period-2': {...choices, ...change}}}), TEACHER_WORKSPACE_DEFAULT, JSON.stringify(change));
  }
  for (const value of [null, [], {}, {classes: null}, {classId: '', classes: {}}, {classes: {'': {}}}]) {
    assert.equal(parse(value), TEACHER_WORKSPACE_DEFAULT, JSON.stringify(value));
  }
});

test('the home page and lessons stay clear of the schema library and teacher data', async () => {
  assert.doesNotMatch(await readFile(new URL('../lib/teacher-workspace-state.ts', import.meta.url), 'utf8'), /from 'zod'/u);
  for (const name of ['teacher-workspace-storage', 'teacher-help-demo']) {
    assert.doesNotMatch(await readFile(new URL(`../lib/${name}.ts`, import.meta.url), 'utf8'), /^import /mu, name);
  }
});

import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';

import {SAMPLE_CLASSES} from '../lib/teacher-class-sample';
import {masteryLevel} from '../lib/teacher-class-summary';
import {teacherConsoleAccess} from '../lib/teacher-console-access';
import {studentHistory} from '../lib/teacher-history';
import {classReportRows, levelCounts, toCsv} from '../lib/teacher-report';
import {classPath, classPathProgress, lessonTeks, pathLinks} from '../lib/teacher-teks';
import {dayBefore, parseTeacherWorkspace} from '../lib/teacher-workspace-state';
import type {PilotData} from '../lib/texas-pilot';

const pilot = JSON.parse(
  readFileSync(new URL('../../../curriculum/texas/pilot/runtime.json', import.meta.url), 'utf8'),
) as PilotData;
const [period2, period4] = SAMPLE_CLASSES;

test('the address alone opens the Teacher Console only without real accounts', () => {
  assert.equal(teacherConsoleAccess('disabled'), 'sample');
  assert.equal(teacherConsoleAccess('signed-in'), 'denied');
  assert.equal(teacherConsoleAccess('signed-out'), 'denied');
});

test('history ends at the mastery on the class board and uses school days', () => {
  for (const current of SAMPLE_CLASSES) {
    for (const student of current.results!.students) {
      const {sample, weeks, work} = studentHistory(current, student, '2027-01-03');
      assert.deepEqual(weeks.at(-1), {date: '2027-01-01', values: student.values});
      for (const skill of student.values.keys()) {
        const scores = weeks.map(({values}) => values[skill]);
        assert.deepEqual(scores, scores.toSorted((a, b) => a - b));
      }
      for (const {correct, total} of work) assert.ok(correct >= 0 && correct <= total);
      const checkIn = current.results!.checkIns.some(({name}) => name === student.name);
      assert.equal(sample !== null, checkIn, student.name);
    }
  }
  const grace = period2.results!.students.find(({name}) => name === 'Grace W.')!;
  assert.equal(new Set(studentHistory(period2, grace, '2027-01-06').weeks.map(({values}) => values[3])).size, 1);
  assert.equal(dayBefore('2027-03-01', 1), '2027-02-26');
});

test('the class report counts every student and leaves out English-learner status', () => {
  const rows = classReportRows(period2, 'en');
  assert.equal(rows.length, 25);
  assert.deepEqual(rows[1], ['Ana R.', '94%', '71%', '83%', '55%', '62%']);
  for (const {developing, starting, strong} of levelCounts(period2.results!)) {
    assert.equal(starting + developing + strong, 24);
  }
  assert.equal(levelCounts(period2.results!)[1].starting,
    period2.results!.students.filter(({values}) => masteryLevel(values[1]) === 'starting').length);
  assert.doesNotMatch(toCsv(rows), /\bEL\b|learner/i);
});

test('spreadsheet cells cannot run as formulas or break a row', () => {
  assert.equal(toCsv([['=1+1', 'a "b", c', 5]]), '\uFEFF"\'=1+1","a ""b"", c","5"\r\n');
});

test('related paths come from prerequisites and point both ways', () => {
  const links = new Map(pilot.topics.map((topic) => [topic, pathLinks(pilot, topic)]));
  for (const [topic, {after, before}] of links) {
    for (const earlier of before) assert.ok(links.get(earlier)!.after.includes(topic));
    for (const later of after) assert.ok(links.get(later)!.before.includes(topic));
  }
  const geometry = pilot.topics.find(({id}) => id === 'geometry')!;
  assert.deepEqual(links.get(geometry)!.before.map(({id}) => id).sort(), ['measure3', 'products4']);
});

test('a lesson shows the TEKS whose steps use its pages', () => {
  const codes = (key: string, fit: string) =>
    lessonTeks(pilot, key).filter((item) => item.fit === fit).map(({step}) => step.codes[0]);
  assert.deepEqual(codes('4-3', 'target'), ['6.2C', '6.2D']);
  assert.deepEqual(codes('4-1', 'support'), ['4.4B', '5.2B']);
  assert.ok(codes('4-10', 'target').includes('4.5C'));
  // Lesson 1 must not pick up lessons 10, 11 or 12.
  assert.ok(!codes('4-1', 'target').includes('4.5C'));
  assert.deepEqual(lessonTeks(pilot, '5-4'), []);
});

test('class progress exists only on the path the sample class is on', () => {
  for (const current of [period2, period4]) {
    const topic = classPath(pilot, current);
    assert.equal(topic.steps[0].grade, current.grade);
    const progress = classPathProgress(current, topic)!;
    const finished = progress.map((row) => row.finished);
    assert.deepEqual(finished, finished.toSorted((a, b) => b - a));
    assert.equal(progress.reduce((sum, {working}) => sum + working.length, 0) + finished.at(-1)!, current.students.length);
    // The path must agree with the main skill's scores on the class board.
    const {focus, students} = current.results!;
    const inLevel = (level: string) => students.filter(({values}) => masteryLevel(values[focus]) === level);
    assert.deepEqual(progress[0].working, inLevel('starting').map(({name}) => name));
    assert.equal(finished.at(-1), inLevel('strong').length);
    const other = pilot.topics.find((path) => path !== topic)!;
    assert.equal(classPathProgress(current, other), null);
    assert.equal(classPath(pilot, current, other.id), other);
    assert.equal(classPath(pilot, current, 'removed-path'), topic);
  }
});

test('a saved note that is too long is not trusted', () => {
  const saved = (text: string) => JSON.stringify({classes: {'period-2': {notes: {'Ana R.': [{id: 'a', date: '2027-01-04', text}]}}}});
  assert.equal(parseTeacherWorkspace(saved('Ready for page 12')).classes['period-2'].notes?.['Ana R.'].length, 1);
  assert.deepEqual(parseTeacherWorkspace(saved('x'.repeat(501))), {classes: {}});
});

import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import test from 'node:test';

import {
  findSchoolUser,
  parseSchoolClasses,
  SCHOOL_PLATFORMS,
  SCHOOL_USERS,
  schoolUserKey,
} from '../lib/school-sign-in-demo';
import {TEACHER_HELP_DEMO_STUDENT} from '../lib/teacher-help-demo';

test('each platform has one made-up teacher and student with separate keys', () => {
  assert.deepEqual(SCHOOL_PLATFORMS.map(({name}) => name), ['Google', 'Clever', 'ClassLink']);
  for (const {id} of SCHOOL_PLATFORMS) {
    assert.deepEqual(
      SCHOOL_USERS.filter(({platform}) => platform === id).map(({role}) => role),
      ['teacher', 'student'],
    );
  }
  assert.equal(new Set(SCHOOL_USERS.map(schoolUserKey)).size, SCHOOL_USERS.length);
  assert.ok(SCHOOL_USERS.every((user) => !('email' in user)));
  // "Ask my teacher" sends its requests under this name.
  assert.ok(SCHOOL_USERS.every(({role, name}) =>
    role === 'teacher' || name === TEACHER_HELP_DEMO_STUDENT));
});

test('a saved key finds the school record, and anything else is refused', () => {
  for (const user of SCHOOL_USERS) assert.equal(findSchoolUser(schoolUserKey(user)), user);
  const student = SCHOOL_USERS.find(({role}) => role === 'student')!;
  for (const key of [
    null, '', '{', 'teacher',
    JSON.stringify({...student, role: 'teacher'}),
    schoolUserKey({...student, district: 'another-district'}),
  ]) assert.equal(findSchoolUser(key), null);
});

test('damaged, unknown and repeated classes are dropped', () => {
  for (const raw of [null, '{', '{}', '"period-3"', '["unknown", 4]']) {
    assert.deepEqual(parseSchoolClasses(raw), []);
  }
  assert.deepEqual(
    parseSchoolClasses('["period-5","period-3","period-5"]'), ['period-3', 'period-5'],
  );
});

test('the practice sign-in makes no network request and stays out of AuthSession', async () => {
  const read = (path: string) => readFile(new URL(path, import.meta.url), 'utf8');
  for (const path of [
    '../lib/school-sign-in-demo.ts',
    '../components/auth/school-sign-in.tsx',
    '../components/school-class-import.tsx',
  ]) {
    assert.doesNotMatch(await read(path), /fetch\(|sendBeacon|https?:\/\/|<form|href=/u);
  }
  assert.doesNotMatch(await read('../lib/auth-session.ts'), /school/iu);
});

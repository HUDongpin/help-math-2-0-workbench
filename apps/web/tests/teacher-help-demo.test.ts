import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import test from 'node:test';

import {
  addTeacherHelp,
  parseTeacherHelp,
  TEACHER_HELP_EXAMPLES,
} from '../lib/teacher-help-demo';
import {TEACHER_ROSTER_SAMPLE} from '../lib/learning-platform-sample-data';

const request = {
  student: 'Ana R.', locale: 'en' as const, grade: 4, lesson: 3, section: 'Final Quiz',
  page: 'Page 1', question: ' Why is -5 less than -2? ', answer: 'It is farther left.', note: ' ',
};

test('a new request goes first and survives a reload', () => {
  const next = addTeacherHelp(TEACHER_HELP_EXAMPLES, request, 'one', 5);
  assert.equal(next.length, TEACHER_HELP_EXAMPLES.length + 1);
  assert.equal(next[0]?.question, 'Why is -5 less than -2?');
  assert.equal(next[0]?.note, '');
  assert.deepEqual(parseTeacherHelp(JSON.stringify(next)), next);
});

test('the list is capped, and damaged data falls back to the examples', () => {
  let list = TEACHER_HELP_EXAMPLES;
  for (let n = 0; n < 40; n += 1) list = addTeacherHelp(list, request, `r${n}`, n);
  assert.equal(list.length, 30);
  assert.equal(list[0]?.id, 'r39');
  for (const raw of [null, '{', '[{"id":1}]']) {
    assert.equal(parseTeacherHelp(raw), TEACHER_HELP_EXAMPLES);
  }
  assert.deepEqual(parseTeacherHelp('[]'), []);
});

test('examples use only the made-up class', () => {
  const names: readonly string[] = TEACHER_ROSTER_SAMPLE.map(({name}) => name);
  assert.ok(TEACHER_HELP_EXAMPLES.every(({student}) => names.includes(student)));
});

test('both sides need the local demo role and make no network request', async () => {
  const read = (path: string) => readFile(new URL(path, import.meta.url), 'utf8');
  assert.match(await read('../components/ask-my-teacher.tsx'), /!trial\?\.localOnly \|\| trial\.role !== 'student'\) return null/u);
  assert.match(await read('../components/teacher-help-requests.tsx'), /!trial\?\.localOnly \|\| trial\.role !== 'teacher'\) return null/u);
  // The public site mounts the same provider with sampleOnly set.
  assert.match(await read('../components/auth/trial-demo-provider.tsx'), /localOnly: !sampleOnly/u);
  assert.match(await read('../app/[locale]/layout.tsx'), /sampleOnly=\{publicDemo\}/u);
  assert.doesNotMatch(await read('../lib/teacher-help-demo.ts'), /fetch\(|sendBeacon/u);
  // A file loaded on demand changes the count the production build checks.
  for (const file of ['lesson-nova-tutor', 'teacher-class-board']) {
    assert.doesNotMatch(await read(`../components/${file}.tsx`), /next\/dynamic/u);
  }
});

import assert from 'node:assert/strict';
import {readdir, readFile} from 'node:fs/promises';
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

test('a saved request needs every field, in range, and nothing else', () => {
  const [good] = TEACHER_HELP_EXAMPLES;
  assert.deepEqual(parseTeacherHelp(JSON.stringify([good])), [good]);
  for (const change of [
    {id: ''}, {student: 'x'.repeat(41)}, {locale: 'fr'}, {grade: 0}, {grade: 4.5}, {lesson: 101},
    {section: null}, {question: ''}, {answer: 'x'.repeat(12_001)}, {note: 'x'.repeat(301)},
    {sentAt: -1}, {sentAt: '5'}, {helped: 1}, {unclear: undefined}, {extra: true},
  ]) {
    assert.equal(parseTeacherHelp(JSON.stringify([{...good, ...change}])), TEACHER_HELP_EXAMPLES, JSON.stringify(change));
  }
  assert.throws(() => addTeacherHelp([], {...request, question: '  '}, 'one', 5));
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

test('the large math text renderer stays out of the lesson player and home page', async () => {
  const folder = new URL('../components/', import.meta.url);
  const files = (await readdir(folder, {recursive: true})).filter((name) => /\.tsx?$/u.test(name));
  assert.ok(files.includes('nova-markdown.tsx'));
  for (const name of files) {
    assert.doesNotMatch(await readFile(new URL(name, folder), 'utf8'),
      /^import (?!type\b)[^;]*['"][^'"]*\/nova-markdown['"]/mu, name);
  }
});

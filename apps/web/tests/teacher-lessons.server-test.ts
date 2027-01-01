// Run with --conditions=react-server, outside the ordinary `*.test.ts` glob.
import assert from 'node:assert/strict';
import test from 'node:test';

import {LEARNING_SECTIONS} from '../lib/learning-platform-sample-data';
import {availableLearningLessons} from '../lib/learning-lesson-availability.server';
import {SAMPLE_CLASSES} from '../lib/teacher-class-sample';
import {LESSON_OBJECTIVES, lessonPreviewHref} from '../lib/teacher-lesson';
import {teacherLessons} from '../lib/teacher-lessons.server';

test('teachers can plan every lesson that opens, with its real steps and pages', () => {
  const available = availableLearningLessons().filter(({moduleCode}) => !moduleCode);
  const lessons = teacherLessons(available);
  for (const {grade, lesson, activePageCount, href} of available) {
    const planned = lessons.find(({key}) => key === `${grade}-${lesson}`);
    assert.equal(planned?.href, href);
    assert.equal(planned?.sections.reduce((sum, {pages}) => sum + pages, 0), activePageCount);
  }
  const negatives = lessons.find(({key}) => key === '4-3');
  assert.deepEqual(
    negatives?.sections.map(({code, pages}) => [code, pages]),
    LEARNING_SECTIONS.map(({code, pages}) => [code, pages]),
  );
  for (const {words} of lessons) assert.equal(new Set(words.map(({en}) => en)).size, words.length);
});

test('the sample classes keep their lesson when no lesson can be opened', () => {
  const lessons = teacherLessons([]);
  assert.deepEqual(lessons.map(({key}) => key), SAMPLE_CLASSES.map(({lesson}) => lesson));
  assert.ok(lessons.every(({href, key}) => href === null && LESSON_OBJECTIVES[key]));
});

test('a preview link keeps the lesson address', () => {
  assert.equal(lessonPreviewHref('/courses/4/3?mode=focus', 'IN'), '/courses/4/3?mode=focus&preview=IN');
  assert.equal(lessonPreviewHref('/courses/4/3', 'IN'), '/courses/4/3?preview=IN');
});

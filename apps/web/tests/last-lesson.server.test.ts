import assert from 'node:assert/strict';
import test from 'node:test';

import {lastLessonFor, parseLastLesson, parseLessonProgress} from '../lib/last-lesson';
import {wholeLessonCourseRegistrations} from '../lib/whole-lesson-course-registry';
import {createInitialG4L3WholeLessonProgress, visitG4L3Page} from '../lib/g4-l3-whole-lesson';
import {createInitialWholeLessonSessionProgress, visitWholeLessonPage} from '../lib/whole-lesson-session';

const registrations = wholeLessonCourseRegistrations();

test('every Grades 3–5 lesson gives home its steps, words and quiz', () => {
  assert.equal(registrations.length, 29);
  for (const registration of registrations) {
    const lesson = lastLessonFor(registration);
    const {descriptor} = registration;
    assert.deepEqual(parseLastLesson(JSON.stringify(lesson)), lesson, lesson.key);
    assert.equal(lesson.sections.flatMap(section => section.pages).length, descriptor.pages.length, lesson.key);
    assert.equal(new Set(lesson.sections.flatMap(section => section.pages)).size, descriptor.pages.length, lesson.key);
    assert.equal(lesson.quizIds.length, 3, lesson.key);
    assert.ok(lesson.words.length >= 3, `${lesson.key} has ${lesson.words.length} words`);
    assert.ok(lesson.words.every(word => !/practice|which form/i.test(word.en)), lesson.key);
  }
});

test('home reads the page saved by each kind of player', () => {
  const custom = registrations.find(({player}) => player.kind === 'preserved-custom')!;
  const g4L3 = lastLessonFor(custom);
  const page = custom.descriptor.pages[11]!.animationId;
  const visited = visitG4L3Page(createInitialG4L3WholeLessonProgress('en'), page);
  assert.equal(parseLessonProgress(JSON.stringify(visited), g4L3).current, page);

  const {descriptor} = registrations.find(({descriptor: {course}}) => course.grade === 3 && course.lesson === 1)!;
  const g3L1 = lastLessonFor({descriptor});
  const saved = g3L1.sections[2]!.pages[1]!;
  const progress = parseLessonProgress(JSON.stringify(
    visitWholeLessonPage(createInitialWholeLessonSessionProgress(descriptor, 'es'), descriptor, saved)), g3L1);
  assert.equal(progress.current, saved);
  assert.ok(progress.visited.has(saved));
});

test('damaged saved data reads as a new lesson', () => {
  const lesson = lastLessonFor(registrations[0]!);
  for (const value of [null, '', '{', 'null', '[]', '{"version":2}', JSON.stringify({...lesson, storageKey: 'other'})]) {
    assert.equal(parseLastLesson(value), null);
  }
  for (const value of [null, '{', 'null', '{"currentAnimationId":5,"reviewedAnimationIds":"x"}']) {
    const progress = parseLessonProgress(value, lesson);
    assert.equal(progress.current, lesson.sections[0]!.pages[0]);
    assert.equal(progress.reviewed.size, 0);
  }
});

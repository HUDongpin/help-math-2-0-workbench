import assert from 'node:assert/strict';
import test from 'node:test';

import {LESSON_CATALOG_SAMPLE} from '../lib/learning-platform-sample-data';
import {lessonDisplay} from '../lib/lesson-display';

test('elementary display order is continuous while the original lesson keys stay stable', () => {
  for (const [grade, sources] of [
    [3, [1, 2, 3, 4, 5, 6, 8, 9]],
    [4, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]],
    [5, [1, 2, 3, 4, 5, 6, 7, 8, 13]],
  ] as const) {
    const lessons = LESSON_CATALOG_SAMPLE.filter(row => row.grade === grade);
    assert.deepEqual(lessons.map(row => row.lesson), sources);
    assert.deepEqual(lessons.map(row => lessonDisplay(grade, row.lesson).number),
      sources.map((_, index) => index + 1));
  }
});

test('bilingual names use the source identity even when both G3 XML titles say Measurement', () => {
  assert.deepEqual(lessonDisplay(3, 8), {number: 7, en: 'Measurement', es: 'Medición'});
  assert.deepEqual(lessonDisplay(3, 9), {number: 8, en: 'Geometry', es: 'Geometría'});
  assert.deepEqual(lessonDisplay(5, 13), {number: 9, en: 'Geometry', es: 'Geometría'});
  for (const grade of [4, 6, 7, 8, null]) {
    assert.deepEqual(lessonDisplay(grade, 9), {number: 9});
  }
  assert.deepEqual(lessonDisplay(5, 8), {number: 8});
});

test('Grade 5 uses Place Value for lesson 1 and keeps Percents as lesson 2', () => {
  assert.deepEqual(lessonDisplay(5, 1), {number: 1, en: 'Place Value', es: 'Valor posicional'});
  assert.deepEqual(lessonDisplay(5, 2), {number: 2});
  assert.equal(LESSON_CATALOG_SAMPLE.find(row => row.grade === 5 && row.lesson === 2)?.title, 'Percents');
});

import assert from 'node:assert/strict';
import test from 'node:test';

import {lessonMark, matchesSearch} from '../lib/lesson-search';

test('a card is done only after every page was watched', () => {
  const saved = (watched: string[], visited: string[] = watched) =>
    JSON.stringify({reviewedAnimationIds: watched, visitedAnimationIds: visited});
  assert.equal(lessonMark(null, 3), 'new');
  assert.equal(lessonMark(saved([], ['a']), 3), 'new');
  assert.equal(lessonMark(saved([], ['a', 'b']), 3), 'started');
  assert.equal(lessonMark(saved(['a']), 3), 'started');
  assert.equal(lessonMark(saved(['a', 'a', 'a']), 3), 'started');
  assert.equal(lessonMark(saved(['a', 'b', 'c']), 3), 'done');
  // Grade 4 Lesson 3 uses the older field name.
  assert.equal(lessonMark('{"completedAnimationIds":["a","b","c"]}', 3), 'done');
  for (const damaged of ['{', '[]', '5', '{"reviewedAnimationIds":"abc"}']) assert.equal(lessonMark(damaged, 3), 'new');
});

test('search works in both languages, without accents and by number', () => {
  const card = ['grade grado 4 g4 lesson leccion 3 l3', 'Negative Numbers', 'Números negativos'];
  for (const query of ['', '  ', 'neg', 'NUMEROS', 'números neg', 'grade 4', 'lesson 3', 'g4 l3']) {
    assert.ok(matchesSearch(query, card), query);
  }
  for (const query of ['fractions', 'grade 5', 'lesson 13', 'umber']) assert.ok(!matchesSearch(query, card), query);
});

import assert from 'node:assert/strict';
import test from 'node:test';

import {
  PRACTICE_SCENES,
  STORY_PROBLEMS,
  dailyProblem,
  followUpProblem,
  localPracticeDay,
  practiceMode,
  readDailyStreak,
  recordDailyCompletion,
  solveDailyChallenge,
} from '../lib/student-practice';

function signedNumbers(text: string) {
  return (text.match(/[+−-]?\d+/gu) ?? []).map(value => Number(value.replace('−', '-')));
}

test('only the number line and daily modes override the story picker', () => {
  assert.equal(practiceMode('line'), 'line');
  assert.equal(practiceMode('daily'), 'daily');
  for (const mode of [undefined, '', 'stories', 'unknown', 'DAILY']) {
    assert.equal(practiceMode(mode), 'stories');
  }
});

test('each illustration has one position, distance and change problem with a unique correct choice', () => {
  // Initial values and upward movements come from the three illustrated scenarios.
  const scenarios = [
    {scene: 'dive', prefix: 'dive', start: -3, rise: 2, unit: ' m', alt: [/submarine.*three/i, /submarino.*tres/i]},
    {scene: 'temperature', prefix: 'cabin', start: -3, rise: 5, unit: ' °C', alt: [/thermometer.*three/i, /termómetro.*tres/i]},
    {scene: 'elevator', prefix: 'lift', start: -2, rise: 3, unit: '', alt: [/elevator.*two/i, /ascensor.*dos/i]},
  ] as const;
  assert.equal(STORY_PROBLEMS.length, 9);
  assert.equal(Object.keys(PRACTICE_SCENES).length, scenarios.length);
  for (const {scene, prefix, start, rise, unit, alt} of scenarios) {
    const illustration = PRACTICE_SCENES[scene];
    assert.equal(illustration.unit, unit);
    assert.match(illustration.alt[0], alt[0]);
    assert.match(illustration.alt[1], alt[1]);
    for (const [suffix, skill, level, answer] of [
      ['position', 'signed-position', 1, start],
      ['distance', 'distance-to-zero', 2, 0 - start],
      ['change', 'signed-change', 3, start + rise],
    ] as const) {
      const id = `${prefix}-${suffix}`;
      const problem = STORY_PROBLEMS.find(item => item.id === id);
      assert.ok(problem, id);
      assert.equal(problem.scene, scene, id);
      assert.equal(problem.skill, skill, id);
      assert.equal(problem.level, level, id);
      assert.equal(problem.answer, answer, id);
      assert.ok(problem.choices.every(Number.isInteger), id);
      assert.equal(new Set(problem.choices).size, 3, id);
      assert.deepEqual(problem.choices.filter(value => value === answer), [answer], id);
      if (skill === 'signed-change') {
        for (const prompt of problem.prompt) {
          assert.deepEqual(signedNumbers(prompt), [start, rise], id);
        }
      }
    }
  }
});

test('English and Spanish descriptions, questions and feedback share the same signed numbers', () => {
  for (const problem of STORY_PROBLEMS) {
    const {title, alt} = PRACTICE_SCENES[problem.scene];
    for (const [en, es] of [title, alt, problem.prompt, problem.hint, problem.explanation]) {
      assert.ok(en.trim() && es.trim(), problem.id);
      assert.notEqual(en, es, problem.id);
      assert.deepEqual(signedNumbers(es), signedNumbers(en), problem.id);
    }
  }
});

test('the local date selects one problem all day and rotates through the whole bank', () => {
  const day = localPracticeDay(new Date(2024, 1, 29));
  assert.equal(localPracticeDay(new Date(2024, 1, 29, 23, 59, 59, 999)), day);
  assert.equal(localPracticeDay(new Date(2024, 2, 1)), day + 1);
  assert.equal(dailyProblem(0), STORY_PROBLEMS[0]);
  assert.equal(dailyProblem(-1), STORY_PROBLEMS.at(-1));
  const cycle = STORY_PROBLEMS.map((_, i) => dailyProblem(day + i));
  assert.deepEqual(new Set(cycle), new Set(STORY_PROBLEMS));
  for (const [i, problem] of cycle.entries()) {
    assert.notEqual(problem.scene, dailyProblem(day + i + 1).scene);
  }
  assert.equal(dailyProblem(day + cycle.length), dailyProblem(day));
});

test('a 23-hour or 25-hour day counts as one local calendar day', () => {
  const originalZone = process.env.TZ;
  try {
    process.env.TZ = 'America/Los_Angeles';
    for (const [month, date, hours] of [[2, 8, 23], [10, 1, 25]] as const) {
      const start = new Date(2026, month, date);
      const next = new Date(2026, month, date + 1);
      assert.equal(next.getTime() - start.getTime(), hours * 3_600_000);
      const day = localPracticeDay(start);
      assert.equal(localPracticeDay(new Date(next.getTime() - 1)), day);
      assert.equal(localPracticeDay(next), day + 1);
      assert.deepEqual(
        solveDailyChallenge({lastDay: day, days: 4}, localPracticeDay(next)),
        {lastDay: day + 1, days: 5},
      );
    }
  } finally {
    if (originalZone === undefined) delete process.env.TZ;
    else process.env.TZ = originalZone;
  }
});

test('missing, corrupted, stale, future and impossible local counters are ignored', () => {
  const today = 20_000;
  for (const raw of [null, '', '{', 'null', '[]', '{}', 'true', '42']) {
    assert.equal(readDailyStreak(raw, today), null);
  }
  for (const lastDay of [today - 2, today + 1, today - 0.5, String(today), null]) {
    assert.equal(readDailyStreak(JSON.stringify({lastDay, days: 2}), today), null);
  }
  for (const lastDay of [today, today - 1]) {
    for (const days of [0, -1, 1.5, '2', null, lastDay + 2, Number.MAX_SAFE_INTEGER + 1]) {
      const record = JSON.stringify({lastDay, days});
      assert.equal(readDailyStreak(record, today), null, record);
    }
  }
});

test('solving twice, including after reload, counts once, and skipping a day restarts the streak', () => {
  const day = 20_000;
  const first = solveDailyChallenge(null, day);
  assert.deepEqual(first, {lastDay: day, days: 1});
  const saved = JSON.stringify(first);
  assert.deepEqual(solveDailyChallenge(readDailyStreak(saved, day), day), first);
  const second = solveDailyChallenge(readDailyStreak(saved, day + 1), day + 1);
  assert.deepEqual(second, {lastDay: day + 1, days: 2});
  assert.deepEqual(solveDailyChallenge(second, day + 1), second);
  assert.equal(readDailyStreak(JSON.stringify(second), day + 3), null);
  assert.deepEqual(solveDailyChallenge(second, day + 3), {lastDay: day + 3, days: 1});
});

test('a challenge solved just after local midnight counts for the day it was shown', () => {
  const day = localPracticeDay(new Date(2026, 11, 31, 23, 59, 59));
  const today = localPracticeDay(new Date(2027, 0, 1, 0, 0, 1));
  assert.equal(today, day + 1);
  const yesterday = {lastDay: day - 1, days: 4};
  const solved = {lastDay: day, days: 5};
  // The streak may be in storage, in memory only, or in both.
  assert.deepEqual(recordDailyCompletion(JSON.stringify(yesterday), yesterday, day, today), solved);
  assert.deepEqual(recordDailyCompletion(JSON.stringify(yesterday), null, day, today), solved);
  assert.deepEqual(recordDailyCompletion(null, yesterday, day, today), solved);
  assert.deepEqual(recordDailyCompletion(null, null, day, today), {lastDay: day, days: 1});
  // The same moment before midnight gives the same result, and repeating it adds nothing.
  assert.deepEqual(recordDailyCompletion(JSON.stringify(yesterday), yesterday, day, day), solved);
  assert.deepEqual(recordDailyCompletion(JSON.stringify(solved), solved, day, today), solved);
  // The new day's challenge is still open and continues the streak.
  const kept = readDailyStreak(JSON.stringify(solved), today);
  assert.deepEqual(kept, solved);
  assert.deepEqual(recordDailyCompletion(JSON.stringify(solved), kept, today, today), {lastDay: today, days: 6});
});

test('a late answer never replaces a newer day saved by another tab', () => {
  const day = 20_000;
  const newer = {lastDay: day + 1, days: 6};
  for (const memory of [null, {lastDay: day - 1, days: 4}, {lastDay: day, days: 5}]) {
    assert.deepEqual(recordDailyCompletion(JSON.stringify(newer), memory, day, day + 1), newer);
  }
});

test('help repeats the skill in another scene and independent success advances a level, wrapping at three', () => {
  for (const problem of STORY_PROBLEMS) {
    const support = followUpProblem(problem, true);
    const success = followUpProblem(problem, false);
    assert.ok(STORY_PROBLEMS.includes(support));
    assert.ok(STORY_PROBLEMS.includes(success));
    assert.notEqual(support.scene, problem.scene);
    assert.equal(support.skill, problem.skill);
    assert.equal(support.level, problem.level);
    assert.notEqual(success.scene, problem.scene);
    assert.equal(success.level, problem.level === 3 ? 1 : problem.level + 1);
  }
});

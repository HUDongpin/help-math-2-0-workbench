import assert from 'node:assert/strict';
import test from 'node:test';

import {TRIAL_DURATION_MS, TRIAL_TIME_KEY, TrialClock} from '../lib/trial-clock';

function memoryStorage() {
  const data = new Map<string, string>();
  return {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => data.set(key, value),
  };
}

test('only active intervals count, including when activation events repeat', () => {
  let now = 0;
  const storage = memoryStorage();
  const clock = new TrialClock(storage, () => now);
  now += 60_000;
  assert.equal(clock.remainingMs(), 300_000);
  clock.setActive(true);
  now += 70_000;
  clock.setActive(true);
  assert.equal(clock.remainingMs(), 230_000);
  now += 10_000;
  clock.setActive(false);
  assert.equal(storage.getItem(TRIAL_TIME_KEY), '220000');
  now += 600_000;
  clock.setActive(false);
  assert.equal(clock.remainingMs(), 220_000);
  clock.setActive(true);
  now += 20_000;
  assert.equal(clock.remainingMs(), 200_000);
});

test('saving a running clock preserves fractions, keeps counting and survives navigation', () => {
  let now = 0;
  const storage = memoryStorage();
  const clock = new TrialClock(storage, () => now);
  clock.setActive(true);
  now = 10_000.25;
  clock.save();
  assert.equal(storage.getItem(TRIAL_TIME_KEY), '289999.75');
  now = 40_000;
  clock.save();
  assert.equal(clock.remainingMs(), 260_000);
  const nextLesson = new TrialClock(storage, () => now);
  now += 50_000;
  assert.equal(nextLesson.remainingMs(), 260_000);
  assert.equal(new TrialClock(memoryStorage(), () => now).remainingMs(), TRIAL_DURATION_MS);
});

test('expiry survives pauses, reactivation and reload without negative time', () => {
  let now = 0;
  const storage = memoryStorage();
  const clock = new TrialClock(storage, () => now);
  clock.setActive(true);
  now = TRIAL_DURATION_MS - 1;
  assert.equal(clock.remainingMs(), 1);
  now++;
  assert.equal(clock.remainingMs(), 0);
  now += 1_000;
  clock.setActive(false);
  clock.setActive(true);
  assert.equal(clock.remainingMs(), 0);
  assert.equal(new TrialClock(storage, () => now).remainingMs(), 0);
});

test('missing or inaccessible storage does not interrupt in-memory accounting', () => {
  const blocked = () => { throw new Error('Storage unavailable'); };
  for (const storage of [null, {getItem: blocked, setItem: blocked}]) {
    let now = 0;
    const clock = new TrialClock(storage, () => now);
    clock.setActive(true);
    now += 12_000;
    clock.setActive(false);
    now += 10_000;
    assert.equal(clock.remainingMs(), 288_000);
  }
});

test('stored values are restricted to the trial duration', () => {
  const storage = memoryStorage();
  for (const invalid of [' ', 'invalid', 'Infinity', '400000']) {
    storage.setItem(TRIAL_TIME_KEY, invalid);
    assert.equal(new TrialClock(storage).remainingMs(), TRIAL_DURATION_MS);
  }
  storage.setItem(TRIAL_TIME_KEY, '-1');
  assert.equal(new TrialClock(storage).remainingMs(), 0);
});

import assert from "node:assert/strict";
import test from "node:test";
import {createPausableTimeouts} from "../src/use-pausable-timeouts";

function fakeClock() {
  let now = 0;
  let nextHandle = 0;
  const tasks = new Map<number, {callback: () => void; dueAt: number}>();
  return {
    now: () => now,
    setTimeout: (callback: () => void, delayMs: number) => {
      const handle = ++nextHandle;
      tasks.set(handle, {callback, dueAt: now + delayMs});
      return handle as unknown as ReturnType<typeof setTimeout>;
    },
    clearTimeout: (handle: ReturnType<typeof setTimeout>) => {
      tasks.delete(handle as unknown as number);
    },
    advance: (ms: number) => {
      const end = now + ms;
      while (true) {
        const task = [...tasks].sort((a, b) => a[1].dueAt - b[1].dueAt)[0];
        if (!task || task[1].dueAt > end) break;
        now = task[1].dueAt;
        tasks.delete(task[0]);
        task[1].callback();
      }
      now = end;
    },
    queuedCallbacks: () => [...tasks.values()].map(({callback}) => callback),
  };
}

test("feedback resumes with its remaining playing time across repeated pauses", () => {
  const clock = fakeClock();
  const timers = createPausableTimeouts(false, clock);
  let fired = 0;
  timers.schedule(() => fired++, 1000);
  clock.advance(400);
  timers.setPaused(true);
  clock.advance(10_000);
  assert.equal(fired, 0);
  timers.setPaused(false);
  clock.advance(200);
  timers.setPaused(true);
  clock.advance(5000);
  timers.setPaused(false);
  clock.advance(399);
  assert.equal(fired, 0);
  clock.advance(1);
  assert.equal(fired, 1);
  clock.advance(1000);
  assert.equal(fired, 1);
});

test("feedback scheduled while paused starts only after resume", () => {
  const clock = fakeClock();
  const timers = createPausableTimeouts(true, clock);
  let fired = false;
  timers.schedule(() => { fired = true; }, 500);
  clock.advance(3000);
  timers.setPaused(true);
  assert.equal(fired, false);
  timers.setPaused(false);
  clock.advance(499);
  assert.equal(fired, false);
  clock.advance(1);
  assert.equal(fired, true);
});

test("Replay invalidates even callbacks already queued by the timer host", () => {
  const clock = fakeClock();
  const timers = createPausableTimeouts(false, clock);
  let oldFired = 0;
  let newFired = 0;
  timers.schedule(() => oldFired++, 100);
  const [queued] = clock.queuedCallbacks();
  timers.clearTimers();
  timers.schedule(() => newFired++, 100);
  queued!();
  clock.advance(100);
  assert.equal(oldFired, 0);
  assert.equal(newFired, 1);
});

test("a canceled pre-pause callback cannot fire early after resume", () => {
  const clock = fakeClock();
  const timers = createPausableTimeouts(false, clock);
  let fired = false;
  timers.schedule(() => { fired = true; }, 500);
  const [queued] = clock.queuedCallbacks();
  clock.advance(100);
  timers.setPaused(true);
  queued!();
  timers.setPaused(false);
  queued!();
  assert.equal(fired, false);
  clock.advance(400);
  assert.equal(fired, true);
});

test("unmount clears all paused branches without reviving them", () => {
  const clock = fakeClock();
  const timers = createPausableTimeouts(false, clock);
  const fired: number[] = [];
  timers.schedule(() => fired.push(1), 100);
  timers.schedule(() => fired.push(2), 200);
  timers.setPaused(true);
  timers.clearTimers();
  timers.setPaused(false);
  clock.advance(10_000);
  assert.deepEqual(fired, []);
});

test("completed feedback can start a new owned delay and preserve branch order", () => {
  const clock = fakeClock();
  const timers = createPausableTimeouts(false, clock);
  const phases: string[] = [];
  timers.schedule(() => {
    phases.push("awaiting-close");
    timers.schedule(() => phases.push("idle"), 200);
  }, 500);
  clock.advance(500);
  timers.setPaused(true);
  clock.advance(2000);
  assert.deepEqual(phases, ["awaiting-close"]);
  timers.setPaused(false);
  clock.advance(200);
  assert.deepEqual(phases, ["awaiting-close", "idle"]);
});

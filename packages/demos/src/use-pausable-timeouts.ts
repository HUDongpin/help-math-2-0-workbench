"use client";

import {useEffect, useLayoutEffect, useState} from "react";

interface TimeoutClock {
  now(): number;
  setTimeout(callback: () => void, delayMs: number): ReturnType<typeof setTimeout>;
  clearTimeout(handle: ReturnType<typeof setTimeout>): void;
}

const browserClock: TimeoutClock = {
  now: () => performance.now(),
  setTimeout: (callback, delayMs) => setTimeout(callback, delayMs),
  clearTimeout: (handle) => clearTimeout(handle),
};

/** Feedback delays count playing time; Replay/unmount invalidate queued callbacks. */
export function createPausableTimeouts(paused = false, clock: TimeoutClock = browserClock) {
  interface PendingTimeout {
    callback: () => void;
    remainingMs: number;
    dueAt: number;
    handle: ReturnType<typeof setTimeout> | null;
    generation: number;
  }
  const pending = new Set<PendingTimeout>();
  const cancel = (entry: PendingTimeout) => {
    entry.generation += 1;
    if (entry.handle !== null) clock.clearTimeout(entry.handle);
    entry.handle = null;
  };
  const arm = (entry: PendingTimeout) => {
    entry.dueAt = clock.now() + entry.remainingMs;
    const generation = ++entry.generation;
    entry.handle = clock.setTimeout(() => {
      if (paused || !pending.has(entry) || entry.generation !== generation) return;
      pending.delete(entry);
      entry.handle = null;
      entry.callback();
    }, entry.remainingMs);
  };
  return {
    schedule: (callback: () => void, delayMs: number) => {
      const entry: PendingTimeout = {
        callback, remainingMs: Math.max(0, delayMs), dueAt: 0, handle: null, generation: 0,
      };
      pending.add(entry);
      if (!paused) arm(entry);
    },
    clearTimers: () => {
      for (const entry of pending) cancel(entry);
      pending.clear();
    },
    setPaused: (nextPaused: boolean) => {
      if (paused === nextPaused) return;
      paused = nextPaused;
      for (const entry of pending) {
        if (paused) {
          entry.remainingMs = Math.max(0, entry.dueAt - clock.now());
          cancel(entry);
        } else {
          arm(entry);
        }
      }
    },
  };
}

const useClientLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

export function usePausableTimeouts(paused: boolean | undefined) {
  const [timeouts] = useState(() => createPausableTimeouts(Boolean(paused)));
  useClientLayoutEffect(() => timeouts.setPaused(Boolean(paused)), [paused, timeouts]);
  useEffect(() => timeouts.clearTimers, [timeouts]);
  return timeouts;
}

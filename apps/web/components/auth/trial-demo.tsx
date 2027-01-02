'use client';

import {createContext, useContext, useEffect, type ReactNode} from 'react';

import type {SchoolUser} from '@/lib/school-sign-in-demo';
import type {TrialClock} from '@/lib/trial-clock';

export type DemoRole = 'student' | 'teacher';
export type TrialDemo = {
  clock: TrialClock;
  role: DemoRole | null;
  /** An invited guest: no time limit, and both the student and teacher views. */
  invited: boolean;
  /** False on the public site, which offers the same sample sign-in. */
  localOnly: boolean;
  /** Set only after a practice Google, Clever or ClassLink sign-in. */
  schoolUser: SchoolUser | null;
  dialogOpen: boolean;
  guard: (proceed: () => void) => boolean;
  controls: (initialRole?: DemoRole, onRoleChange?: (role: DemoRole) => void) => ReactNode;
};

// Absent in the ordinary workspace. Demo roles never enter AuthSession.
export const TrialContext = createContext<TrialDemo | null>(null);

export function useTrialDemo() {
  return useContext(TrialContext);
}

export function TrialAccount({role, onChange}: {
  role?: DemoRole;
  onChange?: (role: DemoRole) => void;
}) {
  return useTrialDemo()?.controls(role, onChange) ?? null;
}

const allow = () => true;

export function useTrialLesson(active: boolean) {
  const trial = useTrialDemo();
  const clock = trial?.clock;
  const running = active && !trial?.role && !trial?.invited && !trial?.dialogOpen;

  useEffect(() => {
    if (!clock || !running) return;
    let left = false;
    const sync = () => clock.setActive(!left && document.visibilityState === 'visible');
    const stop = () => clock.setActive(false);
    // A page restored from browser history gets a fresh clock in the provider.
    // Do not let the cached document overwrite the newer tab balance.
    const leave = () => {
      left = true;
      stop();
    };
    sync();
    document.addEventListener('visibilitychange', sync);
    window.addEventListener('pagehide', leave);
    return () => {
      stop();
      document.removeEventListener('visibilitychange', sync);
      window.removeEventListener('pagehide', leave);
    };
  }, [clock, running]);

  return {dialogOpen: trial?.dialogOpen ?? false, guard: trial?.guard ?? allow};
}

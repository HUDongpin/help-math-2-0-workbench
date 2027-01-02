'use client';

import {Clock3, LogOut} from 'lucide-react';
import {useEffect, useRef, useState, useSyncExternalStore, type ReactNode} from 'react';

import {Link, usePathname} from '@/i18n/navigation';
import type {AppLocale} from '@/i18n/routing';
import {
  clearSchoolClasses,
  findSchoolUser,
  SCHOOL_USER_STORAGE_KEY,
  schoolPlatform,
  schoolUserKey,
  type SchoolUser,
} from '@/lib/school-sign-in-demo';
import {clearStudentNotes} from '@/lib/teacher-workspace-storage';
import {TrialClock} from '@/lib/trial-clock';
import {trialLimitsCourse} from '@/lib/trial-demo-access';

import {TrialContext, type DemoRole, type TrialDemo} from './trial-demo';
import {TrialLoginDialog} from './trial-login-dialog';
import styles from './trial-demo.module.css';

const subscribe = () => () => {};
const ROLE_KEY = 'helpmath:trial-demo-role:v1';
type Prompt = {
  initialRole: DemoRole;
  expired: boolean;
  proceed?: (role: DemoRole) => void;
};

function readVisit() {
  let storage: Storage | null = null;
  let role: DemoRole | null = null;
  let schoolUser: SchoolUser | null = null;
  try {
    storage = typeof window === 'undefined' ? null : window.sessionStorage;
    const value = storage?.getItem(ROLE_KEY);
    if (value === 'teacher' || value === 'student') role = value;
    schoolUser = findSchoolUser(storage?.getItem(SCHOOL_USER_STORAGE_KEY) ?? null);
    // The school's record decides the role.
    if (schoolUser) role = schoolUser.role;
  } catch {
    // The current visit can still run in memory.
  }
  return {clock: new TrialClock(storage), role, schoolUser, storage, revision: 0};
}

type PageProps = {children: ReactNode; locale: AppLocale; sampleOnly: boolean};

export function TrialDemoProvider({children, locale, sampleOnly}: PageProps) {
  const path = usePathname();
  const [visit, setVisit] = useState(readVisit);
  useEffect(() => {
    // A restored document must use the latest balance from this tab.
    const restore = (event: PageTransitionEvent) => {
      if (event.persisted) {
        const latest = readVisit();
        setVisit(previous => ({...latest, revision: previous.revision + 1}));
      }
    };
    window.addEventListener('pageshow', restore);
    return () => window.removeEventListener('pageshow', restore);
  }, []);

  if (path !== '/' && !trialLimitsCourse(path)) return children;
  return <TrialPage key={visit.revision + path} visit={visit} course={path !== '/'} locale={locale}
    sampleOnly={sampleOnly} onAccountChange={(role, schoolUser) => setVisit({...visit, role, schoolUser})}>
    {children}
  </TrialPage>;
}

function TrialPage({children, course, locale, visit, onAccountChange, sampleOnly}: PageProps & {
  course: boolean;
  visit: ReturnType<typeof readVisit>;
  onAccountChange: (role: DemoRole | null, schoolUser: SchoolUser | null) => void;
}) {
  const {clock, storage, role, schoolUser} = visit;
  const ready = useSyncExternalStore(subscribe, () => true, () => false);
  const es = locale === 'es';
  const [restoreHome] = useState(() => !course && Boolean(role));
  const signedIn = useRef(Boolean(role));
  // Only check admission on entry. Zero on the running page is a grace period.
  const [blocked, setBlocked] = useState(() => course && !role && clock.remainingMs() === 0);
  const [prompt, setPrompt] = useState<Prompt | null>(() =>
    blocked ? {initialRole: 'student', expired: true} : null,
  );

  function changeAccount(next: DemoRole | null, nextUser: SchoolUser | null = null) {
    signedIn.current = Boolean(next);
    clearSchoolClasses();
    clearStudentNotes();
    onAccountChange(next, nextUser);
    try {
      if (nextUser) storage?.setItem(SCHOOL_USER_STORAGE_KEY, schoolUserKey(nextUser));
      else storage?.removeItem(SCHOOL_USER_STORAGE_KEY);
      if (next) storage?.setItem(ROLE_KEY, next);
      else storage?.removeItem(ROLE_KEY);
    } catch {
      // Nothing sensitive is persisted. This is only the sample role.
    }
  }

  const trial: TrialDemo = {
    clock, role, schoolUser, localOnly: !sampleOnly, dialogOpen: Boolean(prompt),
    guard(proceed) {
      if (signedIn.current || clock.remainingMs() > 0) return true;
      setPrompt({initialRole: 'student', expired: true, proceed});
      return false;
    },
    controls(initialRole = 'student', onRoleChange) {
      return <div className={styles.actions} data-trial-account={role ?? 'guest'}>
        {role ? <>
          <span className={styles.account}>
            {role === 'student' ? (es ? 'Estudiante' : 'Student') : (es ? 'Docente' : 'Teacher')}{schoolUser && ` · ${schoolPlatform(schoolUser.platform).name}`} · Demo
          </span>
          <button className={styles.action} type="button" onClick={() => {
            changeAccount(null);
            onRoleChange?.('student');
          }}>
            <LogOut size={16} aria-hidden="true" /> {es ? 'Salir' : 'Sign out'}
          </button>
        </> : <>
          <RemainingTime clock={clock} es={es} />
          <button aria-haspopup="dialog" className={styles.action} type="button"
            onClick={() => setPrompt({initialRole, expired: false, proceed: onRoleChange})}>
            {es ? 'Iniciar sesión' : 'Sign In'}
          </button>
        </>}
      </div>;
    },
  };

  // Keep the server-rendered lesson background. Per-tab state is only
  // available after hydration, including when returning to a signed-in tab.
  if (!ready) return <TrialContext.Provider value={null}>{children}</TrialContext.Provider>;
  return <TrialContext.Provider key={restoreHome ? "restored" : null} value={trial}>
    {blocked ? <main id="main-content" className={styles.blocked}>
      <h1>{es ? 'Tu prueba de 5 minutos terminó' : 'Your 5-minute preview has ended'}</h1>
      <button type="button" className={styles.action}
        onClick={() => setPrompt({initialRole: 'student', expired: true})}>
        {es ? 'Iniciar sesión para continuar' : 'Sign In to Continue'}
      </button>
      <Link href="/?screen=lessons">{es ? 'Lecciones' : 'Lessons'}</Link>
    </main> : children}
    {prompt && <TrialLoginDialog
      sampleOnly={sampleOnly}
      locale={locale}
      expired={prompt.expired}
      initialRole={prompt.initialRole}
      onDismiss={() => setPrompt(null)}
      onSuccess={(next, nextUser) => {
        changeAccount(next, nextUser);
        setPrompt(null);
        setBlocked(false);
        prompt.proceed?.(next);
      }}
    />}
  </TrialContext.Provider>;
}

// Only the small time label redraws on ticks, never the lesson canvas.
function RemainingTime({clock, es}: {clock: TrialClock; es: boolean}) {
  const [seconds, setSeconds] = useState(() => Math.ceil(clock.remainingMs() / 1000));
  useEffect(() => {
    const interval = window.setInterval(() => {
      const remaining = Math.ceil(clock.remainingMs() / 1000);
      setSeconds(remaining);
      if (!remaining) {
        clock.save();
        window.clearInterval(interval);
      }
    }, 250);
    return () => window.clearInterval(interval);
  }, [clock]);
  const time = [Math.floor(seconds / 60), seconds % 60].map(n => String(n).padStart(2, '0')).join(':');
  const label = es ? 'Tiempo de prueba restante' : 'Free preview time remaining';
  return <span role="timer" aria-label={label} className={styles.time} data-ending={seconds <= 60}>
    <Clock3 aria-hidden="true" size={16} />
    <span>{es ? 'Prueba' : 'Preview'}</span>
    <strong>{time}</strong>
  </span>;
}

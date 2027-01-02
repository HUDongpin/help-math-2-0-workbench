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

type PageProps = {children: ReactNode; guestEnabled: boolean; locale: AppLocale; sampleOnly: boolean};

async function signInGuest(username: string, password: string) {
  try {
    const response = await fetch('/api/guest-access', {
      body: JSON.stringify({username, password}),
      headers: {'Content-Type': 'application/json'},
      method: 'POST', redirect: 'error', signal: AbortSignal.timeout(10_000),
    });
    return response.status === 204 ? 'ok' : response.status === 401 ? 'refused' : 'unavailable';
  } catch {
    return 'unavailable';
  }
}

async function currentGuest() {
  try {
    const response = await fetch('/api/guest-access', {
      cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(10_000),
    });
    return response.ok && (await response.json()).invited === true;
  } catch {
    return false;
  }
}

export function TrialDemoProvider({children, guestEnabled, locale, sampleOnly}: PageProps) {
  const path = usePathname();
  const [visit, setVisit] = useState(readVisit);
  const [invited, setInvited] = useState<boolean | null>(guestEnabled ? null : false);
  const [failed, setFailed] = useState(false);
  const request = useRef(0);

  function enterAsGuest() {
    ++request.current;
    try {
      window.sessionStorage.removeItem(ROLE_KEY);
      window.sessionStorage.removeItem(SCHOOL_USER_STORAGE_KEY);
    } catch { /* Storage can be disabled. */ }
    setVisit(previous => previous.role || previous.schoolUser
      ? {...previous, role: null, schoolUser: null}
      : previous);
    setFailed(false);
    setInvited(true);
  }

  useEffect(() => {
    let disposed = false;
    let signingIn = false;
    async function refresh() {
      if (disposed) return;
      const hash = window.location.hash;
      const link = /^#invite=/iu.test(hash);
      if (link) {
        // Remove even malformed or disabled invitations without losing the destination.
        window.history.replaceState(window.history.state, '', window.location.pathname + window.location.search);
      }
      if (!guestEnabled || (signingIn && !link)) return;
      const id = ++request.current;
      signingIn = link;
      const match = /^#invite=([a-z0-9-]{1,40})\.([a-z0-9-]{1,23})$/iu.exec(hash);
      const accepted = match && await signInGuest(match[1]!, match[2]!) === 'ok';
      const active = accepted || await currentGuest();
      if (disposed || id !== request.current) return;
      signingIn = false;
      if (active) enterAsGuest();
      else {
        setInvited(false);
        if (link) setFailed(true);
      }
    }
    function restore(event: PageTransitionEvent) {
      if (!event.persisted) return;
      const latest = readVisit();
      if (guestEnabled) setInvited(null);

      setVisit(previous => ({...latest, revision: previous.revision + 1}));
      void refresh();
    }
    // Only the surviving effect consumes the URL fragment in React Strict Mode.
    queueMicrotask(refresh);
    window.addEventListener('hashchange', refresh);
    window.addEventListener('pageshow', restore);
    window.addEventListener('focus', refresh);
    return () => {
      disposed = true;
      window.removeEventListener('hashchange', refresh);
      window.removeEventListener('pageshow', restore);
      window.removeEventListener('focus', refresh);
    };
  }, [guestEnabled, path]);

  const limited = trialLimitsCourse(path);
  if (path !== '/' && !limited && !failed) return children;
  return <TrialPage key={visit.revision + path + (!limited && Boolean(invited))} visit={visit} course={limited} locale={locale}
    guestEnabled={guestEnabled} invited={invited} failed={failed} onDismissFailure={() => setFailed(false)}
    onGuestSignIn={enterAsGuest} sampleOnly={sampleOnly}
    onAccountChange={(role, schoolUser) => setVisit({...visit, role, schoolUser})}>
    {children}
  </TrialPage>;
}

function TrialPage({children, course, guestEnabled, invited, failed, onDismissFailure, locale, visit, onGuestSignIn, onAccountChange, sampleOnly}: PageProps & {
  course: boolean;
  invited: boolean | null;
  failed: boolean;
  onDismissFailure: () => void;
  onGuestSignIn: () => void;
  visit: ReturnType<typeof readVisit>;
  onAccountChange: (role: DemoRole | null, schoolUser: SchoolUser | null) => void;
}) {
  const {clock, storage, role, schoolUser} = visit;
  const ready = useSyncExternalStore(subscribe, () => true, () => false);
  const es = locale === 'es';
  const [restoreHome] = useState(() => !course && Boolean(role));
  const [logoutFailed, setLogoutFailed] = useState(false);
  const signedIn = useRef(Boolean(role));
  // Only check admission on entry. Zero on the running page is a grace period.
  const [expired, setExpired] = useState(() => course && !role && clock.remainingMs() === 0);
  const blocked = expired && !invited;
  const [prompt, setPrompt] = useState<Prompt | null>(() =>
    blocked ? {initialRole: 'student', expired: true} : null,
  );

  const active = ready && invited !== null;
  const dialog = !active || invited ? null
    : failed ? prompt ?? {initialRole: 'student' as const, expired: blocked} : prompt;

  async function signOutGuest() {
    try {
      const response = await fetch('/api/guest-access', {
        method: 'DELETE', redirect: 'error', signal: AbortSignal.timeout(10_000),
      });
      if (response.status === 204) {
        window.location.reload();
        return;
      }
    } catch {
      // Keep the active session visible so the guest can retry.
    }
    setLogoutFailed(true);
  }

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
    clock, invited: Boolean(invited), role, schoolUser, localOnly: !sampleOnly, dialogOpen: Boolean(dialog),
    guard(proceed) {
      if (invited || signedIn.current || clock.remainingMs() > 0) return true;
      setPrompt({initialRole: 'student', expired: true, proceed});
      return false;
    },
    controls(initialRole = 'student', onRoleChange) {
      return <div className={styles.actions} data-trial-account={invited ? 'invited' : role ?? 'guest'}>
        {invited ? <>
          <span className={styles.account}>{es ? 'Invitado' : 'Invited guest'}</span>
          <button className={styles.action} type="button" onClick={() => void signOutGuest()}>
            <LogOut size={16} aria-hidden="true" /> {es ? 'Salir' : 'Sign out'}
          </button>
        </> : role ? <>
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

  // Keep the player in the same React tree while the status check settles.
  return <TrialContext.Provider key={ready && restoreHome ? 'restored' : undefined} value={active ? trial : null}>
    {ready && blocked && !active ? <main id="main-content" aria-busy="true" />
      : ready && blocked ? <main id="main-content" className={styles.blocked}>
      <h1>{es ? 'Tu prueba de 5 minutos terminó' : 'Your 5-minute preview has ended'}</h1>
      <button type="button" className={styles.action}
        onClick={() => setPrompt({initialRole: 'student', expired: true})}>
        {es ? 'Iniciar sesión para continuar' : 'Sign In to Continue'}
      </button>
      <Link href="/?screen=lessons">{es ? 'Lecciones' : 'Lessons'}</Link>
    </main> : children}
    {logoutFailed && <p role="alert" className={styles.logoutError}>
      {es ? 'No se pudo cerrar la sesión. Vuelve a intentarlo.' : 'Sign out failed. Please try again.'}
    </p>}
    {dialog && <TrialLoginDialog
      key={failed ? 'failed' : 'default'}
      sampleOnly={sampleOnly}
      invitation={!guestEnabled ? undefined : failed ? 'failed' : 'available'}
      onInvitation={async (username, password) => {
        const result = await signInGuest(username, password);
        if (result === 'ok') {
          setPrompt(null);
          onGuestSignIn();
          // Continue to the page the visitor asked for. A role change has no page to open.
          if (dialog.expired) dialog.proceed?.('student');
        }
        return result;
      }}
      locale={locale}
      expired={dialog.expired}
      initialRole={dialog.initialRole}
      onDismiss={() => { onDismissFailure(); setPrompt(null); }}
      onSuccess={(next, nextUser) => {
        onDismissFailure();
        changeAccount(next, nextUser);
        setPrompt(null);
        setExpired(false);
        dialog.proceed?.(next);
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

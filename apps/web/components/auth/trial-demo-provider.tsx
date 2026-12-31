'use client';

import {Clock3, LogOut} from 'lucide-react';
import {useEffect, useRef, useState, useSyncExternalStore, type ReactNode} from 'react';

import {Link, usePathname} from '@/i18n/navigation';
import type {AppLocale} from '@/i18n/routing';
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
  invitation?: 'failed';
  proceed?: (role: DemoRole) => void;
};

function readVisit() {
  let storage: Storage | null = null;
  let role: DemoRole | null = null;
  try {
    storage = typeof window === 'undefined' ? null : window.sessionStorage;
    const value = storage?.getItem(ROLE_KEY);
    if (value === 'teacher' || value === 'student') role = value;
  } catch {
    // The current visit can still run in memory.
  }
  return {clock: new TrialClock(storage), role, storage, revision: 0};
}

export type GuestAccess = 'off' | 'signed-out' | 'signed-in';
type PageProps = {children: ReactNode; guestAccess: GuestAccess; locale: AppLocale; sampleOnly: boolean};

async function signInGuest(username: string, password: string) {
  try {
    const response = await fetch('/api/guest-access', {
      body: JSON.stringify({username, password}),
      headers: {'Content-Type': 'application/json'},
      method: 'POST',
    });
    return response.ok ? 'ok' : response.status === 401 ? 'refused' : 'unavailable';
  } catch {
    return 'unavailable';
  }
}

export function TrialDemoProvider({children, guestAccess: initialAccess, locale, sampleOnly}: PageProps) {
  const path = usePathname();
  const [guestAccess, setGuestAccess] = useState(initialAccess);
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
    guestAccess={guestAccess} onGuestSignIn={() => setGuestAccess('signed-in')}
    sampleOnly={sampleOnly} onRoleChange={role => setVisit({...visit, role})}>
    {children}
  </TrialPage>;
}

function TrialPage({children, course, guestAccess, locale, visit, onGuestSignIn, onRoleChange, sampleOnly}: PageProps & {
  course: boolean;
  onGuestSignIn: () => void;
  visit: ReturnType<typeof readVisit>;
  onRoleChange: (role: DemoRole | null) => void;
}) {
  const {clock, storage, role} = visit;
  const ready = useSyncExternalStore(subscribe, () => true, () => false);
  const es = locale === 'es';
  const [restoreHome] = useState(() => !course && Boolean(role));
  const invited = guestAccess === 'signed-in';
  const signedIn = useRef(Boolean(role) || invited);
  // Only check admission on entry. Zero on the running page is a grace period.
  const [blocked, setBlocked] = useState(() => course && !role && !invited && clock.remainingMs() === 0);
  const [prompt, setPrompt] = useState<Prompt | null>(() =>
    blocked ? {initialRole: 'student', expired: true} : null,
  );

  // A private link carries the details after "#", which browsers never send to a server.
  useEffect(() => {
    const invitation = /^#invite=([a-z0-9-]+)\.([a-z0-9-]+)$/iu.exec(window.location.hash);
    if (!invitation || guestAccess === 'off') return;
    window.history.replaceState(window.history.state, '', window.location.pathname + window.location.search);
    if (invited) return;
    void signInGuest(invitation[1]!, invitation[2]!).then(result => {
      if (result === 'ok') enterAsGuest();
      else setPrompt({initialRole: 'student', expired: false, invitation: 'failed'});
    });
    // The link is read once, when the page opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function enterAsGuest() {
    changeAccount(null);
    signedIn.current = true;
    onGuestSignIn();
    setPrompt(null);
    setBlocked(false);
  }

  async function signOutGuest() {
    try {
      await fetch('/api/guest-access', {method: 'DELETE'});
    } finally {
      window.location.reload();
    }
  }

  function changeAccount(next: DemoRole | null) {
    signedIn.current = Boolean(next);
    onRoleChange(next);
    try {
      if (next) storage?.setItem(ROLE_KEY, next);
      else storage?.removeItem(ROLE_KEY);
    } catch {
      // Nothing sensitive is persisted. This is only the sample role.
    }
  }

  const trial: TrialDemo = {
    clock, invited, role, dialogOpen: Boolean(prompt),
    guard(proceed) {
      if (signedIn.current || clock.remainingMs() > 0) return true;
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
            {role === 'student' ? (es ? 'Estudiante' : 'Student') : (es ? 'Docente' : 'Teacher')} · Demo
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
      <Link href="/?screen=lessons">{es ? 'Todas las lecciones' : 'All lessons'}</Link>
    </main> : children}
    {prompt && <TrialLoginDialog
      sampleOnly={sampleOnly}
      invitation={guestAccess === 'off' ? undefined : prompt.invitation ?? 'available'}
      onInvitation={async (username, password) => {
        const result = await signInGuest(username, password);
        if (result === 'ok') {
          enterAsGuest();
          // Continue to the page the visitor asked for. A role change has no page to open.
          if (prompt.expired) prompt.proceed?.('student');
        }
        return result;
      }}
      locale={locale}
      expired={prompt.expired}
      initialRole={prompt.initialRole}
      onDismiss={() => setPrompt(null)}
      onSuccess={next => {
        changeAccount(next);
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

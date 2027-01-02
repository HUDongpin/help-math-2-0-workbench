'use client';

import {CircleCheck, Eye, EyeOff, GraduationCap, Presentation, X} from 'lucide-react';
import {useId, useLayoutEffect, useRef, useState, type KeyboardEvent} from 'react';

import {schoolPlatform, type SchoolPlatformId, type SchoolUser} from '@/lib/school-sign-in-demo';

import {SchoolSignInButtons, SchoolUserChoice} from './school-sign-in';
import styles from './trial-login-dialog.module.css';

type SignInGuest = (username: string, password: string) => Promise<'ok' | 'refused' | 'unavailable'>;
type Role = 'student' | 'teacher';
type Screen = 'login' | 'invitation' | 'school' | 'request' | 'done';

// Fictional examples for the demo. They never represent an account or session.
const examples = {student: 'math7', teacher: 'teacher@example.org'};
const examplePassword = 'demo5';

export function TrialLoginDialog({
  sampleOnly,
  invitation,
  onInvitation,
  locale,
  initialRole,
  expired,
  onSuccess,
  onDismiss,
}: {
  sampleOnly: boolean;
  invitation?: 'available' | 'failed';
  onInvitation: SignInGuest;
  locale: 'en' | 'es';
  initialRole: Role;
  expired: boolean;
  onSuccess: (role: Role, schoolUser?: SchoolUser) => void;
  onDismiss: () => void;
}) {
  const es = locale === 'es';
  const id = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const [screen, setScreen] = useState<Screen>(invitation === 'failed' ? 'invitation' : 'login');
  const [role, setRole] = useState(initialRole);
  const [platform, setPlatform] = useState<SchoolPlatformId>('google');
  const requestLabel = es ? 'Solicitar una prueba gratuita' : 'Request a Free Trial';

  useLayoutEffect(() => {
    const modal = dialog.current!;
    modal.showModal();
    return () => modal.close();
  }, []);

  useLayoutEffect(() => {
    title.current?.focus({preventScroll: true});
    dialog.current?.scrollTo(0, 0);
  }, [screen]);

  function handleKey(event: KeyboardEvent<HTMLDialogElement>) {
    // The lesson map and media controls also listen for keyboard shortcuts.
    event.stopPropagation();
    if (event.key !== 'Tab') return;
    const controls = event.currentTarget.querySelectorAll<HTMLElement>('button, input');
    const first = controls[0];
    const last = controls[controls.length - 1];
    if (event.shiftKey && (event.target === first || event.target === title.current)) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && event.target === last) {
      event.preventDefault();
      first.focus();
    }
  }

  const heading = screen === 'request' ? requestLabel
    : screen === 'invitation' ? (es ? 'Acceso para invitados' : 'Invited guests')
    : screen === 'school' ? (es ? 'Práctica: ' : 'Practice sign-in: ') + schoolPlatform(platform).name
    : screen === 'done' ? (es ? 'Demostración terminada' : 'Demo complete')
    : expired ? (es ? '¡Sigamos aprendiendo!' : 'Let’s keep learning!')
    : (es ? '¡Hola de nuevo!' : 'Welcome back!');

  return <dialog
    aria-labelledby={id}
    className={styles.dialog}
    data-trial-dialog={screen}
    lang={locale}
    onCancel={event => {
      event.preventDefault();
      onDismiss();
    }}
    onKeyDown={handleKey}
    ref={dialog}
  >
    <button
      aria-label={es ? 'Cerrar' : 'Close'}
      className={styles.close}
      onClick={onDismiss}
      type="button"
    ><X aria-hidden="true" size={20} /></button>
    <div className={styles.brand}>HELP <span>MATH</span></div>
    {screen === 'done' && <CircleCheck aria-hidden="true" className={styles.check} size={44} />}
    <h2 id={id} ref={title} tabIndex={-1}>{heading}</h2>
    {screen === 'login' ? <>
      {expired && <p className={styles.note}>
        {es
          ? 'Tu prueba de 5 minutos terminó. Inicia sesión para continuar.'
          : 'Your 5-minute preview has ended. Sign in to continue.'}
      </p>}
      {!sampleOnly && <SchoolSignInButtons es={es} onChoose={id => {
        setPlatform(id);
        setScreen('school');
      }} />}
      <div aria-label={es ? 'Iniciar sesión como' : 'Sign in as'} className={styles.roles} role="group">
        <button aria-pressed={role === 'student'} onClick={() => setRole('student')} type="button">
          <GraduationCap aria-hidden="true" size={21} /> {es ? 'Estudiante' : 'Student'}
        </button>
        <button aria-pressed={role === 'teacher'} onClick={() => setRole('teacher')} type="button">
          <Presentation aria-hidden="true" size={20} /> {es ? 'Docente' : 'Teacher'}
        </button>
      </div>
      {sampleOnly && <p className={styles.note}>
        {es ? 'Solo demostración. Usa los datos de ejemplo.' : 'Demo only. Use the sample account below.'}
      </p>}
      <DemoFields sampleOnly={sampleOnly} es={es} expired={expired} key={role} onSuccess={onSuccess} role={role} />
      {role === 'student' ? <p className={styles.note}>
        {es
          ? '¿Necesitas una cuenta? Pide a tu docente tu nombre de usuario y contraseña.'
          : 'Need an account? Ask your teacher for your username and password.'}
      </p> : <button className={styles.link} onClick={() => setScreen('request')} type="button">
        {requestLabel}
      </button>}
      {invitation && <button className={styles.link} onClick={() => setScreen('invitation')} type="button">
        {es ? '¿Tienes una invitación?' : 'Have an invitation?'}
      </button>}
    </> : screen === 'invitation' ? <>
      <InvitationFields es={es} failed={invitation === 'failed'} onSubmit={onInvitation} />
      <button className={styles.link} onClick={() => setScreen('login')} type="button">
        {es ? 'Volver al inicio de sesión' : 'Back to Sign In'}
      </button>
    </> : <>
      {screen === 'school' ? <SchoolUserChoice es={es} platform={platform}
        onSignIn={user => onSuccess(user.role, user)} /> : screen === 'request' ? <>
        <p className={styles.note}>
          {es
            ? 'Solo es una demostración con datos ficticios. No se enviará información.'
            : 'Demo only. These sample details won’t be sent.'}
        </p>
        <label className={styles.field}>
          {es ? 'Correo escolar' : 'School email'}
          <input readOnly value={examples.teacher} />
        </label>
        <label className={styles.field}>
          {es ? 'Escuela' : 'School'}
          <input readOnly value={es ? 'Escuela de ejemplo' : 'Sample School'} />
        </label>
        <button className={styles.primary} onClick={() => setScreen('done')} type="button">
          {es ? 'Simular solicitud' : 'Simulate Request'}
        </button>
      </> : <p className={styles.note} role="status">
        {es
          ? 'No se envió ninguna solicitud ni se creó una cuenta.'
          : 'No request was sent. No account was created.'}
      </p>}
      <button className={styles.link} onClick={() => setScreen('login')} type="button">
        {es ? 'Volver al inicio de sesión' : 'Back to Sign In'}
      </button>
    </>}
  </dialog>;
}

function DemoFields({es, expired, role, onSuccess, sampleOnly}: {
  sampleOnly: boolean;
  es: boolean;
  expired: boolean;
  role: Role;
  onSuccess: (role: Role) => void;
}) {
  const teacher = role === 'teacher';
  const account = useRef<HTMLInputElement>(null);
  const password = useRef<HTMLInputElement>(null);
  const [visible, setVisible] = useState(false);
  const [error, setError] = useState('');
  const passwordId = useId();
  const accountLabel = teacher
    ? (es ? 'Correo escolar' : 'School email')
    : (es ? 'Nombre de usuario' : 'Username');
  const passwordLabel = teacher
    ? (es ? 'Contraseña de HELP MATH' : 'HELP MATH password')
    : (es ? 'Contraseña' : 'Password');

  function fillExample() {
    account.current!.value = examples[role];
    password.current!.value = examplePassword;
    setError('');
  }

  function checkExample() {
    const identifier = account.current!.value.trim();
    const input = password.current!;
    if (!identifier || !input.value) {
      setError(sampleOnly
        ? (es ? 'Pulsa «Usar cuenta de prueba» primero.' : 'Choose “Fill demo account” first.')
        : (es ? 'Completa los dos campos.' : 'Fill in both fields.'));
      (identifier ? input : account.current!).focus();
      return;
    }
    if ((teacher ? identifier.toLowerCase() : identifier) !== examples[role] ||
        input.value !== examplePassword) {
      setError(es
        ? 'Los datos no coinciden. Usa la cuenta de prueba que aparece arriba.'
        : 'Those details don’t match. Use the demo account shown above.');
      input.value = '';
      input.focus();
      return;
    }
    onSuccess(role);
  }

  // No form action or named inputs. Enter only checks the displayed example.
  function checkOnEnter(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Enter' && !event.nativeEvent.isComposing) {
      event.preventDefault();
      checkExample();
    }
  }

  return <>
    <button className={styles.fill} onClick={fillExample} type="button">
      {es ? 'Usar cuenta de prueba' : 'Fill demo account'}
      <span aria-hidden="true">{examples[role]} · {examplePassword}</span>
    </button>
    <label className={styles.field}>
      {accountLabel}
      <input
        autoCapitalize="none"
        autoComplete="off"
        inputMode={teacher ? 'email' : 'text'}
        onChange={() => setError('')}
        onKeyDown={checkOnEnter}
        placeholder={examples[role]}
        readOnly={sampleOnly}
        ref={account}
        spellCheck={false}
      />
    </label>
    <div className={styles.field}>
      <label htmlFor={passwordId}>{passwordLabel}</label>
      <div className={styles.password}>
        <input
          autoComplete="off"
          id={passwordId}
          onChange={() => setError('')}
          onKeyDown={checkOnEnter}
          placeholder={es ? 'Solo para la demostración' : 'Demo password only'}
          readOnly={sampleOnly}
          ref={password}
          spellCheck={false}
          type={visible ? 'text' : 'password'}
        />
        <button
          aria-label={visible
            ? (es ? 'Ocultar contraseña' : 'Hide password')
            : (es ? 'Mostrar contraseña' : 'Show password')}
          onClick={() => setVisible(!visible)}
          type="button"
        >{visible ? <EyeOff aria-hidden="true" size={20} /> : <Eye aria-hidden="true" size={20} />}</button>
      </div>
    </div>
    {error && <p className={styles.error} role="alert">{error}</p>}
    <button className={styles.primary} onClick={checkExample} type="button">
      {expired
        ? (es ? 'Iniciar sesión para continuar' : 'Sign In to Continue')
        : (es ? 'Iniciar sesión' : 'Sign In')}
    </button>
  </>;
}

function InvitationFields({es, failed, onSubmit}: {es: boolean; failed: boolean; onSubmit: SignInGuest}) {
  const refused = es
    ? 'Los datos no coinciden. Revisa tu invitación.'
    : 'Those details don’t match. Check your invitation.';
  const [error, setError] = useState(failed
    ? (es ? 'El enlace no funcionó. Escribe los datos de tu invitación.'
      : 'That link did not work. Enter the details from your invitation.')
    : '');
  const [sending, setSending] = useState(false);

  return <form onSubmit={async event => {
    event.preventDefault();
    if (sending) return;
    const data = new FormData(event.currentTarget);
    setSending(true);
    const result = await onSubmit(String(data.get('username')), String(data.get('password')));
    if (result === 'ok') return;
    setSending(false);
    setError(result === 'refused' ? refused
      : (es ? 'No se pudo iniciar sesión. Inténtalo de nuevo.' : 'Sign-in is not working right now. Please try again.'));
  }}>
    <label className={styles.field}>
      {es ? 'Usuario' : 'Username'}
      <input autoCapitalize="none" autoComplete="username" name="username" required spellCheck={false} />
    </label>
    <label className={styles.field}>
      {es ? 'Contraseña' : 'Password'}
      <input autoCapitalize="none" autoComplete="current-password" name="password" required spellCheck={false} type="password" />
    </label>
    {error && <p className={styles.error} role="alert">{error}</p>}
    <button className={styles.primary} disabled={sending} type="submit">
      {es ? 'Iniciar sesión' : 'Sign In'}
    </button>
  </form>;
}

'use client';

import {Check, Hand} from 'lucide-react';
import {useEffect, useId, useRef, useState, useSyncExternalStore} from 'react';

import {lessonDisplay, texasUnit} from '@/lib/lesson-display';
import {
  readTeacherHelp,
  readTeacherHelpOnServer,
  sendTeacherHelp,
  subscribeTeacherHelp,
  TEACHER_HELP_DEMO_STUDENT,
  TEACHER_HELP_NOTE_CHARACTERS,
} from '@/lib/teacher-help-demo';
import type {TutorPageContext} from '@/lib/tutor-integration';

import {useTrialDemo} from './auth/trial-demo';
import {NovaMarkdown} from './nova-markdown-on-demand';

/** Shown only to the student in the local demo, never on the public site. */
export function AskMyTeacher({answer, context, locale, question}: {
  answer: string;
  context: TutorPageContext;
  locale: 'en' | 'es';
  question: string;
}) {
  const es = locale === 'es';
  const trial = useTrialDemo();
  const id = useId();
  const [step, setStep] = useState<'closed' | 'preview'>('closed');
  const [justSent, setJustSent] = useState(false);
  // The chat outlives this panel, so the saved list decides what was sent.
  const sent = useSyncExternalStore(
    subscribeTeacherHelp, readTeacherHelp, readTeacherHelpOnServer,
  ).some((item) => item.sentAt !== null && item.question === question && item.answer === answer);
  const [note, setNote] = useState('');
  const [failed, setFailed] = useState(false);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const openRef = useRef<HTMLButtonElement>(null);
  const sentRef = useRef<HTMLParagraphElement>(null);

  // This loads after the answer, so the thread has already scrolled past it.
  useEffect(() => {
    openRef.current?.scrollIntoView({block: 'nearest'});
  }, []);

  useEffect(() => {
    if (step === 'preview') {
      titleRef.current?.focus({preventScroll: true});
      titleRef.current?.scrollIntoView({block: 'start'});
    }
  }, [step]);

  useEffect(() => {
    if (sent && justSent) sentRef.current?.focus();
  }, [justSent, sent]);

  if (!trial?.localOnly || trial.role !== 'student') return null;

  if (sent) {
    return <p className="lesson-shell2__ask-teacher-sent" ref={sentRef} role="status" tabIndex={-1}>
      <Check aria-hidden="true" size={18} />
      <span>{es
        ? 'Tu docente lo verá en su lista. Quizá no pueda responder enseguida.'
        : 'Your teacher will see this in their list. They may not be able to help right away.'}
      <small>{es ? 'Demostración: no se envió a una persona real.' : 'Demo: this did not go to a real person.'}</small></span>
    </p>;
  }

  if (step === 'closed') {
    return <button className="lesson-shell2__ask-teacher" onClick={() => setStep('preview')} ref={openRef} type="button">
      <Hand aria-hidden="true" size={18} />
      {es ? 'Preguntar a mi docente' : 'Ask my teacher'}
    </button>;
  }

  const unit = texasUnit(context.grade, context.lesson, context.sectionTitle);
  const {number} = lessonDisplay(context.grade, context.lesson);
  const close = () => {
    setStep('closed');
    window.requestAnimationFrame(() => openRef.current?.focus());
  };
  const send = () => {
    const kept = sendTeacherHelp({
      student: TEACHER_HELP_DEMO_STUDENT,
      locale,
      grade: context.grade,
      lesson: context.lesson,
      section: context.sectionTitle,
      page: context.pageTitle,
      question,
      answer,
      note,
    });
    setFailed(!kept);
    if (kept) {
      setStep('closed');
      setJustSent(true);
    }
  };

  return <section aria-labelledby={`${id}-title`} className="lesson-shell2__ask-teacher-preview">
    <h3 id={`${id}-title`} ref={titleRef} tabIndex={-1}>
      {es ? 'Tu docente verá esto' : 'Your teacher will see this'}
    </h3>
    <dl>
      <dt>{es ? 'Tu nombre' : 'Your name'}</dt>
      <dd>{TEACHER_HELP_DEMO_STUDENT} {es ? '(estudiante de demostración)' : '(demo student)'}</dd>
      <dt>{es ? 'Página' : 'Page'}</dt>
      <dd>{es
        ? `Grado ${context.grade}, ${unit ? `Unidad ${unit}` : `Lección ${number}`}: ${context.sectionTitle}, ${context.pageTitle}`
        : `Grade ${context.grade}, ${unit ? `Unit ${unit}` : `Lesson ${number}`}: ${context.sectionTitle}, ${context.pageTitle}`}</dd>
      <dt>{es ? 'Tu pregunta' : 'Your question'}</dt>
      <dd>{question}</dd>
      <dt>{es ? 'Respuesta de Nova Tutor' : 'Nova Tutor’s answer'}</dt>
      <dd><NovaMarkdown text={answer} /></dd>
    </dl>
    <label htmlFor={`${id}-note`}>
      {es ? '¿Qué parte no entiendes? (opcional)' : 'What is still confusing? (optional)'}
    </label>
    <textarea
      id={`${id}-note`}
      maxLength={TEACHER_HELP_NOTE_CHARACTERS}
      onChange={(event) => setNote(event.target.value)}
      rows={2}
      value={note}
    />
    <p>{es
      ? 'Tu docente quizá no pueda responder enseguida. Si es urgente o no te sientes seguro, habla ahora con un adulto de confianza.'
      : 'Your teacher may not be able to help right away. If it is urgent or you feel unsafe, talk to an adult you trust now.'}</p>
    {failed && <p role="alert">{es
      ? 'No se pudo guardar. Inténtalo de nuevo o habla con tu docente.'
      : 'This could not be saved. Try again, or talk to your teacher.'}</p>}
    <div className="lesson-shell2__ask-teacher-buttons">
      <button className="lesson-shell2__ask-teacher-primary" onClick={send} type="button">
        {es ? 'Enviar a mi docente' : 'Send to my teacher'}
      </button>
      <button className="lesson-shell2__ask-teacher-plain" onClick={close} type="button">
        {es ? 'Ahora no' : 'Not now'}
      </button>
    </div>
  </section>;
}

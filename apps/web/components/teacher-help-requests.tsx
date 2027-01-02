'use client';

import {Check, Flag, RotateCcw} from 'lucide-react';
import {useSyncExternalStore} from 'react';

import {lessonDisplay, texasUnit} from '@/lib/lesson-display';
import {
  readTeacherHelp,
  readTeacherHelpOnServer,
  resetTeacherHelp,
  subscribeTeacherHelp,
  updateTeacherHelp,
  type TeacherHelpRequest,
} from '@/lib/teacher-help-demo';

import {useTrialDemo} from './auth/trial-demo';
import {NovaMarkdown} from './nova-markdown-on-demand';
import styles from './teacher-help.module.css';

function sentLabel(sentAt: number | null, es: boolean) {
  if (sentAt === null) return es ? 'Ejemplo' : 'Example';
  return new Intl.DateTimeFormat(es ? 'es-US' : 'en-US', {
    day: 'numeric', hour: 'numeric', minute: '2-digit', month: 'short',
  }).format(sentAt);
}

function HelpCard({es, item}: {es: boolean; item: TeacherHelpRequest}) {
  const unit = texasUnit(item.grade, item.lesson, item.section);
  const {number} = lessonDisplay(item.grade, item.lesson);
  return <li data-helped={item.helped}>
    <div className={styles.who}>
      <strong>{item.student}</strong>
      <span>{es ? 'Grado' : 'Grade'} {item.grade}, {unit ? (es ? 'Unidad' : 'Unit') : (es ? 'Lección' : 'Lesson')} {unit ?? number}: {item.section}, {item.page}</span>
      <small>{sentLabel(item.sentAt, es)}</small>
    </div>
    <p className={styles.question} lang={item.locale}>{item.question}</p>
    {item.note && <p className={styles.note}>
      <b>{es ? 'Aún confuso:' : 'Still confusing:'}</b> <span lang={item.locale}>{item.note}</span>
    </p>}
    <details>
      <summary>{es ? 'Ver la respuesta de Nova Tutor' : 'See Nova Tutor’s answer'}</summary>
      <div lang={item.locale}><NovaMarkdown text={item.answer} /></div>
    </details>
    <div className={styles.buttons}>
      <button aria-pressed={item.helped} className={styles.primary} type="button"
        onClick={() => updateTeacherHelp(item.id, {helped: !item.helped})}>
        <Check aria-hidden="true" size={17} />
        {item.helped
          ? (es ? 'Ayudado · Deshacer' : 'Helped · Undo')
          : (es ? 'Marcar como ayudado' : 'Mark as helped')}
      </button>
      <button aria-pressed={item.unclear} className={styles.plain} type="button"
        onClick={() => updateTeacherHelp(item.id, {unclear: !item.unclear})}>
        <Flag aria-hidden="true" size={17} />
        {item.unclear
          ? (es ? 'Marcada como poco clara · Deshacer' : 'Marked unclear · Undo')
          : (es ? 'La explicación de Nova Tutor no fue clara' : 'Nova Tutor’s explanation was unclear')}
      </button>
    </div>
  </li>;
}

/** The teacher's list in the local demo, never on the public site. */
export function TeacherHelpRequests({locale}: {locale: 'en' | 'es'}) {
  const es = locale === 'es';
  const trial = useTrialDemo();
  const requests = useSyncExternalStore(
    subscribeTeacherHelp, readTeacherHelp, readTeacherHelpOnServer,
  );
  if (!trial?.localOnly || trial.role !== 'teacher') return null;
  const waiting = requests.filter((item) => !item.helped);
  const unclear = requests.filter((item) => item.unclear).length;
  return <section aria-labelledby="needs-help-title" className={styles.list} data-teacher-help>
    <div className={styles.heading}>
      <h2 id="needs-help-title">{es ? 'Necesitan ayuda' : 'Needs help'}</h2>
      <span role="status">
        {waiting.length} {es ? 'en espera' : 'waiting'}
        {unclear > 0 && ` · ${unclear} ${es ? 'para mejorar Nova Tutor' : 'to improve Nova Tutor'}`}
      </span>
      <button onClick={() => resetTeacherHelp()} type="button">
        <RotateCcw aria-hidden="true" size={16} />
        {es ? 'Reiniciar demostración' : 'Reset demo'}
      </button>
    </div>
    <p>{es
      ? 'Preguntas que los estudiantes eligieron enviarte desde Nova Tutor. Demostración: se guardan solo en este navegador.'
      : 'Questions students chose to send you from Nova Tutor. Demo: these are kept only in this browser.'}</p>
    <ul>
      {[...waiting, ...requests.filter((item) => item.helped)].map((item) =>
        <HelpCard es={es} item={item} key={item.id} />)}
    </ul>
  </section>;
}

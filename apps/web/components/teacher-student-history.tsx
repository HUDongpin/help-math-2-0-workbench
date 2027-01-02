'use client';

import {Trash2} from 'lucide-react';
import {useState, useSyncExternalStore} from 'react';

import type {ClassStudent, TeacherClass} from '@/lib/teacher-class-sample';
import {percent} from '@/lib/teacher-class-summary';
import {studentHistory} from '@/lib/teacher-history';
import type {TeacherLesson} from '@/lib/teacher-lesson';
import {
  addStudentNote,
  formatDate,
  NOTE_LENGTH,
  removeStudentNote,
  today,
  type StudentNote,
} from '@/lib/teacher-workspace-state';

import styles from './teacher-student-history.module.css';

type Locale = 'en' | 'es';
const noSubscription = () => () => {};
/** Empty until the browser is running, because the server's date can differ. */
export const useToday = () => useSyncExternalStore(noSubscription, today, () => '');

const shortDate = (date: string, locale: Locale) => formatDate(date, locale, {day: 'numeric', month: 'short'});

/** Dated results, recent work and the answer behind a check-in. */
export function StudentWork({current, lesson, locale, student}: {
  current: TeacherClass;
  lesson: TeacherLesson | null;
  locale: Locale;
  student: ClassStudent;
}) {
  const es = locale === 'es';
  const lang = es ? 1 : 0;
  const now = useToday();
  if (!now || !current.results) return null;
  const {sample, weeks, work} = studentHistory(current, student, now);
  const progressTitle = es ? 'Progreso en tres semanas' : 'Progress over three weeks';
  return <section className={styles.history} data-student-history={student.name}>
    <h3>{progressTitle}</h3>
    <div aria-label={progressTitle} className={styles.scroll} role="region" tabIndex={0}>
      <table>
        <thead><tr>
          <th scope="col">{es ? 'Habilidad' : 'Skill'}</th>
          {weeks.map(({date}) => <th key={date} scope="col">{shortDate(date, locale)}</th>)}
        </tr></thead>
        <tbody>{current.results.skills[locale].map((skill, index) => <tr key={skill}>
          <th scope="row">{skill}</th>
          {weeks.map(({date, values}) => <td key={date}>{percent(values[index])}</td>)}
        </tr>)}</tbody>
      </table>
    </div>
    <h3>{es ? 'Trabajo reciente' : 'Recent work'}</h3>
    <ul>{work.map(({correct, date, step, total}) => <li key={step}>
      <span>{shortDate(date, locale)}</span>
      <strong>{lesson?.sections.find(({code}) => code === step)?.[locale] ?? step}</strong>
      <span>{es ? `${correct} de ${total} correctas` : `${correct} of ${total} correct`}</span>
    </li>)}</ul>
    {sample && <div className={styles.sample}>
      <h3>{es ? 'Muestra de trabajo' : 'Work sample'}</h3>
      <p>{sample.question[lang]}</p>
      <dl>
        <div><dt>{es ? 'Respuesta del estudiante' : 'Student’s answer'}</dt><dd>{sample.answer[lang]}</dd></div>
        <div><dt>{es ? 'Respuesta correcta' : 'Correct answer'}</dt><dd>{sample.correct}</dd></div>
      </dl>
    </div>}
  </section>;
}

export function NoteList({locale, notes, onRemove}: {
  locale: Locale;
  notes: readonly StudentNote[];
  onRemove?: (id: string) => void;
}) {
  const es = locale === 'es';
  return <ul className={styles.notes}>{notes.map(({date, id, text}) => <li key={id}>
    <div>
      <time dateTime={date}>{formatDate(date, locale, {day: 'numeric', month: 'long', year: 'numeric'})}</time>
      <p>{text}</p>
    </div>
    {onRemove && <button
      aria-label={`${es ? 'Eliminar nota' : 'Delete note'}: ${text.slice(0, 40)}`}
      onClick={() => onRemove(id)}
      type="button"
    ><Trash2 aria-hidden="true" /></button>}
  </li>)}</ul>;
}

export function StudentNotes({classId, locale, notes, student}: {
  classId: string;
  locale: Locale;
  notes: readonly StudentNote[];
  student: string;
}) {
  const es = locale === 'es';
  const [text, setText] = useState('');
  return <section className={styles.history}>
    <h3>{es ? 'Mis notas' : 'My notes'}</h3>
    {notes.length > 0 && <NoteList locale={locale} notes={notes} onRemove={(id) => removeStudentNote(classId, student, id)} />}
    <form onSubmit={(event) => {
      event.preventDefault();
      addStudentNote(classId, student, text);
      setText('');
    }}>
      <label htmlFor="student-note">{es ? 'Nota nueva' : 'New note'}</label>
      <textarea
        aria-describedby="student-note-help"
        id="student-note"
        maxLength={NOTE_LENGTH}
        onChange={(event) => setText(event.target.value)}
        rows={2}
        value={text}
      />
      <small id="student-note-help">{es
        ? 'Las notas se guardan solo en este navegador. No escribas datos de estudiantes reales.'
        : 'Notes are saved only in this browser. Do not enter details about real students.'}</small>
      <button disabled={!text.trim()} type="submit">{es ? 'Guardar nota' : 'Save note'}</button>
    </form>
  </section>;
}

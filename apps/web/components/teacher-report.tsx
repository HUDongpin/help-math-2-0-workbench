'use client';

import {ArrowLeft, FileDown, Printer} from 'lucide-react';
import {useEffect, useRef, useState} from 'react';

import type {ClassStudent, TeacherClass} from '@/lib/teacher-class-sample';
import {masteryLevel, percent, summarizeClass} from '@/lib/teacher-class-summary';
import {classPath} from '@/lib/teacher-teks';
import {classReportRows, levelCounts, toCsv} from '@/lib/teacher-report';
import type {TeacherLesson} from '@/lib/teacher-lesson';
import {formatDate, type StudentNote} from '@/lib/teacher-workspace-state';
import type {PilotData} from '@/lib/texas-pilot';

import {NoteList, StudentWork, useToday} from './teacher-student-history';
import {PathProgress} from './teacher-teks';
import styles from './teacher-report.module.css';

type Locale = 'en' | 'es';

const levels = {
  starting: ['Starting', 'Inicial'],
  developing: ['Developing', 'En progreso'],
  strong: ['Strong', 'Sólido'],
} as const;

function download(name: string, text: string) {
  const url = URL.createObjectURL(new Blob([text], {type: 'text/csv;charset=utf-8'}));
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
  // Let the browser start the download before the address stops working.
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** A page to print, save as PDF or open in a spreadsheet. */
export function TeacherReport({current, lesson, locale, notes, onClose, pilot, student, teks}: {
  current: TeacherClass;
  lesson: TeacherLesson | null;
  locale: Locale;
  notes: readonly StudentNote[];
  onClose: () => void;
  pilot?: PilotData | null;
  /** Null for the whole class. */
  student: ClassStudent | null;
  teks?: string;
}) {
  const es = locale === 'es';
  const lang = es ? 1 : 0;
  const now = useToday();
  const [withNotes, setWithNotes] = useState(false);
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => title.current?.focus(), []);
  const {results} = current;
  if (!results) return null;
  const lessonTitle = lesson && (es && lesson.titleSpanish ? lesson.titleSpanish : lesson.title);
  const next = results.checkIns.find(({name}) => name === student?.name);
  const summary = summarizeClass(results.students, results.focus);
  const counts = levelCounts(results);
  const path = pilot ? classPath(pilot, current, teks) : null;
  const rows = classReportRows(current, locale);

  return <section aria-labelledby="report-title" className={styles.report} data-workspace-screen="report">
    <div className={styles.actions}>
      <button onClick={onClose} type="button"><ArrowLeft aria-hidden="true" />{es ? 'Volver' : 'Back'}</button>
      <button onClick={() => window.print()} type="button">
        <Printer aria-hidden="true" />{es ? 'Imprimir o guardar PDF' : 'Print or save PDF'}
      </button>
      {!student && <button onClick={() => download(`help-math-${current.id}-${now}.csv`, toCsv(rows))} type="button">
        <FileDown aria-hidden="true" />{es ? 'Descargar hoja de cálculo (CSV)' : 'Download spreadsheet (CSV)'}
      </button>}
      {student && notes.length > 0 && <label>
        <input checked={withNotes} onChange={(event) => setWithNotes(event.target.checked)} type="checkbox" />
        {es ? 'Incluir mis notas' : 'Include my notes'}
      </label>}
    </div>
    <header>
      <p>HELP Math · {student
        ? (es ? 'Informe de progreso del estudiante' : 'Student progress report')
        : (es ? 'Informe de progreso de la clase' : 'Class progress report')}</p>
      <h1 id="report-title" ref={title} tabIndex={-1}>{student?.name ?? current.name[lang]}</h1>
      <p>
        {student && `${current.name[lang]} · `}
        {lesson && <>{es ? 'Lección' : 'Lesson'} {lesson.number}: <span lang={es && !lesson.titleSpanish ? 'en' : undefined}>{lessonTitle}</span> · </>}
        {now && formatDate(now, locale, {day: 'numeric', month: 'long', year: 'numeric'})}
      </p>
      <p className={styles.sample}>{es
        ? 'Informe de ejemplo con estudiantes y resultados ficticios.'
        : 'Sample report with made-up students and results.'}
        {es && lesson?.titleSpanishDraft && ' El título de la lección está traducido, pero falta la revisión.'}</p>
    </header>

    {student ? <>
      <h2>{es ? 'Dominio estimado' : 'Estimated mastery'}</h2>
      <div className={styles.scroll} role="region" tabIndex={0} aria-label={es ? 'Dominio estimado' : 'Estimated mastery'}><table>
        <thead><tr>
          <th scope="col">{es ? 'Habilidad' : 'Skill'}</th>
          <th scope="col">{es ? 'Ahora' : 'Now'}</th>
          <th scope="col">{es ? 'Nivel' : 'Level'}</th>
        </tr></thead>
        <tbody>{student.values.map((value, index) => <tr key={results.skills.en[index]}>
          <th scope="row">{results.skills[locale][index]}</th>
          <td>{percent(value)}</td>
          <td>{levels[masteryLevel(value)][lang]}</td>
        </tr>)}</tbody>
      </table></div>
      <StudentWork current={current} lesson={lesson} locale={locale} student={student} />
      {next && <>
        <h2>{es ? 'Próximo paso' : 'Next step'}</h2>
        <p><strong>{next.action[lang]}.</strong> {next.why[lang]}</p>
      </>}
      {withNotes && notes.length > 0 && <>
        <h2>{es ? 'Notas del docente' : 'Teacher’s notes'}</h2>
        <NoteList locale={locale} notes={notes} />
      </>}
    </> : <>
      <h2>{es ? 'Resumen' : 'Summary'}</h2>
      <p>{es
        ? `${summary.students} estudiantes. Dominio promedio en ${results.skills.es[results.focus].toLowerCase()}: ${percent(summary.focusMastery)}.`
        : `${summary.students} students. Average mastery in ${results.skills.en[results.focus].toLowerCase()}: ${percent(summary.focusMastery)}.`}</p>
      <div className={styles.scroll} role="region" tabIndex={0} aria-label={es ? 'Estudiantes por nivel' : 'Students at each level'}><table>
        <thead><tr>
          <th scope="col">{es ? 'Estudiantes por nivel' : 'Students at each level'}</th>
          <th scope="col">{levels.starting[lang]}</th>
          <th scope="col">{levels.developing[lang]}</th>
          <th scope="col">{levels.strong[lang]}</th>
        </tr></thead>
        <tbody>{counts.map((count, index) => <tr key={results.skills.en[index]}>
          <th scope="row">{results.skills[locale][index]}</th>
          <td>{count.starting}</td><td>{count.developing}</td><td>{count.strong}</td>
        </tr>)}</tbody>
      </table></div>
      {path && <>
        <h2>Texas TEKS · {path.title[lang]}</h2>
        <PathProgress current={current} locale={locale} topic={path} />
      </>}
      <h2>{es ? 'Resultados de los estudiantes' : 'Student results'}</h2>
      <div className={styles.scroll} role="region" tabIndex={0} aria-label={es ? 'Resultados de los estudiantes' : 'Student results'}><table data-report-students>
        <thead><tr>{rows[0].map((column) => <th key={column} scope="col">{column}</th>)}</tr></thead>
        <tbody>{rows.slice(1).map(([name, ...values]) => <tr key={name}>
          <th scope="row">{name}</th>
          {values.map((value, index) => <td key={results.skills.en[index]}>{value}</td>)}
        </tr>)}</tbody>
      </table></div>
    </>}
    <p className={styles.note}>{es
      ? 'Inicial: menos de 50%. En progreso: de 50 a 79%. Sólido: 80% o más. El dominio es una estimación, no una calificación.'
      : 'Starting: below 50%. Developing: 50–79%. Strong: 80% or higher. Mastery is an estimate, not a grade.'}</p>
  </section>;
}

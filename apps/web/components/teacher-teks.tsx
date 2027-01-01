'use client';

import {ArrowRight, Check} from 'lucide-react';

import {useTeacherClass} from '@/hooks/use-teacher-class';
import {Link} from '@/i18n/navigation';
import type {TeacherClass} from '@/lib/teacher-class-sample';
import {classPath, classPathProgress, lessonTeks, pathLinks, type LessonTeks} from '@/lib/teacher-teks';
import type {TeacherLesson} from '@/lib/teacher-lesson';
import {saveClassChoices, type TeacherClassChoices} from '@/lib/teacher-workspace-state';
import {teacherHref, type PilotData, type PilotTopic} from '@/lib/texas-pilot';

import {orderedPaths, unitLabel} from './texas/unit-picker';
import styles from './teacher-teks.module.css';

type Locale = 'en' | 'es';

/** How far the class is on each step of a path. */
export function PathProgress({current, locale, topic}: {current: TeacherClass; locale: Locale; topic: PilotTopic}) {
  const es = locale === 'es';
  const lang = es ? 1 : 0;
  const progress = classPathProgress(current, topic);
  return <>
    <ol className={styles.steps} data-teks-progress={topic.id}>{topic.steps.map((step, index) => {
      const row = progress?.[index];
      return <li key={step.id}>
        <div><strong>TEKS {step.codes.join(' / ')}</strong> {step.lessonTitle[lang]}</div>
        {row && <>
          <span>{es ? `${row.finished} de ${row.students} terminaron` : `${row.finished} of ${row.students} finished`}</span>
          <progress
            aria-label={`TEKS ${step.codes.join(' / ')}: ${es ? 'estudiantes que terminaron' : 'students finished'}`}
            max={row.students}
            value={row.finished}
          />
          {row.working.length > 0 && <small>{es ? 'Trabajando en este paso' : 'Working on this step'}: {row.working.join(', ')}</small>}
        </>}
      </li>;
    })}</ol>
    {!progress && <p>{es ? 'Esta clase aún no tiene resultados en esta ruta.' : 'This class has no results for this path yet.'}</p>}
  </>;
}

function PathLinks({label, locale, paths}: {label: string; locale: Locale; paths: readonly PilotTopic[]}) {
  if (!paths.length) return null;
  return <div className={styles.links}>
    <strong>{label}</strong>
    <ul>{orderedPaths([...paths]).map((path) => <li key={path.id}>
      <Link href={teacherHref(path.id)} prefetch={false}>{unitLabel(path)} · {path.short[locale === 'es' ? 1 : 0]}</Link>
    </li>)}</ul>
  </div>;
}

/** Above the Texas paths: what this path means for the chosen class. */
export function ClassTeksPanel({locale, pilot, topic}: {locale: Locale; pilot: PilotData; topic: PilotTopic}) {
  const es = locale === 'es';
  const lang = es ? 1 : 0;
  const {choices, current} = useTeacherClass();
  const chosen = classPath(pilot, current, choices.teks);
  const selected = chosen.id === topic.id;
  const {after, before} = pathLinks(pilot, topic);
  return <section aria-labelledby="class-teks-title" className={styles.panel} data-class-teks={current.id}>
    <div className={styles.heading}>
      <div>
        <h2 id="class-teks-title">{current.period[lang]} · {unitLabel(topic)} {topic.title[lang]}</h2>
        <p>{selected
          ? (es ? 'Esta es la ruta de la clase.' : 'This is the class’s path.')
          : <>{es ? 'Ruta de la clase' : 'Class path'}: <Link href={teacherHref(chosen.id)}>{unitLabel(chosen)} · {chosen.title[lang]}</Link></>}</p>
      </div>
      <button aria-pressed={selected} disabled={selected} onClick={() => saveClassChoices(current.id, {teks: topic.id})} type="button">
        {selected && <Check aria-hidden="true" size={18} />}
        {selected
          ? (es ? 'Ruta de la clase' : 'Class path')
          : (es ? `Usar con el ${current.period[1]}` : `Use for ${current.period[0]}`)}
      </button>
    </div>
    <PathProgress current={current} locale={locale} topic={topic} />
    <PathLinks label={es ? 'Enseñar antes' : 'Teach first'} locale={locale} paths={before} />
    <PathLinks label={es ? 'Prepara para' : 'Leads to'} locale={locale} paths={after} />
    <p className={styles.note}>{es
      ? 'Progreso de clase ficticio. Las respuestas del estudiante de este navegador aparecen más abajo.'
      : 'Class progress is made up. Answers from the one learner on this browser are below.'}</p>
  </section>;
}

function TeksList({items, locale}: {items: readonly LessonTeks[]; locale: Locale}) {
  const es = locale === 'es';
  return <ul className={styles.codes}>{items.map(({step, topic}) => <li key={step.id}>
    <Link href={teacherHref(topic.id)} prefetch={false}>
      <strong>{step.codes.join(' / ')}</strong> {step.lessonTitle[es ? 1 : 0]}
      <small>{es ? 'Grado' : 'Grade'} {step.grade} · {step.unit}</small>
    </Link>
  </li>)}</ul>;
}

/** In Lesson prep: the TEKS in this lesson and the class's TEKS path. */
export function LessonTeksPanel({choices, current, lesson, locale, pilot}: {
  choices: TeacherClassChoices;
  current: TeacherClass;
  lesson: TeacherLesson;
  locale: Locale;
  pilot: PilotData;
}) {
  const es = locale === 'es';
  const lang = es ? 1 : 0;
  const teks = lessonTeks(pilot, lesson.key);
  const targets = teks.filter(({fit}) => fit === 'target');
  const supports = teks.filter(({fit}) => fit === 'support');
  const otherGrade = targets.length > 0 && !targets.some(({step}) => step.grade === current.grade);
  const path = classPath(pilot, current, choices.teks);
  const grades = [...new Set(orderedPaths(pilot.topics).map(({steps}) => steps[0].grade))];
  return <section aria-labelledby="prep-teks-title" className={styles.panel} data-prep-teks={lesson.key}>
    <h2 id="prep-teks-title">Texas TEKS</h2>
    <h3>{es ? 'En esta lección' : 'In this lesson'}</h3>
    {targets.length > 0 && <TeksList items={targets} locale={locale} />}
    {otherGrade && <p className={styles.warning}>{es
      ? `En Texas, estos estándares no son de ${current.grade}.º grado.`
      : `In Texas, these standards are not in Grade ${current.grade}.`}</p>}
    {supports.length > 0 && <>
      <h3>{es ? 'Ayuda a prepararse para' : 'Helps prepare for'}</h3>
      <TeksList items={supports} locale={locale} />
    </>}
    {!teks.length && <p>{es
      ? 'Ninguna ruta TEKS usa páginas de esta lección.'
      : 'No TEKS path uses pages from this lesson.'}</p>}
    <h3>{es ? `Ruta TEKS del ${current.period[1]}` : `${current.period[0]} TEKS path`}</h3>
    <div className={styles.choose}>
      <label>
        {es ? 'Ruta TEKS' : 'TEKS path'}
        <select onChange={(event) => saveClassChoices(current.id, {teks: event.target.value})} value={path.id}>
          {grades.map((grade) => <optgroup key={grade} label={`${es ? 'Grado' : 'Grade'} ${grade}`}>
            {orderedPaths(pilot.topics.filter(({steps}) => steps[0].grade === grade)).map((topic) =>
              <option key={topic.id} value={topic.id}>{unitLabel(topic)} · {topic.title[lang]}</option>)}
          </optgroup>)}
        </select>
      </label>
      <Link href={teacherHref(path.id)} prefetch={false}>
        {es ? 'Abrir la ruta' : 'Open path'}<ArrowRight aria-hidden="true" size={17} />
      </Link>
    </div>
    <PathProgress current={current} locale={locale} topic={path} />
    <PathLinks label={es ? 'Enseñar antes' : 'Teach first'} locale={locale} paths={pathLinks(pilot, path).before} />
  </section>;
}

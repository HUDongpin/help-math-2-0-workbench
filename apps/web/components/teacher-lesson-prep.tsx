'use client';

import {ArrowUpRight, Check, CircleCheck, ClipboardCheck, Languages, Printer} from 'lucide-react';
import {useState, useSyncExternalStore} from 'react';

import {useTeacherClass} from '@/hooks/use-teacher-class';
import {Link} from '@/i18n/navigation';
import type {TeacherClass} from '@/lib/teacher-class-sample';
import {summarizeClass} from '@/lib/teacher-class-summary';
import {LESSON_OBJECTIVES, lessonPreviewHref, type TeacherLesson} from '@/lib/teacher-lesson';
import {
  formatDate,
  nextSchoolDay,
  saveClassChoices,
  savePlan,
  today,
  toggled,
  type TeacherClassChoices,
} from '@/lib/teacher-workspace-state';
import type {PilotData} from '@/lib/texas-pilot';

import {LessonTeksPanel} from './teacher-teks';
import styles from './teacher-lesson-prep.module.css';

const periodMinutes = 45;
const startingSteps = ['VB', 'IN', 'TI'];
const noSubscription = () => () => {};

type Locale = 'en' | 'es';

function Tick() {
  return <span aria-hidden="true" className={styles.tick}><Check size={16} strokeWidth={3} /></span>;
}

/** The teacher's choice, then the class's lesson, then the first for its grade. */
function plannedLesson(lessons: readonly TeacherLesson[], current: TeacherClass, chosen?: string) {
  return lessons.find(({key}) => key === chosen)
    ?? lessons.find(({key}) => key === current.lesson)
    ?? lessons.find(({grade}) => grade === current.grade)
    ?? lessons[0];
}

function ClassNotes({current, lesson, es}: {current: TeacherClass; lesson: TeacherLesson; es: boolean}) {
  const {results} = current;
  const lang = es ? 1 : 0;
  if (!results || current.lesson !== lesson.key) {
    return <p>{results
      ? (es ? 'Esta clase aún no tiene resultados en esta lección.' : 'This class has no results for this lesson yet.')
      : (es ? 'Esta clase aún no tiene resultados.' : 'This class has no results yet.')}</p>;
  }
  const summary = summarizeClass(results.students, results.focus);
  const skills = results.skills[es ? 'es' : 'en'].map((skill) => skill.toLowerCase());
  return <ul className={styles.insights}>
    <li>{es
      ? <><strong>{summary.strongFirstSkill} estudiantes</strong> tienen un nivel sólido (80% o más) en: {skills[0]}. Pueden comenzar en <i lang="en">Learn It</i>.</>
      : <><strong>{summary.strongFirstSkill} students</strong> are Strong (80% or higher) in: {skills[0]}. Let them start at <i>Learn It</i>.</>}</li>
    <li>{es
      ? <><strong>{summary.startingFocus} estudiantes</strong> tienen un nivel inicial (menos de 50%) en: {skills[results.focus]}.</>
      : <><strong>{summary.startingFocus} students</strong> are Starting (below 50%) in: {skills[results.focus]}.</>} {results.tips[0][lang]}</li>
    <li>{es
      ? <><strong>{summary.startingEnglishLearners} de ellos</strong> son aprendices de inglés.</>
      : <><strong>{summary.startingEnglishLearners} of them</strong> are English learners.</>} {results.tips[1][lang]}</li>
  </ul>;
}

export function TeacherPrepScreen({lessons, locale, pilot}: {
  lessons: readonly TeacherLesson[];
  locale: Locale;
  pilot?: PilotData | null;
}) {
  const {choices, current} = useTeacherClass();
  const lesson = plannedLesson(lessons, current, choices.lesson);
  if (!lesson) return null;
  return <LessonPlan
    choices={choices}
    current={current}
    key={`${current.id}:${lesson.key}`}
    lesson={lesson}
    lessons={lessons}
    locale={locale}
    pilot={pilot}
  />;
}

function LessonPlan({choices, current, lesson, lessons, locale, pilot}: {
  choices: TeacherClassChoices;
  current: TeacherClass;
  lesson: TeacherLesson;
  lessons: readonly TeacherLesson[];
  locale: Locale;
  pilot?: PilotData | null;
}) {
  const es = locale === 'es';
  const lang = es ? 1 : 0;
  const plan = choices.plans?.[lesson.key] ?? {};
  const selected = plan.steps ?? startingSteps;
  const words = plan.words ?? lesson.words.slice(0, 3).map((word) => word.en);
  const [assigned, setAssigned] = useState(false);
  // Empty until the browser is running, because the server's date can differ.
  const now = useSyncExternalStore(noSubscription, today, () => '');
  const date = now && (choices.date && choices.date >= now ? choices.date : nextSchoolDay(now));
  const steps = lesson.sections.filter((section) => selected.includes(section.code));
  const chosenWords = lesson.words.filter((word) => words.includes(word.en));
  const pages = steps.reduce((sum, section) => sum + section.pages, 0);
  const minutes = Math.round(pages * 1.45);
  const objectives = LESSON_OBJECTIVES[lesson.key];
  const grades = [...new Set(lessons.map(({grade}) => grade))];
  const translated = es && lesson.titleSpanish;
  const title = translated || lesson.title;
  const gradeLabel = es ? 'Grado' : 'Grade';
  const lessonLabel = es ? 'Lección' : 'Lesson';
  const pageCount = (count: number) => es
    ? `${count} ${count === 1 ? 'página' : 'páginas'}`
    : `${count} ${count === 1 ? 'page' : 'pages'}`;

  return <section aria-labelledby="prep-title" className={styles.prep} data-workspace-screen="prep">
    <div className={styles.heading}>
      <div>
        <h1 id="prep-title" lang={translated ? 'es' : 'en'}>{title}</h1>
        <p>{[
          `${gradeLabel} ${lesson.grade}`,
          `${lessonLabel} ${lesson.number}`,
          current.period[lang],
          ...(date ? [formatDate(date, locale, {day: 'numeric', month: 'long', weekday: 'long'})] : []),
          `${periodMinutes} min`,
        ].join(' · ')}</p>
        {es && lesson.titleSpanishDraft &&
          <small className={styles.warning}>Título traducido para esta demostración. Falta la revisión.</small>}
        {es && !translated &&
          <small className={styles.warning}>Título en inglés. La fuente no incluye un título en español.</small>}
      </div>
      <div className={styles.actions}>
        <button type="button" onClick={() => window.print()}>
          <Printer size={18} aria-hidden="true" />{es ? 'Imprimir plan' : 'Print plan'}
        </button>
        <button
          aria-describedby="prep-preview-note"
          aria-pressed={assigned}
          disabled={!steps.length}
          onClick={() => setAssigned(!assigned)}
          type="button"
        >
          {assigned ? <CircleCheck size={18} aria-hidden="true" /> : <ClipboardCheck size={18} aria-hidden="true" />}
          {assigned
            ? (es ? 'Asignación lista' : 'Assignment ready')
            : `${es ? 'Asignar al' : 'Assign to'} ${current.period[lang]}`}
        </button>
      </div>
    </div>

    <div className={styles.choices}>
      <label>
        {lessonLabel}
        <select value={lesson.key} onChange={(event) => saveClassChoices(current.id, {lesson: event.target.value})}>
          {grades.map((grade) => <optgroup key={grade} label={`${gradeLabel} ${grade}`}>
            {lessons.filter((item) => item.grade === grade).map((item) => <option key={item.key} value={item.key}>
              {item.number}. {es && item.titleSpanish ? item.titleSpanish : item.title}
            </option>)}
          </optgroup>)}
        </select>
      </label>
      <label>
        {es ? 'Fecha' : 'Date'}
        <input
          min={now}
          onChange={(event) => {
            // A cleared or past date keeps the last one.
            if (!event.target.value || event.target.value < now) return;
            saveClassChoices(current.id, {date: event.target.value});
            setAssigned(false);
          }}
          type="date"
          value={date}
        />
      </label>
    </div>

    {assigned && <div className={styles.preview} role="status">
      <strong>{current.period[lang]} · {es ? 'Vista previa' : 'Assignment preview'}</strong>
      <p>{steps.map((section) => section[locale]).join(' → ')}</p>
      {chosenWords.length > 0 && <p>{chosenWords
        .map((word) => word.es ? `${word.en} / ${word.es}` : word.en).join(' · ')}</p>}
      <small>{es ? 'No se envió ninguna tarea.' : 'No assignment was sent.'}</small>
    </div>}

    <div className={styles.grid}>
      <article className={styles.panel}>
        <div className={styles.line}>
          <h2>{es ? 'Secuencia de la lección' : 'Lesson sequence'}</h2>
          <span className={styles.count}>{steps.length} / {lesson.sections.length}</span>
        </div>
        <div className={styles.time} aria-live="polite" aria-atomic="true">
          <div className={styles.line}>
            <strong>{pageCount(pages)}</strong>
            <span>{es ? 'Unos' : 'About'} {minutes} min</span>
          </div>
          <div aria-hidden="true" className={styles.track}>
            <span style={{width: `${Math.min(100, minutes / periodMinutes * 100)}%`}} />
          </div>
          {minutes > periodMinutes && <small className={styles.warning}>
            {es ? 'Se supera el tiempo de clase en' : 'Over the class period by'} {minutes - periodMinutes} min
          </small>}
          {!steps.length && <small>{es
            ? 'Elige al menos un paso para preparar la asignación.'
            : 'Select at least one step to preview the assignment.'}</small>}
        </div>
        {lesson.sections.map((section, index) => <div className={styles.step} key={section.code}>
          <button
            aria-pressed={selected.includes(section.code)}
            className={styles.option}
            onClick={() => {
              savePlan(current.id, lesson.key, {steps: toggled(selected, section.code)});
              setAssigned(false);
            }}
            type="button"
          >
            <Tick />
            <span className={styles.number}>{String(index + 1).padStart(2, '0')}</span>
            <span className={styles.name}>
              {section[locale]}
              {['TI', 'TS', 'FQ'].includes(section.code) &&
                <small>{es ? 'Nova Tutor solo da pistas' : 'Nova Tutor gives hints only'}</small>}
            </span>
            <small>{pageCount(section.pages)}</small>
          </button>
          {lesson.href && <Link
            aria-label={`${es ? 'Abrir' : 'Open'} ${section[locale]}`}
            className={styles.open}
            href={lessonPreviewHref(lesson.href, section.code)}
            prefetch={false}
          >
            {es ? 'Abrir' : 'Open'}<ArrowUpRight aria-hidden="true" size={16} />
          </Link>}
        </div>)}
        <p className={styles.note} id="prep-preview-note">{es
          ? 'Solo vista previa. Tu selección se guarda en este navegador y no se envía a la clase.'
          : 'Preview only. Your selections are saved in this browser and won’t be sent to the class.'}{' '}
        {lesson.href
          ? (es
            ? 'Al abrir un paso, no cambia el lugar guardado de ningún estudiante.'
            : 'Opening a step does not change a student’s saved place.')
          : (es ? 'Esta lección aún no se puede abrir aquí.' : 'This lesson cannot be opened here yet.')}</p>
      </article>

      <div className={styles.aside}>
        <article className={styles.panel}>
          <h2>{es ? 'Vocabulario para enseñar antes' : 'Words to pre-teach'}</h2>
          {!lesson.words.length && <p>{es
            ? 'Esta lección no tiene una lista de palabras.'
            : 'This lesson has no word list.'}</p>}
          {lesson.words.map((word) => <button
            aria-pressed={words.includes(word.en)}
            className={styles.option}
            key={word.en}
            onClick={() => {
              savePlan(current.id, lesson.key, {words: toggled(words, word.en)});
              setAssigned(false);
            }}
            type="button"
          >
            <span className={styles.name} lang="en">{word.en}</span>
            {word.es && <span className={styles.translation} lang="es">{word.es}</span>}
            <Tick />
          </button>)}
          {lesson.words.some((word) => !word.es) && <p className={styles.note}>{es
            ? 'Algunas palabras aún no tienen traducción al español.'
            : 'Some words do not have a Spanish translation yet.'}</p>}
        </article>
        {objectives && <article className={styles.panel}>
          <div className={styles.label}><Languages size={18} aria-hidden="true" />
            {es ? 'Objetivo de lenguaje' : 'Language objective'}
          </div>
          <h2>{objectives.languageTitle[lang]}</h2>
          <p>{objectives.language[lang]}</p>
          <div className={styles.example}>
            <p lang="en">{objectives.example[0]}</p>
            <p lang="es">{objectives.example[1]}</p>
          </div>
        </article>}
      </div>

      <article className={styles.panel}>
        <h2>{es ? 'Objetivo de contenido' : 'Content objective'}</h2>
        {objectives ? <>
          <p>{objectives.content[lang]}</p>
          <div className={styles.example}>
            {objectives.frames.map((frame) => <div key={frame[0]}>
              <p lang="en">{frame[0]}</p>
              <p lang="es">{frame[1]}</p>
            </div>)}
          </div>
        </> : <p>{es
          ? 'Aún no hay objetivos escritos para esta lección.'
          : 'No objectives have been written for this lesson yet.'}</p>}
      </article>
      <article className={styles.panel}>
        <h2>{es ? 'Notas de la clase de ejemplo' : 'Sample class notes'}</h2>
        <ClassNotes current={current} es={es} lesson={lesson} />
      </article>
    </div>
    {pilot && <LessonTeksPanel choices={choices} current={current} lesson={lesson} locale={locale} pilot={pilot} />}
  </section>;
}

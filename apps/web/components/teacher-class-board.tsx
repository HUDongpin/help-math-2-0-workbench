'use client';

import {
  ArrowDown,
  ArrowUpRight,
  Thermometer,
  ArrowRight,
  ArrowUp,
  ArrowUpDown,
  CalendarDays,
  Check,
  ChevronRight,
  CircleCheck,
  FileText,
  Flag,
  Info,
  Languages,
  ListFilter,
  MessagesSquare,
  NotebookPen,
  Shapes,
  Sparkles,
  Target,
  UsersRound,
  Volume2,
  X,
} from 'lucide-react';
import {Fragment, useEffect, useRef, useState, type CSSProperties, type ReactNode} from 'react';

import {useSpanishSupport} from '@/hooks/use-spanish-support';
import {useTeacherClass} from '@/hooks/use-teacher-class';
import type {G4L3Locale} from '@/lib/g4-l3-lesson-navigation';
import {NOVA_CONTROL_SAMPLE} from '@/lib/learning-platform-sample-data';
import {saveSpanishSupport} from '@/lib/spanish-support';
import type {CheckIn, ClassStudent, TeacherClass, TeachingAid} from '@/lib/teacher-class-sample';
import {masteryLevel, percent, summarizeClass} from '@/lib/teacher-class-summary';
import type {TeacherLesson} from '@/lib/teacher-lesson';
import {
  keepLastCheckIn,
  NOVA_DEFAULT,
  readLastCheckIn,
  saveClassChoices,
  toggled,
} from '@/lib/teacher-workspace-state';
import type {PilotData} from '@/lib/texas-pilot';

import {StudentNotes, StudentWork} from './teacher-student-history';
import {TeacherReport} from './teacher-report';
import {SchoolClassImport} from './school-class-import';
import {TeacherHelpRequests} from './teacher-help-requests';
import {TeacherStudioHero} from './teacher-studio-hero';
import studio from './teacher-studio.module.css';
import styles from './teacher-class-board.module.css';

const levels = {
  starting: ['Starting', 'Inicial'],
  developing: ['Developing', 'En progreso'],
  strong: ['Strong', 'Sólido'],
} as const;

type ClassResults = NonNullable<TeacherClass['results']>;

function Avatar({name}: {name: string}) {
  const {students} = useTeacherClass().current;
  return (
    <span className={styles.avatar} aria-hidden="true" data-color={students.indexOf(name) % 8}>
      {name
        .split(' ')
        .map((part) => part[0])
        .join('')}
    </span>
  );
}

function grade(value: number) {
  return styles[masteryLevel(value)];
}

function Dialog({
  title,
  close,
  children,
  label,
}: {
  title: ReactNode;
  close: () => void;
  children: ReactNode;
  label: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  return (
    <dialog aria-labelledby="teacher-dialog-title" className={styles.dialog} ref={ref} onClose={close}>
      <div className={styles.row}>
        <h2 id="teacher-dialog-title">{title}</h2>
        <button type="button" aria-label={label} onClick={() => ref.current?.close()}>
          <X aria-hidden="true" />
        </button>
      </div>
      {children}
    </dialog>
  );
}

export function TeacherNovaControls({locale}: {locale: G4L3Locale}) {
  const [open, setOpen] = useState(false);
  const {choices, current} = useTeacherClass();
  const nova = choices.nova ?? NOVA_DEFAULT;
  const spanishOn = useSpanishSupport();
  const [saveFailed, setSaveFailed] = useState(false);
  const es = locale === 'es';
  const title = es ? 'Controles de Nova Tutor' : 'Nova Tutor controls';
  return (
    <>
      <button type="button" aria-haspopup="dialog" onClick={() => setOpen(true)}>
        {title}
      </button>
      {open && (
        <Dialog title={title} close={() => setOpen(false)} label={es ? 'Cerrar' : 'Close'}>
          <p>
            {es
              ? `El apoyo en español se aplica a todas las clases en este navegador. Los controles marcados “Vista previa” guardan tu elección para ${current.period[1]}, pero todavía no cambian Nova Tutor.`
              : `Spanish language support applies to every class in this browser. Controls marked “Preview” remember your choice for ${current.period[0]} but do not change Nova Tutor yet.`}
          </p>
          {NOVA_CONTROL_SAMPLE.map((control, j) => {
            // Nova Tutor's Spanish replies cannot outlast the class setting.
            const followsSpanish = control.title[0] === 'Spanish replies' && !spanishOn;
            const on = nova.includes(control.title[0]) && !followsSpanish;
            return (
              <Fragment key={control.title[0]}>
                <button
                  type="button"
                  className={styles.toggle}
                  aria-pressed={on}
                  disabled={followsSpanish}
                  onClick={() => saveClassChoices(current.id, {nova: toggled(nova, control.title[0])})}
                >
                  <span>
                    {control.title[es ? 1 : 0]}{' '}
                    <b className={styles.preview}>{es ? 'Vista previa' : 'Preview'}</b>
                    <small>
                      {followsSpanish
                        ? es
                          ? 'Desactivadas porque el apoyo en español está desactivado'
                          : 'Off because Spanish language support is off'
                        : control.detail[es ? 1 : 0]}
                    </small>
                  </span>
                  <i aria-hidden="true">{on && <Check size={16} />}</i>
                </button>
                {j === 0 && (
                  <button
                    type="button"
                    className={styles.toggle}
                    data-spanish-support={spanishOn ? 'on' : 'off'}
                    aria-pressed={spanishOn}
                    onClick={() => setSaveFailed(!saveSpanishSupport(!spanishOn))}
                  >
                    <span>
                      {es ? 'Apoyo en español' : 'Spanish language support'}
                      <small>
                        {es
                          ? 'Los estudiantes pueden cambiar entre inglés y español. Desactívalo cuando estén listos para aprender en inglés.'
                          : 'Students can switch between English and Spanish. Turn off when students are ready to learn in English.'}
                      </small>
                    </span>
                    <i aria-hidden="true">{spanishOn && <Check size={16} />}</i>
                  </button>
                )}
              </Fragment>
            );
          })}
          {saveFailed && (
            <p role="alert">
              {es
                ? 'Este navegador no pudo guardar el cambio. Permite las cookies e inténtalo de nuevo.'
                : 'This browser could not save the change. Allow cookies and try again.'}
            </p>
          )}
        </Dialog>
      )}
    </>
  );
}

function Summary({es, results, compact = false}: {es: boolean; results: ClassResults; compact?: boolean}) {
  const {checkIns, focus, skills, students} = results;
  const classSummary = summarizeClass(students, focus);
  const cards = [
    {
      icon: UsersRound,
      label: es ? 'Trabajando ahora' : 'Working now',
      value: String(classSummary.working),
      sub: ` / ${classSummary.students}`,
      detail: es ? 'Estudiantes de la clase' : 'Students in class',
      graphic: (
        <svg viewBox="0 0 60 60" fill="none" strokeWidth={6}>
          <circle cx="30" cy="30" r="25" stroke="var(--tint)" />
          <circle
            cx="30"
            cy="30"
            r="25"
            stroke="currentColor"
            pathLength={classSummary.students}
            strokeDasharray={`${classSummary.working} ${classSummary.students}`}
            strokeLinecap="round"
            transform="rotate(-90 30 30)"
          />
        </svg>
      ),
    },
    {
      icon: Flag,
      label: es ? 'Seguimientos de hoy' : 'Check-ins today',
      value: checkIns.length,
      detail: es ? 'Estudiantes para apoyar' : 'Students to support',
      graphic: checkIns.map((item) => <Avatar key={item.name} name={item.name} />),
    },
    {
      icon: Target,
      label: es ? 'Dominio de la clase' : 'Class mastery',
      value: percent(classSummary.focusMastery),
      detail: `${skills[es ? 'es' : 'en'][focus]} · ${es ? 'Ejemplo' : 'Sample'}`,
      graphic: <div className={styles.meter} style={{'--value': percent(classSummary.focusMastery)} as CSSProperties} />,
    },
    {
      icon: Sparkles,
      label: es ? 'Preguntas a Nova Tutor' : 'Nova Tutor questions',
      value: String(classSummary.questions),
      detail: es
        ? `Esta semana · ${classSummary.spanishQuestions} en español`
        : `This week · ${classSummary.spanishQuestions} in Spanish`,
      graphic: (
        <>
          <MessagesSquare size={40} strokeWidth={1.6} />
          <Sparkles size={22} />
        </>
      ),
    },
  ];
  if (compact)
    return (
      <div className={studio.metrics} data-studio-stats>
        {cards.map(({icon: Icon, label, value, sub, detail}) => (
          <article key={label}>
            <Icon aria-hidden="true" size={20} />
            <div>
              <div>
                <strong>{value}</strong>
                {sub && <span>{sub}</span>} <b>{label}</b>
              </div>
              <small>{detail}</small>
            </div>
          </article>
        ))}
      </div>
    );
  return (
    <div className={styles.stats} data-teacher-stats>
      {cards.map(({icon: Icon, label, value, sub, detail, graphic}) => (
        <article key={label}>
          <span>
            <Icon size={17} aria-hidden="true" />
            {label}
          </span>
          <div>
            <strong>{value}</strong>
            {sub}
          </div>
          <small>{detail}</small>
          <div className={styles.graphic} aria-hidden="true">
            {graphic}
          </div>
        </article>
      ))}
    </div>
  );
}

function Mastery({
  locale,
  results,
  showStudent,
}: {
  locale: G4L3Locale;
  results: ClassResults;
  showStudent: (student: ClassStudent) => void;
}) {
  const {checkIns, skills, students: roster} = results;
  const es = locale === 'es';
  const [filtered, setFiltered] = useState(false);
  const [sort, setSort] = useState<{column: number; ascending: boolean} | null>(null);
  const [topic, setTopic] = useState(results.focus);
  const columns = [es ? 'Estudiante' : 'Student', ...skills[locale]];
  const rows = roster.filter((s) => !filtered || checkIns.some((item) => item.name === s.name));
  if (sort) {
    const index = sort.column - 1;
    rows.sort(
      (a, b) =>
        (sort.ascending ? 1 : -1) * (index < 0 ? a.name.localeCompare(b.name) : a.values[index] - b.values[index]),
    );
  }
  function sortBy(column: number) {
    setSort({column, ascending: sort?.column !== column || !sort.ascending});
    if (column > 0) setTopic(column - 1);
  }
  function sortIcon(column: number) {
    const Icon = sort?.column !== column ? ArrowUpDown : sort.ascending ? ArrowUp : ArrowDown;
    return <Icon size={14} aria-hidden="true" />;
  }
  return (
    <article className={styles.mastery}>
      <div className={styles.row}>
        <div>
          <h2>{es ? 'Dominio por habilidad' : 'Skill mastery'}</h2>
          <p>
            <span>{es ? 'Dominio estimado' : 'Estimated mastery'}</span>{' '}
            · {rows.length} {es ? 'estudiantes de ejemplo' : 'sample students'}
          </p>
        </div>
        <button
          type="button"
          className={styles.filter}
          aria-pressed={filtered}
          onClick={() => setFiltered(!filtered)}
        >
          {filtered ? <Check aria-hidden="true" /> : <ListFilter aria-hidden="true" />}
          {es ? 'Solo seguimientos' : 'Check-ins only'}
        </button>
      </div>
      <div className={styles.skillPicker}>
        <label>
          {es ? 'Habilidad' : 'Skill'}
          <select
            value={topic}
            onChange={(event) => {
              const next = Number(event.target.value);
              setTopic(next);
              if (sort && sort.column !== 0) setSort({...sort, column: next + 1});
            }}
          >
            {skills[locale].map((s, j) => (
              <option key={s} value={j}>
                {s}
              </option>
            ))}
          </select>
        </label>
        <button
          type="button"
          aria-label={es ? 'Ordenar por dominio' : 'Sort by mastery'}
          onClick={() => sortBy(topic + 1)}
        >
          {sortIcon(topic + 1)}
        </button>
      </div>
      <div
        role="region"
        tabIndex={0}
        aria-label={es ? 'Tabla de dominio' : 'Mastery table'}
        className={styles.tableScroll}
      >
        <table
          data-teacher-mastery
          aria-label={es ? 'Lista de clase y dominio estimado' : 'Class roster and estimated mastery'}
        >
          <thead>
            <tr>
              {columns.map((column, j) => (
                <th
                  key={column}
                  scope="col"
                  aria-sort={sort?.column === j ? (sort.ascending ? 'ascending' : 'descending') : undefined}
                >
                  <button
                    type="button"
                    aria-label={j === 0 ? (es ? 'Ordenar por estudiante' : 'Sort by student') : undefined}
                    onClick={() => sortBy(j)}
                  >
                    {column}
                    {sortIcon(j)}
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((student) => (
              <tr key={student.name}>
                <th scope="row">
                  <button type="button" aria-haspopup="dialog" onClick={() => showStudent(student)}>
                    <Avatar name={student.name} />
                    {student.name}
                    {student.englishLearner && <small>EL</small>}
                    <ChevronRight aria-hidden="true" />
                  </button>
                </th>
                {student.values.map((v, j) => (
                  <td key={skills[locale][j]} data-selected={j === topic}>
                    <b className={grade(v)}>{percent(v)}</b>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className={styles.legend}>
        <span>
          <i className={styles.starting} />
          {levels.starting[es ? 1 : 0]} &lt; 50%
        </span>
        <span>
          <i className={styles.developing} />
          {levels.developing[es ? 1 : 0]} 50–79%
        </span>
        <span>
          <i className={styles.strong} />
          {levels.strong[es ? 1 : 0]} ≥ 80%
        </span>
      </div>
      <div className={styles.foot}>
        <Info aria-hidden="true" size={16} />
        {es
          ? `${rows.length} de ${roster.length} estudiantes de ejemplo`
          : `Showing ${rows.length} of ${roster.length} sample students`}
        <span>EL = {es ? 'Aprendiz de inglés' : 'English learner'}</span>
      </div>
    </article>
  );
}

function TeachingPicture({aid, es, answer}: {aid: TeachingAid; es: boolean; answer: boolean}) {
  if (aid.kind === 'words')
    return (
      <span>
        <Languages aria-hidden="true" />
        {aid.en}
        <br />↓<br />
        {answer ? aid.es : '?'}
      </span>
    );
  if (aid.kind === 'listen')
    return (
      <span>
        <Volume2 aria-hidden="true" />
        {es ? 'Léemelo' : 'Read it'}
      </span>
    );
  if (aid.kind === 'text')
    return (
      <span>
        <Shapes aria-hidden="true" />
        {answer ? aid.answer : aid.text}
      </span>
    );
  return (
    <svg
      viewBox="0 0 135 166"
      role="img"
      aria-label={
        answer
          ? es ? 'Termómetro a tres grados bajo cero' : 'Thermometer at three degrees below zero'
          : es ? 'Termómetro en cero grados' : 'Thermometer at zero degrees'
      }
    >
      <rect width="135" height="166" rx="16" fill="#e2ecff" />
      <circle cx="38" cy="36" r="19" fill="#f8ce77" />
      <path d="M0 104L27 74 69 119 110 85 135 105V166H0Z" fill="#acc8ee" />
      <path d="M0 133Q30 111 72 129T135 118V166H0Z" fill="#f7fbff" />
      <path d="M50 24a10 10 0 1 1 20 0V118a18 18 0 1 1 -20 0Z" stroke="#244981" strokeWidth="3" fill="#fffdf7" />
      <circle cx="60" cy="133" r="12" fill="#d95937" />
      <path stroke="#d95937" strokeWidth="9" d={answer ? 'M60 101V134' : 'M60 68V134'} />
      {Array.from({length: 9}, (_, n) => (
        <path key={n} stroke="#244981" strokeWidth="2" d={`M77 ${24 + 11 * n}h${n % 3 === 1 ? 9 : 4}`} />
      ))}
      <g fontSize="14" fontWeight="600" fill="#193763">
        <text x="92" y="40">
          3°
        </text>
        <text x="92" y="73">
          0°
        </text>
        <text x="90" y="106" fill={answer ? '#9c321f' : undefined}>
          −3°
        </text>
      </g>
    </svg>
  );
}

function TeachingPrompt({item, locale}: {item: CheckIn; locale: G4L3Locale}) {
  const es = locale === 'es';
  const [answer, setAnswer] = useState(false);
  return (
    <div className={styles.prompt}>
      <TeachingPicture aid={item.aid} es={es} answer={answer} />
      <div>
        <strong lang={locale}>{item.question[es ? 1 : 0]}</strong>
        <p lang={es ? 'en' : 'es'}>{item.question[es ? 0 : 1]}</p>
        {item.aid.kind !== 'listen' && (
          <button type="button" className={styles.answer} aria-pressed={answer} onClick={() => setAnswer(!answer)}>
            {answer ? (es ? 'Ocultar respuesta' : 'Hide answer') : es ? 'Mostrar respuesta' : 'Show answer'}
          </button>
        )}
      </div>
    </div>
  );
}

function reviewLabel(es: boolean, done: boolean) {
  if (done) return es ? 'Revisado · Deshacer' : 'Reviewed · Undo';
  return es ? 'Marcar revisado' : 'Mark reviewed';
}

const icons = {thermometer: Thermometer, language: Languages, listen: Volume2, shapes: Shapes};

type ClassroomProps = {
  locale: G4L3Locale;
  onPlan: () => void;
  onMastery: () => void;
};

function CheckIns({
  current,
  results,
  locale,
  onMastery,
  reviewed,
  toggleReview,
  showStudent,
}: Omit<ClassroomProps, 'onPlan'> & {
  current: TeacherClass;
  results: ClassResults;
  reviewed: readonly string[];
  toggleReview: (name: string) => void;
  showStudent: (student: ClassStudent) => void;
}) {
  const {checkIns, students} = results;
  const [selected, setSelected] = useState(() => readLastCheckIn(current.id));
  const es = locale === 'es';
  const active = checkIns[selected] ?? checkIns[0];
  const {name} = active;
  const detail = students.find((student) => student.name === name);
  const Icon = icons[active.icon];
  const lang = es ? 1 : 0;
  const done = reviewed.includes(name);
  const suggestion = useRef<HTMLElement>(null);
  function choose(index: number) {
    keepLastCheckIn(current.id, index);
    setSelected(index);
    if (window.matchMedia('(max-width:760px)').matches) {
      suggestion.current?.scrollIntoView({block: 'nearest'});
    }
  }
  return (
    <>
      <div className={studio.title}>
        <h2>{es ? 'Seguimientos de hoy' : 'Today’s check-ins'}</h2>
        <span role="status">
          {reviewed.length} {es ? 'de' : 'of'} {checkIns.length} {es ? 'revisados' : 'reviewed'}
        </span>
        <button type="button" onClick={onMastery}>
          {es ? 'Ver dominio por habilidad' : 'View skill mastery'}
          <ArrowRight size={17} aria-hidden="true" />
        </button>
      </div>
      <div className={studio.columns}>
        <div
          className={studio.students}
          role="group"
          aria-label={es ? 'Estudiantes para apoyar' : 'Students to support'}
        >
          {checkIns.map((item, j) => {
            const complete = reviewed.includes(item.name);
            return (
              <button type="button" key={item.name} onClick={() => choose(j)} aria-pressed={selected === j}>
                <Avatar name={item.name} />
                <span>
                  <strong>{item.name}</strong>
                  <small>{item.topic[lang]}</small>
                </span>
                {complete ? (
                  <CircleCheck size={20} aria-label={es ? 'Revisado' : 'Reviewed'} />
                ) : selected === j ? (
                  <ArrowRight size={20} aria-hidden="true" />
                ) : (
                  <ChevronRight size={19} aria-hidden="true" />
                )}
              </button>
            );
          })}
        </div>
        <article ref={suggestion} className={studio.coaching} aria-label={name}>
          <div className={studio.line}>
            <div className={studio.kicker} aria-live="polite">
              <Icon size={18} aria-hidden="true" />
              {name} &nbsp;·&nbsp; {active.topic[lang]}
            </div>
            {detail && (
              <button type="button" aria-haspopup="dialog" onClick={() => showStudent(detail)}>
                {es ? 'Ver detalles' : 'Student details'}
                <ArrowUpRight size={17} aria-hidden="true" />
              </button>
            )}
          </div>
          <h3>{active.action[lang]}</h3>
          <p>{active.why[lang]}</p>
          <TeachingPrompt key={name} item={active} locale={locale} />
          <div className={studio.line}>
            <button type="button" onClick={() => choose((selected + 1) % checkIns.length)}>
              {es ? 'Siguiente estudiante' : 'Next student'}
              <ArrowRight size={17} aria-hidden="true" />
            </button>
            <button type="button" className={studio.mark} onClick={() => toggleReview(name)} aria-pressed={done}>
              <Check size={18} aria-hidden="true" />
              {reviewLabel(es, done)}
            </button>
          </div>
        </article>
      </div>
    </>
  );
}

function NoResults({current, es}: {current: TeacherClass; es: boolean}) {
  return (
    <div className={styles.empty}>
      <h2>{es ? 'Aún sin resultados' : 'No results yet'}</h2>
      <p>
        {es
          ? 'El dominio y los seguimientos aparecerán cuando los estudiantes empiecen una lección.'
          : 'Mastery and check-ins will appear after students start a lesson.'}
      </p>
      <ul aria-label={es ? 'Estudiantes' : 'Students'}>
        {current.students.map((name) => (
          <li key={name}>
            <Avatar name={name} />
            <span>{name}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

type ScreenProps = ClassroomProps & {
  lessons: readonly TeacherLesson[];
  pilot?: PilotData | null;
  showStudio: boolean;
};

/** The key gives each class its own filter, sorting and open student. */
export function TeacherClassScreen(props: ScreenProps) {
  const {current} = useTeacherClass();
  return <ClassScreen key={current.id} {...props} />;
}

function ClassScreen({
  lessons,
  locale,
  onPlan,
  onMastery,
  pilot,
  showStudio,
}: ScreenProps) {
  const es = locale === 'es';
  const lang = es ? 1 : 0;
  /** The open report, and the screen it was opened from. Null name: the class. */
  const [report, setReport] = useState<{name: string | null; studio: boolean} | null>(null);
  const [student, setStudent] = useState<ClassStudent | null>(null);
  const {choices, current} = useTeacherClass();
  const {results} = current;
  const checkIns = results?.checkIns ?? [];
  const lesson = lessons.find(({key}) => key === current.lesson) ?? null;
  const reviewed = (choices.reviewed ?? []).filter((name) => checkIns.some((item) => item.name === name));
  const [showNotes, setShowNotes] = useState(false);
  const note = checkIns.find((item) => item.name === student?.name);
  const done = Boolean(note && reviewed.includes(note.name));
  function toggleReview(name: string) {
    saveClassChoices(current.id, {reviewed: toggled(reviewed, name)});
  }
  // Another screen was chosen while a report was open: show that screen.
  const reading = results && report?.studio === showStudio ? report : null;
  return (
    <>
      {reading && (
        <TeacherReport
          current={current}
          lesson={lesson}
          locale={locale}
          notes={(reading.name && choices.notes?.[reading.name]) || []}
          onClose={() => {
            setReport(null);
            document.getElementById('main-content')?.focus();
          }}
          pilot={pilot}
          student={results?.students.find(({name}) => name === reading.name) ?? null}
          teks={choices.teks}
        />
      )}
      <div hidden={!showStudio || Boolean(reading)}>
        <section aria-labelledby="studio-title" className={studio.home} data-workspace-screen="studio">
          <TeacherStudioHero current={current} lesson={lesson} locale={locale} onPlan={onPlan} />
          {results && <Summary es={es} results={results} compact />}
          <SchoolClassImport locale={locale} />
          <TeacherHelpRequests locale={locale} />
          {results ? (
            <CheckIns
              current={current}
              results={results}
              locale={locale}
              onMastery={onMastery}
              reviewed={reviewed}
              toggleReview={toggleReview}
              showStudent={setStudent}
            />
          ) : (
            <NoResults current={current} es={es} />
          )}
        </section>
      </div>
      <div hidden={showStudio || Boolean(reading)}>
        <section aria-labelledby="class-title" data-workspace-screen="class" className={styles.board}>
          <div className={styles.heading}>
            <div>
              <h1 id="class-title">{es ? 'Panel de clase' : 'Class board'}</h1>
              <p>
                {[
                  `${es ? 'Grado' : 'Grade'} ${current.grade}`,
                  current.period[lang],
                  `${current.students.length} ${es ? 'estudiantes' : 'students'}`,
                  ...(results
                    ? [`${results.students.filter((s) => s.englishLearner).length} ${es ? 'aprendices de inglés' : 'English learners'}`]
                    : []),
                ].join('  ·  ')}
              </p>
            </div>
            <div className={styles.actions} data-teacher-actions>
              {results && (
                <button type="button" onClick={() => setReport({name: null, studio: showStudio})}>
                  <FileText aria-hidden="true" />
                  {es ? 'Informe de la clase' : 'Class report'}
                </button>
              )}
              <button type="button" className={styles.primary} onClick={onPlan}>
                <CalendarDays aria-hidden="true" />
                {current.lesson
                  ? (es ? 'Planificar el próximo día' : 'Plan next school day')
                  : (es ? 'Planificar la primera lección' : 'Plan first lesson')}
                <ArrowRight aria-hidden="true" />
              </button>
            </div>
          </div>
          {results ? <>
          <Summary es={es} results={results} />
          <div className={styles.tabs}>
            <button type="button" aria-current={!showNotes} onClick={() => setShowNotes(false)}>
              {es ? 'Dominio por habilidad' : 'Skill mastery'}
            </button>
            <button type="button" aria-current={showNotes} onClick={() => setShowNotes(true)}>
              {es ? 'Seguimientos' : 'Check-ins'} ({checkIns.length})
            </button>
          </div>
          <div className={styles.panels} data-show-notes={showNotes}>
            <Mastery locale={locale} results={results} showStudent={setStudent} />
            <article className={styles.attention}>
              <h2>
                {es ? 'Seguimientos de hoy' : 'Today’s check-ins'}
                <span>{checkIns.length}</span>
              </h2>
              <div className={styles.list} data-teacher-attention>
                {checkIns.map(({action, name, why}) => (
                  <div key={name}>
                    <button
                      type="button"
                      aria-haspopup="dialog"
                      onClick={() => setStudent(results.students.find((s) => s.name === name) ?? null)}
                    >
                      <Avatar name={name} />
                      <span>
                        <strong>
                          {name}{' '}
                          {reviewed.includes(name) && (
                            <CircleCheck aria-label={es ? 'Revisado' : 'Reviewed'} size={16} />
                          )}
                        </strong>
                        {why[lang]}
                        <small>
                          <ArrowRight aria-hidden="true" size={15} />
                          {action[lang]}
                        </small>
                      </span>
                      <ChevronRight size={16} aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>
              <div className={styles.foot} role="status">
                <CircleCheck aria-hidden="true" size={16} />
                {reviewed.length} {es ? 'de' : 'of'} {checkIns.length} {es ? 'revisados' : 'reviewed'}
                <progress
                  aria-label={es ? 'Seguimientos revisados' : 'Check-ins reviewed'}
                  max={checkIns.length}
                  value={reviewed.length}
                />
              </div>
            </article>
          </div>
          </> : <NoResults current={current} es={es} />}
        </section>
      </div>
      <p className={styles.disclaimer}>
        {es
          ? 'Clase de demostración con estudiantes y resultados ficticios.'
          : 'Demo class with sample students and results.'}
      </p>
      {results && student && (
        <Dialog
          title={
            <>
              <Avatar name={student.name} />
              {student.name}
              {student.englishLearner && <small>EL</small>}
            </>
          }
          close={() => setStudent(null)}
          label={es ? 'Cerrar' : 'Close'}
        >
          <p>{es ? 'Dominio estimado' : 'Estimated mastery'}</p>
          <div className={styles.scores}>
            {student.values.map((v, n) => (
              <span key={n} className={grade(v)}>
                {results.skills[locale][n]}
                <b>{percent(v)}</b>
                <small>{levels[masteryLevel(v)][lang]}</small>
              </span>
            ))}
          </div>
          {note ? (
            <>
              <h3>{note.action[lang]}</h3>
              <p>{note.why[lang]}</p>
              <TeachingPrompt item={note} locale={locale} />
              <div className={styles.row}>
                <button
                  type="button"
                  onClick={() => {
                    setStudent(null);
                    onPlan();
                  }}
                >
                  <NotebookPen aria-hidden="true" />
                  {es ? 'Preparación' : 'Lesson prep'}
                </button>
                <button
                  type="button"
                  className={styles.primary}
                  onClick={(event) => {
                    toggleReview(note.name);
                    event.currentTarget.closest('dialog')?.close();
                  }}
                >
                  <Check aria-hidden="true" />
                  {reviewLabel(es, done)}
                </button>
              </div>
            </>
          ) : (
            <p>
              {es
                ? 'No hay seguimiento para este estudiante hoy.'
                : 'No check-in scheduled for this student today.'}
            </p>
          )}
          <StudentWork current={current} lesson={lesson} locale={locale} student={student} />
          <StudentNotes classId={current.id} locale={locale} notes={choices.notes?.[student.name] ?? []} student={student.name} />
          <div className={styles.row}>
            <button
              type="button"
              onClick={() => {
                setReport({name: student.name, studio: showStudio});
                setStudent(null);
              }}
            >
              <FileText aria-hidden="true" />
              {es ? 'Informe de progreso' : 'Progress report'}
            </button>
          </div>
        </Dialog>
      )}
    </>
  );
}

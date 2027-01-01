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
  FileDown,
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
import {Fragment, useEffect, useRef, useState, type ReactNode} from 'react';

import {useSpanishSupport} from '@/hooks/use-spanish-support';
import type {G4L3Locale} from '@/lib/g4-l3-lesson-navigation';
import {
  NOVA_CONTROL_SAMPLE,
  TEACHER_ATTENTION_SAMPLE as checkIns,
  TEACHER_ROSTER_SAMPLE as roster,
  type TeacherRosterSampleItem,
} from '@/lib/learning-platform-sample-data';
import {saveSpanishSupport} from '@/lib/spanish-support';

import {SchoolClassImport} from './school-class-import';
import {TeacherHelpRequests} from './teacher-help-requests';
import {TeacherStudioHero} from './teacher-studio-hero';
import studio from './teacher-studio.module.css';
import styles from './teacher-class-board.module.css';

const skills = {
  en: ['Number line', 'Negative numbers', 'Zero', 'Patterns', 'Word problems'],
  es: ['Recta numérica', 'Números negativos', 'Cero', 'Patrones', 'Problemas verbales'],
};

// These teaching prompts belong to the four fictional classroom examples only.
const prompts = {
  'Hugo S.': {
    why: [
      'Counted up on five negative-number problems.',
      'Contó hacia arriba en cinco ejercicios de números negativos.',
    ],
    action: ['Use a thermometer', 'Usar un termómetro'],
    question: [
      'Start at zero. The temperature drops three degrees. Where should the red line stop?',
      'Empieza en cero. La temperatura baja tres grados. ¿Dónde debe terminar la línea roja?',
    ],
  },
  'Diego M.': {
    why: [
      'Asked Nova Tutor about “below” four times in Spanish.',
      'Preguntó a Nova Tutor cuatro veces en español qué significa “below”.',
    ],
    action: ['Practice “below / bajo”', 'Practicar “below / bajo”'],
    question: [
      'Point to a number below zero. How would you say “below zero” in Spanish?',
      'Señala un número bajo cero. ¿Cómo dirías “bajo cero” en inglés?',
    ],
  },
  'Farah K.': {
    why: ['Stopped twice on pages with a lot of text.', 'Se detuvo dos veces en páginas con mucho texto.'],
    action: ['Try “Read it”', 'Probar “Léemelo”'],
    question: [
      'Listen to the question once. What changed about the temperature?',
      'Escucha la pregunta una vez. ¿Qué cambió en la temperatura?',
    ],
  },
  'Grace W.': {
    why: ['No change in mastery after six attempts.', 'El dominio no ha cambiado tras seis intentos.'],
    action: ['Revisit “Play It”', 'Volver a “Juégalo”'],
    question: [
      'Look at 3, 1, −1. What comes next? Show the jump on a number line.',
      'Observa 3, 1, −1. ¿Qué número sigue? Muestra el salto en la recta numérica.',
    ],
  },
} satisfies Record<(typeof checkIns)[number]['name'], Record<'why' | 'action' | 'question', [string, string]>>;

function Avatar({name}: {name: string}) {
  return (
    <span className={styles.avatar} aria-hidden="true" data-color={roster.findIndex((s) => s.name === name)}>
      {name
        .split(' ')
        .map((part) => part[0])
        .join('')}
    </span>
  );
}

function grade(value: number) {
  return value >= 0.8 ? styles.strong : value >= 0.5 ? styles.developing : styles.starting;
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
  const [enabled, setEnabled] = useState<boolean[]>(() => NOVA_CONTROL_SAMPLE.map((c) => c.enabled));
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
              ? 'Controles de vista previa. No cambian una clase real. El apoyo en español sí funciona en este navegador.'
              : 'Preview controls only. These settings do not change a real class. Spanish language support does work in this browser.'}
          </p>
          {NOVA_CONTROL_SAMPLE.map((control, j) => {
            // Nova Tutor's Spanish replies cannot outlast the class setting.
            const followsSpanish = control.title[0] === 'Spanish replies' && !spanishOn;
            const on = enabled[j] && !followsSpanish;
            return (
              <Fragment key={control.title[0]}>
                <button
                  type="button"
                  className={styles.toggle}
                  aria-pressed={on}
                  disabled={followsSpanish}
                  onClick={() => setEnabled((prev) => prev.map((v, n) => (n === j ? !v : v)))}
                >
                  <span>
                    {control.title[es ? 1 : 0]}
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

function Summary({es, compact = false}: {es: boolean; compact?: boolean}) {
  const cards = [
    {
      icon: UsersRound,
      label: es ? 'Trabajando ahora' : 'Working now',
      value: '19',
      sub: ' / 24',
      detail: es ? 'Estudiantes de la clase' : 'Students in class',
      graphic: (
        <svg viewBox="0 0 60 60" fill="none" strokeWidth={6}>
          <circle cx="30" cy="30" r="25" stroke="var(--tint)" />
          <circle
            cx="30"
            cy="30"
            r="25"
            stroke="currentColor"
            pathLength={24}
            strokeDasharray="19 24"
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
      value: '0.61',
      detail: es ? 'Números negativos · BKT' : 'Negative numbers · BKT',
      graphic: <div className={styles.meter} />,
    },
    {
      icon: Sparkles,
      label: es ? 'Preguntas a Nova Tutor' : 'Nova Tutor questions',
      value: '37',
      detail: es ? 'Esta semana · 12 en español' : 'This week · 12 in Spanish',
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
  showStudent,
}: {
  locale: G4L3Locale;
  showStudent: (student: TeacherRosterSampleItem) => void;
}) {
  const es = locale === 'es';
  const [filtered, setFiltered] = useState(false);
  const [sort, setSort] = useState<{column: number; ascending: boolean} | null>(null);
  const [topic, setTopic] = useState(1);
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
            <span title={es ? 'Probabilidad estimada de dominio' : 'Estimated mastery probability'}>
              p(mastery)
            </span>{' '}
            · {rows.length} {es ? 'ejemplos' : 'sample students'}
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
          aria-label={es ? 'Ordenar por probabilidad' : 'Sort by probability'}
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
          aria-label={es ? 'Lista de clase y probabilidades de dominio' : 'Class roster and mastery probabilities'}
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
                    <b className={grade(v)}>{v.toFixed(2)}</b>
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
          {es ? 'Inicial' : 'Starting'} &lt; 0.50
        </span>
        <span>
          <i className={styles.developing} />
          {es ? 'En progreso' : 'Developing'} 0.50–0.79
        </span>
        <span>
          <i className={styles.strong} />
          {es ? 'Sólido' : 'Strong'} ≥ 0.80
        </span>
      </div>
      <div className={styles.foot}>
        <Info aria-hidden="true" size={16} />
        {es
          ? `${rows.length} de ${roster.length} ejemplos · Clase de 24`
          : `Showing ${rows.length} of ${roster.length} sample students · Class size 24`}
        <span>EL = {es ? 'Aprendiz de inglés' : 'English learner'}</span>
      </div>
    </article>
  );
}

function TeachingAid({name, es}: {name: (typeof checkIns)[number]['name']; es: boolean}) {
  if (name === 'Diego M.')
    return (
      <span>
        <Languages aria-hidden="true" />
        below
        <br />↓<br />
        bajo
      </span>
    );
  if (name === 'Farah K.')
    return (
      <span>
        <Volume2 aria-hidden="true" />
        {es ? 'Léemelo' : 'Read it'}
      </span>
    );
  if (name === 'Grace W.')
    return (
      <span>
        <Shapes aria-hidden="true" />
        3, 1, −1, ?
      </span>
    );
  return (
    <svg
      viewBox="0 0 135 166"
      role="img"
      aria-label={es ? 'Termómetro a tres grados bajo cero' : 'Thermometer at three degrees below zero'}
    >
      <rect width="135" height="166" rx="16" fill="#e2ecff" />
      <circle cx="38" cy="36" r="19" fill="#f8ce77" />
      <path d="M0 104L27 74 69 119 110 85 135 105V166H0Z" fill="#acc8ee" />
      <path d="M0 133Q30 111 72 129T135 118V166H0Z" fill="#f7fbff" />
      <path d="M50 24a10 10 0 1 1 20 0V118a18 18 0 1 1 -20 0Z" stroke="#244981" strokeWidth="3" fill="#fffdf7" />
      <circle cx="60" cy="133" r="12" fill="#d95937" />
      <path stroke="#d95937" strokeWidth="9" d="M60 101V134" />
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
        <text x="90" y="106" fill="#9c321f">
          −3°
        </text>
      </g>
    </svg>
  );
}

type CheckInName = (typeof checkIns)[number]['name'];

function TeachingPrompt({name, locale}: {name: CheckInName; locale: G4L3Locale}) {
  const es = locale === 'es';
  return (
    <div className={styles.prompt}>
      <TeachingAid name={name} es={es} />
      <div>
        <strong lang={locale}>{prompts[name].question[es ? 1 : 0]}</strong>
        <p lang={es ? 'en' : 'es'}>{prompts[name].question[es ? 0 : 1]}</p>
      </div>
    </div>
  );
}

function reviewLabel(es: boolean, done: boolean) {
  if (done) return es ? 'Revisado · Deshacer' : 'Reviewed · Undo';
  return es ? 'Marcar revisado' : 'Mark reviewed';
}

const topics = {
  'Hugo S.': {icon: Thermometer, en: 'Negative numbers', es: 'Números negativos'},
  'Diego M.': {icon: Languages, en: 'Vocabulary', es: 'Vocabulario'},
  'Farah K.': {icon: Volume2, en: 'Reading support', es: 'Apoyo de lectura'},
  'Grace W.': {icon: Shapes, en: 'Patterns', es: 'Patrones'},
};

type ClassroomProps = {
  locale: G4L3Locale;
  onPlan: () => void;
  onMastery: () => void;
};

function TeacherStudio({
  locale,
  onPlan,
  onMastery,
  reviewed,
  toggleReview,
  showStudent,
}: ClassroomProps & {
  reviewed: string[];
  toggleReview: (name: CheckInName) => void;
  showStudent: (student: TeacherRosterSampleItem) => void;
}) {
  const [selected, setSelected] = useState(0);
  const es = locale === 'es';
  const {name} = checkIns[selected];
  const detail = roster.find((student) => student.name === name);
  const active = prompts[name];
  const Icon = topics[name].icon;
  const lang = es ? 1 : 0;
  const done = reviewed.includes(name);
  const suggestion = useRef<HTMLElement>(null);
  function choose(index: number) {
    setSelected(index);
    if (window.matchMedia('(max-width:760px)').matches) {
      suggestion.current?.scrollIntoView({block: 'nearest'});
    }
  }
  return (
    <section aria-labelledby="studio-title" className={studio.home} data-workspace-screen="studio">
      <TeacherStudioHero locale={locale} onPlan={onPlan} />
      <Summary es={es} compact />
      <SchoolClassImport locale={locale} />
      <TeacherHelpRequests locale={locale} />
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
                  <small>{topics[item.name][locale]}</small>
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
              {name} &nbsp;·&nbsp; {topics[name][locale]}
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
          <TeachingPrompt name={name} locale={locale} />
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
    </section>
  );
}

export function TeacherClassScreen({
  locale,
  onPlan,
  onMastery,
  showStudio,
}: ClassroomProps & {showStudio: boolean}) {
  const es = locale === 'es';
  const lang = es ? 1 : 0;
  const [notice, setNotice] = useState(false);
  const [student, setStudent] = useState<TeacherRosterSampleItem | null>(null);
  const [reviewed, setReviewed] = useState<string[]>([]);
  const [showNotes, setShowNotes] = useState(false);
  const note = checkIns.find((item) => item.name === student?.name);
  const done = Boolean(note && reviewed.includes(note.name));
  function toggleReview(name: CheckInName) {
    setReviewed((prev) => (prev.includes(name) ? prev.filter((n) => n !== name) : [...prev, name]));
  }
  return (
    <>
      <div hidden={!showStudio}>
        <TeacherStudio
          locale={locale}
          onPlan={onPlan}
          onMastery={onMastery}
          reviewed={reviewed}
          toggleReview={toggleReview}
          showStudent={setStudent}
        />
      </div>
      <div hidden={showStudio}>
        <section aria-labelledby="class-title" data-workspace-screen="class" className={styles.board}>
          <div className={styles.heading}>
            <div>
              <h1 id="class-title">{es ? 'Panel de clase' : 'Class board'}</h1>
              <p>
                {es
                  ? 'Grado 4  ·  Período 2  ·  24 estudiantes  ·  11 aprendices de inglés'
                  : 'Grade 4  ·  Period 2  ·  24 students  ·  11 English learners'}
              </p>
            </div>
            <div className={styles.actions} data-teacher-actions>
              <button type="button" onClick={() => setNotice(!notice)}>
                <FileDown aria-hidden="true" />
                {es ? 'Vista previa del IEP' : 'Preview IEP export'}
              </button>
              <button type="button" className={styles.primary} onClick={onPlan}>
                <CalendarDays aria-hidden="true" />
                {es ? 'Planificar mañana' : 'Plan tomorrow'}
                <ArrowRight aria-hidden="true" />
              </button>
            </div>
          </div>
          {notice && (
            <p role="status" className={styles.notice}>
              {es
                ? 'Vista previa solamente: no se creó ningún archivo IEP.'
                : 'Preview only: no IEP file was created.'}
            </p>
          )}
          <Summary es={es} />
          <div className={styles.tabs}>
            <button type="button" aria-current={!showNotes} onClick={() => setShowNotes(false)}>
              {es ? 'Dominio por habilidad' : 'Skill mastery'}
            </button>
            <button type="button" aria-current={showNotes} onClick={() => setShowNotes(true)}>
              {es ? 'Seguimientos' : 'Check-ins'} ({checkIns.length})
            </button>
          </div>
          <div className={styles.panels} data-show-notes={showNotes}>
            <Mastery locale={locale} showStudent={setStudent} />
            <article className={styles.attention}>
              <h2>
                {es ? 'Seguimientos de hoy' : 'Today’s check-ins'}
                <span>{checkIns.length}</span>
              </h2>
              <div className={styles.list} data-teacher-attention>
                {checkIns.map(({name}) => (
                  <div key={name}>
                    <button
                      type="button"
                      aria-haspopup="dialog"
                      onClick={() => setStudent(roster.find((s) => s.name === name) ?? null)}
                    >
                      <Avatar name={name} />
                      <span>
                        <strong>
                          {name}{' '}
                          {reviewed.includes(name) && (
                            <CircleCheck aria-label={es ? 'Revisado' : 'Reviewed'} size={16} />
                          )}
                        </strong>
                        {prompts[name].why[lang]}
                        <small>
                          <ArrowRight aria-hidden="true" size={15} />
                          {prompts[name].action[lang]}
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
        </section>
      </div>
      <p className={styles.disclaimer}>
        {es
          ? 'Clase de demostración con estudiantes y resultados ficticios.'
          : 'Demo class with sample students and results.'}
      </p>
      {student && (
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
          <p>{es ? 'Probabilidad estimada de dominio' : 'Estimated mastery probability'}</p>
          <div className={styles.scores}>
            {student.values.map((v, n) => (
              <span key={n} className={grade(v)}>
                {skills[locale][n]}
                <b>{v.toFixed(2)}</b>
              </span>
            ))}
          </div>
          {note ? (
            <>
              <h3>{prompts[note.name].action[lang]}</h3>
              <p>{note.why[lang]}</p>
              <TeachingPrompt name={note.name} locale={locale} />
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
        </Dialog>
      )}
    </>
  );
}

'use client';

import {
  ArrowLeftRight,
  ArrowRight,
  BookOpen,
  Calculator,
  ChartPie,
  ChartNoAxesCombined,
  Check,
  ExternalLink,
  House,
  Languages,
  ListOrdered,
  Layers,
  LibraryBig,
  LockKeyhole,
  Moon,
  Percent,
  Plus,
  PencilLine,
  Ruler,
  Search,
  Shapes,
  Sigma,
  Sparkles,
  Star,
  Sun,
  ThermometerSnowflake,
} from 'lucide-react';
import Image from 'next/image';
import {useRouter, useSearchParams} from 'next/navigation';
import {useEffect, useId, useLayoutEffect, useRef, useState} from 'react';

import {TrialAccount, useTrialDemo} from '@/components/auth/trial-demo';
import {useSpanishSupport} from '@/hooks/use-spanish-support';
import {ReadAloud} from '@/components/read-aloud';
import {StudentPractice, useDailyMath} from '@/components/student-practice';
import {SnowlineHome, type HomeLesson, type HomeQuiz} from '@/components/student-snowline';
import {SnowlineArt} from '@/components/student-snowline-art';
import {TeacherClassScreen, TeacherNovaControls} from '@/components/teacher-class-board';
import {TeacherClassPicker} from '@/components/teacher-class-picker';
import {TeacherPrepScreen} from '@/components/teacher-lesson-prep';
import {Link} from '@/i18n/navigation';
import {lessonDisplay} from '@/lib/lesson-display';
import type {PublicAuthStatus} from '@/lib/auth-session';
import type {AvailableLearningLesson} from '@/lib/learning-lesson-availability.server';
import {SHARED_MODULE_TITLES, type SharedLessonCard} from '@/lib/shared-lesson-card';
import {spanishLessonTitle} from '@/lib/spanish-lesson-titles';
import {trialLimitsCourse} from '@/lib/trial-demo-access';
import {
  EMPTY_NOVA_CLIENT_CAPABILITIES,
  type NovaClientCapabilities,
} from '@/lib/nova-capabilities';
import {type G4L3Locale} from '@/lib/g4-l3-lesson-navigation';
import {
  gradeLessonKey,
  readLastLesson,
  readLessonProgress,
  sharedLessonKey,
  type LastLesson,
  type LessonProgress,
} from '@/lib/last-lesson';
import {
  HELP_MATH_1_CURRICULUM_SCOPE,
  HELP_MATH_1_GRADE_FILTERS,
  type HelpMath1GradeFilter,
} from '@/lib/help-math-1-curriculum-scope';
import {
  LEARNING_HELPER_SAMPLE,
  LEARNING_SECTIONS,
  LESSON_CATALOG_SAMPLE,
  WORDS_CONTEXT_SAMPLE,
  WORDS_G4_L3,
  WORDS_G5_L4,
  WORDS_WITH_SOURCE_GAPS,
  type LearningPlatformTint,
  type LearningWordSample,
} from '@/lib/learning-platform-sample-data';
import {lessonMark, matchesSearch, type LessonMark} from '@/lib/lesson-search';
import {practiceGradeFor, type PracticeGrade} from '@/lib/practice-bank';
import type {PracticeMode} from '@/lib/student-practice';
import type {TeacherLesson} from '@/lib/teacher-lesson';
import type {TeacherTeksTools} from '@/lib/teacher-teks-tools';
import {
  workspaceSearch,
  workspaceView,
  type WorkspaceRole as Role,
  type WorkspaceScreen as Screen,
  type WorkspaceView,
} from '@/lib/workspace-view';
import {readQuizRecord} from '@helpmath/demos/quiz-record';

import styles from './learning-platform-workspace.module.css';

type Theme = 'light' | 'dark';

const PRACTICE_GRADE_KEY = 'helpmath:practice-grade:v1';
const THEME_STORAGE_KEY = 'helpmath:learning-workspace-theme:v1';

interface CurrentLesson extends HomeLesson {
  readonly group: string;
}

/** Title and link always come from the lessons this site has open now. */
function findOpenLesson(
  key: string,
  availableLessons: readonly AvailableLearningLesson[],
  sharedLessons: readonly SharedLessonCard[],
  spanish: boolean,
): CurrentLesson | null {
  const lesson = availableLessons.find(item => gradeLessonKey(item.grade, item.lesson) === key);
  if (lesson) {
    return {
      group: `${spanish ? 'Grado' : 'Grade'} ${lesson.grade}`,
      href: lesson.href,
      number: lessonDisplay(lesson.grade, lesson.lesson).number ?? lesson.lesson,
      title: (spanish && (lesson.titleSpanish ?? spanishLessonTitle(lesson.titleEnglish))) || lesson.titleEnglish,
    };
  }
  const shared = sharedLessons.find(item => sharedLessonKey(item.moduleCode, item.lesson) === key);
  if (!shared) return null;
  const language = spanish ? 'es' : 'en';
  return {
    group: SHARED_MODULE_TITLES[shared.moduleCode]?.[language] ?? (spanish ? 'Grados 6 a 8' : 'Grades 6–8'),
    href: shared.href,
    number: shared.lesson,
    title: shared.title[language],
  };
}

/** The newest Final Quiz in this lesson. A restarted lesson has not visited it yet. */
function readQuiz(lesson: LastLesson, progress: LessonProgress): HomeQuiz | null {
  const quizPages = lesson.sections.find(section => section.code === 'FQ')?.pages ?? [];
  if (!quizPages.some(page => progress.visited.has(page))) return null;
  const latest = lesson.quizIds.map(readQuizRecord).filter(record => record !== null)
    .sort((left, right) => right.at - left.at)[0];
  if (!latest) return null;
  const {attempt, finished} = latest;
  return {
    finished,
    open: attempt && attempt.answered > 0 && attempt.answered < attempt.total ? attempt : undefined,
  };
}

function readThemePreference(): Theme | null {
  try {
    const value = window.localStorage.getItem(THEME_STORAGE_KEY);
    return value === 'dark' || value === 'light' ? value : null;
  } catch {
    return null;
  }
}

function storeThemePreference(theme: Theme) {
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // The selected theme still applies for this page when storage is unavailable.
  }
}

function pick(pair: readonly [string, string], spanish: boolean) {
  return pair[spanish ? 1 : 0];
}

function Emoji({children}: {children: string}) {
  return <span aria-hidden="true" className={styles.emoji}>{children}</span>;
}

function tintClass(tint: LearningPlatformTint | 'mint' | 'sun' | 'peach') {
  const names: Record<string, string> = {
    blue: styles.tintBlue,
    gold: styles.tintGold,
    grape: styles.tintGrape,
    mint: styles.tintMint,
    nova: styles.tintNova,
    peach: styles.tintPeach,
    sky: styles.tintSky,
    sun: styles.tintSun,
  };
  return names[tint] ?? styles.tintBlue;
}

function toggleSet<T>(source: ReadonlySet<T>, value: T): Set<T> {
  const next = new Set(source);
  if (next.has(value)) next.delete(value);
  else next.add(value);
  return next;
}

// Short practice examples accompany the existing bilingual terms. The original
// glossary and missing translations are left untouched.
const wordExamples = [
  ['↔', 'The marks on a number line are equally spaced.', 'Las marcas de la recta numérica están a la misma distancia.'],
  ['−2', 'Start at 0. Move two steps left to reach −2.', 'Desde 0, da dos pasos a la izquierda hasta −2.'],
  ['+3', 'Three degrees above zero is +3 °C.', 'Tres grados sobre cero son +3 °C.'],
  ['−3', 'The submarine is 3 m below the surface.', 'El submarino está 3 m por debajo de la superficie.'],
  ['0', 'Zero is neither positive nor negative.', 'El cero no es positivo ni negativo.'],
  ['+4', 'Four steps right from zero give you +4.', 'Cuatro pasos a la derecha del cero te llevan a +4.'],
  ['−6', 'Six steps left from zero give you −6.', 'Seis pasos a la izquierda del cero te llevan a −6.'],
  ['−2, 0, 2', 'Add two each time. What comes next?', 'Suma dos cada vez. ¿Qué número sigue?'],
] as const;

function WordCard({
  englishOnly,
  flipped,
  onFlip,
  spanish,
  word,
}: {
  englishOnly: boolean;
  flipped: boolean;
  onFlip: () => void;
  spanish: boolean;
  word: LearningWordSample;
}) {
  const labelId = useId();
  const example = wordExamples[WORDS_G4_L3.findIndex(entry => entry === word)];
  const spanishWord = !englishOnly && word.es?.trim() ? word.es : null;
  const primary = spanish && spanishWord ? spanishWord : word.en;
  const secondary = spanishWord ? (spanish ? word.en : spanishWord) : null;
  return <div className={styles.wordCell}>
    <button
      aria-labelledby={labelId}
      aria-describedby={flipped && example ? labelId + '-example' : undefined}
      aria-pressed={flipped}
      className={`${styles.wordCard} ${flipped ? styles.wordCardFlipped : ''}`}
      onClick={onFlip}
      type="button"
    >
      <span className={styles.srOnly} id={labelId}>
        <span lang={spanish && spanishWord ? 'es' : 'en'}>{primary}</span>.
        {' '}{englishOnly ? null : secondary
          ? <>{spanish ? 'inglés' : 'Spanish'}: <span lang={spanish ? 'en' : 'es'}>{secondary}</span></>
          : (spanish ? 'Solo en inglés por ahora' : 'English only for now')}
      </span>
      <span className={styles.wordCardInner}>
        <span aria-hidden="true" className={styles.wordTop}>
          <span className={styles.wordSymbol}>{example?.[0] ?? word.emoji}</span>
          <ArrowLeftRight size={19} />
        </span>
        <strong aria-hidden="true" lang={flipped && secondary ? (spanish ? 'en' : 'es') : spanish && spanishWord ? 'es' : 'en'}>
          {flipped && secondary ? secondary : primary}
        </strong>
        {flipped && example && <span className={styles.example} id={labelId + '-example'}>{example[spanish ? 2 : 1]}</span>}
        <small aria-hidden="true">{englishOnly
          ? (example ? (flipped ? 'Hide example' : 'See example') : null)
          : secondary
          ? (flipped ? (spanish ? 'Ver en español' : 'See English') : (spanish ? 'Ver en inglés' : 'See Spanish'))
          : (spanish ? 'Solo en inglés por ahora' : 'English only for now')}</small>
      </span>
    </button>
    <div className={styles.wordListen}>
      <ReadAloud label="English" language="en" name={`English: ${word.en}`} text={word.en} />
      {spanishWord && <ReadAloud label="Español" language="es" name={`Español: ${spanishWord}`} text={spanishWord} />}
    </div>
  </div>;
}

function WordsScreen({
  designerToolsVisible,
  englishOnly,
  flippedWords,
  lastLesson,
  lesson,
  locale,
  onFlipWord,
}: {
  designerToolsVisible: boolean;
  englishOnly: boolean;
  flippedWords: ReadonlySet<string>;
  lastLesson: LastLesson | null;
  lesson: CurrentLesson | null;
  locale: G4L3Locale;
  onFlipWord: (key: string) => void;
}) {
  const spanish = locale === 'es';
  // Grade 4 Lesson 3 has its own cards with examples. Other lessons use the
  // titles of their Important Words pages.
  const hasExamples = !lesson || lastLesson?.key === gradeLessonKey(4, 3);
  const words: readonly LearningWordSample[] = hasExamples ? WORDS_G4_L3
    : (lastLesson?.words ?? []).map(word => ({...word, emoji: 'Aa'}));
  const currentLessonGroup = {
    emoji: '📖',
    label: lesson ? `${lesson.group} · ${spanish ? 'Lección' : 'Lesson'} ${lesson.number} — ${lesson.title}`
      : spanish ? 'Grado 4 · Lección 3 — Números negativos' : 'Grade 4 · Lesson 3 — Negative Numbers',
    note: words.length === 1
      ? (spanish ? 'Una palabra de tu lección actual' : 'One word from your current lesson')
      : spanish ? `${words.length} palabras de tu lección actual` : `${words.length} words from your current lesson`,
    words,
  };
  const groups = designerToolsVisible
    ? [
        currentLessonGroup,
        {emoji: '📈', label: 'Grade 5 · Lesson 4 — Number Lines', note: spanish ? 'Conjunto de referencia · curso no disponible públicamente' : 'Reference set · course is not publicly runnable', words: WORDS_G5_L4},
        {emoji: '👆', label: spanish ? 'Tocadas dentro de la lección' : 'Tapped inside the lesson', note: spanish ? 'De esta lección' : 'From this lesson', words: WORDS_CONTEXT_SAMPLE},
        {emoji: '⚠️', label: spanish ? 'Sin español en la fuente' : 'No Spanish in the source', note: spanish ? 'No se inventa traducción' : 'No translation is invented', words: WORDS_WITH_SOURCE_GAPS},
      ]
    : [currentLessonGroup];

  return <section aria-labelledby="words-title" className={styles.screen} data-workspace-screen="words">
    <div className={styles.screenHeading}>
      <p className={styles.eyebrow}>{designerToolsVisible
        ? (spanish ? 'Mis palabras · datos de aprendizaje y fuente' : 'My words · learning and source data')
        : currentLessonGroup.label}</p>
      <h1 id="words-title">{spanish ? 'Mis palabras' : 'My words'}</h1>
      <p>{designerToolsVisible
        ? (spanish ? 'El español solo aparece cuando la fuente lo contiene.' : 'Spanish appears only when the source contains it.')
        : words.length === 0
          ? (spanish ? 'Esta lección todavía no tiene tarjetas. Aprende sus palabras dentro de la lección.' : 'This lesson has no word cards yet. Learn its words inside the lesson.')
          : <><span>{currentLessonGroup.note}</span>{(hasExamples || (!englishOnly && words.some(word => word.es))) && ' · '}{!hasExamples && (englishOnly || !words.some(word => word.es)) ? null : hasExamples
            ? (spanish ? 'Toca una tarjeta para ver el término en inglés y un ejemplo.' : englishOnly ? 'Flip a card for an example.' : 'Flip a card for the Spanish term and an example.')
            : (spanish ? 'Toca una tarjeta para ver el término en inglés.' : 'Flip a card to see the Spanish term.')}</>}</p>
      {lesson && words.length === 0 && <Link className={styles.secondaryButton} href={lesson.href}>
        {spanish ? 'Ir a mi lección' : 'Go to my lesson'}
      </Link>}
    </div>
    <div className={styles.wordGroups}>
      {groups.map((group) => <section className={styles.wordGroup} key={group.label}>
        {designerToolsVisible && <div className={styles.wordGroupHeading}><Emoji>{group.emoji}</Emoji><div><h2>{group.label}</h2><p>{group.note}</p></div></div>}
        <div className={styles.wordGrid}>{group.words.map((word) => {
          const key = `${group.label}:${word.en}`;
          return <WordCard englishOnly={englishOnly} flipped={flippedWords.has(key)} key={key} onFlip={() => onFlipWord(key)} spanish={spanish} word={word} />;
        })}</div>
      </section>)}
    </div>
  </section>;
}

function lessonSymbol(title: string) {
  if (/place value/i.test(title)) return ListOrdered;
  if (/fractions/i.test(title)) return ChartPie;
  if (/percent|money/i.test(title)) return Percent;
  if (/negative|temperature/i.test(title)) return ThermometerSnowflake;
  if (/measure|perimeter|area/i.test(title)) return Ruler;
  if (/geometry|shape|angle|triangle/i.test(title)) return Shapes;
  if (/coordinate|graph|data|line/i.test(title)) return ChartNoAxesCombined;
  if (/algebra|equation|expression|exponent/i.test(title)) return Sigma;
  if (/addition|add /i.test(title)) return Plus;
  return Calculator;
}

function LessonsScreen({
  availableLessons,
  currentLesson,
  locale,
  page,
  pageCount,
  sharedLessons,
}: {
  availableLessons: readonly AvailableLearningLesson[];
  /** The lesson that Continue opens. Teachers have none. */
  currentLesson: CurrentLesson | null;
  locale: G4L3Locale;
  page: number;
  pageCount: number;
  sharedLessons: readonly SharedLessonCard[];
}) {
  const spanish = locale === 'es';
  const [filter, setFilter] = useState<HelpMath1GradeFilter | 'shared'>('all');
  const [search, setSearch] = useState('');
  const [marks, setMarks] = useState<ReadonlyMap<string, LessonMark>>(() => new Map());
  const availableByKey = new Map(availableLessons.map((lesson) => [
    `${lesson.grade}-${lesson.lesson}`,
    lesson,
  ]));
  useEffect(() => {
    const read = () => {
      try {
        setMarks(new Map([...availableLessons, ...sharedLessons].map(({activePageCount, href, storageKey}) =>
          [href, lessonMark(window.localStorage.getItem(storageKey), activePageCount)])));
      } catch {
        // Lessons stay open without marks when the browser blocks storage.
      }
    };
    read();
    window.addEventListener('focus', read);
    return () => window.removeEventListener('focus', read);
  }, [availableLessons, sharedLessons]);
  const lessons = LESSON_CATALOG_SAMPLE.filter(({grade, lesson, title}) => {
    const display = lessonDisplay(grade, lesson);
    const english = display.en ?? title;
    return (filter === 'all' || String(grade) === filter) && matchesSearch(search, [
      `grade grado ${grade} g${grade} lesson leccion ${display.number} l${display.number}`, english,
      display.es ?? availableByKey.get(`${grade}-${lesson}`)?.titleSpanish ?? spanishLessonTitle(english),
    ]);
  });
  const shared = sharedLessons.filter(({lesson, moduleCode, title}) =>
    (filter === 'all' || filter === 'shared') && matchesSearch(search, [
      `grades grados 6 7 8 g6 g7 g8 lesson leccion ${lesson} l${lesson}`, title.en, title.es,
      SHARED_MODULE_TITLES[moduleCode]?.en, SHARED_MODULE_TITLES[moduleCode]?.es,
    ]));
  const noMatch = search.trim() !== '' && lessons.length + shared.length === 0;
  // Grades 6–8 share one list, so those three grades get one button.
  const grades = HELP_MATH_1_GRADE_FILTERS.filter(grade => sharedLessons.length === 0 || Number(grade) <= 5);
  const status = (href: string) => {
    const mark = marks.get(href) ?? 'new';
    return <span className={`${styles.lessonStatus} ${styles.lessonStatusOpen}`} data-lesson-card-status data-lesson-mark={mark}>
      {mark === 'done' ? <><Check aria-hidden="true" size={15} />{spanish ? 'Terminada' : 'Done'}</>
        : mark === 'started' ? <><BookOpen aria-hidden="true" size={15} />{spanish ? 'En curso' : 'In progress'}</>
          : <>{spanish ? 'Abrir' : 'Open'}<ArrowRight aria-hidden="true" size={15} /></>}
    </span>;
  };
  let availabilityMessage = spanish
    ? 'El currículo principal de HELP Math 1.0 abarca los grados 3–8. Las lecciones se abrirán aquí cuando sus versiones modernas estén disponibles.'
    : 'HELP Math 1.0’s main curriculum spans Grades 3–8. Lessons will open here as their modern versions become available.';
  if (sharedLessons.length > 0) {
    const total = availableLessons.length + sharedLessons.length;
    availabilityMessage = spanish
      ? `Ya hay ${total} lecciones modernas disponibles: ${availableLessons.length} de los grados 3 a 5 y ${sharedLessons.length} compartidas por los grados 6 a 8. Las lecciones compartidas todavía no tienen un grado asignado.`
      : `${total} modern lessons are available now: ${availableLessons.length} for Grades 3–5 and ${sharedLessons.length} shared by Grades 6–8. The shared lessons are not assigned to a single grade yet.`;
  } else if (availableLessons.length > 1) {
    availabilityMessage = spanish
      ? `El currículo principal de HELP Math 1.0 abarca los grados 3–8. Ya hay ${availableLessons.length} lecciones modernas disponibles; las demás se abrirán cuando estén listas.`
      : `HELP Math 1.0’s main curriculum spans Grades 3–8. ${availableLessons.length} modern lessons are available now; the others will open when they are ready.`;
  } else if (availableLessons.length === 1) {
    availabilityMessage = spanish
      ? 'El currículo principal de HELP Math 1.0 abarca los grados 3–8. Abre una lección disponible; las demás aparecerán cuando sus versiones modernas estén listas.'
      : 'HELP Math 1.0’s main curriculum spans Grades 3–8. Open an available lesson; the others will appear as their modern versions are ready.';
  }

  return <section aria-labelledby="lessons-title" className={styles.screen} data-workspace-screen="lessons">
    <div className={styles.screenHeading}>
      <p className={styles.eyebrow}>{spanish ? 'Currículo de HELP Math' : 'HELP Math curriculum'}</p>
      <h1 id="lessons-title">
        {HELP_MATH_1_CURRICULUM_SCOPE.structuredMathLessonCount}{' '}
        {spanish ? 'lecciones de matemáticas · grados 3 a 8' : 'math lessons · grades 3 to 8'}
      </h1>
      <p>{availabilityMessage}</p>
    </div>
    {currentLesson && <Link className={`${styles.lessonTile} ${styles.currentLesson}`} data-current-lesson href={currentLesson.href}>
      <span className={`${styles.lessonIcon} ${styles.lessonIconOpen}`}><BookOpen aria-hidden="true" size={22} /></span>
      <span className={styles.lessonTileCopy}>
        <small>{spanish ? 'Mi lección' : 'My lesson'} · {currentLesson.group} · {spanish ? 'Lección' : 'Lesson'} {currentLesson.number}</small>
        <strong>{currentLesson.title}</strong>
        {pageCount > 0 && <span>{spanish ? `Página ${page} de ${pageCount}` : `Page ${page} of ${pageCount}`}</span>}
      </span>
      <span className={`${styles.lessonStatus} ${styles.lessonStatusOpen}`}>
        {page > 1 ? (spanish ? 'Continuar' : 'Continue') : (spanish ? 'Comenzar' : 'Start')}<ArrowRight aria-hidden="true" size={15} />
      </span>
    </Link>}
    <label className={styles.lessonSearch}><Search aria-hidden="true" size={19} />
      <span className={styles.srOnly}>{spanish ? 'Buscar una lección' : 'Find a lesson'}</span>
      <input onChange={event => setSearch(event.target.value)} type="search" value={search}
        placeholder={spanish ? 'Buscar una lección' : 'Find a lesson'} />
    </label>
    <div aria-label={spanish ? 'Filtrar por grado' : 'Filter by grade'} className={styles.filterGroup} role="group">
      {(['all', ...grades] as const).map((value) => <button aria-pressed={filter === value} key={value} onClick={() => setFilter(value)} type="button">{value === 'all' ? (spanish ? 'Todos' : 'All') : `${spanish ? 'Grado' : 'Grade'} ${value}`}</button>)}
      {sharedLessons.length > 0
        ? <button aria-pressed={filter === 'shared'} onClick={() => setFilter('shared')} type="button">{spanish ? 'Grados 6 a 8' : 'Grades 6–8'}</button>
        : null}
    </div>
    {noMatch ? <div className={styles.lessonEmptyState} role="status"><Emoji>🔎</Emoji><div>
        <strong>{spanish ? 'No encontramos esa lección.' : 'We did not find that lesson.'}</strong>
        <p>{spanish ? 'Prueba con otra palabra o elige “Todos”.' : 'Try another word, or choose “All”.'}</p>
      </div></div>
      : lessons.length
      ? <div className={styles.lessonGrid}>
        {lessons.map((lesson) => {
        const key = `${lesson.grade}-${lesson.lesson}`;
        const availableLesson = availableByKey.get(key);
        const lessonHref = availableLesson?.href ?? null;
        const display = lessonDisplay(lesson.grade, lesson.lesson);
        const englishTitle = display.en ?? lesson.title;
        const learnerRunnable = availableLesson !== undefined;
        const LessonIcon = lessonSymbol(englishTitle);
        const translatedTitle = spanish
          ? display.es ?? availableLesson?.titleSpanish ?? spanishLessonTitle(englishTitle)
          : undefined;
        const lessonTitle = translatedTitle ?? englishTitle;
        const content = <>
          <span className={`${styles.lessonIcon} ${learnerRunnable ? styles.lessonIconOpen : ''}`}><LessonIcon aria-hidden="true" size={22} /></span>
          <span className={styles.lessonTileCopy} data-lesson-card-copy>
            <small>G{lesson.grade} · L{display.number}</small>
            <strong lang={translatedTitle ? 'es' : 'en'}>{lessonTitle}</strong>
            {spanish && availableLesson && !translatedTitle
              ? <em className={styles.sourceGapLabel} title="La fuente no tiene un título en español"><Languages aria-hidden="true" size={15} />Título en inglés</em>
              : null}
            <span>{availableLesson?.activePageCount ?? lesson.pages} {spanish ? 'páginas · 8 pasos' : 'pages · 8 steps'}</span>
          </span>
          {lessonHref ? status(lessonHref) : <span className={styles.lessonStatus} data-lesson-card-status>
            <LockKeyhole aria-hidden="true" size={15} />{spanish ? 'Muy pronto' : 'Coming soon'}
          </span>}
        </>;
        return lessonHref
          ? <Link className={styles.lessonTile} href={lessonHref} key={key}>{content}</Link>
          : <article aria-label={`${lessonTitle}: ${spanish ? 'no disponible' : 'not available'}`} className={`${styles.lessonTile} ${styles.lessonTileLocked}`} key={key}>{content}</article>;
        })}
      </div>
      : filter === 'shared' || search ? null : <div className={styles.lessonEmptyState} role="status">
          <Emoji>🧭</Emoji>
          <div>
            <strong>{spanish ? `Grado ${filter} forma parte de HELP Math.` : `Grade ${filter} is part of HELP Math.`}</strong>
            <p>{spanish
              ? 'Sus lecciones aparecerán aquí a medida que se preparen las versiones de HELP Math 2.0.'
              : 'Its lessons will appear here as the HELP Math 2.0 versions are prepared.'}</p>
          </div>
        </div>}
    {shared.length > 0
      ? <div className={styles.lessonGrid} data-shared-lessons={shared.length}>
          {shared.map((lesson) => {
            const LessonIcon = lessonSymbol(lesson.title.en);
            return <Link className={styles.lessonTile} href={lesson.href} key={lesson.href}>
            <span className={`${styles.lessonIcon} ${styles.lessonIconOpen}`}><LessonIcon aria-hidden="true" size={22} /></span>
            <span className={styles.lessonTileCopy} data-lesson-card-copy>
              <small>{spanish ? 'G6 a G8' : 'G6–8'} · {SHARED_MODULE_TITLES[lesson.moduleCode]?.[locale] ?? lesson.moduleCode} · L{lesson.lesson}</small>
              <strong>{lesson.title[locale]}</strong>
              <span>{lesson.activePageCount} {spanish ? 'páginas' : 'pages'}</span>
            </span>
            {status(lesson.href)}
          </Link>;
          })}
        </div>
      : null}
  </section>;
}

function DesignNotesScreen({
  locale,
  migrationStatusAvailable,
}: {
  locale: G4L3Locale;
  migrationStatusAvailable: boolean;
}) {
  const spanish = locale === 'es';
  return <section aria-labelledby="notes-title" className={`${styles.screen} ${styles.notesScreen}`} data-workspace-screen="notes">
    <div className={styles.screenHeading}><p className={styles.eyebrow}>Project · Design notes · current-JS evidence</p><h1 id="notes-title">Soft, friendly, and still honest</h1><p>{spanish ? 'Esta pantalla conserva las decisiones de diseño, los datos de muestra y los límites de evidencia que pidió el propietario.' : 'This screen preserves the design decisions, sample data, and evidence boundaries requested by the owner.'}</p></div>
    <div className={styles.evidenceActions}>
      <Link href="/courses/4/3?mode=focus&view=designer">
        {spanish ? 'Abrir evidencia de la lección' : 'Open lesson evidence'}
        <ExternalLink aria-hidden="true" size={17} />
      </Link>
      {migrationStatusAvailable
        ? <Link href="/migration-status?view=designer">{spanish ? 'Abrir estado de migración' : 'Open migration status'}<ExternalLink aria-hidden="true" size={17} /></Link>
        : <span aria-disabled="true">{spanish ? 'Estado de migración · no disponible en este entorno' : 'Migration status · unavailable in this environment'}<LockKeyhole aria-hidden="true" size={17} /></span>}
      <span>CURRENT-JS SHOWCASE · NOT A RELEASE VERDICT</span>
    </div>
    <article className={styles.notesPanel}><h2>Pictures and words work together</h2><p>Each of the eight sections keeps one picture, one word pair, and one pastel tint everywhere. The speech bubble marks <i>Important Words</i>.</p><div aria-label="Section design reference table" className={styles.tableScroll} role="region" tabIndex={0}><table className={styles.notesTable}><thead><tr><th>Step</th><th>Picture</th><th>Code</th><th>English</th><th>Spanish</th><th>G4 L3 pages</th></tr></thead><tbody>{LEARNING_SECTIONS.map((section, index) => <tr key={section.code}><td>{index + 1}</td><td><Emoji>{section.emoji}</Emoji></td><td><code>{section.code}</code></td><td>{section.en}</td><td>{section.es}</td><td>{section.pages}</td></tr>)}</tbody></table></div><p className={styles.notesCallout}><strong>Accessibility rule:</strong> no control is labelled by emoji alone; picture, text, and state always travel together.</p></article>
    <article className={styles.notesPanel}><h2>The teacher view deliberately becomes calmer</h2><p>Student surfaces use picture-plus-word support. Teacher sample surfaces use exact numbers, quiet cards, explicit tables, and local preview controls. Switching the preview role is not authentication or authorization.</p></article>
    <article className={styles.notesPanel}><h2>Learner support controls stay visible as samples</h2><p>These prototype preferences are preserved from the design. They are not saved learner settings and do not claim verified audio or district consent.</p><div className={styles.boundaryGrid}>{LEARNING_HELPER_SAMPLE.map((helper) => <div key={helper.title[0]}><strong><Emoji>{helper.emoji}</Emoji> {pick(helper.title, spanish)} · {helper.enabled ? 'ON' : 'OFF'}</strong><p>{pick(helper.detail, spanish)}</p></div>)}</div></article>
    <article className={styles.notesPanel}><h2>Evidence and sample boundaries that remain visible</h2><div className={styles.boundaryGrid}>
      <div><strong>Sample learner state</strong><p>Maria is the demo profile. Snowline counts pages reviewed in this browser, stickers earned by reviewing a step, and days with a solved math challenge. These are not mastery scores.</p></div>
      <div><strong>Sample teacher state</strong><p>The roster, EL markers, mastery values, attention notes, IEP export, lesson assignment, and controls are invented and produce no real record.</p></div>
      <div><strong>Current-JS learner access</strong><p>Eight page-complete lessons—G3 L2; G4 L3, L5, L10, and L11; and G5 L3 through L5—can open only after their exact registration, descriptor/navigation, and release or showcase gates pass. Current JavaScript access does not prove Flash fidelity, audio acceptance, original runtime, owner acceptance, strict completion, or wider-curriculum publication.</p></div>
      <div><strong>Future and internal evidence</strong><p>All 29 source-catalog lessons remain visible. Only the eight exact runnable lessons become links; every other lesson stays visibly unavailable until its own page sequence and product gates pass.</p></div>
    </div></article>
    <article className={styles.notesPanel}><h2>Palette and type</h2><div className={styles.palette}>{LEARNING_SECTIONS.map((section) => <span className={tintClass(section.tint)} key={section.code}><i /><b>{section.en}</b></span>)}</div><p>Snowline pairs a readable sans serif with ice blue, white surfaces and high-contrast controls. Ocean practice uses a serif story title and teal accents.</p></article>
    <p className={styles.finalBoundary}>Design prototype and local learning-platform implementation. Teacher examples are illustrative. Local practice does not change lesson or assessment records. No fidelity, audio, original-runtime, owner, strict-completion, deployment, release, or publication acceptance is claimed or implied.</p>
  </section>;
}

const NO_SHARED_LESSONS: readonly SharedLessonCard[] = [];

export function LearningPlatformWorkspace({
  authStatus,
  availableLessons,
  designerToolsVisible,
  locale,
  migrationStatusAvailable,
  novaCapabilities = EMPTY_NOVA_CLIENT_CAPABILITIES,
  novaCourseHref = null,
  sharedLessons = NO_SHARED_LESSONS,
  starterLesson,
  teacherAllowed = true,
  teacherLessons = [],
  teacherTexas,
  texasStudy = false,
}: {
  authStatus: PublicAuthStatus;
  availableLessons: readonly AvailableLearningLesson[];
  designerToolsVisible: boolean;
  locale: G4L3Locale;
  migrationStatusAvailable: boolean;
  novaCapabilities?: NovaClientCapabilities;
  novaCourseHref?: string | null;
  sharedLessons?: readonly SharedLessonCard[];
  /** What home shows before a student opens a lesson in this browser. */
  starterLesson: LastLesson | null;
  /** False when real sign-in is on and the account is not a teacher's. */
  teacherAllowed?: boolean;
  teacherLessons?: readonly TeacherLesson[];
  /** Present only while the local Texas pilot is on. */
  teacherTexas?: TeacherTeksTools;
  texasStudy?: boolean;
}) {
  const spanish = locale === 'es';
  const daily = useDailyMath();
  const trial = useTrialDemo();
  const router = useRouter();
  const query = useSearchParams();
  const viewOptions = {designer: designerToolsVisible, teacherAllowed, trialRole: trial?.role};
  const view = workspaceView(query, viewOptions);
  const {activity, role, screen} = view;
  const teacherRefused = !teacherAllowed && query.get('role') === 'teacher';
  const spanishOn = useSpanishSupport();
  const englishOnly = role === 'student' && !spanishOn;
  const [theme, setTheme] = useState<Theme>('light');
  const [lastLesson, setLastLesson] = useState(starterLesson);
  const [progress, setProgress] = useState<LessonProgress | null>(null);
  const [quiz, setQuiz] = useState<HomeQuiz | null>(null);
  const [flippedWords, setFlippedWords] = useState<Set<string>>(() => new Set());
  const [chosenGrade, setChosenGrade] = useState<PracticeGrade | null>(null);
  const workspaceRef = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const documentTheme =
      document.documentElement.dataset.learningPlatformTheme;
    const saved = readThemePreference();
    const next = saved ?? (
      documentTheme === 'dark' || documentTheme === 'light'
        ? documentTheme
        : window.matchMedia('(prefers-color-scheme: dark)').matches
          ? 'dark'
          : 'light'
    );
    document.documentElement.dataset.learningPlatformTheme = next;
    let cancelled = false;
    queueMicrotask(() => {
      if (!cancelled) setTheme(next);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const refresh = () => {
      try {
        const grade = Number(window.sessionStorage.getItem(PRACTICE_GRADE_KEY));
        if (grade >= 3 && grade <= 6 && Number.isInteger(grade)) setChosenGrade(grade as PracticeGrade);
      } catch {
        // Practice follows the open lesson.
      }
      const saved = readLastLesson();
      const next = saved && findOpenLesson(saved.key, availableLessons, sharedLessons, false)
        ? saved : starterLesson;
      if (!next) return;
      const nextProgress = readLessonProgress(next);
      setLastLesson(next);
      setProgress(nextProgress);
      setQuiz(readQuiz(next, nextProgress));
    };
    refresh();
    window.addEventListener('focus', refresh);
    window.addEventListener('storage', refresh);
    return () => {
      window.removeEventListener('focus', refresh);
      window.removeEventListener('storage', refresh);
    };
  }, [availableLessons, sharedLessons, starterLesson]);
  const currentLesson = lastLesson && findOpenLesson(lastLesson.key, availableLessons, sharedLessons, spanish);
  const lessonPages = lastLesson?.sections.flatMap(section => section.pages) ?? [];
  const lessonPage = Math.max(0, lessonPages.indexOf(progress?.current ?? '')) + 1;
  // Practice follows the open lesson until the student picks a grade.
  const practiceGrade = chosenGrade ?? practiceGradeFor(lastLesson?.key);
  const chooseGrade = (grade: PracticeGrade) => {
    setChosenGrade(grade);
    try {
      window.sessionStorage.setItem(PRACTICE_GRADE_KEY, String(grade));
    } catch {
      // The choice still lasts while this page is open.
    }
  };

  const focusWorkspace = () => {
    const focusOwner = document.activeElement;
    window.requestAnimationFrame(() => {
      // A later keyboard choice owns focus. The initiating control may have
      // unmounted during navigation, leaving the document body focused.
      if (document.activeElement === focusOwner || document.activeElement === document.body) {
        workspaceRef.current?.focus({preventScroll: true});
        window.scrollTo({top: 0, behavior: 'instant'});
      }
    });
  };
  // Each screen has its own address, so Back, Forward and Refresh keep the place.
  const show = (next: Partial<WorkspaceView>) => {
    const search = workspaceSearch({...view, ...next}, viewOptions);
    if (search !== window.location.search) {
      window.history.pushState(null, '', `${window.location.pathname}${search}`);
    }
  };
  const changeRole = (next: Role) => {
    show({role: next, screen: next === 'student' ? 'today' : 'studio'});
    focusWorkspace();
  };
  const changeTheme = () => {
    const next: Theme = theme === 'light' ? 'dark' : 'light';
    document.documentElement.dataset.learningPlatformTheme = next;
    setTheme(next);
    storeThemePreference(next);
  };
  const openScreen = (next: Screen) => {
    show({screen: next});
    focusWorkspace();
  };
  const openPractice = (mode: PracticeMode) => {
    show({activity: mode, screen: 'practice'});
    focusWorkspace();
  };
  const flipWord = (key: string) => setFlippedWords((current) => toggleSet(current, key));
  const localeHref = `/${workspaceSearch(view, viewOptions)}`;

  // Teachers keep both languages. A student screen moves to English.
  useEffect(() => {
    if (englishOnly && spanish) router.replace(localeHref);
  }, [englishOnly, localeHref, router, spanish]);

  const studentNav = [
    {screen: 'practice' as const, Icon: PencilLine, en: 'Practice', es: 'Practicar'},
    {screen: 'words' as const, Icon: Layers, en: 'My words', es: 'Mis palabras'},
    {
      screen: 'lessons' as const,
      Icon: LibraryBig,
      en: 'Lessons',
      es: 'Lecciones',
      tail: String(HELP_MATH_1_CURRICULUM_SCOPE.structuredMathLessonCount),
    },
  ];
  const teacherNav = [
    {screen: 'studio' as const, en: 'Today', es: 'Hoy'},
    {screen: 'class' as const, en: 'Skill mastery', es: 'Dominio por habilidad'},
    {screen: 'prep' as const, en: 'Lesson prep', es: 'Preparación'},
    {screen: 'lessons' as const, en: 'All lessons', es: 'Todas las lecciones'},
  ];
  const brand = (
    <Link aria-label={spanish ? 'Inicio de HELP Math' : 'HELP Math home'} className={styles.workspaceBrand} href="/">
      <span className={styles.brandBadge}><Image alt="" aria-hidden="true" height={44} priority src="/brand/help-math-2-logo.png" width={44} /></span>
      <span className={styles.brandName}><span data-brand-word="help">HELP</span> <strong data-brand-word="math">Math</strong><small>2.0</small></span>
    </Link>
  );
  const languageSwitch = englishOnly ? null : (
    <div aria-label={spanish ? 'Idioma del espacio de trabajo' : 'Workspace language'} className={styles.languageSwitch} role="group"><Link aria-current={!spanish ? 'true' : undefined} href={localeHref} locale="en">EN</Link><Link aria-current={spanish ? 'true' : undefined} href={localeHref} locale="es">ES</Link></div>
  );
  const themeControl = (
    <button aria-label={theme === 'light' ? (spanish ? 'Cambiar a tema oscuro' : 'Switch to dark theme') : (spanish ? 'Cambiar a tema claro' : 'Switch to light theme')} className={styles.themeButton} onClick={changeTheme} type="button">{theme === 'light' ? <Moon aria-hidden="true" /> : <Sun aria-hidden="true" />}</button>
  );
  const designerNavigation = designerToolsVisible ? <>
    <span className={styles.railGroup}>Project</span>
    <button aria-current={screen === 'notes' ? 'page' : undefined} className={styles.navItem} onClick={() => openScreen('notes')} type="button"><span className={styles.navIcon}><Emoji>📐</Emoji></span><span>Design notes</span></button>
    {migrationStatusAvailable
      ? <Link className={styles.navItem} href="/migration-status?view=designer"><span className={styles.navIcon}><Emoji>🧭</Emoji></span><span>{spanish ? 'Estado de migración' : 'Migration status'}</span></Link>
      : <span aria-disabled="true" className={`${styles.navItem} ${styles.navItemDisabled}`}><span className={styles.navIcon}><Emoji>🧭</Emoji></span><span>{spanish ? 'Estado de migración · no disponible' : 'Migration status · unavailable'}</span></span>}
  </> : null;
  const accountControls = <>
    {!trial?.role && teacherAllowed && <div aria-label={spanish ? 'Rol del espacio de aprendizaje' : 'Learning workspace role'} className={styles.roleSwitch} role="group">
      <button aria-pressed={role === 'student'} onClick={() => changeRole('student')} type="button">
        {role === 'student' && <SnowlineArt name="portrait" className={styles.studentAvatar} />}
        {spanish ? 'Estudiante' : 'Student'}
      </button>
      <button aria-pressed={role === 'teacher'} onClick={() => changeRole('teacher')} type="button">{spanish ? 'Docente' : 'Teacher'}</button>
    </div>}
    {designerToolsVisible && screen === 'notes' ? <span className={styles.topbarStatus}>EVIDENCE</span> : null}
    {trial && <TrialAccount role={role} onChange={changeRole} />}
    {authStatus === 'signed-out' ? <nav
      aria-label={spanish ? 'Cuenta local' : 'Local account'}
      className={styles.authActions}
    >
      <Link href="/sign-in">{spanish ? 'Iniciar sesión' : 'Sign in'}</Link>
      <Link className={styles.authPrimary} href="/sign-up">
        {spanish ? 'Crear cuenta' : 'Create account'}
      </Link>
    </nav> : null}
    {authStatus === 'signed-in' ? <nav
      aria-label={spanish ? 'Cuenta local' : 'Local account'}
      className={styles.authActions}
    >
      <Link className={styles.authPrimary} href="/account">
        {spanish ? 'Mi cuenta' : 'My account'}
      </Link>
    </nav> : null}
  </>;

  return <div
    className={`${styles.platform} ${theme === 'dark' ? styles.themeDark : styles.themeLight}`}
    data-learning-platform-home
    data-designer-tools={designerToolsVisible ? 'visible' : 'hidden'}
    data-role-preview={role}
    data-theme={theme}
    onClickCapture={trial ? event => {
      if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target instanceof Element ? event.target.closest('a') : null;
      if (link?.origin === location.origin && trialLimitsCourse(link.pathname)
        && !trial.guard(() => window.location.assign(link.href))) event.preventDefault();
    } : undefined}
  >
    <div className={styles.appShell}>
      {role === 'teacher' ? <header className={styles.teacherHeader}>
        <div className={styles.teacherBar}>
          <nav aria-label={spanish ? 'Espacio de aprendizaje' : 'Learning workspace'} className={styles.teacherNav}>
            {brand}
            <div className={styles.teacherLinks}>
              {teacherNav.map(({screen: target, en, es}) =>
                <button aria-current={screen === target ? 'page' : undefined} key={target} onClick={() => openScreen(target)} type="button">
                  {spanish ? es : en}
                </button>)}
              {texasStudy && <Link prefetch={false} data-texas-study-entry href="/texas">Texas TEKS</Link>}
              <TeacherNovaControls locale={locale} />
              {designerNavigation}
            </div>
            <div className={styles.teacherTools}>{languageSwitch}{themeControl}</div>
          </nav>
          <div className={styles.teacherAccount}>{accountControls}</div>
        </div>
      </header> : <header className={styles.studentHeader}>
        <div className={styles.studentBar}>
          <nav aria-label={spanish ? 'Espacio de aprendizaje' : 'Learning workspace'} className={styles.studentNav}>
            {brand}
            <div className={styles.studentLinks}>
              <button aria-current={screen === 'today' ? 'page' : undefined} onClick={() => openScreen('today')} type="button">
                <House size={20} aria-hidden="true" />{spanish ? 'Hoy' : 'Today'}
              </button>
              {currentLesson
                ? <Link href={currentLesson.href}><BookOpen size={20} aria-hidden="true" />{spanish ? 'Continuar' : 'Continue'}</Link>
                : <span aria-disabled="true" title={spanish ? 'Lección no disponible' : 'Lesson unavailable'}>
                    <LockKeyhole size={20} aria-hidden="true" />{spanish ? 'Continuar' : 'Continue'}
                  </span>}
              {texasStudy && <Link prefetch={false} data-texas-study-entry href="/texas">
                <Star size={20} aria-hidden="true" />Texas TEKS
              </Link>}
              {studentNav.map(({screen: target, Icon, en, es, tail}) =>
                <button aria-current={screen === target ? 'page' : undefined} key={target}
                  aria-label={tail ? `${spanish ? es : en} ${tail}` : undefined}
                  onClick={() => openScreen(target)} type="button">
                  <Icon size={20} aria-hidden="true" />
                  {spanish ? es : en}
                </button>)}
            </div>
            <div className={styles.studentTools}>{languageSwitch}{themeControl}</div>
            {designerToolsVisible && <div className={styles.designerLinks}>{designerNavigation}</div>}
          </nav>
          <div className={styles.studentAccount}>{accountControls}</div>
        </div>
      </header>}

      <div className={styles.mainShell}>
        <main className={styles.workspace} id="main-content" ref={workspaceRef} tabIndex={-1}>
          {teacherRefused && <p className={styles.accessNotice} role="alert">
            <strong>{spanish ? 'Se necesita acceso de docente.' : 'Teacher access is needed.'}</strong>{' '}
            {spanish
              ? 'Esta cuenta no está registrada como cuenta de docente. Pide ayuda a tu escuela.'
              : 'This account is not set up as a teacher account. Ask your school for help.'}
          </p>}
          {role === 'teacher' && <div hidden={!['class', 'studio', 'prep'].includes(screen)}>
            <TeacherClassPicker locale={locale} />
          </div>}
          {screen === 'today' && <SnowlineHome
            daily={daily}
            demo={trial?.role === 'student'}
            guest={Boolean(trial && !trial.role)}
            locale={locale}
            nova={novaCourseHref && novaCapabilities.text
              ? <Link id="learning-help" href={novaCourseHref}>
                  <Sparkles aria-hidden="true" size={18} />
                  {spanish ? 'Hablar con Nova' : 'Talk to Nova'}
                  <ArrowRight aria-hidden="true" size={17} />
                </Link> : null}
            onLessons={() => openScreen('lessons')}
            onPractice={openPractice}
            onWords={() => openScreen('words')}
            lastLesson={lastLesson}
            lesson={currentLesson}
            practiceGrade={practiceGrade}
            progress={progress}
            quiz={quiz}
          />}
          {screen === 'practice' && <StudentPractice daily={daily} grade={practiceGrade} locale={locale} onGrade={chooseGrade}
            mode={activity} onMode={mode => show({activity: mode})} onWords={() => openScreen('words')} />}
          {screen === 'words' ? <WordsScreen designerToolsVisible={designerToolsVisible} englishOnly={englishOnly && !spanish} flippedWords={flippedWords} lastLesson={lastLesson} lesson={currentLesson} locale={locale} onFlipWord={flipWord} /> : null}
          {screen === 'lessons' ? <LessonsScreen availableLessons={availableLessons}
            currentLesson={role === 'student' ? currentLesson : null} locale={locale}
            page={lessonPage} pageCount={lessonPages.length} sharedLessons={sharedLessons} /> : null}
          {role === 'teacher' && <>
            <div hidden={screen !== 'class' && screen !== 'studio'}>
              <TeacherClassScreen lessons={teacherLessons} locale={locale} texas={teacherTexas} showStudio={screen === 'studio'}
                onMastery={() => openScreen('class')} onPlan={() => openScreen('prep')} />
            </div>
            <div hidden={screen !== 'prep'}><TeacherPrepScreen lessons={teacherLessons} locale={locale} texas={teacherTexas} /></div>
          </>}
          {designerToolsVisible && screen === 'notes' ? <DesignNotesScreen locale={locale} migrationStatusAvailable={migrationStatusAvailable} /> : null}
        </main>
        <footer className={styles.legal}>
          <Link href="/privacy">{spanish ? 'Privacidad' : 'Privacy'}</Link>
          <Link href="/terms">{spanish ? 'Términos' : 'Terms'}</Link>
        </footer>
      </div>
    </div>
  </div>;
}

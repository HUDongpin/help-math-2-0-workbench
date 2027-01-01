'use client';

import {lessonDisplay} from '@/lib/lesson-display';
import {isSkillPracticeKey, skillPractice, type SkillPracticeKey} from '@/lib/g678-teaching';
import dynamic from 'next/dynamic';
import {
  ArrowLeftRight,
  ArrowRight,
  BookOpen,
  Calculator,
  ChartPie,
  ChartNoAxesCombined,
  Check,
  ExternalLink,
  Orbit,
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
  Sun,
  ThermometerSnowflake,
} from 'lucide-react';
import Image from 'next/image';
import {useRouter, useSearchParams} from 'next/navigation';
import {useEffect, useId, useLayoutEffect, useRef, useState, useSyncExternalStore, type RefObject} from 'react';

import {TrialAccount, useTrialDemo} from '@/components/auth/trial-demo';
import {useSpanishSupport} from '@/hooks/use-spanish-support';
import {ReadAloud} from '@/components/read-aloud';
import {StudentPractice, useDailyMath} from '@/components/student-practice';
import {SnowlineHome, type HomeLesson, type HomeQuiz} from '@/components/student-snowline';
import {SnowlineArt} from '@/components/student-snowline-art';
import {TeacherClassScreen, TeacherNovaControls} from '@/components/teacher-class-board';
import {TeacherClassPicker} from '@/components/teacher-class-picker';
import {ClassTeksPanel} from '@/components/teacher-teks';
import {TeacherPrepScreen} from '@/components/teacher-lesson-prep';
import {TexasEntry, TexasStudio} from '@/components/texas/texas-studio';
import {KnowledgeGalaxy} from '@/components/texas/knowledge-galaxy';
import {useTexasProgress, useViewedLearner} from '@/components/texas/use-texas-progress';
import {galaxyHref, lessonHref, teacherHref, type PilotData} from '@/lib/texas-pilot';
import {Link} from '@/i18n/navigation';
import type {PublicAuthStatus} from '@/lib/auth-session';
import type {
  AvailableLearningLesson,
  LearningLessonCard,
} from '@/lib/learning-lesson-availability.server';
import {
  EMPTY_NOVA_CLIENT_CAPABILITIES,
  type NovaClientCapabilities,
} from '@/lib/nova-capabilities';
import type {G4L3Locale} from '@/lib/g4-l3-lesson-navigation';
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
  WORDS_CONTEXT_SAMPLE,
  WORDS_G4_L3,
  WORDS_G5_L4,
  WORDS_WITH_SOURCE_GAPS,
  type LearningPlatformTint,
  type LearningWordSample,
} from '@/lib/learning-platform-sample-data';
import {lessonMark, matchesSearch, type LessonMark} from '@/lib/lesson-search';
import {practiceGradeFor, type PracticeGrade} from '@/lib/practice-bank';
import {spanishLessonTitle} from '@/lib/spanish-lesson-titles';
import type {PracticeMode} from '@/lib/student-practice';
import type {TeacherLesson} from '@/lib/teacher-lesson';
import {lessonLearner} from '@/lib/texas-learners';
import {
  workspaceSearch,
  workspaceView,
  type WorkspaceRole as Role,
  type WorkspaceScreen,
  type WorkspaceView,
} from '@/lib/workspace-view';
import {readQuizRecord} from '@helpmath/demos/quiz-record';

import styles from './learning-platform-workspace.module.css';

const Supplement = dynamic(() => import('./ccss/supplement'));

type Screen = WorkspaceScreen | 'texas' | 'galaxy';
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
  spanish: boolean,
): CurrentLesson | null {
  const lesson = availableLessons.find(item => (item.moduleCode
    ? sharedLessonKey(item.moduleCode, item.lesson) : gradeLessonKey(item.grade, item.lesson)) === key);
  return lesson ? {
    group: lesson.moduleCode
      ? lesson.moduleTitle ?? (spanish ? 'Grados 6 a 8' : 'Grades 6–8')
      : `${spanish ? 'Grado' : 'Grade'} ${lesson.grade}`,
    href: lesson.href,
    number: lesson.moduleCode ? lesson.lesson : lessonDisplay(lesson.grade, lesson.lesson).number ?? lesson.lesson,
    title: (spanish && (lesson.titleSpanish ?? spanishLessonTitle(lesson.titleEnglish))) || lesson.titleEnglish,
  } : null;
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

function LessonStandards({review, spanish, selected}: {
  review: NonNullable<LearningLessonCard['curriculumReview']>;
  spanish: boolean;
  selected: string;
}) {
  const labels = {
    'single-grade': spanish ? 'Tareas del grado' : 'Grade-level tasks',
    'cross-grade': spanish ? 'Tareas por grado' : 'Tasks by grade',
    'prerequisite': spanish ? 'Repaso de requisitos previos' : 'Prerequisite review',
    'evidence-gap': spanish ? 'Justificación de la suma de ángulos' : 'Angle-sum reasoning',
    'owner-placement': spanish ? 'Muestreo en G7 · Apoyo en G8' : 'G7 sampling · G8 supplement',
  };
  function references(tasks: Readonly<Record<string, string>>) {
    return Object.entries(tasks).map(([code, locator]) => (
      <div key={code}>{selected === code ? <mark>{code}</mark> : <b>{code}</b>} · {locator}</div>
    ));
  }
  return <details className={styles.lessonStandards} open={Boolean(selected)}>
    <summary>CCSS · {labels[review.scope]}</summary>
    <p>{spanish ? 'P = página · Q = pregunta del banco' : 'P = page · Q = question bank item'}</p>
    {review.teachingNote && <p>{review.teachingNote[spanish ? 1 : 0]}</p>}
    {review.practiceCodes && <p>{spanish ? 'Práctica adicional' : 'Extra practice'} · {review.practiceCodes.join(', ')}</p>}
    {review.standardCodes.length === 0 &&
      <p>{spanish ? 'Material previo de la lección original' : 'Original lesson background'}</p>}
    {references(review.tasks)}
    {Object.keys(review.relatedSections).length > 0 && <>
      <p>{spanish ? 'Secciones de otros grados' : 'Other grade sections'}</p>
      {references(review.relatedSections)}
    </>}
  </details>;
}

const subscribeToHydration = () => () => {};

function LessonsScreen({
  allLessons,
  availableLessons,
  currentLesson,
  designerToolsVisible,
  englishOnly,
  initialPractice,
  locale,
  page,
  pageCount,
}: {
  allLessons: readonly LearningLessonCard[];
  availableLessons: readonly AvailableLearningLesson[];
  /** The lesson that Continue opens. None for teachers or while a Texas lesson is assigned. */
  currentLesson: CurrentLesson | null;
  designerToolsVisible: boolean;
  englishOnly: boolean;
  initialPractice: boolean;
  locale: G4L3Locale;
  page: number;
  pageCount: number;
}) {
  const spanish = locale === 'es';
  type LessonFilter = HelpMath1GradeFilter | 'shared' | 'available' | 'skills' | {standard: string};
  const skillCount = allLessons.filter((lesson) => lesson.curriculumReview?.practiceCodes).length;
  const [filter, setFilter] = useState<LessonFilter>(initialPractice && skillCount ? 'skills' : 'all');
  const [practice, setPractice] = useState<SkillPracticeKey | null>(null);
  const [search, setSearch] = useState('');
  const [marks, setMarks] = useState<ReadonlyMap<string, LessonMark>>(() => new Map());
  useEffect(() => {
    const read = () => {
      try {
        setMarks(new Map(availableLessons.map(({activePageCount, href, storageKey}) =>
          [href, lessonMark(window.localStorage.getItem(storageKey), activePageCount)])));
      } catch {
        // Lessons stay open without marks when the browser blocks storage.
      }
    };
    read();
    window.addEventListener('focus', read);
    return () => window.removeEventListener('focus', read);
  }, [availableLessons]);
  // A native select can change before React attaches its filter handler.
  const filtersReady = useSyncExternalStore(subscribeToHydration, () => true, () => false);
  const standard = typeof filter === 'object' ? filter.standard : '';
  const standards = designerToolsVisible ? [...new Set(allLessons.flatMap(({curriculumReview}) =>
    curriculumReview ? [...Object.keys(curriculumReview.tasks), ...Object.keys(curriculumReview.relatedSections)] : [],
  ))].sort() : [];
  function canOpen(lesson: LearningLessonCard) {
    return lesson.href !== null && (lesson.status === 'engineering-preview' ||
      lesson.status === 'strict-complete' || lesson.status === 'released');
  }
  const lessons = allLessons.filter((lesson) => {
    const number = lessonDisplay(lesson.grade, lesson.lesson).number;
    if (!matchesSearch(search, [
      lesson.grade === null ? '' : `grade grado ${lesson.grade} g${lesson.grade}`, `lesson leccion ${number} l${number}`,
      lesson.titleEnglish, lesson.titleSpanish ?? spanishLessonTitle(lesson.titleEnglish), lesson.moduleCode, lesson.moduleTitle,
    ])) return false;
    if (typeof filter === 'object') {
      const review = lesson.curriculumReview;
      return review && (Object.hasOwn(review.tasks, standard) || Object.hasOwn(review.relatedSections, standard));
    }
    if (filter === 'all') return true;
    if (filter === 'available') return canOpen(lesson);
    if (filter === 'skills') return Boolean(lesson.curriculumReview?.practiceCodes);
    if (filter === 'shared') return lesson.moduleCode !== null;
    const grade = Number(filter);
    // Shared lessons appear once, under their primary grade. Supplementary
    // grades are displayed on the card.
    return lesson.grade === grade || (lesson.moduleCode === null && lesson.gradeTags.includes(grade));
  });
  const sharedCount = allLessons.filter((lesson) => lesson.moduleCode !== null).length;
  let availabilityMessage = spanish
    ? 'El currículo principal de HELP Math 1.0 abarca los grados 3–8. Las lecciones se abrirán aquí cuando sus versiones modernas estén disponibles.'
    : 'HELP Math 1.0’s main curriculum spans Grades 3–8. Lessons will open here as their modern versions become available.';
  if (availableLessons.length > 1) {
    availabilityMessage = spanish
      ? `El currículo principal de HELP Math 1.0 abarca los grados 3–8. Ya hay ${availableLessons.length} lecciones modernas disponibles; las demás se abrirán cuando estén listas.`
      : `HELP Math 1.0’s main curriculum spans Grades 3–8. ${availableLessons.length} modern lessons are available now; the others will open when they are ready.`;
  } else if (availableLessons.length === 1) {
    availabilityMessage = spanish
      ? 'El currículo principal de HELP Math 1.0 abarca los grados 3–8. Abre una lección disponible; las demás aparecerán cuando sus versiones modernas estén listas.'
      : 'HELP Math 1.0’s main curriculum spans Grades 3–8. Open an available lesson; the others will appear as their modern versions are ready.';
  }
  if (!designerToolsVisible) {
    availabilityMessage = spanish
      ? 'Elige una lección para empezar. El candado indica que aún no está disponible.'
      : 'Choose a lesson to start. A lock means that lesson isn’t available yet.';
  } else if (standards.length > 0) {
    availabilityMessage = spanish
      ? `Las ${sharedCount} lecciones de G6–G8 se agrupan por grado principal. Elige un estándar para ver también las secciones de otros grados y los objetivos pendientes de evidencia.`
      : `The ${sharedCount} G6–G8 lessons are grouped by primary grade. Choose a standard to include sections from other grades and targets awaiting evidence.`;
  }

  if (skillCount && filter === 'skills') {
    availabilityMessage = spanish
      ? 'Explora el modelo, resuelve cuatro preguntas y explica tu razonamiento. Puedes cambiar de idioma en cada actividad.'
      : 'Explore the model, answer four questions and explain your thinking.' +
        (englishOnly ? '' : ' Switch languages at any time.');
  }
  return <section aria-labelledby="lessons-title" className={styles.screen} data-workspace-screen="lessons">
    <div className={styles.screenHeading}>
      <p className={styles.eyebrow}>{spanish ? 'Currículo de HELP Math' : 'HELP Math curriculum'}</p>
      <h1 id="lessons-title">
        {filter === 'skills'
          ? (spanish ? 'Práctica adicional' : 'Extra practice')
          : <>{HELP_MATH_1_CURRICULUM_SCOPE.structuredMathLessonCount}{' '}
            {spanish ? 'lecciones de matemáticas · grados 3 a 8' : 'math lessons · grades 3 to 8'}</>}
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
      {(['all', 'available', ...HELP_MATH_1_GRADE_FILTERS, 'shared'] as const).map((value) => <button aria-pressed={filter === value} key={value} onClick={() => setFilter(value)} type="button">{value === 'all'
        ? (spanish ? 'Todos' : 'All')
        : value === 'available'
          ? (spanish ? 'Disponibles' : 'Available') + ' (' + availableLessons.length + ')'
        : value === 'shared'
          ? (spanish ? 'G6–G8 compartido' : 'G6–G8 shared')
          : `${spanish ? 'Grado' : 'Grade'} ${value}`}</button>)}
      {skillCount > 0 && <button type="button" aria-pressed={filter === 'skills'}
        disabled={!filtersReady} onClick={() => setFilter('skills')}>
        {spanish ? 'Práctica adicional' : 'Extra practice'} ({skillCount})
      </button>}
    </div>
    {practice && <Supplement englishOnly={englishOnly} lesson={practice} initialSpanish={spanish} onClose={() => setPractice(null)} />}
    {standards.length > 0 && <label className={styles.standardFilter}>
      {spanish ? 'Estándar CCSS' : 'CCSS standard'}
      <select disabled={!filtersReady} value={standard} onChange={(event) => {
        const value = event.target.value;
        setFilter(value ? {standard: value} : 'all');
      }}>
        <option value="">{spanish ? 'Seleccionar estándar' : 'Choose a standard'}</option>
        {standards.map((code) => <option key={code} value={code}>{code}</option>)}
      </select>
      <span role="status">{lessons.length === 1
        ? (spanish ? '1 resultado' : '1 result')
        : `${lessons.length} ${spanish ? 'resultados' : 'results'}`}</span>
    </label>}
    {lessons.length
      ? <div className={styles.lessonGrid}>
        {lessons.map((lesson) => {
        const key = lesson.stableLessonKey;
        const lessonHref = lesson.href;
        const sharedLesson = lesson.moduleCode !== null;
        const supplementaryGrades = sharedLesson
          ? lesson.gradeTags.filter((grade) => grade !== lesson.grade)
          : [];
        const display = lessonDisplay(lesson.grade, lesson.lesson);
        const practiceKey = lesson.curriculumReview?.practiceCodes && isSkillPracticeKey(key) ? key : null;
        const translatedTitle = lesson.titleSpanish ?? (practiceKey ? skillPractice[practiceKey].es : null);
        const lessonTitle = spanish && translatedTitle ? translatedTitle : lesson.titleEnglish;
        const LessonIcon = lessonSymbol(lesson.titleEnglish);
        const learnerRunnable = canOpen(lesson);
        const mark = (learnerRunnable && lessonHref && marks.get(lessonHref)) || 'new';
        const gradeLabel = lesson.moduleCode
          ? lesson.grade === null
            ? (spanish ? `G6–G8 compartido · ${lesson.moduleCode}` : `G6–G8 shared · ${lesson.moduleCode}`)
            : `G${lesson.grade} · ${lesson.moduleCode}`
          : `G${lesson.grade}`;
        const statusLabel = mark === 'done' ? (spanish ? 'Terminada' : 'Done')
          : mark === 'started' ? (spanish ? 'En curso' : 'In progress')
          : learnerRunnable
          ? sharedLesson && lesson.status === 'engineering-preview'
            ? (spanish ? 'Vista previa' : 'Preview')
            : (spanish ? 'Abrir' : 'Open')
          : sharedLesson && designerToolsVisible && lesson.curriculumReview
            ? lesson.mappingStatus === 'needs-adjudication'
              ? (spanish ? 'Requiere dictamen' : 'Decision needed')
              : (spanish ? 'Falta revisión independiente' : 'Independent review pending')
            : (spanish ? 'Muy pronto' : 'Coming soon');
        const content = <>
          <span className={`${styles.lessonIcon} ${learnerRunnable ? styles.lessonIconOpen : ''}`}><LessonIcon aria-hidden="true" size={22} /></span>
          <span className={styles.lessonTileCopy} data-lesson-card-copy>
            <small>{gradeLabel} · L{display.number}</small>
            <strong lang={spanish && translatedTitle ? 'es' : 'en'}>{lessonTitle}</strong>
            {supplementaryGrades.length > 0 && <span>
              {spanish ? 'Uso complementario' : 'Supplementary use'} · {supplementaryGrades.map((grade) => `G${grade}`).join(', ')}
            </span>}
            {spanish && !translatedTitle
              ? <em className={styles.sourceGapLabel} title="La fuente no tiene un título en español">
                  <Languages aria-hidden="true" size={15} />
                  {designerToolsVisible ? 'Inglés · sin título español en la fuente' : 'Título en inglés'}
                </em>
              : null}
            <span>{practiceKey && filter === 'skills'
              ? skillPractice[practiceKey].focus[spanish ? 1 : 0]
              : sharedLesson && designerToolsVisible
              ? `${lesson.registeredPageCount}/${lesson.activePageCount} ${spanish ? 'páginas registradas' : 'pages registered'}`
              : sharedLesson ? `${lesson.activePageCount} ${spanish ? 'páginas' : 'pages'}`
                : `${lesson.activePageCount} ${spanish ? 'páginas · 8 pasos' : 'pages · 8 steps'}`}</span>
            {sharedLesson && designerToolsVisible && !lesson.curriculumReview
              ? <em className={styles.sourceGapLabel}>{spanish
                ? (lesson.evidenceBoundarySpanish ?? lesson.evidenceBoundary)
                : lesson.evidenceBoundary}</em>
              : null}
          </span>
          {designerToolsVisible && lesson.curriculumReview &&
            <LessonStandards key={standard} review={lesson.curriculumReview} spanish={spanish} selected={standard} />}
          {practiceKey && <button type="button" className={styles.skillButton} aria-haspopup="dialog"
            data-skill={practiceKey} disabled={!filtersReady} onClick={() => setPractice(practiceKey)}>
            <PencilLine aria-hidden="true" size={18}/>{spanish ? 'Practicar' : 'Start practice'}
          </button>}
          {filter !== 'skills' && <span className={`${styles.lessonStatus} ${learnerRunnable ? styles.lessonStatusOpen : ''}`} data-lesson-card-status data-lesson-mark={learnerRunnable ? mark : undefined}>
            {learnerRunnable ? <>{mark === 'started' ? <BookOpen aria-hidden="true" size={15} /> : <Check aria-hidden="true" size={15} />}{statusLabel}</> : <><LockKeyhole aria-hidden="true" size={15} />{practiceKey && (spanish ? 'Lección completa · ' : 'Full lesson · ')}{statusLabel}</>}
          </span>}
        </>;
        return lessonHref && learnerRunnable
          ? <Link className={styles.lessonTile} href={lessonHref} key={key}>{content}</Link>
          : <article aria-label={practiceKey ? lessonTitle : `${lessonTitle}: ${spanish ? 'no disponible' : 'not available'}`} className={`${styles.lessonTile} ${styles.lessonTileLocked}`} key={key}>{content}</article>;
        })}
      </div>
      : search.trim() ? <div className={styles.lessonEmptyState} role="status">
          <Emoji>🔎</Emoji>
          <div>
            <strong>{spanish ? 'No encontramos esa lección.' : 'We did not find that lesson.'}</strong>
            <p>{spanish ? 'Prueba con otra palabra o elige “Todos”.' : 'Try another word, or choose “All”.'}</p>
          </div>
        </div>
      : <div className={styles.lessonEmptyState} role="status">
          <Emoji>🧭</Emoji>
          <div>
            <strong>{filter === 'available'
              ? (spanish ? 'Aún no hay lecciones disponibles.' : 'No lessons are available yet.')
              : filter === 'shared'
              ? (spanish ? 'Los módulos compartidos G6–G8 forman parte de HELP Math.' : 'G6–G8 shared modules are part of HELP Math.')
              : (spanish ? `Grado ${filter} forma parte de HELP Math.` : `Grade ${filter} is part of HELP Math.`)}</strong>
            <p>{spanish
              ? 'Sus lecciones aparecerán aquí a medida que se preparen las versiones de HELP Math 2.0.'
              : 'Its lessons will appear here as the HELP Math 2.0 versions are prepared.'}</p>
          </div>
        </div>}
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

// A pilot screen change is a route change that remounts the workspace, so the
// request to focus the new screen has to outlive the screen that made it.
let pilotFocusPending = false;
// The same remount would turn every flipped word card back. Kept until reload.
let pilotFlippedWords: ReadonlySet<string> = new Set();

function focusUnclaimed(target: RefObject<HTMLElement | null>) {
  const focusOwner = document.activeElement;
  window.requestAnimationFrame(() => {
    // A later keyboard choice owns focus. The initiating control may have
    // unmounted during navigation, leaving the document body focused.
    if (document.activeElement === focusOwner || document.activeElement === document.body) {
      target.current?.focus({preventScroll: true});
      window.scrollTo({top: 0, behavior: 'instant'});
    }
  });
}

export function LearningPlatformWorkspace({
  allLessons,
  authStatus,
  availableLessons,
  designerToolsVisible,
  initialRole,
  initialScreen,
  initialSkillPractice = false,
  texasPilot,
  initialTexasTopic,
  initialPracticeMode = 'stories',
  locale,
  migrationStatusAvailable,
  novaCapabilities = EMPTY_NOVA_CLIENT_CAPABILITIES,
  novaCourseHref = null,
  starterLesson,
  teacherAllowed = true,
  teacherLessons = [],
  teacherRefused = false,
}: {
  allLessons: readonly LearningLessonCard[];
  authStatus: PublicAuthStatus;
  availableLessons: readonly AvailableLearningLesson[];
  designerToolsVisible: boolean;
  initialRole: Role;
  initialScreen: Screen;
  initialSkillPractice?: boolean;
  texasPilot?: PilotData | null;
  initialTexasTopic?: string;
  initialPracticeMode?: PracticeMode;
  locale: G4L3Locale;
  migrationStatusAvailable: boolean;
  novaCapabilities?: NovaClientCapabilities;
  novaCourseHref?: string | null;
  /** What home shows before a student opens a lesson in this browser. */
  starterLesson: LastLesson | null;
  /** False when real sign-in is on and the account is not a teacher's. */
  teacherAllowed?: boolean;
  teacherLessons?: readonly TeacherLesson[];
  /** The address asked for the Teacher Console, and the server refused. */
  teacherRefused?: boolean;
}) {
  const spanish = locale === 'es';
  const [pilotActivity, setPilotActivity] = useState<PracticeMode>(initialPracticeMode);
  const daily = useDailyMath();
  const trial = useTrialDemo();
  const router = useRouter();
  const viewed = useViewedLearner();
  const txTeacher = trial?.role === 'teacher';
  const txLearner = txTeacher ? viewed.learner.id : lessonLearner(trial).id;
  const tx = useTexasProgress(texasPilot, locale, txLearner);
  const assigned = texasPilot?.topics.find(p => p.id === tx.progress.assigned);
  const selectedTopic = texasPilot?.topics.find(p => p.id === initialTexasTopic)
    ?? assigned ?? texasPilot?.topics[0];
  // The pilot's screens are routes. Otherwise the address itself decides, so
  // Back, Forward and Refresh keep the place.
  const viewOptions = {designer: designerToolsVisible, teacherAllowed, trialRole: trial?.role};
  const addressed = workspaceView(useSearchParams(), viewOptions);
  const [pilotRole] = useState<Role>(trial?.role ?? initialRole);
  const [pilotView] = useState<Screen>(
    trial?.role && trial.role !== initialRole && initialScreen !== 'lessons'
      ? trial.role === 'teacher' ? 'studio' : 'today'
      : initialScreen,
  );
  const role = texasPilot ? pilotRole : addressed.role;
  const screen: Screen = texasPilot ? pilotView : addressed.screen;
  const activity = texasPilot ? pilotActivity : addressed.activity;
  const spanishOn = useSpanishSupport();
  const englishOnly = role === 'student' && !spanishOn;
  const [theme, setTheme] = useState<Theme>('light');
  const [lastLesson, setLastLesson] = useState(starterLesson);
  const [progress, setProgress] = useState<LessonProgress | null>(null);
  const [quiz, setQuiz] = useState<HomeQuiz | null>(null);
  const [chosenGrade, setChosenGrade] = useState<PracticeGrade | null>(null);
  const [flippedWords, setFlippedWords] = useState<ReadonlySet<string>>(
    () => texasPilot ? pilotFlippedWords : new Set(),
  );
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
      const next = saved && findOpenLesson(saved.key, availableLessons, false)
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
  }, [availableLessons, starterLesson]);
  const currentLesson = lastLesson && findOpenLesson(lastLesson.key, availableLessons, spanish);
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

  const focusWorkspace = () => focusUnclaimed(workspaceRef);
  useEffect(() => {
    if (!pilotFocusPending) return;
    pilotFocusPending = false;
    focusUnclaimed(workspaceRef);
  }, []);
  // The pilot has deep links. Leaving it through an existing workspace
  // button must also leave its URL, so refresh and re-entry reach the
  // visible screen. Keep the ordinary workspace's local navigation intact.
  const pilotScreen = (nextRole: Role, next: Screen, mode = activity) => {
    const params = new URLSearchParams({role:nextRole, screen:next});
    if (selectedTopic) params.set('pilot',selectedTopic.id);
    if (next === 'practice' && mode !== 'stories') params.set('activity',mode);
    if (designerToolsVisible) params.set('view','designer');
    // Choosing the screen already shown does not remount it.
    if (nextRole === role && next === screen && mode === activity) focusWorkspace();
    else pilotFocusPending = true;
    router.push((spanish ? '/es?' : '/?') + params.toString());
  };
  const show = (next: Partial<WorkspaceView>) => {
    const search = workspaceSearch({...addressed, ...next}, viewOptions);
    if (search !== window.location.search) {
      window.history.pushState(null, '', `${window.location.pathname}${search}`);
    }
  };
  const changeRole = (next: Role) => {
    if (texasPilot) return pilotScreen(next,next === 'student' ? 'today' : 'studio');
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
    if (texasPilot || next === 'texas' || next === 'galaxy') return pilotScreen(role,next);
    show({screen: next});
    focusWorkspace();
  };
  const openPractice = (mode: PracticeMode) => {
    if (texasPilot) return pilotScreen(role,'practice',mode);
    show({activity: mode, screen: 'practice'});
    focusWorkspace();
  };
  const flipWord = (key: string) => {
    const next = toggleSet(flippedWords, key);
    if (texasPilot) pilotFlippedWords = next;
    setFlippedWords(next);
  };
  const localeParameters = new URLSearchParams();
  if (role !== 'student' || screen !== 'today') {
    localeParameters.set('role', role);
    localeParameters.set('screen', screen);
  }
  if (screen === 'practice' && activity !== 'stories') localeParameters.set('activity', activity);
  if (selectedTopic && (screen === 'texas' || screen === 'galaxy')) localeParameters.set('pilot', selectedTopic.id);
  if (designerToolsVisible) localeParameters.set('view', 'designer');
  const localeHref = localeParameters.size ? `/?${localeParameters}` : '/';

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
      <span className={styles.brandBadge}><Image alt="" aria-hidden="true" height={44} priority src="/brand/help-math-icon-a1.png" width={44} /></span>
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
      if (link?.origin === location.origin && /^\/(?:es\/|en\/)?courses\//.test(link.pathname)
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
              {selectedTopic && <Link aria-current={screen === 'texas' ? 'page' : undefined}
                data-texas-nav="studio" href={teacherHref(selectedTopic.id)}>Texas TEKS</Link>}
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
              {assigned
                ? <Link data-texas-nav="lesson" href={lessonHref(assigned.id)}><BookOpen size={20} aria-hidden="true" />{spanish ? 'Continuar' : 'Continue'}</Link>
                : currentLesson
                ? <Link href={currentLesson.href}><BookOpen size={20} aria-hidden="true" />{spanish ? 'Continuar' : 'Continue'}</Link>
                : <span aria-disabled="true" title={spanish ? 'Lección no disponible' : 'Lesson unavailable'}>
                    <LockKeyhole size={20} aria-hidden="true" />{spanish ? 'Continuar' : 'Continue'}
                  </span>}
              {selectedTopic && <Link aria-current={screen === 'galaxy' ? 'page' : undefined}
                aria-label={spanish ? 'Galaxia del conocimiento' : 'Knowledge Galaxy'}
                data-texas-nav="galaxy" href={galaxyHref(assigned?.id ?? selectedTopic.id)}>
                <Orbit aria-hidden="true" size={20} />{spanish ? 'Galaxia' : 'Galaxy'}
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
          {role === 'teacher' && <div hidden={!['class', 'studio', 'prep', 'texas'].includes(screen)}>
            <TeacherClassPicker locale={locale} />
          </div>}
          {texasPilot && selectedTopic && tx.ready && <>
            {screen === 'texas' && role === 'teacher' &&
              <ClassTeksPanel locale={locale} pilot={texasPilot} topic={selectedTopic} />}
            {screen === 'today' && assigned && <KnowledgeGalaxy key={txLearner + assigned.id} today
              pilot={texasPilot} topic={assigned} progress={tx.progress} locale={locale} />}
            {((screen === 'today' && !assigned) || screen === 'studio') &&
              <TexasEntry role={role} topic={assigned ?? selectedTopic} progress={tx.progress} locale={locale} />}
            {screen === 'texas' && role === 'teacher' &&
              <TexasStudio pilot={texasPilot} topic={selectedTopic} locale={locale} progress={tx.progress}
                onJudge={(step,decision) => tx.record({type:'judge',topic:selectedTopic.id,step,decision})}
                learner={txLearner} onLearner={txTeacher ? viewed.choose : undefined}
                temporary={tx.temporary} onAssign={topic => tx.record({type:'assign',topic})} />}
            {screen === 'galaxy' && role === 'student' &&
              <KnowledgeGalaxy key={txLearner + selectedTopic.id} pilot={texasPilot} topic={selectedTopic}
                progress={tx.progress} locale={locale} />}
          </>}
          {screen === 'today' && !assigned && <SnowlineHome
            daily={daily}
            demo={trial?.role === 'student'}
            guest={Boolean(trial && !trial.role)}
            lastLesson={lastLesson}
            lesson={currentLesson}
            locale={locale}
            nova={novaCourseHref && novaCapabilities.text
              ? <Link id="learning-help" href={novaCourseHref}>
                  <Sparkles aria-hidden="true" size={18} />
                  {spanish ? 'Hablar con Nova Tutor' : 'Talk to Nova Tutor'}
                  <ArrowRight aria-hidden="true" size={17} />
                </Link> : null}
            onLessons={() => openScreen('lessons')}
            onPractice={openPractice}
            onWords={() => openScreen('words')}
            practiceGrade={practiceGrade}
            progress={progress}
            quiz={quiz}
          />}
          {screen === 'practice' && <StudentPractice daily={daily} grade={practiceGrade} locale={locale} onGrade={chooseGrade}
            mode={activity} onMode={mode => texasPilot ? setPilotActivity(mode) : show({activity: mode})} onWords={() => openScreen('words')} />}
          {screen === 'words' ? <WordsScreen designerToolsVisible={designerToolsVisible} englishOnly={englishOnly && !spanish} flippedWords={flippedWords} lastLesson={lastLesson} lesson={currentLesson} locale={locale} onFlipWord={flipWord} /> : null}
          {screen === 'lessons' ? <LessonsScreen allLessons={allLessons} availableLessons={availableLessons}
            currentLesson={role === 'student' && !assigned ? currentLesson : null} designerToolsVisible={designerToolsVisible}
            englishOnly={englishOnly && !spanish} initialPractice={initialSkillPractice} locale={locale}
            page={lessonPage} pageCount={lessonPages.length} /> : null}
          {role === 'teacher' && <>
            <div hidden={screen !== 'class' && screen !== 'studio'}>
              <TeacherClassScreen lessons={teacherLessons} locale={locale} pilot={texasPilot} showStudio={screen === 'studio'}
                onMastery={() => openScreen('class')} onPlan={() => openScreen('prep')} />
            </div>
            <div hidden={screen !== 'prep'}><TeacherPrepScreen lessons={teacherLessons} locale={locale} pilot={texasPilot} /></div>
          </>}
          {designerToolsVisible && screen === 'notes' ? <DesignNotesScreen locale={locale} migrationStatusAvailable={migrationStatusAvailable} /> : null}
        </main>
      </div>
    </div>
  </div>;
}

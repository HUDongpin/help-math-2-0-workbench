'use client';

import {
  ArrowRight,
  Check,
  ExternalLink,
  LockKeyhole,
  Moon,
  Sun,
} from 'lucide-react';
import Image from 'next/image';
import {useEffect, useLayoutEffect, useMemo, useRef, useState} from 'react';

import {TrialAccount, useTrialDemo} from '@/components/auth/trial-demo';
import {trialLimitsCourse} from '@/lib/trial-demo-access';
import {TeacherClassScreen, TeacherNovaControls} from '@/components/teacher-class-board';
import {TeacherPrepScreen} from '@/components/teacher-lesson-prep';
import {Link} from '@/i18n/navigation';
import {lessonDisplay} from '@/lib/lesson-display';
import {spanishLessonTitle} from '@/lib/spanish-lesson-titles';
import type {PublicAuthStatus} from '@/lib/auth-session';
import type {AvailableLearningLesson} from '@/lib/learning-lesson-availability.server';
import {SHARED_MODULE_TITLES, type SharedLessonCard} from '@/lib/shared-lesson-card';
import {
  EMPTY_NOVA_CLIENT_CAPABILITIES,
  type NovaClientCapabilities,
} from '@/lib/nova-capabilities';
import {
  G4_L3_WHOLE_LESSON_STORAGE_KEY,
  g4L3CompletionPercent,
  parseG4L3WholeLessonProgress,
  type G4L3WholeLessonProgress,
} from '@/lib/g4-l3-whole-lesson';
import {
  G4_L3_LESSON,
  getG4L3SectionLabel,
  type G4L3Locale,
} from '@/lib/g4-l3-lesson-navigation';
import {
  HELP_MATH_1_CURRICULUM_SCOPE,
  HELP_MATH_1_GRADE_FILTERS,
  type HelpMath1GradeFilter,
} from '@/lib/help-math-1-curriculum-scope';
import {
  LEARNER_POWER_SAMPLE,
  LEARNER_SUMMARY_SAMPLE,
  LEARNING_HELPER_SAMPLE,
  LEARNING_PLATFORM_SAMPLE_BOUNDARY,
  LEARNING_SECTIONS,
  LESSON_CATALOG_SAMPLE,
  WORDS_CONTEXT_SAMPLE,
  WORDS_G4_L3,
  WORDS_G5_L4,
  WORDS_WITH_SOURCE_GAPS,
  type LearningPlatformTint,
  type LearningWordSample,
} from '@/lib/learning-platform-sample-data';

import styles from './learning-platform-workspace.module.css';

type Role = 'student' | 'teacher';
type Screen = 'today' | 'practice' | 'words' | 'lessons' | 'studio' | 'class' | 'prep' | 'notes';
type Theme = 'light' | 'dark';

const THEME_STORAGE_KEY = 'helpmath:learning-workspace-theme:v1';

type ProgressSnapshot = Readonly<{
  currentPage: number;
  currentSectionCode: string;
  percent: number;
  reviewed: number;
  visited: number;
}>;

const EMPTY_PROGRESS: ProgressSnapshot = {
  currentPage: 1,
  currentSectionCode: 'IR',
  percent: 0,
  reviewed: 0,
  visited: 1,
};

function snapshotFor(progress: G4L3WholeLessonProgress): ProgressSnapshot {
  const page = G4_L3_LESSON.pages.find(
    (candidate) => candidate.animationId === progress.currentAnimationId,
  ) ?? G4_L3_LESSON.pages[0]!;
  return {
    currentPage: page.globalPageOrdinal,
    currentSectionCode: page.sectionCode,
    percent: g4L3CompletionPercent(progress),
    reviewed: progress.completedAnimationIds.length,
    visited: progress.visitedAnimationIds.length,
  };
}

function readProgress(locale: G4L3Locale): G4L3WholeLessonProgress {
  try {
    return parseG4L3WholeLessonProgress(
      window.localStorage.getItem(G4_L3_WHOLE_LESSON_STORAGE_KEY),
      locale,
    );
  } catch {
    return parseG4L3WholeLessonProgress(null, locale);
  }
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

function WordCard({
  flipped,
  onFlip,
  spanish,
  word,
}: {
  flipped: boolean;
  onFlip: () => void;
  spanish: boolean;
  word: LearningWordSample;
}) {
  const spanishWord = word.es?.trim() ? word.es : null;
  const primary = spanish && spanishWord ? spanishWord : word.en;
  const secondary = spanishWord ? (spanish ? word.en : spanishWord) : null;
  return (
    <button
      aria-pressed={flipped}
      className={`${styles.wordCard} ${flipped ? styles.wordCardFlipped : ''}`}
      onClick={onFlip}
      type="button"
    >
      <span className={styles.srOnly}>
        <span lang={spanish && spanishWord ? 'es' : 'en'}>{primary}</span>.
        {' '}{secondary
          ? <>{spanish ? 'inglés' : 'Spanish'}: <span lang={spanish ? 'en' : 'es'}>{secondary}</span></>
          : (spanish ? 'Sin español en la fuente' : 'No Spanish in the source')}
      </span>
      <span aria-hidden="true" className={styles.wordCardInner}>
        <span aria-hidden={flipped} className={styles.wordCardFront}>
          <Emoji>{word.emoji}</Emoji>
          <strong lang={spanish && spanishWord ? 'es' : 'en'}>{primary}</strong>
          <small>{spanish ? (spanishWord ? 'Español' : 'inglés') : 'English'}</small>
          <i>{spanish ? 'toca' : 'tap'}</i>
        </span>
        <span aria-hidden={!flipped} className={styles.wordCardBack}>
          <Emoji>{secondary ? word.emoji : '⚠️'}</Emoji>
          <strong lang={secondary && !spanish ? 'es' : 'en'}>{secondary ?? word.en}</strong>
          <small>{secondary
            ? (spanish ? 'inglés' : 'Español')
            : (spanish ? 'La fuente no tiene español' : 'No Spanish in the source')}</small>
        </span>
      </span>
    </button>
  );
}

function StudentToday({
  browserProgress,
  flippedWords,
  g4L3Available,
  locale,
  novaCapabilities,
  novaCourseHref,
  onFlipWord,
  onOpenWords,
  progress,
}: {
  browserProgress: G4L3WholeLessonProgress | null;
  flippedWords: ReadonlySet<string>;
  g4L3Available: boolean;
  locale: G4L3Locale;
  novaCapabilities: NovaClientCapabilities;
  novaCourseHref: string | null;
  onFlipWord: (key: string) => void;
  onOpenWords: () => void;
  progress: ProgressSnapshot;
}) {
  const spanish = locale === 'es';
  const trial = useTrialDemo();
  const guest = trial && !trial.role && !trial.invited;
  const translatedTitle = spanish ? spanishLessonTitle(G4_L3_LESSON.titleEnglish) : undefined;
  const currentSection = G4_L3_LESSON.sections.find(
    (section) => section.code === progress.currentSectionCode,
  ) ?? G4_L3_LESSON.sections[0]!;
  const hasBrowserProgress = Boolean(
    browserProgress && (progress.currentPage > 1 || progress.reviewed > 0 || progress.visited > 1),
  );
  const copy = spanish ? {
    browser: `En este navegador: página ${progress.currentPage}, ${progress.reviewed} repasadas`,
    continue: hasBrowserProgress ? 'Continuar mi lección' : 'Comenzar mi lección',
    greeting: '¡Hola! ¿Listo para aprender?',
    helper: 'Tu ayudante de matemáticas',
    helperBody: !novaCapabilities.text
      ? 'Nova no está disponible en este entorno. Todavía puedes usar los apoyos de la lección.'
      : novaCapabilities.currentLessonFrame
        ? 'Pregúntame en inglés o en español. Puedes adjuntar explícitamente el fotograma actual de la lección.'
        : 'Pregúntame en inglés o en español. Nova recibe tu pregunta y el contexto de la página actual.',
    lessonUnavailable: 'Lección no disponible en este entorno',
    novaUnavailable: 'Nova no disponible en este entorno',
    next: 'Tu siguiente paso',
    powers: 'Poderes matemáticos · ejemplo',
    powersNote: 'Cada respuesta hace crecer un poder matemático.',
    lessonProgress: 'Avance en esta lección',
    seeAll: 'Ver todas',
    stickers: 'Estampas de esta lección · ejemplo',
    stickersNote: 'Una estampa por cada uno de los ocho pasos. Sin puntos ni monedas.',
    talk: 'Hablar con Nova',
    today: guest ? 'Prueba gratuita de 5 minutos' : 'Hoy · Grado 4',
    words: 'Palabras de hoy',
    wordsHint: 'Toca una tarjeta para darle la vuelta.',
  } : {
    browser: `This browser: page ${progress.currentPage}, ${progress.reviewed} reviewed`,
    continue: hasBrowserProgress ? 'Continue my lesson' : 'Start my lesson',
    greeting: 'Hi! Ready to learn?',
    helper: 'Your math helper',
    helperBody: !novaCapabilities.text
      ? 'Nova is not available in this environment. You can still use the lesson supports.'
      : novaCapabilities.currentLessonFrame
        ? 'Ask in English or Spanish. You can explicitly attach the current lesson frame.'
        : 'Ask in English or Spanish. Nova receives your question and current page context.',
    lessonUnavailable: 'Lesson unavailable in this environment',
    novaUnavailable: 'Nova unavailable in this environment',
    next: 'Your next step',
    powers: 'Math powers · example',
    powersNote: 'Every answer grows a math power.',
    lessonProgress: 'Progress in this lesson',
    seeAll: 'See all',
    stickers: 'Stickers in this lesson · example',
    stickersNote: 'One sticker for each of the eight steps. No points or coins.',
    talk: 'Talk to Nova',
    today: guest ? '5-minute free preview' : 'Today · Grade 4',
    words: "Today's words",
    wordsHint: 'Tap a card to flip it.',
  };

  return (
    <section aria-labelledby="today-title" className={styles.screen} data-workspace-screen="today">
      <div className={styles.greetingRow}>
        <div className={styles.greetingIdentity}>
          <span className={styles.greetingIcon}><Emoji>👋</Emoji></span>
          <div>
            <p className={styles.eyebrow}>{copy.today}</p>
            <h1 id="today-title">{copy.greeting}</h1>
          </div>
        </div>
        <div className={styles.chipRow}>
          <span className={`${styles.chip} ${styles.chipSun}`}>
            <Emoji>📖</Emoji>{progress.visited} {spanish ? 'páginas visitadas' : 'pages visited'}
          </span>
          <span className={`${styles.chip} ${styles.chipMint}`}>
            <Emoji>⭐</Emoji>{progress.reviewed} {spanish ? 'páginas repasadas' : 'pages reviewed'}
          </span>
        </div>
      </div>

      <article className={`${styles.card} ${styles.nextCard}`}>
        <div className={styles.cardMetaRow}>
          <span className={`${styles.chip} ${styles.chipBlue}`}><Emoji>🎯</Emoji>{copy.next}</span>
        </div>
        <div className={styles.nextContent}>
          <span className={`${styles.sectionIconLarge} ${tintClass('sun')}`}><Emoji>💡</Emoji></span>
          <div className={styles.nextCopy}>
            <p className={styles.eyebrow}>{spanish ? 'Grado 4 · Lección 3' : 'Grade 4 · Lesson 3'} · {getG4L3SectionLabel(currentSection, locale).text}</p>
            <h2 lang={translatedTitle ? 'es' : 'en'}>{translatedTitle ?? G4_L3_LESSON.titleEnglish}</h2>
            {spanish && !translatedTitle && !G4_L3_LESSON.titleSpanish
              ? <span className={styles.sourceGapLabel}>⚠️ inglés · la fuente no tiene español</span>
              : null}
            <p>{spanish
              ? 'Tu avance se guarda en este navegador. Continúa donde lo dejaste.'
              : 'Your progress is saved in this browser. Continue where you left off.'}</p>
            <span className={styles.browserResume}>{copy.browser} · {getG4L3SectionLabel(currentSection, locale).text}</span>
          </div>
          {g4L3Available
            ? <Link className={styles.primaryAction} href="/courses/4/3?mode=focus">
                {copy.continue}<ArrowRight aria-hidden="true" size={19} />
              </Link>
            : <span aria-disabled="true" className={`${styles.primaryAction} ${styles.actionDisabled}`}>
                {copy.lessonUnavailable}<LockKeyhole aria-hidden="true" size={18} />
              </span>}
        </div>
        <div className={styles.progressBlock}>
          <div className={styles.progressMeta}>
            <span>{copy.lessonProgress}</span>
            <strong>{progress.reviewed} / {G4_L3_LESSON.pages.length}</strong>
          </div>
          <div
            aria-label={`${progress.percent}% ${spanish ? 'avance en esta lección' : 'progress in this lesson'}`}
            aria-valuemax={100}
            aria-valuemin={0}
            aria-valuenow={progress.percent}
            className={styles.progressTrack}
            role="progressbar"
          ><i style={{width: `${progress.percent}%`}} /></div>
        </div>
      </article>

      <div className={styles.dashboardGrid}>
        <div className={styles.dashboardMain}>
          <article className={styles.card}>
            <div className={styles.panelHeader}>
              <div><Emoji>💪</Emoji><h2>{copy.powers}</h2></div>
            </div>
            <div className={styles.powerList}>
              {LEARNER_POWER_SAMPLE.map((power) => {
                const pips = Math.max(1, Math.min(5, Math.round(power.probability * 5)));
                const label = power.probability >= 0.8
                  ? (spanish ? '¡Fuerte!' : 'Strong!')
                  : power.probability >= 0.5
                    ? (spanish ? 'Ya casi' : 'Getting there')
                    : (spanish ? 'Empezando' : 'Just starting');
                const badge = power.probability >= 0.8 ? '💪' : power.probability >= 0.5 ? '🌤️' : '🌱';
                return <div className={`${styles.powerRow} ${tintClass(power.tint)}`} key={power.en}>
                  <div className={styles.powerHeading}>
                    <span className={styles.termPair}>
                      <strong lang={spanish ? 'es' : 'en'}>{spanish ? power.es : power.en}</strong>
                      <small data-language={spanish ? 'en' : 'es'} lang={spanish ? 'en' : 'es'}>{spanish ? power.en : power.es}</small>
                    </span>
                    <span className={styles.powerBand}><Emoji>{badge}</Emoji>{label}</span>
                  </div>
                  <div aria-label={`${pips} / 5`} className={styles.powerPips} role="img">
                    {Array.from({length: 5}, (_, index) => <i data-on={index < pips ? 'true' : 'false'} key={index} />)}
                  </div>
                </div>;
              })}
            </div>
            <p className={styles.panelNote}>{copy.powersNote}</p>
          </article>

          <article className={styles.card}>
            <div className={styles.panelHeader}>
              <div><Emoji>🏅</Emoji><h2>{copy.stickers}</h2></div>
              <span className={styles.chip}>{LEARNER_SUMMARY_SAMPLE.stickers} / {LEARNER_SUMMARY_SAMPLE.totalSteps}</span>
            </div>
            <div className={styles.stickerShelf}>
              {LEARNING_SECTIONS.map((section, index) => <span
                aria-label={`${pick(section.kid, spanish)} — ${index < LEARNER_SUMMARY_SAMPLE.stickers ? (spanish ? 'ganada' : 'earned') : (spanish ? 'todavía no' : 'not yet')}`}
                className={`${styles.sticker} ${tintClass(section.tint)}`}
                data-earned={index < LEARNER_SUMMARY_SAMPLE.stickers ? 'true' : 'false'}
                key={section.code}
                role="img"
              ><Emoji>{section.emoji}</Emoji></span>)}
            </div>
            <p className={styles.panelNote}>{copy.stickersNote}</p>
          </article>
        </div>

        <aside className={styles.dashboardSide}>
          <article className={`${styles.card} ${styles.novaCard}`} id="learning-help">
            <div className={styles.novaHeading}>
              <span className={styles.novaAvatar}><Emoji>🤖</Emoji></span>
              <div><h2>Nova</h2><p>{copy.helper}</p></div>
            </div>
            <p>{copy.helperBody}</p>
            {novaCourseHref && novaCapabilities.text
              ? <Link className={styles.novaAction} href={novaCourseHref}>
                  {copy.talk}<ArrowRight aria-hidden="true" size={18} />
                </Link>
              : <span aria-disabled="true" className={`${styles.novaAction} ${styles.actionDisabled}`}>
                  {copy.novaUnavailable}
                  <LockKeyhole aria-hidden="true" size={18} />
                </span>}
          </article>

          <article className={styles.card} id="today-words">
            <div className={styles.panelHeader}>
              <div><Emoji>🔤</Emoji><h2>{copy.words}</h2></div>
              <button className={styles.secondaryButton} onClick={onOpenWords} type="button">{copy.seeAll}</button>
            </div>
            <p className={styles.panelNote}>{copy.wordsHint}</p>
            <div className={styles.miniWordGrid}>
              {[WORDS_G4_L3[3], WORDS_G4_L3[4]].map((word) => <WordCard
                flipped={flippedWords.has(word.en)}
                key={word.en}
                onFlip={() => onFlipWord(word.en)}
                spanish={spanish}
                word={word}
              />)}
            </div>
          </article>
        </aside>
      </div>
    </section>
  );
}

function PracticeScreen({locale}: {locale: G4L3Locale}) {
  const spanish = locale === 'es';
  const [value, setValue] = useState(0);
  const [checked, setChecked] = useState(false);
  const correct = value === -6;

  return <section aria-labelledby="practice-title" className={styles.screen} data-workspace-screen="practice">
    <div className={styles.screenHeading}>
      <p className={styles.eyebrow}>Try It · {spanish ? 'Pregunta 3 de 5' : 'Question 3 of 5'}</p>
      <h1 id="practice-title">{spanish ? '¿Dónde va −6?' : 'Where does −6 go?'}</h1>
      <p>{spanish
        ? 'Mueve el punto sobre la recta numérica. La ayuda te guía sin revelar la respuesta cuando te equivocas.'
        : 'Move the point on the number line. The support guides without revealing the answer when you miss.'}</p>
    </div>
    <div className={`${styles.card} ${styles.practiceCard}`}>
      <label className={styles.rangeLabel} htmlFor="negative-number-practice">
        <span>{spanish ? 'Tu punto' : 'Your point'}</span><strong>{value}</strong>
      </label>
      <input
        aria-valuetext={`${value}`}
        id="negative-number-practice"
        max={10}
        min={-10}
        onChange={(event) => { setValue(Number(event.target.value)); setChecked(false); }}
        step={1}
        type="range"
        value={value}
      />
      <div aria-hidden="true" className={styles.rangeTicks}>
        {[-10, -5, 0, 5, 10].map((tick) => <span key={tick}>{tick}</span>)}
      </div>
      <button className={styles.primaryButton} onClick={() => setChecked(true)} type="button">
        <Check aria-hidden="true" size={20} />{spanish ? 'Comprobar' : 'Check it'}
      </button>
      <div aria-live="polite" className={styles.practiceFeedback} data-correct={checked && correct ? 'true' : 'false'} hidden={!checked}>
        <Emoji>{correct ? '🎉' : '💡'}</Emoji>
        <div><strong>{correct ? (spanish ? '¡Eso es!' : "That's it!") : (spanish ? 'Casi — inténtalo otra vez' : 'Almost — try again')}</strong>
          <p>{correct
            ? (spanish ? '−6 está seis pasos a la izquierda del cero.' : '−6 is six steps to the left of zero.')
            : value === 0
              ? (spanish ? 'El cero es la frontera. Los números negativos están a su izquierda.' : 'Zero is the boundary. Negative numbers are to its left.')
              : value > 0
              ? (spanish ? 'Ese punto está a la derecha del cero. Los números negativos están a la izquierda.' : 'That point is right of zero. Negative numbers are on the left.')
              : (spanish ? 'Estás en el lado correcto. Cuenta los pasos desde cero, uno por uno.' : 'You are on the correct side. Count the steps from zero, one at a time.')}</p>
        </div>
      </div>
    </div>
    <div className={styles.practiceSupportGrid}>
      <article className={styles.card}><h2>{spanish ? 'Banco de palabras' : 'Word bank'}</h2><div className={styles.wordPills}>{WORDS_G4_L3.slice(2, 5).map((word) => <span key={word.en}>{spanish ? word.es : word.en}</span>)}</div></article>
      <article className={styles.card}><h2>{spanish ? 'Marco de oración' : 'Sentence frame'}</h2><p>−6 {spanish ? 'está a la ______ del cero.' : 'is to the ______ of zero.'}</p></article>
    </div>
  </section>;
}

function WordsScreen({
  designerToolsVisible,
  flippedWords,
  locale,
  onFlipWord,
}: {
  designerToolsVisible: boolean;
  flippedWords: ReadonlySet<string>;
  locale: G4L3Locale;
  onFlipWord: (key: string) => void;
}) {
  const spanish = locale === 'es';
  const currentLessonGroup = {
    emoji: '🌡️',
    label: 'Grade 4 · Lesson 3 — Negative Numbers',
    note: spanish ? 'Las ocho palabras de tu lección actual' : 'The eight words from your current lesson',
    words: WORDS_G4_L3,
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
        : (spanish ? 'Mis palabras · Lección 3 de Grado 4' : 'My words · Grade 4 Lesson 3')}</p>
      <h1 id="words-title">{spanish ? 'Palabras que puedes ver y voltear' : 'Words you can see and flip'}</h1>
      <p>{designerToolsVisible
        ? (spanish ? 'El español solo aparece cuando la fuente lo contiene.' : 'Spanish appears only when the source contains it.')
        : (spanish ? 'Practica las ocho palabras de tu lección. Toca cada tarjeta para voltearla.' : 'Practice the eight words from your lesson. Tap each card to flip it.')}</p>
    </div>
    <div className={styles.wordGroups}>
      {groups.map((group) => <section className={styles.wordGroup} key={group.label}>
        <div className={styles.wordGroupHeading}><Emoji>{group.emoji}</Emoji><div><h2>{group.label}</h2><p>{group.note}</p></div></div>
        <div className={styles.wordGrid}>{group.words.map((word) => {
          const key = `${group.label}:${word.en}`;
          return <WordCard flipped={flippedWords.has(key)} key={key} onFlip={() => onFlipWord(key)} spanish={spanish} word={word} />;
        })}</div>
      </section>)}
    </div>
  </section>;
}

const SHARED_MODULE_EMOJI: Readonly<Record<string, string>> = {NMS002: '🔢', GEO001: '📐', ALG001: '✖️', DAT001: '📊'};

function LessonsScreen({
  availableLessons,
  locale,
  sharedLessons,
}: {
  availableLessons: readonly AvailableLearningLesson[];
  locale: G4L3Locale;
  sharedLessons: readonly SharedLessonCard[];
}) {
  const spanish = locale === 'es';
  const [filter, setFilter] = useState<HelpMath1GradeFilter | 'shared'>('all');
  const lessons = LESSON_CATALOG_SAMPLE.filter((lesson) => filter === 'all' || String(lesson.grade) === filter);
  const lessonEmoji = LEARNING_PLATFORM_SAMPLE_BOUNDARY.prototypeUi.lessonEmojiByTitle as Readonly<Record<string, string>>;
  const availableByKey = new Map(availableLessons.map((lesson) => [
    `${lesson.grade}-${lesson.lesson}`,
    lesson,
  ]));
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
    <div aria-label={spanish ? 'Filtrar por grado' : 'Filter by grade'} className={styles.filterGroup} role="group">
      {(['all', ...HELP_MATH_1_GRADE_FILTERS] as const).map((value) => <button aria-pressed={filter === value} key={value} onClick={() => setFilter(value)} type="button">{value === 'all' ? (spanish ? 'Todos' : 'All') : `${spanish ? 'Grado' : 'Grade'} ${value}`}</button>)}
      {sharedLessons.length > 0
        ? <button aria-pressed={filter === 'shared'} onClick={() => setFilter('shared')} type="button">{spanish ? 'Grados 6 a 8' : 'Grades 6–8'}</button>
        : null}
    </div>
    {sharedLessons.length > 0 && lessons.length === 0
      ? filter === 'shared' ? null : <div className={styles.lessonEmptyState} role="status">
          <Emoji>🧭</Emoji>
          <div>
            <strong>{spanish ? 'Los grados 6 a 8 comparten sus lecciones.' : 'Grades 6–8 share their lessons.'}</strong>
            <p>{spanish ? 'Ya puedes abrir todas las lecciones compartidas.' : 'You can open every shared lesson now.'}</p>
            <button className={styles.secondaryButton} onClick={() => setFilter('shared')} type="button">
              {spanish ? 'Ver las lecciones de los grados 6 a 8' : 'View Grades 6–8 lessons'}
            </button>
          </div>
        </div>
      : lessons.length
      ? <div className={styles.lessonGrid}>
        {lessons.map((lesson) => {
        const key = `${lesson.grade}-${lesson.lesson}`;
        const availableLesson = availableByKey.get(key);
        const lessonHref = availableLesson?.href ?? null;
        const display = lessonDisplay(lesson.grade, lesson.lesson);
        const englishTitle = display.en ?? lesson.title;
        const translatedTitle = spanish
          ? display.es ?? availableLesson?.titleSpanish ?? spanishLessonTitle(englishTitle)
          : undefined;
        const lessonTitle = translatedTitle ?? englishTitle;
        const learnerRunnable = availableLesson !== undefined;
        const content = <>
          <span className={`${styles.lessonIcon} ${learnerRunnable ? styles.lessonIconOpen : ''}`}><Emoji>{lessonEmoji[englishTitle] ?? '🔢'}</Emoji></span>
          <span className={styles.lessonTileCopy} data-lesson-card-copy>
            <small>G{lesson.grade} · L{display.number}</small>
            <strong lang={translatedTitle ? 'es' : 'en'}>{lessonTitle}</strong>
            {spanish && availableLesson && !translatedTitle
              ? <em className={styles.sourceGapLabel}>⚠️ inglés · sin título español en la fuente</em>
              : null}
            <span>{availableLesson?.activePageCount ?? lesson.pages} {spanish ? 'páginas · 8 pasos' : 'pages · 8 steps'}</span>
          </span>
          <span className={`${styles.lessonStatus} ${learnerRunnable ? styles.lessonStatusOpen : ''}`} data-lesson-card-status>
            {learnerRunnable ? <><Check aria-hidden="true" size={15} />{spanish ? 'Abrir' : 'Open'}</> : <><LockKeyhole aria-hidden="true" size={15} />{spanish ? 'Muy pronto' : 'Coming soon'}</>}
          </span>
        </>;
        return lessonHref
          ? <Link className={styles.lessonTile} href={lessonHref} key={key}>{content}</Link>
          : <article aria-label={`${lessonTitle}: ${spanish ? 'no disponible' : 'not available'}`} className={`${styles.lessonTile} ${styles.lessonTileLocked}`} key={key}>{content}</article>;
        })}
      </div>
      : <div className={styles.lessonEmptyState} role="status">
          <Emoji>🧭</Emoji>
          <div>
            <strong>{spanish ? `Grado ${filter} forma parte de HELP Math.` : `Grade ${filter} is part of HELP Math.`}</strong>
            <p>{spanish
              ? 'Sus lecciones aparecerán aquí a medida que se preparen las versiones de HELP Math 2.0.'
              : 'Its lessons will appear here as the HELP Math 2.0 versions are prepared.'}</p>
          </div>
        </div>}
    {sharedLessons.length > 0 && (filter === 'all' || filter === 'shared')
      ? <div className={styles.lessonGrid} data-shared-lessons={sharedLessons.length}>
          {sharedLessons.map((lesson) => <Link className={styles.lessonTile} href={lesson.href} key={lesson.href}>
            <span className={`${styles.lessonIcon} ${styles.lessonIconOpen}`}><Emoji>{SHARED_MODULE_EMOJI[lesson.moduleCode] ?? '🔢'}</Emoji></span>
            <span className={styles.lessonTileCopy} data-lesson-card-copy>
              <small>{spanish ? 'G6 a G8' : 'G6–8'} · {SHARED_MODULE_TITLES[lesson.moduleCode]?.[locale] ?? lesson.moduleCode} · L{lesson.lesson}</small>
              <strong>{lesson.title[locale]}</strong>
              <span>{lesson.activePageCount} {spanish ? 'páginas' : 'pages'}</span>
            </span>
            <span className={`${styles.lessonStatus} ${styles.lessonStatusOpen}`} data-lesson-card-status>
              <Check aria-hidden="true" size={15} />{spanish ? 'Abrir' : 'Open'}
            </span>
          </Link>)}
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
    <article className={styles.notesPanel}><h2>Emoji as vocabulary, not as garnish</h2><p>Each of the eight sections keeps one picture, one word pair, and one pastel tint everywhere. A learner who cannot yet read <i>Important Words</i> can still find 💬 purple.</p><div aria-label="Section design reference table" className={styles.tableScroll} role="region" tabIndex={0}><table className={styles.notesTable}><thead><tr><th>Step</th><th>Picture</th><th>Code</th><th>English</th><th>Spanish</th><th>G4 L3 pages</th></tr></thead><tbody>{LEARNING_SECTIONS.map((section, index) => <tr key={section.code}><td>{index + 1}</td><td><Emoji>{section.emoji}</Emoji></td><td><code>{section.code}</code></td><td>{section.en}</td><td>{section.es}</td><td>{section.pages}</td></tr>)}</tbody></table></div><p className={styles.notesCallout}><strong>Accessibility rule:</strong> no control is labelled by emoji alone; picture, text, and state always travel together.</p></article>
    <article className={styles.notesPanel}><h2>The teacher view deliberately becomes calmer</h2><p>Student surfaces use picture-plus-word support. Teacher sample surfaces use exact numbers, quiet cards, explicit tables, and local preview controls. Switching the preview role is not authentication or authorization.</p></article>
    <article className={styles.notesPanel}><h2>Learner support controls stay visible as samples</h2><p>These prototype preferences are preserved from the design. They are not saved learner settings and do not claim verified audio or district consent.</p><div className={styles.boundaryGrid}>{LEARNING_HELPER_SAMPLE.map((helper) => <div key={helper.title[0]}><strong><Emoji>{helper.emoji}</Emoji> {pick(helper.title, spanish)} · {helper.enabled ? 'ON' : 'OFF'}</strong><p>{pick(helper.detail, spanish)}</p></div>)}</div></article>
    <article className={styles.notesPanel}><h2>Evidence and sample boundaries that remain visible</h2><div className={styles.boundaryGrid}>
      <div><strong>Sample learner state</strong><p>Maria, the four-day streak, five stickers, 21/39, powers, and Nova replies are invented UI data.</p></div>
      <div><strong>Sample teacher state</strong><p>The roster, EL markers, mastery values, attention notes, IEP export, lesson assignment, and controls are invented and produce no real record.</p></div>
      <div><strong>Current-JS learner access</strong><p>Eight page-complete lessons—G3 L2; G4 L3, L5, L10, and L11; and G5 L3 through L5—can open only after their exact registration, descriptor/navigation, and release or showcase gates pass. Current JavaScript access does not prove Flash fidelity, audio acceptance, original runtime, owner acceptance, strict completion, or wider-curriculum publication.</p></div>
      <div><strong>Future and internal evidence</strong><p>All 29 source-catalog lessons remain visible. Only the eight exact runnable lessons become links; every other lesson stays visibly unavailable until its own page sequence and product gates pass.</p></div>
    </div></article>
    <article className={styles.notesPanel}><h2>Palette and type</h2><div className={styles.palette}>{LEARNING_SECTIONS.map((section) => <span className={tintClass(section.tint)} key={section.code}><i /><b>{section.en}</b></span>)}</div><p>Rounded display type, a readable system body stack, soft lavender ground, white cards, layered shadows, and separate high-contrast text tokens.</p></article>
    <p className={styles.finalBoundary}>Design prototype and local learning-platform implementation. Sample names, powers, stickers, teacher data, and Nova replies remain sample data. No fidelity, audio, original-runtime, owner, strict-completion, deployment, release, or publication acceptance is claimed or implied.</p>
  </section>;
}

export function LearningPlatformWorkspace({
  activeLesson,
  authStatus,
  availableLessons,
  designerToolsVisible,
  initialRole,
  initialScreen,
  locale,
  migrationStatusAvailable,
  novaCapabilities = EMPTY_NOVA_CLIENT_CAPABILITIES,
  novaCourseHref = null,
  sharedLessons = [],
  texasStudy = false,
}: {
  activeLesson: AvailableLearningLesson | null;
  authStatus: PublicAuthStatus;
  availableLessons: readonly AvailableLearningLesson[];
  designerToolsVisible: boolean;
  initialRole: Role;
  initialScreen: Screen;
  locale: G4L3Locale;
  migrationStatusAvailable: boolean;
  novaCapabilities?: NovaClientCapabilities;
  novaCourseHref?: string | null;
  sharedLessons?: readonly SharedLessonCard[];
  texasStudy?: boolean;
}) {
  const spanish = locale === 'es';
  const g4L3Available = availableLessons.some(
    (lesson) => lesson.grade === 4 && lesson.lesson === 3,
  );
  const trial = useTrialDemo();
  const [role, setRole] = useState<Role>(trial?.role ?? initialRole);
  const [screen, setScreen] = useState<Screen>(() => {
    if (role === 'teacher' && initialScreen === 'lessons') {
      return trial?.role === 'teacher' || trial?.invited ? 'lessons' : 'studio';
    }
    if (role !== initialRole && initialScreen !== 'lessons') return role === 'teacher' ? 'studio' : 'today';
    return initialScreen;
  });
  const [theme, setTheme] = useState<Theme>('light');
  const [browserProgress, setBrowserProgress] = useState<G4L3WholeLessonProgress | null>(null);
  const [flippedWords, setFlippedWords] = useState<Set<string>>(() => new Set());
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
    const refresh = () => setBrowserProgress(readProgress(locale));
    refresh();
    window.addEventListener('focus', refresh);
    window.addEventListener('storage', refresh);
    return () => {
      window.removeEventListener('focus', refresh);
      window.removeEventListener('storage', refresh);
    };
  }, [locale]);

  const progress = useMemo(
    () => browserProgress ? snapshotFor(browserProgress) : EMPTY_PROGRESS,
    [browserProgress],
  );
  const currentSection = G4_L3_LESSON.sections.find((section) => section.code === progress.currentSectionCode) ?? G4_L3_LESSON.sections[0]!;

  const focusWorkspace = () => {
    window.requestAnimationFrame(() => workspaceRef.current?.focus());
  };
  const changeRole = (next: Role) => {
    setRole(next);
    setScreen(next === 'student' ? 'today' : 'studio');
    focusWorkspace();
  };
  const changeTheme = () => {
    const next: Theme = theme === 'light' ? 'dark' : 'light';
    document.documentElement.dataset.learningPlatformTheme = next;
    setTheme(next);
    storeThemePreference(next);
  };
  const openScreen = (next: Screen) => {
    setScreen(next);
    focusWorkspace();
  };
  const flipWord = (key: string) => setFlippedWords((current) => toggleSet(current, key));
  const localeParameters = new URLSearchParams();
  if (role !== 'student' || screen !== 'today') {
    if (!trial?.role || screen !== 'lessons') localeParameters.set('role', role);
    localeParameters.set('screen', screen);
  }
  if (designerToolsVisible) localeParameters.set('view', 'designer');
  const localeHref = localeParameters.size ? `/?${localeParameters}` : '/';

  const studentNav = [
    {screen: 'today' as const, emoji: '🏡', en: 'Today', es: 'Hoy', tail: spanish ? '2 pendientes' : '2 to do'},
    {screen: 'practice' as const, emoji: '✏️', en: 'Practice', es: 'Practicar'},
    {screen: 'words' as const, emoji: '🔤', en: 'My words', es: 'Mis palabras', tail: '8'},
    {
      screen: 'lessons' as const,
      emoji: '🗺️',
      en: 'All lessons',
      es: 'Todas las lecciones',
      tail: String(HELP_MATH_1_CURRICULUM_SCOPE.structuredMathLessonCount),
    },
  ];
  const teacherNav = [
    {screen: 'studio' as const, en: 'Today', es: 'Hoy'},
    {screen: 'class' as const, en: 'Skill mastery', es: 'Dominio por habilidad'},
    {screen: 'prep' as const, en: 'Lesson prep', es: 'Preparación'},
    ...(trial?.role === 'teacher' || trial?.invited
      ? [{screen: 'lessons' as const, en: 'All lessons', es: 'Todas las lecciones'}]
      : []),
  ];
  const crumbs: Record<Screen, string> = {
    studio: spanish ? 'Docente · Hoy' : 'Teacher · Today',
    class: spanish ? 'Docente · Panel de clase' : 'Teacher · Class board',
    lessons: spanish ? 'Todas las lecciones' : 'All lessons',
    notes: 'Project · Design notes',
    practice: spanish ? 'Práctica' : 'Practice',
    prep: spanish ? 'Docente · Preparación' : 'Teacher · Lesson prep',
    today: spanish ? 'Hoy' : 'Today',
    words: spanish ? 'Mis palabras' : 'My words',
  };

  const brand = (
    <Link aria-label={spanish ? 'Inicio de HELP Math' : 'HELP Math home'} className={styles.workspaceBrand} href="/">
      <span className={styles.brandBadge}><Image alt="" aria-hidden="true" height={44} priority src="/brand/help-math-2-logo.png" width={44} /></span>
      <span className={styles.brandName}><span data-brand-word="help">HELP</span> <strong data-brand-word="math">Math</strong><small>2.0</small></span>
    </Link>
  );
  const languageSwitch = (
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
    {!trial?.role && <div aria-label={spanish ? 'Rol del espacio de aprendizaje' : 'Learning workspace role'} className={styles.roleSwitch} role="group">
      <button aria-pressed={role === 'student'} onClick={() => changeRole('student')} type="button">{spanish ? 'Estudiante' : 'Student'}</button>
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
      </header> : <nav aria-label={spanish ? 'Espacio de aprendizaje' : 'Learning workspace'} className={styles.rail}>
        {brand}
        <div className={styles.navScroller}>
          <span className={styles.railGroup}>{spanish ? 'Aprender' : 'Learn'}</span>
          <button aria-current={screen === 'today' ? 'page' : undefined} className={styles.navItem} onClick={() => openScreen('today')} type="button"><span className={styles.navIcon}><Emoji>🏡</Emoji></span><span>{spanish ? 'Hoy' : 'Today'}</span></button>
          {activeLesson
            ? <Link className={styles.navItem} href={activeLesson.href}><span className={styles.navIcon}><Emoji>📺</Emoji></span><span>{spanish ? 'Mi lección' : 'My lesson'}</span></Link>
            : <span aria-disabled="true" className={`${styles.navItem} ${styles.navItemDisabled}`}><span className={styles.navIcon}><Emoji>📺</Emoji></span><span>{spanish ? 'Mi lección · no disponible' : 'My lesson · unavailable'}</span></span>}
          {texasStudy && <Link prefetch={false} data-texas-study-entry className={styles.navItem} href="/texas"><span className={styles.navIcon}><Emoji>⭐</Emoji></span><span>Texas TEKS</span></Link>}
          {studentNav.slice(1).map((item) => <button aria-current={screen === item.screen ? 'page' : undefined} className={styles.navItem} key={item.screen} onClick={() => openScreen(item.screen)} type="button"><span className={styles.navIcon}><Emoji>{item.emoji}</Emoji></span><span>{spanish ? item.es : item.en}</span>{item.tail ? <i>{item.tail}</i> : null}</button>)}
          {designerNavigation}
        </div>
        <span aria-label={spanish ? 'Desliza para ver más navegación' : 'Swipe for more navigation'} className={styles.navScrollHint} role="img">↔</span>
        <div className={styles.railFooter}>
          <div className={styles.languageRow}>
            <span>{spanish ? 'Idioma del espacio' : 'Workspace language'}</span>
            {languageSwitch}
          </div>
        </div>
      </nav>}

      <div className={styles.mainShell}>
        {role === 'student' && <header className={styles.topbar}>
          <span className={styles.crumb}>{crumbs[screen]}</span>
          {accountControls}
          {themeControl}
        </header>}
        <main className={styles.workspace} id="main-content" ref={workspaceRef} tabIndex={-1}>
          {screen === 'today' ? <StudentToday browserProgress={browserProgress} flippedWords={flippedWords} g4L3Available={g4L3Available} locale={locale} novaCapabilities={novaCapabilities} novaCourseHref={novaCourseHref} onFlipWord={flipWord} onOpenWords={() => openScreen('words')} progress={progress} /> : null}
          {screen === 'practice' ? <PracticeScreen locale={locale} /> : null}
          {screen === 'words' ? <WordsScreen designerToolsVisible={designerToolsVisible} flippedWords={flippedWords} locale={locale} onFlipWord={flipWord} /> : null}
          {screen === 'lessons' ? <LessonsScreen availableLessons={availableLessons} locale={locale} sharedLessons={sharedLessons} /> : null}
          {role === 'teacher' && <>
            <div hidden={screen !== 'class' && screen !== 'studio'}>
              <TeacherClassScreen locale={locale} showStudio={screen === 'studio'}
                onMastery={() => openScreen('class')} onPlan={() => openScreen('prep')} />
            </div>
            <div hidden={screen !== 'prep'}><TeacherPrepScreen locale={locale} /></div>
          </>}
          {designerToolsVisible && screen === 'notes' ? <DesignNotesScreen locale={locale} migrationStatusAvailable={migrationStatusAvailable} /> : null}
          <span className={styles.srOnly}>Browser progress: {progress.percent}% · current section {currentSection.code}</span>
        </main>
      </div>
    </div>
  </div>;
}

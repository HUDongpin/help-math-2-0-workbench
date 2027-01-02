'use client';

import {ArrowRight, BookOpen, Check, ChevronRight, CircleCheck, LockKeyhole, Play, X} from 'lucide-react';
import {useRef, useState, type ReactNode} from 'react';

import {Link} from '@/i18n/navigation';
import type {QuizAttempt, QuizScore} from '@helpmath/demos/quiz-record';
import type {G4L3Locale} from '@/lib/g4-l3-lesson-navigation';
import {practiceSet, problemTitle, type PracticeGrade} from '@/lib/practice-bank';
import {gradeLessonKey, type LastLesson, type LessonProgress} from '@/lib/last-lesson';
import {LEARNING_SECTIONS, WORDS_G4_L3} from '@/lib/learning-platform-sample-data';
import {dailyProblem, type PracticeMode} from '@/lib/student-practice';

import type {useDailyMath} from './student-practice';
import {SnowlineArt, SnowlineBadge} from './student-snowline-art';
import styles from './student-snowline.module.css';

/** Title and link of the open lesson that home shows. */
export interface HomeLesson {
  /** “Grade 4”, or the topic of a lesson shared by Grades 6–8. */
  readonly group: string;
  readonly href: string;
  readonly number: number;
  readonly title: string;
}
export interface HomeQuiz {
  readonly finished?: QuizScore;
  /** Started and not finished. */
  readonly open?: Pick<QuizAttempt, 'answered' | 'total'>;
}

function lessonSteps(lesson: LastLesson | null) {
  let firstPage = 1;
  return (lesson?.sections ?? []).map((section, position) => {
    const index = LEARNING_SECTIONS.findIndex(step => step.code === section.code);
    const step = {
      ...section,
      badge: index,
      firstPage,
      index: position,
      label: LEARNING_SECTIONS[index]?.kid ?? [section.en, section.es] as const,
      order: position + 1,
    };
    firstPage += section.pages.length;
    return step;
  });
}

type Panel = number | 'stickers' | 'progress';

export function SnowlineHome({
  daily, demo, guest, lastLesson, lesson, locale, nova, onLessons, onPractice, onWords, practiceGrade, progress, quiz,
}: {
  daily: ReturnType<typeof useDailyMath>;
  demo: boolean;
  guest: boolean;
  lastLesson: LastLesson | null;
  lesson: HomeLesson | null;
  locale: G4L3Locale;
  nova: ReactNode;
  onLessons: () => void;
  onPractice: (mode: PracticeMode) => void;
  onWords: () => void;
  practiceGrade: PracticeGrade;
  progress: LessonProgress | null;
  quiz: HomeQuiz | null;
}) {
  const es = locale === 'es';
  const t = (en: string, spanish: string) => es ? spanish : en;
  const dialog = useRef<HTMLDialogElement>(null);
  const [panel, setPanel] = useState<Panel>('progress');
  const href = lesson?.href;
  const pages = lastLesson?.sections.flatMap(section => section.pages) ?? [];
  const page = Math.max(0, pages.indexOf(progress?.current ?? '')) + 1;
  const total = pages.length;
  const reviewed = progress?.reviewed ?? new Set<string>();
  const steps = lessonSteps(lastLesson).map(step => {
    const count = step.pages.filter(id => reviewed.has(id)).length;
    const active = page >= step.firstPage && page < step.firstPage + step.pages.length;
    return {...step, count, done: count === step.pages.length, active};
  });
  const belowZero = lastLesson?.key === gradeLessonKey(4, 3);
  const wordCount = belowZero ? WORDS_G4_L3.length : lastLesson?.words.length ?? 0;
  const stepNow = steps.find(step => step.active)?.label[es ? 1 : 0];
  const quizText = quiz && [
    quiz.open && t(`${quiz.open.answered} of ${quiz.open.total} questions answered`,
      `${quiz.open.answered} de ${quiz.open.total} preguntas contestadas`),
    quiz.finished && (quiz.open
      ? t(`Last score: ${quiz.finished.correct} of ${quiz.finished.total}`, `Último resultado: ${quiz.finished.correct} de ${quiz.finished.total}`)
      : t(`${quiz.finished.correct} of ${quiz.finished.total} correct`, `${quiz.finished.correct} de ${quiz.finished.total} correctas`)),
  ].filter(Boolean).join(' · ');
  const selected = typeof panel === 'number' ? steps[panel] : null;
  const stickers = steps.filter(step => step.done).length;
  const dailyTitle = daily.day === undefined ? null : problemTitle(dailyProblem(daily.day, practiceSet(practiceGrade)));
  const pageText = t(`Page ${page} of ${total}`, `Página ${page} de ${total}`);
  const progressText = t(`${reviewed.size} of ${total} pages watched`, `${reviewed.size} de ${total} páginas vistas`);
  const resumeText = page > 1 ? t('Continue my lesson', 'Continuar mi lección') : t('Start my lesson', 'Comenzar mi lección');
  const greeting = guest ? t('Let’s explore!', '¡A explorar!') : demo
    ? t('Hi, Maria!', '¡Hola, María!') : page > 1 ? t('Welcome back!', '¡Hola de nuevo!') : t('Let’s learn!', '¡A aprender!');
  const open = (next: Panel) => {
    setPanel(next);
    dialog.current?.showModal();
  };
  function closeThen(action: () => void) {
    dialog.current?.close();
    action();
  }
  const start = href ? <Link className={styles.start} href={href} onClick={() => dialog.current?.close()}>
    <Play aria-hidden="true" fill="currentColor" size={17} />
    {resumeText}<ArrowRight aria-hidden="true" size={20} />
  </Link> : <button type="button" className={styles.start} onClick={() => closeThen(onLessons)}>
    {t('Browse lessons', 'Ver lecciones')}<ArrowRight aria-hidden="true" size={20} />
  </button>;

  return <section className={styles.home} data-workspace-screen="today" aria-labelledby="today-title">
    <div className={styles.hello}>
      <div className={styles.helloText}><SnowlineArt name="sun" className={styles.sun} />{greeting}</div>
      <div className={styles.rewards}>
        <button type="button" onClick={() => onPractice('daily')} title={t('Daily math challenge', 'Reto diario de matemáticas')}>
          <SnowlineArt name="fire" className={styles.reward} />
          {daily.streak === 0 ? t('Start a streak', 'Inicia una racha')
            : daily.streak === 1 ? t('1-day streak', 'Racha de 1 día')
              : t(`${daily.streak}-day streak`, `${daily.streak} días seguidos`)}
        </button>
        <i />
        <button type="button" onClick={() => open('stickers')} aria-haspopup="dialog">
          <SnowlineArt name="star" className={styles.reward} />
          {stickers === 1 ? t('1 sticker', '1 estampa') : t(`${stickers} stickers`, `${stickers} estampas`)}
        </button>
      </div>
    </div>

    <div className={styles.hero}>
      <div className={styles.scene} role="img" aria-label={t('A fox skis by a sign reading −3 °C.', 'Un zorro esquía junto a un letrero que marca −3 °C.')} />
      <div className={styles.copy}>
        <p className={styles.eyebrow}><BookOpen size={17} aria-hidden="true" />{lesson ? <>{lesson.group}<span>·</span>{t('Lesson', 'Lección')} {lesson.number}</> : t('My lesson', 'Mi lección')}</p>
        <h1 id="today-title">{lesson?.title ?? t('Choose a lesson', 'Elige una lección')}</h1>
        <p>{belowZero ? t('What does it mean to be below zero?', '¿Qué significa estar por debajo de cero?')
          : stepNow ? t(`Your step now: ${stepNow}`, `Tu paso ahora: ${stepNow}`) : null}</p>
        <div className={styles.startRow}>{start}
          {href ? <span>{pageText}</span> : <span><LockKeyhole size={16} aria-hidden="true" />{t('Lesson unavailable', 'Lección no disponible')}</span>}
        </div>
      </div>
    </div>

    <section className={styles.pathPanel} aria-labelledby="path-title">
      <div className={styles.pathHeading}>
        <h2 id="path-title">{t('My lesson path', 'Mi recorrido')}</h2>
        <div className={styles.progress}>
          <span>{progressText}</span>
          <progress value={reviewed.size} max={total} aria-label={t('Pages watched in this browser', 'Páginas vistas en este navegador')} />
        </div>
      </div>
      <ol className={styles.path}>
        {steps.map(step => {
          const status = step.active ? t('Current step', 'Paso actual') :
            step.done ? t('Done', 'Terminado') : step.count ? t('In progress', 'En curso') : t('Not started', 'Sin empezar');
          return <li key={step.code} data-reviewed={step.done} data-current={step.active}>
            <button type="button" aria-current={step.active ? 'step' : undefined}
              aria-haspopup="dialog" onClick={() => open(step.index)}
              aria-label={`${t('Step', 'Paso')} ${step.order} · ${step.label[es ? 1 : 0]} · ${status}`}>
              <span className={styles.stop}>
                <SnowlineBadge index={step.badge} className={styles.badge} />
                <span>{step.done ? <Check aria-hidden="true" size={13} strokeWidth={3} /> : step.order}</span>
              </span>
              {step.label[es ? 1 : 0]}
            </button>
          </li>;
        })}
      </ol>
      {quizText && <p className={styles.quiz} data-home-quiz>
        <CircleCheck aria-hidden="true" size={19} /><strong>{t('Final quiz', 'Examen final')}</strong>{quizText}
      </p>}
    </section>

    <div className={styles.shortcuts}>
      <button type="button" className={styles.daily} onClick={() => onPractice('daily')}>
        <SnowlineArt name="practice" className={styles.mini} />
        <span><strong>{t('Daily challenge', 'Reto diario')}</strong>
          <small>{daily.solved ? t('Solved today · Review', 'Resuelto hoy · Repasar')
            : dailyTitle ? dailyTitle[es ? 1 : 0] : t('Try a math story', 'Prueba un problema')}</small></span>
        {daily.solved ? <CircleCheck aria-hidden="true" size={22} /> : <ChevronRight aria-hidden="true" size={19} />}
      </button>
      <button type="button" className={styles.words} onClick={onWords}>
        <SnowlineArt name="words" className={styles.mini} />
        <span><strong>{t('My words', 'Mis palabras')}</strong><small>{wordCount === 0 ? t('Words in my lesson', 'Palabras de mi lección')
            : wordCount === 1 ? t('1 English–Spanish card', '1 tarjeta bilingüe')
              : !belowZero && !lastLesson?.words.some(word => word.es) ? t(`${wordCount} word cards`, `${wordCount} tarjetas`)
                : t(`${wordCount} English–Spanish cards`, `${wordCount} tarjetas bilingües`)}</small></span>
        <ChevronRight aria-hidden="true" size={19} />
      </button>
      <button type="button" className={styles.skills} onClick={() => open('progress')} aria-haspopup="dialog">
        <SnowlineArt name="skills" className={styles.mini} />
        <span><strong>{t('My math powers', 'Mis habilidades')}</strong><small>{t('See my progress', 'Ver mi progreso')}</small></span>
        <ChevronRight aria-hidden="true" size={19} />
      </button>
    </div>
    <div className={styles.foot}>
      <span>{guest ? t('5-minute free preview · Time only counts while a lesson is active.', 'Prueba de 5 minutos · El tiempo solo cuenta durante las lecciones.')
        : t('Lesson progress and streak on this browser', 'Avance y racha de este navegador')}</span>
      {nova}
    </div>

    <dialog className={styles.dialog} ref={dialog} aria-labelledby="snowline-panel-title"
      onClick={event => {if (event.target === event.currentTarget) event.currentTarget.close();}}>
      <div className={styles.dialogBody}>
        <div className={styles.pathHeading}>
          <h2 id="snowline-panel-title">{selected ? selected.label[es ? 1 : 0]
            : panel === 'stickers' ? t('My stickers', 'Mis estampas') : t('My math powers', 'Mis habilidades')}</h2>
          <button className={styles.close} type="button" aria-label={t('Close', 'Cerrar')} onClick={() => dialog.current?.close()}>
            <X aria-hidden="true" size={22} />
          </button>
        </div>
        {selected ? <>
          <div className={styles.stepDetail}>
            <SnowlineBadge index={selected.badge} className={styles.badge} />
            <div>
              <strong>{t('Step', 'Paso')} {selected.order} · {selected.pages.length === 1
                ? t('Page', 'Página') : t('Pages', 'Páginas')} {selected.firstPage}
                {selected.pages.length > 1 && `–${selected.firstPage + selected.pages.length - 1}`}</strong>
              <p>{selected.count} / {selected.pages.length} {t('pages watched', 'páginas vistas')}</p>
              {selected.code === 'FQ' && quizText && <p>{quizText}</p>}
            </div>
          </div>
          <p>{selected.active ? t('You are here.', 'Estás aquí.') : t('Choose this step on the lesson map.', 'Elige este paso en el mapa de la lección.')} {pageText}</p>
          <div className={styles.actions}>
            {selected.code === 'VB' && <button type="button" onClick={() => closeThen(onWords)}>{t('Word cards', 'Tarjetas')}</button>}
            {start}
          </div>
        </> : panel === 'stickers' ? <>
          <p>{t('Watch every page in a step to earn its sticker. In the final quiz, answer every question.', 'Mira todas las páginas de un paso para ganar su estampa. En el examen final, contesta todas las preguntas.')}</p>
          <div className={styles.album}>
            {steps.map(step => <div key={step.code} data-earned={step.done}>
              <SnowlineBadge index={step.badge} className={styles.badge} />
              {step.label[es ? 1 : 0]}
              <small>{step.done ? t('Earned', 'Ganada') : `${step.count} / ${step.pages.length}`}</small>
            </div>)}
          </div>
        </> : <>
          <p>{t('Pages watched in each step. Your quiz score is shown separately.', 'Páginas vistas en cada paso. El resultado del examen aparece aparte.')}</p>
          {quizText && <p><strong>{t('Final quiz', 'Examen final')}:</strong> {quizText}</p>}
          <div className={styles.detailList}>
            {steps.map(step => <div key={step.code}>
              <span>{step.label[es ? 1 : 0]}</span>
              <progress value={step.count} max={step.pages.length} aria-label={step.label[es ? 1 : 0]} />
              <span>{step.count} / {step.pages.length}</span>
            </div>)}
          </div>
          <div className={styles.actions}>
            <button className={styles.start} type="button" onClick={() => closeThen(() => onPractice('stories'))}>
              {t('Go to practice', 'Ir a práctica')} <ArrowRight aria-hidden="true" size={19} />
            </button>
          </div>
        </>}
      </div>
    </dialog>
  </section>;
}

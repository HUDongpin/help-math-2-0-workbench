'use client';

import {ArrowRight, BookOpen, Check, ChevronRight, CircleCheck, LockKeyhole, Play, X} from 'lucide-react';
import {useRef, useState, type ReactNode} from 'react';

import {Link} from '@/i18n/navigation';
import {G4_L3_LESSON, type G4L3Locale} from '@/lib/g4-l3-lesson-navigation';
import type {G4L3WholeLessonProgress} from '@/lib/g4-l3-whole-lesson';
import {g4L3Word} from '@/lib/g4-l3-words';
import {LEARNING_SECTIONS} from '@/lib/learning-platform-sample-data';
import {dailyProblem, PRACTICE_SCENES, type PracticeMode} from '@/lib/student-practice';

import type {useDailyMath} from './student-practice';
import {SnowlineArt, SnowlineBadge} from './student-snowline-art';
import styles from './student-snowline.module.css';

const lessonSteps = G4_L3_LESSON.sections.map((section, index) => ({
  ...section,
  index,
  label: LEARNING_SECTIONS.find(step => step.code === section.code)!.kid,
  pages: G4_L3_LESSON.pages.filter(page => page.sectionCode === section.code),
}));

type Panel = number | 'stickers' | 'progress';

export function SnowlineHome({
  daily, demo, guest, href, locale, nova, onLessons, onPractice, onWords, progress,
}: {
  daily: ReturnType<typeof useDailyMath>;
  demo: boolean;
  guest: boolean;
  href: string | null;
  locale: G4L3Locale;
  nova: ReactNode;
  onLessons: () => void;
  onPractice: (mode: PracticeMode) => void;
  onWords: () => void;
  progress: G4L3WholeLessonProgress | null;
}) {
  const es = locale === 'es';
  const t = (en: string, spanish: string) => es ? spanish : en;
  const dialog = useRef<HTMLDialogElement>(null);
  const [panel, setPanel] = useState<Panel>('progress');
  const current = G4_L3_LESSON.pages.find(page => page.animationId === progress?.currentAnimationId)
    ?? G4_L3_LESSON.pages[0]!;
  const page = current.globalPageOrdinal;
  const total = G4_L3_LESSON.activePageCount;
  const reviewed = new Set(progress?.completedAnimationIds);
  const steps = lessonSteps.map(step => {
    const count = step.pages.filter(p => reviewed.has(p.animationId)).length;
    return {...step, count, done: count === step.pages.length, active: current.sectionCode === step.code};
  });
  const selected = typeof panel === 'number' ? steps[panel] : null;
  const stickers = steps.filter(step => step.done).length;
  const dateScene = daily.day === undefined ? null : PRACTICE_SCENES[dailyProblem(daily.day).scene];
  const pageText = t(`Page ${page} of ${total}`, `Página ${page} de ${total}`);
  const progressText = t(`${reviewed.size} of ${total} pages reviewed`, `${reviewed.size} de ${total} páginas repasadas`);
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
        <p className={styles.eyebrow}><BookOpen size={17} aria-hidden="true" />{t('Grade 4', 'Grado 4')}<span>·</span>{t('Lesson 3', 'Lección 3')}</p>
        {/* Use the bilingual topic word for the Spanish heading, leaving source titles unchanged. */}
        <h1 id="today-title">{es ? g4L3Word('Negative Numbers').es : G4_L3_LESSON.titleEnglish}</h1>
        <p>{t('What does it mean to be below zero?', '¿Qué significa estar por debajo de cero?')}</p>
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
          <progress value={reviewed.size} max={total} aria-label={t('Pages reviewed on this browser', 'Páginas repasadas en este navegador')} />
        </div>
      </div>
      <ol className={styles.path}>
        {steps.map(step => {
          const status = step.active ? t('Current step', 'Paso actual') :
            step.done ? t('Reviewed', 'Repasado') : step.count ? t('In progress', 'En curso') : t('Not reviewed', 'Sin repasar');
          return <li key={step.code} data-reviewed={step.done} data-current={step.active}>
            <button type="button" aria-current={step.active ? 'step' : undefined}
              aria-haspopup="dialog" onClick={() => open(step.index)}
              aria-label={`${t('Step', 'Paso')} ${step.order} · ${step.label[es ? 1 : 0]} · ${status}`}>
              <span className={styles.stop}>
                <SnowlineBadge index={step.index} className={styles.badge} />
                <span>{step.done ? <Check aria-hidden="true" size={13} strokeWidth={3} /> : step.order}</span>
              </span>
              {step.label[es ? 1 : 0]}
            </button>
          </li>;
        })}
      </ol>
    </section>

    <div className={styles.shortcuts}>
      <button type="button" className={styles.daily} onClick={() => onPractice('daily')}>
        <SnowlineArt name="practice" className={styles.mini} />
        <span><strong>{t('Daily challenge', 'Reto diario')}</strong>
          <small>{daily.solved ? t('Solved today · Review', 'Resuelto hoy · Repasar')
            : dateScene ? dateScene.title[es ? 1 : 0] : t('Try a math story', 'Prueba un problema')}</small></span>
        {daily.solved ? <CircleCheck aria-hidden="true" size={22} /> : <ChevronRight aria-hidden="true" size={19} />}
      </button>
      <button type="button" className={styles.words} onClick={onWords}>
        <SnowlineArt name="words" className={styles.mini} />
        <span><strong>{t('My words', 'Mis palabras')}</strong><small>{t('8 English–Spanish cards', '8 tarjetas bilingües')}</small></span>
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
            <SnowlineBadge index={selected.index} className={styles.badge} />
            <div>
              <strong>{t('Step', 'Paso')} {selected.order} · {selected.pages.length === 1
                ? t('Page', 'Página') : t('Pages', 'Páginas')} {selected.pages[0].globalPageOrdinal}
                {selected.pages.length > 1 && `–${selected.pages.at(-1)!.globalPageOrdinal}`}</strong>
              <p>{selected.count} / {selected.pages.length} {t('reviewed', 'repasadas')}</p>
            </div>
          </div>
          <p>{selected.active ? t('You are here.', 'Estás aquí.') : t('Choose this step on the lesson map.', 'Elige este paso en el mapa de la lección.')} {pageText}</p>
          <div className={styles.actions}>
            {selected.code === 'VB' && <button type="button" onClick={() => closeThen(onWords)}>{t('Word cards', 'Tarjetas')}</button>}
            {start}
          </div>
        </> : panel === 'stickers' ? <>
          <p>{t('Review every page in a step to earn its sticker.', 'Repasa todas las páginas de un paso para ganar su estampa.')}</p>
          <div className={styles.album}>
            {steps.map(step => <div key={step.code} data-earned={step.done}>
              <SnowlineBadge index={step.index} className={styles.badge} />
              {step.label[es ? 1 : 0]}
              <small>{step.done ? t('Earned', 'Ganada') : `${step.count} / ${step.pages.length}`}</small>
            </div>)}
          </div>
        </> : <>
          <p>{t('Pages reviewed in each step on this browser.', 'Páginas repasadas en cada paso en este navegador.')}</p>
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

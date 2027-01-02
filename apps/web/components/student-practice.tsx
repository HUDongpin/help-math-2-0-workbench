'use client';

import {
  ArrowLeft, ArrowRight, BookOpen, CalendarCheck, Check, CircleCheck,
  Compass, Lightbulb, MoveHorizontal, RotateCcw, Sparkles,
} from 'lucide-react';
import {useEffect, useRef, useState} from 'react';

import {PracticePicture} from '@/components/practice-picture';
import {ReadAloud} from '@/components/read-aloud';
import type {G4L3Locale} from '@/lib/g4-l3-lesson-navigation';
import {
  answerText, isStory, nextProblem, PRACTICE_GRADES, practiceSet, problemTitle,
  type PracticeGrade, type PracticeProblem,
} from '@/lib/practice-bank';
import {
  dailyProblem, localPracticeDay, PRACTICE_SCENES, readDailyStreak,
  recordDailyCompletion, type DailyStreak, type PracticeMode,
} from '@/lib/student-practice';

import styles from './student-practice.module.css';

const STREAK_KEY = 'helpmath:daily-math-streak:v1';
// Each grade keeps its own answers in this tab.
const activityKey = (grade: PracticeGrade) => `helpmath:practice-tab:v2:${grade}`;
const lineTargets = [-6, 4, -2, 7, -9, 0, 3, -5, 8, -1, 6, -7, 2, -10, 5, -3, 9, -4, 1, -8, 10];

function localStreak(day: number) {
  try {
    return readDailyStreak(localStorage.getItem(STREAK_KEY), day);
  } catch {
    return undefined;
  }
}

/** Only a device-local calendar day and a counter, separate from lesson records. */
export function useDailyMath() {
  const [calendar, setCalendar] = useState<{day: number; streak: DailyStreak | null} | null>(null);
  useEffect(() => {
    let timer: number;
    function refresh() {
      const now = new Date();
      const day = localPracticeDay(now);
      const stored = localStreak(day);
      setCalendar(previous => {
        const memory = previous?.streak;
        const streak = stored === undefined
          ? memory && memory.lastDay >= day - 1 && memory.lastDay <= day ? memory : null
          : stored;
        return {day, streak};
      });
      window.clearTimeout(timer);
      const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
      timer = window.setTimeout(refresh, midnight.getTime() - now.getTime() + 50);
    }
    const sync = (event: StorageEvent) => {
      if (!event.key || event.key === STREAK_KEY) refresh();
    };
    refresh();
    window.addEventListener('focus', refresh);
    window.addEventListener('storage', sync);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('focus', refresh);
      window.removeEventListener('storage', sync);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, []);
  const day = calendar?.day;
  const streak = calendar?.streak;
  return {
    day,
    streak: streak?.days ?? 0,
    solved: Boolean(streak && streak.lastDay === day),
    complete() {
      if (day === undefined) return;
      let stored: string | null = null;
      try {
        stored = localStorage.getItem(STREAK_KEY);
      } catch {
        // The streak in memory still counts if this browser disallows storage.
      }
      // The problem on screen belongs to `day`, even if midnight has just passed.
      const next = recordDailyCompletion(stored, streak ?? null, day, localPracticeDay(new Date()));
      setCalendar({day, streak: next});
      try {
        localStorage.setItem(STREAK_KEY, JSON.stringify(next));
      } catch {
        // Keep the result visible if this browser disallows storage.
      }
    },
  };
}

type Attempt = {id: string; choice: number | null; hint: boolean; neededHelp: boolean};
function fresh(problem: PracticeProblem): Attempt {
  return {id: problem.id, choice: null, hint: false, neededHelp: false};
}
function knownProblem(id: string | undefined, set: readonly PracticeProblem[]) {
  return set.find(item => item.id === id) ?? set[0]!;
}
function restoreAttempt(problem: PracticeProblem, value?: Partial<Attempt>): Attempt {
  if (!value || value.id !== problem.id) return fresh(problem);
  return {
    id: problem.id,
    choice: typeof value.choice === 'number' && problem.choices.includes(value.choice) ? value.choice : null,
    hint: value.hint === true,
    neededHelp: value.neededHelp === true,
  };
}
type LineWork = {index: number; value: number; checked: boolean; side?: 'left' | 'right'};
function initialWork(day: number, set: readonly PracticeProblem[]) {
  return {
    day,
    stories: fresh(set[0]!),
    daily: fresh(dailyProblem(day, set)),
    line: {index: 0, value: 0, checked: false} as LineWork,
  };
}
type Work = ReturnType<typeof initialWork>;

function restoreWork(day: number, grade: PracticeGrade): Work {
  const set = practiceSet(grade);
  const work = initialWork(day, set);
  try {
    const saved = JSON.parse(sessionStorage.getItem(activityKey(grade)) ?? 'null');
    if (saved?.day !== day) return work;
    work.stories = restoreAttempt(knownProblem(saved.stories?.id, set), saved.stories);
    work.daily = restoreAttempt(dailyProblem(day, set), saved.daily);
    const line = saved.line;
    if (Number.isInteger(line?.index) && line.index >= 0 && line.index < lineTargets.length &&
      Number.isInteger(line.value) && Math.abs(line.value) <= 10) {
      work.line = {
        index: line.index, value: line.value, checked: line.checked === true,
        side: line.side === 'left' || line.side === 'right' ? line.side : undefined,
      };
    }
  } catch {
    // Fresh practice is available without storage.
  }
  return work;
}

function numberText(n: number) {
  return String(n).replace('-', '−');
}

function tryAgain(item: PracticeProblem, choice: number, es: boolean) {
  if (!isStory(item)) return item.hint[es ? 1 : 0];
  if (item.skill === 'distance-to-zero') {
    return es ? 'Busca la distancia hasta cero. Cuenta los espacios entre las marcas.'
      : 'Find the distance to zero. Count the spaces between the marks.';
  }
  if (item.skill === 'signed-change') {
    return es ? 'Empieza en el número negativo que ves en el dibujo y sube paso a paso.'
      : 'Start at the negative number in the picture and move up one step at a time.';
  }
  if (choice > 0) {
    return es ? 'Un número positivo está por encima de cero. Mira las marcas bajo cero.'
      : 'A positive number is above zero. Look at the marks below zero.';
  }
  return es ? 'Busca el cero. ¿Cuántos pasos hacia abajo hay que dar?'
    : 'Find zero. How many steps down do you need to go?';
}

type PracticeProps = {
  grade: PracticeGrade;
  onGrade: (grade: PracticeGrade) => void;
  locale: G4L3Locale;
  mode: PracticeMode;
  daily: ReturnType<typeof useDailyMath>;
  onMode: (mode: PracticeMode) => void;
  onWords: () => void;
};

export function StudentPractice(props: PracticeProps) {
  const {locale, daily} = props;
  return <section className={styles.practice} aria-labelledby="practice-title" data-workspace-screen="practice">
    {daily.day === undefined
      ? <h1 id="practice-title">{locale === 'es' ? 'Práctica' : 'Practice'}</h1>
      : <PracticeActivities {...props} day={daily.day} key={`${daily.day}:${props.grade}`} />}
  </section>;
}

function PracticeActivities({grade, locale, mode, daily, onGrade, onMode, onWords, day}: PracticeProps & {day: number}) {
  const es = locale === 'es';
  const t = (en: string, spanish: string) => es ? spanish : en;
  // Mounted only once the browser's local calendar day is known. The current
  // tab can switch language without putting a learner's answers in the URL.
  const [work, setWork] = useState(() => restoreWork(day, grade));
  const heading = useRef<HTMLHeadingElement>(null);
  const feedback = useRef<HTMLDivElement>(null);
  const attempt = mode === 'daily' ? work.daily : work.stories;
  const set = practiceSet(grade);
  const item = knownProblem(attempt.id, set);
  const scene = isStory(item) ? item.scene : null;
  const picture = isStory(item) ? null : item.picture;
  const correct = attempt.choice === item.answer;
  const answered = attempt.choice !== null;
  const line = work.line;
  const target = lineTargets[line.index]!;
  const onLine = mode === 'line';
  const modes = [
    ['stories', Compass, t('Story problems', 'Problemas en contexto')],
    ['daily', CalendarCheck, t('Daily challenge', 'Reto diario')],
    ['line', MoveHorizontal, t('Number line', 'Recta numérica')],
  ] as const;

  function save(next: Work) {
    setWork(next);
    try {
      sessionStorage.setItem(activityKey(grade), JSON.stringify(next));
    } catch {
      // Navigation and feedback keep working in the current view.
    }
  }

  function changeMode(next: PracticeMode) {
    onMode(next);
    heading.current?.focus({preventScroll: true});
    heading.current?.scrollIntoView({block: 'nearest'});
  }

  function updateAttempt(patch: Partial<Attempt>) {
    const key = mode === 'daily' ? 'daily' : 'stories';
    save({...work, [key]: {...attempt, ...patch}});
  }
  function revealFeedback() {
    window.requestAnimationFrame(() => feedback.current?.scrollIntoView({block: 'nearest'}));
  }
  function answer(choice: number) {
    if (choice === item.answer && mode === 'daily') daily.complete();
    updateAttempt({choice, neededHelp: attempt.neededHelp || choice !== item.answer, hint: false});
    revealFeedback();
  }
  function nextStory(next: PracticeProblem) {
    save({...work, stories: fresh(next)});
    changeMode('stories');
  }
  function movePoint(value: number) {
    save({...work, line: {...line, value: Math.min(10, Math.max(-10, value)), checked: false}});
  }

  return <>
    <div className={styles.heading}>
      <div>
        <label className={styles.grade}>{t('Practice for', 'Práctica para')}
          <select onChange={event => onGrade(Number(event.target.value) as PracticeGrade)} value={grade}>
            {PRACTICE_GRADES.map(value => <option key={value} value={value}>
              {value === 6 ? t('Grades 6–8', 'Grados 6 a 8') : `${t('Grade', 'Grado')} ${value}`}
            </option>)}
          </select>
        </label>
        <h1 ref={heading} tabIndex={-1} id="practice-title">
          {onLine ? t(`Where does ${numberText(target)} go?`, `¿Dónde va ${numberText(target)}?`)
            : mode === 'daily' ? t('Daily math challenge', 'Reto diario de matemáticas')
              : t('Practice', 'Práctica')}
        </h1>
      </div>
      <div className={styles.switcher} role="group" aria-label={t('Practice activity', 'Actividad de práctica')}>
        {modes.map(([key, Icon, label]) =>
          <button aria-pressed={key === mode} key={key} type="button" onClick={() => changeMode(key)}>
            {key === 'daily' && daily.solved ? <CircleCheck aria-hidden="true" size={19} /> : <Icon aria-hidden="true" size={19} />}
            {label}
          </button>)}
      </div>
    </div>
    {onLine ? <NumberLine
      es={es} line={line} target={target} onMove={movePoint}
      onCheck={() => {save({...work, line: {...line, checked: true}}); revealFeedback();}}
      onNext={() => {
        save({...work, line: {index: (line.index + 1) % lineTargets.length, value: 0, checked: false}});
        changeMode('line');
      }}
      feedbackRef={feedback} /> :
      <div className={styles.story} data-practice-story={item.id} data-plain={!scene && !picture}>
        {scene && <div role="img" aria-label={PRACTICE_SCENES[scene].alt[es ? 1 : 0]} className={styles.illustration} data-scene={scene} />}
        {picture && <PracticePicture className={styles.illustration} es={es} picture={picture} />}
        <div className={styles.prompt}>
          <span className={styles.tag}>
            {mode === 'daily' ? <CalendarCheck size={18} aria-hidden="true" /> : <Compass size={18} aria-hidden="true" />}
            {mode === 'daily'
              ? daily.solved ? t('Solved today', 'Resuelto hoy') : t('Today’s challenge', 'Reto de hoy')
              : t('Story problem', 'Problema en contexto')}
          </span>
          <h2>{problemTitle(item)[es ? 1 : 0]}</h2>
          <p id="story-prompt">{item.prompt[es ? 1 : 0]}</p>
          <ReadAloud className={styles.listen} key={item.id} label={t('Listen', 'Escuchar')} language={es ? 'es' : 'en'}
            text={`${item.prompt[es ? 1 : 0]} ${item.choices.map(choice => `${answerText(item, choice)}.`).join(' ')}`} />
          <div className={styles.choices} role="group" aria-labelledby="story-prompt">
            {item.choices.map(choice => {
              const selected = choice === attempt.choice;
              return <button key={choice} type="button" aria-pressed={selected} onClick={() => answer(choice)}
                data-state={selected ? correct ? 'correct' : 'retry' : undefined}>
                {answerText(item, choice)}
                {selected && (correct ? <Check size={17} aria-hidden="true" /> : <RotateCcw size={16} aria-hidden="true" />)}
              </button>;
            })}
          </div>
          <div className={styles.row}>
            <button type="button" className={styles.link} aria-expanded={attempt.hint} aria-controls="story-response"
              onClick={() => {
                updateAttempt({hint: !attempt.hint, neededHelp: attempt.neededHelp || !correct});
                if (!attempt.hint) revealFeedback();
              }}>
              <Lightbulb aria-hidden="true" size={19} />
              {correct ? (attempt.hint ? t('Got it', 'Entendido') : t('Why?', '¿Por qué?'))
                : attempt.hint ? t('Hide hint', 'Ocultar pista') : t('Show hint', 'Ver pista')}
            </button>
            {(answered || attempt.hint) &&
              <button type="button" className={styles.link} onClick={() => updateAttempt({...fresh(item), neededHelp: attempt.neededHelp})}>
                <RotateCcw aria-hidden="true" size={17} />{t('Reset', 'Reiniciar')}
              </button>}
          </div>
        </div>
        <div ref={feedback} id="story-response" role="status" className={styles.response} data-correct={correct}>
          {(answered || attempt.hint) && <>
            {correct ? <CircleCheck aria-hidden="true" size={21} /> : <Lightbulb aria-hidden="true" size={21} />}
            <div>{correct
              ? <><strong>{t('Exactly!', '¡Exacto!')}</strong>{' '}{attempt.hint
                ? item.explanation[es ? 1 : 0]
                : t(`The answer is ${answerText(item, item.answer)}.`, `La respuesta es ${answerText(item, item.answer)}.`)}</>
              : <>{answered && <strong>{t('Try again. ', 'Inténtalo de nuevo. ')}</strong>}
                {attempt.hint || attempt.choice === null ? item.hint[es ? 1 : 0] : tryAgain(item, attempt.choice, es)}</>}
            </div>
          </>}
        </div>
      </div>}
    <div className={styles.tools}>
      <button className={styles.link} type="button" onClick={onWords}>
        <BookOpen aria-hidden="true" size={20} />{t('Open my word bank', 'Abrir mi banco de palabras')}
      </button>
      {onLine
        ? target === 0
          ? <p>{t('0 is the boundary between positive and negative numbers.', 'El 0 separa los números positivos y negativos.')}</p>
          : <LineSentence es={es} side={line.side} target={target} onSide={side => save({...work, line: {...line, side}})} />
        : correct ? <button className={styles.primary} type="button"
          onClick={() => nextStory(nextProblem(set, item, attempt.neededHelp))}>
          <Sparkles aria-hidden="true" size={19} />{attempt.neededHelp
            ? t('Practice the same skill', 'Practicar la misma habilidad')
            : t('Try another story', 'Probar otro problema')}
          <ArrowRight aria-hidden="true" size={19} />
        </button>
          : mode === 'stories' ? <button type="button" className={styles.link}
            onClick={() => nextStory(set[(set.indexOf(item) + 1) % set.length]!)}>
            {t('Next story', 'Otro problema')}<ArrowRight aria-hidden="true" size={19} />
          </button> : <p>{t('A new problem every day.', 'Un problema nuevo cada día.')}</p>}
    </div>
  </>;
}

/** “−6 is to the (left / right) of zero.” */
function LineSentence({es, side, target, onSide}: {
  es: boolean;
  side: LineWork['side'];
  target: number;
  onSide: (side: 'left' | 'right') => void;
}) {
  const answer = target < 0 ? 'left' : 'right';
  const names = {left: es ? 'izquierda' : 'left', right: es ? 'derecha' : 'right'};
  return <div className={styles.sentence} role="group" aria-label={es ? 'Completa la oración' : 'Complete the sentence'}>
    <span>{numberText(target)} {es ? 'está a la' : 'is to the'}</span>
    {(['left', 'right'] as const).map(value => <button aria-pressed={side === value} key={value} type="button"
      data-state={side === value ? value === answer ? 'correct' : 'retry' : undefined} onClick={() => onSide(value)}>
      {names[value]}{side === value && (value === answer ? <Check aria-hidden="true" size={16} /> : <RotateCcw aria-hidden="true" size={15} />)}
    </button>)}
    <span>{es ? 'del cero.' : 'of zero.'}</span>
    <strong role="status">{side && (side === answer ? (es ? '¡Correcto!' : 'Correct!') : (es ? 'Inténtalo de nuevo.' : 'Try again.'))}</strong>
  </div>;
}

function NumberLine({es, line, target, onMove, onCheck, onNext, feedbackRef}: {
  es: boolean;
  line: Work['line'];
  target: number;
  onMove: (value: number) => void;
  onCheck: () => void;
  onNext: () => void;
  feedbackRef: React.RefObject<HTMLDivElement | null>;
}) {
  const t = (en: string, spanish: string) => es ? spanish : en;
  const correct = line.value === target;
  const steps = Math.abs(target);
  let clue = t('Count the marks from zero, one at a time.', 'Cuenta las marcas desde cero, una por una.');
  if (target === 0) clue = t('Find the middle mark.', 'Busca la marca del centro.');
  else if (line.value >= 0 && target < 0) clue = t('Zero is the boundary. Negative numbers are to its left.',
    'El cero es la frontera. Los números negativos están a su izquierda.');
  else if (line.value <= 0 && target > 0) clue = t('Positive numbers are to the right of zero.',
    'Los números positivos están a la derecha del cero.');
  const direction = target < 0 ? t('left', 'izquierda') : t('right', 'derecha');
  return <div className={styles.line}>
    <label htmlFor="negative-number-practice">{t('Move the dot. Drag it or use the arrows.',
      'Mueve el punto. Arrástralo o usa las flechas.')}</label>
    <div className={styles.scale}>
      <output htmlFor="negative-number-practice" style={{left: `${(line.value + 10) * 5}%`}}>{numberText(line.value)}</output>
      <div className={styles.ticks} aria-hidden="true">
        {Array.from({length: 21}, (_, i) => <i key={i}>{i % 5 === 0 && <b>{numberText(i - 10)}</b>}</i>)}
      </div>
      <input id="negative-number-practice" type="range" min={-10} max={10} step={1}
        onChange={event => onMove(Number(event.target.value))} value={line.value} />
    </div>
    <div className={styles.lineButtons}>
      <button type="button" aria-label={t('One step left', 'Un paso a la izquierda')}
        onClick={() => onMove(line.value - 1)} disabled={line.value === -10}><ArrowLeft aria-hidden="true" size={20} /></button>
      <button type="button" aria-label={t('One step right', 'Un paso a la derecha')}
        onClick={() => onMove(line.value + 1)} disabled={line.value === 10}><ArrowRight aria-hidden="true" size={20} /></button>
      <button type="button" className={styles.primary} onClick={onCheck}><Check aria-hidden="true" size={19} />{t('Check it', 'Comprobar')}</button>
    </div>
    <div role="status" ref={feedbackRef} className={styles.response} data-correct={correct}>
      {line.checked && <div>
        <strong>{correct ? t("That's it!", '¡Eso es!') : t('Try again.', 'Inténtalo de nuevo.')}</strong>{' '}
        <span>{correct
          ? target === 0 ? t('Zero is at the center.', 'El cero está en el centro.')
            : t(`${numberText(target)} is ${steps} steps to the ${direction} of zero.`,
              `${numberText(target)} está a ${steps} pasos a la ${direction} del cero.`)
          : clue}</span>
      </div>}
    </div>
    <button type="button" onClick={onNext} className={styles.link}>
      {t('Next number', 'Otro número')}<ArrowRight size={19} aria-hidden="true" />
    </button>
  </div>;
}

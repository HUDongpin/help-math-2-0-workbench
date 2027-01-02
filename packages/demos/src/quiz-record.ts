'use client';
import {createContext, useContext, useEffect, useReducer, useRef} from 'react';

/**
 * Final Quiz answers and scores, kept only in this browser. Renderers mount
 * again whenever a student leaves the page, so the answers live here.
 * Nothing is sent anywhere, and no name or account is stored.
 */
export interface QuizScore {
  readonly correct: number;
  readonly total: number;
}
export interface QuizAttempt extends QuizScore {
  readonly answered: number;
  readonly seed: number;
  /** Runtime replay count when saved; a later Replay starts a new attempt. */
  readonly replay: number;
  /** The answer actions, in order. The quiz's own reducer checks each one. */
  readonly actions: readonly QuizAction[];
}
export interface QuizRecord {
  readonly version: 1;
  /** When an answer was last given, in milliseconds. */
  readonly at: number;
  /** The unfinished or finished attempt now on the quiz page. */
  readonly attempt?: QuizAttempt;
  /** The last quiz the student finished. Replay keeps it. */
  readonly finished?: QuizScore;
}
type QuizAction = Readonly<{type: string}>;

const MAX_ACTIONS = 200;
const storageKey = (animationId: string) => `helpmath:quiz:v1:${animationId}`;
const count = (value: unknown, max: number): value is number =>
  Number.isSafeInteger(value) && (value as number) >= 0 && (value as number) <= max;
const isScore = (value: unknown): value is QuizScore => {
  const score = value as QuizScore | null;
  return typeof score === 'object' && score !== null && count(score.total, 100) && score.total > 0 &&
    count(score.correct, score.total);
};

export function parseQuizRecord(serialized: string | null): QuizRecord | null {
  if (!serialized) return null;
  try {
    const value = JSON.parse(serialized);
    if (value?.version !== 1 || !count(value.at, Number.MAX_SAFE_INTEGER)) return null;
    const attempt = value.attempt;
    const validAttempt = isScore(attempt) && count((attempt as QuizAttempt).answered, attempt.total) &&
      attempt.correct <= (attempt as QuizAttempt).answered &&
      Number.isSafeInteger((attempt as QuizAttempt).seed) && Number.isSafeInteger((attempt as QuizAttempt).replay) &&
      Array.isArray((attempt as QuizAttempt).actions) && (attempt as QuizAttempt).actions.length <= MAX_ACTIONS &&
      (attempt as QuizAttempt).actions.every(action => typeof action?.type === 'string');
    return {
      version: 1,
      at: value.at,
      ...(validAttempt ? {attempt: attempt as QuizAttempt} : {}),
      ...(isScore(value.finished) ? {finished: {correct: value.finished.correct, total: value.finished.total}} : {}),
    };
  } catch {
    return null;
  }
}

export function readQuizRecord(animationId: string): QuizRecord | null {
  try {
    return parseQuizRecord(window.localStorage.getItem(storageKey(animationId)));
  } catch {
    return null;
  }
}

function writeQuizRecord(animationId: string, record: Omit<QuizRecord, 'version' | 'at'>) {
  try {
    if (!record.attempt && !record.finished) window.localStorage.removeItem(storageKey(animationId));
    else window.localStorage.setItem(storageKey(animationId), JSON.stringify({version: 1, at: Date.now(), ...record}));
  } catch {
    // The quiz still works for this visit when the browser blocks storage.
  }
}

// Quizzes on screen now, and quizzes finished during this visit. The second
// set keeps the result when the browser blocks storage.
const openQuizzes = new Map<string, number>();
const finishedQuizzes = new Set<string>();
const FINISHED_EVENT = 'helpmath:quiz-finished';

/** True while a quiz is on screen and the student has never answered all of it. */
export function quizNeedsAnswers(animationId: string): boolean {
  return openQuizzes.has(animationId) && !finishedQuizzes.has(animationId) && !readQuizRecord(animationId)?.finished;
}

/** Calls back when the student answers the last question of this quiz. */
export function useQuizFinished(animationId: string, onFinished: () => void) {
  const latest = useRef(onFinished);
  useEffect(() => {
    latest.current = onFinished;
  }, [onFinished]);
  useEffect(() => {
    const finish = (event: Event) => {
      if ((event as CustomEvent<string>).detail === animationId) latest.current();
    };
    window.addEventListener(FINISHED_EVENT, finish);
    return () => window.removeEventListener(FINISHED_EVENT, finish);
  }, [animationId]);
}

/** Restarting a lesson clears its quiz answers and scores too. */
export function clearQuizRecords(animationIds: readonly string[]) {
  for (const id of animationIds) {
    finishedQuizzes.delete(id);
    writeQuizRecord(id, {});
  }
}

/** The lesson's Replay starts a quiz again. The last finished score stays. */
export function clearQuizAttempt(animationId: string) {
  const record = readQuizRecord(animationId);
  if (record?.attempt) writeQuizRecord(animationId, {finished: record.finished});
}

/** For quizzes whose own program keeps the answers: store only a finished score. */
export function recordFinishedQuiz(animationId: string, score: QuizScore) {
  if (isScore(score)) writeQuizRecord(animationId, {finished: score});
}

export interface SavedQuiz<State, Action extends QuizAction> {
  readonly animationId: string;
  readonly create: (seed: number) => State;
  readonly reduce: (state: State, action: Action) => State;
  /** Action types that give an answer. Review browsing is not saved. */
  readonly answers: readonly Action['type'][];
  readonly progress: (state: State) => QuizScore & Readonly<{answered: number}>;
}
interface Session<State, Action> {
  readonly actions: readonly Action[];
  readonly seed: number;
  readonly state: State;
}

export function startQuiz<State, Action extends QuizAction>(
  quiz: SavedQuiz<State, Action>, seed: number, replay: number, saved: QuizAttempt | undefined,
): Session<State, Action> {
  // The runtime counts replays from zero on each visit. Zero means the student
  // came back; any other unmatched number means they chose Replay.
  if (saved && (replay === 0 || replay === saved.replay)) {
    try {
      const actions = saved.actions as readonly Action[];
      if (!actions.every(action => quiz.answers.includes(action.type))) throw new Error('Unknown quiz answer');
      const state = actions.reduce(quiz.reduce, quiz.create(saved.seed));
      const now = quiz.progress(state);
      if (now.answered === saved.answered && now.correct === saved.correct && now.total === saved.total) {
        return {actions, seed: saved.seed, state};
      }
    } catch {
      // An older or damaged attempt starts again instead of stopping the quiz.
    }
  }
  return {actions: [], seed, state: quiz.create(seed)};
}

const QuizPreviewContext = createContext(false);
/**
 * Set to true around a teacher preview. Its quizzes work as usual but never
 * read or change the answers a student saved in the same browser.
 */
export const QuizPreviewProvider = QuizPreviewContext.Provider;

/** `useReducer` for a quiz that keeps its answers when the student leaves the page. */
export function useSavedQuiz<State, Action extends QuizAction>(
  quiz: SavedQuiz<State, Action>,
  {seed, replay = 0, enabled: requested = true}: Readonly<{seed: number; replay?: number; enabled?: boolean}>,
): readonly [State, (action: Action) => void] {
  const preview = useContext(QuizPreviewContext);
  const enabled = requested && !preview;
  type Step = {restart: number} | {action: Action};
  const [session, send] = useReducer(
    (current: Session<State, Action>, step: Step): Session<State, Action> => {
      if ('restart' in step) return {actions: [], seed: step.restart, state: quiz.create(step.restart)};
      const state = quiz.reduce(current.state, step.action);
      if (state === current.state) return current;
      const keep = quiz.answers.includes(step.action.type) && current.actions.length < MAX_ACTIONS;
      return {...current, state, actions: keep ? [...current.actions, step.action] : current.actions};
    },
    undefined,
    () => startQuiz(quiz, seed, replay, enabled ? readQuizRecord(quiz.animationId)?.attempt : undefined),
  );

  const attemptKey = `${replay}:${seed}`;
  const lastAttemptKey = useRef(attemptKey);
  useEffect(() => {
    if (lastAttemptKey.current === attemptKey) return;
    lastAttemptKey.current = attemptKey;
    send({restart: seed});
  }, [attemptKey, seed]);

  const id = quiz.animationId;
  useEffect(() => {
    if (!enabled) return;
    openQuizzes.set(id, (openQuizzes.get(id) ?? 0) + 1);
    return () => {
      const left = openQuizzes.get(id)! - 1;
      if (left > 0) openQuizzes.set(id, left);
      else openQuizzes.delete(id);
    };
  }, [enabled, id]);

  const {actions, state, seed: sessionSeed} = session;
  useEffect(() => {
    if (!enabled) return;
    const before = readQuizRecord(quiz.animationId);
    const {answered, correct, total} = quiz.progress(state);
    const attempt = actions.length
      ? {answered, correct, total, seed: sessionSeed, replay, actions} : undefined;
    if (JSON.stringify(before?.attempt) === JSON.stringify(attempt)) return;
    writeQuizRecord(quiz.animationId, {
      attempt,
      finished: attempt && answered === total ? {correct, total} : before?.finished,
    });
    if (attempt && answered === total) {
      finishedQuizzes.add(quiz.animationId);
      window.dispatchEvent(new CustomEvent(FINISHED_EVENT, {detail: quiz.animationId}));
    }
  }, [actions, enabled, quiz, replay, sessionSeed, state]);

  return [
    state,
    action => send(action.type === 'reset' || action.type === 'replay' ? {restart: seed} : {action}),
  ];
}

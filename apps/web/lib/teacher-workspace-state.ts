import {z} from 'zod';

import {LEARNING_SECTIONS, NOVA_CONTROL_SAMPLE, TEACHER_ATTENTION_SAMPLE, WORDS_G4_L3} from './learning-platform-sample-data';

/**
 * The demo teacher's own choices, kept in this browser so they survive a
 * change of screen or language and a reload. Nothing is sent to a server.
 * A real version belongs in the teacher's account.
 */
export const TEACHER_WORKSPACE_STORAGE_KEY = 'helpmath:teacher-workspace-demo:v1';

export type TeacherWorkspace = Readonly<{
  /** Names of the sample students whose check-in is reviewed. */
  reviewed: readonly string[];
  /** Section codes in the lesson plan. */
  steps: readonly string[];
  /** English words to pre-teach. */
  words: readonly string[];
  /** Nova Tutor preview controls that are on, by English title. */
  nova: readonly string[];
}>;

const known = {
  reviewed: TEACHER_ATTENTION_SAMPLE.map(({name}) => name as string),
  steps: LEARNING_SECTIONS.map(({code}) => code as string),
  words: WORDS_G4_L3.map(({en}) => en as string),
  nova: NOVA_CONTROL_SAMPLE.map(({title}) => title[0] as string),
};

export const TEACHER_WORKSPACE_DEFAULT: TeacherWorkspace = {
  reviewed: [],
  steps: ['VB', 'IN', 'TI'],
  words: ['Number Line', 'Positive Numbers', 'Negative Numbers'],
  nova: NOVA_CONTROL_SAMPLE.filter(({enabled}) => enabled).map(({title}) => title[0]),
};

const saved = z.object({
  reviewed: z.array(z.string()),
  steps: z.array(z.string()),
  words: z.array(z.string()),
  nova: z.array(z.string()),
}).partial();

/** Unknown and repeated entries are dropped; anything unreadable is the default. */
export function parseTeacherWorkspace(raw: string | null): TeacherWorkspace {
  if (raw === null) return TEACHER_WORKSPACE_DEFAULT;
  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    return TEACHER_WORKSPACE_DEFAULT;
  }
  const parsed = saved.safeParse(value);
  if (!parsed.success) return TEACHER_WORKSPACE_DEFAULT;
  const keep = (key: keyof TeacherWorkspace) => {
    const entries = parsed.data[key];
    return entries
      ? known[key].filter((entry) => entries.includes(entry))
      : TEACHER_WORKSPACE_DEFAULT[key];
  };
  return {reviewed: keep('reviewed'), steps: keep('steps'), words: keep('words'), nova: keep('nova')};
}

const listeners = new Set<() => void>();
let cachedRaw: string | null = null;
let cached = TEACHER_WORKSPACE_DEFAULT;
/** Set only when this browser refuses storage, so choices last until reload. */
let memory: string | null = null;

export function readTeacherWorkspace(): TeacherWorkspace {
  let raw = memory;
  if (raw === null) {
    try {
      raw = window.localStorage.getItem(TEACHER_WORKSPACE_STORAGE_KEY);
    } catch {
      // Storage is blocked: show the defaults.
    }
  }
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    cached = parseTeacherWorkspace(raw);
  }
  return cached;
}

export const readTeacherWorkspaceOnServer = () => TEACHER_WORKSPACE_DEFAULT;

export function subscribeTeacherWorkspace(listener: () => void) {
  listeners.add(listener);
  window.addEventListener('storage', listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', listener);
  };
}

/** Adds the entry to one list, or removes it when it is already there. */
export function toggleTeacherWorkspace(key: keyof TeacherWorkspace, entry: string) {
  const current = readTeacherWorkspace();
  const entries = current[key];
  const raw = JSON.stringify({
    ...current,
    [key]: entries.includes(entry) ? entries.filter((item) => item !== entry) : [...entries, entry],
  });
  try {
    window.localStorage.setItem(TEACHER_WORKSPACE_STORAGE_KEY, raw);
    memory = null;
  } catch {
    memory = raw;
  }
  listeners.forEach((listener) => listener());
}

// The Texas version remounts the console on every screen change, so the open
// check-in is remembered here. It starts at the first student after a reload.
let lastCheckIn = 0;
export const readLastCheckIn = () => lastCheckIn;
export function keepLastCheckIn(index: number) {
  lastCheckIn = index;
}

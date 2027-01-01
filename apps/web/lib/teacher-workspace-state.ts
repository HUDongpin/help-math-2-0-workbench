import {z} from 'zod';

import {NOVA_CONTROL_SAMPLE} from './learning-platform-sample-data';

/**
 * The demo teacher's own choices, kept in this browser so they survive a
 * change of screen or language and a reload. Nothing is sent to a server.
 * A real version belongs in the teacher's account.
 */
export const TEACHER_WORKSPACE_STORAGE_KEY = 'helpmath:teacher-workspace-demo:v2';

const text = z.string().min(1).max(80);
const list = z.array(text).max(60);
const planSchema = z.object({steps: list, words: list}).partial();
const classSchema = z.object({
  /** Names of students whose check-in is reviewed. */
  reviewed: list,
  /** Nova Tutor preview controls that are on, by English title. */
  nova: list,
  /** The lesson being planned, such as "4-3", and its date. */
  lesson: text,
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  /** Steps and words chosen for each lesson. */
  plans: z.record(text, planSchema),
}).partial();
const savedSchema = z.object({
  classId: text.optional(),
  classes: z.record(text, classSchema),
});

export type TeacherPlan = z.infer<typeof planSchema>;
export type TeacherClassChoices = z.infer<typeof classSchema>;
export type TeacherWorkspace = z.infer<typeof savedSchema>;

export const TEACHER_WORKSPACE_DEFAULT: TeacherWorkspace = {classes: {}};
export const NOVA_DEFAULT: readonly string[] =
  NOVA_CONTROL_SAMPLE.filter(({enabled}) => enabled).map(({title}) => title[0]);

/** Anything unreadable is the default instead of a broken page. */
export function parseTeacherWorkspace(raw: string | null): TeacherWorkspace {
  if (raw === null) return TEACHER_WORKSPACE_DEFAULT;
  try {
    const parsed = savedSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : TEACHER_WORKSPACE_DEFAULT;
  } catch {
    return TEACHER_WORKSPACE_DEFAULT;
  }
}

/** Adds the entry, or removes it when it is already there. */
export const toggled = (entries: readonly string[], entry: string) =>
  entries.includes(entry) ? entries.filter((item) => item !== entry) : [...entries, entry];

const isoDate = (date: Date) => [
  date.getFullYear(),
  String(date.getMonth() + 1).padStart(2, '0'),
  String(date.getDate()).padStart(2, '0'),
].join('-');

export const today = () => isoDate(new Date());

/** The next weekday after the date. School holidays are not known here. */
export function nextSchoolDay(date: string) {
  const [year, month, day] = date.split('-').map(Number);
  const next = new Date(year, month - 1, day);
  do next.setDate(next.getDate() + 1);
  while (next.getDay() === 0 || next.getDay() === 6);
  return isoDate(next);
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

function write(next: TeacherWorkspace) {
  const raw = JSON.stringify(next);
  try {
    window.localStorage.setItem(TEACHER_WORKSPACE_STORAGE_KEY, raw);
    memory = null;
  } catch {
    memory = raw;
  }
  listeners.forEach((listener) => listener());
}

export const selectTeacherClass = (classId: string) => write({...readTeacherWorkspace(), classId});

export function saveClassChoices(classId: string, change: TeacherClassChoices) {
  const current = readTeacherWorkspace();
  write({...current, classes: {...current.classes, [classId]: {...current.classes[classId], ...change}}});
}

export function savePlan(classId: string, lesson: string, change: TeacherPlan) {
  const plans = readTeacherWorkspace().classes[classId]?.plans ?? {};
  saveClassChoices(classId, {plans: {...plans, [lesson]: {...plans[lesson], ...change}}});
}

// The Texas version remounts the console on every screen change, so the open
// check-in is remembered here. It starts at the first student after a reload.
let lastCheckIn = {classId: '', index: 0};
export const readLastCheckIn = (classId: string) =>
  lastCheckIn.classId === classId ? lastCheckIn.index : 0;
export function keepLastCheckIn(classId: string, index: number) {
  lastCheckIn = {classId, index};
}

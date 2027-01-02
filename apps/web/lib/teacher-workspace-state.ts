import {NOVA_CONTROL_SAMPLE} from './learning-platform-sample-data';
import {readTeacherWorkspaceText, writeTeacherWorkspaceText} from './teacher-workspace-storage';

export {
  clearStudentNotes, subscribeTeacherWorkspace, TEACHER_WORKSPACE_STORAGE_KEY,
} from './teacher-workspace-storage';

export const NOTE_LENGTH = 500;
const MAX_NOTES = 20;

export type StudentNote = {id: string; date: string; text: string};
export type TeacherPlan = {steps?: string[]; words?: string[]};
export type TeacherClassChoices = {
  /** Names of students whose check-in is reviewed. */
  reviewed?: string[];
  /** Nova Tutor preview controls that are on, by English title. */
  nova?: string[];
  /** The lesson being planned, such as "4-3", and its date. */
  lesson?: string;
  date?: string;
  /** Steps and words chosen for each lesson. */
  plans?: Record<string, TeacherPlan>;
  /** The class's Texas TEKS path. */
  teks?: string;
  /** The teacher's notes about each student, newest first. */
  notes?: Record<string, StudentNote[]>;
};
/**
 * The demo teacher's own choices, kept in this browser so they survive a
 * change of screen or language and a reload. Nothing is sent to a server.
 * A real version belongs in the teacher's account.
 */
export type TeacherWorkspace = {classId?: string; classes: Record<string, TeacherClassChoices>};

// The home page carries this file, so saved choices are checked by hand instead
// of bringing in the schema library. Each reader returns a clean copy or throws.
type Reader<T> = (value: unknown) => T;
function fail(): never {
  throw new Error('Unreadable saved choices');
}
const textOf = (max: number): Reader<string> => (value) =>
  typeof value === 'string' && value.length >= 1 && value.length <= max ? value : fail();
const text = textOf(80);
const day: Reader<string> = (value) =>
  typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/u.test(value) ? value : fail();
const listOf = <T>(read: Reader<T>, max: number): Reader<T[]> => (value) =>
  Array.isArray(value) && value.length <= max ? value.map(read) : fail();
const entries = (value: unknown) =>
  typeof value === 'object' && value !== null && !Array.isArray(value) ? Object.entries(value) : fail();
const recordOf = <T>(read: Reader<T>): Reader<Record<string, T>> => (value) =>
  Object.fromEntries(entries(value).map(([key, item]) => [text(key), read(item)]));
/** Known fields only. A missing field is left out. */
const fieldsOf = <T extends object>(readers: {[K in keyof T]-?: Reader<NonNullable<T[K]>>}): Reader<Partial<T>> =>
  (value) => Object.fromEntries(entries(value).flatMap(([key, item]) =>
    Object.hasOwn(readers, key) && item !== undefined ? [[key, readers[key as keyof T](item)]] : [])) as Partial<T>;

const list = listOf(text, 60);
const noteFields = fieldsOf<StudentNote>({id: text, date: day, text: textOf(NOTE_LENGTH)});
const note: Reader<StudentNote> = (value) => {
  const {id, date, text: words} = noteFields(value);
  return id && date && words ? {id, date, text: words} : fail();
};
const savedFields = fieldsOf<TeacherWorkspace>({
  classId: text,
  classes: recordOf(fieldsOf<TeacherClassChoices>({
    reviewed: list, nova: list, lesson: text, date: day,
    plans: recordOf(fieldsOf<TeacherPlan>({steps: list, words: list})),
    teks: text, notes: recordOf(listOf(note, MAX_NOTES)),
  })),
});

export const TEACHER_WORKSPACE_DEFAULT: TeacherWorkspace = {classes: {}};
export const NOVA_DEFAULT: readonly string[] =
  NOVA_CONTROL_SAMPLE.filter(({enabled}) => enabled).map(({title}) => title[0]);

/** Anything unreadable is the default instead of a broken page. */
export function parseTeacherWorkspace(raw: string | null): TeacherWorkspace {
  if (raw === null) return TEACHER_WORKSPACE_DEFAULT;
  try {
    const {classes, ...rest} = savedFields(JSON.parse(raw));
    return classes ? {...rest, classes} : TEACHER_WORKSPACE_DEFAULT;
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

/** That many days earlier, moved back to Friday when it falls on a weekend. */
export function dayBefore(date: string, days: number) {
  const [year, month, day] = date.split('-').map(Number);
  const earlier = new Date(year, month - 1, day - days);
  while (earlier.getDay() === 0 || earlier.getDay() === 6) earlier.setDate(earlier.getDate() - 1);
  return isoDate(earlier);
}

export const formatDate = (date: string, locale: 'en' | 'es', options: Intl.DateTimeFormatOptions) => {
  const [year, month, day] = date.split('-').map(Number);
  return new Intl.DateTimeFormat(locale === 'es' ? 'es-US' : 'en-US', options).format(new Date(year, month - 1, day));
};

let cachedRaw: string | null = null;
let cached = TEACHER_WORKSPACE_DEFAULT;

export function readTeacherWorkspace(): TeacherWorkspace {
  const raw = readTeacherWorkspaceText();
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    cached = parseTeacherWorkspace(raw);
  }
  return cached;
}

export const readTeacherWorkspaceOnServer = () => TEACHER_WORKSPACE_DEFAULT;

const write = (next: TeacherWorkspace) => writeTeacherWorkspaceText(JSON.stringify(next));

export const selectTeacherClass = (classId: string) => write({...readTeacherWorkspace(), classId});

export function saveClassChoices(classId: string, change: TeacherClassChoices) {
  const current = readTeacherWorkspace();
  write({...current, classes: {...current.classes, [classId]: {...current.classes[classId], ...change}}});
}

export function savePlan(classId: string, lesson: string, change: TeacherPlan) {
  const plans = readTeacherWorkspace().classes[classId]?.plans ?? {};
  saveClassChoices(classId, {plans: {...plans, [lesson]: {...plans[lesson], ...change}}});
}

function saveNotes(classId: string, student: string, change: (notes: readonly StudentNote[]) => StudentNote[]) {
  const notes = readTeacherWorkspace().classes[classId]?.notes ?? {};
  saveClassChoices(classId, {notes: {...notes, [student]: change(notes[student] ?? [])}});
}

export function addStudentNote(classId: string, student: string, value: string) {
  const note = value.trim().slice(0, NOTE_LENGTH);
  if (!note) return;
  saveNotes(classId, student, (notes) =>
    [{id: `${Date.now()}-${notes.length}`, date: today(), text: note}, ...notes].slice(0, MAX_NOTES));
}

export const removeStudentNote = (classId: string, student: string, id: string) =>
  saveNotes(classId, student, (notes) => notes.filter((note) => note.id !== id));

// The Texas version remounts the console on every screen change, so the open
// check-in is remembered here. It starts at the first student after a reload.
let lastCheckIn = {classId: '', index: 0};
export const readLastCheckIn = (classId: string) =>
  lastCheckIn.classId === classId ? lastCheckIn.index : 0;
export function keepLastCheckIn(classId: string, index: number) {
  lastCheckIn = {classId, index};
}

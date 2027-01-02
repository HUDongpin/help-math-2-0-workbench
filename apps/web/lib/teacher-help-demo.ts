/**
 * "Ask my teacher" for the local investor demo. Requests stay in this browser:
 * nothing is sent to a server, a teacher or Nova's provider. A real version
 * needs accounts, class lists and privacy approval first.
 */
export const TEACHER_HELP_STORAGE_KEY = 'helpmath:teacher-help-demo:v1';
export const TEACHER_HELP_NOTE_CHARACTERS = 300;
/** The made-up student who is signed in during the demo. */
export const TEACHER_HELP_DEMO_STUDENT = 'Ana R.';
const MAX_REQUESTS = 30;

export type TeacherHelpRequest = {
  id: string;
  student: string;
  locale: 'en' | 'es';
  grade: number;
  lesson: number;
  section: string;
  page: string;
  question: string;
  answer: string;
  note: string;
  sentAt: number | null;
  helped: boolean;
  unclear: boolean;
};

const text = (min: number, max: number) => (value: unknown) =>
  typeof value === 'string' && value.length >= min && value.length <= max;
const whole = (min: number, max: number) => (value: unknown) =>
  Number.isSafeInteger(value) && Number(value) >= min && Number(value) <= max;
const flag = (value: unknown) => typeof value === 'boolean';

// Every lesson page carries this file, so it checks saved requests by hand
// instead of bringing in the schema library.
const FIELDS: Record<keyof TeacherHelpRequest, (value: unknown) => boolean> = {
  id: text(1, 60),
  student: text(1, 40),
  locale: (value) => value === 'en' || value === 'es',
  grade: whole(1, 12),
  lesson: whole(1, 100),
  section: text(0, 80),
  page: text(0, 180),
  question: text(1, 1_200),
  answer: text(1, 12_000),
  note: text(0, TEACHER_HELP_NOTE_CHARACTERS),
  sentAt: (value) => value === null || whole(0, Number.MAX_SAFE_INTEGER)(value),
  helped: flag,
  unclear: flag,
};

/** Exactly these fields, each with a usable value. */
function isRequest(value: unknown): value is TeacherHelpRequest {
  if (typeof value !== 'object' || value === null) return false;
  const row = value as Record<string, unknown>;
  const names = Object.keys(FIELDS) as (keyof TeacherHelpRequest)[];
  return Object.keys(row).length === names.length && names.every((name) => FIELDS[name](row[name]));
}

export type NewTeacherHelpRequest =
  Omit<TeacherHelpRequest, 'id' | 'sentAt' | 'helped' | 'unclear'>;

/** Made-up examples, so the teacher's list is never empty in a demo. */
export const TEACHER_HELP_EXAMPLES: readonly TeacherHelpRequest[] = [
  {
    id: 'example-diego',
    student: 'Diego M.',
    locale: 'es',
    grade: 4,
    lesson: 10,
    section: 'Important Words',
    page: 'Length/Width Practice',
    question: '¿Qué significa “width”?',
    answer: '**Width** significa **ancho**. En un rectángulo de 6 cm por 3 cm, el ancho puede ser el lado de 3 cm.',
    note: 'No sé cuál lado es el ancho.',
    sentAt: null,
    helped: false,
    unclear: false,
  },
  {
    id: 'example-grace',
    student: 'Grace W.',
    locale: 'en',
    grade: 5,
    lesson: 3,
    section: 'Learn It',
    page: 'Exponents',
    question: 'What does 2 to the power of 4 mean?',
    answer: 'It means **4 groups of 2 multiplied together**, so $2^4 = 16$.',
    note: 'I thought 4 groups of 2 is 8.',
    sentAt: null,
    helped: false,
    unclear: false,
  },
];

/** Anything unreadable falls back to the examples instead of breaking a page. */
export function parseTeacherHelp(raw: string | null): readonly TeacherHelpRequest[] {
  if (raw === null) return TEACHER_HELP_EXAMPLES;
  try {
    const saved: unknown = JSON.parse(raw);
    return Array.isArray(saved) && saved.length <= MAX_REQUESTS && saved.every(isRequest)
      ? saved : TEACHER_HELP_EXAMPLES;
  } catch {
    return TEACHER_HELP_EXAMPLES;
  }
}

export function addTeacherHelp(
  current: readonly TeacherHelpRequest[],
  request: NewTeacherHelpRequest,
  id: string,
  sentAt: number,
): readonly TeacherHelpRequest[] {
  const added = {
    ...request,
    question: request.question.trim(),
    note: request.note.trim(),
    id,
    sentAt,
    helped: false,
    unclear: false,
  };
  if (!isRequest(added)) throw new Error('This request cannot be kept');
  return [added, ...current].slice(0, MAX_REQUESTS);
}

const listeners = new Set<() => void>();
let cachedRaw: string | null | undefined;
let cached: readonly TeacherHelpRequest[] = TEACHER_HELP_EXAMPLES;

export function readTeacherHelp(): readonly TeacherHelpRequest[] {
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(TEACHER_HELP_STORAGE_KEY);
  } catch {
    return cached;
  }
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    cached = parseTeacherHelp(raw);
  }
  return cached;
}

export const readTeacherHelpOnServer = () => TEACHER_HELP_EXAMPLES;

export function subscribeTeacherHelp(listener: () => void) {
  listeners.add(listener);
  // A second window lets one person show the student and teacher side by side.
  window.addEventListener('storage', listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', listener);
  };
}

/** Returns false when this browser cannot keep the change. */
function write(next: readonly TeacherHelpRequest[] | null) {
  try {
    if (next === null) window.localStorage.removeItem(TEACHER_HELP_STORAGE_KEY);
    else window.localStorage.setItem(TEACHER_HELP_STORAGE_KEY, JSON.stringify(next));
  } catch {
    return false;
  }
  listeners.forEach((listener) => listener());
  return true;
}

export function sendTeacherHelp(request: NewTeacherHelpRequest) {
  try {
    return write(addTeacherHelp(readTeacherHelp(), request, crypto.randomUUID(), Date.now()));
  } catch {
    return false;
  }
}

export function updateTeacherHelp(
  id: string,
  change: Partial<Pick<TeacherHelpRequest, 'helped' | 'unclear'>>,
) {
  return write(readTeacherHelp().map((item) => item.id === id ? {...item, ...change} : item));
}

export const resetTeacherHelp = () => write(null);

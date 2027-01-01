/**
 * Practice school sign-in for the local demo. Every person, district and class
 * is made up, and nothing contacts Google, Clever or ClassLink. A real
 * connection needs server-side sign-in, accounts and privacy approval first.
 */
export const SCHOOL_USER_STORAGE_KEY = 'helpmath:school-sign-in-demo:v1';
export const SCHOOL_CLASSES_STORAGE_KEY = 'helpmath:school-classes-demo:v1';

export const SCHOOL_PLATFORMS = [
  // Google's button rules allow "Google" here, not "Google Classroom".
  {id: 'google', name: 'Google', classSource: 'Google Classroom'},
  {id: 'clever', name: 'Clever', classSource: 'Clever'},
  {id: 'classlink', name: 'ClassLink', classSource: 'ClassLink'},
] as const;

export type SchoolPlatform = (typeof SCHOOL_PLATFORMS)[number];
export type SchoolPlatformId = SchoolPlatform['id'];

/** What every platform must give us. Email is left out on purpose. */
export type SchoolUser = Readonly<{
  platform: SchoolPlatformId;
  district: string;
  /** The platform's permanent ID. Unique only inside its platform and district. */
  subject: string;
  /** Comes from the school's record, never from the sign-in window. */
  role: 'student' | 'teacher';
  name: string;
}>;

export const SCHOOL_USERS: readonly SchoolUser[] = SCHOOL_PLATFORMS.flatMap(({id}) => [
  {platform: id, district: 'sample-district', subject: 'teacher-1', role: 'teacher' as const, name: 'M. Rivera'},
  {platform: id, district: 'sample-district', subject: 'student-1', role: 'student' as const, name: 'Ana R.'},
]);

export function schoolPlatform(id: SchoolPlatformId): SchoolPlatform {
  return SCHOOL_PLATFORMS.find((platform) => platform.id === id)!;
}

/** The same subject on another platform or in another district is someone else. */
export function schoolUserKey({platform, district, subject}: SchoolUser) {
  return JSON.stringify([platform, district, subject]);
}

/** Only a key is ever stored, so an edited value cannot change name or role. */
export function findSchoolUser(key: string | null): SchoolUser | null {
  return SCHOOL_USERS.find((user) => schoolUserKey(user) === key) ?? null;
}

export type SchoolClass = Readonly<{
  id: string;
  grade: number;
  name: readonly [english: string, spanish: string];
  period: readonly [english: string, spanish: string];
  students: readonly string[];
}>;

/** Separate from the sample classes, which already have results. */
export const SCHOOL_CLASSES: readonly SchoolClass[] = [
  {
    id: 'period-3',
    grade: 4,
    period: ['Period 3', 'Período 3'],
    name: ['Grade 4 Math, Period 3', 'Matemáticas de 4.º grado, período 3'],
    students: ['Alma V.', 'Ben T.', 'Chloe N.', 'Elena F.', 'Omar H.', 'Ruby K.'],
  },
  {
    id: 'period-5',
    grade: 5,
    period: ['Period 5', 'Período 5'],
    name: ['Grade 5 Math, Period 5', 'Matemáticas de 5.º grado, período 5'],
    students: ['Ivy C.', 'Jonah P.', 'Luz G.', 'Marcus D.', 'Nadia S.'],
  },
];

/** Unknown, repeated or damaged values are dropped. */
export function parseSchoolClasses(raw: string | null): readonly string[] {
  try {
    const saved: unknown = JSON.parse(raw ?? '[]');
    return Array.isArray(saved)
      ? SCHOOL_CLASSES.map(({id}) => id).filter((id) => saved.includes(id))
      : [];
  } catch {
    return [];
  }
}

const classListeners = new Set<() => void>();
/** Used when this browser refuses storage: the list lasts until the page closes. */
let classMemory: string | null = null;

/** The raw value, so a component can tell when the list has changed. */
export function readSchoolClassesRaw() {
  try {
    return classMemory ?? window.sessionStorage.getItem(SCHOOL_CLASSES_STORAGE_KEY);
  } catch {
    return classMemory;
  }
}

export function subscribeSchoolClasses(listener: () => void) {
  classListeners.add(listener);
  return () => {
    classListeners.delete(listener);
  };
}

export function saveSchoolClasses(ids: readonly string[]) {
  const raw = JSON.stringify(ids);
  try {
    window.sessionStorage.setItem(SCHOOL_CLASSES_STORAGE_KEY, raw);
    classMemory = null;
  } catch {
    classMemory = raw;
  }
  classListeners.forEach((listener) => listener());
}

/** Shared computers: nothing from the last person's school stays behind. */
export function clearSchoolClasses() {
  classMemory = null;
  try {
    window.sessionStorage.removeItem(SCHOOL_CLASSES_STORAGE_KEY);
  } catch {
    // Nothing was stored.
  }
  classListeners.forEach((listener) => listener());
}

import {SCHOOL_USERS, schoolPlatform, schoolUserKey, type SchoolUser} from './school-sign-in-demo';

/**
 * Whose saved Texas work this is. Every signed-in student is made up: these
 * are the local practice sign-ins, never a real account.
 */
export type TexasLearner = Readonly<{id: string; name: readonly [english: string, spanish: string]}>;

/** Work saved before anyone signed in keeps its original place. */
export const GUEST_LEARNER: TexasLearner = {id: '', name: ['Not signed in', 'Sin iniciar sesión']};
export const PRACTICE_LEARNER: TexasLearner = {id: 'practice-student', name: ['Demo student', 'Estudiante de prueba']};
/** A teacher trying a lesson must not change a student's work. */
export const TEACHER_PREVIEW: TexasLearner = {id: 'teacher-preview', name: ['Teacher preview', 'Vista docente']};

const schoolLearner = (user: SchoolUser): TexasLearner => {
  const label = `${user.name} · ${schoolPlatform(user.platform).name}`;
  // The same subject on another platform or in another district is someone else.
  return {id: schoolUserKey(user).replace(/[^a-z0-9]+/gi, '_'), name: [label, label]};
};

/** Everyone whose work a signed-in practice teacher may open. */
export const TEXAS_LEARNERS: readonly TexasLearner[] = [
  PRACTICE_LEARNER,
  ...SCHOOL_USERS.filter(({role}) => role === 'student').map(schoolLearner),
  GUEST_LEARNER,
];

export type PracticeAccount = Readonly<{role: 'student' | 'teacher' | null; schoolUser: SchoolUser | null}> | null;

/** Whose work a lesson saves. */
export function lessonLearner(account: PracticeAccount): TexasLearner {
  if (!account?.role) return GUEST_LEARNER;
  if (account.role === 'teacher') return TEACHER_PREVIEW;
  return account.schoolUser ? schoolLearner(account.schoolUser) : PRACTICE_LEARNER;
}

/** An unknown or edited choice opens the demo student. */
export const viewedLearner = (id: string | null) =>
  TEXAS_LEARNERS.find((learner) => learner.id === id) ?? PRACTICE_LEARNER;

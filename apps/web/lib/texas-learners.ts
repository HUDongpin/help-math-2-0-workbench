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

/** Everyone whose work a signed-in practice teacher may open. */
export const TEXAS_LEARNERS: readonly TexasLearner[] = [PRACTICE_LEARNER, GUEST_LEARNER];

/** Whose work a lesson saves. */
export function lessonLearner(role: 'student' | 'teacher' | null | undefined): TexasLearner {
  return role === 'teacher' ? TEACHER_PREVIEW : role === 'student' ? PRACTICE_LEARNER : GUEST_LEARNER;
}

/** An unknown or edited choice opens the demo student. */
export const viewedLearner = (id: string | null) =>
  TEXAS_LEARNERS.find((learner) => learner.id === id) ?? PRACTICE_LEARNER;

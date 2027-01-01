import type {ClassStudent} from './teacher-class-sample';

/** Order of `values` in the sample roster. */
export const SKILL = {numberLine: 0, negativeNumbers: 1} as const;

export type MasteryLevel = 'starting' | 'developing' | 'strong';

export function masteryLevel(value: number): MasteryLevel {
  return value >= 0.8 ? 'strong' : value >= 0.5 ? 'developing' : 'starting';
}

export const percent = (value: number) => `${Math.round(value * 100)}%`;

/** Every class total on the Teacher Console comes from the listed students. */
export function summarizeClass(roster: readonly ClassStudent[]) {
  const count = (test: (student: ClassStudent) => boolean) => roster.filter(test).length;
  const sum = (value: (student: ClassStudent) => number) =>
    roster.reduce((total, student) => total + value(student), 0);
  const startingNegatives = (student: ClassStudent) =>
    masteryLevel(student.values[SKILL.negativeNumbers]) === 'starting';
  return {
    students: roster.length,
    englishLearners: count((student) => student.englishLearner),
    working: count((student) => student.working),
    negativeNumbers: roster.length
      ? sum((student) => student.values[SKILL.negativeNumbers]) / roster.length : 0,
    questions: sum((student) => student.questions[0]),
    spanishQuestions: sum((student) => student.questions[1]),
    strongNumberLine: count((student) => masteryLevel(student.values[SKILL.numberLine]) === 'strong'),
    startingNegatives: count(startingNegatives),
    startingEnglishLearners: count((student) => student.englishLearner && startingNegatives(student)),
  };
}

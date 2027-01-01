import type {ClassStudent} from './teacher-class-sample';

export type MasteryLevel = 'starting' | 'developing' | 'strong';

export function masteryLevel(value: number): MasteryLevel {
  return value >= 0.8 ? 'strong' : value >= 0.5 ? 'developing' : 'starting';
}

export const percent = (value: number) => `${Math.round(value * 100)}%`;

/** Every class total on the Teacher Console comes from the listed students. */
export function summarizeClass(roster: readonly ClassStudent[], focus: number) {
  const count = (test: (student: ClassStudent) => boolean) => roster.filter(test).length;
  const sum = (value: (student: ClassStudent) => number) =>
    roster.reduce((total, student) => total + value(student), 0);
  const startingFocus = (student: ClassStudent) => masteryLevel(student.values[focus]) === 'starting';
  return {
    students: roster.length,
    englishLearners: count((student) => student.englishLearner),
    working: count((student) => student.working),
    focusMastery: roster.length ? sum((student) => student.values[focus]) / roster.length : 0,
    questions: sum((student) => student.questions[0]),
    spanishQuestions: sum((student) => student.questions[1]),
    strongFirstSkill: count((student) => masteryLevel(student.values[0]) === 'strong'),
    startingFocus: count(startingFocus),
    startingEnglishLearners: count((student) => student.englishLearner && startingFocus(student)),
  };
}

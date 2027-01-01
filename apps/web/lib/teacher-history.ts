import type {ClassStudent, TeacherClass} from './teacher-class-sample';
import {dayBefore} from './teacher-workspace-state';

type Pair = readonly [english: string, spanish: string];

/** One answer that explains why a check-in was suggested. */
export type WorkSample = Readonly<{question: Pair; answer: Pair; correct: string}>;

/** Made up, like the students. Each one matches the reason on the check-in. */
const WORK_SAMPLES: Readonly<Record<string, WorkSample | undefined>> = {
  'Hugo S.': {
    question: ['Start at 0. Move down 3. Where are you?', 'Empieza en 0. Baja 3. ¿Dónde estás?'],
    answer: ['3', '3'],
    correct: '−3',
  },
  'Diego M.': {
    question: ['Write the number that is 4 below zero.', 'Escribe el número que está 4 bajo cero.'],
    answer: ['4', '4'],
    correct: '−4',
  },
  'Farah K.': {
    question: [
      'It was 5° in the morning. By night, the temperature had dropped 7°. What was the temperature at night?',
      'Por la mañana hacía 5°. Al llegar la noche, la temperatura había bajado 7°. ¿Qué temperatura hacía por la noche?',
    ],
    answer: ['No answer', 'Sin respuesta'],
    correct: '−2°',
  },
  'Grace W.': {
    question: ['What comes next? 3, 1, −1, …', '¿Qué número sigue? 3, 1, −1, …'],
    answer: ['−2', '−2'],
    correct: '−3',
  },
  'Nora B.': {question: ['−4 + (−3) = ?', '−4 + (−3) = ?'], answer: ['7', '7'], correct: '−7'},
  'Mateo R.': {
    question: ['What is the opposite of 5?', '¿Cuál es el opuesto de 5?'],
    answer: ['5', '5'],
    correct: '−5',
  },
  'Theo K.': {question: ['−6 − 2 = ?', '−6 − 2 = ?'], answer: ['−4', '−4'], correct: '−8'},
};

/** How much mastery rose in three weeks, from student to student. */
const GROWTH = [0.12, 0.08, 0.15, 0.05, 0.1];
const WEEKS = [3, 2, 1, 0];
/** Skills that have not changed, where a check-in says so. */
const NO_CHANGE: Readonly<Record<string, number | undefined>> = {'Grace W.': 3};

/**
 * Three weeks of made-up results that end at the mastery shown on the class
 * board. Dates count back from today, so the demo does not go out of date.
 */
export function studentHistory(current: TeacherClass, student: ClassStudent, today: string) {
  const growth = GROWTH[current.students.indexOf(student.name) % GROWTH.length];
  const score = (daysAgo: number, step: string, skill: number, total: number) =>
    ({date: dayBefore(today, daysAgo), step, correct: Math.round(student.values[skill] * total), total});
  return {
    weeks: WEEKS.map((week) => ({
      date: dayBefore(today, week * 7),
      values: student.values.map((value, skill) => NO_CHANGE[student.name] === skill
        ? value
        : Math.max(0, Math.round((value - growth * week / 3) * 100) / 100)),
    })),
    work: [
      score(0, 'TS', 4, 5),
      score(2, 'TI', current.results?.focus ?? 0, 8),
      score(6, 'IN', 0, 6),
    ],
    sample: WORK_SAMPLES[student.name] ?? null,
  };
}

export type StudentHistory = ReturnType<typeof studentHistory>;

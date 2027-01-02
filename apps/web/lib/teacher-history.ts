import type {ClassStudent, TeacherClass} from './teacher-class-sample';
import {dayBefore} from './teacher-workspace-state';

type Pair = readonly [english: string, spanish: string];

/** One answer that explains why a check-in was suggested. */
export type WorkSample = Readonly<{question: Pair; answer: Pair; correct: string}>;

/** Made up, like the students. Each one matches the reason on the check-in. */
const WORK_SAMPLES: Readonly<Record<string, WorkSample | undefined>> = {
  'Hugo S.': {
    question: ['A rectangle is 5 cm long and 3 cm wide. What is its area?', 'Un rectángulo mide 5 cm de largo y 3 cm de ancho. ¿Cuál es su área?'],
    answer: ['16 cm', '16 cm'],
    correct: '15 cm²',
  },
  'Diego M.': {
    question: ['The length is 7 cm and the width is 2 cm. What is the perimeter of the rectangle?', 'El largo es 7 cm y el ancho es 2 cm. ¿Cuál es el perímetro del rectángulo?'],
    answer: ['14 cm', '14 cm'],
    correct: '18 cm',
  },
  'Farah K.': {
    question: [
      'A rectangular garden is 6 meters long and 4 meters wide. The owner wants to put a fence all the way around it. How many meters of fence are needed?',
      'Un jardín rectangular mide 6 metros de largo y 4 metros de ancho. La dueña quiere poner una cerca alrededor. ¿Cuántos metros de cerca se necesitan?',
    ],
    answer: ['No answer', 'Sin respuesta'],
    correct: '20 m',
  },
  'Grace W.': {
    question: [
      'A shape is split into a 4 × 2 rectangle and a 3 × 2 rectangle. What is its total area in square units?',
      'Una figura se divide en un rectángulo de 4 × 2 y otro de 3 × 2. ¿Cuál es su área total en unidades cuadradas?',
    ],
    answer: ['8', '8'],
    correct: '14',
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

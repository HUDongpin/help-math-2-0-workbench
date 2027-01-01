import type {TeacherRosterSampleItem} from './learning-platform-sample-data';

/**
 * The full made-up demo class. The first eight students keep the names, EL
 * marks and values of the preserved design prototype; the rest complete the
 * class of 24, so every total on the Teacher Console can be counted from it.
 */
export type ClassStudent = TeacherRosterSampleItem & Readonly<{
  /** Working in HELP Math now. */
  working: boolean;
  /** Nova Tutor questions this week: all, then those asked in Spanish. */
  questions: readonly [total: number, spanish: number];
}>;

export const TEACHER_CLASS: readonly ClassStudent[] = [
  {name: 'Ana R.', englishLearner: true, working: true, questions: [3, 2], values: [0.94, 0.71, 0.83, 0.55, 0.62]},
  {name: 'Brian O.', englishLearner: false, working: true, questions: [1, 0], values: [0.88, 0.62, 0.79, 0.44, 0.51]},
  {name: 'Carmen L.', englishLearner: true, working: true, questions: [1, 0], values: [0.97, 0.91, 0.95, 0.81, 0.77]},
  {name: 'Diego M.', englishLearner: true, working: true, questions: [5, 4], values: [0.52, 0.28, 0.44, 0.19, 0.23]},
  {name: 'Emily T.', englishLearner: false, working: true, questions: [1, 0], values: [0.91, 0.84, 0.88, 0.72, 0.69]},
  {name: 'Farah K.', englishLearner: true, working: false, questions: [2, 0], values: [0.66, 0.39, 0.58, 0.31, 0.34]},
  {name: 'Grace W.', englishLearner: false, working: true, questions: [3, 0], values: [0.79, 0.55, 0.71, 0.48, 0.44]},
  {name: 'Hugo S.', englishLearner: true, working: true, questions: [4, 2], values: [0.41, 0.22, 0.36, 0.17, 0.15]},
  {name: 'Isla P.', englishLearner: false, working: true, questions: [1, 0], values: [0.86, 0.68, 0.81, 0.57, 0.60]},
  {name: 'James D.', englishLearner: false, working: true, questions: [0, 0], values: [0.74, 0.59, 0.70, 0.52, 0.50]},
  {name: 'Kiara B.', englishLearner: false, working: true, questions: [1, 0], values: [0.92, 0.78, 0.86, 0.66, 0.71]},
  {name: 'Lucas M.', englishLearner: false, working: false, questions: [2, 0], values: [0.69, 0.47, 0.64, 0.50, 0.47]},
  {name: 'Mei C.', englishLearner: true, working: true, questions: [1, 0], values: [0.89, 0.74, 0.82, 0.69, 0.55]},
  {name: 'Noah G.', englishLearner: false, working: true, questions: [0, 0], values: [0.77, 0.61, 0.73, 0.54, 0.58]},
  {name: 'Olivia H.', englishLearner: false, working: true, questions: [1, 0], values: [0.95, 0.87, 0.91, 0.79, 0.80]},
  {name: 'Pablo N.', englishLearner: true, working: false, questions: [3, 2], values: [0.63, 0.46, 0.57, 0.41, 0.38]},
  {name: 'Quinn A.', englishLearner: false, working: true, questions: [1, 0], values: [0.81, 0.66, 0.75, 0.60, 0.63]},
  {name: 'Rosa T.', englishLearner: true, working: true, questions: [2, 1], values: [0.72, 0.51, 0.66, 0.49, 0.42]},
  {name: 'Samir J.', englishLearner: true, working: true, questions: [1, 0], values: [0.84, 0.67, 0.78, 0.58, 0.52]},
  {name: 'Tessa W.', englishLearner: false, working: false, questions: [0, 0], values: [0.76, 0.64, 0.69, 0.51, 0.56]},
  {name: 'Uriel C.', englishLearner: true, working: true, questions: [2, 1], values: [0.68, 0.48, 0.61, 0.45, 0.40]},
  {name: 'Valeria S.', englishLearner: true, working: true, questions: [1, 0], values: [0.87, 0.72, 0.84, 0.63, 0.59]},
  {name: 'William F.', englishLearner: false, working: true, questions: [1, 0], values: [0.78, 0.60, 0.72, 0.53, 0.55]},
  {name: 'Xavier L.', englishLearner: false, working: false, questions: [0, 0], values: [0.82, 0.64, 0.77, 0.56, 0.61]},
];

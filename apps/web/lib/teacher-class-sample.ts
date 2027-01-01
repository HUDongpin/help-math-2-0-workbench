import type {TeacherRosterSampleItem} from './learning-platform-sample-data';
import type {SchoolClass} from './school-sign-in-demo';

type Pair = readonly [english: string, spanish: string];

export type ClassStudent = TeacherRosterSampleItem & Readonly<{
  /** Working in HELP Math now. */
  working: boolean;
  /** Nova Tutor questions this week: all, then those asked in Spanish. */
  questions: readonly [total: number, spanish: number];
}>;

/** A small picture beside the question. An `answer` stays hidden at first. */
export type TeachingAid =
  | Readonly<{kind: 'thermometer'}>
  | Readonly<{kind: 'words'; en: string; es: string}>
  | Readonly<{kind: 'listen'}>
  | Readonly<{kind: 'text'; text: string; answer: string}>;

export type CheckIn = Readonly<{
  name: string;
  icon: 'thermometer' | 'language' | 'listen' | 'shapes';
  topic: Pair;
  why: Pair;
  action: Pair;
  question: Pair;
  aid: TeachingAid;
}>;

export type TeacherClass = Readonly<{
  id: string;
  name: Pair;
  /** For "Assign to ...". */
  period: Pair;
  grade: number;
  /** The lesson the class is on, or null when nothing has started. */
  lesson: string | null;
  students: readonly string[];
  results: null | Readonly<{
    question: Pair;
    students: readonly ClassStudent[];
    skills: Readonly<Record<'en' | 'es', readonly [string, string, string, string, string]>>;
    /** Position in `skills` of the lesson's main skill. */
    focus: number;
    checkIns: readonly CheckIn[];
    /** What to do for students starting the main skill, then for its English learners. */
    tips: readonly [Pair, Pair];
  }>;
}>;

/**
 * Both classes are made up. The first eight students of Period 2 keep the
 * names, EL marks and values of the preserved design prototype.
 */
export const PERIOD_2_STUDENTS: readonly ClassStudent[] = [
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

const PERIOD_4_STUDENTS: readonly ClassStudent[] = [
  {name: 'Aisha N.', englishLearner: false, working: true, questions: [1, 0], values: [0.90, 0.78, 0.66, 0.71, 0.60]},
  {name: 'Bruno F.', englishLearner: true, working: true, questions: [2, 1], values: [0.72, 0.55, 0.47, 0.50, 0.44]},
  {name: 'Celia M.', englishLearner: true, working: true, questions: [1, 0], values: [0.88, 0.74, 0.63, 0.68, 0.58]},
  {name: 'Devon W.', englishLearner: false, working: true, questions: [0, 0], values: [0.81, 0.62, 0.54, 0.59, 0.52]},
  {name: 'Elias T.', englishLearner: false, working: false, questions: [1, 0], values: [0.70, 0.58, 0.49, 0.52, 0.50]},
  {name: 'Fiona G.', englishLearner: false, working: true, questions: [1, 0], values: [0.95, 0.88, 0.82, 0.84, 0.79]},
  {name: 'Gabriela S.', englishLearner: true, working: true, questions: [2, 1], values: [0.77, 0.60, 0.51, 0.55, 0.48]},
  {name: 'Henry C.', englishLearner: false, working: true, questions: [0, 0], values: [0.84, 0.69, 0.60, 0.64, 0.57]},
  {name: 'Imani J.', englishLearner: false, working: true, questions: [1, 0], values: [0.91, 0.81, 0.73, 0.76, 0.70]},
  {name: 'Julian P.', englishLearner: true, working: false, questions: [2, 1], values: [0.64, 0.46, 0.38, 0.42, 0.35]},
  {name: 'Katie L.', englishLearner: false, working: true, questions: [0, 0], values: [0.86, 0.71, 0.62, 0.66, 0.61]},
  {name: 'Leila A.', englishLearner: true, working: true, questions: [1, 0], values: [0.79, 0.63, 0.55, 0.57, 0.49]},
  {name: 'Mateo R.', englishLearner: true, working: true, questions: [4, 3], values: [0.43, 0.36, 0.29, 0.33, 0.27]},
  {name: 'Nora B.', englishLearner: false, working: true, questions: [3, 0], values: [0.68, 0.31, 0.34, 0.40, 0.37]},
  {name: 'Owen D.', englishLearner: false, working: false, questions: [0, 0], values: [0.75, 0.57, 0.50, 0.53, 0.51]},
  {name: 'Priya K.', englishLearner: false, working: true, questions: [1, 0], values: [0.93, 0.85, 0.80, 0.82, 0.76]},
  {name: 'Ramon V.', englishLearner: true, working: true, questions: [2, 1], values: [0.69, 0.48, 0.41, 0.45, 0.39]},
  {name: 'Theo K.', englishLearner: false, working: true, questions: [2, 0], values: [0.74, 0.52, 0.25, 0.47, 0.41]},
];

const PERIOD_2_CHECK_INS: readonly CheckIn[] = [
  {
    name: 'Hugo S.',
    icon: 'thermometer',
    topic: ['Negative numbers', 'Números negativos'],
    why: ['Counted up on five negative-number problems.', 'Contó hacia arriba en cinco ejercicios de números negativos.'],
    action: ['Use a thermometer', 'Usar un termómetro'],
    question: [
      'Start at zero. The temperature drops three degrees. Where should the red line stop?',
      'Empieza en cero. La temperatura baja tres grados. ¿Dónde debe terminar la línea roja?',
    ],
    aid: {kind: 'thermometer'},
  },
  {
    name: 'Diego M.',
    icon: 'language',
    topic: ['Vocabulary', 'Vocabulario'],
    why: ['Asked Nova Tutor about “below” four times in Spanish.', 'Preguntó a Nova Tutor cuatro veces en español qué significa “below”.'],
    action: ['Practice “below / bajo”', 'Practicar “below / bajo”'],
    question: [
      'Point to a number below zero. How would you say “below zero” in Spanish?',
      'Señala un número bajo cero. ¿Cómo dirías “bajo cero” en inglés?',
    ],
    aid: {kind: 'words', en: 'below', es: 'bajo'},
  },
  {
    name: 'Farah K.',
    icon: 'listen',
    topic: ['Reading support', 'Apoyo de lectura'],
    why: ['Stopped twice on pages with a lot of text.', 'Se detuvo dos veces en páginas con mucho texto.'],
    action: ['Try “Read it”', 'Probar “Léemelo”'],
    question: [
      'Listen to the question once. What changed about the temperature?',
      'Escucha la pregunta una vez. ¿Qué cambió en la temperatura?',
    ],
    aid: {kind: 'listen'},
  },
  {
    name: 'Grace W.',
    icon: 'shapes',
    topic: ['Patterns', 'Patrones'],
    why: ['No change in mastery after six attempts.', 'El dominio no ha cambiado tras seis intentos.'],
    action: ['Revisit “Play It”', 'Volver a “Juégalo”'],
    question: [
      'Look at 3, 1, −1. What comes next? Show the jump on a number line.',
      'Observa 3, 1, −1. ¿Qué número sigue? Muestra el salto en la recta numérica.',
    ],
    aid: {kind: 'text', text: '3, 1, −1, ?', answer: '3, 1, −1, −3'},
  },
];

const PERIOD_4_CHECK_INS: readonly CheckIn[] = [
  {
    name: 'Nora B.',
    icon: 'shapes',
    topic: ['Add integers', 'Sumar enteros'],
    why: ['Gave a positive sum for two negative numbers four times.', 'Dio una suma positiva para dos números negativos cuatro veces.'],
    action: ['Use integer tiles', 'Usar fichas de enteros'],
    question: [
      'Show −4 with four negative tiles. Add three more negative tiles. What number do you have now?',
      'Muestra −4 con cuatro fichas negativas. Agrega tres fichas negativas más. ¿Qué número tienes ahora?',
    ],
    aid: {kind: 'text', text: '−4 + (−3) = ?', answer: '−4 + (−3) = −7'},
  },
  {
    name: 'Mateo R.',
    icon: 'language',
    topic: ['Vocabulary', 'Vocabulario'],
    why: ['Asked Nova Tutor about “opposite” three times in Spanish.', 'Preguntó a Nova Tutor tres veces en español qué significa “opposite”.'],
    action: ['Practice “opposite / opuesto”', 'Practicar “opposite / opuesto”'],
    question: [
      'Point to 5 on the number line. Where is its opposite? How would you say “opposite” in Spanish?',
      'Señala el 5 en la recta numérica. ¿Dónde está su opuesto? ¿Cómo dirías “opuesto” en inglés?',
    ],
    aid: {kind: 'words', en: 'opposite', es: 'opuesto'},
  },
  {
    name: 'Theo K.',
    icon: 'shapes',
    topic: ['Subtract integers', 'Restar enteros'],
    why: ['Moved the wrong way on the number line in three problems.', 'Se movió en la dirección equivocada en la recta numérica en tres ejercicios.'],
    action: ['Walk the number line', 'Recorrer la recta numérica'],
    question: [
      'Start at −6 and subtract 2. Which way do you move? Where do you stop?',
      'Empieza en −6 y resta 2. ¿Hacia dónde te mueves? ¿Dónde te detienes?',
    ],
    aid: {kind: 'text', text: '−6 − 2 = ?', answer: '−6 − 2 = −8'},
  },
];

export const SAMPLE_CLASSES: readonly [TeacherClass, TeacherClass] = [
  {
    id: 'period-2',
    name: ['Grade 4 Math, Period 2', 'Matemáticas de 4.º grado, período 2'],
    period: ['Period 2', 'Período 2'],
    grade: 4,
    lesson: '4-3',
    students: PERIOD_2_STUDENTS.map(({name}) => name),
    results: {
      question: ['How would you show three degrees below zero?', '¿Cómo representarías tres grados bajo cero?'],
      students: PERIOD_2_STUDENTS,
      skills: {
        en: ['Number line', 'Negative numbers', 'Zero', 'Patterns', 'Word problems'],
        es: ['Recta numérica', 'Números negativos', 'Cero', 'Patrones', 'Problemas verbales'],
      },
      focus: 1,
      checkIns: PERIOD_2_CHECK_INS,
      tips: [
        ['The “Owing” pages in Learn It give more practice.', 'Las páginas “Owing” de Apréndelo dan más práctica.'],
        ['Introduce the word “below” with the thermometer.', 'Enseña la palabra inglesa “below” con el termómetro.'],
      ],
    },
  },
  {
    id: 'period-4',
    name: ['Grade 5 Math, Period 4', 'Matemáticas de 5.º grado, período 4'],
    period: ['Period 4', 'Período 4'],
    grade: 5,
    lesson: '5-5',
    students: PERIOD_4_STUDENTS.map(({name}) => name),
    results: {
      question: ['What happens when you add two negative numbers?', '¿Qué pasa cuando sumas dos números negativos?'],
      students: PERIOD_4_STUDENTS,
      skills: {
        en: ['Opposites', 'Add integers', 'Subtract integers', 'Equations', 'Word problems'],
        es: ['Opuestos', 'Sumar enteros', 'Restar enteros', 'Ecuaciones', 'Problemas verbales'],
      },
      focus: 1,
      checkIns: PERIOD_4_CHECK_INS,
      tips: [
        ['Start with integer tiles before the rule.', 'Empieza con fichas de enteros antes de la regla.'],
        ['Introduce the word “opposite” with a number line.', 'Enseña la palabra inglesa “opposite” con una recta numérica.'],
      ],
    },
  },
];

/** An imported class has names only until its students start a lesson. */
export function importedClass({id, grade, name, period, students}: SchoolClass): TeacherClass {
  return {id, grade, name, period, students, lesson: null, results: null};
}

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
  | Readonly<{kind: 'rectangle'}>
  | Readonly<{kind: 'words'; en: string; es: string}>
  | Readonly<{kind: 'listen'}>
  | Readonly<{kind: 'text'; text: string; answer: string}>;

export type CheckIn = Readonly<{
  name: string;
  icon: 'grid' | 'language' | 'listen' | 'shapes';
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
    icon: 'grid',
    topic: ['Area', 'Área'],
    why: ['Added the sides instead of finding the area in five problems.', 'Sumó los lados en vez de hallar el área en cinco ejercicios.'],
    action: ['Count square units', 'Contar unidades cuadradas'],
    question: [
      'This rectangle is 4 units long and 3 units wide. How many square units cover the inside?',
      'Este rectángulo mide 4 unidades de largo y 3 de ancho. ¿Cuántas unidades cuadradas cubren el interior?',
    ],
    aid: {kind: 'rectangle'},
  },
  {
    name: 'Diego M.',
    icon: 'language',
    topic: ['Vocabulary', 'Vocabulario'],
    why: ['Asked Nova Tutor about “width” four times in Spanish.', 'Preguntó a Nova Tutor cuatro veces en español qué significa “width”.'],
    action: ['Practice “width / ancho”', 'Practicar “width / ancho”'],
    question: [
      'Show me the width of your desk. How would you say “width” in Spanish?',
      'Muéstrame el ancho de tu escritorio. ¿Cómo dirías “ancho” en inglés?',
    ],
    aid: {kind: 'words', en: 'width', es: 'ancho'},
  },
  {
    name: 'Farah K.',
    icon: 'listen',
    topic: ['Reading support', 'Apoyo de lectura'],
    why: ['Stopped twice on pages with a lot of text.', 'Se detuvo dos veces en páginas con mucho texto.'],
    action: ['Try “Read it”', 'Probar “Léemelo”'],
    question: [
      'Listen to the question once. Does it ask for the distance around or the space inside?',
      'Escucha la pregunta una vez. ¿Pide la distancia alrededor o el espacio interior?',
    ],
    aid: {kind: 'listen'},
  },
  {
    name: 'Grace W.',
    icon: 'shapes',
    topic: ['Complex shapes', 'Figuras complejas'],
    why: ['No change in mastery after six attempts.', 'El dominio no ha cambiado tras seis intentos.'],
    action: ['Split the shape', 'Dividir la figura'],
    question: [
      'An L shape is made of a 5 × 2 rectangle and a 3 × 4 rectangle. Draw it. What is the total area?',
      'Una figura en L está formada por un rectángulo de 5 × 2 y otro de 3 × 4. Dibújala. ¿Cuál es el área total?',
    ],
    aid: {kind: 'text', text: '5 × 2 + 3 × 4 = ?', answer: '10 + 12 = 22'},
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
    lesson: '4-10',
    students: PERIOD_2_STUDENTS.map(({name}) => name),
    results: {
      question: [
        'Can two rectangles have the same perimeter but different areas?',
        '¿Pueden dos rectángulos tener el mismo perímetro y áreas diferentes?',
      ],
      students: PERIOD_2_STUDENTS,
      skills: {
        en: ['Length and width', 'Area', 'Perimeter', 'Complex shapes', 'Word problems'],
        es: ['Largo y ancho', 'Área', 'Perímetro', 'Figuras complejas', 'Problemas verbales'],
      },
      focus: 1,
      checkIns: PERIOD_2_CHECK_INS,
      tips: [
        ['The “Area” pages in Learn It give more practice.', 'Las páginas “Área” de Apréndelo dan más práctica.'],
        ['Introduce the word “width” by measuring a real desk.', 'Enseña la palabra inglesa “width” midiendo un escritorio real.'],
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

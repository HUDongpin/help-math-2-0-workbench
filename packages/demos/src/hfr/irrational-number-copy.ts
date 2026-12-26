import type {LessonCaptions} from './instruction-copy';
import type {DisplayObject} from './display';
import type {MathLanguage} from './math-corrections';

const about = {en: '≈', es: '≈'};
const blank = {en: '', es: ''};
const fixedDiameter = {
  en: ['B. The given diameter is 6 units.', 'The number 6 is rational.'],
  es: ['B. El diámetro indicado mide 6 unidades.', 'El número 6 es racional.'],
};
const rationalChoice = {
  en: ['C. A ratio of two integers with a nonzero denominator', 'is rational.'],
  es: ['C. Una razón de dos enteros con denominador distinto de cero', 'es racional.'],
};

export const irrationalNumberCopy: LessonCaptions = {
  'shared-nms002-l12-p002': {
    449: {
      en: ['6 is rational.', ' A ', 'diameter', ' is a ', 'distance', ' through the ', 'center', ' of a ', 'circle.'],
      es: ['6 es racional.', ' El ', 'diámetro', ' es la ', 'distancia', ' que cruza el ', 'centro', ' del ', 'círculo.'],
    },
    462: {
      en: ['6π is irrational.', ' The ', 'circumference', ' is 6π feet for a diameter of 6 feet.'],
      es: ['6π es irracional.', ' La ', 'circunferencia', ' mide 6π pies si el diámetro mide 6 pies.'],
    },
  },
  'shared-nms002-l12-p004': {
    67: {en: ['Values calculated', ' using 3.14 in place of π are ', 'approximations', '.'],
      es: ['Los cálculos', ' que usan 3.14 en lugar de π dan ', 'aproximaciones', '.']},
    '31@58': about, '82@61': about, 83: {en: '18.84 feet', es: '18.84 pies'},
  },
  'shared-nms002-l12-p007': {
    7: {en: ['Irrational numbers cannot be ', 'expressed', ' as a ', 'ratio', ' of two ', 'integers'],
      es: ['Un irracional no se puede ', 'expresar', ' como ', 'razón', ' de dos ', 'enteros']},
    12: {en: ['nor as a ', 'terminating', ' or ', 'repeating decimal', '.'],
      es: ['ni como ', 'decimal finito', ' o ', 'decimal periódico', '.']},
    246: {en: '1.4142136', es: '1.4142136'}, 247: about,
    267: {en: 'Irrational numbers', es: 'Números irracionales'},
  },
  'shared-nms002-l12-p012': {
    7: {en: ['Nonterminating decimals', ' are ', 'decimal expansions', ' that continue'],
      es: ['Decimales no terminantes', ' son ', 'expansiones decimales', ' que continúan']},
    13: {en: ['with or', ' without a repeating pattern', ' all the way to ', 'infinity.'],
      es: ['con o sin', ' un patrón periódico', ' hasta el ', 'infinito.']},
    98: about,
  },
  'shared-nms002-l12-p015': {
    7: {en: ['A', ' square root', ' is one of two equal ', 'factors', ' of a ', 'number', '.'],
      es: ['Una', ' raíz cuadrada', ' es uno de dos ', 'factores', ' iguales de un ', 'número', '.'],
      shift: {es: {3: -55, 4: -44}}},
    13: {en: ['When ', 'multiplied', ' by itself, it ', 'equals', ' the ', 'number', ' under the square ', 'root', '.'],
      es: ['Al ', 'multiplicarla', ' por sí misma, ', 'iguala', ' al ', 'número', ' bajo el signo de ', 'raíz', '.']},
    21: {en: '√36 = 6 because 6 × 6 = 36. The radicand is 36.',
      es: '√36 = 6 porque 6 × 6 = 36. El radicando es 36.'},
  },
  'shared-nms002-l12-p026': {
    36: {en: 'rational', es: 'racionales', width: 94},
    38: {en: 'real', es: 'reales'},
    39: {en: 'whole', es: 'enteros ≥ 0', size: 24},
  },
  'shared-nms002-l12-p027': {
    25: {en: ['Each', ' real number', ' is an ', 'element', ' of at least one ', 'set.', ' Choose the most specific set of'],
      es: ['Cada', ' número real', ' es un ', 'elemento', ' de al menos un ', 'conjunto.', ' Elige el conjunto de']},
    31: {en: ['numbers', ' listed. Drag its name to the Number Set ', 'column', '. Use'],
      es: ['números', ' más específico. Arrastra el nombre a la ', 'columna', '. Usa']},
    34: {en: 'the calculator if needed.', es: 'la calculadora si la necesitas.'},
  },
  'shared-nms002-l12-p036': {
    129: {en: '≈ 1.4142135623731', es: '≈ 1.4142135623731'},
    // The later red highlight is a separate copy of the decimal. Keep a
    // single readable value without overwriting the approximation sign.
    131: blank,
  },
  'shared-nms002-l12-p037': {
    16: {en: '2 ≈', es: '2 ≈'},
    62: {en: '≈ 2.449489742783', es: '≈ 2.449489742783'},
  },
  'shared-nms002-l12-p039': {
    '30@14': about,
    44: {en: '2.718281828459045235360287471352…', es: '2.718281828459045235360287471352…'},
    47: {en: '1.61803398874989484820…', es: '1.61803398874989484820…'},
    52: {en: '1.73205080756887729352744634…', es: '1.73205080756887729352744634…'},
    55: {en: '9.94987437106619954734479821…', es: '9.94987437106619954734479821…'},
  },
  'shared-nms002-l12-p040': {
    55: {en: '6² = 6 × 6 = 36, so √36 = 6', es: '6² = 6 × 6 = 36, así que √36 = 6'},
    59: {en: '3 is a whole number.', es: '3 es un número entero.'},
    60: {en: '1² < 3 < 2²', es: '1² < 3 < 2²'},
    61: {en: '3 is not a perfect square.', es: '3 no es un cuadrado perfecto.'},
    70: {en: '√15 is irrational. If √15/5 were', es: '√15 es irracional. Si √15/5 fuera'},
    71: {en: 'rational, so would 5 × (√15/5) = √15.',
      es: 'racional, 5 × (√15/5) = √15 también lo sería.'},
    84: {en: 'Nonterminating, nonrepeating', es: 'Infinito y no periódico'},
    '85@114': blank,
    '85@120': {en: '3.14', es: '3.14'},
  },
  'shared-nms002-l12-p043': {
    12: {en: ['Select the', ' rational number', ' that lies strictly between 2 and the ', 'irrational number'],
      es: ['Elige el', ' número racional', ' que está estrictamente entre 2 y el ', 'número irracional']},
    17: {en: ['e', '. It is about 2.7183, ', 'rounded', ' to four decimal places.'],
      es: ['e', '. Es 2.7183 al ', 'redondear', ' a cuatro decimales.']},
  },
  'shared-nms002-l12-p044': {
    6: {
      en: ['A finite decimal for an ', 'irrational number', ' gives only an ', 'approximate', ' decimal ', 'value', '.'],
      es: ['Al expresar un ', 'número irracional', ' con decimales finitos, se ', 'aproxima', ' su ', 'valor', '.'],
    },
  },
  'shared-nms002-l12-p049': {
    239: {en: 'is irrational because 35 is not a perfect square.',
      es: 'es irracional porque 35 no es un cuadrado perfecto.'},
  },
  'shared-nms002-l12-p061': {
    111: {en: 'C ≈ 3.14 × 12 ft', es: 'C ≈ 3.14 × 12 pies'},
    112: {en: 'C ≈ 37.68 ft', es: 'C ≈ 37.68 pies'},
    327: {en: 'C ≈ 3.14 × 4 = 12.56', es: 'C ≈ 3.14 × 4 = 12.56'},
    328: {en: 'C = πd. Use π ≈ 3.14, rounded to the nearest hundredth.',
      es: 'C = πd. Usa π ≈ 3.14, redondeado al centésimo más cercano.'},
    '330@13': blank, '330@20': blank, '331@14': blank, '332@15': blank, '332@19': blank,
  },
  'shared-nms002-l12-p062': {
    23: {en: ['Which is an ', 'irrational number', '?'], es: ['¿Cuál es un ', 'número irracional', '?']},
    29: {en: ['a ratio of integers with', 'nonzero denominator'], es: ['una razón de enteros con', 'denominador no nulo']},
    36: {en: ['a diameter of', '6 units'], es: ['un diámetro de', '6 unidades']},
    48: {en: ['Which choice is an', 'irrational number?', ''], es: ['¿Qué opción es un', 'número irracional?', '']},
    95: {en: ['Given a circle,', 'c is its circumference', 'and d is its diameter.', ''],
      es: ['En un círculo,', 'c es la circunferencia', 'y d es el diámetro.', '']},
    96: {en: ['Which value cannot be', 'written as a ratio of', 'two integers?', '', ''],
      es: ['¿Qué valor no puede', 'escribirse como razón', 'de dos enteros?', '', '']},
    101: {en: 'Circumference divided by diameter equals π.', es: 'La circunferencia dividida entre el diámetro es π.'},
    119: fixedDiameter, 133: fixedDiameter,
    120: rationalChoice, 134: rationalChoice,
  },
};

export function drawIrrationalExamples(c: CanvasRenderingContext2D, o: DisplayObject, lang: MathLanguage) {
  const id = o.rtx.page.placement.animationId;
  if (id === 'shared-nms002-l12-p062' && o.parentClip?.charId === 347 && o.charId === 23) {
    c.font = '16px Arial, sans-serif';
    c.fillStyle = '#171717';
    c.fillText(lang === 'es' ? 'c = circunferencia, d = diámetro' : 'c = circumference, d = diameter', 377, 124, 350);
  }
  if (id !== 'shared-nms002-l12-p007' || o.parentClip?.charId !== 268 ||
      o.depth < 105 || o.depth > 120 || o.charId < 249 || o.charId > 263) return false;
  // The original long division of 22 by 7 ran into digits of π. Preserve
  // the source's staged reveals and keep the two expansions on separate lines.
  c.fillStyle = '#111827';
  c.font = '20px Arial, sans-serif';
  if (o.depth === 105) c.fillText('= 3.141592653589793…', 179, 315);
  if (o.depth === 114 && o.charId === 259) {
    c.fillText('22 ÷ 7 = 3.142857142857…', 155, 364);
    c.font = '18px Arial, sans-serif';
    c.fillText(lang === 'es' ? 'En 22/7 se repite 142857. En π no hay período.' :
      'The block 142857 repeats in 22/7. No block repeats forever in π.', 155, 408, 545);
  }
  return true;
}

import type {LessonCaptions} from './instruction-copy';

export const matchDefinitions = {
  en: ['Use each key term once. Read the definition and look at its picture.',
    'Which term best matches both?', 'Drag one term into the space in each row.'],
  es: ['Usa cada término una vez. Lee la definición y mira su dibujo.',
    '¿Qué término corresponde mejor a los dos?', 'Arrastra un término al espacio de cada fila.'],
};

const integerGroup = {
  en: ['the ', 'set', ' containing zero,', 'all positive ', 'natural numbers', 'and the opposites of the', 'counting numbers'],
  es: ['el ', 'conjunto', ' que contiene el cero,', 'todos los ', 'números naturales', 'positivos y los opuestos de los', 'números de contar'],
  shift: {es: {2: 25}},
};
const improper = {
  en: ['A ', 'fraction', ' with a ', 'value', ' ', 'greater', '',
    'than or equal to 1. Its', 'numerator', ' is at least its', 'denominator'],
  es: ['Una ', 'fracción', ' de ', 'valor', ' ', 'mayor', '',
    'o igual que 1. Su', 'numerador', ' es mayor o igual que el', 'denominador'],
};
const atLeastOne = {
  en: ['A fraction with a value', 'of 1 or more.'],
  es: ['Una fracción de valor', 'mayor o igual que 1.'],
};
const inverse = {
  en: ['The ', 'reciprocal', ', or ', 'multiplicative inverse', ', of any nonzero number x is'],
  es: ['El ', 'recíproco', ', o ', 'inverso multiplicativo', ', de todo número x ≠ 0 es'],
};

export const numberExamples: LessonCaptions = {
  'shared-nms002-l01-p006': {
    9: {en: ['Integers are the ', 'set', ' consisting of zero, the positive ', 'natural'],
      es: ['Los enteros son el ', 'conjunto', ' formado por cero, los números ', 'naturales'],
      shift: {es: {2: 42}}},
    14: {en: ['numbers', ' and the opposites of the ', 'counting numbers', '.'],
      es: ['positivos', ' y los opuestos de los ', 'números de contar', '.']},
  },
  'shared-nms002-l01-p007': {
    88: {en: ['Integers', ' are the set consisting of zero, all the positive ', 'natural numbers',
      '(also called ', 'counting numbers', ') and their negatives.'],
      es: ['Los enteros', ' forman el conjunto que incluye el cero, los ', 'números naturales',
        'positivos (los ', 'números de contar', ') y sus opuestos.']},
  },
  'shared-nms002-l01-p012': {
    8: {
      en: ['Integers', ' are the ', 'set', ' containing zero, the positive ', 'natural numbers', ' and'],
      es: ['Los enteros', ' son el ', 'conjunto', ' formado por cero, los ', 'números naturales', ' y'],
      shift: {es: {3: 39}},
    },
    15: {en: ['the opposites of the ', 'counting numbers', '.'],
      es: ['los opuestos de los ', 'números de contar', '.']},
  },
  'shared-nms002-l01-p013': {
    82: {en: ['Integers', ' are the ', 'set', ' consisting of zero, the positive ', 'natural numbers', ' and',
      'the opposites of the ', 'counting numbers', '.'],
      es: ['Los enteros', ' son el ', 'conjunto', ' que incluye el cero, los ', 'números naturales', ' y',
        'los opuestos de los ', 'números de contar', '.'],
      shift: {es: {3: 32}}},
  },
  'shared-nms002-l01-p023': {
    47: {en: 'Temperature at 1 p.m. = 0°F + 6 h × 6°F/h', es: 'Temperatura a la 1 p. m. = 0°F + 6 h × 6°F/h'},
    56: {en: ['Multiplication', ' here uses ', 'addition', ' of equal parts.'],
      es: ['Multiplicar', ' aquí es ', 'sumar', ' partes iguales.'], endInset: 11},
  },
  'shared-nms002-l01-p027': {
    15: matchDefinitions,
    22: integerGroup,
    26: {
      en: ['Integers', ' at the same', 'distance', ' from 0 on a ', 'number',
        'line', ' in opposite ', 'directions', '.'],
      es: ['Enteros', ' a la misma', 'distancia', ' de 0 en la ', 'recta',
        'numérica', ' en ', 'direcciones', ' opuestas.'],
      shift: {es: {6: 36, 7: -27, 8: -32}},
    },
  },
  'shared-nms002-l01-p028': {
    101: {en: ['Integers', ' are the ', 'set', ' consisting of zero, the positive ',
      'natural numbers', ' and the opposites of the ', 'counting numbers', '.'],
      es: ['Los enteros', ' son el ', 'conjunto', ' formado por cero, los ',
        'números naturales', ' y los opuestos de los ', 'números de contar', '.'],
      shift: {es: {3: 44}}},
  },
  'shared-nms002-l02-p043': {55: matchDefinitions},
  'shared-nms002-l02-p047': {
    9: {en: ['Fractions', ' name ', 'parts', ' of a ', 'whole', '. On this ', 'number line', ', the examples lie between',
      'whole', ' numbers 0 and 1. Other fractions can be greater than 1.'],
      es: ['Las fracciones', ' indican ', 'partes', ' de un ', 'todo', '. En la ', 'recta numérica', ', los ejemplos están entre los',
        'enteros', ' 0 y 1. Otras fracciones pueden ser mayores que 1.']},
  },
  'shared-nms002-l03-p019': {
    7: {
      en: ['An', ' improper fraction', ' is a ', 'fraction', ' in which the ', 'numerator', ' is ', 'at least'],
      es: ['Una', ' fracción impropia', ' es una ', 'fracción', ' cuyo ', 'numerador', ' es ', 'mayor o igual que'],
    },
    18: {en: ['its', ' denominator', '.'], es: ['su', ' denominador', '.']},
    23: {en: ['Improper fractions have ', 'values', ' of 1 or more. Here, 3/2 can'],
      es: ['Las fracciones impropias tienen ', 'valores', ' de 1 o más. Aquí 3/2 puede']},
    26: {en: ['be ', 'represented', '', ' by a ', '', 'mixed number', '.'],
      es: ['ser ', 'representado', '', ' por un ', '', 'número mixto', '.']},
  },
  'shared-nms002-l03-p020': {
    101: {en: ['Improper fractions', ' have ', 'values', ' of 1 or more. Here 4/3 can'],
      es: ['Las fracciones impropias', ' tienen ', 'valores', ' de 1 o más. Aquí 4/3 puede']},
    102: {en: ['also be ', 'represented', ' by a ', 'mixed number', '.'],
      es: ['ser ', 'representado', ' por un ', 'número mixto', '.']},
    118: {
      en: ['Look for a numerator greater than or equal to the', 'denominator. For example, 2/2 equals 1.', 'Try again.'],
      es: ['Busca un numerador mayor o igual que el', 'denominador. Por ejemplo, 2/2 vale 1.', 'Inténtalo otra vez.'],
    },
  },
  'shared-nms002-l03-p041': {
    16: {en: ['What is the ', 'least common denominator', ' for'],
      es: ['¿Cuál es el ', 'mínimo común denominador', ' de']},
    17: {en: 'and', es: 'y', shift: {es: {0: 11}}},
  },
  'shared-nms002-l03-p044': {
    58: {en: ['Adding ', 'mixed numbers', ' with ', 'unlike denominators'],
      es: ['Suma de ', 'números mixtos', ' con ', 'distinto denominador']},
  },
  'shared-nms002-l04-p011': {
    6: {en: ['An ', 'improper fraction', ' is a ', 'fraction', ' whose ', 'numerator', ' is at least'],
      es: ['Una ', 'fracción impropia', ' es una ', 'fracción', ' cuyo ', 'numerador', ' es mayor']},
    11: {en: ['its positive ', 'denominator', '.'], es: ['o igual al ', 'denominador', '.']},
    16: {en: ['Fractions like 3/2 with ', 'values greater', ' than one can be ', 'represented', ''],
      es: ['Fracciones como 3/2 de ', 'valor mayor', ' que uno se pueden ', 'representar', '']},
    26: {en: ['as ', 'mixed numbers', '.'], es: ['con ', 'números mixtos', '.']},
  },
  'shared-nms002-l04-p028': {67: improper, 110: atLeastOne},
  'shared-nms002-l05-p014': {8: inverse},
  'shared-nms002-l05-p017': {
    6: {
      en: ['An ', 'improper fraction', ' is a ', 'fraction', ' whose ', 'numerator', ' is at least its',
        'denominator', '. For example, 2/2 = 1.', 'Improper fractions have ', 'values', ' of 1 or more. Here, 3/2 can be',
        'represented', ' by a ', 'mixed number', '.'],
      es: ['Una ', 'fracción impropia', ' es una ', 'fracción', ' cuyo ', 'numerador', ' es mayor o igual al',
        'denominador', '. Por ejemplo, 2/2 = 1.', 'Las fracciones impropias tienen ', 'valores', ' de 1 o más. Aquí 3/2 se puede',
        'representar', ' por un ', 'número mixto', '.'],
    },
  },
  'shared-nms002-l05-p021': {7: inverse},
  'shared-nms002-l05-p033': {68: improper, 117: atLeastOne},
  // This is the fourth box in miniature. The enlarged version already uses 8.
  'shared-nms002-l05-p047': {'169@212': {en: '8', es: '8'}},
  'shared-nms002-l06-p031': {55: matchDefinitions},
  'shared-nms002-l06-p047': {
    16: {
      en: ['Unemployment rates for 1990 through 2004 are ', 'shown', ' in the ', 'table', ' below.',
        'What is the ', 'difference', ' in percentage points between 1992 and 2004?'],
      es: ['Las tasas de desempleo de 1990 a 2004 se ', 'muestran', ' en la ', 'tabla', '.',
        '¿Cuál es la ', 'diferencia', ' en puntos porcentuales entre 1992 y 2004?'],
    },
    123: {en: '7.3 − 5.6 = 1.7', es: '7.3 − 5.6 = 1.7'},
    124: {en: '1.7 percentage points', es: '1.7 puntos porcentuales'},
    138: {en: 'Check by adding each possible difference.', es: 'Comprueba sumando cada diferencia posible.'},
    139: {en: 'Which sum gives 7.3?', es: '¿Qué suma da 7.3?'},
    140: {en: 'A.   5.6 + 0.17 = 5.77', es: 'A.   5.6 + 0.17 = 5.77'},
    141: {en: 'B.   5.6 + 0.2 = 5.8', es: 'B.   5.6 + 0.2 = 5.8'},
    142: {en: '2004 rate = 5.6%', es: 'Tasa de 2004 = 5.6%'},
    144: {en: '', es: ''},
    145: {en: 'C.   5.6 + 1.7 = 7.3', es: 'C.   5.6 + 1.7 = 7.3'},
    146: {en: 'D.   5.6 + 17 = 22.6', es: 'D.   5.6 + 17 = 22.6'},
    147: {en: '1992 rate = 7.3%', es: 'Tasa de 1992 = 7.3%'},
  },
  'shared-nms002-l07-p003': {
    310: {en: '3 cans of water for 1 can of concentrate', es: '3 latas de agua por 1 de concentrado'},
    313: {en: 'Water to concentrate   3 to 1', es: 'Agua a concentrado   3 a 1'},
    322: {en: 'For 3 batches of juice', es: 'Para 3 porciones de la receta'},
    339: {en: '9 cans of water and 3 of concentrate', es: '9 latas de agua y 3 de concentrado'},
  },
  'shared-nms002-l07-p050': {
    94: {en: ['Given', 'Length   100 ft', 'Width   36 ft', 'Scale   1 in to 5 ft'],
      es: ['Datos', 'Largo   100 pies', 'Ancho   36 pies', 'Escala   1 pulg a 5 pies']},
    95: {en: ['Find the length on', 'the drawing at a', 'scale of 1 to 60.'],
      es: ['Halla el largo en', 'el dibujo a escala', 'de 1 a 60.']},
    98: {en: '100 ft × 1 in = 5 ft × x', es: '100 pies × 1 pulg = 5 pies × x'},
  },
};

import {matchDefinitions} from './number-examples';
import type {LessonCaptions} from './instruction-copy';
import type {DisplayObject} from './display';
import type {MathLanguage} from './math-corrections';

const negativeExponent = {
  en: ['A ', 'negative exponent', ' gives the reciprocal power of a nonzero base.'],
  es: ['Un ', 'exponente negativo', ' da la potencia recíproca de una base no nula.'],
};
const reciprocalPowers = {
  en: ['Negative exponents', ' use a ', 'reciprocal', '. For opposite',
    'exponents', ', a⁻ⁿ = 1/aⁿ when a ≠ 0.'],
  es: ['Exponentes negativos', ' usan el ', 'recíproco', '. Para dos',
    'exponentes', ' opuestos, a⁻ⁿ = 1/aⁿ si a ≠ 0.'],
};
const scientific = {
  en: ['Scientific notation', ' writes a nonzero number as the ', 'product', ' of an ', 'integer'],
  es: ['La notación científica', ' expresa un número no nulo como el ', 'producto', ' de un ', 'entero'],
  endInset: 16,
};
const exponential = {
  en: ['Scientific notation is a special form of ', 'exponential', ' notation.'],
  es: ['La notación científica es una forma de notación ', 'exponencial', '.'],
};
const generalForm = {
  en: ['Scientific notation   n × 10ˣ', '', '', '', '', '1 ≤ |n| < 10', 'x is an integer.'],
  es: ['Notación científica   n × 10ˣ', '', '', '', '', '1 ≤ |n| < 10', 'x es un entero.'],
};
const positiveRule = {
  en: ['A ', 'negative exponent', ' means take the reciprocal',
    'of the corresponding positive power. The base cannot be 0.'],
  es: ['Un ', 'exponente negativo', ' indica tomar el recíproco',
    'de la potencia positiva correspondiente. La base no puede ser 0.'],
};
const factored200 = {en: '200 = 2 × 2 × 2 × 5 × 5 = 2³ × 5²', es: '200 = 2 × 2 × 2 × 5 × 5 = 2³ × 5²'};
const blank = {en: '', es: ''};

export const powersCopy: LessonCaptions = {
  'shared-nms002-l08-p005': {
    23: {en: 'Suppose each mongoose eats 500 eggs a year.', es: 'Supón que cada mangosta come 500 huevos al año.'},
    55: {en: 'How many eggs do 5,000 eat in a year?', es: '¿Cuántos huevos comen 5,000 en un año?'},
    160: {en: ['which ', 'shows', ' how many ', 'times', ' the base occurs as a factor here.'],
      es: ['Aquí ', 'indica', ' cuántas ', 'veces', ' aparece la base como factor.']},
  },
  'shared-nms002-l08-p007': {
    6: {en: 'power', es: 'potencia', shift: {es: {0: 8}}},
    10: {en: ['A                has an exponent above and to the right of its ', 'base', '. Here it'],
      es: ['La             tiene un exponente arriba a la derecha de la ', 'base', '. Aquí']},
    17: {en: ['shows ', 'how many ', 'times', ' the ', 'base', ' appears as a factor.'],
      es: ['indica ', 'cuántas ', 'veces', ' la ', 'base', ' aparece como factor.']},
    23: {en: ['In 7², the number 2 is the ', 'exponent', '.'], es: ['En 7², el número 2 es el ', 'exponente', '.']},
    26: {en: ['This power is a way to write repeated', '', ' multiplication', '.', ''],
      es: ['Esta potencia representa una operación de', '', ' multiplicación', '.', '']},
  },
  'shared-nms002-l08-p013': {9: negativeExponent},
  'shared-nms002-l08-p016': {
    5: {en: 'Powers with opposite exponents', es: 'Potencias con exponentes opuestos'},
    6: blank,
  },
  'shared-nms002-l08-p019': {
    8: {en: ['Scientific notation', ' writes a nonzero number as the ', 'product', ' of'],
      es: ['La notación científica', ' escribe un número no nulo como el ', 'producto', ' de']},
    13: {
      en: ['an ', 'integer', ' or ', 'decimal', ' n with 1 ≤ |n| < 10 and'],
      es: ['un ', 'entero', ' o ', 'decimal', ' n con 1 ≤ |n| < 10 y'],
    },
    17: {en: ['a', ' power', ' of 10.'], es: ['una', ' potencia', ' de 10.']},
    20: exponential,
  },
  'shared-nms002-l08-p022': {
    10: {en: ['An ', 'exponent', ' in a ', 'power', ' is the small number above and to the right of the ', 'base.'],
      es: ['El ', 'exponente', ' de una ', 'potencia', ' es el número pequeño que está arriba y a la derecha de la ', 'base.'], endInset: 10},
    16: {en: 'Exponent', es: 'Exponente'},
    19: {en: ['Here the 2 ', 'shows', ' how many ', 'times', ' the base appears as a factor.'],
      es: ['Aquí el 2 ', 'indica', ' cuántas ', 'veces', ' aparece la base como factor.']},
    32: {en: ['A positive integer exponent represents ', 'repeated ', 'multiplication.'],
      es: ['Un exponente entero positivo indica una ', 'repetición', ' de factores.']},
  },
  'shared-nms002-l08-p028': {8: negativeExponent},
  'shared-nms002-l08-p029': {
    6: {en: ['Negative exponents', ' use ', 'reciprocals', '. Compare ', 'exponents.'],
      es: ['Exponentes negativos', ' usan ', 'recíprocos', '. Compara ', 'exponentes.'], endInset: 11},
    12: {en: ['One way to ', 'calculate', ' a power with a negative exponent and nonzero base is to'],
      es: ['Una forma de ', 'calcular', ' una potencia con exponente negativo y base no nula es']},
    14: {en: 'find the corresponding positive power. Then invert it.',
      es: 'hallar la potencia positiva correspondiente y tomar su recíproco.'},
    15: {en: ['The reciprocal of x is its ', 'multiplicative inverse', ' for x ≠ 0.'],
      es: ['El recíproco de x es su ', 'inverso multiplicativo', ' para x ≠ 0.'], endInset: 12},
    19: {en: 'Power', es: 'Potencia'},
    20: {en: ['Reciprocal of the', 'positive power'], es: ['Recíproco de la', 'potencia positiva']},
    21: {en: ['Value of the power', ''], es: ['Valor de la potencia', '']},
  },
  'shared-nms002-l08-p031': {
    49: {en: ['With a ≠ 0 we avoid zero in the ', 'denominator', '. The zeroth'],
      es: ['Para a ≠ 0, no hay cero en el ', 'denominador', '. El valor de la']},
    52: {en: ['power', ' is ', 'equal', ' to one.'], es: ['potencia a⁰', ' es ', 'igual', ' a uno.']},
  },
  'shared-nms002-l08-p032': {
    74: {en: ['A positive integer exponent counts how many factors', 'are equal to the base. Try again.'],
      es: ['Un exponente entero positivo indica cuántos factores', 'son iguales a la base. Inténtalo otra vez.']},
    77: {en: ['Use the reciprocal of the corresponding positive power.', 'The base cannot be zero. Try again.'],
      es: ['Usa el recíproco de la potencia positiva correspondiente.', 'La base no puede ser cero. Inténtalo otra vez.']},
    '18@42': {en: '1', es: '1'},
    '146@44': {en: '1', es: '1'},
  },
  'shared-nms002-l08-p033': {
    6: scientific,
    13: {en: ['or ', 'decimal coefficient', ' n with 1 ≤ |n| < 10 and a ', 'power', ' of 10.'],
      es: ['o ', 'coeficiente decimal', ' n con 1 ≤ |n| < 10 y una ', 'potencia', ' de 10.']},
    19: exponential,
    26: {en: '2006 population estimate   6,555,000,000', es: 'Estimación de población en 2006   6,555,000,000'},
  },
  'shared-nms002-l08-p034': {
    6: scientific,
    14: {en: ['or ', 'decimal', ' coefficient n with 1 ≤ |n| < 10 and a ', 'power', ' of 10.'],
      es: ['o ', 'decimal', ' como coeficiente n con 1 ≤ |n| < 10 y una ', 'potencia', ' de 10.']},
    19: {en: 'n is the coefficient, 1 ≤ |n| < 10, and x is an integer exponent.',
      es: 'n es el coeficiente, 1 ≤ |n| < 10, y x es un exponente entero.'},
  },
  'shared-nms002-l08-p035': {
    66: {
      en: ['Scientific notation', ' writes a nonzero number as the ', 'product', ' of an ', 'integer', ' or',
        'decimal coefficient', ' n with 1 ≤ |n| < 10 and a ', 'power', ' of 10.'],
      es: ['La notación científica', ' expresa un número no nulo como el ', 'producto', ' de un ', 'entero', ' o',
        'coeficiente decimal', ' n con 1 ≤ |n| < 10 y una ', 'potencia', ' de 10.'],
    },
    68: {
      en: ['Scientific notation   n × 10ˣ', '', '', '', '1 ≤ |n| < 10', 'x', ' = ', 'exponent', ' of 10, an integer'],
      es: ['Notación científica   n × 10ˣ', '', '', '', '1 ≤ |n| < 10', 'x', ' = ', 'exponente', ' entero de 10'],
    },
  },
  'shared-nms002-l08-p042': {
    5: matchDefinitions,
    22: {en: 'exponent', es: 'exponente'},
    48: {en: 'exponent', es: 'exponente'},
    15: {en: ['a number above and', 'to the right of a ', 'base', '. Here',
      'it ', 'shows', ' the number of', 'times', ' the base occurs as a', 'factor.'],
      es: ['un número arriba y', 'a la derecha de la ', 'base', '. Aquí',
        'nos ', 'indica', ' cuántas', 'veces', ' aparece la base como', 'factor.']},
    16: {en: ['the number that gives a', 'product of 1 when multiplied',
      'by the given nonzero number'], es: ['el número que al multiplicar', 'por el número no nulo dado', 'produce 1']},
    17: {en: ['an exponent less', 'than zero'], es: ['un exponente menor', 'que cero']},
  },
  'shared-nms002-l08-p043': {
    50: {en: ['Substitute', ' the ', 'value', ' 3 for x in the ', 'expression', '.'],
      es: ['Sustituye', ' el ', 'valor', ' 3 por x en la ', 'expresión', '.']},
  },
  'shared-nms002-l08-p044': {52: reciprocalPowers},
  'shared-nms002-l08-p045': {53: positiveRule},
  'shared-nms002-l08-p046': {
    85: {
      en: ['A ', 'power', ' can represent ', 'repeated', ' multiplication.',
        'A positive integer exponent counts ', 'base', ' factors.',
        'Here, a ', 'negative exponent', ' requires a nonzero base.',
        'For a ≠ 0, ', 'negative exponents', ' give ', 'reciprocals', ' for',
        'opposite ', 'exponents', '. For example, a⁻³ = 1/a³.'],
      es: ['Una ', 'potencia', ' puede representar ', 'repetición', ' de factores.',
        'Un exponente positivo entero indica cuántas veces la ', 'base', ' aparece como factor.',
        'Aquí un ', 'exponente negativo', ' exige una base no nula.',
        'Para a ≠ 0, ', 'exponentes negativos', ' dan ', 'recíprocos', ' con',
        'otros ', 'exponentes', ' de signo opuesto. Por ejemplo, a⁻³ = 1/a³.'],
    },
    110: {
      en: ['A positive integer exponent counts equal factors of the base.', 'For a negative exponent, use the reciprocal of the corresponding',
        'positive power. The base must be nonzero.', 'Try again.'],
      es: ['Un exponente entero positivo cuenta factores iguales a la base.', 'Si es negativo, toma el recíproco de la potencia positiva',
        'correspondiente. La base debe ser distinta de cero.', 'Inténtalo otra vez.'],
    },
  },
  'shared-nms002-l08-p047': {
    60: {
      en: ['Negative exponents', ' use a ', 'reciprocal', '. For opposite ', 'exponents', '',
        'on a nonzero base, a⁻ⁿ = 1/aⁿ.', 'Example. Evaluate y⁻³ when y = 2.'],
      es: ['Exponentes negativos', ' usan el ', 'recíproco', '. Para dos ', 'exponentes', '',
        'opuestos, a⁻ⁿ = 1/aⁿ si a ≠ 0.', 'Ejemplo. Calcula y⁻³ cuando y = 2.'],
    },
    '61@13': blank, '62@14': blank,
  },
  'shared-nms002-l08-p048': {
    // Count the nine moves between ten whole-number digits. The final
    // decimal zero and the leading six are not extra moves.
    '106@32': blank, '107@33': {en: '1', es: '1'}, '108@34': {en: '2', es: '2'},
    '109@35': {en: '3', es: '3'}, '110@36': {en: '4', es: '4'}, '111@37': {en: '5', es: '5'},
    '112@38': {en: '6', es: '6'}, '113@39': {en: '7', es: '7'}, '114@40': {en: '8', es: '8'},
    '115@41': {en: '9', es: '9'}, '116@42': blank,
    40: {en: '1.434567 × 10⁶', es: '1.434567 × 10⁶', size: 18},
    53: {en: '1.567 × 10⁻⁴', es: '1.567 × 10⁻⁴', size: 18},
    93: {
      en: ['Scientific notation', ' writes a nonzero number as the ', 'product', '',
        'of an ', 'integer', ' or ', 'decimal', ' coefficient n with 1 ≤ |n| < 10 and',
        'a ', 'power', ' of 10.'],
      es: ['La notación científica', ' escribe un número no nulo como el ', 'producto', '',
        'de un ', 'entero', ' o ', 'decimal', ' n con 1 ≤ |n| < 10 y',
        'una ', 'potencia', ' de 10.'],
    },
    97: {en: ['n', ' satisfies 1 ≤ |n| < 10.', 'x', ' is the integer exponent of 10.'],
      es: ['n', ' cumple 1 ≤ |n| < 10.', 'x', ' es el exponente entero de 10.']},
  },
  'shared-nms002-l08-p049': {
    87: {en: '100 = 2 × 2 × 5 × 5 = 2² × 5²', es: '100 = 2 × 2 × 5 × 5 = 2² × 5²'},
    88: factored200,
    95: {en: ['Look for the prime factors. Write each repeated prime', 'as a power, counting how many times it occurs.', 'Try again.'],
      es: ['Busca los factores primos. Escribe cada primo repetido', 'como una potencia, contando cuántas veces aparece.', 'Inténtalo de nuevo.']},
  },
  'shared-nms002-l08-p050': {
    444: {en: '1.847 × 10⁵', es: '1.847 × 10⁵'},
    516: {en: 'Evaluate y⁻² when y = 0.', es: 'Calcula y⁻² cuando y = 0.'},
    534: positiveRule, 604: positiveRule,
    536: {en: 'x⁻³', es: 'x⁻³'},
    585: {
      en: ['Negative exponents', ' use a ', 'reciprocal', '. For', 'opposite ', 'exponents', ', a⁻ⁿ = 1/aⁿ if a ≠ 0.'],
      es: ['Exponentes negativos', ' usan el ', 'recíproco', '. Para', 'dos ', 'exponentes', ' opuestos, a⁻ⁿ = 1/aⁿ si a ≠ 0.'],
    },
    638: factored200,
  },
  'shared-nms002-l08-p056': {141: reciprocalPowers},
  'shared-nms002-l08-p057': {
    19: {
      en: ['The ', 'population', ' of a region is 18,976,457.',
        'Convert', ' the population number from ', 'standard form', ' to ', 'scientific', '',
        'notation', '. Round the coefficient to three decimal places.'],
      es: ['La ', 'población', ' de una región es de 18,976,457 personas.',
        'Convierte', ' el número escrito en ', 'forma estándar', ' a ', 'notación', '',
        'científica', '. Redondea el coeficiente a tres decimales.'],
    },
    60: {en: ['What is this population', 'in scientific notation', 'after rounding?'],
      es: ['¿Cómo se escribe la', 'población en notación', 'científica redondeada?']},
    107: generalForm,
    108: {en: 'Move the decimal point 7 places left.', es: 'Mueve el punto decimal 7 lugares a la izquierda.'},
    109: {en: '18,976,457 ≈ 1.898 × 10⁷', es: '18,976,457 ≈ 1.898 × 10⁷'},
    125: {en: [...generalForm.en.slice(0,6), 'x', ' is an integer.'],
      es: [...generalForm.es.slice(0,6), 'x', ' es un entero.']},
    126: {en: 'Move the decimal point 7 places left.', es: 'Mueve el punto decimal 7 lugares a la izquierda.'},
    129: {en: '1.898 × 10⁷ = 18,980,000 ≈ 18,976,457', es: '1.898 × 10⁷ = 18,980,000 ≈ 18,976,457'},
    135: {en: '1.8976457 ≈ 1.898', es: '1.8976457 ≈ 1.898'},
    146: {
      en: ['Scientific notation', ' writes this example as the ', 'product', ' of',
        'an ', 'integer', ' or ', 'decimal', ' ', 'fraction', ' n and a',
        'power', ' of 10.'],
      es: ['La notación científica', ' escribe este ejemplo como el ', 'producto', ' de',
        'un ', 'entero', ' o ', 'una fracción', ' ', 'decimal', ' n y una',
        'potencia', ' de 10.'],
    },
    147: {en: ['The coefficient n satisfies 1 ≤ |n| < 10.', 'x = ', 'exponent', ' of 10, an integer.'],
      es: ['El coeficiente n cumple 1 ≤ |n| < 10.', 'x = ', 'exponente', ' entero de 10.']},
    148: {en: 'General form of scientific notation', es: 'Forma de la notación científica'},
  },
};

export function drawPowerExample(c: CanvasRenderingContext2D, o: DisplayObject, lang: MathLanguage) {
  const key = o.rtx.page.placement.animationId;
  const parent = o.parentClip?.charId;
  // Only the 0.0001567 card now includes the entire negative exponent.
  if (key === 'shared-nms002-l08-p048' && o.charId === 54 &&
      (parent === 68 || parent === 80 || (parent === 254 && [73,75].includes(o.depth)))) return true;
  // The two approximate signs were separate paths in the fourth box.
  if (key === 'shared-nms002-l08-p057' && o.charId === 130) return true;
  if (key !== 'shared-nms002-l08-p050' || parent !== 664 || o.charId !== 500 || o.depth !== 174) return false;
  // The source gives credit to A for y⁻² when y = 0. A single zero glyph
  // cannot contain the corrected word. Keep its button and reveal frame.
  c.font = '18px Arial, sans-serif';
  c.fillStyle = '#121212';
  c.fillText(lang === 'es' ? 'No definida' : 'Undefined', 496, 233);
  return true;
}

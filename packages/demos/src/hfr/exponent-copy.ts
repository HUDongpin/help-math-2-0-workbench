import type {LessonCaptions} from './instruction-copy';

const headers = {
  5: {en: ['New listeners', 'that day'], es: ['Nuevos oyentes', 'ese día']},
  6: {en: ['Total listeners', 'through that day'], es: ['Total de oyentes', 'hasta ese día']},
};
const product = {
  en: ['The exponent counts how often the ', 'base', ' is in this ', 'product', '.'],
  es: ['El exponente indica cuántas veces la ', 'base', ' está en el ', 'producto', '.'],
};
const exponent = {
  en: ['The raised 3 is the ', 'exponent', '.'],
  es: ['El 3 elevado es el ', 'exponente', '.'],
};
const quotient = {
  en: ['The', ' Quotient Rule for Exponents ', ' applies to powers with nonzero'],
  es: ['La', ' regla del cociente ', ' se aplica a potencias de'],
};
const quotientEnd = {
  en: ['like bases. ', 'In an ', 'expression, ', 'subtract the ', 'exponents.', ''],
  es: ['igual base ', 'no nula. En la ', 'expresión, ', 'resta los ', 'exponentes.', ''],
  shift: {es: {1: -13, 2: 31, 3: 31}},
};
const nestedPower = {
  en: ['The ', 'Power Rule', ' ', 'for Exponents', ' keeps the original ', 'base.'],
  es: ['La ', 'regla', ' ', 'de la potencia', ' conserva la ', 'base.'],
};
const nestedPowerEnd = {
  en: ['Multiply ', 'exponents', ' for a power raised to a power.'],
  es: ['Multiplica ', 'exponentes', ' al elevar una potencia a otra.'],
};
const zero = {
  en: ['For a nonzero base, even one in a ', 'denominator', ', the zeroth'],
  es: ['Para toda base no nula, aun en un ', 'denominador', ', si el exponente es 0, la'],
};

export const exponentExamples: LessonCaptions = {
  'shared-alg001-l10-p003': {
    ...headers,
    67: {en: ['Each school day, the number in ', 'column ', '1 increases by 1. The number of'],
      es: ['Cada día de clase, el número en la ', 'columna ', '1 aumenta en 1. La cantidad de']},
    84: {en: ['new listeners doubles. The ', 'sum', ' in column 3 is twice the previous total'],
      es: ['oyentes nuevos se duplica. La ', 'suma', ' de la columna 3 es el doble del total']},
    96: {en: 'plus 1. Count each new listener just once.', es: 'anterior más 1. Cuenta a cada oyente una vez.'},
  },
  'shared-alg001-l10-p004': {
    ...headers,
    36: {
      en: ['The ', 'relationship', ' between day number and new listeners is an ', 'exponential ', 'function.'],
      es: ['La ', 'relación', ' entre el día y los nuevos oyentes es una función ', 'exponencial', '.'],
    },
    40: {
      en: ['A ', 'power', ' such as 2³ uses a number called the ', 'base ', 'and an exponent.'],
      es: ['Una ', 'potencia', ' como 2³ usa un número llamado ', 'base ', 'y un exponente.'],
    },
    44: {en: 'Here 2³ means three factors of 2, giving 8.', es: 'Aquí 2³ significa tres factores de 2, que dan 8.'},
  },
  'shared-alg001-l10-p007': {
    5: {
      en: ['A ', 'power', ' has an exponent above and to the right of its ', 'base', '. The 3 in 7³'],
      es: ['Una ', 'potencia', ' tiene un exponente arriba y a la derecha de su ', 'base', '. En 7³, el 3'],
    },
    14: {en: ['shows', ' how many factors of 7 are in the product.'],
      es: ['indica', ' cuántos factores iguales a 7 hay en el producto.']},
    23: exponent,
    26: {en: 'The power 7³ represents', es: 'La potencia 7³ representa'},
    27: {en: 'repeated multiplication.', es: 'multiplicación repetida.'},
  },
  'shared-alg001-l10-p008': {21: product},
  'shared-alg001-l10-p009': {
    3: {en: 'Click the exponent in this expression.', es: 'Pulsa el exponente de esta expresión.'},
    25: {
      en: ['A ', 'power', ' has an exponent above and to the right of its ', 'base', '. The raised',
        'number ', 'shows', ' how many ', 'times', ' the base occurs as a factor here.', 'Try again.'],
      es: ['Una ', 'potencia', ' tiene el exponente arriba y a la derecha de la ', 'base', '. Aquí',
        'el número ', 'indica', ' cuántas ', 'veces', ' aparece la base como factor.', 'Inténtalo de nuevo.'],
    },
  },
  'shared-alg001-l10-p010': {
    5: {en: 'Product Rule for Exponents', es: 'Regla del producto de potencias'},
    // The heading uses a separate actor immediately before this text.
    8: {en: [' for multiplying powers with ', 'like', ' ', 'bases', '.'],
      es: [' para multiplicar potencias de ', 'igual', ' ', 'base', '.'],
      shift: {en: {0: 266}, es: {0: 266}}},
    11: {en: ['In an ', 'expression', ', add the ', 'exponents', '.'],
      es: ['En la ', 'expresión', ', suma los ', 'exponentes', '.']},
  },
  'shared-alg001-l10-p012': {
    6: {en: ['The', ' Power Rule for Exponents'], es: ['La', ' regla de potencia de una potencia']},
    9: {en: [' keeps the same ', 'base', '. Multiply'],
      es: [' conserva la ', 'base', '. Multiplica'],
      shift: {en: {0: 298}, es: {0: 298}}},
    18: {en: ['exponents', ' when raising a power to a power.'],
      es: ['exponentes', ' al elevar una potencia a otra.']},
  },
  'shared-alg001-l10-p013': {
    152: {en: ['Simplify', ' this ', 'expression', '.'], es: ['Simplifica', ' la ', 'expresión', '.']},
  },
  'shared-alg001-l10-p014': {5: quotient, 10: quotientEnd},
  'shared-alg001-l10-p015': {
    4: {
      en: [...quotient.en, 'like', ' ', 'bases. ', 'In an ', 'expression, ', 'subtract the ', 'exponents.', ''],
      es: [...quotient.es, 'igual', ' ', 'base ', 'no nula. En la ', 'expresión, ', 'resta los ', 'exponentes.', ''],
      shift: {es: {6: -12, 7: 33, 8: 30}},
    },
  },
  'shared-alg001-l10-p016': {
    4: {en: 'Take x ≠ 0 and y ≠ 0. Drag each card to its rule.',
      es: 'Usa x ≠ 0 e y ≠ 0. Arrastra cada tarjeta a su regla.'},
  },
  'shared-alg001-l10-p017': {
    7: {
      en: ['A ', 'power', ' has an exponent above and to the right of its ', 'base', '. In 5³,'],
      es: ['Una ', 'potencia', ' tiene un exponente arriba y a la derecha de su ', 'base', '. En 5³,'],
    },
    14: {en: ['3 ', 'shows', ' how many factors of 5 are in the product.'],
      es: ['el 3 ', 'indica', ' cuántos factores de 5 hay en el producto.']},
    18: exponent,
    21: {en: 'The power 5³ means 5 × 5 × 5.', es: 'La potencia 5³ significa 5 × 5 × 5.'},
  },
  'shared-alg001-l10-p018': {19: product},
  'shared-alg001-l10-p019': {
    17: {
      en: ['If ', 'n', ' ', 'represents', ' a ', 'counting number', ', use ', 'a', ' as a ', 'factor', ' ', 'n', ' times.'],
      es: ['Si ', 'n', ' ', 'representa', ' un ', 'entero positivo', ', usa ', 'a', ' como ', 'factor', ' ', 'n', ' veces.'],
    },
  },
  'shared-alg001-l10-p022': {
    7: {en: ['A negative ', 'exponent', ' gives a reciprocal. The base must be nonzero.'],
      es: ['Un ', 'exponente', ' negativo indica un recíproco. La base no puede ser 0.']},
  },
  'shared-alg001-l10-p023': {
    25: {en: ['The ', 'reciprocal ', 'is the ', 'multiplicative inverse', ' of a nonzero number.'],
      es: ['El ', 'recíproco ', 'es el ', 'inverso multiplicativo', ' de un número distinto de cero.']},
    27: {en: 'Their product is 1.', es: 'Su producto es 1.'},
    52: zero,
    57: {en: ['power ', 'is ', 'equal', ' to 1.'],
      es: ['potencia ', 'es ', 'igual', ' a 1.']},
  },
  'shared-alg001-l10-p025': {
    5: {
      en: ['The ', 'Product Rule for Exponents', ' multiplies powers with ', 'like bases', '.'],
      es: ['La ', 'regla del producto de potencias', ' se aplica a potencias de ', 'igual base', '.'],
    },
    11: {en: ['In an ', 'expression', ', add the ', 'exponents', '.'],
      es: ['En la ', 'expresión', ', suma los ', 'exponentes', '.']},
  },
  'shared-alg001-l10-p027': {
    32: {
      en: ['To multiply powers in a product,', 'check that the ', 'bases', ' are the same.',
        'Keep that base. Add the exponents.'],
      es: ['Para multiplicar potencias,', 'comprueba si las ', 'bases', ' son iguales.',
        'Conserva la base. Suma los exponentes.'],
    },
  },
  'shared-alg001-l10-p028': {
    6: {
      en: ['The ', 'Quotient Rule for Exponents ', 'applies to powers with nonzero ', 'like bases.'],
      es: ['La ', 'regla del cociente ', 'se aplica a potencias de ', 'igual base.'],
    },
    12: {en: ['In an ', 'expression', ', subtract the ', 'exponents', '.'],
      es: ['En la ', 'expresión', ' con x ≠ 0, resta los ', 'exponentes', '.']},
  },
  'shared-alg001-l10-p029': {
    6: {en: ['For x ≠ 0, use the ', 'Quotient Rule for Exponents', '.'],
      es: ['Para x ≠ 0, usa la ', 'regla del cociente de potencias', '.']},
    18: {en: ['Check the result with the ', 'Product Rule for Exponents', '.'],
      es: ['Comprueba el resultado con la ', 'regla del producto de potencias', '.']},
  },
  'shared-alg001-l10-p030': {
    16: {en: ['For y ≠ 0, use the quotient rule to ', 'simplify', ' the expression.'],
      es: ['Para y ≠ 0, usa la regla del cociente para ', 'simplificar', ' la expresión.']},
    25: {
      en: ['The ', 'Quotient Rule for Exponents', ' applies when you ', 'divide', ' like ', 'bases', ' in an ',
        'expression', '. Subtract the ', 'exponents', '. The common base must be nonzero.'],
      es: ['La ', 'regla del cociente de potencias', ' se usa al ', 'dividir', ' con ', 'bases', ' iguales.',
        'Expresión', ' con x ≠ 0. Resta los ', 'exponentes', '. Resta el de abajo al de arriba.'],
    },
  },
  'shared-alg001-l10-p031': {
    5: {en: ['The', ' Power Rule for Exponents', ' keeps the original ', 'base', '. Multiply'],
      es: ['La', ' regla de la potencia', ' conserva la misma ', 'base', '. Multiplica']},
    11: {en: ['exponents', ' for a power raised to a power.'],
      es: ['exponentes', ' al elevar una potencia a otra.']},
    24: {en: 'For positive integers m and n, count n groups of m factors.',
      es: 'Para enteros positivos m y n, cuenta n grupos de m factores.'},
  },
  'shared-alg001-l10-p032': {
    21: {en: 'Fractional Exponents', es: 'Exponentes fraccionarios'},
    22: {en: 'Fractional Exponents', es: 'Exponentes fraccionarios'},
    33: {en: ['The ', 'square root', ' √x, for x ≥ 0, is the nonnegative number'],
      es: ['La ', 'raíz cuadrada', ' √x, para x ≥ 0, es el número no negativo']},
    37: {en: 'whose square equals x. For example,', es: 'cuyo cuadrado es x. Por ejemplo,'},
  },
  'shared-alg001-l10-p033': {
    232: {en: ['Add the ', 'exponents', ' for the same ', 'base', ' when multiplying powers.'],
      es: ['Suma los ', 'exponentes', ' para la misma ', 'base', ' al multiplicar potencias.']},
  },
  'shared-alg001-l10-p035': {
    287: {en: 'Evaluate the cube before adding 10.', es: 'Calcula el cubo antes de sumar 10.'},
    140: {
      en: ['Substitute x = 4. Evaluate the cube first.', 'Multiply the three factors. 4 ', '×', ' 4 ', '×', ' 4 = 64. Then add 10.'],
      es: ['Sustituye x por 4. Calcula el cubo primero.', 'Multiplica los tres factores. 4 ', '×', ' 4 ', '×', ' 4 = 64. Luego suma 10.'],
    },
  },
  'shared-alg001-l10-p037': {
    134: {en: 'For x ≠ 0, a negative exponent gives a reciprocal.',
      es: 'Para x ≠ 0, un exponente negativo indica un recíproco.'},
  },
  'shared-alg001-l10-p038': {
    20: {en: 'For a quotient of powers with the same nonzero base,',
      es: 'Para dividir potencias de la misma base distinta de cero,'},
    22: {en: 'subtract the bottom exponent from the top exponent.',
      es: 'resta el exponente de abajo al de arriba.'},
    43: {
      en: ['Substitute values', ' of y into the ', 'expressions', ' and ', 'solve', '. Drag each answer',
        'to the correct solution box. Each y is nonzero.'],
      es: ['Sustituye valores', ' de y en las ', 'expresiones', ' y ', 'resuelve', '. Arrastra la respuesta',
        'a la fila correcta. En cada caso, y ≠ 0.'],
    },
  },
  'shared-alg001-l10-p039': {
    134: nestedPower, 140: nestedPowerEnd,
    160: {
      en: ['For x ≥ 0, what is the one-fourth', ' power', ' ', 'squared'],
      es: ['Para x ≥ 0, halla esta ', 'potencia', ' ', 'al cuadrado'],
    },
    354: {en: ['The ', 'Power Rule for Exponents', ' tells us to keep the same'],
      es: ['La ', 'regla de potencia de una potencia', ' indica que se conserva la misma']},
    357: {en: ['base', '. For the ', 'exponents', ', multiply 1/4 by 2.'],
      es: ['base', '. Para los ', 'exponentes', ', multiplica 1/4 por 2.']},
  },
  'shared-alg001-l10-p040': {
    134: {en: [...nestedPower.en, ''], es: [...nestedPower.es, '']},
    139: nestedPowerEnd,
  },
  'shared-alg001-l10-p042': {
    81: {en: '29/3', es: '29/3'},
    '25@1': {en: 'Match Game   x ≠ 0, y ≠ 0', es: 'Empareja   x ≠ 0, y ≠ 0',
      shift: {en:{0:-67},es:{0:-67}}, endInset:-67},
  },
  'shared-alg001-l10-p049': {
    24: {en: ', with x ≠ 0.', es: ', con x ≠ 0.', endInset: -168},
    135: {en: ['For x ≠ 0, what is the', 'simplest form of', 'the expression?'],
      es: ['Para x ≠ 0, ¿cuál es la', 'forma más simple', 'de la expresión?']},
    198: {en: 'Simplify the expression.', es: 'Simplifica la expresión.'},
    289: {en: 'Use the product and quotient rules with x ≠ 0.',
      es: 'Usa las reglas del producto y del cociente con x ≠ 0.'},
    290: {
      en: ['The ', 'Product Rule for Exponents', ' applies to powers with like ', 'bases', ' in an ',
        'expression', '. Add the ', 'exponents', '.', ''],
      es: ['La ', 'regla del producto de potencias', ' se aplica a potencias con ', 'bases', ' iguales.',
        'Expresión', ' de producto. Suma ', 'exponentes', '.', ''],
    },
    291: {
      en: ['The', ' Quotient Rule for Exponents', ' applies to like nonzero', ' bases', ' in an', '',
        'expression', '. Subtract the ', 'exponents', ', top minus bottom.'],
      es: ['La', ' regla del cociente', ' se aplica a potencias con', ' bases', ' iguales.', '',
        'Expresión', ' con x ≠ 0. Resta los ', 'exponentes', ', el de abajo al de arriba.'],
    },
  },
  'shared-alg001-l10-p050': {
    25: {en: ' (a ≠ 0, b ≠ 0).', es: ' (a ≠ 0, b ≠ 0).', endInset: -153},
    52: {en: ['For nonzero a and b,', 'what is the simplest', 'form of the expression?'],
      es: ['Para a y b no nulas,', '¿cuál es la forma más', 'simple de la expresión?']},
    100: {en: ['Find the simplest', 'form of the expression.', 'Keep a ≠ 0 and b ≠ 0.'],
      es: ['Halla la forma simple', 'de la expresión.', 'Usa a ≠ 0 y b ≠ 0.']},
    273: {en: ['Use the product, quotient and power rules.',
        'Assume a and b are nonzero throughout.'],
      es: ['Usa las reglas de potencias.',
        'Supón que a y b son distintas de cero.']},
    275: {en: ['The ', 'Power Rule for Exponents', ' keeps the original ', 'base', '. For'],
      es: ['La ', 'regla de potencia de una potencia', ' conserva la ', 'base', '. Para']},
    280: {
      en: ['exponents', ' m, n, use mn as the ', 'exponent', '.    ( ', 'x', 'm ', ')', 'n', ' = x', ' mn'],
      es: ['exponentes', ' m, n usa mn como ', 'exponente', '.    ( ', 'x', 'm ', ')', 'n', ' = x', ' mn'],
    },
  },
};

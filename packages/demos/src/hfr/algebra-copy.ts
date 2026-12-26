import type {LessonCaptions} from './instruction-copy';
import type {DisplayObject, Matrix} from './display';

const expression = {
  en: ['An ', 'expression ', 'in a ', 'statement ', 'represents a value. An expression'],
  es: ['Una ', 'expresión ', 'en un ', 'enunciado ', 'representa un valor. Una expresión'],
};
const parts = {
  en: ['can have ', 'variables', ', ', 'symbols', ', and numbers.'],
  es: ['puede tener ', 'variables', ', ', 'símbolos', ' y números.'],
};
const singleTerm = {
  en: ['is an ', 'algebraic', ' ', 'expression', ' with one polynomial ', 'term', '.'],
  es: ['es en ', 'álgebra', ' ', 'una expresión', ' polinómica de un solo ', 'término', '.'],
};
const two = {en: '2', es: '2'};
const received = {en: 'Packages Received', es: 'Paquetes recibidos'};
const staysPolynomial = {
  en: ['Polynomials ', 'combined', ' by +, − or × give another polynomial.'],
  es: ['Los polinomios ', 'combinados', ' con +, − o × dan otro polinomio.'],
};
const powers = {
  en: ['The variables in a polynomial have ', 'whole number exponents', '.'],
  es: ['Las variables de un polinomio tienen ', 'exponentes enteros no negativos', '.'],
};

export const algebraFoundations: LessonCaptions = {
  'shared-alg001-l01-p026': {
    4: {en: 'Monthly temperature (°F)', es: 'Temperatura mensual (°F)'},
    53: {en: '≈', es: '≈'},
    54: {en: '73.1°F', es: '73.1°F'},
  },
  'shared-alg001-l01-p034': {
    5: {en: 'Packages by whole pound', es: 'Paquetes por libra entera', size: 19},
    19: {
      en: ['Choose the ', 'graph', ' that best ', 'represents', ' the table of ', 'data', '.'],
      es: ['Elige la ', 'gráfica', ' que mejor ', 'representa', ' la tabla de ', 'datos', '.'],
    },
    79: received, 241: received,
    7: {en: 'Weight (lb)', es: 'Peso (lb)'},
  },
  'shared-alg001-l01-p038': {
    35: {en: ['What is the ', 'median', ' of this ', 'data set', '?'],
      es: ['¿Cuál es la ', 'mediana', ' de estos ', 'datos', '?']},
    69: {
      en: ['Rearrange', ' the eight call times.', 'Write the numbers in order from ', 'least', ' to ', 'greatest',
        '.', 'Add the middle two. Divide the sum by 2.',
        'Here the data are ', 'rearranged', ' from', 'least to greatest.', '2     4      4     5    8    15     25    38'],
      es: ['Ordena', ' las ocho duraciones.', 'Escribe los números de ', 'menor', ' a ', 'mayor',
        '.', 'Suma los dos del centro y divide la suma entre 2.',
        'Estos datos están ', 'ordenados', ' de', 'menor a mayor.', '2     4      4     5    8    15     25    38'],
    },
  },
  'shared-alg001-l02-p011': {9: expression, 15: parts},
  'shared-alg001-l02-p012': {
    5: {en: [...expression.en, ...parts.en], es: [...expression.es, ...parts.es]},
    12: {en: 'Expression', es: 'Expresión'}, 16: {en: 'Equation', es: 'Ecuación'},
    18: {en: ['(mathematical ', 'sentence', ')'], es: ['(es una ', 'oración', ')']},
    31: {en: 'Equation', es: 'Ecuación'}, 38: {en: 'Expression', es: 'Expresión'},
    14: {en: ['(phrase in a ', 'statement', ')'], es: ['(frase en un ', 'enunciado', ')']},
    23: {
      en: ['An ', 'equation', ' is a mathematical ', 'sentence', ' with =. If it is true,'],
      es: ['Una ', 'ecuación', ' es una clase de ', 'oración', ' con =. Si se cumple,'],
    },
    27: {en: ['both sides have the same ', 'value', '.'], es: ['los dos lados tienen igual ', 'valor', '.']},
  },
  'shared-alg001-l02-p017': {
    9: {en: 'A', es: 'Un', shift: {es: {0: -13}}}, 4: {en: ' monomial', es: ' monomio'}, 12: singleTerm,
    16: {en: ['3x', '  is a monomial.'], es: ['3x', '  es un monomio.']},
    17: {en: ['3x − 2', '  is a binomial.'], es: ['3x − 2', '  es un binomio.']},
    19: {en: 'one term', es: 'un término'}, 20: {en: 'second term', es: 'segundo término'},
  },
  'shared-alg001-l02-p018': {
    6: {
      en: ['A ', 'monomial', ' is an ', ...singleTerm.en.slice(1)],
      es: ['Un ', 'monomio', ' es en ', ...singleTerm.es.slice(1)],
    },
    14: {
      en: ['Look for terms in an ', 'expression', ', ', 'equation', ', ', 'pattern', ' or list.'],
      es: ['Busca los términos en una ', 'expresión', ', ', 'ecuación', ', ', 'patrón', ' o lista.'],
    },
    19: {en: ['In x + 5, 5 is a ', 'term', '.'], es: ['En x + 5, 5 es un ', 'término', '.']},
    22: {
      en: ['A ', 'term', ' can be a number, a ', 'variable', ', or a ', 'product', ' or ', 'quotient', ' of'],
      es: ['Un ', 'término', ' puede ser un número, una ', 'variable', ', un ', 'producto', ' o ', 'cociente', ' de'],
    },
    31: {en: 'numbers and variables.', es: 'números y variables.'},
    33: {en: 'Monomials', es: 'Monomios'}, 41: {en: 'Monomials', es: 'Monomios'},
    40: {en: '1 term', es: '1 término'},
    // Retain the two fraction bars in the animated table.
    37: two, 45: two,
  },
  'shared-alg001-l02-p019': {
    10: {en: '4y³ + y² − 5', es: '4y³ + y² − 5'},
    18: {en: 'Not Monomials', es: 'Otros'}, 26: {en: 'Not Monomials', es: 'Otros'},
    19: {en: 'Monomials', es: 'Monomios'}, 25: {en: 'Monomials', es: 'Monomios'},
    13: two, 40: two,
    57: {en: ['Look for a single polynomial term.', 'Try again.'],
      es: ['Busca un solo término polinómico.', 'Inténtalo de nuevo.']},
  },
  'shared-alg001-l02-p020': {
    18: {
      en: ['A ', 'polynomial', ' is an ', 'algebraic expression', ' that can have just one ', 'term', '.'],
      es: ['Un ', 'polinomio', ' es una ', 'expresión algebraica', ' que puede tener un solo ', 'término', '.'],
    },
    6: {en: 'Monomials', es: 'Monomios'}, 8: {en: '(one term)', es: '(un término)'},
    24: {en: 'Polynomials', es: 'Polinomios'}, 25: {en: '(two or more terms)', es: '(dos o más términos)'},
  },
  'shared-alg001-l02-p022': {
    5: {en: 'Classify Polynomials', es: 'Clasificar polinomios'},
    19: {en: 'Monomial (one term)', es: 'Monomio (un término)'},
    20: {en: 'Binomial (two terms)', es: 'Binomio (dos términos)'},
    25: {en: 'Trinomial (three terms)', es: 'Trinomio (tres términos)'},
    9: {
      en: ['We can ', 'classify polynomials', ' by counting unlike ', 'terms', ' in each ', 'expression', '.'],
      es: ['Podemos ', 'clasificar polinomios', ' al contar los ', 'términos', ' de cada ', 'expresión', '.'],
    },
    17: {en: ['A ', 'monomial', ' is a one-term polynomial.'],
      es: ['Un ', 'monomio', ' es un polinomio de un término.']},
    23: {en: ['A ', 'binomial', ' is a polynomial with two unlike terms.'],
      es: ['Un ', 'binomio', ' es un polinomio de dos términos no semejantes.']},
    26: {en: ['A ', 'trinomial', ' is a polynomial with three unlike terms.'],
      es: ['Un ', 'trinomio', ' es un polinomio de tres términos no semejantes.']},
    31: {en: '2x − y − ', es: '2x − y − '},
  },
  'shared-alg001-l02-p026': {
    5: {
      en: ['A', '', ' mathematical ', 'statement', ' can use a ', 'phrase', ''],
      es: ['Un', '', ' tipo de ', 'enunciado', ' usa una ', 'frase', ''],
      shift: {en: {3: -26, 4: -26, 5: 20}, es: {3: -28, 4: -28, 5: 12}},
    },
    10: {
      en: ['called an ', 'expression', '. It can include'],
      es: ['llamada ', 'expresión', '. Puede incluir'],
    },
    13: {en: ['numbers, ', 'constants', ', ', 'variables', ' and '],
      es: ['números, ', 'constantes', ', ', 'variables', ' y ' ]},
    17: {en: ['mathematical ', 'operations', ' like ', 'addition', ','],
      es: ['símbolos de ', 'operaciones', ' como ', 'suma', ',']},
    21: {en: ['subtraction', ', ', 'multiplication', ' and ', 'division.'],
      es: ['resta', ', ', 'multiplicación', ' y ', 'división.']},
    27: {en: 'Examples of Expressions', es: 'Ejemplos de expresiones'},
    43: {en: 'Examples of Equations', es: 'Ejemplos de ecuaciones'},
    53: {en: 'no equal sign', es: 'sin signo igual'},
    35: {
      en: ['An ', 'equation', ' is a mathematical ', 'sentence', ''],
      es: ['Una ', 'ecuación', ' es una ', 'oración', ''],
    },
    38: {en: 'that states two expressions', es: 'matemática que afirma la igualdad'},
    39: {en: 'are equal. It uses an', es: 'de dos expresiones. Usa el'},
    40: {en: 'equal sign.', es: 'signo igual.'},
  },
  'shared-alg001-l02-p030': {
    11: {en: ['Simplify', ' this expression.'], es: ['Simplifica', ' esta expresión.']},
  },
  'shared-alg001-l02-p036': {
    27: {en: 'These expressions are monomials.', es: 'Estas expresiones son monomios.'},
    13: {
      en: ['A ', 'polynomial', ' with just one ', 'term', ' is called a ', 'monomial', '.'],
      es: ['Un ', 'polinomio', ' de un solo ', 'término', ' se llama ', 'monomio', '.'],
    },
  },
  'shared-alg001-l02-p037': {
    5: {
      en: ['Polynomials', ' with one term are ', 'monomials', '.'],
      es: ['Los polinomios', ' de un término son ', 'monomios', '.'],
    },
    10: {
      en: ['A finite sum of monomials is itself a ', 'polynomial', '.'],
      es: ['Una suma de monomios también es un ', 'polinomio', '.'],
    },
    12: {en: ['Polynomials with two unlike terms are ', 'binomials', '.'],
      es: ['Los polinomios de dos términos no semejantes son ', 'binomios', '.']},
    14: {en: ['Polynomials with three unlike terms are ', 'trinomials', '.'],
      es: ['Los polinomios de tres términos no semejantes son ', 'trinomios', '.']},
  },
  'shared-alg001-l02-p038': {
    5: {en: ['Polynomials ', 'with one term', 'are called ', 'monomials', '.'],
      es: ['Los polinomios ', 'de un término', 'se llaman ', 'monomios', '.']},
    6: {en: ['Polynomials with two terms', 'are called ', 'binomials', '.'],
      es: ['Los polinomios de dos términos', 'se llaman ', 'binomios', '.']},
    7: {en: ['Polynomials with three', 'terms are called ', 'trinomials', '.'],
      es: ['Los polinomios de tres', 'términos se llaman ', 'trinomios', '.']},
    8: {en: 'Monomial', es: 'Monomio'}, 27: {en: 'Monomial', es: 'Monomio'},
    9: {en: 'Binomials', es: 'Binomios'}, 28: {en: 'Binomials', es: 'Binomios'},
    10: {en: 'Trinomials', es: 'Trinomios'}, 29: {en: 'Trinomials', es: 'Trinomios'},
    23: {en: 'Drag each polynomial to the correct group.', es: 'Arrastra cada polinomio al grupo correcto.'},
    54: {en: 'Look for a one-term polynomial.', es: 'Busca un polinomio de un término.'},
    56: {en: 'Look for a two-term polynomial.', es: 'Busca un polinomio de dos términos.'},
    58: {en: 'Look for a three-term polynomial.', es: 'Busca un polinomio de tres términos.'},
  },
  'shared-alg001-l02-p040': {
    134: {
      en: ['A ', 'term ', 'can be a ', 'constant', ', a ', 'variable', ', or a ', 'product', ' or ', 'quotient', ' of ',
        'constants ', 'and ', 'variables', '. A term may be part of an ', 'expression', ', ', 'equation', ', ',
        'pattern', ' or ', 'sequence', '. Here, count each addend with its sign.'],
      es: ['Un ', 'término ', 'puede ser una ', 'constante', ', una ', 'variable', ', un ', 'producto', ' o ', 'cociente', ' de ',
        'constantes ', 'y ', 'variables', '. Un término puede ser parte de una ', 'expresión', ', ', 'ecuación', ', ',
        'patrón', ' o ', 'sucesión', '. Aquí, cuenta cada sumando con su signo.'],
    },
    155: {en: ['How many ', 'terms', ' are in this ', 'expression', '?'],
      es: ['¿Cuántos ', 'términos', ' hay en esta ', 'expresión', '?']},
  },
  'shared-alg001-l02-p041': {
    134: {en: ['Look closely at the ', 'expression', '.'], es: ['Observa la ', 'expresión', '.']},
    135: {en: ['This expression has two ', 'variables', ', a and b.', '', '', ''],
      es: ['En esta expresión hay dos ', 'variables', ', a y b.', '', '', '']},
    136: {
      en: ['First ', 'rearrange', ' the ', 'variables', ' in each term in the same order. Group like terms',
        'with their signs to ', 'simplify ', 'the ', 'expression', '.'],
      es: ['Primero ', 'ordena', ' las ', 'variables', ' de cada término de igual forma. Agrupa términos semejantes',
        'con su signo para ', 'simplificar ', 'la ', 'expresión', '.'],
    },
    140: {
      en: ['To ', 'simplify ', 'like terms, add the signed ', 'coefficients', '. Keep the ', 'variables', '.'],
      es: ['Para ', 'reducir ', 'términos semejantes, suma los ', 'coeficientes', '. Conserva las ', 'variables', '.'],
      shift: {en: {2: -5, 3: -37, 4: -37}, es: {3: -25, 4: -27}},
    },
    141: {
      en: ['For example, the ', 'expression ', 'x', '2 ', '+ 3x', '2', ' has two ', 'terms', '. Both ', 'terms',
        ' include the ', 'variable ', 'x.', '', ''],
      es: ['Por ejemplo, la ', 'expresión ', 'x', '2 ', '+ 3x', '2', ' tiene dos ', 'términos', '. Ambos ', 'términos',
        ' contienen la ', 'variable ', 'x.', '', ''],
    },
    142: {en: ['The ', 'coefficients ', 'in x² + 3x² are 1 and 3.', '', '', '', ''],
      es: ['Los ', 'coeficientes ', 'en x² + 3x² son 1 y 3.', '', '', '', '']},
    143: {en: ['To ', 'simplify', ' the ', 'expression', ', add the ', 'coefficients', '. The sum 1 + 3 is the ',
        'coefficient', ' of the ', 'combined ', 'term.'],
      es: ['Para ', 'reducir', ' la ', 'expresión', ', suma los ', 'coeficientes', '. La suma 1 + 3 es el ',
        'coeficiente', ' del ', 'nuevo ', 'término.']},
    170: {en: ['Simplify', ' the ', 'expression', '.'], es: ['Simplifica', ' la ', 'expresión', '.']},
    144: {en: 'x² + 3x² = 4x²', es: 'x² + 3x² = 4x²'},
    145: {en: 'The expression x² + 3x² simplifies to 4x².', es: 'La expresión x² + 3x² se reduce a 4x².'},
  },
  'shared-alg001-l02-p048': {
    14: {en: 'Pair each equation with a solution.', es: 'Une cada ecuación con una solución.'},
    70: {en: ['x', '2', ' = 0'], es: ['x', '2', ' = 0']},
  },
  'shared-alg001-l03-p004': {
    5: {
      en: ['A', ' sequence', ' can use a ', 'set', ' of values ', 'arranged', ' in a chosen ', 'order', ' or ', 'pattern', '.'],
      es: ['Una', ' sucesión', ' usa un ', 'conjunto', ' de valores ', 'ordenados', ' según un ', 'orden', ' o ', 'patrón', '.'],
      shift: {en: {2: -4, 3: 19, 4: 19}, es: {1: 10, 2: 5, 3: 17, 4: 39, 5: 23}},
    },
    14: {
      en: ['A', ' term', ' can be 8 in an ', 'equation', ', ', 'pattern', ' or ', 'sequence', '.'],
      es: ['Un', ' término', ' puede ser 8 en una ', 'ecuación', ', ', 'patrón', ' o ', 'sucesión', '.'],
    },
    18: {en: 'aₙ, …', es: 'aₙ, …'},
  },
  'shared-alg001-l03-p006': {
    6: {
      en: ['A ', 'pattern', ' uses a ', 'set', ' of numbers, ', 'shapes', ' or ', 'designs arranged', ' according to a ', 'rule', '.'],
      es: ['Un ', 'patrón', ' usa un ', 'conjunto', ' de números, ', 'figuras', ' o ', 'diseños ordenados', ' según una ', 'regla', '.'],
      shift: {es: {3: 14, 4: 38, 5: 23}},
    },
    15: {
      en: ['A ', 'term', ' can be a ', 'number', ' in an ', 'equation', ', ', 'pattern', ' or ', 'sequence', '.'],
      es: ['Un ', 'término', ' puede ser un ', 'número', ' de una ', 'ecuación', ', ', 'patrón', ' o ', 'sucesión', '.'],
      shift: {en: {3: 16, 4: 16}, es: {2: 19, 3: 45, 4: 49}},
    },
    42: {
      en: ['A ', 'sequence', ' is a list of terms ', 'arranged', ' in a specific ', 'order', ' or ', 'pattern', '.'],
      es: ['Una ', 'sucesión', ' tiene términos ', 'ordenados', ' según un ', 'orden', ' o ', 'patrón', '.'],
    },
    48: {
      en: ['A ', 'rule', ' is an ', 'expression', ' of how terms in a ', 'set', ' or ', 'sequence', ' are ', 'related', '.'],
      es: ['Una ', 'regla', ' es una ', 'expresión', ' de cómo en un ', 'conjunto', ' o ', 'sucesión', ' se ', 'relacionan', ' los términos.'],
      shift: {es: {1: 9, 2: 15, 3: 19, 4: 19, 5: -26, 6: -5, 7: -13, 8: -31, 9: -44, 10: -50}},
    },
  },
  'shared-alg001-l03-p017': {
    17: {
      en: ['A ', 'set ', 'needs no order. A list ', 'arranged ', 'in a chosen ', 'order', ' may have a ', 'pattern', '.'],
      es: ['Un ', 'conjunto ', 'no exige orden. Una lista ', 'ordenada ', 'según cierto ', 'orden', ' puede seguir un ', 'patrón', '.'],
      shift: {en: {3: -6, 4: -6, 5: -24, 6: -24, 7: 19}, es: {2: 28, 3: 16, 4: -1, 5: -24, 6: -24, 7: 24}},
    },
    35: {en: 'Add 2 to get the next term. From x, go to x + 2.',
      es: 'Suma 2 para hallar el siguiente término. De x pasa a x + 2.'},
  },
  'shared-alg001-l03-p026': {
    14: {en: '70', es: '70'}, 15: {en: '73', es: '73'}, 16: {en: '76', es: '76'},
    17: {en: '79', es: '79'}, 18: {en: '82', es: '82'}, 19: {en: '85', es: '85'},
    20: {en: '88', es: '88'},
    49: {en: 'Floor 100 is clean. Spark goes down three floors at a time to wash windows.',
      es: 'El piso 100 ya está limpio. Spark baja de tres en tres pisos para lavar ventanas.'},
    53: {en: 'Let n count the moves down from floor 100.',
      es: 'Sea n el número de bajadas desde el piso 100.'},
    56: {en: 'Which expression gives the floor after n moves?',
      es: '¿Qué expresión da el piso tras n bajadas?'},
    62: {en: '100 − n', es: '100 − n'},
  },
  'shared-alg001-l03-p027': {
    56: {en: 'Maria starts on floor 7. Let n count moves up two floors, starting at n = 0.',
      es: 'María empieza en el piso 7. Sea n el número de subidas de dos pisos, desde n = 0.'},
    58: {en: 'Which rule gives her floor?', es: '¿Qué regla da su piso?'},
  },
  'shared-alg001-l03-p028': {
    29: {en: 'Floor 100 is clean. Spark goes down three floors each time to wash windows.',
      es: 'El piso 100 ya está limpio. Spark baja de tres pisos en tres para lavar ventanas.'},
    49: {en: 'First stop', es: 'Primera parada'},
    53: {en: ' — floor 97. What is the tenth floor he washes?',
      es: ' — piso 97. ¿Cuál es el décimo piso que lava?'},
    57: {en: 'Use n = 10.', es: 'Usa n = 10.'},
  },
  'shared-alg001-l03-p036': {
    5: {en: 'Miles traveled (m)', es: 'Millas recorridas (m)'},
    10: {en: 'Gallons used (g)', es: 'Galones usados (g)'},
    26: {
      en: ['Which ', 'equation', ' describes the ', 'relationship', ' in this ', 'table of values', '?'],
      es: ['¿Qué ', 'ecuación', ' describe la ', 'relación', ' de esta ', 'tabla de valores', '?'],
    },
    33: {en: 'mg = 30', es: 'mg = 30'},
    36: {en: 'g = 30m', es: 'g = 30m'},
    39: {en: 'm + 30 = g', es: 'm + 30 = g'},
    42: {en: 'm = 30g', es: 'm = 30g'},
  },
  'shared-alg001-l04-p007': {
    5: {
      en: ['Find the missing factor in this ', 'relationship', '  5 × ? = 30.'],
      es: ['Halla el factor que falta en esta ', 'relación', '  5 × ? = 30.'],
    },
    21: {
      en: ['Drag the factor to the empty ', 'corner', ' of the ', 'triangle.'],
      es: ['Arrastra el factor al ', 'vértice', ' del ', 'triángulo.'],
    },
    53: {en: ['The product must be 30.', 'Which number times 5 gives 30?'],
      es: ['El producto debe ser 30.', '¿Qué número por 5 da 30?']},
  },
  'shared-alg001-l04-p013': {
    21: {
      en: ['Triangle', 'Formula', '', 'A = b × h ÷ 2', 'h = perpendicular height', 'b = base'],
      es: ['Triángulo', 'Fórmula', '', 'A = b × h ÷ 2', 'h = altura perpendicular', 'b = base'],
    },
    23: {en: 'h', es: 'h'}, 24: {en: 'b', es: 'b'},
  },
  'shared-alg001-l04-p014': {
    6: {
      en: ['A ', 'ratio', ' is a comparison of the ', 'quantity', ' or ', 'measure', ' of two things.'],
      es: ['Una ', 'razón', ' es una comparación de la ', 'cantidad', ' o ', 'medida', ' de dos cosas.'],
    },
    12: {
      en: ['A ', 'rate', ' is a ', 'ratio', ' of quantities measured in different units.'],
      es: ['Una ', 'tasa', ' es una ', 'razón', ' de cantidades medidas en unidades distintas.'],
    },
    23: {en: 'Unit rates', es: 'Tasas unitarias'},
    24: {en: 'Car speed', es: 'Velocidad del auto'},
    25: {en: '50 miles', es: '50 millas'}, 26: {en: 'hour', es: 'hora'},
    28: {en: 'Heart rate', es: 'Frecuencia cardíaca'}, 29: {en: '72 beats', es: '72 latidos'},
    30: {en: 'minute', es: 'minuto'}, 32: {en: 'hour', es: 'hora'}, 33: {en: 'minute', es: 'minuto'},
    34: {en: '50 miles per hour', es: '50 millas por hora'},
    35: {en: '72 beats / minute', es: '72 latidos / minuto'},
    37: {en: ['Per', ' means “for each.”'], es: ['Por', ' significa “por cada”.']},
    39: {en: ['A unit rate has ', 'denominator ', '1 unit.'],
      es: ['En la tasa unitaria el ', 'denominador ', 'es 1 unidad.']},
    42: {
      en: ['Any ', 'rate', ' can be ', 'expressed', ' as a number of ', 'units', ' per 1 unit.'],
      es: ['Una ', 'tasa', ' puede ', 'expresarse', ' como cantidad de ', 'unidades', ' por unidad.'],
    },
  },
  'shared-alg001-l04-p018': {
    4: {en: 'Toy type', es: 'Juguete'}, 20: {en: 'Toy type', es: 'Juguete'},
    5: {en: 'Number of legs', es: 'Número de patas'}, 26: {en: 'Number of legs', es: 'Número de patas'},
    15: {en: 'even numbers from 30 to 350', es: 'números pares del 30 al 350'},
    32: {
      en: ['(dog, 4)', '(cat, 4)', '(bird, 2)', '(beetle, 6)', '(lobster, 8)', '(centipede, 30)',
        '(centipede, 32), …', '(centipede, 350)'],
      es: ['(perro, 4)', '(gato, 4)', '(ave, 2)', '(escarabajo, 6)', '(langosta, 8)', '(ciempiés, 30)',
        '(ciempiés, 32), …', '(ciempiés, 350)'],
    },
    8: {en: 'dog', es: 'perro'}, 9: {en: 'cat', es: 'gato'}, 10: {en: 'bird', es: 'ave'},
    11: {en: 'beetle', es: 'escarabajo'}, 12: {en: 'lobster', es: 'langosta'}, 14: {en: 'centipede', es: 'ciempiés'},
    21: {en: 'dog', es: 'perro'}, 22: {en: 'cat', es: 'gato'}, 23: {en: 'bird', es: 'ave'},
    24: {en: 'beetle', es: 'escarabajo'}, 25: {en: 'lobster', es: 'langosta'},
    34: {en: 'dog', es: 'perro'}, 35: {en: 'cat', es: 'gato'}, 36: {en: 'bird', es: 'ave'},
    37: {en: 'beetle', es: 'escarabajo'}, 38: {en: 'lobster', es: 'langosta'}, 39: {en: 'centipede', es: 'ciempiés'},
  },
  'shared-alg001-l04-p022': {
    7: {
      en: ['In a', ' function', ', each input ', 'value', ' must be paired with ', 'exactly one ', 'output value.'],
      es: ['En una', ' función', ', cada ', 'valor', ' de entrada tiene ', 'un solo valor ', 'de salida.'],
    },
    12: {
      en: ['Some ', 'relations', ' are not functions.'],
      es: ['Algunas ', 'relaciones', ' no son funciones.'],
    },
    15: {en: 'Toy type', es: 'Juguete'}, 48: {en: 'Toy type', es: 'Juguete'},
    16: {en: 'Number of legs', es: 'Número de patas'},
    18: {en: 'dog', es: 'perro'}, 19: {en: 'bird', es: 'ave'}, 20: {en: 'beetle', es: 'escarabajo'},
    21: {en: 'lobster', es: 'langosta'}, 22: {en: 'centipede', es: 'ciempiés'}, 23: {en: 'cat', es: 'gato'},
    49: {en: 'dog', es: 'perro'}, 51: {en: 'cat', es: 'gato'}, 52: {en: 'bird', es: 'ave'},
    54: {en: 'beetle', es: 'escarabajo'}, 56: {en: 'lobster', es: 'langosta'}, 58: {en: 'centipede', es: 'ciempiés'},
    47: {en: 'Decide whether each relation is a function. Click the matching box.',
      es: 'Decide si cada relación es una función. Pulsa la casilla correspondiente.'},
    68: {en: 'Relation', es: 'Relación'},
    69: {en: 'Toy type → number of legs', es: 'Juguete → número de patas'},
    72: {en: 'Function', es: 'Función'}, 74: {en: 'Function', es: 'Función'},
    73: {en: 'Not a function', es: 'No es función'}, 76: {en: 'Not a function', es: 'No es función'},
  },
  'shared-alg001-l04-p025': {
    4: {
      en: ['A ', 'function', ' is a relation that assigns each input x in its domain'],
      es: ['Una ', 'función', ' es una relación que asigna a cada entrada x de su dominio'],
    },
    7: {en: 'exactly one output y.', es: 'una sola salida y.'},
    10: {en: ' is an expression that uses a variable.',
      es: ' es una expresión que tiene una variable.'},
    14: {en: 'An expression is a mathematical phrase for a value. It can contain',
      es: 'Una expresión es una frase matemática que representa un valor. Puede incluir'},
    15: {en: ['numbers', ', variables and operation symbols.'],
      es: ['números', ', variables y símbolos de operaciones.']},
    32: {en: 'Dollars', es: 'Dólares'}, 33: {en: 'Nickels', es: 'Monedas'},
    51: {en: 'Nickels = 20 × 1', es: 'Monedas = 20 × 1'},
    52: {en: 'Nickels = 20 × 2', es: 'Monedas = 20 × 2'},
    53: {en: 'Nickels = 20 × 3', es: 'Monedas = 20 × 3'},
    54: {en: 'Nickels = 20 × 4', es: 'Monedas = 20 × 4'},
  },
  'shared-alg001-l04-p026': {
    18: {en: 's ÷ 60', es: 's ÷ 60', width: 48}, 32: {en: 's ÷ 60', es: 's ÷ 60', width: 48},
    22: {en: ['Click and drag each ', 'expression', ' to the correct box.'],
      es: ['Arrastra cada ', 'expresión', ' a la casilla correcta.']},
  },
  'shared-alg001-l04-p033': {
    4: {
      en: ['A ', 'ratio', ' is a ', 'comparison', ' of the quantity or ', 'measure', ' of one thing to another.'],
      es: ['Una ', 'razón', ' es una ', 'comparación', ' de la cantidad o ', 'medida', ' de una cosa con otra.'],
    },
    9: {en: 'A rate', es: 'Una tasa'}, 11: {en: ['A ', 'rate'], es: ['Una ', 'tasa']},
    14: {en: ' is a ratio of quantities measured in different units.',
      es: ' es una razón de cantidades medidas en unidades distintas.'},
    15: {en: 'Unit rate', es: 'Tasa unitaria', size: 18, shift: {en: {0: -27}, es: {0: -40}}},
    17: {en: '50 miles', es: '50 millas'}, 18: {en: '1 hour', es: '1 hora'},
    63: {en: 'One quantity', es: 'Una cantidad'},
    66: {en: '1 unit of the other quantity', es: '1 unidad de la otra cantidad'},
  },
  'shared-alg001-l04-p035': {
    11: {en: 'Example rate for exchanging US dollars for Mexican pesos',
      es: 'Ejemplo de cambio de dólares estadounidenses a pesos mexicanos'},
    13: {en: '1 US dollar', es: '1 dólar'}, 14: {en: 'Mexican pesos', es: 'Pesos mexicanos'},
    15: {en: '1 USD = 10.9194 MXN', es: '1 USD = 10.9194 MXN'},
    41: {en: '10,919.40', es: '10,919.40'},
    42: {en: '10,919.40', es: '10,919.40'},
    46: {en: '10,919.40', es: '10,919.40'},
  },
  'shared-alg001-l04-p042': {
    135: {en: ['You can convert directly by dividing the number of cups by 4.',
        'You can also convert 12 cups to p pints and then p pints to q quarts.',
        'Both methods give the same number of quarts.'],
      es: ['Puedes dividir el número de tazas entre 4 para obtener cuartos de galón.',
        'También puedes convertir 12 tazas en p pintas y luego p pintas en q cuartos.',
        'Con ambos métodos obtienes el mismo resultado.']},
    165: {en: 'How many quarts are in 12 cups?', es: '¿Cuántos qt son 12 tazas?'},
    167: {en: 'US Liquid Measures', es: 'Medidas de EE. UU.'},
    168: {en: '8 fluid ounces (fl oz) = 1 cup (c)', es: '8 onzas líquidas = 1 taza (c)'},
    169: {en: '2 cups = 1 pint (pt)', es: '2 tazas = 1 pinta (pt)'},
    170: {en: '2 pints = 1 quart (qt)', es: '2 pintas = 1 cuarto de galón (qt)'},
    171: {en: '4 qt = 1 gallon (gal)', es: '4 qt = 1 galón (gal)'},
    339: {en: 'There are 4 cups in a US liquid quart.',
      es: 'Cada cuarto de galón equivale a 4 tazas.'},
    340: {en: '12 cups × (1 qt / 4 cups) = 3 qt', es: '12 tazas × (1 qt / 4 tazas) = 3 qt'},
  },
  'shared-alg001-l04-p043': {
    // Keep the correct −1 in the x−3 table and the −1 on the input row.
    '276@12': {en: '−2', es: '−2'},
    282: {en: '3/2', es: '3/2'},
    287: {en: ['The square of x', 'equals y.'], es: ['El cuadrado de x', 'es igual a y.']},
    291: {en: ['The value of y is 3', 'less than x.'], es: ['El valor de y es 3', 'menos que x.']},
    294: {en: ['The cube of x', 'equals y.'], es: ['El cubo de x', 'es igual a y.']},
    296: {en: ['The value of y is', 'the opposite of x.'], es: ['El valor de y es', 'el opuesto de x.']},
    299: {en: ['The value of y is 1 more', 'than the square of x.'],
      es: ['El valor de y es 1 más', 'que el cuadrado de x.']},
    301: {en: ['One quarter of x', 'equals y.'], es: ['La cuarta parte de x', 'es igual a y.']},
  },
  'shared-alg001-l05-p021': {
    5: {
      en: ['A ', 'monomial', ' is an ', 'expression', ' that is a number, a ', 'variable', ' or a'],
      es: ['Un ', 'monomio', ' es una ', 'expresión', ' que es un número, una ', 'variable', ' o un'],
    },
    12: {en: ['product', ' of numbers and variables.'],
      es: ['producto', ' de números y variables.']},
    15: {en: 'Monomials', es: 'Monomios'}, 16: {en: 'Not monomials', es: 'Otros'},
    31: {en: 'z + 1', es: 'z + 1'},
  },
  'shared-alg001-l05-p022': {
    5: {
      en: ['A ', 'binomial', ' is the ', 'sum', ' or ', 'difference', ' of two unlike ', 'monomials', '.'],
      es: ['Un ', 'binomio', ' es la ', 'suma', ' o ', 'diferencia', ' de dos ', 'monomios', ' no semejantes.'],
      shift: {en: {3: -18, 4: -17, 5: -24, 6: -41, 7: 8}, es: {3: -21, 4: -20, 5: -28, 6: -44, 7: -68, 8: -86}},
    },
    12: {en: 'Two addends', es: 'Dos sumandos', size: 19},
    13: {en: 'Not binomials', es: 'No son binomios'},
  },
  'shared-alg001-l05-p023': {
    5: {
      en: ['A ', 'trinomial', ' is a ', 'sum', ' or ', 'difference', ' of three unlike ', 'monomials', '.'],
      es: ['Un ', 'trinomio', ' es una ', 'suma', ' o ', 'diferencia', ' de tres ', 'monomios', ' no semejantes.'],
      shift: {en: {3: -18, 4: -17, 5: -24, 6: -41, 7: 8}, es: {3: -9, 4: -8, 5: -20, 6: -37, 7: -59, 8: -84}},
    },
    12: {en: 'Trinomials', es: 'Trinomios'}, 13: {en: 'Not trinomials', es: 'No son trinomios'},
  },
  'shared-alg001-l05-p024': {
    6: {en: ['Count the terms in each ', 'expression', ' and drag it to the correct column.'],
      es: ['Cuenta los términos de cada ', 'expresión', ' y arrástrala a la columna correcta.']},
    11: {en: 'Monomials', es: 'Monomios'}, 12: {en: 'Binomials', es: 'Binomios'},
    13: {en: 'Trinomials', es: 'Trinomios'},
    45: {
      en: ['Combine like terms first. A monomial has', 'one term, a binomial has two, and',
        'a trinomial has three.', 'Try again.'],
      es: ['Reduce los términos semejantes.', 'Un monomio tiene un término,',
        'un binomio dos y un trinomio tres.', 'Inténtalo de nuevo.'],
    },
  },
  'shared-alg001-l05-p025': {
    5: {
      en: ['A ', 'polynomial', ' can be a ', 'monomial', ' or the ', 'sum', ' or ', 'difference', ' of two or'],
      es: ['Un ', 'polinomio', ' puede ser un ', 'monomio', ' o la ', 'suma', ' o ', 'diferencia', ' de dos o'],
    },
    12: {en: 'more monomials.', es: 'más monomios.'},
    14: staysPolynomial, 17: powers, 37: {en: '×', es: '×'},
    21: {en: 'Polynomials', es: 'Polinomios'}, 22: {en: 'Not polynomials', es: 'Otros'},
    23: {en: 'All monomials', es: 'Todos los monomios'},
    24: {en: 'All binomials', es: 'Todos los binomios'},
    25: {en: 'All trinomials', es: 'Todos los trinomios'},
  },
  'shared-alg001-l05-p036': {
    5: {
      en: ['The', ' terms', ' of ', 'monomials', ', ', 'binomials', ', ', 'trinomials', ' and ', 'polynomials', ' can be'],
      es: ['Los', ' términos', ' de ', 'monomios', ', ', 'binomios', ', ', 'trinomios', ' y ', 'polinomios', ' pueden ser'],
    },
    14: {en: ['numbers, ', 'variables', ' or ', 'products', ' of numbers and variables.'],
      es: ['números, ', 'variables', ' o ', 'productos', ' de números y variables.']},
    18: staysPolynomial, 21: powers, 26: {en: 'Term', es: 'Término'},
    27: {en: 'Polynomial?', es: '¿Polinomio?'}, 32: {en: 'No', es: 'No'},
    33: {en: 'The exponent of x is −1.', es: 'El exponente de x es −1.'},
    36: {en: 'The square root has a fractional exponent.',
      es: 'La raíz cuadrada tiene exponente fraccionario.'},
    43: {en: ['A variable remains in the denominator.', 'The exponent of x is −1.'],
      es: ['Queda una variable en el denominador.', 'El exponente de x es −1.']},
  },
  'shared-alg001-l05-p037': {
    6: {en: ['Which expression cannot be a ', 'term', ' of a ', 'polynomial', '?'],
      es: ['¿Qué expresión no puede ser ', 'término', ' de un ', 'polinomio', '?']},
    212: {
      en: ['In a polynomial the ', 'variables', ' have ', 'exponents', ' that are ', 'whole numbers', '.'],
      es: ['En un polinomio las ', 'variables', ' tienen ', 'exponentes', ' que son ', 'enteros no negativos', '.'],
    },
    218: {en: ['Variables cannot remain in the ', 'denominators', ' of the terms.'],
      es: ['No pueden quedar variables en los ', 'denominadores', ' de los términos.']},
  },
  'shared-alg001-l05-p043': {
    6: {
      en: ['Hakeem and Kayla sold school ', 'flags', ' and ', 'stickers', '', ' to raise money.'],
      es: ['Hakeem y Kayla vendieron ', 'banderas', ' y ', 'calcomanías', '', ' para recaudar fondos.'],
      shift: {es: {1: -8, 2: 6, 3: -11, 4: 6, 5: 4}},
    },
    10: {en: 'Hakeem sold 15 flags and 7 stickers. Kayla sold 4 flags',
      es: 'Hakeem vendió 15 banderas y 7 calcomanías. Kayla vendió 4 banderas'},
    11: {en: 'and 17 stickers.', es: 'y 17 calcomanías.'},
    14: {
      en: ['The ', 'variable ', 'F is the price of one flag. S is the price of one sticker.'],
      es: ['La ', 'variable ', 'F es el precio de una bandera y S el de una calcomanía.'],
    },
    17: {en: ['Find the ', 'equation', ' for the total amount of money'],
      es: ['Identifica la ', 'ecuación', ' para el total de dinero']},
    19: {en: 'Hakeem and Kayla raised.', es: 'que reunieron Hakeem y Kayla.'},
  },
  'shared-alg001-l05-p061': {
    155: {en: '(9S+3P)+(5P+5S)=14S+8P', es: '(9S+3P)+(5P+5S)=14S+8P'},
    212: {en: 'S means one shirt. P means one pair of pants.',
      es: 'S es una camisa. P es un par de pantalones.'},
    217: {en: 'Reorder the terms. 9S + 5S + (3P + P)', es: 'Reordena los términos. 9S + 5S + (3P + P)'},
    218: {en: 'Combine like terms. 9S + 5S + (3P + P) = 14S + 4P',
      es: 'Reduce términos semejantes. 9S + 5S + (3P + P) = 14S + 4P'},
    236: {en: 'Malin has 3 pairs', es: 'Malin tiene 3 pares'},
    237: {en: 'Jack has 1 pair', es: 'Jack tiene 1 par'},
    239: {
      en: ['Use S for one shirt and P for one pair of pants.',
        'Altogether there are 14 shirts and 4 pairs of pants, or 14S + 4P.'],
      es: ['Usa S para una camisa y P para un par de pantalones.',
        'En total hay 14 camisas y 4 pares de pantalones, o 14S + 4P.'],
    },
  },
};

// Keep the animation's own reveal times, positions, alpha and masks.
export function drawAlgebraExample(ctx: CanvasRenderingContext2D, o: DisplayObject, matrix: Matrix,
  lang: 'en' | 'es' = 'en') {
  const key = o.rtx.page.placement.animationId;
  // The revised formula already includes the divisor 2. The old fraction was
  // a separate numerator/denominator object and a separate rule.
  if (key === 'shared-alg001-l04-p013' && o.parentClip?.charId === 37) {
    return o.charId === 25 || o.charId === 26;
  }
  // The rewritten hint includes the signed value −5. Keep the separate
  // underline on answer A, which uses the same shape at another depth.
  if (key === 'shared-alg001-l11-p029' && o.parentClip?.charId === 203 &&
      o.charId === 50 && o.depth === 13) return true;
  // The divisor −5 is now a single signed number. The original negative
  // sign was a separate stroke in just these two views of the third step.
  if (key === 'shared-alg001-l11-p041' && o.charId === 116 &&
      ((o.parentClip?.charId === 127 && o.depth === 49) ||
       (o.parentClip?.charId === 338 && o.depth === 159))) return true;
  // All four equal signs and the bill have a single run. Keep the original
  // positions so that the independent fraction bars stay between them.
  if (key === 'shared-alg001-l08-p039' && o.charId === 301) {
    ctx.setTransform(matrix.a, matrix.b, matrix.c, matrix.d, matrix.tx, matrix.ty);
    const run = o.def.runs[0];
    ctx.fillStyle = '#111';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.font = run.h + 'px Arial, sans-serif';
    ctx.fillText(lang === 'es' ? 'm' : 'slope', 0, run.y, 850);
    for (const [i, glyph] of run.g.entries()) {
      if (run.str[i] === '=' && glyph[1] < 6000) ctx.fillText('=', glyph[1], run.y);
    }
    ctx.fillText(lang === 'es' ? '$0.10 por minuto' : '$0.10 per minute', 6240, run.y);
    return true;
  }
  // Put the positive half exponent beside the existing square root.
  if (key === 'shared-alg001-l05-p025' && o.parentClip?.charId === 39 && o.charId === 28) {
    ctx.setTransform(matrix.a, matrix.b, matrix.c, matrix.d, matrix.tx, matrix.ty);
    const [a, b, c, d, tx, ty] = o.def.m;
    ctx.transform(a, b, c, d, tx, ty);
    ctx.fillStyle = '#111';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.font = '440px Arial, sans-serif';
    ctx.fillText('x = x', 0, 420);
    const x = ctx.measureText('x = x').width + 20;
    ctx.font = '320px Arial, sans-serif';
    ctx.fillText('½', x, 220);
    return true;
  }
  // The original note showed 20 pesos for one US dollar. The stacks of
  // notes at the end also displayed unrelated denominations.
  if (key !== 'shared-alg001-l04-p035' || o.parentClip?.charId !== 51) return false;
  const amount = o.charId === 21 ? '10.9194' : o.charId === 47 ? '10,919.40' : o.charId === 49 ? '1,000' : '';
  if (!amount) return false;
  const b = o.def.bounds, w = b.xmax - b.xmin, h = b.ymax - b.ymin;
  ctx.setTransform(matrix.a, matrix.b, matrix.c, matrix.d, matrix.tx, matrix.ty);
  ctx.fillStyle = '#f5f9ed';
  ctx.fillRect(b.xmin, b.ymin, w, h);
  ctx.strokeStyle = '#325539';
  ctx.lineWidth = 24;
  ctx.strokeRect(b.xmin, b.ymin, w, h);
  ctx.fillStyle = '#182f1f';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 380px Arial, sans-serif';
  ctx.fillText(amount, b.xmin + w / 2, b.ymin + h / 3, w - 130);
  ctx.font = '330px Arial, sans-serif';
  ctx.fillText(o.charId === 49 ? 'USD' : 'MXN', b.xmin + w / 2, b.ymin + h * .72, w - 130);
  return true;
}

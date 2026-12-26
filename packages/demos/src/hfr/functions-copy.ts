import type {LessonCaptions} from './instruction-copy';

const intercept = {
  en: ['The ', 'y-intercept', ' of this ', 'line', ' is the ', 'y-coordinate', ' of the ', 'point', ' where'],
  es: ['El ', 'intercepto', ' de esta ', 'recta', ' es la ', 'coordenada y', ' del ', 'punto', ' donde'],
};
const crossing = {
  en: ['the y-axis ', 'intersects', ' it.'],
  es: ['el eje y la ', 'corta', '.'],
  shift: {en: {1: 4, 2: -5}},
};
const input = {en: 'Input', es: 'Entrada'};
const output = {en: 'Output', es: 'Salida'};
const unequal = {en: '≠', es: '≠'};
const range = {
  en: ['The ', 'range', ' of a ', 'function', ' is the ', 'set', ' of all its ', 'outputs', '.'],
  es: ['El ', 'rango', ' de una ', 'función', ' es el ', 'conjunto', ' de todas sus ', 'salidas', '.'],
  shift: {es: {6: 34}},
};

export const functionExamples: LessonCaptions = {
  'shared-alg001-l06-p021': {
    6: {
      en: ['A ', 'set', ' of ', 'function values', ' lists outputs. ', 'Ordered pairs', ' link ', 'inputs', ' and'],
      es: ['El ', 'conjunto', ' de ', 'valores de la función', ' da las salidas. ', 'Los pares ordenados', ' unen ', 'entradas', ' y'],
      shift: {es: {2: 20, 3: 18, 4: 28, 5: 24, 6: 31, 7: 30, 8: 29}},
    },
    21: {en: ['outputs', ' in that order.'], es: ['salidas', ' en ese orden.']},
    28: input, 29: output,
  },
  'shared-alg001-l06-p024': {
    5: range, 12: input, 13: output,
    37: {
      en: ['This ', 'function table', ' lists every input and output of the ', 'function', '.'],
      es: ['Esta ', 'tabla', ' muestra cada entrada y salida de la ', 'función', '.'],
    },
    41: {en: ['Select the ', 'range ', 'written in braces.'],
      es: ['Elige el ', 'rango ', 'entre llaves.']},
  },
  'shared-alg001-l06-p031': {
    6: {en: 'At least one friend is coming to Quincy’s birthday party.',
      es: 'Al menos un amigo irá a la fiesta de cumpleaños de Quincy.'},
    8: {en: 'His mom plans to buy 0.5 lb of vegetables per friend.',
      es: 'Su mamá comprará 0.5 libras de verduras por cada amigo.'},
    10: {
      en: ['Use this ', 'function', ' to ', 'calculate', ' how many pounds she needs.'],
      es: ['Usa esta ', 'función', ' para ', 'calcular', ' cuántas libras necesita.'],
    },
    16: {en: 'V is the number of pounds. F counts the friends attending.',
      es: 'V es el número de libras. F cuenta los amigos que asistirán.'},
    18: {en: ['What is the ', 'domain', ' in this situation?'],
      es: ['¿Cuál es el ', 'dominio', ' en este caso?']},
    34: {en: 'Counting numbers', es: 'Enteros positivos'},
  },
  'shared-alg001-l06-p036': {
    5: input, 6: output, 21: {en: '(3, 6)', es: '(3, 6)'},
  },
  'shared-alg001-l06-p050': {
    43: {en: 'Lemonade', es: 'Limonada'},
    44: {en: '$10 per cup', es: '$10 por vaso'},
  },
  'shared-alg001-l07-p008': {
    5: {
      en: ['A', ' ', 'linear function', ' is a ', 'function', ' whose ', 'graph ', 'is a straight ', 'line', '.'],
      es: ['Una', ' ', 'función lineal', ' es una ', 'función', ' cuya ', 'gráfica ', 'es una ', 'recta', '.'],
      shift: {es: {1: 13, 2: 13}},
    },
    12: {
      en: ['A ', 'linear equation', ' is an ', 'equation', ' whose graph is a straight line.'],
      es: ['Una ', 'ecuación lineal', ' es una ', 'ecuación', ' cuya gráfica es una recta.'],
    },
  },
  'shared-alg001-l07-p012': {
    6: {en: ['Drag the slider to set 0.5 as the ', 'slope', ' in the ', 'equation', '.'],
      es: ['Usa el control para poner 0.5 como ', 'pendiente', ' en la ', 'ecuación', '.']},
    11: {en: 'Then click Draw the Line.', es: 'Luego pulsa Draw the Line.'},
  },
  'shared-alg001-l07-p014': {
    44: {
      en: ['Drag the slider to set −1 as the ', 'slope', ' in the ', 'equation', '.'],
      es: ['Usa el control para poner −1 como ', 'pendiente', ' en la ', 'ecuación', '.'],
    },
    49: {en: 'Then click Draw the Line.', es: 'Luego pulsa Draw the Line.'},
    74: {
      en: ['When the ', 'slope', ' of a ', 'line', ' is a ', 'negative number', ', the line goes ', 'downhill', ' from left to right.'],
      es: ['Cuando la ', 'pendiente', ' de una ', 'recta', ' es un ', 'número negativo', ', la recta ', 'baja', ' de izquierda a derecha.'],
    },
  },
  'shared-alg001-l07-p024': {
    25: {en: 'Vertical change −6', es: 'Cambio vertical −6'},
    26: {en: 'Vertical change +4', es: 'Cambio vertical +4'},
    27: {en: 'Horizontal change +2', es: 'Cambio horizontal +2'},
    28: {en: 'Horizontal change +10', es: 'Cambio horizontal +10'},
    29: {en: 'Slope', es: 'Pendiente'},
    30: {en: 'Vertical change', es: 'Cambio vertical'},
    33: {en: 'Horizontal change', es: 'Cambio horizontal'},
    // Include the minus sign in the numerator when the fraction appears,
    // then suppress the separate sign introduced more than 100 frames later.
    35: {en: '−6', es: '−6', shift: {en: {0: -6}, es: {0: -6}}},
    46: {en: '', es: ''},
  },
  'shared-alg001-l07-p025': {
    6: {
      en: ['You can find the', ' slope', ' of a ', 'linear function', ' from its', ' equation', '.'],
      es: ['Se puede hallar la', ' pendiente', ' de una ', 'función lineal', ' con su', ' ecuación', '.'],
    },
    12: {
      en: ['In y = mx + b, the slope m is the ', 'coefficient', ' of the x-', 'term', '.'],
      es: ['En y = mx + b, la pendiente m es el ', 'coeficiente', ' de x en el ', 'término', ' mx.'],
      shift: {es: {1: -16, 2: -24, 3: -18, 4: -15}},
    },
    15: {en: 'For y = b the slope is 0.', es: 'Para y = b, la pendiente es 0.'},
  },
  'shared-alg001-l07-p026': {
    6: {
      en: ['The ', 'slope', ' of a ', 'linear function', ' is the ', 'coefficient ', 'of its x-', 'term', ' when'],
      es: ['La ', 'pendiente', ' de una ', 'función lineal', ' es el ', 'coeficiente ', 'de x en el ', 'término', ' mx'],
    },
    12: {en: 'written as y = mx + b. If y = b, the slope is 0.',
      es: 'al escribir y = mx + b. Si y = b, la pendiente es 0.'},
    14: {en: ['What is the slope of the line whose ', 'equation', ' is y = −5x + 9?'],
      es: ['¿Cuál es la pendiente de la recta cuya ', 'ecuación', ' es y = −5x + 9?']},
  },
  'shared-alg001-l07-p030': {
    '295@121': {en: 'hr', es: 'h'},
    296: {en: 'mi/hr', es: 'mi/h'},
  },
  'shared-alg001-l07-p031': {
    5: {en: 'Nicky sells sunglasses at the mall on weekends. She earns $0.50',
      es: 'Nicky vende gafas de sol los fines de semana. Recibe $0.50'},
    7: {en: 'for each pair she sells. Every weekend she pays $25',
      es: 'por cada par vendido. Cada fin de semana paga $25'},
    8: {en: 'to rent her booth.', es: 'por alquilar su puesto.'},
    11: {
      en: ['Write a ', 'linear function', ' for her weekend earnings after the booth fee as'],
      es: ['Escribe una ', 'función lineal', ' para la ganancia neta de Nicky en un fin de semana en'],
    },
    16: {
      en: ['a', ' function', ' of the number of pairs sold. Use the ', 'variable', ' M for her net'],
      es: ['', 'función', ' del número de pares vendidos. Usa la ', 'variable', ' M para la'],
    },
    20: {en: 'earnings in dollars and S for the number of pairs she sells.',
      es: 'ganancia neta en dólares y S para el número de pares vendidos.'},
  },
  'shared-alg001-l07-p040': {
    134: {
      en: ['The ', 'variables', ' in the ', 'equation ', 'of a ', 'linear function', ' appear',
        'in the simplified form y = mx + b.',
        'First powers have ', 'exponents of 1. The listed square and cube fail.',
        'In this form, x cannot be in the ', 'denominator', ' of a ', 'fraction.'],
      es: ['Las ', 'variables', ' en la ', 'ecuación ', 'de una ', 'función lineal', ' aparecen',
        'en la forma simplificada y = mx + b.',
        'Aquí se permiten ', 'exponentes de 1. Se descartan x² y x³.',
        'En esta forma, x no aparece en el ', 'denominador', ' de una ', 'fracción.'],
    },
    149: {en: ['Which ', 'equation', ' is the rule for a ', 'linear function?'],
      es: ['¿Qué ', 'ecuación', ' representa una ', 'función lineal?']},
  },
  'shared-alg001-l07-p043': {
    219: {
      en: ['The', ' slope', ' of a ', 'linear function', ' is the ', 'coefficient', ' of the',
        'independent', ' ', 'variable', ' x in the form y = mx + b.'],
      es: ['La', ' pendiente', ' de una ', 'función lineal', ' es el ', 'coeficiente', ' de la',
        'variable', ' ', 'independiente', ' x en la forma y = mx + b.'],
    },
  },
  'shared-alg001-l07-p045': {
    402: {
      en: ['In y = mx + b, the y-intercept is the ', 'constant', ' term b.'],
      es: ['En y = mx + b, el corte con el eje y es la ', 'constante', ' b.'],
    },
  },
  'shared-alg001-l07-p046': {
    14: {
      en: ['Graph', ' the ', 'linear function', ' y =     x + 2 using the ', 'slope', ' and ', 'y-intercept', '.',
        'Click the y-intercept. Then move up 1 unit and right 3 units.',
        'Click the ', 'coordinates', ' of that point.', 'When ready, click Draw the Line.'],
      es: ['Grafica', ' la ', 'función lineal', ' y =     x + 2 con la ', 'pendiente', ' y el ', 'intercepto', '.',
        'Pulsa el corte con el eje y. Sube 1 unidad y avanza 3 a la derecha.',
        'Marca las ', 'coordenadas', ' de ese punto.', 'Luego pulsa Draw the Line.'],
    },
    104: {
      en: ['The ', 'y-intercept', ' of this ', 'linear function', ' is the ', 'constant term', '.'],
      es: ['El ', 'intercepto', ' de esta ', 'función lineal', ' es el ', 'término constante', '.'],
    },
    109: {en: ['The ', 'slope', ' is the ', 'coefficient', ' of x in y = mx + b.'],
      es: ['La ', 'pendiente', ' es el ', 'coeficiente', ' de x en y = mx + b.']},
  },
  'shared-alg001-l07-p047': {
    179: {
      en: ['Here, divide the ', 'vertical length', ' of the ', 'triangle ', 'by the ', 'horizontal', ' length.',
        'Check the scales in dollars and minutes', 'on the ', 'axes', '. The slope is positive.'],
      es: ['Aquí divide la ', 'longitud vertical', ' del ', 'triángulo ', 'entre la ', 'horizontal', '. Usa dólares y minutos.',
        'Revisa las escalas de las dos cantidades', 'en los ', 'ejes', '. La pendiente es positiva.'],
    },
    423: {en: 'Change in dollars', es: 'Cambio en dólares'},
    428: {en: 'Change in minutes', es: 'Cambio en minutos'},
    445: {en: '= 0.10', es: '= 0.10'},
  },
  'shared-alg001-l07-p052': {
    72: {en: 'Function Match Game', es: 'Empareja funciones'},
  },
  'shared-alg001-l07-p059': {
    212: {
      en: ['In y = mx + b the ', 'variables', ' have ', 'exponents', ' 1.'],
      es: ['En y = mx + b las ', 'variables', ' llevan ', 'exponentes', ' 1.'],
    },
    214: {
      en: ['In C, y = √x. The ', 'square roots', ' give a curve.'],
      es: ['En C, y = √x. Las ', 'raíces cuadradas', ' dan una curva.'],
    },
    216: {en: 'D is linear. y = x − 1', es: 'D es lineal. y = x − 1'},
  },
  'shared-alg001-l07-p060': {
    16: {
      en: ['The ', 'graph', ' shows the amount D in Gina’s account, in dollars, as a ', 'function', ' of weeks W.',
        'Each week she saves her allowance.',
        'She spends none of it. ', 'Calculate', ' the ', 'slope', ' of the', ' line', ' to find her weekly allowance.'],
      es: ['La ', 'gráfica', ' muestra el saldo D de la cuenta de Gina, en dólares, en ', 'función', ' de las semanas W.',
        'Cada semana guarda su mesada.',
        'No gasta nada de ella. ', 'Calcula', ' la ', 'pendiente', ' de la', ' recta', ' para hallar su mesada semanal.'],
    },
    270: {en: ['Slope equals the change in dollars', 'divided by the change in weeks.'],
      es: ['Divide el cambio en dólares', 'entre el cambio en semanas.']},
    314: {
      en: ['Slope equals the ', 'vertical', ' change in dollars', 'divided by the ', 'horizontal', ' change in weeks.'],
      es: ['Divide el cambio ', 'vertical', ' en dólares', 'entre el cambio ', 'horizontal', ' en semanas.'],
    },
  },
  'shared-alg001-l08-p007': {
    12: {
      en: ['A ', 'linear equation', ' is an ', 'equation', ' whose ', 'graph', ' is a straight ', 'line', '.'],
      es: ['Una ', 'ecuación lineal', ' es una ', 'ecuación', ' cuya ', 'gráfica', ' es una ', 'recta', '.'],
    },
    54: {en: 'Which equation is linear?', es: '¿Cuál ecuación es lineal?'},
  },
  'shared-alg001-l08-p013': {
    49: {
      en: ['Set 0 for the ', 'slope', ' and 0 for the ', 'y-intercept', '. Click Draw the Line.'],
      es: ['Pon 0 en la ', 'pendiente', ' y 0 en el ', 'intercepto', '. Pulsa Draw the Line.'],
    },
    79: {
      en: ['When the ', 'slope', ' of a ', 'line', ' is 0, the line is horizontal.'],
      es: ['Cuando la ', 'pendiente', ' de una ', 'recta', ' es 0, la recta es horizontal.'],
    },
  },
  'shared-alg001-l08-p014': {5: intercept, 45: crossing},
  'shared-alg001-l08-p015': {5: intercept, 12: crossing},
  'shared-alg001-l08-p020': {
    6: {
      en: ['Which of these ', 'equations', ' is a ', 'linear equation', '?'],
      es: ['¿Cuál de estas ', 'ecuaciones', ' es una ', 'ecuación lineal', '?'],
    },
  },
  'shared-alg001-l08-p021': {
    30: {en: ['vertical length', ' = 6'], es: ['longitud vertical', ' = 6']},
    34: {en: 'vertical length = 4', es: 'longitud vertical = 4'},
    36: {en: ['horizontal', ' length = 2'], es: ['horizontal', ' = 2']},
    38: {en: 'horizontal length = 10', es: 'longitud horizontal = 10'},
    45: {en: 'change in y', es: 'cambio en y'},
    46: {en: 'change in x', es: 'cambio en x'},
    49: {en: '−6', es: '−6', shift: {en: {0: -6}, es: {0: -6}}},
    55: {en: '', es: ''},
  },
  'shared-alg001-l08-p030': {
    164: {en: ['Which ', 'equation', ' is a ', 'linear equation', '?'],
      es: ['¿Qué ', 'ecuación', ' es una ', 'ecuación lineal', '?']},
    201: {
      en: ['The', ' graph', ' of a', ' linear equation', ' is a straight', ' line', '.',
        'Choose the ', 'equation', ' whose graph does not ', 'bend', '.'],
      es: ['La', ' gráfica', ' de', ' una ecuación lineal', ' es una', ' recta', '.',
        'Elige la ', 'ecuación', ' cuya gráfica no se ', 'curva', '.'],
    },
  },
  'shared-alg001-l08-p031': {
    134: {
      en: ['A ', 'linear equation', ' may omit an x-', 'term', ', a y-term or the ', 'constant', ' term.'],
      es: ['Una ', 'ecuación lineal', ' puede omitir un ', 'término', ' con x, uno con y o la ', 'constante', '.'],
    },
    135: {en: ['The ', 'variables ', 'in Ax + By = C require A ≠ 0 or B ≠ 0.'],
      es: ['Las ', 'variables ', 'en Ax + By = C exigen A ≠ 0 o B ≠ 0.']},
    136: {en: ['Use first-power ', 'exponents', ' of 1.'],
      es: ['Usa variables con ', 'exponentes', ' 1.'], endInset: -60},
    140: {
      en: ['In this form, variables cannot ', 'divide', ' or be in a ', 'denominator ', 'of a ', 'fraction.'],
      es: ['Aquí no usamos variables para ', 'dividir', ' ni en el ', 'denominador ', 'de una ', 'fracción.'],
    },
    165: {en: ['Which ', 'equation', ' is a ', 'linear equation', '?'],
      es: ['¿Qué ', 'ecuación', ' es una ', 'ecuación lineal', '?']},
  },
  'shared-alg001-l08-p032': {
    83: {en: ['What is the', ' slope ', 'of the ', 'linear equation', ' whose ', 'graph', ' is shown?'],
      es: ['¿Cuál es la', ' pendiente ', 'de la ', 'ecuación lineal', ' de esta ', 'gráfica', '?']},
    308: {en: 'Vertical change +8', es: 'Cambio vertical +8'},
    316: {en: 'Horizontal change +6', es: 'Cambio horizontal +6'},
    318: {en: 'Change in y', es: 'Cambio en y'},
    321: {en: 'Change in x', es: 'Cambio en x'},
  },
  'shared-alg001-l08-p038': {
    18: {
      en: ['Graph', ' the ', 'linear equation', ' y =     x + 2 using the ', 'slope', ' and ', 'y-intercept', '.',
        'Click the y-intercept. Then go up 1 unit and right 3 units. Select',
        'the ', 'coordinates', ' of that point and click Draw the Line.'],
      es: ['Grafica', ' la ', 'ecuación lineal', ' y =     x + 2 con la ', 'pendiente', ' y el ', 'intercepto', '.',
        'Marca el corte con el eje y. Sube 1 y avanza 3 a la derecha. Pulsa',
        'las ', 'coordenadas', ' de ese punto y luego Draw the Line.'],
    },
  },
  'shared-alg001-l08-p039': {
    27: {
      en: ['Here, divide the ', 'vertical', ' length of the ', 'triangle', '', 'by the ', 'horizontal',
        ' length. ', 'Calculate', ' the', 'change by reading the scale on each',
        '', 'axis', '. Then divide.'],
      es: ['Mide el lado ', 'vertical', ' de este ', 'triángulo', '', 'y el lado ', 'horizontal',
        '. ', 'Calcula', ' el', 'aumento en dólares y el aumento en minutos.',
        'Usa cada ', 'eje', ' y divide.'],
    },
    68: {
      en: ['The ', 'graph', ' shows Alex’s phone bill b in dollars for a talking time t', 'in minutes. ',
        'Calculate', ' the ', 'slope', ' of the ', 'line', ' to find the charge per minute.'],
      es: ['La ', 'gráfica', ' muestra la factura telefónica b de Alex en dólares según el tiempo t', 'en minutos. ',
        'Calcula', ' la ', 'pendiente', ' de la ', 'recta', ' para hallar el precio por minuto.'],
    },
    86: {en: '$0.10 per minute', es: '$0.10 por minuto'},
    302: {en: 'vertical change', es: 'cambio vertical'},
    303: {en: 'horizontal change', es: 'cambio horizontal'},
  },
  'shared-alg001-l08-p047': {
    17: {en: ['What is the ', 'slope', ' of the ', 'linear equation', ' whose ', 'graph', ' is shown?'],
      es: ['¿Cuál es la ', 'pendiente', ' de la ', 'ecuación lineal', ' de esta ', 'gráfica', '?']},
    // The enlarged work panel uses different depths from its thumbnail.
    '254@17': {en: '|m| =', es: '|m| ='},
    '254@25': {en: 'm =', es: 'm ='},
    '256@27': {en: 'change in y', es: 'cambio en y'},
    '257@28': {en: 'change in x', es: 'cambio en x'},
    '254@143': {en: '|m| =', es: '|m| ='},
    '254@151': {en: 'm =', es: 'm ='},
    '256@153': {en: 'change in y', es: 'cambio en y'},
    '257@154': {en: 'change in x', es: 'cambio en x'},
    253: {en: ['The line is ', 'downhill', ', so m is negative.'],
      es: ['La recta ', 'baja', ', así que m es negativa.']},
  },
  'shared-alg001-l09-p012': {
    6: {
      en: ['The token is worth 25¢. The ', 'quantities', ' on each card give ratios.'],
      es: ['La ficha vale 25¢. Las ', 'cantidades', ' de cada tarjeta forman razones.'],
    },
    11: {
      en: ['Use ', 'Proportional', ' for equal ratios. Otherwise use ', 'Non-Proportional', '.'],
      es: ['Usa ', 'Proporcional', ' si las razones son iguales. Si no, ', 'No proporcional', '.'],
    },
    17: {en: 'Proportional', es: 'Proporcional'}, 18: {en: 'Non-Proportional', es: 'No proporcional'},
    43: {en: 'Proportional', es: 'Proporcional'}, 44: {en: 'Non-Proportional', es: 'No proporcional'},
    '24@26': {en: '?', es: '?'}, '24@6': {en: '?', es: '?'},
    72: {en: ['Compare all ratios on this card.', 'Are they equal? Try again.'],
      es: ['Compara todas las razones de la tarjeta.', '¿Son iguales? Inténtalo de nuevo.']},
    74: {en: ['If even one ratio differs, the card goes in', 'the Non-Proportional column. Try again.'],
      es: ['Si una sola razón es distinta, usa la columna', 'No proporcional. Inténtalo de nuevo.']},
  },
  'shared-alg001-l09-p038': {
    129: {en: ['Substitute each value for M. Only one value', 'makes the two ratios equal.'],
      es: ['Sustituye M por cada opción. Solo un valor', 'hace iguales las dos razones.']},
    // B, C and D fail both the direct and the reduced comparison.
    '101@41': unequal, '101@47': unequal, '101@107': unequal, '101@113': unequal,
    '101@14': unequal, '101@20': unequal, '101@80': unequal, '101@86': unequal,
    '101@27': unequal, '101@33': unequal, '101@93': unequal, '101@99': unequal,
  },
};

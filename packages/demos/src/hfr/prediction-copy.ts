import type {LessonCaptions} from './instruction-copy';
import type {DisplayObject} from './display';
import type {MathLanguage} from './math-corrections';

const equallyLikely = {en: 'total equally likely outcomes', es: 'total de resultados equiprobables'};
const favorable = {en: 'number of favorable outcomes', es: 'resultados favorables'};
const fractionRule = {
  en: ['Theoretical probability', ' is the ', 'ratio', ' of results that satisfy the ', 'event', ' to the',
    '', 'total', ' number of possible ', 'outcomes', ' when all are equally likely.'],
  es: ['Probabilidad teórica', ' es la ', 'razón', ' de casos favorables al ', 'evento', ' entre el',
    '', 'total', ' de posibles ', 'resultados', ' cuando todos son equiprobables.'],
};
const fairRoll = {en: 'Roll a fair six-sided die. What is the probability of an even number?',
  es: 'Lanza un dado equilibrado de seis caras. ¿Cuál es la probabilidad de obtener un número par?'};
const plausible = {en: 'Plausible', es: 'Plausible'};
const carTrend = {
  en: ['We can ', 'predict', ' from the ', 'linear trend line', ' that a $40,000 model may sell',
    'fewer cars than a $30,000 model. The graph suggests this ', 'event', ' could occur.',
    'It does not tell us the probability.'],
  es: ['Podemos ', 'predecir', ' según la ', 'tendencia lineal', ' que un modelo de $40,000 podría',
    'venderse menos que uno de $30,000. La gráfica indica que este ', 'evento', ' es posible.',
    'No indica su probabilidad.'],
};
const observedTails = {en: '40% of these flips were tails.', es: 'En el 40% de estos lanzamientos salió cruz.'};
const coinResults = {
  en: ['60% ', 'estimate', ' from ', 'flips', ' showing ', 'heads.'],
  es: ['60% ', 'estimado', ' según los ', 'tiros', ' con ', 'cara.'],
};

export const predictionCopy: LessonCaptions = {
  'shared-dat001-l06-p010': {
    5: {en: ['Think about a ', 'probability experiment', '. Consider each possible',
      'outcome', '. What is ', 'certain', ' even before you make a random', 'selection?'],
      es: ['Piensa en un ', 'experimento de probabilidad', '. Considera cada posible',
        'resultado', '. ¿Qué es ', 'seguro', ' antes de hacer la selección', 'al azar?']},
    16: {en: ['Pick a zoo animal at random', 'from a lion, a tiger and a bear.'],
      es: ['Elegir al azar entre un león,', 'un tigre y un oso.']},
    19: {en: 'Pick a color from five different colors.', es: 'Elegir al azar entre cinco colores distintos.'},
    22: {en: 'Draw a number from 1 to 10 at random.', es: 'Sacar un número del 1 al 10 al azar.'},
    25: {en: ['Draw a yellow marble from a bag', 'containing only yellow marbles.'],
      es: ['Sacar una canica amarilla de una bolsa', 'que solo contiene canicas amarillas.']},
  },
  'shared-dat001-l06-p016': {
    15: {en: 'Suppose 1 in 2,000 games is defective.', es: 'Supón que 1 de cada 2,000 juegos tiene un defecto.'},
    '28@95': {en: '≈', es: '≈'},
    100: {en: '0.0025 < 0.01 = 1%', es: '0.0025 < 0.01 = 1%'},
  },
  'shared-dat001-l06-p017': {
    6: {en: ['On', ' average', ', 1 in 15,000 visitors tries every ride at an amusement park.'],
      es: ['En', ' promedio', ', 1 de cada 15,000 visitantes de un parque prueba todas las atracciones.']},
    10: {en: ['Assuming six visitors decide independently, ', 'estimate', ' the ', 'probability', ''],
      es: ['Si seis visitantes deciden de manera independiente, ', 'estima', ' la ', 'probabilidad', '']},
    13: {en: 'that at least one tries every ride.', es: 'de que al menos uno las pruebe todas.'},
    190: {en: '0.0000667 × 6 ≈ 0.0004', es: '0.0000667 × 6 ≈ 0.0004'},
  },
  'shared-dat001-l06-p025': {
    22: {en: ['Flip a fair coin 20 times. Record', 'each result.'], es: ['Lanza 20 veces una moneda equilibrada.', 'Anota cada resultado.']},
    107: favorable, 108: equallyLikely, 112: favorable, 113: equallyLikely,
    117: {en: ['After 1,000 independent ', 'trials', ', the two ', 'probabilities', ' are usually close.'],
      es: ['Después de 1,000 ', 'intentos', ' independientes, las ', 'probabilidades', ' suelen ser parecidas.']},
    121: {en: 'Expect roughly', es: 'Esperamos cerca de'},
    122: {en: ['of all flips to come up ', 'heads', '.'], es: ['de los lanzamientos con ', 'cara', '.']},
  },
  'shared-dat001-l06-p026': {
    66: {en: ['the ', 'ratio', ' of results favorable to',
      'an ', 'event', ' to the overall ', 'total', '', 'for equally likely outcomes'],
      es: ['la ', 'razón', ' de casos favorables a',
        'un ', 'evento', ' entre el número ', 'total', '', 'si todos son equiprobables']},
    95: favorable, 96: equallyLikely,
  },
  'shared-dat001-l06-p027': {
    20: {en: 'Price per 500 kWh ($)', es: 'Precio por 500 kWh ($)'},
    29: {en: ['From this ', 'trend,', ' ', 'predict', ' the ', 'chance', ' of a price between $50 and $60',
      'in 2000 if the trend continues.'],
      es: ['Según la ', 'tendencia,', ' ', 'predice', ' la ', 'probabilidad', ' de un precio entre $50 y $60',
        'en 2000 si la tendencia continúa.']},
    46: {en: 'Guaranteed', es: 'Seguro'}, 50: plausible, 255: plausible,
    47: {en: '0%', es: '0%'}, 41: {en: '50%', es: '50%'},
    69: carTrend,
  },
  'shared-dat001-l06-p028': {
    14: {
      en: ['In baseball, the batting ', 'average', ' is determined by ', 'calculating', ' hits divided by',
        'official at bats. For a hit or no hit, the ', 'sample space', ' has two results.',
        'Each at bat counts as a trial. Walks are excluded.',
        'For this question a hit is the favorable ', 'outcome', '.'],
      es: ['En béisbol, el ', 'promedio', ' de bateo se obtiene al ', 'calcular', ' hits entre turnos',
        'oficiales. Al anotar si hay un hit, el ', 'espacio muestral', ' tiene dos resultados.',
        'Cada turno oficial cuenta como un intento. No se incluyen las bases por bolas.',
        'Para este ejemplo, un hit es el ', 'resultado', ' favorable.'],
    },
    18: {en: 'With 3 hits in 10 official at bats, the batting average is 3/10 = .300.',
      es: 'Con 3 hits en 10 turnos oficiales, el promedio de bateo es 3/10 = .300.'},
    17: {en: 'A batting average uses three decimal places. 3/10 = 300/1,000.',
      es: 'El promedio de bateo usa tres decimales. 3/10 = 300/1,000.'},
    23: {
      en: ['This suggests a 30% ', 'probability', ' of a hit if that rate continues. ', 'Predict', ' the ',
        'outcome', ' for a player with a batting ', 'average', ' of .600. How likely is a hit?'],
      es: ['Esto sugiere un 30% de ', 'probabilidad', ' de un hit si la tasa se mantiene. ', 'Predice', ' el ',
        'resultado', ' para un jugador con un ', 'promedio', ' de .600. ¿Es probable un hit?'],
    },
    57: {en: 'Certain', es: 'Seguro'}, 58: {en: 'Impossible', es: 'Imposible'},
    63: {en: 'Unlikely', es: 'Poco probable'}, 66: {en: 'Likely', es: 'Probable'},
    82: {en: ['Batting ', 'averages', ' are ', 'calculated', ' using hits. The ', 'probability', ' of a future hit',
      'can be estimated from this rate.'],
      es: ['Los ', 'promedios', ' se ', 'calculan', ' con los hits. La ', 'probabilidad', ' de un hit futuro',
        'se puede estimar con esta tasa.']},
    83: {en: 'Example for a .300 batting average', es: 'Ejemplo de un promedio de .300'},
    85: {en: 'At this rate, a hit is less likely than a miss.', es: 'Con esta tasa, es más probable no dar un hit.'},
    260: {en: 'P(hit) ≈', es: 'P(hit) ≈'},
    265: {en: '60%. A hit is likely if the rate continues.', es: '60%. Es probable un hit si la tasa se mantiene.'},
  },
  'shared-dat001-l06-p029': {
    11: {en: ['In a hypothetical population of 250 million people, suppose there are',
      'approximately', ' 80 deaths from lightning in one year. Using this rate for all people,',
      'what is the estimated annual', 'probability', ' that one person dies from lightning? You may use a calculator.'],
      es: ['En una población imaginaria de 250 millones de personas, supón que hay',
        'aproximadamente', ' 80 muertes por rayos en un año. Usa esta tasa para todos.',
        '¿Cuál es la estimación anual de la', 'probabilidad', ' de que una persona muera por un rayo? Puedes usar la calculadora.']},
    216: {en: 'Scientific notation expresses this very small number as 3.2 × 10⁻⁷.',
      es: 'En notación científica, este número tan pequeño se escribe 3.2 × 10⁻⁷.'},
    55: fairRoll, 59: equallyLikely, 68: favorable, 87: favorable, 88: equallyLikely, 92: favorable,
  },
  'shared-dat001-l06-p030': {50: fairRoll, 54: equallyLikely, 63: favorable, 64: fractionRule},
  'shared-dat001-l06-p031': {
    48: fairRoll, 52: equallyLikely, 61: favorable, 62: fractionRule,
    63: {en: ['We can ', 'predict', ' that about half the rolls of a fair die will be even',
      'over many trials. The even numbers are 2, 4 and 6.'],
      es: ['Podemos ', 'predecir', ' que cerca de la mitad de los lanzamientos de un dado',
        'equilibrado darán números pares en muchos intentos. Son 2, 4 y 6.']},
    207: {en: 'Estimated rate =', es: 'Tasa estimada ='},
    211: {en: 'Estimated share eating enough vegetables × 25', es: 'Proporción estimada que come suficientes verduras × 25'},
    216: {en: 'Total number of students in class', es: 'Total de estudiantes de la clase'},
    224: {en: 'or 20%', es: 'o 20%'},
    218: {en: 'Given percentage of people eating enough vegetables =', es: 'Porcentaje de personas que comen suficientes verduras ='},
    226: {en: 'Estimated count for this class = 20% of 25 = 5', es: 'Cantidad estimada en la clase = 20% de 25 = 5'},
    234: {en: 'If this rate applies, we expect about 5 of 25 students to eat enough vegetables',
      es: 'Si se aplica esta tasa, unos 5 de los 25 estudiantes comerán suficientes verduras'},
    235: {en: 'today, or 1 in 5.', es: 'hoy, o 1 de cada 5.'},
  },
  'shared-dat001-l06-p032': {
    25: {en: ['What is the ', 'experimental probability', ' of rolling a 2 based on this',
      'table of ten trials?'], es: ['¿Cuál es la ', 'probabilidad experimental', ' de obtener un 2 según esta',
        'tabla de diez intentos?']},
    88: coinResults, 92: observedTails,
  },
  'shared-dat001-l06-p034': {
    130: observedTails,
    134: {en: '60% of these flips were heads.', es: 'En el 60% de estos lanzamientos salió cara.'},
  },
  'shared-dat001-l06-p035': {
    122: favorable, 123: equallyLikely, 167: favorable, 168: equallyLikely,
  },
  'shared-dat001-l06-p042': {
    17: {en: ['Use the ', 'trend', ' shown in the ', 'graph', '. Can we give a ', 'probability', ' for employment in 2007',
      'between 0.55 and 0.65 million? Pick the best statement.'],
      es: ['Usa la ', 'tendencia', ' que muestra la ', 'gráfica', '. ¿Qué ', 'probabilidad', ' hay de tener entre',
        '0.55 y 0.65 millones de empleos en 2007? Elige una opción.']},
    33: {en: 'Impossible', es: 'Imposible'}, 36: {en: 'Exactly 50%', es: '50% exacto'},
    39: {en: 'Guaranteed', es: 'Seguro'}, 42: {en: 'Plausible estimate', es: 'Estimación plausible'},
    86: {en: ['Is a forecast of', '0.55 to 0.65 million', 'jobs reasonable', 'for 2007?'],
      es: ['¿Es razonable prever', 'entre 0.55 y 0.65', 'millones de empleos', 'en 2007?']},
    137: {en: ['The ', 'line of best fit', ' is near the ', 'data', '', 'clusters', '. Use the', '',
      'range', ' from the ', 'least', ' to the ', 'greatest', ' value. A forecast near',
      '0.60 million is plausible if the trend continues.'],
      es: ['La ', 'recta de ajuste', ' pasa cerca de los ', 'datos', '', 'agrupados', '. Usa el', '',
        'rango', ' entre el ', 'menor', ' y el ', 'mayor', ' valor. Unos 0.60 millones',
        'es una estimación plausible si se mantiene la tendencia.']},
    146: {en: 'A plausible estimate', es: 'Una estimación plausible'},
    153: {en: '≈ 0.65 − 0.50 = 0.15 million jobs', es: '≈ 0.65 − 0.50 = 0.15 millones de empleos'},
    159: {en: ['The last value is near 0.60 million.', 'A similar value in 2007 is plausible.'],
      es: ['El último valor es de unos 0.60 millones.', 'Una cifra parecida en 2007 es plausible.']},
    160: {en: ['The graph alone cannot give an exact', 'probability for that forecast.'],
      es: ['La gráfica por sí sola no determina la', 'probabilidad exacta de esa predicción.']},
    172: carTrend,
  },
  'shared-dat001-l06-p043': {
    17: {en: ['Use the midpoint of 9–12% for the ', 'population', ' share of left-handed people. In a class of 25,',
      'predict', ' the number who are left-handed. Round to the nearest student.'],
      es: ['Usa el punto medio entre 9% y 12% de la ', 'población', ' como proporción de personas zurdas.',
        'Predice', ' cuántas habrá en una clase de 25. Redondea al entero más cercano.']},
    94: {en: ['Estimated count = rate × class size', 'Midpoint rate = 10.5%'],
      es: ['Cantidad estimada = tasa × total de la clase', 'Tasa media = 10.5%']},
    96: {en: '', es: ''},
    97: {en: ['Low end   0.09 × 25 = 2.25 students', ''], es: ['Extremo inferior   0.09 × 25 = 2.25', '']},
    98: {en: ['High end   0.12 × 25 = 3 students', ''], es: ['Extremo superior   0.12 × 25 = 3', '']},
    100: {en: 'Midpoint =', es: 'Punto medio ='},
    99: {en: '2.625 ≈ 3 students', es: '2.625 ≈ 3 estudiantes'},
    121: {en: ['Check the rounded count as a share of the class.', ''], es: ['Comprueba qué fracción de la clase representa el número redondeado.', '']},
    124: {en: '= 12%. This is in the given', es: '= 12%. Está en el'},
    125: {en: 'range of rates.', es: 'rango de tasas.'},
    137: {en: 'Expected count eating enough vegetables = 20% of 25 = 5', es: 'Cantidad estimada que come suficientes verduras = 20% de 25 = 5'},
  },
  'shared-dat001-l06-p044': {
    121: {en: '30% − 25% = 0.05', es: '30% − 25% = 0.05'},
    136: {en: '5% = 0.05. The rates differ by 5 percentage points.', es: '5% = 0.05. La diferencia es de 5 puntos porcentuales.'},
    160: favorable, 161: equallyLikely,
    188: {en: ['60% ', 'estimate', ' from ', 'flips', ' showing ', 'heads', '.'],
      es: ['60% ', 'estimado', ' de ', 'tiros', ' con ', 'cara', '.']},
  },
};

// These sentences are split into individual glyphs or static fractions. Use
// the same reveal frame and stage positions as the original glyph groups.
export function drawProbabilityExample(c: CanvasRenderingContext2D, o: DisplayObject, lang: MathLanguage) {
  const name = o.rtx.page.placement.animationId;
  const es = lang === 'es';
  const depth = o.depth;
  const parent = o.parentClip?.charId;
  if (name === 'shared-dat001-l06-p016' && parent === 101 && o.charId >= 40 &&
      ((depth >= 29 && depth <= 70) || (depth >= 73 && depth <= 78))) {
    c.fillStyle = '#111827';
    c.font = '18px Arial, sans-serif';
    if (depth === 70 && o.charId === 63) {
      c.fillStyle = '#0000cd';
      c.fillText(es ? 'Probabilidad' : 'Probability', 192, 269, 91);
      c.fillStyle = '#111827';
      c.fillText(es ? 'de al menos un defecto en 5 compras independientes' :
        'of at least one defect in 5 independent purchases', 288, 269, 440);
    } else if (depth === 78) {
      c.fillText('P(≥ 1)', 195, 297);
    }
    return true;
  }
  if (name === 'shared-dat001-l06-p025' && parent === 127 && depth >= 132 && depth <= 183 && o.charId !== 83) {
    if (depth === 161 || depth === 183) {
      c.fillStyle = '#141d25';
      c.font = '15px Arial, sans-serif';
      if (depth === 161) c.fillText(es ? 'Una moneda equilibrada' : 'A fair coin has two sides', 455, 156, 222);
      else c.fillText(es ? 'da cara o cruz al 50%.' : 'with equal chances.', 455, 177, 151);
    }
    return true;
  }
  if (name === 'shared-dat001-l06-p028') {
    if (parent === 267 && [5,6,9,10,11,12,14,15].includes(depth)) return true;
    if (parent === 102 && depth >= 14 && depth <= 25) {
      if (depth === 14) {
        c.font = '18px Arial, sans-serif';
        c.fillStyle = '#131b23';
        c.fillText(es ? 'Promedio = hits ÷ turnos oficiales' : 'Batting average = hits ÷ official at bats', 76, 334);
        c.fillText(es ? '3 ÷ 10 = 0.300 = 30% de los turnos' : '3 ÷ 10 = 0.300 = 30% of the at bats', 76, 382);
      }
      return true;
    }
  }
  return false;
}

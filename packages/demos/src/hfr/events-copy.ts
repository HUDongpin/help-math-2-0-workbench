import type {LessonCaptions} from './instruction-copy';
import type {DisplayObject} from './display';
import type {MathLanguage} from './math-corrections';

const dieSpace = {en: 'S = {1, 2, 3, 4, 5, 6}', es: 'S = {1, 2, 3, 4, 5, 6}'};
const oneRoll = {
  en: ['Experiment', '   Roll two six-sided dice once.'],
  es: ['Experimento', '   Lanza dos dados de seis caras una sola vez.'],
};
const disjoint = {
  en: ['Select the ', 'mutually exclusive events', '.'],
  es: ['Elige los ', 'eventos mutuamente excluyentes', '.'],
};
const sevenDoubles = {en: 'A sum of seven and a double', es: 'Una suma de siete y un doble'};
const chances = {
  en: ['Over many independent trials under the same conditions, the observed',
    'proportion tends to approach the theoretical probability.'],
  es: ['Con muchos intentos independientes en las mismas condiciones, la proporción',
    'observada tiende a acercarse a la probabilidad teórica.'],
};
const tails = {
  en: ['40% of these flips showed ', 'tails', '.'],
  es: ['El 40% de los tiros dio ', 'cruz', '.'],
};
const heads = {
  en: ['60% ', 'chance', ' estimated for ', 'heads', '.'],
  es: ['60% de ', 'probabilidad', ' estimada para ', 'cara', '.'],
};
const possible = {en: 'number of equally likely outcomes', es: 'número de resultados equiprobables'};
const favorable = {en: 'number of favorable outcomes', es: 'número de resultados favorables'};
const downward = {
  en: ['The rate generally fell', 'during the years', 'shown here.'],
  es: ['En general, la tasa bajó', 'durante los años', 'de la gráfica.'],
};
const blank = {en: '', es: ''};

export const eventCopy: LessonCaptions = {
  'shared-dat001-l07-p009': {
    5: oneRoll, 7: disjoint,
    15: {en: ['A sum of 4 and a double', '(both dice show the same number)'],
      es: ['Una suma de 4 y un doble', '(los dos dados muestran el mismo número)']},
    18: {en: ['A sum of 3 and', 'a sum of 6'], es: ['Una suma de 3 y', 'una suma de 6']},
    176: blank, 178: blank, 191: blank, 193: blank, 194: blank,
    170: {en: ['Mutually exclusive events', ' are two or more ', 'events', ''],
      es: ['Los eventos excluyentes', ' son dos o más ', 'eventos', '']},
    173: {en: ['that have no ', 'outcomes', ' in common.'], es: ['que no tienen ', 'resultados', ' en común.']},
  },
  'shared-dat001-l07-p010': {35: dieSpace},
  'shared-dat001-l07-p011': {
    14: dieSpace,
    77: {en: 'In this diagram, A ∩ B = {2}. If two sets share no elements,',
      es: 'En este diagrama, A ∩ B = {2}. Si dos conjuntos no comparten elementos,'},
    78: {en: 'their intersection is the empty set, ∅.', es: 'su intersección es el conjunto vacío, ∅.'},
    80: {en: ['Two events with no common outcomes are ', 'mutually exclusive events', '.'],
      es: ['Dos eventos sin resultados en común son ', 'mutuamente excluyentes', '.']},
  },
  'shared-dat001-l07-p017': {
    6: oneRoll, 9: disjoint,
    14: {en: ['A sum of 4', 'and a double'], es: ['Una suma de 4', 'y un doble']},
    17: {en: ['A sum of 4', 'and a sum of 5'], es: ['Una suma de 4', 'y una suma de 5']},
    172: {
      en: ['Mutually exclusive events', ' are two or more ', 'events', ' with no ', 'outcomes', ''],
      es: ['Los eventos excluyentes', ' son dos o más ', 'eventos', ' sin ', 'resultados', ''],
    },
    175: {en: 'in common. They cannot happen on the same roll.', es: 'en común. No pueden ocurrir en un mismo lanzamiento.'},
  },
  'shared-dat001-l07-p018': {
    26: {en: ['Odd', '{1,3,5}'], es: ['Impar', '{1,3,5}']},
    27: {en: ['Two', '{2}'], es: ['Dos', '{2}']},
    28: {en: 'P(S) = 1', es: 'P(S) = 1'},
  },
  'shared-dat001-l07-p022': {
    16: possible,
    100: {en: '1 (only 2 is both even and prime)', es: '1 (solo 2 es par y primo)'},
    '33@43': {en: ',', es: ','}, '45@42': blank,
  },
  'shared-dat001-l07-p023': {
    12: {en: 'A', es: 'A'}, 13: {en: 'B', es: 'B'},
    27: {en: '1 (only the number 2)', es: '1 (solo el número 2)'},
  },
  'shared-dat001-l07-p024': {
    14: {en: ['How many students can we ', 'infer', ' play at least one of these sports?'],
      es: ['¿Cuántos estudiantes podemos ', 'inferir', ' que practican uno o ambos deportes?']},
    198: {en: '25', es: '25'}, 199: {en: '50', es: '50'}, 200: {en: 'Total 300', es: 'Total 300'},
  },
  'shared-dat001-l07-p029': {
    13: {en: ['Which pair of ', 'events', ' is ', 'mutually exclusive', ' on a roll of two dice?',
      'The two events must have no ', 'outcomes', ' in common.'],
      es: ['¿Qué par de ', 'eventos', ' es ', 'mutuamente excluyente', ' al lanzar dos dados?',
        'Los dos eventos no deben tener ', 'resultados', ' en común.']},
    26: {en: 'A sum of twelve and a double', es: 'Una suma de doce y un doble'},
    31: {en: 'A sum of two and a double', es: 'Una suma de dos y un doble'},
    32: {en: 'A sum of four and a double', es: 'Una suma de cuatro y un doble'},
    35: sevenDoubles, 229: sevenDoubles,
    56: dieSpace,
    59: {en: 'A = {1, 3, 5}   odd outcomes', es: 'A = {1, 3, 5}   resultados impares'},
    60: {en: 'B = {2, 4, 6}   even outcomes', es: 'B = {2, 4, 6}   resultados pares'},
    61: {en: ['Every result is either odd or even. None is both.', 'P(odd or even) = 1.'],
      es: ['Todo resultado es par o impar. Ninguno es ambas cosas.', 'P(par o impar) = 1.']},
  },
  'shared-dat001-l07-p033': {
    73: {en: 'Both events occur only for (6, 6).', es: 'Ambos ocurren solo con (6, 6).'},
    74: {en: 'Sum 12   {(6, 6)}', es: 'Suma 12   {(6, 6)}'},
    77: {en: 'pairs with even sum', es: 'pares con suma par'},
    290: {en: 'P(odd sum or 7) =', es: 'P(suma impar o 7) ='},
  },
  'shared-dat001-l07-p034': {
    44: {en: 'B', es: 'B'},
    59: {en: 'A = {2, 4, 6}     B = {2, 3, 5}     S = {1, 2, 3, 4, 5, 6}',
      es: 'A = {2, 4, 6}     B = {2, 3, 5}     S = {1, 2, 3, 4, 5, 6}'},
  },
  'shared-dat001-l07-p036': {
    73: {en: ['In just 10 spins, the', 'observed proportions', 'can vary a lot', 'by chance.'],
      es: ['En solo 10 giros, las', 'proporciones observadas', 'pueden variar mucho', 'por azar.']},
    70: {en: ['Experimental and theoretical', 'probabilities must always', 'be different.'],
      es: ['Las probabilidades experimental', 'y teórica siempre deben', 'ser distintas.']},
    64: {en: ['Experimental probability never', 'summarizes observed results.'],
      es: ['La probabilidad experimental', 'nunca resume los datos.']},
    67: {en: ['The results prove that this', 'spinner is unfair.'],
      es: ['Los datos demuestran que la', 'ruleta no es equilibrada.']},
    88: chances, 102: tails, 106: heads, 109: favorable, 110: possible,
    294: {en: ['Experimental probability', ' and'], es: ['La probabilidad experimental', ' y la']},
    296: {en: ['theoretical probability', ' can be ', 'similar', ''], es: ['probabilidad teórica', ' pueden ser ', 'similares', '']},
    299: {en: ['or ', 'equal in value', ' after many'], es: ['o ', 'iguales', ' tras muchos']},
    302: {en: 'independent trials.', es: 'intentos independientes.'},
  },
  'shared-dat001-l07-p037': {
    53: {en: ['Each observed proportion', 'is close to the theoretical', 'probability of 25%.'],
      es: ['Cada proporción observada', 'se aproxima a la probabilidad', 'teórica del 25%.']},
    44: {en: ['Each color occurred', 'exactly 25 times.'], es: ['Cada color salió', 'exactamente 25 veces.']},
    47: {en: ['The 100 spins prove', 'that the next spin', 'must land on yellow.', ''],
      es: ['Los 100 giros demuestran', 'que el próximo giro', 'debe dar amarillo.', '']},
    50: {en: ['Each color has a theoretical', 'probability of 100%.'],
      es: ['La probabilidad teórica de cada', 'color es del 100%.']},
    68: chances, 82: tails, 86: heads, 89: favorable, 90: possible,
  },
  'shared-dat001-l07-p038': {
    13: {en: ['Look at the ', 'data collected', ' on unemployment rates in 1992–2000.',
      'What can we ', 'conclude', ' about the overall trend in these years?'],
      es: ['Observa los ', 'datos recogidos', ' sobre el desempleo entre 1992 y 2000.',
        '¿Qué podemos ', 'concluir', ' sobre la tendencia general durante esos años?']},
    52: {en: ['There was no trend in', 'the years shown.', ''], es: ['En esos años no se', 'observa tendencia.', '']},
    58: {en: ['The rate tended to rise', 'throughout these years.', ''], es: ['La tasa tendió a subir', 'durante estos años.', '']},
    61: downward, 246: downward,
    55: {en: ['The graph guarantees', 'a rate below 3%', 'in 2001.'],
      es: ['La gráfica garantiza', 'una tasa menor del 3%', 'en 2001.']},
    77: {en: ['To make ', 'valid predictions', ', use ', 'data sets', ' that are ', 'representative', '',
      '. The ', 'data', ' can suggest a trend without guaranteeing a future value.'],
      es: ['Para hacer ', 'predicciones válidas', ', usa ', 'datos', ' que sean ', 'representativos', '',
        '. Los ', 'datos', ' permiten estimar una tendencia sin garantizar un valor futuro.']},
  },
  'shared-dat001-l07-p040': {
    275: {en: ['Which pair of ', 'events', ' describes', 'mutually exclusive events', ' when one',
      'card is drawn from a standard deck', 'of 52 cards?'],
      es: ['¿Qué par de ', 'eventos', ' describe', 'eventos excluyentes', ' al sacar',
        'una carta de una baraja estándar', 'de 52 cartas?']},
    280: {en: ['A heart and a 10', ''], es: ['Un corazón y un 10', '']},
    283: {en: 'An ace and a 5', es: 'Un as y un 5'},
    286: {en: ['A 6 and a club', ''], es: ['Un 6 y un trébol', '']},
    289: {en: 'A king and a spade', es: 'Un rey y una pica'},
    532: {en: ['A fair coin has been flipped 100 times.', 'What is P(heads) on the next independent flip?'],
      es: ['Se lanzó 100 veces una moneda equilibrada.', '¿Cuál es P(cara) en el siguiente tiro independiente?']},
  },
  'shared-dat001-l07-p047': {
    17: {en: ['Of 500 students, 200 are in the band, 50 play soccer and 30 do both.',
      'Using the two totals and their overlap, how many can we ', 'infer', ' are in at least one group?'],
      es: ['De 500 estudiantes, 200 están en la banda, 50 juegan fútbol y 30 hacen ambas cosas.',
        'Según los datos, ¿cuántos estudiantes podemos ', 'inferir', ' que están en uno o ambos grupos?']},
    91: {
      en: ['Write an equation.', 'For this question, ', 'irrelevant', ' information does not affect the',
        'solution', '. We do not need the total of 500 to find the',
        'number in either group or both.', 'These are ', 'overlapping events', '.',
        'A = band. B = soccer. |A| is the size of set A.',
        '|A ∪ B| = |A| + |B| − |A ∩ B|', '|A ∪ B| = 200 + 50 − 30 = 220 students'],
      es: ['Escribe una ecuación.', 'La información ', 'irrelevante', ' no afecta a la',
        'solución', '. No necesitamos el total de 500 para hallar',
        'cuántos pertenecen a uno o ambos grupos.', 'Son ', 'eventos no excluyentes', '.',
        'A = banda. B = fútbol. |A| es la cantidad de elementos de A.',
        '|A ∪ B| = |A| + |B| − |A ∩ B|', '|A ∪ B| = 200 + 50 − 30 = 220 estudiantes'],
    },
    95: blank,
    109: {
      en: ['In at least one group   170 + 30 + 20 = 220', 'Each student in both groups is counted once.',
        'In neither group   500 − 220 = 280'],
      es: ['En uno o ambos grupos   170 + 30 + 20 = 220', 'Cada persona en ambos grupos se cuenta una vez.',
        'En ninguno   500 − 220 = 280'],
    },
    117: {en: '20', es: '20'},
    129: {
      en: ['Overlapping events', ' share outcomes.', '|A ∪ B| = |A| + |B| − |A ∩ B|'],
      es: ['Los eventos no excluyentes', ' comparten resultados.', '|A ∪ B| = |A| + |B| − |A ∩ B|'],
    },
    128: {en: 'A = {1, 2, 3, 4, 5, 6, 7, 8, 9, 10}     B = {3, 6, 12}', es: 'A = {1, 2, 3, 4, 5, 6, 7, 8, 9, 10}     B = {3, 6, 12}'},
    130: blank, 131: blank, 132: blank,
    133: {en: 'A ∩ B = {3, 6}', es: 'A ∩ B = {3, 6}'},
    134: {en: 'A ∪ B = {1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12}', es: 'A ∪ B = {1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12}'},
    135: {en: '|A ∪ B| = 10 + 3 − 2 = 11', es: '|A ∪ B| = 10 + 3 − 2 = 11'},
  },
};

// The sample space is the entire rectangle. Add an outcome outside
// the circles at the same time as the corresponding sample-space label.
const outside: Readonly<Record<string, readonly [number, number, number, number]>> = {
  'shared-dat001-l07-p010': [97, 35, 120, 445],
  'shared-dat001-l07-p011': [82, 14, 585, 226],
  'shared-dat001-l07-p023': [68, 11, 192, 374],
  'shared-dat001-l07-p034': [65, 38, 265, 403],
};

export function drawEventExamples(c: CanvasRenderingContext2D, o: DisplayObject, lang: MathLanguage) {
  const name = o.rtx.page.placement.animationId;
  const parent = o.parentClip?.charId;
  const es = lang === 'es';
  // The previous highlights contain outlines of the original words.
  // Clearing just those outlines prevents a second, conflicting sentence.
  if (name === 'shared-dat001-l07-p009' && parent === 196 &&
      [175,177,190,192,195].includes(o.charId)) return true;
  if (name === 'shared-dat001-l07-p038' && parent === 249 &&
      [245,247,248].includes(o.charId)) return true;
  const marker = outside[name];
  if (marker && parent === marker[0] && o.charId === marker[1]) {
    c.font = 'bold 18px Arial, sans-serif';
    c.fillStyle = marker[0] === 97 || marker[0] === 82 ? 'white' : '#141d25';
    c.fillText('1', marker[2], marker[3]);
  }
  if (name === 'shared-dat001-l07-p011' && o.charId === 23 && o.depth === 28) return true;
  if (name === 'shared-dat001-l07-p018' && parent === 52 && o.charId === 28) {
    c.fillStyle = '#171717';
    c.font = 'bold 16px Arial, sans-serif';
    c.fillText('4, 6', 267, 346);
  }
  if (name === 'shared-dat001-l07-p024' && parent === 201 && o.charId === 200) {
    c.fillStyle = '#171717';
    c.font = '15px Arial, sans-serif';
    c.fillText(es ? 'Ninguno   200' : 'Neither   200', 478, 401);
  }
  if (name === 'shared-dat001-l07-p029' && parent === 70 && (o.charId === 65 || o.charId === 66)) {
    if (o.charId === 65) {
      c.fillStyle = '#171717';
      c.font = '16px Arial, sans-serif';
      c.fillText('A ∩ B = ∅          P(A ∩ B) = 0', 97, 449);
    }
    return true;
  }
  if (name === 'shared-dat001-l07-p033' && parent === 306) {
    c.fillStyle = '#171717';
    c.font = '17px Arial, sans-serif';
    if (o.depth >= 19 && o.depth <= 36) {
      if (o.depth === 36) c.fillText(es ? 'pares de suma impar' : 'pairs with odd sum', 209, 237);
      return true;
    }
    if (o.depth >= 41 && o.depth <= 47) {
      if (o.depth === 42) {
        c.fillText(es ? 'Hay 6 pares con suma 7 entre 36 pares posibles.' :
          '6 of the 36 equally likely pairs have a sum of 7.', 68, 298);
        c.fillText(es ? 'P(suma 7) = 6/36 = 1/6' : 'P(sum 7) = 6/36 = 1/6', 68, 325);
      }
      return true;
    }
  }
  return false;
}

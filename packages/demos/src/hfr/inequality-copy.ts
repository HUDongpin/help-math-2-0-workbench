import type {LessonCaptions} from './instruction-copy';

const absolute = {
  en: ['The ', 'absolute value', ' of x is its distance from zero, ', 'represented', ' by the ', 'value', ' |x|.'],
  es: ['El ', 'valor absoluto', ' de x es su distancia al cero, ', 'representada', ' por el ', 'valor', ' |x|.'],
  shift: {en: {3:-18, 4:-18, 5:-18, 6:-26}, es: {3:-20, 4:-18, 5:-18, 6:-26}},
};
const signs = {
  en: ['For a ', 'positive number', ', use the number itself. For a ', 'negative number', ', use'],
  es: ['Para un ', 'número positivo', ', usa ese mismo número. Para un ', 'número negativo', ', usa'],
};
const opposite = {en:'its opposite. Also, |0| = 0.', es:'su opuesto. Además, |0| = 0.'};

export const inequalityExamples: LessonCaptions = {
  'shared-alg001-l11-p007': {
    6: {en: [...absolute.en, ...signs.en, opposite.en],
      es: [...absolute.es, ...signs.es, opposite.es], shift: absolute.shift},
  },
  'shared-alg001-l11-p008': {
    26: {en: ['Click the ', 'inequality', ' that ', 'represents', ' the graph shown.'],
      es: ['Pulsa la ', 'desigualdad', ' que ', 'representa', ' esta gráfica.']},
  },
  'shared-alg001-l11-p013': {
    5: {en: ['A ', 'solution', ' of an ', 'inequality', ' is a ', 'value', ' that makes'],
      es: ['Una ', 'solución', ' de una ', 'desigualdad', ' es un ', 'valor', ' que hace cierto']},
    11: {en: ['the mathematical ', 'sentence ', 'true.'], es: ['el ', 'enunciado ', 'matemático.']},
    14: {en: ['The set of ', 'counting numbers', ' can be ', 'represented', ' by this'],
      es: ['El conjunto de ', 'enteros positivos', ' se puede ', 'representar', ' con esta']},
    17: {en: 'condition on the integer x.', es: 'condición para un entero x.'},
  },
  'shared-alg001-l11-p015': {
    23: {en: 'Inequalities on a Number Line', es: 'Desigualdades en una recta numérica'},
  },
  'shared-alg001-l11-p023': {5: absolute, 11: signs, 14: opposite},
  'shared-alg001-l11-p024': {
    4: {
      en: ['The ', 'absolute', ' ', 'value', ...absolute.en.slice(2)],
      es: ['El ', 'valor', ' ', 'absoluto', ...absolute.es.slice(2)],
      shift: {en: {5:-18, 6:-18, 7:-18, 8:-26}, es: {2:-26, 3:-26, 5:-18, 6:-18, 7:-18, 8:-26}},
    },
    5: signs, 6: opposite,
  },
  'shared-alg001-l11-p027': {
    55: {en: ['The solutions are all numbers', 'greater than 0 and less than 5.'],
      es: ['Las soluciones son los números', 'mayores que 0 y menores que 5.']},
  },
  'shared-alg001-l11-p029': {
    26: {en: ['−', '5 and 8 are excluded from the ', 'solution', ' set. Their ', 'points', ' are',
        'open circles on the ', 'graph', '.'],
      es: ['−', '5 y 8 no pertenecen a la ', 'solución', '. Sus ', 'puntos', ' son',
        'círculos abiertos en la ', 'gráfica', '.']},
    // Option D must differ from option A. The old underline at this depth
    // belonged to the right comparison sign in D alone.
    '77@100': {en:'−5 ≤ x < 8', es:'−5 ≤ x < 8'},
    '79@99': {en:'', es:''},
    200: {en:'Look strictly between −5 and 8.', es:'Busca los valores entre −5 y 8, sin los extremos.'},
    201: {en:'Try again.', es:'Otra vez.'},
  },
  'shared-alg001-l11-p030': {
    26: {en: ['The absolute value of x is its ', 'distance', ' from zero.'],
      es: ['El valor absoluto de x es su ', 'distancia', ' al cero.']},
  },
  'shared-alg001-l11-p031': {
    227: {en: ['Divide both sides by −5.', 'Reverse the direction of the', 'inequality sign.'],
      es: ['Divide ambos lados entre −5.', 'Invierte el sentido del signo', 'de la desigualdad.']},
  },
  'shared-alg001-l11-p041': {
    98: {en: ['Divide both sides of the inequality by −5.', 'Reverse the inequality sign.'],
      es: ['Divide ambos lados de la desigualdad entre −5.', 'Invierte el signo de la desigualdad.']},
  },
  'shared-alg001-l11-p042': {
    17: {en: ['The ', 'value', ' of a painting stays the same or increases by up to 10% in one month.',
        'The painting was worth $500 in January. Which of the ', 'inequalities', ' below',
        'represents', ' all possible February values v?'],
      es: ['El ', 'valor', ' de una pintura se mantiene o aumenta hasta un 10% en un mes.',
        'En enero valía $500. ¿Cuál de estas ', 'desigualdades', '',
        'representa', ' todos los valores posibles v en febrero?']},
    92: {en: ['We know the ', 'January', 'value was $500.',
        'In one month the increase', 'can be anywhere from', '0% through 10%.'],
      es: ['El valor de ', 'enero', 'era de $500.', 'En un mes el aumento', 'puede ser de', '0% a 10%.']},
    96: {en: 'Minimum value = $500', es: 'Valor mínimo = $500'},
    98: {en: ['Maximum after one month', '$500 ', '× ', '1.10 = $550'],
      es: ['Máximo después de un mes', '$500 ', '× ', '1.10 = $550']},
    276: {
      en: ['To ', 'translate', ' this', ' sentence', ' into an inequality, find both limits.'],
      es: ['Para ', 'traducir', ' este', ' enunciado', ' a una desigualdad, halla los límites.'],
    },
    277: {en:'Minimum value = 500', es:'Valor mínimo = 500'},
    278: {en:'Maximum value = 500 × 1.10 = 550', es:'Valor máximo = 500 × 1.10 = 550'},
    280: {en:'v ≥ 500', es:'v ≥ 500'}, 282: {en:'v ≤ 550', es:'v ≤ 550'},
    // Both comparison signs above already have their lower bars.
    281: {en:'', es:''},
  },
};

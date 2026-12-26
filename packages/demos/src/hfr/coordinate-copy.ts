import type {LessonCaptions} from './instruction-copy';

const load = {
  en: ['Example test load', '60 lb ≈ 27 kg'],
  es: ['Carga de prueba', '60 lb ≈ 27 kg'],
};
const length = {en:['Cord length', '(feet)'], es:['Longitud', '(pies)']};
const distance = {en:['Fall distance', '(feet)'], es:['Caída', '(pies)']};

export const coordinates: LessonCaptions = {
  'shared-alg001-l12-p003': {
    5: load, 57: load, 53: length, 54: distance, 58: length, 59: distance,
    98: length, 100: distance, 101: distance, 103: length,
    104: length, 106: distance, 108: distance,
    148: {en: ['This is the ', 'graph', ' of a ', 'relation', '.'],
      es: ['Esta es la ', 'gráfica', ' de una ', 'relación', '.']},
    155: {en: ['The plotted relation is a', ' function', ' that can be written as an ', 'equation', '.'],
      es: ['La relación es una', ' función', ' que se puede expresar con una ', 'ecuación', '.']},
    160: {en: ['The graph bends. It cannot represent a ', 'linear equation', ' or a ', 'linear function', '.'],
      es: ['La gráfica no es recta. No representa una ', 'ecuación lineal', ' ni una ', 'función lineal', '.']},
  },
  'shared-alg001-l12-p004': {
    25: load, 46: length, 47: distance,
    65: {en: ['If you can draw a ', 'vertical', ' line through a ', 'graph', ' so the'],
      es: ['Si una recta ', 'vertical', ' cruza una ', 'gráfica', ' y la']},
    70: {en: ['line meets it at more than one ', 'point', ', this is not a ', 'function', '.'],
      es: ['corta en más de un ', 'punto', ', no muestra una ', 'función', '.']},
  },
  'shared-alg001-l12-p029': {
    // During each shift, compare the two rules at x = 0.
    40: {en:'Rule',es:'Regla',shift:{en:{0:-13},es:{0:-15}},endInset:-13},
    41: {en:'y(0)',es:'y(0)',shift:{en:{0:-11},es:{0:-11}},endInset:-10},
    '64@64': {en:'5x³',es:'5x³',shift:{en:{0:-9},es:{0:-9}},endInset:-10},
    '64@66': {en:'5x³ + 3',es:'5x³ + 3',shift:{en:{0:-21},es:{0:-21}},endInset:-17},
    '64@81': {en:'5x³',es:'5x³',shift:{en:{0:-9},es:{0:-9}},endInset:-10},
    '64@83': {en:'5x³ − 5',es:'5x³ − 5',shift:{en:{0:-21},es:{0:-21}},endInset:-17},
  },
  'shared-alg001-l12-p033': {85:{en:'P(3, 2)',es:'P(3, 2)'}},
  'shared-alg001-l12-p035': {
    14: {en:['Drag each ', 'coordinate', ' pair to its matching point on the grid.'],
      es:['Arrastra cada par de ', 'coordenadas', ' a su punto en la cuadrícula.']},
  },
  'shared-alg001-l12-p038': {
    51: {en:['y = x','2',' − 3'], es:['y = x','2',' − 3']},
  },
  'shared-alg001-l12-p042': {
    55: {en:'Lemonade',es:'Limonada'}, 56: {en:'$10 per cup',es:'$10 por vaso'},
    '553@179': {en:'6',es:'6'},
  },
  'shared-alg001-l12-p049': {
    121: {en:'At (1, 3), 3 ≠ 1 + 1',es:'En (1, 3), 3 ≠ 1 + 1'},
    127: {en:'At (1, 3), 3 ≠ 2(1)',es:'En (1, 3), 3 ≠ 2(1)'},
    133: {en:'At (1, 3), 3 ≠ (1)² + 1',es:'En (1, 3), 3 ≠ (1)² + 1'},
  },
};

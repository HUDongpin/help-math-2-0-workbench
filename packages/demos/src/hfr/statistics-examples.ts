import type {LessonCaptions} from './instruction-copy';

const roundedAverage = {en: '≈ 83.6', es: '≈ 83.6'};
const temperature = {en: 'Chicago high temperatures (°F)', es: 'Temperaturas máximas en Chicago (°F)'};
const temperatureAxis = {en: 'Temperature (°F)', es: 'Temperatura (°F)'};

const payIncrease = {en: 'Minimum wage rose $1.15', es: 'El salario mínimo subió $1.15'};
const payPeriod = {en: 'from 1980 to 1991.', es: 'de 1980 a 1991.'};

export const statisticalExamples: LessonCaptions = {
  'shared-dat001-l03-p002': {241: roundedAverage},
  'shared-dat001-l03-p003': {14: roundedAverage, '268@76': {en: '≈', es: '≈'}},
  'shared-dat001-l03-p004': {14: roundedAverage, '16@58': {en: '≈', es: '≈'}},
  'shared-dat001-l03-p024': {
    31: {en: ['Mean', ' ≈ 1.7 hours'], es: ['Media', ' ≈ 1.7 horas']},
  },
  'shared-dat001-l03-p042': {
    44: {en: ['In this ', 'data set', ' with an ', 'outlier', ', the median better'],
      es: ['En este ', 'conjunto', ' con un ', 'valor atípico', ', la mediana describe']},
    48: {en: 'describes a typical salary.', es: 'mejor un sueldo típico.'},
  },
  'shared-dat001-l03-p044': {
    194: {
      en: ['Find the ', 'mean', '.', '100 + 88 + 80 + 95 + 100 + 80 + 80 + 40 = 663',
        '663 ÷ 8 = 82.875', 'Mean ≈ 82.9', 'Find the ', 'median', '. ', 'Arrange', ' the ', 'data set', ' in ', 'numerical order', '.',
        '40, 80, 80, 80, 88, 95, 100, 100', '(80 + 88) ÷ 2 = 168 ÷ 2 = 84', 'Median = 84', 'Find the ', 'mode', '.',
        '40, 80, 80, 80, 88, 95, 100, 100', 'Mode = 80'],
      es: ['Halla la ', 'media', '.', '100 + 88 + 80 + 95 + 100 + 80 + 80 + 40 = 663',
        '663 ÷ 8 = 82.875', 'Media ≈ 82.9', 'Halla la ', 'mediana', '. ', 'Ordena', ' los ', 'datos', ' en ', 'orden numérico', '.',
        '40, 80, 80, 80, 88, 95, 100, 100', '(80 + 88) ÷ 2 = 168 ÷ 2 = 84', 'Mediana = 84', 'Halla la ', 'moda', '.',
        '40, 80, 80, 80, 88, 95, 100, 100', 'Moda = 80'],
    },
    203: {en: '', es: ''}, 204: {en: '', es: ''},
    208: {en: 'Mean ≈ 82.9', es: 'Media ≈ 82.9'},
  },
  'shared-dat001-l03-p046': {
    11: {en: ['Round the ', 'mean', ' of the ', 'data set', '.'], es: ['Redondea la ', 'media', ' de estos ', 'datos', '.']},
    21: {en: 'Highs (°F) · nearest tenth', es: 'Máximas (°F) · a décimas'},
    43: {en: 'F', es: 'F'},
    232: {en: 'Mean = (92 + 95 + 95 + 86 + 81 + 84 + 80) ÷ 7',
      es: 'Media = (92 + 95 + 95 + 86 + 81 + 84 + 80) ÷ 7', size: 16},
    237: {en: '≈ 87.6 °F', es: '≈ 87.6 °F'},
  },
  // The game matches by tile ID. Keep the intended statistic on each tile
  // while removing alternate matches with a different mean or median tile.
  'shared-dat001-l03-p053': {
    196: {en: '88, 93, 87, 86, 85, 94, 92', es: '88, 93, 87, 86, 85, 94, 92'},
    198: {en: '80, 81, 84, 90, 90, 100', es: '80, 81, 84, 90, 90, 100'},
    200: {en: '95, 85, 88, 80, 91, 87, 96', es: '95, 85, 88, 80, 91, 87, 96'},
    209: {en: '47, 60, 90, 95, 85, 95, 95', es: '47, 60, 90, 95, 85, 95, 95'},
  },
  'shared-dat001-l03-p061': {
    16: {
      en: ['The table shows daily pizza sales. Compare the lower quartile with the measures of', '', 'central tendency', '. Which listed amount is greatest?'],
      es: ['La tabla muestra las ventas diarias. Compara el cuartil inferior con las medidas de', '', 'tendencia central', '. ¿Cuál de los importes es el mayor?'],
    },
    70: {en: '≈ $874.29', es: '≈ $874.29'}, 96: {en: 'A. Mean ≈ $874.29', es: 'A. Media ≈ $874.29'},
  },
  'shared-dat001-l04-p005': {12: temperature, 21: temperatureAxis},
  'shared-dat001-l04-p028': {67: temperature, 72: temperatureAxis, 196: payIncrease, 197: payPeriod},
  'shared-dat001-l04-p029': {56: temperature, 61: temperatureAxis, 202: payIncrease, 203: payPeriod},
};

import type {LessonCaptions} from './instruction-copy';

const equallyLikely = {en: 'all equally likely outcomes', es: 'todos los resultados equiprobables'};
const favorable = {en: 'favorable outcomes', es: 'resultados favorables'};

export const experimentalCopy: LessonCaptions = {
  'shared-dat001-l08-p005': {
    8: favorable, 10: equallyLikely, 34: favorable,
    35: {en: '4 equal sectors', es: '4 resultados equiprobables'},
  },
  'shared-dat001-l08-p009': {
    6: {en: ['Mathematical probability', ', also called ', 'theoretical probability', ',', '', ' is the ', 'ratio', ''],
      es: ['La probabilidad matemática', ', también ', 'probabilidad teórica', ',', '', ' es la ', 'razón', '']},
    15: {en: ['of favorable outcomes to', '', ' the total number of equally'],
      es: ['entre casos favorables', '', ' y todos los casos posibles si son']},
    17: {en: ['likely ', 'outcomes.'], es: ['igualmente ', 'probables.']},
    12: favorable, 14: equallyLikely, 19: favorable, 20: equallyLikely, 22: equallyLikely, 23: favorable,
  },
  'shared-dat001-l08-p010': {
    13: {en: ['What is the ', 'mathematical probability', ' of purple on this fair spinner?'],
      es: ['¿Cuál es la ', 'probabilidad matemática', ' de morado en esta ruleta equilibrada?']},
    188: {en: ['Just one section is purple. That gives one favorable outcome.', '',
      'The five sections are equally likely, so count each one once.', ''],
      es: ['Solo una sección es morada. Hay un resultado favorable.', '',
        'Las cinco secciones son equiprobables. Cuenta cada una una vez.', '']},
    193: equallyLikely, 206: equallyLikely,
    200: {en: ['of', ' ', 'favorable', ' outcomes ', 'to all equally likely ', 'outcomes.'],
      es: ['de', ' ', 'casos', ' favorables ', 'entre todos los ', 'equiprobables.']},
  },
  'shared-dat001-l08-p014': {38: {en: '= 0.24 = 24%', es: '= 0.24 = 24%'}},
  'shared-dat001-l08-p018': {
    65: {en: ['one result that makes the', 'event', ' happen'],
      es: ['un resultado que cumple el', 'evento', ' indicado']},
    73: {en: ['the ', 'ratio', ' of ', 'favorable', '', ' outcomes',
      'to the total number of equally likely', '', 'outcomes'],
      es: ['la ', 'razón', ' de ', 'casos', '', ' favorables',
        'entre el total de resultados', '', 'equiprobables']},
    96: equallyLikely, 102: {en: 'Blue', es: 'Azul'},
  },
  'shared-dat001-l08-p024': {
    92: {en: 'Roll two dice. Add.', es: 'Suma dos dados.'},
    227: {en: ['Draw 50 times with', 'replacement.'], es: ['Saca 50 veces con', 'reemplazo.']},
    296: {en: ['Roll 50 pairs.', 'Record the sums.'], es: ['Lanza 50 pares.', 'Anota las sumas.']},
  },
};

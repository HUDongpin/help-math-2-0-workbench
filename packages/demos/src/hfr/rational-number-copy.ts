import type {LessonCaptions} from './instruction-copy';
import type {MathContent} from './math-corrections';
import {instructionPages} from './instruction-pages';

const asRatio = {
  en: ['A', ' rational number', ' is a/b,', '', ' where b cannot be 0, ', 'expressed', ' as a ', 'ratio', ' of two ', 'integers', '.'],
  es: ['Un', ' número racional', ' es a/b,', '', ' donde b no es cero, ', 'expresado', ' como ', 'razón', ' de dos ', 'enteros', '.'],
};
const integerRatio = {
  en: ['A number that can be', 'expressed', ' as a ', 'ratio', ' of two', 'integers with a nonzero divisor'],
  es: ['Un número que se puede', 'expresar', ' como ', 'razón', ' de dos', 'enteros con divisor distinto de 0'],
};
export const rationalNumberCopy: LessonCaptions = {
  'shared-nms002-l11-p007': {
    7: {en: ['A ', 'ratio', 'nal number', ' a/b with b ≠ 0 can be ', 'expressed', ' as'],
      es: ['Un ', 'núme', 'ro racional', ' a/b con b ≠ 0 se puede ', 'expresar', ' como'], endInset: 15},
    13: {en: ['a ', 'ratio', ' of two ', 'integers'], es: ['la ', 'razón', ' de dos ', 'enteros']},
  },
  'shared-nms002-l11-p012': {5: asRatio},
  'shared-nms002-l11-p013': {5: asRatio},
  'shared-nms002-l11-p014': {
    38: {en: ['A ', 'rational number', ' is a number that can be ', 'expressed', ' as a ', 'ratio', ' of',
      'two ', 'integers', ' with a nonzero denominator.'],
      es: ['Un ', 'número racional', ' es un número que se puede ', 'expresar', ' como ', 'razón', ' de',
        'dos ', 'enteros', ' con denominador distinto de cero.']},
  },
  'shared-nms002-l11-p015': {
    5: {
      en: ['To write ', 'equivalent', ' ', 'rational numbers', ' as ', 'fractions', ', multiply or divide the'],
      es: ['Para dar ', 'valores equivalentes', ' ', 'a números racionales', ' en ', 'fracciones', ', multiplica o divide el'],
    },
    11: {
      en: ['numerator', ' and the ', 'denominator', ' by the same nonzero number.'],
      es: ['numerador', ' y el ', 'denominador', ' por el mismo número no nulo.'],
    },
  },
  'shared-nms002-l11-p027': {73: integerRatio},
  'shared-nms002-l11-p028': {
    78: {en: '3/4', es: '3/4'},
  },
  'shared-nms002-l11-p037': {
    168: {
      en: ['Drag and drop all eight rational ', 'numbers', ' in the boxes.',
        'On the ', 'number line', ' each dot marks the value for its box.'],
      es: ['Arrastra los ocho ', 'números', ' a las casillas.',
        'En la ', 'recta numérica', ' cada punto señala el valor de su casilla.'],
    },
  },
  'shared-nms002-l11-p043': {
    172: {
      en: ['A ', 'rational number', ' is a ', 'number', ' that can be ', 'expressed', ' as a ', 'ratio', '',
        'of two ', 'integers', ' with a nonzero denominator.'],
      es: ['Un ', 'número racional', ' es un ', 'número', ' que se puede ', 'expresar', ' como ', 'razón', '',
        'de dos ', 'enteros', ' con denominador distinto de cero.'],
    },
    174: {en: 'Of these three negative numbers, the one closest to zero is greatest.',
      es: 'De estos tres números negativos, el mayor es el más cercano a cero.'},
  },
  'shared-nms002-l12-p006': {
    15: {en: ['A rational a/b with b ≠ 0 is ', 'expressed', ' as a ', 'ratio', ' of two ', 'integers', '.'],
      es: ['Un racional a/b con b ≠ 0 se ', 'expresa', ' como ', 'razón', ' de dos ', 'enteros', '.']},
  },
  'shared-nms002-l12-p046': {
    69: {en: ['Numbers that can be', 'expressed', ' as a ', 'ratio', ' of two', 'integers', ' with a nonzero divisor.'],
      es: ['Números que se pueden', 'expresar', ' como ', 'razón', ' de dos', 'enteros', ' con divisor no nulo.']},
  },
};

// Four NMS L11 pages can project their source vocabulary as semantic HTML.
// Keep every original glossary control and qualify the final clause there too.
export function rationalVocabularyNote(key: string, blockId: string, content?: MathContent) {
  if (!content || content.page !== instructionPages[key]) return;
  const scale = key === 'shared-nms002-l11-p015' && blockId === 'source-text-11';
  const ratio = (key === 'shared-nms002-l11-p007' && blockId === 'source-text-13') ||
    ((key === 'shared-nms002-l11-p012' || key === 'shared-nms002-l11-p013') && blockId === 'source-text-5');
  if (!ratio && !scale) return;
  const lang = content.language();
  const text = scale
    ? (lang === 'es' ? 'Ese número debe ser distinto de cero.' : 'That number must be nonzero.')
    : (lang === 'es' ? 'El denominador debe ser distinto de cero.' : 'The denominator must be nonzero.');
  return {text, lang};
}

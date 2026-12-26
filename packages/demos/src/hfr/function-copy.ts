import type {LessonCaptions} from './instruction-copy';

const positive = {
  en: ['In this group, taller', 'players tend to', 'weigh more.'],
  es: ['En este grupo, los', 'jugadores más altos', 'suelen pesar más.'],
};

export const algebraCopy: LessonCaptions = {
  'shared-alg001-l01-p032': {
    20: {en: ['Scatter plots', ' are also called ', 'scattergrams ', 'or ', 'scatter diagrams', ''],
      es: ['Los diagramas', ' de dispersión se llaman ', 'dispersogramas ', 'o ', 'gráficos de dispersión', '']},
    24: {en: ['or ', 'scatter graphs', '.'], es: ['o ', 'nubes de puntos', '.']},
    31: {en: ['A', ' scatter plot presents', ' ', 'data', ' by ', 'graphically', ' showing the ', 'relationship', ''],
      es: ['Un', ' diagrama interpreta', ' ', 'datos', ' al ', 'representar', ' gráficamente la ', 'relación', '']},
    37: {en: ['between two ', 'variables', '.'], es: ['entre dos ', 'variables', '.']},
    26: {
      en: ['A plot alone cannot show that one ', 'variable', ' is ', 'affected', ' by another.'],
      es: ['El gráfico no prueba que una ', 'variable', ' es ', 'afectada', ' por otra.'],
    },
    29: {
      en: 'It can show how two measurements tend to vary together.',
      es: 'Sí puede mostrar cómo dos medidas tienden a variar juntas.',
    },
  },
  'shared-alg001-l01-p042': {
    72: {en: ['Using the ', 'graph', ', which statement describes this team?'],
      es: ['Según el ', 'gráfico', ', ¿qué afirmación describe a este equipo?']},
    102: {en: '6′0″', es: '6′0″'}, 103: {en: '6′1″', es: '6′1″'},
    104: {en: '6′2″', es: '6′2″'}, 105: {en: '6′3″', es: '6′3″'}, 109: {en: '6′4″', es: '6′4″'},
    107: {en: 'Height (ft, in)', es: 'Estatura (pies, pulg.)', width: 156},
    108: {en: 'Weight (lb)', es: 'Peso (lb)'},
    125: positive, 304: positive,
    127: {en: ['Players of every height', 'have exactly the', 'same weight.'],
      es: ['Todos los jugadores', 'pesan lo mismo, sin', 'importar su estatura.']},
    129: {en: ['There is no visible', 'pattern between', 'height and weight.'],
      es: ['No hay un patrón', 'visible entre la', 'estatura y el peso.']},
    131: {en: ['In this group, taller', 'players tend to', 'weigh less.'],
      es: ['En este grupo, los', 'jugadores más altos', 'suelen pesar menos.']},
    148: {
      en: ['Scatter plots', ' cannot prove that a ', 'variable', ' is', 'affected', ' by another. What pattern do you see?',
        'Read this ', 'scatter plot', '. As you move right,', 'height', ' increases. What happens to weight?'],
      es: ['Los diagramas', ' no prueban que una ', 'variable', ' se vea', 'afectada', ' por otra. Busca un patrón.',
        'Observa el ', 'diagrama', '. Hacia la derecha, la', 'estatura', ' aumenta. ¿Qué pasa con el peso?'],
    },
  },
  'shared-alg001-l04-p011': {
    4: {en: 'Which relation gives y as a function of x?', es: '¿Qué relación da y como función de x?', width: 490},
    // The two example tables move to new depths when answering opens.
    '11@50': {en: '4', es: '4'},
    '12@31': {en: '1', es: '1'},
    '10@32': {en: '−1', es: '−1', width: 31},
    '13@33': {en: '2', es: '2'},
    '11@61': {en: '4', es: '4'},  // y² = x includes (4, 2).
    '12@42': {en: '1', es: '1'},  // |y| = x includes (1, −1) and (2, 2).
    '10@43': {en: '−1', es: '−1', width: 31},
    '13@44': {en: '2', es: '2'},
    188: {
      en: ['Here y = 2x is a ', 'function', ' because every ', 'value', ' of x has exactly'],
      es: ['Aquí y = 2x es una ', 'función', ' porque cada ', 'valor', ' de x tiene un solo'],
    },
    192: {en: 'one output y.', es: 'valor de y.'},
  },
  'shared-alg001-l06-p016': {
    4: {en: 'A function', es: 'La función'},
    8: {en: ['A ', 'function', ''], es: ['La ', 'función', '']},
    6: {en: 'function', es: 'función'},
    11: {en: ' assigns exactly one output', es: ' asigna una sola salida'},
    12: {en: 'per input.', es: 'por entrada.'},
    120: {en: 'Input', es: 'Entrada'}, 124: {en: 'Output', es: 'Salida'},
    131: {en: 'pint of ice cream', es: 'pinta de helado'},
    134: {en: '1 pint of ice cream', es: '1 pinta de helado'},
    122: {en: '2 bananas and', es: '2 bananas y'},
    123: {en: '1 pint of ice cream', es: '1 pinta de helado'},
    125: {en: '1 banana split', es: '1 banana split'},
    127: {en: '2 bananas + 1 pint of ice cream → 1 banana split',
      es: '2 bananas + 1 pinta de helado → 1 banana split', size: 18},
  },
};

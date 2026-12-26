import type {DisplayObject} from './display';
import type {MathLanguage} from './math-corrections';
import type {LessonCaptions, LessonText} from './instruction-copy';

const priceComparison = {
  en: ['A ', 'histogram', ' is a ', 'bar graph', ' that shows the ', 'frequency', ' of ', 'data', ' grouped in ', 'intervals', '.',
    'This bar graph instead compares monthly prices. Source — Bureau of Labor Statistics'],
  es: ['Un ', 'histograma', ' es un ', 'gráfico de barras', ' que muestra la ', 'frecuencia', ' de ', 'datos', ' agrupados en ', 'intervalos', '.',
    'Este gráfico de barras compara precios por mes. Fuente — Oficina de Estadísticas Laborales'],
};
const highPrice = {en: ['The month with the ', 'greatest', ' gas price was June 2004.'],
  es: ['El mes con el precio ', 'mayor', ' fue junio de 2004.']};
const lowPrice = {en: ['The month with the ', 'least', ' gas price was January 2004.'],
  es: ['El mes con el precio ', 'menor', ' fue enero de 2004.']};
const gasTick = {en: '1,900', es: '1,900'};

function correlationHelp(offset: number): Record<number,LessonText> {
  return {
    [offset]: {en: 'Scatter plot patterns', es: 'Patrones en diagramas de dispersión'},
    [offset+1]: {
      en: ['A ', 'positive correlation ', 'in a ', 'scatter plot', ' means the two ', 'variables', ''],
      es: ['La ', 'correlación positiva ', 'en un ', 'diagrama', ' indica que las dos ', 'variables', ''],
    },
    [offset+2]: {en: ['tend to rise or fall ', 'together', '.'], es: ['suelen subir o bajar ', 'juntas', '.']},
    [offset+6]: {en: 'Example of positive correlation', es: 'Ejemplo de correlación positiva'},
    [offset+7]: {
      en: ['A ', 'negative correlation', ' in a ', 'scatter plot ', 'means as the ', 'value ', 'of one ', 'variable', ''],
      es: ['La ', 'correlación negativa', ' en un ', 'diagrama ', 'indica que si el ', 'valor ', 'de una ', 'variable', ''],
    },
    [offset+8]: {en: 'increases, the other tends to decrease.', es: 'sube, el de la otra suele bajar.'},
    [offset+97]: {
      en: ['A ', 'no-correlation scatter plot', ' has no clear linear', 'pattern', ' of increase or decrease. A ', 'line of best', '',
        'fit for this ', 'scatter plot', ' may predict poorly.'],
      es: ['Un ', 'diagrama sin correlación', ' no muestra un claro', 'patrón', ' lineal. Aunque se trace una ', 'recta de', '',
        'ajuste, el ', 'diagrama', ' puede predecir mal.'],
    },
    [offset+102]: {en: 'Example of negative correlation', es: 'Ejemplo de correlación negativa'},
    [offset+103]: {en: 'No clear linear trend', es: 'Sin tendencia lineal clara'},
  };
}
const question = {
  en: ['This ', 'scatter plot', ' shows what kind of ', 'correlation', '?'],
  es: ['¿El ', 'diagrama', ' sugiere qué tipo de ', 'correlación', '?'],
};
const options = (first: number) => ({
  [first]: {en: 'positive correlation', es: 'correlación positiva'},
  [first+3]: {en: 'negative correlation', es: 'correlación negativa'},
  [first+6]: {en: 'constant y', es: 'valor de y constante'},
  [first+9]: {en: 'no clear trend', es: 'sin tendencia clara'},
});

export const dataCopy: LessonCaptions = {
  'shared-dat001-l01-p004': {
    315: {en: ['A ', 'convenience sample', ' is a ', 'sample', ' chosen for easy access.'],
      es: ['La ', 'muestra por conveniencia', ' es una ', 'muestra', ' elegida por ser fácil de obtener.']},
    320: {
      en: ['A', ' random sample', ' is a ', 'sample', ' chosen ', 'randomly', ' with a planned'],
      es: ['La', ' muestra aleatoria', ' es una ', 'muestra', ' elegida ', 'al azar', ' mediante un'],
    },
    323: {en: 'chance process.', es: 'sorteo, por ejemplo.'},
  },
  'shared-dat001-l01-p017': {
    5: {en: ['Which pet do you prefer?', 'Dog or cat?'], es: ['¿Qué mascota prefieres?', '¿Perro o gato?']},
    7: {en: 'Dog', es: 'Perro'}, 8: {en: 'Cat', es: 'Gato'},
    12: {
      en: ['A ', 'histogram', ' is a ', 'bar graph', ' that shows the ', 'frequency', ' of data'],
      es: ['Un ', 'histograma', ' es un ', 'gráfico de barras', ' que muestra la ', 'frecuencia', ' de datos'],
    },
    17: {en: ['grouped in ', 'intervals', '.'],
      es: ['agrupados en ', 'intervalos', '.']},
  },
  'shared-dat001-l01-p030': {
    5: {en: 'Convenience sample', es: 'Muestra por conveniencia'},
    6: {en: 'Random sample', es: 'Muestra aleatoria'},
    11: {
      en: ['Name the ', 'sample', ' type. A teacher is ', 'surveying', ' 100 students in'],
      es: ['Tipo de ', 'muestra', '. Una maestra quiere ', 'encuestar', ' a 100 estudiantes'],
    },
    16: {
      en: ['the closest of several ', 'similarly', ' ', 'grouped', ' sixth-grade classes.'],
      es: ['de las clases más cercanas, ', 'similares', ' ', 'entre sí, ', 'de sexto grado.'],
    },
    19: {en: 'She asks which lunch they prefer, pizza or a sandwich.', es: 'Les pregunta si prefieren pizza o un sándwich.'},
    192: {en: 'Convenience sample', es: 'Muestra por conveniencia'},
  },
  'shared-dat001-l01-p044': {81: priceComparison, 82: highPrice, 83: lowPrice, 89: gasTick},
  'shared-dat001-l01-p045': {119: priceComparison, 120: highPrice, 121: lowPrice, 127: gasTick},
  'shared-dat001-l01-p046': {
    46: {en: ['Finally choose the ', 'bar graph', ' that matches the table of ', 'values', '.'],
      es: ['Al final, elige el ', 'gráfico de barras', ' que coincida con la tabla de ', 'valores', '.']},
    140: {en: 'Number of students', es: 'Estudiantes'},
    145: {en: 'Over 2 pets', es: 'Más de 2'},
    186: {en: 'Choose the bar graph that matches the table.', es: 'Elige el gráfico de barras que coincide con la tabla.'},
    325: {en: ['Now choose the', 'matching', 'bar graph.'], es: ['Elige el gráfico', 'de barras', 'correcto.']},
  },
  'shared-dat001-l01-p052': {
    16: {en: ['Which ', 'bar graph', ' correctly ', 'represents', ' the ', 'data ', 'from the ', 'table', '?'],
      es: ['¿Qué ', 'gráfico de barras', ' muestra y ', 'representa', ' los ', 'datos ', 'de esta ', 'tabla', '?']},
    84: {en: 'Year         Population', es: 'Año           Población'},
    88: {en: '1990–1991     252,153,092', es: '1990–1991     252,153,092'},
    90: {en: 'bar graph', es: 'gráfico de barras'},
    110: {en: ['needed — bar graph', 'that fits the table'], es: ['se busca un gráfico', 'acorde con la tabla']},
  },
  'shared-dat001-l02-p024': {
    19: {en: 'Data set', es: 'Datos'}, 25: {en: 'Homework scores', es: 'Notas de tareas'},
    27: {en: 'Maria’s math class', es: 'Clase de María'},
    28: {en: 'Stem-and-leaf plot', es: 'Diagrama de tallo y hoja'},
    36: {en: 'Key   7 | 0 means 70', es: 'Clave   7 | 0 indica 70'},
    38: {en: ['This stem-and-leaf plot shows a ', 'cluster ', 'of'], es: ['El diagrama de tallo y hoja muestra un ', 'grupo ', 'de']},
    40: {en: ['scores with a ', 'stem', ' of 8.'], es: ['notas con ', 'tallo', ' 8.']},
    45: {en: ['A ', 'cluster', ' groups nearby values in a ', 'set', ' from a ', 'population', '.'],
      es: ['Un ', 'grupo', ' reúne valores cercanos del ', 'total', ' de una ', 'población', '.']},
  },
  'shared-dat001-l02-p027': {
    4: {
      en: ['Both ', 'line graphs', ' and ', 'scatter plots', ' use ', 'horizontal', ' and ', 'vertical', ' ', 'axes', ' to ', 'plot points', '.'],
      es: ['Las ', 'gráficas de líneas', ' y las ', 'de dispersión', ' usan ', 'la horizontal', ' y la ', 'vertical', ' ', 'para', ' fijar ', 'puntos', '.'],
    },
    45: {en: 'Test scores', es: 'Notas'}, 46: {en: 'Study time (h)', es: 'Horas de estudio'},
    51: {en: 'Study time and scores', es: 'Estudio y notas'},
    17: {en: '5,100,000', es: '5,100,000'},
    54: {en: ['A scatter plot can show how one ', 'variable', ' is related to another.'],
      es: ['El diagrama puede mostrar cómo una ', 'variable', ' se relaciona con otra.']},
  },
  'shared-dat001-l02-p028': {
    3: {en: 'Student', es: 'Alumno'}, 4: {en: 'Hours', es: 'Horas'}, 21: {en: 'Test scores', es: 'Notas'},
    8: {en: ['Hours of study', 'and math scores'], es: ['Horas de estudio', 'y notas de matemáticas']},
    48: {en: 'Test scores', es: 'Notas'}, 49: {en: 'Study time (h)', es: 'Horas de estudio'},
    54: {en: 'Study time and scores', es: 'Estudio y notas'},
    85: {en: ['A ', 'line of best fit', ' is a trend ', 'line', '. It may miss the ', 'greatest', ' value in the ', 'data', ''],
      es: ['La ', 'recta de ajuste', ' marca una ', 'línea', '. Puede no tocar el ', 'mayor', ' valor de los ', 'datos', '']},
    92: {en: ['in a ', 'scatter plot', '.'], es: ['en el ', 'diagrama', '.']},
    94: {en: ['Longer study times tend to go with higher scores in this ', 'scatter plot', '.'],
      es: ['Más horas de estudio suelen ir con notas más altas en este ', 'diagrama', '.']},
    95: {en: 'This graph alone cannot prove cause and effect.',
      es: 'La gráfica por sí sola no demuestra causalidad.'},
  },
  'shared-dat001-l02-p031': {
    5: {en: 'Gas prices in 2003', es: 'Gasolina en 2003'},
    13: {en: 'Price per gallon', es: 'Precio por galón'},
    78: {en: ['We can draw a ', 'line of best fit', ' on this ', 'scatter plot', '.'],
      es: ['Se puede trazar una ', 'recta de ajuste', ' en este ', 'diagrama', '.']},
    109: {en: ['A ', 'no-correlation', ' scatter plot has no clear linear ', 'pattern', ' of'],
      es: ['La ', 'correlación', ' es débil si no se ve un claro ', 'patrón', ' de']},
    112: {en: 'increase or decrease.', es: 'subida o bajada.'},
    114: {en: ['In this scatter plot, the ', 'data', ' show no strong linear relationship between'],
      es: ['En este diagrama, los ', 'datos', ' no muestran una relación lineal fuerte entre']},
    116: {en: 'the month and the price of gasoline.', es: 'el mes y el precio de la gasolina.'},
  },
  'shared-dat001-l02-p036': {
    5: {en: ['Which ', 'legend', ' can correctly ', 'represent', ' this ', 'stem-and-leaf plot', '?'],
      es: ['¿Qué ', 'clave', ' puede ', 'representar', ' este ', 'diagrama de tallo y hoja', '?']},
    25: {en: 'Homework scores', es: 'Notas de las tareas'},
    45: {en: '5 | 3 means 35', es: '5 | 3 indica 35'},
    48: {en: '5 | 1 means 511', es: '5 | 1 indica 511'},
    51: {en: '5 | 0 means 5', es: '5 | 0 indica 5'},
    54: {en: '5 | 4 means 54', es: '5 | 4 indica 54'},
    72: {en: 'Key   5 | 4 means 54', es: 'Clave   5 | 4 indica 54'},
    69: {en: ['A ', 'legend', ' in a ', 'stem-and-leaf plot', ' tells us what the ', 'stems ', 'and ',
      'leaves represent', '. A legend is also called a key. Here it', 'must ', 'represent', ' a ', 'value', ' shown in the plot.'],
      es: ['La ', 'clave', ' de un ', 'diagrama de tallo y hoja', ' explica lo que los ', 'tallos ', 'y ',
        'hojas representan', '. En esta pregunta, la clave', 'debe ', 'representar', ' un ', 'valor', ' que aparezca en el diagrama.']},
  },
  'shared-dat001-l02-p037': {
    26: {en: 'Homework scores', es: 'Notas de tareas'},
    69: {en: ['Maria’s math class', 'Homework scores'], es: ['Clase de María', 'Notas de tareas']},
    78: {en: 'Key   7 | 0 means 70', es: 'Clave   7 | 0 indica 70'},
    5: {en: ['This ', 'stem-and-leaf plot represents', ' homework scores. Click the ', 'row', ' in', 'the plot that has the largest ', 'cluster', ' of scores.'],
      es: ['Este ', 'diagrama de tallo y hoja muestra', ' notas de tareas. Pulsa la ', 'fila', ' del', 'diagrama que contiene el mayor ', 'grupo', ' de notas.']},
    67: {en: ['This ', 'stem-and-leaf plot', ' shows a large ', 'cluster ', 'of scores', 'with a ', 'stem', ' of 8.'],
      es: ['Este ', 'diagrama de tallo y hoja', ' muestra un ', 'grupo ', 'de notas', 'con ', 'tallo', ' 8.']},
    64: {en: ['A ', 'cluster', ' is a ', 'noticeable', ' group in a ', 'set', ' of nearby ', 'data points.'],
      es: ['Un ', 'grupo', ' reúne ', 'varios', ' valores del ', 'total', ' que están ', 'muy próximos.']},
  },
  'shared-dat001-l02-p039': {32: question, ...options(43), ...correlationHelp(67)},
  'shared-dat001-l02-p040': {19: question, ...options(30), ...correlationHelp(54)},
  'shared-dat001-l02-p041': {19: question, ...options(30), ...correlationHelp(54)},
  'shared-dat001-l02-p050': {
    16: {en: ['Which ', 'graph', ' best ', 'represents ', 'the ', 'data', ' from the ', 'table', '?'],
      es: ['¿Qué ', 'gráfico', ' mejor ', 'representa ', 'los ', 'datos', ' de esta ', 'tabla', '?']},
    35: {en: 'Test scores', es: 'Notas'},
    50: {en: 'Homework scores', es: 'Notas de las tareas'},
    52: {en: 'Homework scores of 15 students', es: 'Notas de 15 estudiantes'},
    43: {en: 'Key   5 | 4 means 54', es: 'Clave   5 | 4 indica 54'},
    36: {en: 'Key   5 | 0 means 500', es: 'Clave   5 | 0 indica 500'},
    105: {en: ['The values match, but the key is incorrect.', 'With ones as leaves, 5 | 0 means 50.'],
      es: ['Los datos coinciden, pero la clave es incorrecta.', 'Con hojas de unidades, 5 | 0 significa 50.']},
  },
};

// The old chart counted pets instead of students and made the bars touch.
// Draw only in its own reveal window. Keep the survey, tally marks and mask.
export function drawDataChart(c: CanvasRenderingContext2D, o: DisplayObject, language: MathLanguage) {
  if (o.rtx.page.placement.animationId !== 'shared-dat001-l01-p017' || o.parentClip?.charId !== 44 ||
      o.depth < 18 || o.depth > 42) return false;
  if (o.charId !== 24) return true;
  const es = language === 'es';
  c.textAlign = 'center';
  c.fillStyle = '#12283e';
  c.font = 'bold 15px Arial, sans-serif';
  const caption = es
    ? ['Perro y gato son', 'dos categorías.', 'Compara las barras', 'separadas.']
    : ['Dog and cat are', 'two categories.', 'Compare the', 'separate bars.'];
  caption.forEach((line, i) => c.fillText(line, 614, 348 + 21 * i, 150));
  c.fillStyle = '#fff';
  c.fillRect(263, 295, 266, 184);
  c.textAlign = 'center';
  c.font = 'bold 14px Arial, sans-serif';
  c.fillStyle = '#132c47';
  c.fillText(es ? 'Barras por categoría · 22 votos' : 'Bar graph by category · 22 votes', 396, 312);
  c.font = '12px Arial, sans-serif';
  for (let n = 0; n <= 16; n += 4) {
    c.fillStyle = '#d2dce6';
    c.fillRect(301, 447 - 7 * n, 206, 1);
    c.fillStyle = '#173b5e';
    c.fillText(String(n), 287, 451 - 7 * n);
  }
  for (const [x, votes, label] of [[353, 16, es ? 'Perro' : 'Dog'], [452, 6, es ? 'Gato' : 'Cat']] as const) {
    c.fillStyle = '#3f6697';
    c.fillRect(x - 28, 447 - 7 * votes, 56, 7 * votes);
    c.fillStyle = '#10243b';
    c.fillText(String(votes), x, 443 - 7 * votes);
    c.fillText(label, x, 464);
  }
  return true;
}

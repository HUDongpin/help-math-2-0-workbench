import type {QuizPair} from './math-quiz-copy';

type Four = [string,string,string,string];
const same = (en: string, es: string, choices: Four): QuizPair => ({
  en: [en, ...choices], es: [es, ...choices],
});
function scores(n: number): QuizPair {
  const en = n === 1 ? '1 hour' : n+' hours';
  const es = n === 1 ? '1 hora' : n+' horas';
  return same('Based on this sample, which score range is best supported for a student\nwho studies for '+en+'? A prediction is not a guarantee.',
    'Según la muestra, ¿qué intervalo estimarías para la puntuación de quien\nestudia '+es+'? Es una predicción, no una garantía.', ['90–100','80–89','70–79','60–69']);
}

const packageQuestion = (a: string,b: string,c: string,d: string) => same(
  'Which bar graph shows the number of packages in each weight group?',
  '¿Qué gráfica de barras muestra el número de paquetes de cada grupo de peso?',
  [a,b,c,d],
);
const output = (values: Four) => same('What output is missing from the table? Use the marked points on the graph.',
  '¿Qué valor de salida falta en la tabla? Usa los puntos marcados en la gráfica.', values);
const slope = (values: Four) => same('What is the slope of the line through the two marked points?',
  '¿Cuál es la pendiente de la recta que pasa por los dos puntos marcados?', values);
const linear = same('Which line passes through both points listed in the table?',
  '¿Qué recta pasa por los dos puntos de la tabla?',
  ['y = (−7x − 1)/4','y = (−3x − 1)/8','y = (−4x − 1)/7','y = (−8x − 1)/3']);
function graph(equation: string, choices: Four) {
  return same('Which graph represents '+equation+'?', '¿Qué gráfica representa '+equation+'?', choices);
}
const quotient = (s: string, choices: Four) => same(
  'Simplify '+s+'. Assume x ≠ 0.', 'Simplifica '+s+'. Supón que x ≠ 0.', choices);

export const algebraItems: Readonly<Record<string, QuizPair>> = {
  'A1-19': same('Each of 100 students chose one activity. Which pie chart fits the table?',
    'Cada uno de 100 estudiantes eligió una actividad. ¿Qué gráfica circular corresponde a la tabla?',
    ['42, 11, 12, 17, 16, 2','2, 11, 17, 12, 16, 42','2, 11, 12, 17, 16, 42','2, 16, 12, 17, 11, 42']),
  'A1-20': packageQuestion('15, 11, 9, 5, 20','11, 15, 20, 5, 9','15, 11, 20, 9, 5','15, 11, 20, 5, 9'),
  'A1-21': packageQuestion('30, 5, 25, 10, 2','30, 2, 25, 10, 5','30, 10, 25, 2, 5','25, 2, 30, 10, 5'),
  'A1-22': scores(2),
  'A1-23': scores(1),
  'A1-24': scores(4),
  'A2-14': same('In the expression 2a² − 3b − 5c − b, which choice changes when c changes?',
    'En la expresión 2a² − 3b − 5c − b, ¿qué opción cambia cuando cambia c?', ['2','3','−5c','5']),
  'A2-20': same('Two friends each rent a bike for h hours. Each bike costs a fixed $25\nplus $5 per hour. Which equation gives the total cost c in dollars?',
    'Dos amigos alquilan una bicicleta cada uno durante h horas. Cada bicicleta\ncuesta $25 fijos más $5 por hora. ¿Qué ecuación da el costo total c en dólares?',
    ['c = 5 + 25h','c = 5h + 25','c = 2(5 + 25h)','c = 2(5h + 25)']),
  'A3-14': same('Which equation models the table? Weights on Mars are rounded to the nearest tenth.',
    '¿Qué ecuación corresponde a la tabla? Los pesos en Marte se redondean a décimas.',
    ['m = w + 0.377','w = 0.377m','m = 0.377w','mw = 0.377']),
  'A4-1': same('Which set represents a relation as ordered pairs of numbers?',
    '¿Qué conjunto representa una relación mediante pares ordenados de números?',
    ['{1, 2, 7, 14, 19, 38, 43}', '{(1, 5), (2, 10), (3, 15)}', '{(1, 3, 5), (2, 4, 6), (3, 6, 9)}', '{2, (2, 4), (2, 6), (4, 2), 4, (4, 6)}']),
  'A4-2': same('Which set is NOT written as a set of ordered pairs?',
    '¿Qué conjunto NO está escrito como un conjunto de pares ordenados?',
    ['{(1, 30), (1, 32), (1, 34)}', '{(2, 6), (3, 8), (4, 10)}', '{0, 3, 8, 15, 24}', '{(1, 3), (2, 4), (3, 5)}']),
  'A4-3': same('The first number in each pair is the input. Which relation is a function?',
    'El primer número de cada par es la entrada. ¿Qué relación es una función?',
    ['{(2, 2), (2, 4), (4, 6)}', '{(9, 1), (9, 3), (9, 6)}', '{(1, 3), (2, 4), (1, 5)}', '{(1, 2), (2, 4), (3, 6), (4, 8)}']),
  'A4-6': same('Each child leaves exactly two footprints in fresh snow. There are f\ndistinct footprints in all. Which expression gives the number of children?',
    'Cada niño deja exactamente dos huellas en la nieve. En total hay f huellas\ndistintas. ¿Qué expresión representa el número de niños?', ['2f','f + 2','f/2','16 + f']),
  'A4-9': same('A plane flies at a constant 540 miles per hour. Which formula gives\nthe distance s in miles after m minutes?',
    'Un avión vuela a una velocidad constante de 540 millas por hora. ¿Qué fórmula\nda la distancia s en millas al cabo de m minutos?', ['s = m/9','s = 9m','s = m + 9','s = 540m']),
  'A4-10': same('Each row compares the circumference i of one circle to the circumference o\nof the next larger circle. Which formula matches the table?',
    'Cada fila compara la longitud i de una circunferencia con la longitud o\nde la siguiente más grande. ¿Qué fórmula corresponde a la tabla?',
    ['o = i + 15','o = i + 3','o = 3i','o = 15i']),
  'A4-14': same('Which equation represents the curve shown?', '¿Qué ecuación representa la curva?',
    ['x = y²','2x = y','y = x²','2y = x']),
  'A4-25': same('There are 100 centimeters in a meter. Which proportion correctly\nconverts 900 centimeters to x meters?',
    'Un metro tiene 100 centímetros. ¿Qué proporción convierte\ncorrectamente 900 centímetros en x metros?',
    ['900/x = 10/1','100/1 = 900/x','1/900 = 100/x','900/100 = 1/x']),
  'A4-26': same('There are 3 feet in a yard. Which proportion correctly converts\n13 yards to x feet?',
    'Una yarda tiene 3 pies. ¿Qué proporción convierte correctamente\n13 yardas en x pies?', ['13/x = 3/1','13/x = 12/1','13/x = 1/3','3/13 = x/1']),
  'A4-27': same('One pound equals 16 ounces. Which conversion factor should you\nmultiply 40 ounces by to get a weight in pounds?',
    'Una libra equivale a 16 onzas. ¿Por qué factor de conversión debes\nmultiplicar 40 onzas para obtener el peso en libras?',
    ['16 oz / 1 lb','16 lb / 1 oz','1 oz / 16 lb','1 lb / 16 oz']),
  'A4-28': same('One kilogram equals 1,000 grams. Which conversion factor should\nyou multiply 2 kilograms by to get a mass in grams?',
    'Un kilogramo equivale a 1,000 gramos. ¿Por qué factor de conversión debes\nmultiplicar 2 kilogramos para obtener la masa en gramos?',
    ['1,000 g / 1 kg','1 kg / 1,000 g','1 g / 1,000 kg','1,000 kg / 1 g']),
  'A6-17': output(['−2','−1','0','1']),
  'A6-18': output(['−4','−3','−2','0']),
  'A6-19': output(['−4','0','1','2']),
  'A6-20': output(['−2','−1','0','2']),
  'A7-4': linear,
  'A7-5': linear,
  'A7-6': linear,
  'A7-7': linear,
  'A7-8': slope(['−1/5','−5/1','1/5','5/1']),
  'A7-9': slope(['−4/3','−3/4','3/4','4/3']),
  'A7-10': slope(['−8/3','−7/4','−4/7','−3/8']),
  'A7-11': slope(['−8/3','−7/4','−4/7','−3/8']),
  'A7-25': {
    en: ['Which graph represents a nonlinear function?', 'Graph A', 'Graph B', 'Graph C', 'Graph D'],
    es: ['¿Qué gráfica representa una función no lineal?', 'Gráfica A', 'Gráfica B', 'Gráfica C', 'Gráfica D'],
  },
  'A7-27': {
    en: ['Which graph represents a nonlinear function?', 'Graph A', 'Graph B', 'Graph C', 'Graph D'],
    es: ['¿Qué gráfica representa una función no lineal?', 'Gráfica A', 'Gráfica B', 'Gráfica C', 'Gráfica D'],
  },
  'A8-1': slope(['−2','3/5','5/3','2']),
  'A8-2': slope(['−1','2/5','1','5/2']),
  'A8-3': slope(['−3','−5/2','−2/5','3']),
  'A8-4': slope(['−5/3','−1','−3/5','1']),
  'A8-17': graph('y = 2x − 1', ['y = −x + 2','y = −x/2 − 1','y = 2x − 1','y = x/2 − 1']),
  'A8-18': graph('y = −2x + 1', ['y = x − 2','y = 2x + 1','y = −x/2 + 1','y = −2x + 1']),
  'A8-19': graph('y = 3x − 2', ['y = 3x − 2','y = 2x − 3','y = −3x + 2','y = −2x − 3']),
  'A8-20': graph('y = 2x − 3', ['y = 3x − 2','y = 2x − 3','y = −2x + 3','y = x/2 − 3']),
  'A8-23': {
    en: ['The line shows distance in miles as a function of driving time in hours.\nWhat speed does the slope represent?', '50 mph','55 mph','60 mph','65 mph'],
    es: ['La recta muestra la distancia en millas en función del tiempo de viaje en horas.\n¿Qué velocidad representa la pendiente?', '50 mi/h','55 mi/h','60 mi/h','65 mi/h'],
  },
  'A10-17': quotient('x⁵ / x²', ['x²','x³','x⁵','x⁷']),
  'A10-18': quotient('x³ / x²', ['x','x²','x³','x⁵']),
  'A10-19': quotient('x³ / x', ['x','x³','x²','x⁵']),
  'A10-20': quotient('x⁶ / x³', ['x²','x⁶','x³','x⁹']),
};

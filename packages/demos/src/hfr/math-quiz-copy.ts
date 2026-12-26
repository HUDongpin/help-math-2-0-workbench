import {algebraItems} from './math-quiz-algebra';
import {geometryItems} from './math-quiz-geometry';
import {numberItems} from './math-quiz-number';
import {dataItems} from './math-quiz-data';
import type {MathLanguage} from './math-corrections';
import {datL07Q19Lines} from './dat-l07-q19';

export type QuizCopy = readonly [string, string, string] | readonly [string, string, string, string, string];
export type QuizPair = Readonly<Record<MathLanguage, QuizCopy>>;

// The same prompts and choices are used by the live question, review and audio reader.
// Line breaks keep the original illustrations and input targets clear.
const items: Readonly<Record<string, QuizPair>> = {
  'D7-19': {
    en: [datL07Q19Lines.en.join('\n'), '15', '20', '30', '35'],
    es: [datL07Q19Lines.es.join('\n'), '15', '20', '30', '35'],
  },
  'D7-27': {
    en: ['The graph shows sunspot data from 1950 to 2005.\nWhat can this graph alone tell us about the years before 1950?',
      'There is not enough information to tell.', 'Sunspots increased every year.', 'Sunspots decreased every year.', 'Sunspots followed a repeating cycle.'],
    es: ['La gráfica muestra las manchas solares de 1950 a 2005.\n¿Qué podemos concluir solo con esta gráfica sobre los años anteriores a 1950?',
      'No hay información suficiente para saberlo.', 'Las manchas aumentaron cada año.', 'Las manchas disminuyeron cada año.', 'Las manchas siguieron un ciclo repetitivo.'],
  },
  'N1-23': {
    en: ['Evaluate −35 ÷ 5.', '−7', '−5', '5', '7'],
    es: ['Calcula −35 ÷ 5.', '−7', '−5', '5', '7'],
  },
  'N2-10': {
    en: ['Which square has the same fraction shaded as the example?', 'One fourth', 'Two fourths', 'Three fourths', 'Four fourths'],
    es: ['¿Qué cuadrado tiene la misma fracción sombreada que el ejemplo?', 'Un cuarto', 'Dos cuartos', 'Tres cuartos', 'Cuatro cuartos'],
  },
  'N2-23': {
    en: ['Which fraction is equivalent to 0.55?', '5/100', '55/100', '55/10', '1/2'],
    es: ['¿Qué fracción equivale a 0.55?', '5/100', '55/100', '55/10', '1/2'],
  },
  'N8-15': {
    en: ['Write 305,867,000 in scientific notation without rounding.',
      '3.05867 × 10⁸', '3.059 × 10⁹', '3.059 × 10¹⁰', '3.059 × 10¹¹'],
    es: ['Escribe 305,867,000 en notación científica sin redondear.',
      '3.05867 × 10⁸', '3.059 × 10⁹', '3.059 × 10¹⁰', '3.059 × 10¹¹'],
  },
  'N10-16': {
    en: ['Subtract 5,703 from 8,254. Then round the difference\nto the nearest thousand.', '2,000', '2,500', '3,000', '13,000'],
    es: ['Resta 5,703 de 8,254. Luego redondea la diferencia\nal millar más cercano.', '2,000', '2,500', '3,000', '13,000'],
  },
  'N10-22': {
    en: ['A book costs $7.99. What is the exact cost of 33 books\nbefore tax?', '$231.00', '$244.00', '$263.67', '$280.00'],
    es: ['Un libro cuesta $7.99. ¿Cuánto cuestan exactamente 33 libros\nantes de impuestos?', '$231.00', '$244.00', '$263.67', '$280.00'],
  },
  'N10-23': {
    en: ['A bicycle costs $110 before tax. The sales tax rate is 8%.\nFind the tax and round it to the nearest dollar.', '$8.00', '$9.00', '$18.00', '$110.80'],
    es: ['Una bicicleta cuesta $110 antes de impuestos. El impuesto es del 8 %.\nCalcula el impuesto y redondéalo al dólar más cercano.', '$8.00', '$9.00', '$18.00', '$110.80'],
  },
  'N12-23': {
    en: ['Evaluate √(16) − 20. Which set contains the result?', 'Whole numbers', 'Perfect squares', 'Rational numbers', 'Irrational numbers'],
    es: ['Calcula √(16) − 20. ¿A qué conjunto pertenece el resultado?', 'Enteros no negativos', 'Cuadrados perfectos', 'Números racionales', 'Números irracionales'],
  },
  'N12-26': {
    en: ['A circular rug has a diameter of 1,690 inches.\nFind its circumference using C = πd and π ≈ 3.14.',
      '41.109 inches', '530.66 inches', '538.2165 inches', '5,306.60 inches'],
    es: ['Una alfombra circular tiene un diámetro de 1,690 pulgadas.\nCalcula su circunferencia usando C = πd y π ≈ 3.14.',
      '41.109 pulgadas', '530.66 pulgadas', '538.2165 pulgadas', '5,306.60 pulgadas'],
  },
  'G4-27': {
    en: ['Which statement is true about both solids?', 'Both have five faces.', 'Both are pyramids.', 'Both are polyhedra.', 'Each has an apex opposite its base.'],
    es: ['¿Qué afirmación es cierta para ambos sólidos?', 'Ambos tienen cinco caras.', 'Ambos son pirámides.', 'Ambos son poliedros.', 'Cada uno tiene un vértice opuesto a su base.'],
  },
  'G5-6': {
    en: ['A triangle has sides of 8 inches, 14 inches and 8 inches.\nWhat is its perimeter?', '25 inches', '30 inches', '35 inches', '40 inches'],
    es: ['Los lados de un triángulo miden 8, 14 y 8 pulgadas.\n¿Cuál es su perímetro?', '25 pulgadas', '30 pulgadas', '35 pulgadas', '40 pulgadas'],
  },
  'G7-27': {
    en: ['Compare the cube and the cone. Which statement is true?\nUse 1 foot = 12 inches. The slant height is rounded.',
      'Equal volumes.', 'Equal surface areas.', 'The cube has the greater volume.', 'The cone has the greater surface area.'],
    es: ['Compara el cubo y el cono. ¿Qué afirmación es cierta?\nUsa 1 pie = 12 pulgadas. La generatriz está redondeada.',
      'Volúmenes iguales.', 'Áreas totales iguales.', 'El cubo tiene mayor volumen.', 'El cono tiene mayor área total.'],
  },
  'G7-28': {
    en: ['Compare the cube and the cylinder. Which statement is true?\nUse 1 inch = 2.54 centimeters.',
      'Equal volumes.', 'Equal surface areas.', 'The cube has the smaller volume.', 'The cube has the greater volume.'],
    es: ['Compara el cubo y el cilindro. ¿Qué afirmación es cierta?\nUsa 1 pulgada = 2.54 centímetros.',
      'Volúmenes iguales.', 'Áreas totales iguales.', 'El cubo tiene menor volumen.', 'El cubo tiene mayor volumen.'],
  },
  'G9-8': {
    en: ['Which angle in hexagon ABCDEF corresponds to angle K\nin the similar hexagon JKLMNO?', 'Angle A', 'Angle B', 'Angle C', 'Angle D'],
    es: ['Los hexágonos ABCDEF y JKLMNO son semejantes.\n¿Qué ángulo de ABCDEF corresponde al ángulo K?', 'Ángulo A', 'Ángulo B', 'Ángulo C', 'Ángulo D'],
  },
  'G10-15': {
    en: ['Three vertices of a rectangle are (1, 3), (5, 5) and (2, 1).\nWhich point is the fourth vertex?', '(5, 2)', '(5, 3)', '(5, 4)', '(6, 3)'],
    es: ['Tres vértices de un rectángulo son (1, 3), (5, 5) y (2, 1).\n¿Cuál es el cuarto vértice?', '(5, 2)', '(5, 3)', '(5, 4)', '(6, 3)'],
  },
  'A3-13': {
    en: ['Which equation models this table? Weights on Saturn are rounded to the nearest tenth.',
      's = w ÷ 1.064', 's = 1.064w', 's = w + 1.064', 'sw = 1.064'],
    es: ['¿Qué ecuación corresponde a la tabla? Los pesos en Saturno se redondean a décimas.',
      's = w ÷ 1.064', 's = 1.064w', 's = w + 1.064', 'sw = 1.064'],
  },
  'A4-4': {
    en: ['Each ordered pair is (input, output).\nWhich set of ordered pairs does NOT represent a function?',
      '{(1, 2), (1, 4), (3, 6)}', '{(1, 2), (2, 2), (3, 6)}', '{(1, 2), (2, 4), (3, 6)}', '{(1, 6), (2, 4), (3, 2)}'],
    es: ['Cada par ordenado es (entrada, salida).\n¿Qué conjunto de pares ordenados NO representa una función?',
      '{(1, 2), (1, 4), (3, 6)}', '{(1, 2), (2, 2), (3, 6)}', '{(1, 2), (2, 4), (3, 6)}', '{(1, 6), (2, 4), (3, 2)}'],
  },
  'D1-22': {
    en: ['Which bar graph matches the population table?\nUse the values in millions, rounded to the nearest million.',
      '249, 252, 255, 258, 260', '260, 258, 252, 255, 249', '260, 257, 255, 252, 249', '260, 258, 255, 252, 249'],
    es: ['¿Qué gráfica de barras corresponde a la tabla de población?\nUsa los valores en millones, redondeados al millón más cercano.',
      '249, 252, 255, 258, 260', '260, 258, 252, 255, 249', '260, 257, 255, 252, 249', '260, 258, 255, 252, 249'],
  },
  'D1-24': {
    en: ['Which bar graph shows the number of hurricanes in each decade?',
      '12, 15, 12', '14, 15, 12', '12, 15, 14', '12, 14, 15'],
    es: ['¿Qué gráfica de barras muestra la cantidad de huracanes en cada década?',
      '12, 15, 12', '14, 15, 12', '12, 15, 14', '12, 14, 15'],
  },
  'D1-23': {
    en: ['Which bar graph matches the favorite pet survey?', 'Dog 8, cat 16', 'Dog 4, cat 14', 'Dog 16, cat 6', 'Dog 14, cat 4'],
    es: ['¿Qué gráfica de barras corresponde a la encuesta de mascotas favoritas?', 'Perro 8, gato 16', 'Perro 4, gato 14', 'Perro 16, gato 6', 'Perro 14, gato 4'],
  },
  'D5-9': {
    en: ['One card is drawn at random from a standard deck of 52 cards.\nHow likely is it to be a face card (jack, queen or king)?',
      'Impossible', 'Unlikely', 'Even chance', 'Likely'],
    es: ['Se saca al azar una carta de una baraja estándar de 52 cartas.\n¿Qué tan probable es sacar una figura (jota, reina o rey)?',
      'Imposible', 'Poco probable', 'Tan probable como improbable', 'Probable'],
  },
  'D4-18': {
    en: ['Compare the two groups separately. Which statement is true?',
      'More girls chose science than reading.', 'Reading ranked first in each group.', 'Fewer girls chose math than writing.', 'More boys chose writing than social studies.'],
    es: ['Compara los dos grupos por separado. ¿Qué afirmación es cierta?',
      'Más chicas eligieron ciencias que lectura.', 'La lectura fue la favorita de ambos grupos.', 'Menos chicas eligieron matemáticas que escritura.', 'Más chicos eligieron escritura que estudios sociales.'],
  },
  'D4-19': {
    en: ['Which computer use was mentioned most often in the survey?',
      'Presenting lessons', 'Recording grades', 'Checking school email', 'Creating classroom materials'],
    es: ['¿Qué uso de la computadora se mencionó más en la encuesta?',
      'Dar clases', 'Registrar calificaciones', 'Revisar el correo escolar', 'Crear materiales para clase'],
  },
  'D4-20': {
    en: ['About how much did the bake sale profit drop from Thursday\nto Friday? Choose the closest amount.', '$5', '$10', '$15', '$25'],
    es: ['¿Cuánto bajó la ganancia de la venta de pasteles del jueves\nal viernes? Elige la cantidad más cercana.', '$5', '$10', '$15', '$25'],
  },
  'D4-22': {
    en: ['Which two states in the graph have the lowest gas prices?', 'Texas and Colorado', 'Texas and Ohio', 'Florida and Colorado', 'New York and California'],
    es: ['Según la gráfica, ¿qué dos estados tienen los precios más bajos de la gasolina?', 'Texas y Colorado', 'Texas y Ohio', 'Florida y Colorado', 'Nueva York y California'],
  },
};

export const extendedItems: Readonly<Record<string, QuizPair>> = {...dataItems, ...geometryItems, ...numberItems, ...algebraItems};

export function quizCopy(course: string, q: number) {
  const item = course + '-' + q;
  return items[item] ?? extendedItems[item];
}

import type {QuizPair} from './math-quiz-copy';

const point = (a: string,b: string,c: string,d: string): QuizPair => ({
  en:['Which number does point P represent?',a,b,c,d],
  es:['¿Qué número representa el punto P?',a,b,c,d],
});
const circumference = (diameter: string, a: string, b: string, c: string, d: string): QuizPair => ({
  en:['A circle has diameter ' + diameter + ' units. Estimate its circumference\nusing C = πd and π ≈ 3.14. Give your answer in the same units.',a,b,c,d],
  es:['El diámetro de un círculo es de ' + diameter + ' unidades. Estima la longitud\nde la circunferencia usando C = πd y π ≈ 3.14. Usa las mismas unidades.',a,b,c,d],
});
export const numberItems: Readonly<Record<string, QuizPair>> = {
  'N1-1': point('−3', '|−3|', '−2', '4'),
  'N1-2': point('−6', '|−6|', '−5', '7'),
  'N1-3': {
    en: ['Which choice represents point P on the number line?', '|−1|','The opposite of 1','0','2'],
    es: ['¿Qué opción representa el punto P en la recta numérica?', '|−1|','El opuesto de 1','0','2'],
  },
  'N1-6': {
    en: ['What is the opposite of 0?', '−10','−1','0','10'],
    es: ['¿Cuál es el opuesto de 0?', '−10','−1','0','10'],
  },
  'N9-11': {
    en: ['Which grouping of 12 × 4 − 6 × 3 + 7 has a value of 37?',
      '12 × (4 − 6) × 3 + 7', '(12 × 4 − 6) × 3 + 7', '(12 × 4) − (6 × 3) + 7', '12 × 4 − 6 × (3 + 7)'],
    es: ['¿Qué agrupación de 12 × 4 − 6 × 3 + 7 da como resultado 37?',
      '12 × (4 − 6) × 3 + 7', '(12 × 4 − 6) × 3 + 7', '(12 × 4) − (6 × 3) + 7', '12 × 4 − 6 × (3 + 7)'],
  },
  'N9-20': {
    en: ['A student practices an instrument for h hours each day, three days\na week. Which expression gives the weekly practice time in hours?', 'h³','h²','3h','(3h)²'],
    es: ['Un estudiante practica un instrumento h horas al día, tres días a la semana.\n¿Qué expresión representa las horas de práctica semanales?', 'h³','h²','3h','(3h)²'],
  },
  'N9-21': {
    en: ['A closet contains s pairs of shoes and no single shoes.\nWhich expression gives the total number of individual shoes?', '2s²','s²','2s','s + 2'],
    es: ['En un armario hay s pares de zapatos y no hay zapatos sueltos.\n¿Qué expresión da el número total de zapatos individuales?', '2s²','s²','2s','s + 2'],
  },
  'N10-3': {
    en: ['You walked 8.9 miles on Sunday and 4.78 miles on Thursday.\nAdd the distances, then round the total to the nearest whole mile.', '12 miles','13.7 miles','14 miles','15 miles'],
    es: ['Caminaste 8.9 millas el domingo y 4.78 millas el jueves.\nSuma las distancias y redondea el total a la milla entera más cercana.', '12 millas','13.7 millas','14 millas','15 millas'],
  },
  'N10-5': {
    en: ['You are buying cups for a party and want to avoid running out.\nWhich estimate of the number of cups needed is safer?', 'An overestimate','An underestimate'],
    es: ['Compras vasos para una fiesta y quieres evitar que falten.\n¿Qué estimación de la cantidad necesaria es más segura?', 'Una estimación por exceso', 'Una estimación por defecto'],
  },
  'N10-10': {
    en: ['Suppose 2,824 boats share the surface of Lake A equally.\nWhich estimate is closest to the area per boat, in square miles?', '1.5','10','15','30'],
    es: ['Supón que 2,824 barcos se reparten por igual la superficie del lago A.\n¿Qué valor se aproxima más al área por barco en millas cuadradas?', '1.5','10','15','30'],
  },
  'N10-11': {
    en: ['What is the mean area of these five example lakes, in square miles?\nRound the result to the nearest ten thousand.', '5','60,000','100,000','600,000'],
    es: ['¿Cuál es el área media de estos cinco lagos de ejemplo en millas cuadradas?\nRedondea el resultado a la decena de millar más cercana.', '5','60,000','100,000','600,000'],
  },
  'N10-24': {
    en: ['A pair of boots costs $22.00 before tax. The tax rate is 7%.\nFind the price including tax, then round to the nearest dollar.', '$22.00','$23.00','$24.00','$25.00'],
    es: ['Un par de botas cuesta $22.00 antes de impuestos. La tasa es del 7 %.\nCalcula el precio con impuesto y redondéalo al dólar más cercano.', '$22.00','$23.00','$24.00','$25.00'],
  },
  'N11-11': {
    en: ['Consider 1/4, 0.33 and 0.333… (the 3 repeats forever).\nWhich choice identifies all the rational numbers on this list?',
      'Only 1/4', 'Only 0.33', 'Only 0.333…', 'All three numbers'],
    es: ['Considera 1/4, 0.33 y 0.333… (el 3 se repite sin fin).\n¿Qué opción identifica todos los números racionales de esta lista?',
      'Solo 1/4', 'Solo 0.33', 'Solo 0.333…', 'Los tres números'],
  },
  'N11-18': point('−2/1','−2.5','−1/2','2'),
  'N12-14': {
    en: ['Which number has a nonterminating repeating decimal expansion?',
      '−4.25425', '2 + 10/5', '63.6333…', '11,111.22222'],
    es: ['¿Qué número tiene una expansión decimal periódica infinita?',
      '−4.25425', '2 + 10/5', '63.6333…', '11,111.22222'],
  },
  'N12-17': {
    en: ['What is π rounded to the nearest hundredth?', '7/22','21/7','√(10)','3.14'],
    es: ['¿Cuánto vale π redondeado a la centésima más cercana?', '7/22','21/7','√(10)','3.14'],
  },
  'N12-19': circumference('5','0.628','8.14','15.7','157'),
  'N12-20': circumference('√(9)','3.14','6.24','9.42','28.26'),
  'N12-21': circumference('2','3.14','5.14','6.28','12.56'),
  'N12-27': {
    en: ['A circular rug has a diameter of 12 feet. Estimate the circumference\nusing C = πd and π ≈ 3.14.', '15.14 feet','36 feet','37.68 feet','38 feet'],
    es: ['Una alfombra circular tiene un diámetro de 12 pies. Estima la longitud\nde la circunferencia usando C = πd y π ≈ 3.14.', '15.14 pies','36 pies','37.68 pies','38 pies'],
  },
};

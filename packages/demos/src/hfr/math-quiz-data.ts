import type {QuizPair} from './math-quiz-copy';

const studyQuestion = {
  en: 'Which graph shows how many students studied for each length of time?',
  es: '¿Qué gráfica muestra cuántos estudiantes estudiaron cada cantidad de horas?',
};
const stemQuestion = {
  en: 'Which key correctly explains a score that appears in the plot?\nThe stem shows tens and each leaf shows ones.',
  es: '¿Qué clave explica correctamente una puntuación que aparece en el diagrama?\nEl tallo indica decenas y cada hoja indica unidades.',
};
const chance = (p: string): QuizPair => ({
  en: [
    'A batting average is the number of hits divided by the number of at-bats.\nA player’s average is ' + p + '. Use it to estimate the chance of a hit\non the next at-bat. Which percentage is closest?',
    '25%', '50%', '80%', '100%',
  ],
  es: [
    'El promedio de bateo es el número de hits dividido entre los turnos al bate.\nUn jugador tiene un promedio de ' + p + '. Úsalo para estimar la probabilidad\nde un hit en su próximo turno. ¿Qué porcentaje se acerca más?',
    '25 %', '50 %', '80 %', '100 %',
  ],
});
const rides = (n: number, total: string, first: string, second: string, third: string, fourth: string): QuizPair => ({
  en: [
    'Each visitor has a 1 in ' + total + ' chance of trying every ride.\nAssume the visitors decide independently. What is the closest estimate\nof the chance that at least one of ' + n + ' visitors tries every ride?',
    first, second, third, fourth,
  ],
  es: [
    'Cada visitante tiene una probabilidad de 1 entre ' + total + ' de subir a todas\nlas atracciones. Los visitantes deciden de forma independiente. ¿Qué valor\nestima mejor la probabilidad de que al menos 1 de ' + n + ' suba a todas?',
    first, second, third, fourth,
  ],
});

export const dataItems: Readonly<Record<string, QuizPair>> = {
  'D1-5': {
    en: ['Roberto will serve raisins, carrots or apples at a party.\nWhich survey question will help him choose the most popular\nof these three snacks?',
      'When do you usually eat a snack?', 'Which do you prefer, raisins, carrots or apples?', 'How many carrots do you usually eat?', 'How many carrots do you eat at a party?'],
    es: ['Roberto servirá pasas, zanahorias o manzanas en una fiesta.\n¿Qué pregunta de una encuesta le ayudará a elegir el refrigerio\nmás popular entre esas tres opciones?',
      '¿Cuándo sueles comer un refrigerio?', '¿Qué prefieres, pasas, zanahorias o manzanas?', '¿Cuántas zanahorias sueles comer?', '¿Cuántas zanahorias comes en una fiesta?'],
  },
  'D2-7': {
    en: [studyQuestion.en, 'Dot plot', 'Bar graph', 'Line graph', 'Scatter plot'],
    es: [studyQuestion.es, 'Diagrama de puntos', 'Gráfica de barras', 'Gráfica de líneas', 'Diagrama de dispersión'],
  },
  'D2-8': {
    en: [studyQuestion.en, 'Bar graph', 'Dot plot', 'Scatter plot', 'Line graph'],
    es: [studyQuestion.es, 'Gráfica de barras', 'Diagrama de puntos', 'Diagrama de dispersión', 'Gráfica de líneas'],
  },
  'D2-9': {
    en: [studyQuestion.en, 'Scatter plot', 'Bar graph', 'Line graph', 'Dot plot'],
    es: [studyQuestion.es, 'Diagrama de dispersión', 'Gráfica de barras', 'Gráfica de líneas', 'Diagrama de puntos'],
  },
  'D2-13': {
    en: [stemQuestion.en, '5 | 0 means 5', '6 | 1 means 61', '5 | 0 means 50', '7 | 6 means 67'],
    es: [stemQuestion.es, '5 | 0 significa 5', '6 | 1 significa 61', '5 | 0 significa 50', '7 | 6 significa 67'],
  },
  'D2-14': {
    en: [stemQuestion.en, '5 | 0 means 5', '6 | 4 means 64', '5 | 0 means 50', '7 | 6 means 67'],
    es: [stemQuestion.es, '5 | 0 significa 5', '6 | 4 significa 64', '5 | 0 significa 50', '7 | 6 significa 67'],
  },
  'D2-15': {
    en: [stemQuestion.en, '5 | 0 means 5', '6 | 0 means 60', '5 | 0 means 50', '7 | 6 means 67'],
    es: [stemQuestion.es, '5 | 0 significa 5', '6 | 0 significa 60', '5 | 0 significa 50', '7 | 6 significa 67'],
  },
  'D2-19': {
    en: ['Which graph plots each test score against hours studied?', 'Scores by student (bars)', 'Scores by student (line)', 'Hours by student', 'Scores by study time'],
    es: ['¿Qué gráfica muestra cada nota en función de las horas de estudio?', 'Notas por estudiante (barras)', 'Notas por estudiante (línea)', 'Horas por estudiante', 'Notas por horas de estudio'],
  },
  'D2-20': {
    en: ['Which graph plots each test score against hours studied?', 'Scores by study time', 'Scores by student (line)', 'Hours by student', 'Scores by student (bars)'],
    es: ['¿Qué gráfica muestra cada nota en función de las horas de estudio?', 'Notas por horas de estudio', 'Notas por estudiante (línea)', 'Horas por estudiante', 'Notas por estudiante (barras)'],
  },
  'D2-21': {
    en: ['Which graph plots each test score against hours studied?', 'Hours by student', 'Scores by student (line)', 'Scores by study time', 'Scores by student (bars)'],
    es: ['¿Qué gráfica muestra cada nota en función de las horas de estudio?', 'Horas por estudiante', 'Notas por estudiante (línea)', 'Notas por horas de estudio', 'Notas por estudiante (barras)'],
  },
  'D2-22': {
    en: ['What association between year and electricity price is shown?', 'No clear trend', 'Positive', 'Negative', 'Constant'],
    es: ['¿Qué relación se observa entre el año y el precio de la electricidad?', 'Sin tendencia clara', 'Positiva', 'Negativa', 'Constante'],
  },
  'D2-24': {
    en: ['Which description best fits the gasoline prices over these months?',
      'Constant', 'Steady rise', 'Steady decline', 'No clear trend'],
    es: ['¿Qué descripción se ajusta mejor a los precios mensuales de la gasolina?',
      'Constante', 'Subida continua', 'Caída continua', 'Sin tendencia clara'],
  },
  'D3-3': {
    en: ['The ages of seven math team members are 11, 10, 13, 11, 12, 16 and 14.\nWhat is their mean age in years, rounded to the nearest tenth?', '11', '11.8', '12', '12.4'],
    es: ['Siete miembros del equipo de matemáticas tienen 11, 10, 13, 11, 12, 16 y 14 años.\n¿Cuál es su edad media en años, redondeada a la décima más cercana?', '11', '11.8', '12', '12.4'],
  },
  'D3-24': {
    en: ['Five players weigh 244, 252, 248, 228 and 248 pounds.\nWhich measure equals 244 pounds?', 'Mean','Mode','Median','Lower quartile'],
    es: ['Cinco jugadores pesan 244, 252, 248, 228 y 248 libras.\n¿Qué medida es igual a 244 libras?', 'Media','Moda','Mediana','Cuartil inferior'],
  },
  'D3-30': {
    en: ['Six hamburgers have 290, 310, 310, 260, 280 and 309 calories.\nWhich measure is 293.2 calories when rounded to the nearest tenth?', 'Mean', 'Median', 'Lower quartile', 'Upper quartile'],
    es: ['Seis hamburguesas tienen 290, 310, 310, 260, 280 y 309 calorías.\n¿Qué medida da 293.2 calorías al redondearla a la décima más cercana?', 'Media', 'Mediana', 'Cuartil inferior', 'Cuartil superior'],
  },
  'D4-13': {
    en: ['Which statement about the cost of 500 kWh of electricity fits the graph?',
      'It stayed below $40.', 'It fell from 1992 to 1993.', 'It nearly doubled from 1979 to 1996.', 'It was about $40 in 1981.'],
    es: ['¿Qué afirmación sobre el costo de 500 kWh de electricidad concuerda con la gráfica?',
      'Siempre fue menor que $40.', 'Bajó de 1992 a 1993.', 'Casi se duplicó de 1979 a 1996.', 'Fue de unos $40 en 1981.'],
  },
  'D4-14': {
    en: ['Each student chose one favorite sport. Which statement fits the graph?',
      'About 3,000 students voted.', 'More boys chose swimming than baseball.', 'More girls chose basketball than swimming.', 'Volleyball was most popular overall.'],
    es: ['Cada estudiante eligió un deporte favorito. ¿Qué afirmación concuerda con la gráfica?',
      'Votaron unos 3,000 estudiantes.', 'Más chicos eligieron natación que béisbol.', 'Más chicas eligieron baloncesto que natación.', 'El voleibol fue el más popular en total.'],
  },
  'D4-17': {
    en: ['Which statement describes the overall pattern in this sample?',
      'Less TV tends to go with lower grades.', 'More TV tends to go with lower grades.', 'Everyone has the same grade point average.', 'There is no visible trend.'],
    es: ['¿Qué afirmación describe la tendencia general de esta muestra?',
      'Ver menos televisión se asocia con notas más bajas.', 'Ver más televisión se asocia con notas más bajas.', 'Todos tienen el mismo promedio de notas.', 'No se observa ninguna tendencia.'],
  },
  'D5-10': {
    en: ['A jar contains 5 red, 3 green, 6 blue and 4 yellow marbles.\nDraw one marble at random and record its color.\nWhich set is the sample space?',
      '{yellow}', '{red, green, blue}', '{red, green, blue, yellow}', '{red, green, yellow}'],
    es: ['Un frasco contiene 5 canicas rojas, 3 verdes, 6 azules y 4 amarillas.\nSacas una al azar y anotas su color.\n¿Qué conjunto es el espacio muestral?',
      '{amarillo}', '{rojo, verde, azul}', '{rojo, verde, azul, amarillo}', '{rojo, verde, amarillo}'],
  },
  'D5-11': {
    en: ['A spinner has four equal sections, one red, one green, one yellow and one blue.\nSpin it once and record the color. Which set is the sample space?',
      '{yellow}', '{red, green, blue}', '{red, green, yellow}', '{red, green, blue, yellow}'],
    es: ['Una ruleta tiene cuatro sectores iguales, uno rojo, uno verde, uno amarillo y uno azul.\nGiras la ruleta una vez y anotas el color. ¿Qué conjunto es el espacio muestral?',
      '{amarillo}', '{rojo, verde, azul}', '{rojo, verde, amarillo}', '{rojo, verde, azul, amarillo}'],
  },
  'D5-12': {
    en: ['Alfredo draws one card from a standard deck of 52 cards.\nHe records the rank and suit. Which set is the sample space?',
      'The four suits', 'The thirteen ranks', 'All 52 distinct cards', 'The four kings'],
    es: ['Alfredo saca una carta de una baraja estándar de 52 cartas.\nAnota el valor y el palo. ¿Qué conjunto es el espacio muestral?',
      'Los cuatro palos', 'Los trece valores', 'Las 52 cartas distintas', 'Los cuatro reyes'],
  },
  'D6-1': {
    en: ['From 2003 to 2005, the average fell to about 30. Which statement\nbest describes a prediction of 40 for 2006?',
      'The graph rules it out.', 'It would reverse the decline.', 'The graph proves it.', 'It would continue the decline.'],
    es: ['De 2003 a 2005 la media bajó a unas 30 manchas. ¿Qué afirmación\ndescribe mejor una predicción de 40 para 2006?',
      'La gráfica lo descarta.', 'Revertiría la tendencia a la baja.', 'La gráfica lo demuestra.', 'Continuaría el descenso.'],
  },
  'D6-2': {
    en: ['If the recent decline continues for one more year, which value\nbest fits that prediction for 2006?', '120', '80', '40', '20'],
    es: ['Si continúa el descenso reciente durante un año más, ¿qué valor\nconcuerda mejor con esa predicción para 2006?', '120', '80', '40', '20'],
  },
  'D6-3': {
    en: ['Which statement about predicting 120 sunspots per month for 2006\nis supported by the graph?', 'It would require a sharp rise.', 'It must happen.', 'It would be a decrease.', 'It is impossible.'],
    es: ['¿Qué afirmación sobre una predicción de 120 manchas solares al mes\npara 2006 está respaldada por la gráfica?', 'Requeriría un aumento brusco.', 'Tiene que ocurrir.', 'Sería un descenso.', 'Es imposible.'],
  },
  'D6-7': chance('0.250'),
  'D6-8': chance('0.480'),
  'D6-9': chance('0.800'),
  'D6-13': rides(6, '5,000', '0.0002', '0.0012', '0.012', '0.12'),
  'D6-14': rides(5, '1,000', '0.0001', '0.0005', '0.005', '0.05'),
  'D6-15': rides(5, '500', '0.0002', '0.001', '0.005', '0.01'),
  'D7-16': {
    en: ['Roll a fair six-sided die. Set A contains the even numbers.\nSet B contains the prime numbers. What is the probability\nthat the result belongs to both sets?', '1/6', '1/5', '1/4', '1/3'],
    es: ['Lanza un dado equilibrado de seis caras. A contiene los números pares\ny B contiene los números primos. ¿Cuál es la probabilidad de que\nel resultado pertenezca a ambos conjuntos?', '1/6', '1/5', '1/4', '1/3'],
  },
  'D7-17': {
    en: ['Roll a fair six-sided die. Set A contains the odd numbers.\nSet B contains the prime numbers. What is the probability\nthat the result belongs to both sets?', '1/6', '1/3', '1/2', '2/3'],
    es: ['Lanza un dado equilibrado de seis caras. A contiene los números impares\ny B contiene los números primos. ¿Cuál es la probabilidad de que\nel resultado pertenezca a ambos conjuntos?', '1/6', '1/3', '1/2', '2/3'],
  },
  'D7-18': {
    en: ['Roll a fair six-sided die. Set A contains the multiples of 3.\nSet B contains the prime numbers. What is the probability\nthat the result belongs to both sets?', '1/6', '1/3', '1/2', '2/3'],
    es: ['Lanza un dado equilibrado de seis caras. A contiene los múltiplos de 3\ny B contiene los números primos. ¿Cuál es la probabilidad de que\nel resultado pertenezca a ambos conjuntos?', '1/6', '1/3', '1/2', '2/3'],
  },
  'D7-22': {
    en: ['A fair spinner has four equal sectors, one of each color.\nIn 15 spins, red occurred 4 times, green 4, yellow 2 and blue 5.\nWhich statement correctly compares the results with the model?',
      'The relative frequency of yellow was less than 1/4.', 'Each color occurred equally often.', 'The theoretical probability of blue is 5/15.', 'The results prove that yellow cannot occur again.'],
    es: ['Una ruleta justa tiene cuatro sectores iguales, uno de cada color.\nEn 15 giros salió rojo 4 veces, verde 4, amarillo 2 y azul 5.\n¿Qué afirmación compara correctamente los resultados con el modelo?',
      'La frecuencia relativa del amarillo fue menor que 1/4.', 'Todos los colores salieron el mismo número de veces.', 'La probabilidad teórica del azul es 5/15.', 'Los resultados prueban que el amarillo no puede volver a salir.'],
  },
  'D7-23': {
    en: ['A fair coin landed heads 6 times in 10 flips.\nWhich statement correctly compares the experimental probability\nwith the theoretical probability of heads?',
      '6/10 is greater than 1/2.', 'The theoretical probability is now 6/10.', 'The next flip must be tails.', 'Ten flips must always give exactly five heads.'],
    es: ['Al lanzar una moneda equilibrada 10 veces salieron 6 caras.\n¿Qué afirmación compara correctamente la probabilidad experimental\nde obtener cara con la probabilidad teórica?',
      '6/10 es mayor que 1/2.', 'La probabilidad teórica ahora es 6/10.', 'En el siguiente lanzamiento debe salir cruz.', 'En 10 lanzamientos siempre deben salir exactamente 5 caras.'],
  },
  'D7-26': {
    en: ['Which prediction is most consistent with the pattern of sunspots\nshown in the graph?',
      'The number will never change.', 'It will rise every year.', 'It will fall every year.', 'It may continue to rise and fall in cycles.'],
    es: ['¿Qué predicción concuerda mejor con el patrón de manchas solares\nque muestra la gráfica?',
      'La cantidad nunca cambiará.', 'Aumentará todos los años.', 'Bajará todos los años.', 'Podría seguir subiendo y bajando en ciclos.'],
  },
  'D8-19': {
    en: ['A spinner has sectors numbered 1 through 8. The table shows 50 spins.\nWhat is the experimental probability of an even number?', '14/25','1/2','12/25','3/5'],
    es: ['Una ruleta tiene sectores numerados del 1 al 8. La tabla muestra 50 giros.\n¿Cuál es la probabilidad experimental de obtener un número par?', '14/25','1/2','12/25','3/5'],
  },
  'D8-20': {
    en: ['A fair spinner has eight equal sectors numbered 1 through 8.\nThe table shows the results of 50 spins. Which statement is true?',
      'Each number came up equally often.', 'Each number has the same theoretical probability.', 'The theoretical chance of 2 exceeds its observed relative frequency.', 'The observed relative frequency of 7 exceeds its theoretical probability.'],
    es: ['Una ruleta justa tiene ocho sectores iguales numerados del 1 al 8.\nLa tabla muestra los resultados de 50 giros. ¿Qué afirmación es cierta?',
      'Todos los números salieron la misma cantidad de veces.', 'Cada número tiene la misma probabilidad teórica.', 'La probabilidad teórica del 2 supera su frecuencia relativa observada.', 'La frecuencia relativa observada del 7 supera su probabilidad teórica.'],
  },
};

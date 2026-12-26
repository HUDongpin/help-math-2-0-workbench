import type {LessonCaptions} from './instruction-copy';
import type {DisplayObject} from './display';

const sampleSpace = {
  shift: {en: {6: -17, 7: 8}, es: {2: -14, 3: 20, 6: -20, 7: 8}},
  en: ['A sample space', ' is the ', 'set', ' of all possible ', 'outcomes', ' of an ', 'experiment', '.'],
  es: ['Espacio muestral', ' es el ', 'conjunto', ' de posibles ', 'resultados', ' de un ', 'experimento', '.'],
};
const marbleColors = {en: 'S = {red, blue}', es: 'S = {rojo, azul}'};
const card = {en: ['Identify one card', 'from a 52-card deck'], es: ['Identifica una carta', 'de una baraja de 52']};
const independent = {
  en: ['Multiply for ', 'independent events.', ''],
  es: ['Multiplica si son ', 'eventos independientes.', ''],
};

export const probabilityCopy: LessonCaptions = {
  'shared-dat001-l05-p010': {
    6: sampleSpace,
    13: {en: ['When', ' flipping', ' two coins, record them in order.'],
      es: ['Al', ' lanzar', ' dos monedas, anota los resultados en orden.']},
    61: {en: 'Each pair gives one result per coin.', es: 'Cada par da un resultado por moneda.'},
    62: {en: 'S = {HH, HT, TH, TT}', es: 'S = {CC, CX, XC, XX}'},
  },
  'shared-dat001-l05-p011': {
    5: {en: ['What is the ', 'sample space', ' for the color of one marble drawn?'],
      es: ['¿Cuál es el ', 'espacio muestral', ' del color al sacar una canica?']},
    12: {en: '{green}', es: '{verde}'},
    15: {en: '{blue}', es: '{azul}'},
    18: {en: '{red}', es: '{rojo}'},
    21: {en: '{red, blue}', es: '{rojo, azul}'},
  },
  'shared-dat001-l05-p013': {
    10: {en: 'Outfit choices', es: 'Conjuntos de ropa'},
    12: {en: 'Spark has 5 pairs of jeans and 3 pairs of sneakers. How many different',
      es: 'Spark tiene 5 pantalones y 3 pares de zapatillas. ¿Cuántos conjuntos'},
    13: {en: 'outfits can he make with one pair of jeans and one pair of sneakers?',
      es: 'puede formar usando un pantalón y un par de zapatillas?'},
    23: {en: 'Outfits = 5 × 3 = 15', es: 'Conjuntos = 5 × 3 = 15'},
    6: {en: ['A ', 'compound event', ' combines several ', 'events', '. They can occur in sequence.'],
      es: ['Un ', 'evento compuesto', ' combina varios ', 'eventos', '. Pueden ocurrir en secuencia.']},
    15: {en: ['The ', 'fundamental counting principle', ' applies. One ', 'step', ' has ', 'm', ' possible'],
      es: ['El ', 'principio fundamental de conteo', ' se aplica. Un ', 'paso', ' da ', 'm', ' posibles']},
    18: {en: ['outcomes', '. For each, an ', 'independent choice', ' has ', 'n', ' possibilities.'],
      es: ['resultados', '. Para cada uno, otro ', 'paso independiente', ' da ', 'n', ' posibilidades.']},
    22: {en: ['There are ', 'm ', '×', ' ', 'n', ' possible pairs in all.'],
      es: ['En total hay ', 'm ', '×', ' ', 'n', ' pares posibles.']},
  },
  'shared-dat001-l05-p015': {
    21: {
      en: ['Jar 1 has 2 green marbles and 1 red.', 'Jar 2 has 2 red marbles.', 'Choose a jar with equal chances.',
        'Draw one marble from that jar', 'at ', 'random', '.', 'What is the ', 'probability', ' of getting', 'a red marble?'],
      es: ['El frasco 1 tiene 2 canicas verdes y 1 roja.', 'El frasco 2 contiene 2 canicas rojas.',
        'Elige uno de los dos con igual probabilidad.', 'Saca una canica de ese frasco', 'al ', 'azar', '.',
        '¿Cuál es la ', 'probabilidad', ' de sacar', 'una canica roja?'],
    },
    5: {en: ['Tree diagrams', ' are ', 'diagrams', ' with paths showing ', 'outcomes', ' of each ', 'event', '.'],
      es: ['Diagramas de árbol', ' son ', 'diagramas', ' con ramas que muestran ', 'resultados', ' de cada ', 'evento', '.']},
    25: {en: '(red) =', es: '(roja) ='},
  },
  'shared-dat001-l05-p018': {
    5: {
      en: ['A bowl contains 3 red, 2 green, 4 yellow and 5 blue marbles.', 'Draw one marble at random. It is not ', 'replaced',
        '. Draw a second.', 'Does red first change the ', 'probability', ' of green second?', 'Are these',
        'independent events', ' or ', 'dependent events', '? Click your answer.'],
      es: ['Hay 3 canicas rojas, 2 verdes, 4 amarillas y 5 azules.', 'Saca una al azar. La primera no se ', 'devuelve',
        '. Saca otra.', '¿Una roja al inicio cambia la ', 'probabilidad', ' de una verde después?', 'Elige una respuesta. ¿Son',
        'eventos independientes', ' o ', 'eventos dependientes', '?'],
    },
    13: {en: 'Independent', es: 'Independientes'}, 14: {en: 'Dependent', es: 'Dependientes'},
  },
  'shared-dat001-l05-p024': {
    38: {en: ['What is the ', 'probability', ' that if you ', 'flip', ' a fair coin once it lands ', 'heads', '?'],
      es: ['¿Cuál es la ', 'probabilidad', ' de que al ', 'lanzar', ' una moneda equilibrada salga ', 'cara', '?']},
    45: {en: ['For this ', 'event', ', the two possible ', 'outcomes', ' have', ' equal chances', '. Each side'],
      es: ['Para este ', 'evento', ', los dos posibles ', 'resultados', ' son', ' equiprobables', '. Cada lado']},
    190: {en: 'has chance', es: 'tiene prob.'},
  },
  'shared-dat001-l05-p025': {
    7: sampleSpace,
    16: {en: ['When', ' flipping', ' one coin, record heads (H) or tails (T). S = {H, T}.'],
      es: ['Al', ' lanzar', ' una moneda, anota cara (C) o cruz (X). S = {C, X}.']},
  },
  'shared-dat001-l05-p026': {
    5: sampleSpace,
    27: {en: 'The sample space for one spin contains four colors.', es: 'El espacio muestral de un giro contiene cuatro colores.'},
    28: {en: 'Red, green, yellow and blue.', es: 'Rojo, verde, amarillo y azul.'},
    29: {en: 'S = {red, green, yellow, blue}', es: 'S = {rojo, verde, amarillo, azul}'},
  },
  'shared-dat001-l05-p028': {
    8: {en: ['The six ', 'outcomes', ' of a fair six-sided dot ', 'cube', ' are equally likely.'],
      es: ['Los seis ', 'resultados', ' de un dado en forma de ', 'cubo', ' son equiprobables si es equilibrado.']},
    33: {en: 'number of ways to roll a 1', es: 'número de formas de sacar un 1'},
  },
  'shared-dat001-l05-p029': {
    14: {en: 'number of equally likely outcomes', es: 'número de resultados equiprobables'},
    15: {en: 'number of equally likely outcomes', es: 'número de resultados equiprobables'},
    16: {en: 'sides of the fair die', es: 'caras del dado equilibrado'},
  },
  'shared-dat001-l05-p032': {
    8: {en: ['What is the ', 'probability', ' of landing on neither red nor green with one fair spin?'],
      es: ['¿Cuál es la ', 'probabilidad', ' de que la ruleta no caiga ni en rojo ni en verde?']},
    186: {en: 'P(neither color) =', es: 'P(ni rojo ni verde) ='},
  },
  'shared-dat001-l05-p036': {
    14: {en: ['Two independent trials.', ' Find the ', 'sample space', ' for ', 'flipping', ' a fair coin and'],
      es: ['Dos intentos independientes.', ' Halla el ', 'espacio muestral', ' al ', 'lanzar', ' una moneda y']},
    18: {en: ['rolling a fair dot ', 'cube', '.'], es: ['un dado justo en forma de ', 'cubo', '.']},
    114: {en: 'P(T5) =', es: 'P(T5) ='},
  },
  'shared-dat001-l05-p040': {
    67: {shift: {es: {1:-8, 2:24}}, en: ['the ', 'set', ' of possible ', 'outcomes', '', 'each ', 'event', ' draws from'],
      es: ['el ', 'conjunto', ' de todos los ', 'resultados', '', 'de cada ', 'evento', ' posible']},
  },
  'shared-dat001-l05-p044': {
    24: {en: '{1, 5}', es: '{1, 5}'},
    29: {en: '{1,2,3,4,5,6,7}', es: '{1,2,3,4,5,6,7}'},
    49: {shift: {en: {6: -13}, es: {2: -14, 3: 18, 6: -13}},
      en: ['Sample space', ' is the ', 'set', ' of all possible ', 'outcomes', ' of an ', 'experiment.'],
      es: ['Espacio muestral', ' es el ', 'conjunto', ' de posibles ', 'resultados', ' de un ', 'experimento.']},
    51: {en: 'One flip can give heads (H) or tails (T).', es: 'Un lanzamiento puede dar cara (C) o cruz (X).'},
    52: {en: 'S = {H, T}', es: 'S = {C, X}'},
    54: {en: ['With two coins, write the quarter first and the nickel second.',
        'Each pair of letters is one outcome. HT and TH are different.'],
      es: ['Con dos monedas, escribe primero la de 25 y luego la de 5 centavos.',
        'Cada par de letras es un resultado. CX y XC son distintos.']},
    55: {en: 'S = {HH, HT, TH, TT}', es: 'S = {CC, CX, XC, XX}'},
  },
  'shared-dat001-l05-p045': {
    68: card, 150: card,
    70: {en: ['Record the color of', 'one marble drawn from', '3 red and 5 blue.'],
      es: ['Anota el color de una', 'canica elegida entre', '3 rojas y 5 azules.']},
    73: {en: 'S = all 52 cards', es: 'S = las 52 cartas'},
    75: marbleColors, 149: marbleColors, 151: marbleColors, 153: marbleColors,
  },
  'shared-dat001-l05-p049': {
    12: {en: ['Arthur draws a card at random from the 4 shown. He does not ', 'replace ', 'it.',
        'He draws another at random. What is the ', 'probability ', 'of drawing the joker and the',
        'ace, in either order?'],
      es: ['Arturo saca una de las 4 cartas al azar. No la va a ', 'devolver', '.',
        'Saca otra al azar. ¿Cuál es la ', 'probabilidad ', 'de sacar el comodín y el as',
        'en cualquier orden?']},
    210: {en: 'P(both) = P(one target first) × P(other next | first target)',
      es: 'P(ambas) = P(una de las dos) × P(la otra después | la primera)'},
    212: {en: '', es: ''}, 214: {en: '', es: ''},
    216: {en: 'P(either order) =', es: 'P(ambos) ='},
  },
  'shared-dat001-l05-p050': {
    10: {en: ['A ', 'survey', ' showed that 75% of the students in Maria’s class dislike vegetables.',
        'Three students are chosen with replacement. Each choice is at ', 'random',
        '. A student can be picked more than once. Find the ', 'probability', '',
        'that all three dislike vegetables. Round to the nearest whole percent.', 'You may use your calculator.'],
      es: ['Una ', 'encuesta', ' mostró que al 75% de la clase de María no le gustan las verduras.',
        'Elige a tres estudiantes con reemplazo. Cada elección es al ', 'azar',
        '. Una persona puede salir varias veces. Halla la ', 'probabilidad', '',
        'de que a los tres no les gusten las verduras. Redondea al porcentaje entero', 'más cercano. Puedes usar la calculadora.']},
    54: {en: 'Multiply the independent probabilities.', es: 'Multiplica las probabilidades de los eventos independientes.'},
    206: independent,
    208: {en: '', es: ''}, 210: {en: '', es: ''},
    209: {en: 'P(all 3) = 0.75 × 0.75 × 0.75 = 0.421875 ≈ 0.42', es: 'P(los 3) = 0.75 × 0.75 × 0.75 = 0.421875 ≈ 0.42'},
    212: {en: 'The probability that all three dislike vegetables is about 42%.',
      es: 'La probabilidad de que a los tres no les gusten las verduras es de un 42% aproximadamente.'},
  },
  'shared-dat001-l05-p059': {
    17: {
      en: ['Ms. Sylvia chooses two students to help with a ', 'probability experiment', '. In her class,',
        '8 students are girls and 4 are boys. She ', 'randomly', ' picks one student and then another',
        'without replacement. Find the ', 'probability', ' that both are girls. You may use a calculator.'],
      es: ['La profesora elige a dos estudiantes para ayudar con un ', 'experimento de probabilidad', '. Hay',
        '8 chicas y 4 chicos. Primero elige al ', 'azar', ' a un estudiante y luego elige a otro',
        'sin reemplazo. Halla la ', 'probabilidad', ' de que ambas sean chicas. Puedes usar la calculadora.'],
    },
    109: {en: 'P(two girls) = P(first girl) × P(second girl given first girl)', es: 'P(dos chicas) = P(primera chica) × P(segunda chica si la primera lo fue)'},
    144: {en: 'P(G₂ | G₁) =', es: 'P(G₂ | G₁) ='},
    146: {en: 'Multiply using the remaining students.', es: 'Multiplica según los estudiantes que quedan.'},
    148: {en: 'P(G₁,G₂) = P(G₁) × P(G₂ | G₁) =', es: 'P(G₁,G₂) = P(G₁) × P(G₂ | G₁) ='},
  },
};

// The two red paths are not equiprobable. Keep the final fraction and the
// source reveal of each term, replacing only the unsound counting fraction.
export function drawJarPaths(c: CanvasRenderingContext2D, o: DisplayObject) {
  if (o.rtx.page.placement.animationId !== 'shared-dat001-l05-p015' ||
      o.parentClip?.charId !== 35 || o.depth < 40 || o.depth > 42) return false;
  if (o.depth === 41) return true;
  c.fillStyle = '#141d25';
  c.font = '17px Arial, sans-serif';
  c.textAlign = 'left';
  if (o.depth === 40) c.fillText('(1/2 × 1/3) + (1/2 × 1)', 161, 464, 188);
  else c.fillText('= 1/6 + 3/6', 358, 464, 110);
  return true;
}

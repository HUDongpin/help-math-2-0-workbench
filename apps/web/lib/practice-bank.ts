import {PRACTICE_SCENES, STORY_PROBLEMS, type StoryProblem} from './student-practice';

/** Independent practice by grade. Like the picture stories, it never changes lesson records. */
export type PracticeGrade = 3 | 4 | 5 | 6;
export const PRACTICE_GRADES: readonly PracticeGrade[] = [3, 4, 5, 6];
type Pair = readonly [english: string, spanish: string];

export type PracticePicture =
  | Readonly<{kind: 'array'; rows: number; columns: number; alt: Pair}>
  | Readonly<{kind: 'rectangle'; width: number; height: number; unit: string; alt: Pair}>
  | Readonly<{kind: 'angle'; whole: number; part: number; alt: Pair}>
  | Readonly<{kind: 'point'; x: number; y: number; alt: Pair}>;

export type BankProblem = Readonly<{
  id: string;
  skill: string;
  title: Pair;
  prompt: Pair;
  choices: readonly [number, number, number];
  answer: number;
  unit: string;
  hint: Pair;
  explanation: Pair;
  picture?: PracticePicture;
}>;
export type PracticeProblem = StoryProblem | BankProblem;

/** 48352 → 48,352, and a real minus sign. */
const show = (value: number) => value.toLocaleString('en-US').replace('-', '−');
const superscript: Readonly<Record<number, string>> = {2: '²', 3: '³', 4: '⁴', 5: '⁵'};

type Draft = Omit<BankProblem, 'id' | 'skill' | 'title' | 'choices' | 'unit'> &
  Readonly<{wrong: readonly [number, number]; unit?: string}>;

/** One template. Each row of numbers makes one problem, so the computer works out every answer. */
function template<Row extends readonly number[]>(
  skill: string, title: Pair, rows: readonly Row[], make: (...row: Row) => Draft,
): readonly BankProblem[] {
  return rows.map((row, index) => {
    const {wrong, unit = '', ...draft} = make(...row);
    const all = [draft.answer, ...wrong];
    // The right answer moves between the three places.
    const choices = [0, 1, 2].map(place => all[(place + index) % 3]!) as [number, number, number];
    return {...draft, id: `${skill}-${row.join('-')}`, skill, title, unit, choices};
  });
}
type Two = readonly [number, number];
type Three = readonly [number, number, number];
type Four = readonly [number, number, number, number];
const PLACES: Readonly<Record<number, Pair>> = {
  1: ['tens', 'decenas'], 2: ['hundreds', 'centenas'],
  3: ['thousands', 'unidades de millar'], 4: ['ten thousands', 'decenas de millar'],
};

const grade3 = [
  template<Two>('equal-groups', ['Equal groups', 'Grupos iguales'],
    [[3, 4], [4, 6], [5, 3], [2, 7], [6, 4], [3, 8], [5, 6], [4, 9], [6, 7], [3, 5], [7, 4], [2, 9]],
    (rows, columns) => ({
      prompt: [`There are ${rows} rows of chairs. Each row has ${columns} chairs. How many chairs are there?`,
        `Hay ${rows} filas de sillas. Cada fila tiene ${columns} sillas. ¿Cuántas sillas hay en total?`],
      answer: rows * columns, wrong: [rows + columns, rows * columns + columns],
      hint: [`Count by ${columns}s. Do it ${rows} times.`, `Cuenta de ${columns} en ${columns}. Hazlo ${rows} veces.`],
      explanation: [`${rows} rows of ${columns} make ${rows} × ${columns} = ${rows * columns}.`,
        `${rows} filas de ${columns} son ${rows} × ${columns} = ${rows * columns}.`],
      picture: {kind: 'array', rows, columns,
        alt: [`${rows} rows with ${columns} chairs in each row.`, `${rows} filas con ${columns} sillas en cada una.`]},
    })),
  template<Two>('add-regroup', ['At the library', 'En la biblioteca'],
    [[148, 36], [257, 28], [366, 125], [419, 63], [238, 147], [529, 54], [175, 118], [347, 235], [608, 79], [456, 237], [184, 109], [267, 116]],
    (x, y) => ({
      prompt: [`The library has ${x} storybooks and ${y} science books. How many books is that?`,
        `La biblioteca tiene ${x} libros de cuentos y ${y} libros de ciencias. ¿Cuántos libros son en total?`],
      answer: x + y, wrong: [x + y - 10, x + y + 10],
      hint: ['Add the ones first. Do they make a new ten?', 'Suma primero las unidades. ¿Forman una decena más?'],
      explanation: [`Put both groups together: ${x} + ${y} = ${x + y}.`, `Junta los dos grupos: ${x} + ${y} = ${x + y}.`],
    })),
  template<Two>('subtract-regroup', ['The sticker shop', 'La tienda de estampas'],
    [[152, 37], [264, 48], [371, 126], [483, 65], [245, 118], [560, 34], [392, 157], [431, 216], [673, 49], [784, 258], [350, 127], [296, 88]],
    (x, y) => ({
      prompt: [`A shop had ${x} stickers. It sold ${y}. How many are left?`,
        `Una tienda tenía ${x} estampas. Vendió ${y}. ¿Cuántas quedan?`],
      answer: x - y, wrong: [x - y + 10, x - y - 10],
      hint: ['Look at the ones. Do you need to open a ten?', 'Mira las unidades. ¿Necesitas descomponer una decena?'],
      explanation: [`Take away the stickers it sold: ${x} − ${y} = ${x - y}.`, `Quita las estampas vendidas: ${x} − ${y} = ${x - y}.`],
    })),
  template<Two>('place-value', ['What is it worth?', '¿Cuánto vale?'],
    [[48352, 3], [27641, 2], [63915, 4], [91734, 3], [38206, 4], [74589, 2], [60847, 1], [52963, 4], [19478, 3], [86325, 2], [40716, 2], [97153, 4]],
    (number, zeros) => {
      const worth = 10 ** zeros;
      const digit = Math.floor(number / worth) % 10;
      const [place, lugar] = PLACES[zeros]!;
      return {
        prompt: [`Look at the number ${show(number)}. How much is the digit ${digit} worth?`,
          `Mira el número ${show(number)}. ¿Cuánto vale el dígito ${digit}?`],
        answer: digit * worth, wrong: [digit * worth / 10, digit * worth * 10],
        hint: [`Start at the right: ones, tens, hundreds, and so on. Which place has the ${digit}?`,
          `Empieza por la derecha: unidades, decenas, centenas y así sucesivamente. ¿En qué lugar está el ${digit}?`],
        explanation: [`The ${digit} is in the ${place} place: ${digit} × ${show(worth)} = ${show(digit * worth)}.`,
          `El ${digit} está en las ${lugar}: ${digit} × ${show(worth)} = ${show(digit * worth)}.`],
      };
    }),
];

const grade4 = [
  template<Two>('perimeter', ['Around the frame', 'Alrededor del marco'],
    [[6, 4], [8, 3], [7, 5], [9, 2], [10, 4], [12, 5], [5, 3], [11, 6], [8, 6], [9, 7], [13, 4], [10, 7]],
    (width, height) => ({
      prompt: [`A picture frame is ${width} cm long and ${height} cm wide. How far is it all the way around?`,
        `Un marco mide ${width} cm de largo y ${height} cm de ancho. ¿Cuánto mide todo el contorno?`],
      answer: 2 * (width + height), wrong: [width * height, width + height], unit: ' cm',
      hint: ['Add all four sides.', 'Suma los cuatro lados.'],
      explanation: [`Add the four sides: ${width} + ${height} + ${width} + ${height} = ${2 * (width + height)}.`,
        `Suma los cuatro lados: ${width} + ${height} + ${width} + ${height} = ${2 * (width + height)}.`],
      picture: {kind: 'rectangle', width, height, unit: 'cm',
        alt: [`A rectangle. One side is ${width} cm and the other is ${height} cm.`, `Un rectángulo. Un lado mide ${width} cm y el otro ${height} cm.`]},
    })),
  template<Two>('area', ['The garden', 'El jardín'],
    [[5, 4], [7, 3], [8, 5], [9, 4], [6, 5], [10, 3], [12, 4], [7, 6], [9, 5], [11, 3], [8, 7], [12, 6]],
    (width, height) => ({
      prompt: [`A garden is ${width} m long and ${height} m wide. What is its area?`,
        `Un jardín mide ${width} m de largo y ${height} m de ancho. ¿Cuál es su área?`],
      answer: width * height, wrong: [2 * (width + height), width + height], unit: ' m²',
      hint: ['Area is how many squares cover the garden.', 'El área es la cantidad de cuadrados que cubren el jardín.'],
      explanation: [`Multiply length by width: ${width} × ${height} = ${width * height}.`,
        `Multiplica el largo por el ancho: ${width} × ${height} = ${width * height}.`],
      picture: {kind: 'rectangle', width, height, unit: 'm',
        alt: [`A rectangle. One side is ${width} m and the other is ${height} m.`, `Un rectángulo. Un lado mide ${width} m y el otro ${height} m.`]},
    })),
  template<Two>('multiply-two-digits', ['Boxes of pencils', 'Cajas de lápices'],
    [[6, 24], [4, 36], [7, 18], [3, 47], [5, 26], [8, 15], [6, 32], [4, 28], [9, 14], [7, 25], [3, 64], [8, 23]],
    (boxes, pencils) => {
      const ones = pencils % 10;
      const tens = pencils - ones;
      return {
        prompt: [`A school buys ${boxes} boxes. Each box has ${pencils} pencils. How many pencils is that?`,
          `Una escuela compra ${boxes} cajas. Cada caja tiene ${pencils} lápices. ¿Cuántos lápices son en total?`],
        answer: boxes * pencils, wrong: [boxes * tens + ones, boxes * pencils + 10],
        hint: [`Split ${pencils} into ${tens} and ${ones}. Multiply both parts.`, `Separa ${pencils} en ${tens} y ${ones}. Multiplica las dos partes.`],
        explanation: [`Multiply each part, then add: ${boxes} × ${tens} = ${boxes * tens}, ${boxes} × ${ones} = ${boxes * ones}, ${boxes * tens} + ${boxes * ones} = ${boxes * pencils}.`,
          `Multiplica cada parte y suma: ${boxes} × ${tens} = ${boxes * tens}, ${boxes} × ${ones} = ${boxes * ones}, ${boxes * tens} + ${boxes * ones} = ${boxes * pencils}.`],
      };
    }),
  template<Two>('angle-parts', ['Two angles in one', 'Dos ángulos en uno'],
    [[90, 35], [120, 45], [75, 30], [90, 62], [140, 85], [110, 70], [65, 25], [150, 90], [90, 18], [130, 55], [85, 40], [160, 75]],
    (whole, part) => ({
      prompt: [`A line splits an angle of ${whole}° into two smaller angles. One is ${part}°. How big is the other?`,
        `Una línea divide un ángulo de ${whole}° en dos ángulos más pequeños. Uno mide ${part}°. ¿Cuánto mide el otro?`],
      answer: whole - part, wrong: [whole + part, 180 - part], unit: '°',
      hint: ['The two small angles together make the big angle.', 'Los dos ángulos pequeños juntos forman el ángulo grande.'],
      explanation: [`Take the part you know away from the whole: ${whole} − ${part} = ${whole - part}.`,
        `Resta del total la parte que conoces: ${whole} − ${part} = ${whole - part}.`],
      picture: {kind: 'angle', whole, part,
        alt: [`An angle of ${whole}° split into two parts. One part is ${part}°.`, `Un ángulo de ${whole}° dividido en dos partes. Una parte mide ${part}°.`]},
    })),
];

const grade5 = [
  template<Two>('coordinate-point', ['Find the point', 'Busca el punto'],
    [[3, 5], [6, 2], [4, 7], [2, 6], [7, 3], [5, 1], [1, 4], [8, 5], [3, 8], [6, 4], [2, 7], [5, 3]],
    (x, y) => ({
      prompt: [`The point is at (?, ${y}). Which number is missing?`, `El punto está en (?, ${y}). ¿Qué número falta?`],
      answer: x, wrong: [y, x + 1],
      hint: ['Start at 0. The first number tells how far to go right.', 'Empieza en 0. El primer número indica cuánto avanzar a la derecha.'],
      explanation: [`Go ${x} right and ${y} up. The point is at (${x}, ${y}).`, `Avanza ${x} a la derecha y ${y} hacia arriba. El punto está en (${x}, ${y}).`],
      picture: {kind: 'point', x, y,
        alt: [`A point on a grid, ${x} steps right and ${y} steps up from zero.`, `Un punto en una cuadrícula, ${x} pasos a la derecha y ${y} hacia arriba desde cero.`]},
    })),
  template<Four>('add-fractions', ['Adding fractions', 'Suma de fracciones'],
    [[1, 2, 1, 4], [1, 3, 1, 6], [1, 2, 3, 8], [2, 3, 1, 6], [1, 4, 3, 8], [1, 2, 2, 5], [2, 3, 1, 4], [1, 2, 3, 10], [1, 5, 3, 10], [3, 5, 1, 4], [1, 6, 3, 4], [2, 5, 1, 3]],
    (a, b, c, d) => {
      let same = Math.max(b, d);
      while (same % b || same % d) same += Math.max(b, d);
      const first = a * same / b;
      const second = c * same / d;
      const changed = [[a, b, first], [c, d, second]].filter(([, bottom]) => bottom !== same)
        .map(([top, bottom, next]) => `${top}/${bottom} = ${next}/${same}`);
      return {
        prompt: [`${a}/${b} + ${c}/${d} = ?/${same}. Which number is missing?`, `${a}/${b} + ${c}/${d} = ?/${same}. ¿Qué número falta?`],
        answer: first + second, wrong: [a + c, b + d],
        hint: [`First write both fractions with the denominator ${same}.`, `Primero escribe las dos fracciones con el denominador ${same}.`],
        explanation: [`Use the same denominator: ${changed.join(' and ')}. Then add the numerators: ${first} + ${second} = ${first + second}.`,
          `Usa el mismo denominador: ${changed.join(' y ')}. Luego suma los numeradores: ${first} + ${second} = ${first + second}.`],
      };
    }),
  // Lengths are in hundredths of a meter, so the sums stay exact.
  template<Two>('add-decimals', ['Two ribbons', 'Dos cintas'],
    [[240, 135], [350, 128], [460, 275], [520, 314], [180, 145], [630, 252], [710, 165], [390, 226], [850, 142], [270, 153], [940, 381], [560, 217]],
    (x, y) => ({
      prompt: [`One ribbon is ${x / 100} m long. Another is ${y / 100} m long. How long are they together?`,
        `Una cinta mide ${x / 100} m de largo. Otra mide ${y / 100} m. ¿Cuánto miden juntas?`],
      answer: (x + y) / 100, wrong: [(x / 10 + y) / 100, (x - y) / 100], unit: ' m',
      hint: [`Line up the decimal points. You can write ${x / 100} as ${(x / 100).toFixed(2)}.`,
        `Alinea los puntos decimales. Puedes escribir ${x / 100} como ${(x / 100).toFixed(2)}.`],
      explanation: [`Add tenths to tenths and hundredths to hundredths: ${(x / 100).toFixed(2)} + ${y / 100} = ${(x + y) / 100}.`,
        `Suma décimas con décimas y centésimas con centésimas: ${(x / 100).toFixed(2)} + ${y / 100} = ${(x + y) / 100}.`],
    })),
  template<Three>('volume', ['Fill the box', 'Llena la caja'],
    [[4, 3, 2], [5, 3, 3], [6, 4, 2], [3, 3, 4], [5, 4, 3], [7, 3, 5], [8, 3, 2], [6, 5, 3], [10, 2, 4], [4, 4, 5], [9, 3, 2], [7, 4, 3]],
    (length, width, height) => {
      const layer = length * width;
      return {
        prompt: [`A box is ${length} cm long, ${width} cm wide and ${height} cm high. What is its volume?`,
          `Una caja mide ${length} cm de largo, ${width} cm de ancho y ${height} cm de alto. ¿Cuál es su volumen?`],
        answer: layer * height, wrong: [layer, length + width + height], unit: ' cm³',
        hint: ['Find how many cubes cover the bottom. Then count the layers.', 'Busca cuántos cubos cubren el fondo. Luego cuenta las capas.'],
        explanation: [`One layer has ${length} × ${width} = ${layer} cubes. With ${height} layers: ${layer} × ${height} = ${layer * height}.`,
          `Una capa tiene ${length} × ${width} = ${layer} cubos. Con ${height} capas: ${layer} × ${height} = ${layer * height}.`],
      };
    }),
];

const grades6to8 = [
  template<Two>('powers', ['Powers', 'Potencias'],
    [[5, 2], [3, 3], [4, 2], [2, 4], [6, 2], [10, 3], [7, 2], [2, 5], [8, 2], [5, 3], [9, 2], [10, 2]],
    (base, exponent) => ({
      prompt: [`What is the value of ${base}${superscript[exponent]}?`, `¿Cuál es el valor de ${base}${superscript[exponent]}?`],
      answer: base ** exponent, wrong: [base * exponent, base + exponent],
      hint: [`The small ${exponent} tells how many times ${base} is a factor.`, `El ${exponent} pequeño indica cuántas veces ${base} es factor.`],
      explanation: [`Multiply: ${Array(exponent).fill(base).join(' × ')} = ${show(base ** exponent)}.`, `Multiplica: ${Array(exponent).fill(base).join(' × ')} = ${show(base ** exponent)}.`],
    })),
  template<Three>('prime-factors', ['The missing prime', 'El primo que falta'],
    [[2, 2, 3], [2, 3, 5], [2, 2, 5], [3, 3, 2], [2, 5, 7], [2, 2, 7], [3, 5, 2], [2, 3, 7], [3, 3, 5], [2, 5, 5], [2, 2, 11], [3, 2, 13]],
    (p, q, r) => ({
      prompt: [`${p * q * r} = ${p} × ${q} × ? Which prime number is missing?`, `${p * q * r} = ${p} × ${q} × ? ¿Qué número primo falta?`],
      answer: r, wrong: [q * r, r + 2],
      hint: [`Multiply ${p} and ${q} first. What times that number makes ${p * q * r}?`, `Multiplica primero ${p} y ${q}. ¿Qué número por ese resultado da ${p * q * r}?`],
      explanation: [`First ${p} × ${q} = ${p * q}. Then ${p * q} × ${r} = ${p * q * r}. The missing prime is ${r}.`, `Primero ${p} × ${q} = ${p * q}. Luego ${p * q} × ${r} = ${p * q * r}. El primo que falta es ${r}.`],
    })),
  template<Two>('colder', ['Getting colder', 'Hace más frío'],
    [[2, 3], [4, 5], [1, 6], [3, 4], [5, 2], [6, 3], [2, 7], [4, 1], [7, 2], [3, 6], [1, 8], [5, 4]],
    (start, fall) => ({
      prompt: [`It is −${start} °C. The temperature falls ${fall} °C. What is the new temperature?`,
        `Hay −${start} °C. La temperatura baja ${fall} °C. ¿Cuál es la nueva temperatura?`],
      answer: -(start + fall), wrong: [start + fall, fall - start], unit: ' °C',
      hint: ['Falling means moving farther below zero.', 'Bajar significa alejarse más por debajo de cero.'],
      explanation: [`Move down from −${start}: −${start} − ${fall} = ${show(-(start + fall))}.`, `Baja desde −${start}: −${start} − ${fall} = ${show(-(start + fall))}.`],
    })),
  template<Two>('distance-across-zero', ['The fish and the bird', 'El pez y el ave'],
    [[3, 5], [4, 6], [2, 7], [5, 8], [6, 4], [3, 9], [7, 5], [2, 5], [4, 9], [8, 3], [5, 6], [6, 9]],
    (down, up) => ({
      prompt: [`A fish is at −${down} m. A bird is at ${up} m. How far apart are they?`,
        `Un pez está a −${down} m. Un ave está a ${up} m. ¿Qué distancia hay entre ellos?`],
      answer: down + up, wrong: [Math.abs(up - down), up], unit: ' m',
      hint: ['Find the distance to 0 m, then keep going up.', 'Busca la distancia hasta 0 m y luego sigue subiendo.'],
      explanation: [`It is ${down} m to the surface and ${up} m more: ${down} + ${up} = ${down + up}.`,
        `Hay ${down} m hasta la superficie y ${up} m más: ${down} + ${up} = ${down + up}.`],
    })),
  template<Two>('percent-of', ['The sports club', 'El club deportivo'],
    [[25, 40], [10, 60], [80, 30], [20, 45], [75, 20], [5, 80], [30, 50], [25, 60], [40, 35], [15, 60], [60, 25], [10, 90]],
    (percent, total) => {
      const part = percent * total / 100;
      return {
        prompt: [`A club has ${total} students. ${percent}% of them play soccer. How many students is that?`,
          `Un club tiene ${total} estudiantes. El ${percent}% juega al fútbol. ¿Cuántos estudiantes son?`],
        answer: part, wrong: [total - part, percent],
        hint: [`${percent}% means ${percent} out of every 100.`, `El ${percent}% significa ${percent} de cada 100.`],
        explanation: [`Multiply, then divide by 100: ${percent} × ${total} = ${show(percent * total)}, ${show(percent * total)} ÷ 100 = ${part}.`,
          `Multiplica y luego divide entre 100: ${percent} × ${total} = ${show(percent * total)}, ${show(percent * total)} ÷ 100 = ${part}.`],
      };
    }),
  template<Three>('two-step-equation', ['Find x', 'Busca x'],
    [[3, 4, 5], [2, 7, 3], [5, 3, 4], [4, 6, 1], [6, 2, 7], [3, 8, 2], [7, 3, 6], [2, 9, 8], [5, 6, 9], [4, 5, 3], [8, 2, 5], [3, 7, 10]],
    (a, x, b) => {
      const total = a * x + b;
      return {
        prompt: [`${a}x + ${b} = ${total}. What is x?`, `${a}x + ${b} = ${total}. ¿Cuánto vale x?`],
        answer: x, wrong: [total - b, x + b],
        hint: [`Undo the + ${b} first. Then undo the multiplication.`, `Primero deshaz el + ${b}. Luego deshaz la multiplicación.`],
        explanation: [`Work backward: ${total} − ${b} = ${a * x}, ${a * x} ÷ ${a} = ${x}.`, `Trabaja hacia atrás: ${total} − ${b} = ${a * x}, ${a * x} ÷ ${a} = ${x}.`],
      };
    }),
  template<Three>('mean', ['Three games', 'Tres partidos'],
    [[4, 5, 9], [2, 7, 9], [3, 8, 10], [6, 7, 11], [1, 5, 12], [8, 9, 13], [2, 3, 10], [7, 10, 16], [5, 6, 13], [4, 11, 12], [3, 4, 11], [9, 10, 17]],
    (a, b, c) => {
      const sum = a + b + c;
      return {
        prompt: [`A team scored ${a}, ${b} and ${c} points. What is the mean (average)?`, `Un equipo anotó ${a}, ${b} y ${c} puntos. ¿Cuál es la media (promedio)?`],
        answer: sum / 3, wrong: [sum, b],
        hint: ['Add the points. Then share them equally among 3 games.', 'Suma los puntos. Luego repártelos por igual entre 3 partidos.'],
        explanation: [`Add, then divide: ${a} + ${b} + ${c} = ${sum}, ${sum} ÷ 3 = ${sum / 3}.`, `Suma y luego divide: ${a} + ${b} + ${c} = ${sum}, ${sum} ÷ 3 = ${sum / 3}.`],
      };
    }),
  template<Two>('triangle-angle', ['The third angle', 'El tercer ángulo'],
    [[50, 60], [40, 75], [90, 35], [80, 45], [30, 110], [65, 70], [55, 85], [90, 25], [100, 35], [62, 48], [75, 75], [120, 20]],
    (a, b) => ({
      prompt: [`Two angles of a triangle are ${a}° and ${b}°. How big is the third angle?`, `Dos ángulos de un triángulo miden ${a}° y ${b}°. ¿Cuánto mide el tercero?`],
      answer: 180 - a - b, wrong: [a + b, 180 - a], unit: '°',
      hint: ['The three angles of a triangle add up to 180°.', 'Los tres ángulos de un triángulo suman 180°.'],
      explanation: [`Add the two angles, then subtract: ${a} + ${b} = ${a + b}, 180 − ${a + b} = ${180 - a - b}.`,
        `Suma los dos ángulos y luego resta: ${a} + ${b} = ${a + b}, 180 − ${a + b} = ${180 - a - b}.`],
    })),
];

/** Skills take turns, so the next problem and the next day bring a different skill. */
function takeTurns(templates: readonly (readonly BankProblem[])[]): readonly BankProblem[] {
  return templates[0]!.flatMap((_, row) => templates.map(problems => problems[row]!));
}
const SETS: Readonly<Record<PracticeGrade, readonly PracticeProblem[]>> = {
  3: takeTurns(grade3),
  4: [...STORY_PROBLEMS, ...takeTurns(grade4)],
  5: takeTurns(grade5),
  6: takeTurns(grades6to8),
};
export const practiceSet = (grade: PracticeGrade) => SETS[grade];

/** The grade of the open lesson: `3-2` is Grade 3, `alg001-4` is shared by Grades 6–8. */
export function practiceGradeFor(lessonKey: string | undefined): PracticeGrade {
  const grade = lessonKey?.match(/^([345])-/)?.[1];
  return grade ? Number(grade) as PracticeGrade : lessonKey && /^[a-z]/.test(lessonKey) ? 6 : 4;
}

/** After help, the same skill again. After success, a different skill. */
export function nextProblem(
  set: readonly PracticeProblem[], problem: PracticeProblem, neededHelp: boolean,
): PracticeProblem {
  const start = set.indexOf(problem) + 1;
  const order = [...set.slice(start), ...set.slice(0, start)];
  return order.find(next => next !== problem && (next.skill === problem.skill) === neededHelp) ?? order[0]!;
}

export const isStory = (problem: PracticeProblem): problem is StoryProblem => 'scene' in problem;
export const problemTitle = (problem: PracticeProblem): Pair =>
  isStory(problem) ? PRACTICE_SCENES[problem.scene].title : problem.title;

export function answerText(problem: PracticeProblem, value: number) {
  const sign = isStory(problem) && problem.skill !== 'distance-to-zero' && value > 0 ? '+' : '';
  return sign + show(value) + (isStory(problem) ? PRACTICE_SCENES[problem.scene].unit : problem.unit);
}

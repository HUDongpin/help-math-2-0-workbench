import type {Bilingual, SupplementLesson} from './types';

const numberLessons = {
  'shared-nms002-l03': {
    title: ['Find a common denominator', 'Encuentra un denominador común'],
    objective: [
      'Use the least common multiple of 8 and 12 to express eighths and twelfths in equal-sized parts.',
      'Usa el mínimo común múltiplo de 8 y 12 para expresar octavos y doceavos en partes del mismo tamaño.',
    ],
    explanation: [
      'Start at zero. Count by 8s on one line and by 12s on the other. Find the first number greater than zero where both lines have a landing point.',
      'Empieza en cero. Cuenta de 8 en 8 en una recta y de 12 en 12 en la otra. Busca el primer número mayor que cero al que llegues en ambas rectas.',
    ],
    steps: [
      {
        prompt: [
          'Which is the least common multiple of 8 and 12?',
          '¿Cuál es el mínimo común múltiplo de 8 y 12?',
        ],
        choices: [['16', '16'], ['24', '24'], ['48', '48']],
        answer: 1,
        hint: [
          'Count by 8s. Which number on that list is the first one you also reach by counting by 12s?',
          'Cuenta de 8 en 8. ¿Cuál es el primer número de esa lista al que también llegas al contar de 12 en 12?',
        ],
        reason: [
          'Counting by 8s gives 8, 16, 24. Counting by 12s gives 12, 24. The first match is 24.',
          'Al contar de 8 en 8 llegas a 8, 16 y 24. Al contar de 12 en 12 llegas a 12 y 24. La primera coincidencia es 24.',
        ],
      },
      {
        prompt: [
          'Why is 24 the least common multiple even though both lines also reach 48?',
          '¿Por qué 24 es el mínimo común múltiplo si ambas rectas también llegan a 48?',
        ],
        choices: [
          ['24 is the first positive number on both lists.', '24 es el primer número positivo de ambas listas.'],
          ['24 is the sum of 8 and 12.', '24 es la suma de 8 y 12.'],
          ['48 is a multiple of 8 only.', '48 solo es múltiplo de 8.'],
        ],
        answer: 0,
        hint: [
          'Compare the landing points before 24. Do any positive ones line up?',
          'Compara los puntos anteriores a 24. ¿Coincide algún número positivo?',
        ],
        reason: [
          '8 × 3 = 12 × 2 = 24. No smaller positive multiple of 8 is divisible by 12. The next match is 48.',
          '8 × 3 = 12 × 2 = 24. Ningún múltiplo positivo de 8 menor que 24 es divisible entre 12. La siguiente coincidencia es 48.',
        ],
      },
      {
        prompt: [
          'How can you write 1/8 and 1/12 using the least common denominator?',
          '¿Cómo puedes escribir 1/8 y 1/12 con el mínimo común denominador?',
        ],
        choices: [
          ['1/8 = 1/24, 1/12 = 1/24', '1/8 = 1/24, 1/12 = 1/24'],
          ['1/8 = 2/24, 1/12 = 3/24', '1/8 = 2/24, 1/12 = 3/24'],
          ['1/8 = 3/24, 1/12 = 2/24', '1/8 = 3/24, 1/12 = 2/24'],
        ],
        answer: 2,
        hint: [
          'Multiply the numerator and denominator by the same number. What turns 8 into 24? What turns 12 into 24?',
          'Multiplica el numerador y el denominador por el mismo número. ¿Por cuánto multiplicas 8 para obtener 24? ¿Y 12?',
        ],
        reason: [
          'Split each eighth into 3 parts and each twelfth into 2. Each new part is 1/24 of the same whole.',
          'Divide cada octavo en 3 partes y cada doceavo en 2. Cada parte nueva es 1/24 del mismo entero.',
        ],
      },
      {
        prompt: [
          'Two lights flash together. One flashes every 6 seconds, the other every 10 seconds. When will they next flash together?',
          'Dos luces se encienden a la vez. Una se enciende cada 6 segundos y la otra cada 10. ¿Cuándo volverán a encenderse juntas por primera vez?',
        ],
        choices: [
          ['16 seconds', '16 segundos'],
          ['30 seconds', '30 segundos'],
          ['60 seconds', '60 segundos'],
        ],
        answer: 1,
        hint: [
          'List positive multiples of 10 in order. Test each one for divisibility by 6.',
          'Escribe en orden los múltiplos positivos de 10. Comprueba si cada uno es divisible entre 6.',
        ],
        reason: [
          '10 and 20 are not multiples of 6. At 30 seconds, the lights have completed 5 and 3 intervals respectively.',
          '10 y 20 no son múltiplos de 6. A los 30 segundos, la primera luz ha completado 5 intervalos y la segunda, 3.',
        ],
      },
    ],
  },
  'shared-nms002-l04': {
    title: ['How many glasses can you fill?', '¿Cuántos vasos puedes llenar?'],
    objective: [
      'Divide a fraction by a fraction, explain what the quotient counts and check it by multiplying.',
      'Divide una fracción entre otra, explica qué cuenta el cociente y comprueba el resultado con una multiplicación.',
    ],
    explanation: [
      'The pitcher holds 3/4 L of juice. Each glass holds 1/8 L. Pour one glass at a time and watch how much juice remains.',
      'La jarra contiene 3/4 L de jugo. En cada vaso cabe 1/8 L. Llena un vaso a la vez y observa cuánto jugo queda.',
    ],
    steps: [
      {
        prompt: [
          'Which expression tells how many 1/8 L glasses you can fill with 3/4 L?',
          '¿Qué expresión indica cuántos vasos de 1/8 L puedes llenar con 3/4 L?',
        ],
        choices: [['3/4 × 1/8', '3/4 × 1/8'], ['1/8 ÷ 3/4', '1/8 ÷ 3/4'], ['3/4 ÷ 1/8', '3/4 ÷ 1/8']],
        answer: 2,
        hint: [
          'Divide the total amount of juice by the amount in one glass.',
          'Divide la cantidad total de jugo entre la cantidad que cabe en un vaso.',
        ],
        reason: [
          'The total is 3/4 L. Dividing by 1/8 L per glass counts how many glasses fit into that total.',
          'Hay 3/4 L en total. Al dividir entre 1/8 L por vaso, averiguas cuántos vasos se pueden llenar.',
        ],
      },
      {
        prompt: [
          'What does the quotient of 3/4 ÷ 1/8 mean here?',
          '¿Qué representa aquí el cociente de 3/4 ÷ 1/8?',
        ],
        choices: [
          ['6 full glasses', '6 vasos llenos'],
          ['6 liters of juice', '6 litros de jugo'],
          ['8 full glasses', '8 vasos llenos'],
        ],
        answer: 0,
        hint: [
          'A quarter liter is two eighths of a liter. How many eighths are in three quarters?',
          'Un cuarto de litro equivale a dos octavos de litro. ¿Cuántos octavos hay en tres cuartos?',
        ],
        reason: [
          '3/4 L = 6/8 L. Each glass takes one eighth of a liter, so the quotient counts 6 glasses.',
          '3/4 L = 6/8 L. Cada vaso contiene un octavo de litro, así que el cociente indica que se llenan 6 vasos.',
        ],
      },
      {
        prompt: [
          'Which multiplication checks that 6 glasses use all the juice?',
          '¿Qué multiplicación comprueba que se utiliza todo el jugo al llenar 6 vasos?',
        ],
        choices: [
          ['6 × 3/4 = 4 1/2', '6 × 3/4 = 4 1/2'],
          ['6 × 1/8 = 3/4', '6 × 1/8 = 3/4'],
          ['8 × 1/8 = 1', '8 × 1/8 = 1'],
        ],
        answer: 1,
        hint: [
          'Multiply the number of glasses by the amount of juice in each glass.',
          'Multiplica el número de vasos por la cantidad de jugo que hay en cada uno.',
        ],
        reason: [
          '6 × 1/8 L = 6/8 L = 3/4 L. The six glasses hold exactly the starting amount.',
          '6 × 1/8 L = 6/8 L = 3/4 L. Los seis vasos contienen exactamente la cantidad inicial.',
        ],
      },
      {
        prompt: [
          'You have 2/3 m of ribbon. How many pieces of length 1/6 m can you cut, and how can you check?',
          'Tienes 2/3 m de cinta. ¿Cuántos trozos de 1/6 m puedes cortar y cómo lo compruebas?',
        ],
        choices: [
          ['2 pieces · 2 × 1/6 = 1/3', '2 trozos · 2 × 1/6 = 1/3'],
          ['6 pieces · 6 × 1/6 = 1', '6 trozos · 6 × 1/6 = 1'],
          ['4 pieces · 4 × 1/6 = 2/3', '4 trozos · 4 × 1/6 = 2/3'],
        ],
        answer: 2,
        hint: [
          'Write 2/3 in sixths. Each piece uses one sixth of a meter.',
          'Expresa 2/3 en sextos. Cada trozo mide un sexto de metro.',
        ],
        reason: [
          '2/3 ÷ 1/6 = 4. Four lengths of 1/6 m make 4/6 m, the original 2/3 m.',
          '2/3 ÷ 1/6 = 4. Cuatro trozos de 1/6 m suman 4/6 m, los 2/3 m de cinta iniciales.',
        ],
      },
    ],
  },
} satisfies Record<string, SupplementLesson>;

const geometryLessons = {
  'shared-geo001-l03': {
    title: ['Triangles', 'Triángulos'],
    objective: [
      'Explain why the three interior angles of every triangle add up to 180°.',
      'Explica por qué los tres ángulos interiores de cualquier triángulo suman 180°.',
    ],
    explanation: [
      'Move vertex C. Individual angles can change, but their sum stays at 180°. Draw a parallel line to see why.',
      'Mueve el vértice C. Cada ángulo puede cambiar, pero la suma se mantiene en 180°. Traza una recta paralela para ver por qué.',
    ],
    steps: [
      {
        prompt: ['Which line will let us compare both base angles at C?', '¿Qué recta nos permite comparar ambos ángulos de la base en C?'],
        choices: [
          ['A line through C perpendicular to AB', 'Una recta por C perpendicular a AB'],
          ['A line through C parallel to AB', 'Una recta por C paralela a AB'],
          ['A line through A and C', 'Una recta por A y C'],
        ],
        answer: 1,
        hint: ['We need two parallel lines cut by both sides AC and BC.', 'Necesitamos dos rectas paralelas que corten los dos lados AC y BC.'],
        reason: ['Draw DE through C parallel to AB. AC and BC each cross both lines.', 'Traza DE por C paralela a AB. Tanto AC como BC cortan las dos rectas.'],
      },
      {
        prompt: [
          'Show DE parallel to AB. Which alternate interior angle at C pairs with ∠A along AC, and which pairs with ∠B along BC?',
          'Muestra DE paralela a AB. ¿Qué ángulo alterno interno en C corresponde a ∠A sobre AC y cuál a ∠B sobre BC?',
        ],
        choices: [
          ['∠BCE, ∠DCA', '∠BCE, ∠DCA'],
          ['∠ACB, ∠BCE', '∠ACB, ∠BCE'],
          ['∠DCA, ∠BCE', '∠DCA, ∠BCE'],
        ],
        answer: 2,
        hint: [
          'Trace AC from A to C. Look between the parallel lines on opposite sides of AC. Then trace BC.',
          'Sigue AC desde A hasta C. Mira entre las paralelas a lados opuestos de AC. Luego sigue BC.',
        ],
        reason: [
          'Alternate interior angles have equal measures. AC pairs ∠A with ∠DCA. BC pairs ∠B with ∠BCE.',
          'Los ángulos alternos internos miden lo mismo. AC relaciona ∠A con ∠DCA y BC relaciona ∠B con ∠BCE.',
        ],
      },
      {
        prompt: [
          'How do the two matching pairs explain the angle sum for every triangle?',
          '¿Cómo explican los dos pares de ángulos iguales la suma en cualquier triángulo?',
        ],
        choices: [
          ['Together with ∠ACB, the two matching angles form a straight angle.', 'Los dos ángulos iguales a los de la base y ∠ACB forman un ángulo llano.'],
          ['The two base angles are always equal to each other.', 'Los dos ángulos de la base siempre miden lo mismo.'],
          ['The three angles at C make a full turn.', 'Los tres ángulos en C forman una vuelta completa.'],
        ],
        answer: 0,
        hint: ['Follow the lower half of the turn from ray CD to ray CE.', 'Sigue la media vuelta inferior desde el rayo CD hasta el rayo CE.'],
        reason: [
          '∠DCA, ∠ACB and ∠BCE fill a straight angle of 180°. Replacing the outer angles with their equal base angles gives the triangle’s sum.',
          '∠DCA, ∠ACB y ∠BCE forman un ángulo llano de 180°. Al sustituir los ángulos de los extremos por los de la base, obtenemos la suma del triángulo.',
        ],
      },
      {
        prompt: [
          'A triangular sail has base angles of 42° and 67°. Which argument explains the top angle?',
          'Una vela triangular tiene ángulos de 42° y 67° en la base. ¿Qué razonamiento explica la medida del ángulo superior?',
        ],
        choices: [
          ['109°. The top angle equals the sum of the base angles.', '109°. El ángulo superior es igual a la suma de los ángulos de la base.'],
          ['71°. A parallel through the top gives two alternate interior angles of 42° and 67°. The rest of the straight angle is 71°.', '71°. Una paralela por el vértice superior forma ángulos alternos internos de 42° y 67°. Quedan 71° para completar el ángulo llano.'],
          ['25°. The top angle equals the difference of the base angles.', '25°. El ángulo superior es igual a la diferencia de los ángulos de la base.'],
        ],
        answer: 1,
        hint: ['Draw a line through the top parallel to the base. Which three angles fill the half turn?', 'Traza una paralela a la base por el vértice superior. ¿Qué tres ángulos completan la media vuelta?'],
        reason: ['The parallel line puts all three measures along one straight line. 180° − 42° − 67° = 71°.', 'La paralela reúne las tres medidas en un ángulo llano. 180° − 42° − 67° = 71°.'],
      },
    ],
  },
  'shared-geo001-l08': {
    title: ['Symmetry', 'Simetría'],
    objective: [
      'Measure corresponding sides and angles after a reflection and a rotation.',
      'Mide lados y ángulos correspondientes después de una reflexión y una rotación.',
    ],
    explanation: [
      'Compare the blue triangle with its green image. A′ is the image of A. Try both transformations and measure each pair.',
      'Compara el triángulo azul con su imagen verde. A′ es la imagen de A. Prueba ambas transformaciones y mide cada par.',
    ],
    steps: [
      {
        prompt: ['Reflect the triangle across the vertical line. Which side corresponds to BC?', 'Refleja el triángulo respecto de la recta vertical. ¿Qué lado corresponde a BC?'],
        choices: [['A′B′', 'A′B′'], ['A′C′', 'A′C′'], ['B′C′', 'B′C′']],
        answer: 2,
        hint: ['Follow both endpoints of BC to their images.', 'Sigue ambos extremos de BC hasta sus imágenes.'],
        reason: ['B maps to B′ and C maps to C′. Measuring BC and B′C′ gives 5 units each.', 'B se transforma en B′ y C en C′. Tanto BC como B′C′ miden 5 unidades.'],
      },
      {
        prompt: ['Rotate the blue triangle 180° around O. Measure AB and ∠A. What do you find for the image?', 'Gira el triángulo azul 180° alrededor de O. Mide AB y ∠A. ¿Qué medidas tiene la imagen?'],
        choices: [
          ['A′B′ = 3, ∠A′ = 90°', 'A′B′ = 3, ∠A′ = 90°'],
          ['A′B′ = 4, ∠A′ = 90°', 'A′B′ = 4, ∠A′ = 90°'],
          ['A′B′ = 3, ∠A′ = 180°', 'A′B′ = 3, ∠A′ = 180°'],
        ],
        answer: 0,
        hint: ['The turn measures 180°. Check the angle inside the triangle separately.', 'El giro mide 180°. Mide por separado el ángulo interior del triángulo.'],
        reason: ['The side still spans 3 grid spaces. Its corner remains a right angle after the half turn.', 'El lado sigue midiendo 3 unidades de la cuadrícula. El ángulo sigue siendo recto después de la media vuelta.'],
      },
      {
        prompt: ['Compare ∠B and BC in both experiments. What do both transformations preserve?', 'Compara ∠B y BC en ambos experimentos. ¿Qué conservan las dos transformaciones?'],
        choices: [
          ['Only the positions of the vertices', 'Solo las posiciones de los vértices'],
          ['Side lengths and angle measures', 'Las longitudes de los lados y las medidas de los ángulos'],
          ['Only the lengths of horizontal sides', 'Solo las longitudes de los lados horizontales'],
        ],
        answer: 1,
        hint: ['Measure the slanted side and the acute angle before and after each move.', 'Mide el lado inclinado y el ángulo agudo antes y después de cada movimiento.'],
        reason: ['In both images, B′C′ measures 5 units and ∠B′ measures about 53.1°. The matching measurements agree for every pair.', 'En ambas imágenes, B′C′ mide 5 unidades y ∠B′ mide aproximadamente 53.1°. Las medidas coinciden en cada par.'],
      },
      {
        prompt: [
          'A tile has a 7 cm edge and a 65° corner. It is reflected, then rotated 90°. Which measurements should its image have?',
          'Una baldosa tiene un lado de 7 cm y un ángulo de 65°. Se refleja y luego se gira 90°. ¿Qué medidas tendrá su imagen?',
        ],
        choices: [['7 cm, 155°', '7 cm, 155°'], ['14 cm, 65°', '14 cm, 65°'], ['7 cm, 65°', '7 cm, 65°']],
        answer: 2,
        hint: ['Check what each move does to the length and angle separately.', 'Piensa en cómo afecta cada movimiento a la longitud y al ángulo por separado.'],
        reason: ['Each move preserves both measurements, so applying them in sequence does too.', 'Cada movimiento conserva las dos medidas. Al aplicar los dos movimientos seguidos, también se conservan.'],
      },
    ],
  },
} satisfies Record<string, SupplementLesson>;

const polygons: SupplementLesson = {
  title: ['The missing angle', 'El ángulo desconocido'],
  objective: [
    'Write and solve an equation for the fourth angle of a quadrilateral.',
    'Escribe y resuelve una ecuación para hallar el cuarto ángulo de un cuadrilátero.',
  ],
  explanation: [
    'Draw a diagonal. The two triangles together contain all four interior angles. Each triangle contributes 180°.',
    'Traza una diagonal. Los dos triángulos juntos contienen los cuatro ángulos interiores. Cada triángulo aporta 180°.',
  ],
  steps: [
    {
      prompt: ['What is the sum of the four interior angles?', '¿Cuánto suman los cuatro ángulos interiores?'],
      choices: [['180°', '180°'], ['360°', '360°'], ['540°', '540°']],
      answer: 1,
      hint: ['Count the triangles on both sides of the diagonal.', 'Cuenta los triángulos a ambos lados de la diagonal.'],
      reason: ['Two triangles give 180° + 180° = 360°.', 'Dos triángulos dan 180° + 180° = 360°.'],
    },
    {
      prompt: ['What does x represent here?', '¿Qué representa x en esta figura?'],
      choices: [
        ['The length of AC', 'La longitud de AC'],
        ['The sum of the three known angles', 'La suma de los tres ángulos conocidos'],
        ['The measure of angle C in degrees', 'La medida del ángulo C en grados'],
      ],
      answer: 2,
      hint: ['Find the corner labeled x°.', 'Busca el vértice marcado con x°.'],
      reason: ['The fourth angle is at C. Its measure completes the total.', 'El cuarto ángulo está en C. Su medida completa la suma.'],
    },
    {
      prompt: [
        'Use the three known angles to write an equation. Then solve for x.',
        'Usa los tres ángulos conocidos para escribir una ecuación. Luego halla x.',
      ],
      equation: {known: 290, total: 360},
      hint: [
        'Add 85 + 95 + 110. The unknown angle and that sum make a full turn. Subtract the known sum from both sides.',
        'Suma 85 + 95 + 110. El ángulo desconocido y esa suma completan una vuelta. Resta la suma conocida de ambos lados.',
      ],
      reason: [
        'x + 290 = 360. Subtract 290 from each side. Angle C measures 70° because 70 + 290 = 360.',
        'x + 290 = 360. Resta 290 de cada lado. El ángulo C mide 70° porque 70 + 290 = 360.',
      ],
    },
    {
      prompt: [
        'A different four-sided tile has angles of 92°, 87° and 106°. Write and solve an equation for its missing angle.',
        'Otra baldosa de cuatro lados tiene ángulos de 92°, 87° y 106°. Escribe y resuelve una ecuación para hallar el ángulo que falta.',
      ],
      equation: {known: 285, total: 360},
      hint: [
        'Use the angles of the new tile. Add them, then find how much is missing from 360°.',
        'Usa los ángulos de la nueva baldosa. Súmalos y calcula cuánto falta para llegar a 360°.',
      ],
      reason: [
        '92 + 87 + 106 = 285. The equation is x + 285 = 360. The missing angle measures 75°.',
        '92 + 87 + 106 = 285. La ecuación es x + 285 = 360. El ángulo que falta mide 75°.',
      ],
    },
  ],
};

export const lessons = {...geometryLessons, ...numberLessons, 'shared-geo001-l02': polygons};
export type LessonKey = keyof typeof lessons;

export const explain: Record<LessonKey, {prompt: Bilingual; example: Bilingual}> = {
  'shared-geo001-l03': {
    prompt: [
      'In your own words, why must the angle sum stay the same when C moves? Use the parallel line and name both pairs of equal angles.',
      'Explica con tus palabras por qué la suma no cambia al mover C. Usa la recta paralela y nombra los dos pares de ángulos iguales.',
    ],
    example: [
      'DE is parallel to AB. Alternate interior angles give ∠DCA = ∠A and ∠BCE = ∠B. Together with ∠ACB they form a straight angle along DE. So the angles of any triangle sum to 180°.',
      'DE es paralela a AB. Por los ángulos alternos internos, ∠DCA = ∠A y ∠BCE = ∠B. Junto con ∠ACB forman un ángulo llano sobre DE. Por eso los ángulos de cualquier triángulo suman 180°.',
    ],
  },
  'shared-geo001-l08': {
    prompt: [
      'Record BC and ∠B before and after each move. Describe what stays the same and what changes.',
      'Anota las medidas de BC y ∠B antes y después de cada movimiento. Describe qué se conserva y qué cambia.',
    ],
    example: [
      'BC and B′C′ both measure 5 units. ∠B and ∠B′ both measure about 53.1°. The vertices move, but the reflection and the rotation preserve lengths and angle measures.',
      'BC y B′C′ miden 5 unidades. ∠B y ∠B′ miden unos 53.1°. Los vértices cambian de posición, pero la reflexión y el giro conservan las longitudes y las medidas de los ángulos.',
    ],
  },
  'shared-geo001-l02': {
    prompt: [
      'Write the equation for the original figure. Explain why subtracting the same amount on both sides works and check your answer.',
      'Escribe la ecuación de la figura original. Explica por qué puedes restar la misma cantidad de ambos lados y comprueba el resultado.',
    ],
    example: [
      'The diagonal gives two triangles, so the total is 360°. The known angles add to 290°. Subtracting 290 from both sides of x + 290 = 360 keeps the equality. I get x = 70 and 85 + 95 + 110 + 70 = 360.',
      'La diagonal forma dos triángulos, así que el total es 360°. Los ángulos conocidos suman 290°. Restar 290 de ambos lados de x + 290 = 360 conserva la igualdad. Obtengo x = 70 y 85 + 95 + 110 + 70 = 360.',
    ],
  },
  'shared-nms002-l03': {
    prompt: [
      'Explain why 24 is the smallest possible common denominator. Show how many twenty-fourths make each fraction.',
      'Explica por qué 24 es el menor denominador común posible. Indica cuántos veinticuatroavos forman cada fracción.',
    ],
    example: [
      'The only positive multiples of 8 below 24 are 8 and 16. Neither is a multiple of 12. Since 8 × 3 = 12 × 2 = 24, I can write 1/8 = 3/24 and 1/12 = 2/24.',
      'Los únicos múltiplos positivos de 8 menores que 24 son 8 y 16. Ninguno es múltiplo de 12. Como 8 × 3 = 12 × 2 = 24, puedo escribir 1/8 = 3/24 y 1/12 = 2/24.',
    ],
  },
  'shared-nms002-l04': {
    prompt: [
      'Write a division equation for the juice. Explain the unit of your answer and check by multiplying.',
      'Escribe una división para el jugo. Explica la unidad de tu respuesta y comprueba multiplicando.',
    ],
    example: [
      '3/4 ÷ 1/8 = 6. The quotient counts glasses. Each holds 1/8 L, so 6 × 1/8 L = 6/8 L = 3/4 L.',
      '3/4 ÷ 1/8 = 6. El cociente indica el número de vasos. En cada uno cabe 1/8 L, así que 6 × 1/8 L = 6/8 L = 3/4 L.',
    ],
  },
};

// Spoken equivalents of printed mathematics. Keep contexts that need a name,
// an order or a unit here, before the normal symbol and number conversions.
// A newline marks a breath inside one authored cue, never a new screen cue.
const en = [
  // Numbers, place value and multi-step directions.
  ['Use < or = to order 1,000,000,000, 999,900,000 and 999,990,000 from least to greatest.',
    'Use the less-than sign or the equals sign. Order these numbers from least to greatest.\n1,000,000,000.\n999,900,000.\nAnd 999,990,000.'],
  ['Where do 999,900,000 and 999,990,000 first differ when you read from the left?',
    'Compare the two nine-digit numbers. Reading from the left, where do they first differ?'],
  ['Fill each box. 7 × □ = 56, 56 ÷ □ = 8 and 7 × 8 = □.',
    'Fill in the three missing numbers.\nFirst, seven times what number equals fifty-six?\nNext, fifty-six divided by what number equals eight?\nLast, what is seven times eight?'],
  ['Sketch three sections of that height with areas of 1,000, 350 and 15 square centimeters.',
    'Sketch three sections of that height.\nThe first area is one thousand square centimeters.\nThe second is three hundred fifty square centimeters.\nThe third is fifteen square centimeters.'],
  ['grid C. Record', 'grid C.\nRecord'],
  ['plus one thousandth?', 'plus one thousandth, or one part out of a thousand?'],
  ['What is 3.72 to the nearest tenth?', 'Round three point seven two to the nearest tenth.\nKeep one decimal place.'],
  ['Inputs 2, 4, 6 give outputs 7, 9, 11 in A and 10, 20, 30 in B.',
    'The inputs are two, four and six.\nTable A gives seven, nine and eleven.\nTable B gives ten, twenty and thirty.\n'],

  // Construction steps. A letter followed by a period may sound like an initial.
  ['Label the intersections A and B. Mark segment AB, a ray starting at A and a right angle.',
    'Label the intersections A and B.\nMark the segment from A to B.\nDraw a ray starting at A.\nMark a right angle.'],
  ['Draw a circle with center O. Draw two rays from O',
    'Draw a circle. Label its center with the letter O.\nThen draw two rays from the center'],
  ['mark its arc. How many', 'mark its arc.\nHow many'],
  ['On grid paper, draw a horizontal ray to the right from O. Mark P 4 squares right and 3 squares up from O. Draw ray OP. Use a protractor',
    'On grid paper, start at point O.\nDraw a horizontal ray to the right.\nFrom the same starting point, go four squares right and three squares up. Mark point P.\nDraw a ray from O through P.\nUse a protractor'],
  ['Label the vertex O. Look along', 'Mark the vertex with the letter O.\nThen look along'],
  ['Two adjacent angles form a 142° angle.', 'Two adjacent angles together measure 142°.'],
  ['A triangle has angles x°, (x + 20)° and 70°.',
    'The first angle of a triangle measures X degrees. The second measures twenty degrees more than the first. The third measures seventy degrees.'],
  [/\ba (\d+)° angle\b/g, 'an angle of $1°'],
  [/\bthe (\d+)° angle\b/g, 'the angle of $1°'],
  ['four congruent right triangles with legs a, b and hypotenuse c inside a square of side a + b. Put',
    'four congruent right triangles with legs A and B and hypotenuse C inside a square of side A plus B.\nNow put'],
  ['V = Bh and V = lwh. What', 'vee equals B times H, and vee equals L times W times H.\nWhat'],
  ['why V = Bh. Find', 'why vee equals B times H.\nFind'],
  ['Sketch an eight-meter square patio.', 'Sketch a square patio with sides eight meters long.'],

  // Read a pair of dimensions as measurements, not plural adjectives.
  ['Both have a 6 cm by 4 cm base and height 9 cm.',
    'Each base measures six centimeters by four centimeters. Both solids are nine centimeters tall.'],
  [/\ba (\d+(?:\.\d+)?) (cm|m) by (\d+(?:\.\d+)?) \2 (rectangle|rectangular base|base)\b/g,
    'a $4 measuring $1 $2 by $3 $2'],
  ['a 3 by 4 cm rectangle', 'a rectangle measuring three centimeters by four centimeters'],
  ['one 8 m side', 'one of the eight-meter sides'],
  ['a cube with 2 cm edges filled with 1 cm cubes.', 'a cube with two-centimeter edges. Fill it with one-centimeter cubes.'],
  ['one layer of 1 cm cubes', 'one layer of one-centimeter cubes'],
  ['A 13 m ladder leans against a vertical wall from 5 m away on level ground.',
    'A thirteen-meter ladder leans against a vertical wall. Its foot is five meters from the wall on level ground.'],
  ['A 12 kg batch uses 18 mL.', 'A twelve-kilogram batch uses eighteen milliliters of dye.'],
  ['in 2/5 of a minute', 'in two fifths of a minute'],

  // Pair labels describe the axes. They are not additional points to plot.
  ['Plot (bags, marbles) in the first quadrant and explain the last point.',
    'Plot the ordered pairs in the first quadrant, with bags first and marbles second. Explain the last point.'],
  ['Plot these pairs (books read, stickers earned) on a scatterplot. Use (1, 2), (2, 5), (2, 4), (4, 7).',
    'Make a scatterplot. Show the number of books each student finished on the horizontal axis and the number of stickers earned on the vertical axis.\nPlot these pairs. One, two.\nTwo, five.\nTwo, four.\nFour, seven.'],
  ['A scatterplot of games and goals has points (2, 3), (2, 5) and (4, 6).',
    'The scatterplot shows three pairs of games and goals.\nTwo games, three goals.\nTwo games, five goals.\nFour games, six goals.'],
  ['Plot A(1/2, 2), B(−1.5, 1/2), C(−2, −0.5) and D(1.5, −1).',
    'Plot four points. For point A, X is one half and Y is two.\nFor point B, X is negative one point five and Y is one half.\nFor point C, X is negative two and Y is negative zero point five.\nFor point D, X is one point five and Y is negative one.'],
  ['A table shows (tickets chosen, total dollars) as (1, 6), (2, 12), (3, 18).',
    'The table shows tickets and their total cost. One ticket costs six dollars. Two tickets cost twelve dollars. Three tickets cost eighteen dollars.'],
  ['For x = 0, 1, 2, 3, tabulate and plot y = x + 2 and y = 2x. Name',
    'Use zero, one, two and three as the values of X.\nMake a table and a graph for both rules.\nThe first rule is Y equals X plus two.\nThe second is Y equals two times X.\nName'],
  ['The points (0, 0), (2, 7) and (6, 21) lie on y = kx. Verify k twice.',
    'Three points lie on the line Y equals K times X.\nThe ordered pairs are zero, zero.\nTwo, seven.\nAnd six, twenty-one.\nVerify K twice.'],
  ['Plot the points (0, 1), (2, 4) and (6, 10) on one straight line.',
    'Plot these three ordered pairs on one straight line.\nZero, one.\nTwo, four.\nSix, ten.'],
  ['Plot A at (1, 1), B at (5, 1) and C at (5, 4).',
    'Plot point A at one, one.\nPoint B at five, one.\nAnd point C at five, four.'],
  ['Give the image of C, both new leg lengths and the angle at the new B. Explain',
    'Give the coordinates of the image of point C and the two new leg lengths.\nGive the angle at the image of point B.\nExplain'],
  ['Dilate P(−8, 12) about the origin by 3/4. Give a rule for any (x, y) and explain the effect on distance from the origin.',
    'Point P has coordinates negative eight, twelve. Dilate it about the origin by a factor of three fourths.\nGive a rule for any point with coordinates X and Y.\nExplain how its distance from the origin changes.'],
  ['Translate the point (−1, 5) three units right and four down. Where does it land?',
    'Start at X equals negative one, Y equals five.\nMove three units right and four units down. Where do you land?'],

  // Money and comparisons.
  ['Make a balanced $150 club budget with $65', 'Make a balanced budget for a club that has one hundred fifty dollars. Set aside $65'],
  ['Compare buying one $47 backpack by debit or by credit.',
    'One backpack costs forty-seven dollars. Compare paying by debit with paying by credit.'],
  ['A charges $3 monthly with free ATM use. B charges only $1 per ATM use.',
    'Bank A charges three dollars a month and includes free ATM use.\nBank B charges one dollar per ATM use.'],
  ['A paid on time 8 of 8 times, B 5 of 8.',
    'Borrower A paid on time eight times out of eight.\nBorrower B paid on time five times out of eight.'],
  [/\ba (\$\d{1,3}(?:,\d{3})+) (grant|scholarship)\b/g, 'a $2 of $1'],
  [/\banother (\$[\d,]+) (grant|scholarship)\b/g, 'another $2 of $1'],
  ['An $80 jacket drops 25% in price, then rises 20% from its sale price.',
    'A jacket costs eighty dollars. Its price drops by twenty-five percent, then rises by twenty percent from the sale price.'],
  ['A is strictly cheaper than B. Which', 'Plan A costs strictly less than plan B.\nWhich'],
  ['how many minutes each person read yesterday', 'how many minutes each person spent reading yesterday'],
  ['Use π ≈ 3.14159 and a calculator.', 'Use a calculator. For pi, use the approximation three point one four one five nine.'],
];

const es = [
  // Distinguish counts, currency and grammatical gender from isolated numerals.
  ['Usa < o = para ordenar 1,000,000,000, 999,900,000 y 999,990,000 de menor a mayor.',
    'Usa el signo menor que o el signo igual. Ordena estos números de menor a mayor.\n1,000,000,000.\n999,900,000.\nY 999,990,000.'],
  ['Al leer de izquierda a derecha, ¿en qué posición difieren por primera vez 999,900,000 y 999,990,000?',
    'Compara los dos números de nueve cifras. De izquierda a derecha, ¿en qué posición difieren por primera vez?'],
  ['Haz una tabla para 1, 2, 3 y 5 bicicletas.', 'Haz una tabla para una bicicleta, dos bicicletas, tres bicicletas y cinco bicicletas.'],
  ['Haz una tabla para 1, 2 y 3 bolsas.', 'Haz una tabla para una bolsa, dos bolsas y tres bolsas.'],
  ['Completa cada casilla. 7 × □ = 56, 56 ÷ □ = 8 y 7 × 8 = □.',
    'Completa las tres casillas.\nPrimero, ¿siete por qué número da cincuenta y seis?\nDespués, ¿cincuenta y seis entre qué número da ocho?\nPor último, ¿cuánto es siete por ocho?'],
  ['Dibuja tres secciones de esa altura con áreas de 1,000, 350 y 15 centímetros cuadrados.',
    'Dibuja tres secciones de esa altura.\nLa primera mide mil centímetros cuadrados.\nLa segunda mide trescientos cincuenta centímetros cuadrados.\nLa tercera mide quince centímetros cuadrados.'],
  ['Dibuja un círculo con centro O. Traza dos semirrectas desde O',
    'Dibuja un círculo. Marca el centro con la letra o.\nLuego traza dos semirrectas desde el centro'],
  ['360 partes iguales', 'trescientas sesenta partes iguales'],
  ['En papel cuadriculado, traza desde O una semirrecta horizontal hacia la derecha. Marca P a 4 cuadros a la derecha y 3 hacia arriba de O. Traza la semirrecta OP.',
    'En papel cuadriculado, marca el punto o.\nTraza desde allí una semirrecta horizontal hacia la derecha.\nDesde el punto o, avanza cuatro cuadros a la derecha y tres hacia arriba. Marca el punto pe.\nTraza la semirrecta que parte de o y pasa por pe.\n'],
  ['Marca el vértice O. Sigue', 'Marca el vértice con la letra o.\nLuego sigue'],
  ['El sábado, Jo gana', 'El sábado, una persona llamada Jo gana'],
  ['Cada semana ahorra cuatro dólares para un casco y un dólar para libros universitarios.',
    'Cada semana ahorra cuatro dólares para un casco.\nPara los libros universitarios ahorra un dólar cada semana.'],
  ['es mayor que 1 entero. Usa 1/2 como referencia', 'es mayor que un entero. Usa un medio como referencia'],
  ['Una tabla de equivalencias indica que 1 yarda = 3 pies y 1 metro = 100 centímetros.',
    'Una tabla de equivalencias indica que una yarda equivale a tres pies y un metro equivale a cien centímetros.'],
  ['2 bolsas de 0.5 kg cada una y 1 bolsa de 1.25 kg', 'dos bolsas de cero punto cinco kilogramos cada una y una bolsa de uno punto dos cinco kilogramos'],
  ['19 filas de 31 sillas', 'diecinueve filas de treinta y una sillas'],
  ['Dibuja 3 rectángulos iguales de valor 1 cada uno.', 'Dibuja tres rectángulos iguales. Cada uno representa una unidad.'],
  ['en grados Celsius?', 'en grados centígrados?'],
  ['Con 3 pies = 1 yarda, indica', 'Tres pies equivalen a una yarda.\nIndica'],
  ['de EE. UU. muestra', 'de Estados Unidos muestra'],
  ['Otra cobra cuatro dólares al inicio y un dólar por tira.',
    'La otra cabina cobra cuatro dólares al inicio.\nCada tira cuesta un dólar.'],
  ['El estudio B cobra nueve dólares de entrada y un dólar por hora.',
    'El estudio B cobra nueve dólares de entrada.\nCada hora en el estudio B cuesta un dólar.'],

  // Keep a digit one audible as uno within decimals, even before another digit.
  [/\b3\/4 L(?![\p{L}\p{N}])/gu,'tres cuartos de litro'],
  [/\b3\/4 m(?![\p{L}\p{N}])/gu,'tres cuartos de metro'],
  ['2/5 de minuto', 'dos quintos de minuto'],
  ['Si una pulgada equivale a 2.54 centímetros, ¿qué proporción da x pulgadas para 10.16 centímetros?',
    'Una pulgada equivale a dos punto cinco cuatro centímetros.\nLa longitud en centímetros es diez punto uno seis.\n¿Qué proporción permite hallar su medida en pulgadas, representada por equis?'],
  ['Sube 1.25 m por minuto durante 2 minutos y luego baja',
    'Cada minuto sube uno punto dos cinco metros. Sube durante dos minutos y luego baja'],
  ['Usa 1 yd = 0.9144 m.', 'Una yarda equivale a cero punto nueve, uno, cuatro, cuatro metros.'],
  ['Convierte una tabla de 6.5 pies a metros y una de 1.2192 metros a pies.',
    'La primera tabla mide seis punto cinco pies. Expresa su longitud en metros.\nLa segunda tabla mide uno punto dos, uno, nueve, dos metros.\nExpresa su longitud en pies.'],
  ['Cuatro cuerdas miden √10 m, 3.1 m, 16/5 m y π m.',
    'Las longitudes de cuatro cuerdas, en metros, son la raíz cuadrada de diez, tres punto uno, dieciséis quintos y pi.'],
  ['Usa π ≈ 3.14159 y una calculadora.', 'Usa una calculadora. Toma tres punto uno, cuatro, uno, cinco, nueve como aproximación de pi.'],

  // Name the two coordinates or quantities. Use ye only for the variable.
  ['los ejes x e y.', 'los ejes equis y ye.'],
  ['¿Qué indican los números de (5, 2)?', '¿Qué indican el cinco y el dos en el par ordenado cinco, dos?'],
  ['ubicar (2, 6)', 'ubicar el punto de coordenadas dos, seis'],
  ['¿Qué cambiaría para (6, 2)?', '¿Qué cambiaría para el punto de coordenadas seis, dos?'],
  ['Grafica (bolsas, canicas) en el primer cuadrante y explica el último punto.',
    'Grafica los pares ordenados en el primer cuadrante. Indica primero las bolsas y después las canicas. Explica el último punto.'],
  ['Traza un diagrama de dispersión de (libros leídos, calcomanías ganadas) con (1, 2), (2, 5), (2, 4), (4, 7).',
    'Traza un diagrama de dispersión. En el eje horizontal van los libros leídos y en el vertical las calcomanías ganadas.\nGrafica estos pares. Uno, dos.\nDos, cinco.\nDos, cuatro.\nCuatro, siete.'],
  ['Un diagrama de partidos y goles tiene puntos (2, 3), (2, 5) y (4, 6).',
    'El diagrama muestra estos pares de partidos y goles.\nDos partidos y tres goles.\nDos partidos y cinco goles.\nCuatro partidos y seis goles.'],
  ['con x igual a cero y con y igual a menos dos', 'cuya coordenada equis es cero y cuya coordenada ye es menos dos'],
  ['Ubica A(1/2, 2), B(−1.5, 1/2), C(−2, −0.5) y D(1.5, −1).',
    'Ubica cuatro puntos. Para el punto A, la coordenada horizontal es un medio y la vertical es dos.\nPara el punto B, la horizontal es menos uno punto cinco y la vertical es un medio.\nPara el punto C, la horizontal es menos dos y la vertical es menos cero punto cinco.\nPara el punto D, la horizontal es uno punto cinco y la vertical es menos uno.'],
  ['Una tabla muestra (boletos elegidos, total en dólares) con (1, 6), (2, 12), (3, 18).',
    'La tabla muestra el costo total de los boletos. Un boleto cuesta seis dólares. Dos cuestan doce dólares. Tres cuestan dieciocho dólares.'],
  ['obtener el valor de y a partir de x.', 'obtener la salida ye a partir de la entrada equis.'],
  ['Describe la regla, escribe y en litros tras x minutos y haz una tabla y una gráfica',
    'Describe la regla. Llama ye a la cantidad de litros después de equis minutos y escribe la ecuación.\nHaz una tabla y una gráfica'],
  ['Los puntos (0, 0), (2, 7) y (6, 21) pertenecen a la recta y = kx. Comprueba k dos veces.',
    'Tres puntos pertenecen a la recta ye igual a ka por equis.\nSus coordenadas son cero, cero.\nDos, siete.\nY seis, veintiuno.\nComprueba el valor de ka dos veces.'],
  ['¿Qué cálculos hallan dos veces el factor que transforma x en el valor de y?',
    '¿Qué cálculos permiten hallar dos veces el factor que transforma la entrada equis en la salida ye?'],
  ['Grafica A en (1, 1), B en (5, 1) y C en (5, 4).',
    'Grafica el punto A en uno, uno.\nEl punto B en cinco, uno.\nY el punto C en cinco, cuatro.'],
  ['Da la imagen de C, los dos catetos nuevos y el ángulo en el nuevo B. Explica',
    'Indica las coordenadas de la imagen del punto C y las longitudes de los dos catetos nuevos.\nIndica el ángulo en la imagen del punto B.\nExplica'],
  ['Aplica a P(−8, 12) una dilatación con centro en el origen y factor 3/4. Da la regla para cualquier (x, y) y explica cómo cambia la distancia al origen.',
    'El punto pe tiene coordenadas menos ocho, doce. Aplica una dilatación con centro en el origen y factor tres cuartos.\nDa la regla para cualquier punto de coordenadas equis y ye.\nExplica cómo cambia la distancia al origen.'],
  ['Traslada el punto (−1, 5) tres unidades a la derecha y cuatro abajo. ¿Dónde queda?',
    'Empieza en el punto de coordenadas menos uno y cinco.\nMuévelo tres unidades a la derecha y cuatro hacia abajo. ¿Dónde queda?'],
  ['Empieza cada vez en P(2, −3).','Empieza cada vez en el punto pe, de coordenadas dos, menos tres.\n'],
  ['¿Qué lista da la traslación, la reflexión sobre x y la reflexión sobre y?',
    '¿Qué lista muestra la traslación, la reflexión respecto al eje horizontal y la reflexión respecto al eje vertical?'],
  ['Grafica los puntos (0, 1), (2, 4) y (6, 10) en una recta.',
    'Grafica estos tres pares ordenados sobre una recta.\nCero, uno.\nDos, cuatro.\nSeis, diez.'],
  [', grafica el costo (y) según la masa (x) y escribe la ecuación.',
    '. Usa la variable equis para la masa en kilogramos y la variable ye para el costo en dólares.\nTraza la gráfica y escribe la ecuación.'],
  ['La cantidad de tinte (y) en mililitros varía directamente con la masa de tela (x) en kilogramos.',
    'La cantidad de tinte en mililitros varía directamente con la masa de tela en kilogramos.\nLlama equis a la masa de tela. Llama ye a la cantidad de tinte.'],
  ['Grafica las rectas de ecuaciones (y = 2x + 1) y (y = −x + 7) en los mismos ejes.',
    'Grafica dos rectas en los mismos ejes.\nLa primera es ye igual a dos por equis más uno.\nLa segunda es ye igual a menos equis más siete.'],
  ['La altura de una planta (y) en cm tras x días sigue la recta de tendencia y = 1.8x + 6.',
    'La variable ye representa la altura de la planta en centímetros. Equis representa los días transcurridos.\nLa recta de tendencia es ye igual a uno punto ocho por equis más seis.'],
];

// These signed expressions have three terms, each with its own sign. Separate
// the operations without reading the grouping marks as part of each number.
export function readCue(text,lang,normalize){
  const spanish=lang==='es';
  let spoken=text.replace(/\((−\d+) ÷ (−?\d+)\) \+ (\d+) × \(−(\d+)\) − \(−(\d+)\)/g,
    spanish?'$1 entre $2.\nMás $3 por menos $4.\nMenos el número negativo $5':
      '$1 divided by $2.\nPlus $3 times negative $4.\nMinus negative $5');
  for(const [written,reading]of spanish?es:en)spoken=spoken.replace(written,reading);
  return spoken.split('\n').map(s=>normalize(s.trim(),lang)).join('\n');
}

// The first three paths predate the subject-specific number converters.
// Clarify variables and compound modifiers without changing assessed text.
export function pilotSpeech(text,lang) {
  if(lang==='es')return text
    .replace('1 m por 1 m','un metro por un metro')
    .replace('los $1.25 adicionales','el dólar con veinticinco centavos adicional')
    .replace('el saldo D en dólares después de W semanas','el saldo en dólares, representado por la letra de, después de doble u semanas')
    .replace('A cobra 3% por 1 año, B 5% por 1 año y C 5% por 2 años.',
      'El préstamo a cobra tres por ciento por un año. El préstamo be cobra cinco por ciento por un año. El préstamo ce cobra cinco por ciento por dos años.')
    .replace('préstamos A, B y C','préstamos a, be y ce')
    .replace('al pasar de A a B?', 'al pasar del préstamo a al préstamo be?')
    .replace('en C que en B?', 'en el préstamo ce que en el préstamo be?');
  return text
    .replace('1 m by 1 m','one meter by one meter')
    .replace('the entire 9 m by 4 m garden','the entire garden measuring 9 m by 4 m')
    .replace(' A has ', ' Group A has ').replace(' B has ', ' Group B has ')
    .replace('students in the school bike. Why','students in the school bike.\nWhy')
    .replace('Three fictional $2,000 loans','Three fictional loans of two thousand dollars each')
    .replace('A charges 3% for 1 year, B 5% for 1 year and C 5% for 2 years.',
      'Loan A charges three percent for one year. Loan B charges five percent for one year. Loan C charges five percent for two years.')
    .replace('two fictional $600 debts','two fictional debts of six hundred dollars each')
    .replace(/\$(\d+) (pair of jeans|purchase|item|rebate|coupon|deposit|fee|game|bill)\b/g,'$1 dollar $2')
    .replace('Taxes are $200, rent $800, food $400, college savings $200, retirement savings $300 and emergency savings $100.',
      'Taxes are $200. Rent is $800. Food costs $400.\nYou save $200 for college, $300 for retirement, and $100 for emergencies.');
}

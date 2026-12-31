export default {
  '6.2E': {
    short:'Share a ribbon|Reparte una cinta',
    terms:[
      ['Dividend|Dividendo','The amount being divided. It goes above the fraction bar.|La cantidad que se divide. Se escribe encima de la barra de fracción.'],
      ['Divisor|Divisor','The nonzero number you divide by. It goes below the fraction bar.|El número entre el que divides. Va debajo de la barra de fracción y debe ser distinto de cero.']
    ],
    cues:[
      'A costume crew cuts a ribbon into equal lengths for four hats.|Un equipo de vestuario corta una cinta en partes iguales para cuatro sombreros.',
      'Draw one strip for each meter and split every strip into fourths. Each hat gets one piece from every strip.|Dibuja una tira por cada metro y divide cada tira en cuartos. Cada sombrero recibe una pieza de cada tira.',
      'Finish the table for two more ribbons. How many meters does each hat get in each case?|Completa la tabla para otras dos cintas. ¿Cuántos metros le tocan a cada sombrero en cada caso?'
    ],
    board:[
      ['Meters|Metros','Hats|Sombreros','Fourths per hat|Cuartos por sombrero','Meters per hat|Metros por sombrero'],
      ['3','4','3','0.75'], ['5','4','?','?'], ['8','4','?','?']
    ],
    build:[['Fourths from 5 m|Cuartos de la cinta de 5 m',5],['Meters per hat from 5 m|Metros por sombrero de la cinta de 5 m',1.25],['Fourths from 8 m|Cuartos de la cinta de 8 m',8],['Meters per hat from 8 m|Metros por sombrero de la cinta de 8 m',2]],
    reason:['Why does the amount per hat have a denominator of four before simplifying?|¿Por qué el denominador de la cantidad por sombrero es cuatro antes de simplificar?', 'Each meter is split into four equal parts.|Cada metro se divide en cuatro partes iguales.', 'Each hat gets four meters.|Cada sombrero recibe cuatro metros.', 'There are four ribbons.|Hay cuatro cintas.', 'Follow one meter from the roll to the hats.|Sigue el recorrido de un metro de cinta hasta los sombreros.', 'One fourth of each meter goes to each hat. Five meters give five fourths per hat.|Cada sombrero recibe un cuarto de cada metro. De cinco metros recibe cinco cuartos.'],
    warmups:[
      ['Three friends share two equal loaves evenly. What fraction of a loaf does each get?|Tres amigos se reparten dos panes iguales en partes iguales. ¿Qué fracción de un pan le toca a cada uno?', '2/3','3/2','1/2','Split each loaf among all the friends.|Divide cada pan entre todos los amigos.', 'Each person gets one third from each loaf, or two thirds.|Cada uno recibe un tercio de cada pan, o sea, dos tercios.'],
      ['Which division gives nine halves?|¿Qué división da nueve medios?', '9 ÷ 2','2 ÷ 9','9 ÷ 9','Say which number is being shared.|Identifica la cantidad que se reparte.', 'The fraction bar means divide the top number by the bottom number.|La barra de fracción indica que hay que dividir el número de arriba entre el de abajo.']
    ],
    checks:[
      ['Which pair shows one person’s share in sandwiches?|¿Qué par indica cuántos sándwiches le tocan a cada persona?', '7 ÷ 4 = 7/4','4 ÷ 7 = 4/7','7 ÷ 4 = 4/7','Each share should exceed one sandwich. Why?|A cada persona le toca más de un sándwich. ¿Por qué?', 'Each sandwich makes four quarters. Each person gets seven quarters, or one and three fourths.|Cada sándwich se corta en cuatro cuartos. Cada persona recibe siete cuartos, o sea, uno y tres cuartos.'],
      ['Why can the seven sandwiches never give a share of seven divided by zero?|¿Por qué no se puede calcular una porción dividiendo siete entre cero?', 'No share multiplied by zero gives seven.|Ninguna porción multiplicada por cero da siete.', 'A zero denominator always makes the share zero.|Con denominador cero la porción siempre vale cero.', 'The denominator must exceed seven.|El denominador debe ser mayor que siete.', 'Multiply the share by the number of people to recover the total.|Multiplica la porción por el número de personas para recuperar el total.', 'Zero times any number is zero. Division by zero has no defined value.|Cero por cualquier número da cero. La división entre cero no está definida.']
    ],
    model:'Fold a one-meter paper strip twice to make fourths. Lay out five strips. Have a learner collect one fourth from each and explain the fraction bar.|Dobla una tira de papel de un metro dos veces para formar cuartos. Coloca cinco tiras. Pide que tomen un cuarto de cada una y expliquen la barra de fracción.',
    task:'Pour 11 liters equally into 8 containers. Write the division as a fraction on paper. Enter its numerator, denominator and liters per container. Verify by multiplication.|Reparte 11 litros por igual en 8 recipientes. Escribe la división como fracción en papel. Anota el numerador, el denominador y los litros por recipiente. Comprueba con una multiplicación.',
    fields:[['Numerator before simplifying|Numerador antes de simplificar',11],['Denominator before simplifying|Denominador antes de simplificar',8],['Liters per container|Litros por recipiente',1.375]],
    why:'Each container gets 11 ÷ 8 = 11/8 = 1.375 liters. Eight equal portions of 1.375 liters make 11 liters.|Cada recipiente recibe 11 ÷ 8 = 11/8 = 1.375 litros. Ocho porciones de 1.375 litros suman 11 litros.',
    rubric:'If the fraction is inverted, ask how much water would remain after pouring one liter into each container. Check that the final share is larger than one liter.|Si invierte la fracción, pregunta cuánta agua quedaría tras servir un litro en cada recipiente. Comprueba que la porción final sea mayor que un litro.'
  },
  '6.2A': {
    short:'Sort number cards|Clasifica tarjetas',
    terms:[
      ['Integer|Entero','A whole number or the opposite of a whole number. Examples include −2, 0 and 2.|Un entero no negativo o su opuesto. Algunos ejemplos son −2, 0 y 2.'],
      ['Rational number|Número racional','A number that can be written as a ratio of two integers with a nonzero denominator.|Número que se puede escribir como una razón de dos enteros con denominador distinto de cero.']
    ],
    cues:[
      'Draw three nested circles. Label them whole numbers, integers and rational numbers from the inside out.|Dibuja tres círculos uno dentro de otro. De adentro hacia afuera, escribe enteros no negativos, enteros y racionales.',
      'Place each card in the smallest region that fits. A card inside a smaller circle also counts in each larger circle.|Pon cada tarjeta en la región más pequeña que le corresponda. Las tarjetas de un círculo pequeño también cuentan en los círculos que lo contienen.',
      'Count the cards inside each circle for each row. Watch for fractions that simplify to integers.|Cuenta las tarjetas dentro de cada círculo para cada fila. Busca fracciones que se simplifiquen a enteros.'
    ],
    board:[
      ['Cards|Tarjetas','Whole numbers|Enteros no negativos','Integers|Enteros','Rationals|Racionales'],
      ['1, −2, 1/2','1','2','3'],['0, 5, −1, 2/3','?','?','?'],['8/4, −6/2, −0.5','?','?','?']
    ],
    build:[['Whole numbers in row 2|Enteros no negativos de la fila 2',2],['Integers in row 2|Enteros de la fila 2',3],['Rationals in row 2|Racionales de la fila 2',4],['Whole numbers in row 3|Enteros no negativos de la fila 3',1],['Integers in row 3|Enteros de la fila 3',2],['Rationals in row 3|Racionales de la fila 3',3]],
    reason:['Why does eight fourths count in every circle?|¿Por qué la fracción ocho cuartos cuenta en cada círculo?', 'It equals 2, a whole number.|Equivale a 2, un entero no negativo.', 'Every fraction is a whole number.|Toda fracción es un entero no negativo.', 'Every positive number is an integer.|Todo número positivo es entero.', 'Compare the value of the card with the way it is written.|Compara el valor de la tarjeta con su forma escrita.', 'Eight fourths make two wholes. The inner circle lies inside the other two.|Ocho cuartos forman dos enteros. El círculo interior está dentro de los otros dos.'],
    warmups:[
      ['Which number is an integer less than zero?|¿Qué número es un entero menor que cero?', '−15/3','−0.4','0','Divide before you classify.|Divide antes de clasificar.', 'The quotient −5 is an integer. The decimal −0.4 lies between −1 and 0.|El cociente −5 es entero. El decimal −0.4 está entre −1 y 0.'],
      ['Which fraction demonstrates that every integer n is rational?|¿Qué fracción demuestra que todo entero n es racional?', 'n/1','1/n','n/0','Find a divisor that preserves the value for every integer, even zero.|Busca un divisor que conserve el valor de cualquier entero, incluso el cero.', 'Dividing n by one leaves n unchanged, with a valid denominator.|Dividir n entre uno conserva su valor y el denominador es válido.']
    ],
    checks:[
      ['Which placement uses the smallest fitting regions from inside to outside?|¿Qué orden usa las regiones más pequeñas posibles de adentro hacia afuera?', '0, −4, 3/5','−4, 0, 3/5','0, 3/5, −4','First find the whole number. Then find the negative integer.|Primero busca el entero no negativo. Luego busca el entero negativo.', 'Zero is whole, −4 is a negative integer and 3/5 lies strictly between zero and one.|Cero es un entero no negativo, −4 es un entero negativo y 3/5 está estrictamente entre cero y uno.'],
      ['How many of these three cards belong to the set of rational numbers?|¿Cuántas de estas tres tarjetas pertenecen al conjunto de los números racionales?', '3','1','2','Count the cards inside the entire outer circle.|Cuenta todas las tarjetas del interior del círculo exterior.', 'Zero equals 0/1 and −4 equals −4/1. Both join 3/5 in the rational set.|Cero equivale a 0/1 y −4 a −4/1. Los dos, junto con 3/5, son racionales.']
    ],
    model:'Use three nesting bowls. Place a 2 card in the smallest bowl and ask which larger bowls now contain it. Sort −3 and 0.5 before drawing the circles.|Usa tres tazones encajados. Coloca el 2 en el menor y pregunta qué tazones más grandes lo contienen. Clasifica −3 y 0.5 antes de dibujar los círculos.',
    task:'Draw nested circles for the cards 0, −8, 12/3, −1/2, 0.6 and 9. Count all cards inside each circle, including the smaller circles. Explain where 12/3 belongs.|Dibuja círculos anidados para las tarjetas 0, −8, 12/3, −1/2, 0.6 y 9. Cuenta todas las tarjetas dentro de cada círculo, incluidos los círculos menores. Explica dónde va 12/3.',
    fields:[['Whole numbers|Enteros no negativos',3],['Integers|Enteros',4],['Rationals|Racionales',6]],
    why:'The cards 0, 12/3 = 4 and 9 are whole numbers. Include −8 for four integers, then −1/2 and 0.6 = 3/5 for six rational numbers.|Las tarjetas 0, 12/3 = 4 y 9 son enteros no negativos. Con −8 hay cuatro enteros. Al incluir −1/2 y 0.6 = 3/5 hay seis racionales.',
    rubric:'Ask the learner to trace each circle around all its members. If 12/3 was left outside the integers, ask what number times three equals twelve.|Pide que repase cada círculo rodeando a todos sus miembros. Si dejó 12/3 fuera de los enteros, pregunta qué número por tres da doce.'
  },
  '6.2B': {
    short:'Reflect across zero|Refleja respecto al cero',
    terms:[
      ['Opposites|Opuestos','Numbers whose sum is zero. They are the same distance from zero.|Números cuya suma es cero. Están a la misma distancia del cero.'],
      ['Absolute value|Valor absoluto','Distance from a number to zero on a number line.|Distancia de un número al cero en la recta numérica.']
    ],
    cues:[
      'Mark a trail with the ranger station at zero. West is negative and east is positive.|Marca un sendero con la estación de guardabosques en cero. Al oeste los números son negativos y al este son positivos.',
      'Reflect a marker across zero. Its direction changes but its distance from the station stays the same.|Refleja una marca respecto al cero. Cambia de dirección pero conserva su distancia a la estación.',
      'Find each opposite and each distance in kilometers. What happens at the station itself?|Halla cada opuesto y cada distancia en kilómetros. ¿Qué ocurre en la estación misma?'
    ],
    board:[['Position (km)|Posición (km)','Opposite (km)|Opuesto (km)','Distance to 0 (km)|Distancia al 0 (km)'],['−3','3','3'],['2.5','?','?'],['−4.5','?','?'],['0','?','?']],
    build:[['Opposite of 2.5|Opuesto de 2.5',-2.5],['Distance from 2.5 to 0|Distancia de 2.5 al 0',2.5],['Opposite of −4.5|Opuesto de −4.5',4.5],['Distance from −4.5 to 0|Distancia de −4.5 al 0',4.5],['Opposite of 0|Opuesto de 0',0],['Distance from 0 to 0|Distancia de 0 al 0',0]],
    reason:['Why is the opposite of 2.5 negative while its absolute value is positive?|¿Por qué el opuesto de 2.5 es negativo y su valor absoluto es positivo?', 'The opposite is west of zero. Distance has no direction.|El opuesto está al oeste del cero. La distancia no tiene dirección.', 'Every opposite is negative.|Todo opuesto es negativo.', 'A negative position gives a negative distance.|Una posición negativa da una distancia negativa.', 'Which column answers “how far” rather than “where”?|¿Qué columna indica la distancia y cuál indica la ubicación?', 'The reflected position is −2.5 km. Both markers are 2.5 km from the station.|La posición reflejada es −2.5 km. Ambas marcas distan 2.5 km de la estación.'],
    warmups:[
      ['What number adds to negative nine to make zero?|¿Qué número sumado a nueve negativo da cero?', '9','−9','0','Think of steps that bring you back to zero.|Piensa en los pasos que te devuelven al cero.', 'Nine steps to the right undo nine steps to the left.|Nueve pasos a la derecha deshacen nueve pasos a la izquierda.'],
      ['Which two distinct numbers have absolute value one half?|¿Qué dos números distintos tienen valor absoluto de un medio?', '−0.5, 0.5','−2, 2','0, 0.5','Start at zero and travel half a unit in each direction.|Parte del cero y avanza media unidad en cada dirección.', 'Both positions are half a unit from zero.|Ambas posiciones están a media unidad del cero.']
    ],
    checks:[
      ['What is the opposite of negative six, and what are the absolute values of the two numbers?|¿Cuál es el opuesto de menos seis y cuáles son los valores absolutos de ambos números?', '6 → 6, 6','6 → −6, 6','−6 → 6, 6','Reflect the point across zero. Check the scale to measure the distance in units.|Refleja el punto respecto al cero. Revisa la escala para medir la distancia en unidades.', 'The opposite of −6 is 6. Both points are six units from zero. On a scale marked in half units, that distance spans twelve intervals.|El opuesto de −6 es 6. Ambos puntos están a seis unidades del cero. En una escala de media unidad por intervalo, esa distancia abarca doce intervalos.'],
      ['Which statement explains the mark at zero?|¿Qué enunciado explica la marca en el cero?', 'Its opposite and absolute value are both zero.|Su opuesto y su valor absoluto son cero.', 'It has no opposite.|No tiene opuesto.', 'It is six units from itself.|Está a seis unidades de sí mismo.', 'Fold the number line at zero and see where zero lands.|Dobla la recta en el cero y observa dónde queda el cero.', 'Zero plus zero is zero. It takes no steps to get from zero to itself.|Cero más cero da cero. No se necesita ningún paso para ir del cero al mismo punto.']
    ],
    model:'Draw the trail in half-kilometer intervals. Fold at the station to pair markers. Ask why the sign can change without changing the distance.|Dibuja el sendero en intervalos de medio kilómetro. Dobla en la estación para emparejar marcas. Pregunta por qué puede cambiar el signo sin cambiar la distancia.',
    task:'A robot is at −3.25 meters on a line. A second robot stands at the opposite position. Draw both robots. Give the second position, the distance of each from zero and the distance between them.|Un robot está en −3.25 metros en una recta. Otro ocupa la posición opuesta. Dibuja ambos. Indica la segunda posición, la distancia de cada uno al cero y la distancia entre ellos.',
    fields:[['Second position (m)|Segunda posición (m)',3.25],['Distance of each to zero (m)|Distancia de cada uno al cero (m)',3.25],['Distance between robots (m)|Distancia entre robots (m)',6.5]],
    why:'The second position is 3.25 m. The path between robots crosses zero and covers 3.25 + 3.25 = 6.5 meters.|La segunda posición es 3.25 m. El trayecto entre robots pasa por cero y mide 3.25 + 3.25 = 6.5 metros.',
    rubric:'Check for equal intervals. A total distance of zero may come from adding positions. Ask the learner to trace both legs of the trip.|Comprueba que los intervalos sean iguales. Una distancia total de cero puede resultar de sumar posiciones. Pide que recorra ambos tramos.'
  },
  '6.2C': {
    short:'Locate the ticks|Ubica las marcas',
    terms:[
      ['Interval|Intervalo','The space between two marks on a number line.|El espacio entre dos marcas de una recta numérica.'],
      ['Ascending order|Orden ascendente','A list starting with the least value and moving toward the greatest.|Lista que empieza con el valor menor y avanza hacia el mayor.']
    ],
    cues:[
      'Draw a number line from negative one to one. Make eight equal intervals on each side of zero.|Dibuja una recta del menos uno al uno. Marca ocho intervalos iguales a cada lado del cero.',
      'Every move to the right adds one eighth. Count intervals from zero, not the marks themselves.|Cada paso a la derecha suma un octavo. Cuenta los intervalos desde el cero sin contar la marca inicial.',
      'Write each position as a decimal. Read the line from left to right and compare the negative values.|Escribe cada posición en forma decimal. Lee de izquierda a derecha y compara los valores negativos.'
    ],
    board:[['From 0|Desde el 0','Intervals of 1/8|Intervalos de 1/8','Position|Posición'],['Left|Izquierda','4','−0.5'],['Left|Izquierda','7','?'],['Left|Izquierda','2','?'],['Right|Derecha','3','?']],
    build:[['Seven left|Siete a la izquierda',-0.875],['Two left|Dos a la izquierda',-0.25],['Three right|Tres a la derecha',0.375]],
    reason:['Which negative point in the table is least, and why?|¿Qué punto negativo de la tabla es el menor y por qué?', '−7/8 lies farthest left.|−7/8 queda más a la izquierda.', '−2/8 lies closest to zero.|−2/8 queda más cerca del cero.', '−4/8 is halfway to −1.|−4/8 está a medio camino hacia −1.', 'Values increase as you move right.|Los valores aumentan al avanzar hacia la derecha.', 'Seven eighths to the left of zero is farther left than four or two eighths.|Siete octavos a la izquierda del cero quedan más a la izquierda que cuatro o dos octavos.'],
    warmups:[
      ['What decimal is halfway between negative one and zero?|¿Qué decimal está a medio camino entre menos uno y cero?', '−0.5','0.5','−1.5','The point must be to the left of zero but right of negative one.|El punto debe quedar a la izquierda del cero y a la derecha del menos uno.', 'Two half-unit moves cover the unit from −1 to 0.|Dos pasos de media unidad cubren el tramo de −1 a 0.'],
      ['Which point is to the right of negative one fourth?|¿Qué punto está a la derecha de menos un cuarto?', '−0.2','−0.3','−0.4','Rewrite a fourth in hundredths.|Expresa un cuarto en centésimos.', 'Since −0.2 = −0.20 and −1/4 = −0.25, the larger number is −0.2.|Como −0.2 = −0.20 y −1/4 = −0.25, el mayor es −0.2.']
    ],
    checks:[
      ['Which list follows the number line from left to right?|¿Qué lista sigue la recta de izquierda a derecha?', '−1, −3/4, −0.6, 0.5','−1, −0.6, −3/4, 0.5','0.5, −0.6, −3/4, −1','Place zero first to separate the signs. Compare the positions on each side.|Ubica primero el cero para separar los signos. Compara las posiciones a cada lado.', 'The three negative points come before 0.5. The point −1 lies farthest left, followed by −0.75 and −0.6.|Los tres puntos negativos van antes de 0.5. El −1 queda más a la izquierda, seguido de −0.75 y −0.6.'],
      ['How far and in what direction is negative three fourths from negative six tenths?|¿A qué distancia y en qué dirección queda menos tres cuartos con respecto a menos seis décimos?', '0.15 left|0.15 a la izquierda','0.15 right|0.15 a la derecha','1.35 left|1.35 a la izquierda','Use hundredths for both points and count the gap.|Usa centésimos para ambos puntos y mide la separación.', 'Moving left 0.15 from −0.60 reaches −0.75, the same as −3/4.|Al avanzar 0.15 a la izquierda desde −0.60 se llega a −0.75, que equivale a −3/4.']
    ],
    model:'Bisect a paper strip three times to show eighths of one unit. Use a matching strip to the left of zero and label corresponding points with opposite signs.|Dobla una tira por la mitad tres veces para mostrar octavos de una unidad. Usa otra igual a la izquierda del cero y marca los puntos correspondientes con signos opuestos.',
    task:'Plot −1.2, −7/8, 1/4 and −0.9 on a number line. Enter the four positions from least to greatest. Explain the gap between the closest two points.|Ubica −1.2, −7/8, 1/4 y −0.9 en una recta numérica. Escribe las cuatro posiciones de menor a mayor. Explica la separación entre los dos puntos más cercanos.',
    fields:[['Least|Menor',-1.2],['Second|Segundo',-0.9],['Third|Tercero',-0.875],['Greatest|Mayor',0.25]],
    why:'Read −1.2, −0.900, −0.875 and 0.25. The gap between −0.900 and −0.875 is 25 thousandths.|Se leen −1.2, −0.900, −0.875 y 0.25. Entre −0.900 y −0.875 hay 25 milésimos.',
    rubric:'If −0.875 appears before −0.9, ask which lies farther left of zero. Check that the slight difference is shown on a consistent scale.|Si coloca −0.875 antes de −0.9, pregunta cuál queda más a la izquierda del cero. Revisa que la escala muestre la pequeña diferencia.'
  },
  '6.2D': {
    short:'Order the readings|Ordena las lecturas',
    terms:[
      ['Reference level|Nivel de referencia','A level chosen to mean zero when measuring positions.|Nivel elegido como cero para medir posiciones.'],
      ['Elevation|Elevación','Vertical position measured relative to a reference level.|Posición vertical medida con respecto a un nivel de referencia.']
    ],
    cues:[
      'Scientists compare water levels with a painted zero mark on a pier. Readings below the mark are negative.|Unos científicos comparan el nivel del agua con el cero pintado en un muelle. Las lecturas inferiores son negativas.',
      'Change fractions to decimals so the readings use the same form. Keep the sign on each reading.|Convierte las fracciones en decimales para comparar las lecturas en la misma forma. Conserva el signo de cada una.',
      'Complete each row from lowest to highest in meters. Explain which reading in each row is closest to zero.|Completa cada fila de menor a mayor en metros. Explica qué lectura de cada fila está más cerca del cero.'
    ],
    board:[['Readings (m)|Lecturas (m)','Lowest|Menor','Middle|Intermedia','Highest|Mayor'],['−1/2, 0.2, −0.8','?','?','?'],['3/4, −0.2, 0.65','?','?','?']],
    build:[['First row, lowest|Fila 1, menor',-0.8],['First row, middle|Fila 1, intermedia',-0.5],['First row, highest|Fila 1, mayor',0.2],['Second row, lowest|Fila 2, menor',-0.2],['Second row, middle|Fila 2, intermedia',0.65],['Second row, highest|Fila 2, mayor',0.75]],
    reason:['Why is negative eight tenths below negative one half?|¿Por qué menos ocho décimos está por debajo de menos un medio?', 'It lies 0.3 m below the other reading.|Queda 0.3 m por debajo de la otra lectura.', 'It is closer to the zero mark.|Está más cerca de la marca del cero.', 'Eight is less than five.|Ocho es menor que cinco.', 'Write both as negative tenths.|Escribe ambos como décimos negativos.', 'One half is five tenths. Going down eight tenths takes you three tenths lower.|Un medio equivale a cinco décimos. Al bajar ocho décimos llegas tres décimos más abajo.'],
    warmups:[
      ['Which temperature is warmest in degrees Celsius?|¿Cuál es la temperatura más cálida en grados Celsius?', '−0.1','−1','−1.1','Imagine the liquid rising in a thermometer.|Imagina que el líquido sube en un termómetro.', '−0.1 is nearest zero among these negative temperatures.|−0.1 es la temperatura negativa más cercana a cero entre estas opciones.'],
      ['Which change represents the largest loss in a game?|¿Qué cambio representa la mayor pérdida en un juego?', '−2.25','−2','1/2','Separate gains from losses, then compare their sizes.|Separa las ganancias de las pérdidas y compara sus magnitudes.', 'The change −2.25 removes a quarter point more than −2.|El cambio de −2.25 quita un cuarto de punto más que el de −2.']
    ],
    checks:[
      ['Which order goes from the deepest diver to the shallowest in meters?|¿Qué orden va del buzo más profundo al menos profundo en metros?', '−5/2, −2.4, −1, −0.8','−2.4, −5/2, −1, −0.8','−0.8, −1, −2.4, −5/2','Use the surface as zero. Start farthest below it.|Usa la superficie como cero. Empieza por el buzo que está más abajo.', 'The lowest position is −2.5 m. From there, rise to −2.4, −1 and −0.8 m.|La posición más baja es −2.5 m. De allí se sube a −2.4, −1 y −0.8 m.'],
      ['Which two divers are closest in height?|¿Qué dos buzos tienen las alturas más cercanas?', '−5/2 m, −2.4 m','−1 m, −0.8 m','−2.4 m, −1 m','Compare gaps between consecutive positions.|Compara las separaciones entre posiciones consecutivas.', 'The gaps are 0.1 m, 1.4 m and 0.2 m. The deepest two are closest in height.|Las separaciones son 0.1 m, 1.4 m y 0.2 m. Los dos más profundos tienen la menor diferencia de altura.']
    ],
    model:'Draw a pier scale with zero above the middle. Place each water reading on the vertical line. Ask how the order of the two negative readings in the first row would change if their signs were dropped.|Dibuja una escala en el muelle con el cero arriba del centro. Ubica las lecturas en la recta vertical. Pregunta cómo cambiaría el orden de las dos lecturas negativas de la primera fila si se ignoraran los signos.',
    task:'A drone records heights of −1/4, 0.6, −0.4 and 3/4 meter relative to a platform. List them from highest to lowest. Draw a height scale and explain where the platform belongs.|Un dron registra alturas de −1/4, 0.6, −0.4 y 3/4 de metro respecto a una plataforma. Ordénalas de mayor a menor. Dibuja una escala y explica dónde queda la plataforma.',
    fields:[['Highest (m)|Mayor (m)',0.75],['Second (m)|Segunda (m)',0.6],['Third (m)|Tercera (m)',-0.25],['Lowest (m)|Menor (m)',-0.4]],
    why:'Three fourths is 0.75 and negative one fourth is −0.25. Descend from 0.75 to 0.6, past the platform at zero, then to −0.25 and −0.4.|Tres cuartos son 0.75 y menos un cuarto es −0.25. Baja de 0.75 a 0.6, pasa por la plataforma en cero y sigue a −0.25 y −0.4.',
    rubric:'Look for descending order on both sides of zero. If the two negative heights are reversed, ask which drone position would take longer to reach the platform at the same speed.|Verifica el orden descendente a ambos lados del cero. Si invierte las alturas negativas, pregunta desde cuál se tardaría más en llegar a la plataforma a igual velocidad.'
  }
};

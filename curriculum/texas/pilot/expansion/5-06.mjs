export default {
  '5.8A': {
    short:'Locate the axes|Ubica los ejes',
    terms:[
      ['Origin|Origen','The point where the horizontal and vertical axes cross. Both coordinates are zero.|Punto donde se cruzan los ejes horizontal y vertical. Ambas coordenadas valen cero.'],
      ['Perpendicular axes|Ejes perpendiculares','Number lines that meet at a right angle to form a coordinate grid.|Rectas numéricas que se cruzan en ángulo recto y forman una cuadrícula de coordenadas.']
    ],
    cues:[
      'Draw a horizontal axis and a vertical axis meeting at a right angle. Start where both read zero.|Dibuja un eje horizontal y otro vertical que se crucen en ángulo recto. Empieza donde los dos marcan cero.',
      'A robot travels four units right along the horizontal axis. It then moves three units up without moving sideways.|Un robot avanza cuatro unidades a la derecha sobre el eje horizontal. Después sube tres unidades sin moverse a los lados.',
      'Enter the point after each move. Which coordinate stays fixed when the robot moves straight up?|Anota el punto después de cada movimiento. ¿Qué coordenada se mantiene fija cuando el robot sube en línea recta?'
    ],
    board:[
      ['x · horizontal','y · vertical'],['0','0'],['?','0'],['?','?']
    ],
    build:[['Horizontal position after moving right|Posición horizontal después de ir a la derecha',4],['Final horizontal position|Posición horizontal final',4],['Final vertical position|Posición vertical final',3]],
    reason:['Why do the last two points have the same first coordinate?|¿Por qué tienen los dos últimos puntos la misma primera coordenada?',
      'Moving straight up changes only the vertical coordinate.|Al subir en línea recta solo cambia la coordenada vertical.',
      'The robot returns to the origin.|El robot vuelve al origen.',
      'The first coordinate measures height.|La primera coordenada mide la altura.',
      'Trace a vertical line through the second point.|Traza una recta vertical que pase por el segundo punto.',
      'Both points lie four units to the right of the vertical axis. Only the second coordinate changes from 0 to 3.|Ambos puntos están cuatro unidades a la derecha del eje vertical. Solo cambia la segunda coordenada, de 0 a 3.'],
    warmups:[
      ['Which pair names the origin?|¿Qué par nombra el origen?',
        '(0, 0)','(1, 0)','(0, 1)',
        'At the starting point you have moved neither right nor up.|En el punto inicial no has avanzado a la derecha ni hacia arriba.',
        'The two axes cross where both coordinates are zero.|Los dos ejes se cruzan donde ambas coordenadas son cero.'],
      ['Which point is on the horizontal axis and five units right of the origin?|¿Qué punto se encuentra en el eje horizontal a cinco unidades a la derecha del origen?',
        '(5, 0)','(0, 5)','(5, 5)',
        'On the horizontal axis the height is zero.|En el eje horizontal la altura es cero.',
        'The first coordinate is 5 and the vertical coordinate is 0.|La primera coordenada es 5 y la vertical es 0.']
    ],
    checks:[
      ['Where and how do the axes meet?|¿Dónde y cómo se cruzan los ejes?',
        'At (0, 0) at 90°|En (0, 0) a 90°','At (1, 1) at 90°|En (1, 1) a 90°','At (0, 0) at 180°|En (0, 0) a 180°',
        'Locate the common zero and think of the corner of a square.|Ubica el cero común y piensa en la esquina de un cuadrado.',
        'The axes meet at the origin and form four right angles, each measuring 90 degrees.|Los ejes se cruzan en el origen y forman cuatro ángulos rectos de 90 grados cada uno.'],
      ['What do the coordinates of the given point tell you to do from the origin?|¿Qué indican las coordenadas del punto dado que hagas desde el origen?',
        'Move 5 right and 2 up.|Avanza 5 a la derecha y 2 hacia arriba.',
        'Move 2 right and 5 up.|Avanza 2 a la derecha y 5 hacia arriba.',
        'Move 5 right and 2 farther right.|Avanza 5 a la derecha y luego 2 más a la derecha.',
        'Read the horizontal coordinate before the vertical coordinate.|Lee la coordenada horizontal antes de la vertical.',
        'In (5, 2), x = 5 gives horizontal distance to the right and y = 2 gives vertical distance up.|En (5, 2), x = 5 da la distancia horizontal a la derecha e y = 2 da la distancia vertical hacia arriba.']
    ],
    model:'Use the corner of a sheet as a right-angle guide. Label both axes and place a token at the origin. Have a partner read both coordinates after each move.|Usa la esquina de una hoja como guía de ángulo recto. Rotula ambos ejes y coloca una ficha en el origen. Pide a un compañero que lea ambas coordenadas después de cada movimiento.',
    task:'Sketch and label the axes. A drone starts at the origin, travels seven units right and then four up. Write the angle between the axes and the final ordered pair. Explain the role of each coordinate.|Dibuja y rotula los ejes. Un dron parte del origen, avanza siete unidades a la derecha y luego sube cuatro. Escribe el ángulo entre los ejes y el par ordenado final. Explica la función de cada coordenada.',
    fields:[['Angle in degrees|Ángulo en grados',90],['Final x coordinate|Coordenada x final',7],['Final y coordinate|Coordenada y final',4]],
    why:'The axes cross at a right angle of 90 degrees. The drone moves from (0, 0) to (7, 0) and then to (7, 4).|Los ejes se cruzan formando un ángulo recto de 90 grados. El dron pasa de (0, 0) a (7, 0) y luego a (7, 4).',
    rubric:'Look for axes labeled x and y and a zero at their intersection. If the pair is reversed, ask which distance is measured along the horizontal axis.|Busca los ejes rotulados con x e y y un cero en su intersección. Si el par está invertido, pregunta qué distancia se mide sobre el eje horizontal.'
  },
  '5.8B': {
    short:'Plot a pair in order|Ubica un par ordenado',
    terms:[
      ['Ordered pair|Par ordenado','Two coordinates written in order. The first locates a point horizontally and the second vertically.|Dos coordenadas escritas en orden. La primera sitúa el punto horizontalmente y la segunda verticalmente.'],
      ['First quadrant|Primer cuadrante','The region to the right of the vertical axis and above the horizontal axis. Both coordinates are positive.|Región a la derecha del eje vertical y por encima del horizontal. Ambas coordenadas son positivas.']
    ],
    cues:[
      'A map has one unit per square. The fountain is three squares right and seven up from the origin.|Un mapa tiene una unidad por cuadro. La fuente está tres cuadros a la derecha y siete arriba del origen.',
      'The gate is seven squares right and three up from the origin. Start over at the origin to plot it.|La puerta está siete cuadros a la derecha y tres arriba del origen. Vuelve al origen para ubicarla.',
      'Record the fountain first, then the gate. Describe how to tell a partner which point is higher.|Anota primero la fuente y después la puerta. Explica a un compañero cómo saber qué punto está más alto.'
    ],
    board:[
      ['x · right|x · derecha','y · up|y · arriba'],['?','?'],['?','?']
    ],
    build:[['Fountain x|Fuente, x',3],['Fountain y|Fuente, y',7],['Gate x|Puerta, x',7],['Gate y|Puerta, y',3]],
    reason:['Why is the fountain higher even though the gate is farther right?|¿Por qué está más alta la fuente aunque la puerta queda más a la derecha?',
      'The fountain has the larger second coordinate.|La fuente tiene la segunda coordenada mayor.',
      'The fountain has the larger first coordinate.|La fuente tiene la primera coordenada mayor.',
      'The sum of the coordinates gives the height.|La suma de las coordenadas da la altura.',
      'Compare each point with the horizontal axis.|Compara cada punto con el eje horizontal.',
      'The fountain is 7 units up and the gate is 3 units up. The difference in height is 4 units.|La fuente está a 7 unidades de altura y la puerta a 3. La diferencia de altura es de 4 unidades.'],
    warmups:[
      ['Which point lies inside the first quadrant, away from the axes?|¿Qué punto está dentro del primer cuadrante, separado de los ejes?',
        '(1, 4)','(0, 4)','(1, 0)',
        'Both distances from the axes must be positive.|Ambas distancias a los ejes deben ser positivas.',
        '(1, 4) is right of the vertical axis and above the horizontal axis. Each other point lies on an axis.|(1, 4) queda a la derecha del eje vertical y encima del horizontal. Los otros puntos están sobre algún eje.'],
      ['Two points share a vertical grid line. The first is at (4, 3). Which could be the other?|Dos puntos están en la misma línea vertical de la cuadrícula. El primero está en (4, 3). ¿Cuál podría ser el otro?',
        '(4, 8)','(8, 3)','(3, 4)',
        'Moving vertically keeps the horizontal distance fixed.|Al moverte verticalmente se mantiene fija la distancia horizontal.',
        'Both points must have first coordinate 4. The second coordinate can change.|Ambos puntos deben tener 4 como primera coordenada. La segunda puede cambiar.']
    ],
    checks:[
      ['How should a partner plot the first point from the origin?|¿Cómo debe ubicar un compañero el primer punto desde el origen?',
        'Go 2 right and 6 up.|Avanza 2 a la derecha y 6 hacia arriba.',
        'Go 6 right and 2 up.|Avanza 6 a la derecha y 2 hacia arriba.',
        'Go 2 right and 6 more right.|Avanza 2 a la derecha y 6 más a la derecha.',
        'Follow the first number along the horizontal axis.|Sigue el primer número sobre el eje horizontal.',
        'In (2, 6) the horizontal distance is 2 and the vertical distance is 6.|En (2, 6) la distancia horizontal es 2 y la vertical es 6.'],
      ['Which directions plot the second point correctly when starting again at the origin?|¿Qué instrucciones ubican bien el segundo punto al empezar de nuevo en el origen?',
        'Go 6 right and 2 up.|Avanza 6 a la derecha y 2 hacia arriba.',
        'Go 8 right and 8 up.|Avanza 8 a la derecha y 8 hacia arriba.',
        'Go 2 right and 6 up.|Avanza 2 a la derecha y 6 hacia arriba.',
        'Compare the second pair with the first. Which number now comes first?|Compara el segundo par con el primero. ¿Qué número aparece ahora primero?',
        'For (6, 2), the two distances have traded roles. Adding the new moves to the first point would lead to (8, 8).|Para (6, 2), las dos distancias intercambiaron funciones. Sumar los movimientos nuevos al primer punto llevaría a (8, 8).']
    ],
    model:'Have one learner describe a route and another plot it without seeing the written pair. Ask them to reset at the origin and reverse the two coordinates.|Pide que un estudiante describa el recorrido y otro lo marque sin ver el par escrito. Pide que vuelvan al origen e intercambien las dos coordenadas.',
    task:'Plot a flag at five units right and eight up from the origin. Place a second flag at the point formed by switching the coordinates. Explain how far right and how far up each flag is. Find the vertical distance between their heights.|Ubica una bandera cinco unidades a la derecha y ocho arriba del origen. Coloca otra al intercambiar las coordenadas. Explica cuánto avanzas a la derecha y hacia arriba para cada una. Halla la diferencia de altura entre ellas.',
    fields:[['First flag x|Primera bandera, x',5],['First flag y|Primera bandera, y',8],['Second flag x|Segunda bandera, x',8],['Second flag y|Segunda bandera, y',5],['Height difference|Diferencia de altura',3]],
    why:'The flags are at (5, 8) and (8, 5). Their heights are 8 and 5 units above the horizontal axis, a difference of 3 units.|Las banderas están en (5, 8) y (8, 5). Sus alturas sobre el eje horizontal son 8 y 5 unidades, una diferencia de 3 unidades.',
    rubric:'Check that both points use the same origin. If the second flag is at (13, 13), ask where the learner started the second route.|Comprueba que ambos puntos usen el mismo origen. Si la segunda bandera está en (13, 13), pregunta dónde empezó el segundo recorrido.'
  },
  '5.8C': {
    short:'Plot a real pattern|Grafica una situación',
    terms:[
      ['Input|Entrada','A starting quantity we choose or count, shown on the horizontal axis.|Cantidad inicial que elegimos o contamos y mostramos en el eje horizontal.'],
      ['Output|Salida','The matching result for an input, shown on the vertical axis.|Resultado que corresponde a una entrada y se muestra en el eje vertical.']
    ],
    cues:[
      'In a ring toss game each successful throw earns three points. Record successful throws on the horizontal axis.|En un juego de aros, cada acierto vale tres puntos. Anota los aciertos en el eje horizontal.',
      'For each number of successful throws, count groups of three. Plot the matching score on the vertical scale.|Para cada cantidad de aciertos, cuenta grupos de tres. Usa la escala vertical para ubicar el puntaje correspondiente.',
      'Fill the missing scores. Explain the last point and why the gap from two to four throws matters.|Completa los puntajes que faltan. Explica el último punto y por qué importa el salto de dos a cuatro aciertos.'
    ],
    board:[
      ['x · hits|x · aciertos','y · points|y · puntos'],['1','3'],['2','?'],['4','?'],['5','?']
    ],
    build:[['Points for 2 hits|Puntos por 2 aciertos',6],['Points for 4 hits|Puntos por 4 aciertos',12],['Points for 5 hits|Puntos por 5 aciertos',15]],
    reason:['Why does the score rise by six points between the second and third rows?|¿Por qué aumenta seis puntos el puntaje entre la segunda y la tercera fila?',
      'The number of hits rises by two, at three points each.|Hay dos aciertos más, de tres puntos cada uno.',
      'Each hit is now worth six points.|Cada acierto ahora vale seis puntos.',
      'The score always rises by six from one row to the next.|El puntaje siempre aumenta seis de una fila a otra.',
      'Compare the two horizontal coordinates before comparing scores.|Compara las dos coordenadas horizontales antes de comparar puntajes.',
      'The change in hits is 4 − 2 = 2. Those two hits earn 2 × 3 = 6 points. The last point (5, 15) stands for 5 hits and 15 points.|El cambio en aciertos es 4 − 2 = 2. Esos dos aciertos valen 2 × 3 = 6 puntos. El último punto (5, 15) representa 5 aciertos y 15 puntos.'],
    warmups:[
      ['A table pairs three bikes with six wheels. If bikes are on the horizontal axis, which point represents that row?|Una tabla asocia tres bicicletas con seis ruedas. Si las bicicletas van en el eje horizontal, ¿qué punto representa esa fila?',
        '(3, 6)','(6, 3)','(3, 2)',
        'Read the horizontal quantity first and then the total wheels.|Lee primero la cantidad horizontal y después el total de ruedas.',
        'The ordered pair is (bikes, wheels). Three bikes have six wheels in all.|El par ordenado es (bicicletas, ruedas). Tres bicicletas tienen seis ruedas en total.'],
      ['A vertical axis is marked zero, two, four, six, eight. At which mark above zero would you plot a value of six?|Un eje vertical tiene marcas en cero, dos, cuatro, seis y ocho. ¿En qué marca por encima de cero ubicas el valor seis?',
        'Third|Tercera','Sixth|Sexta','Second|Segunda',
        'Check the amount represented by one interval.|Revisa la cantidad que representa un intervalo.',
        'Each interval represents 2 units. Three intervals above zero give 6.|Cada intervalo representa 2 unidades. Tres intervalos por encima de cero dan 6.']
    ],
    checks:[
      ['Which points match all three rows in the marble table?|¿Qué puntos corresponden a las tres filas de la tabla de canicas?',
        '(1, 4), (2, 8), (3, 12)','(4, 1), (8, 2), (12, 3)','(1, 4), (2, 5), (3, 6)',
        'The horizontal number counts bags. Multiply it by four for the vertical value.|El número horizontal cuenta bolsas. Multiplícalo por cuatro para obtener el valor vertical.',
        'One, two and three groups of four give 4, 8 and 12 marbles.|Uno, dos y tres grupos de cuatro dan 4, 8 y 12 canicas.'],
      ['What does the last point mean when both axes are labeled correctly?|¿Qué significa el último punto cuando ambos ejes están bien rotulados?',
        'Three bags contain twelve marbles in all.|Tres bolsas contienen doce canicas en total.',
        'Twelve bags contain three marbles in all.|Doce bolsas contienen tres canicas en total.',
        'Each of three bags contains twelve marbles.|Cada una de tres bolsas contiene doce canicas.',
        'Which quantity is measured by the second coordinate?|¿Qué cantidad mide la segunda coordenada?',
        'The point (3, 12) pairs a count of 3 bags with a total of 12 marbles. There are still 4 per bag.|El punto (3, 12) asocia 3 bolsas con un total de 12 canicas. Sigue habiendo 4 por bolsa.']
    ],
    model:'Draw axes for hits and points. Keep an empty grid column for the omitted input of three. Ask what a point there would mean and how it helps explain the jump to four.|Traza ejes para aciertos y puntos. Deja una columna libre para la entrada omitida de tres. Pregunta qué significaría un punto allí y cómo explicaría el salto a cuatro.',
    task:'Each packet holds five seeds. Make a table for one, three and four packets. Plot the points with packets on the horizontal axis. Record the three totals and explain the last point in a sentence.|Cada sobre contiene cinco semillas. Haz una tabla para uno, tres y cuatro sobres. Marca los puntos con los sobres en el eje horizontal. Anota los tres totales y explica el último punto en una oración.',
    fields:[['Seeds in 1 packet|Semillas en 1 sobre',5],['Seeds in 3 packets|Semillas en 3 sobres',15],['Seeds in 4 packets|Semillas en 4 sobres',20]],
    why:'Multiply the packet count by 5. The points are (1, 5), (3, 15) and (4, 20). The last point means four packets contain twenty seeds.|Multiplica el número de sobres por 5. Los puntos son (1, 5), (3, 15) y (4, 20). El último punto significa que cuatro sobres contienen veinte semillas.',
    rubric:'Inspect equal spacing of the horizontal scale. A jump from one to three packets covers twice the distance from three to four. Ask what the unused location at two represents.|Revisa el espaciado uniforme de la escala horizontal. El salto de uno a tres sobres cubre el doble de la distancia de tres a cuatro. Pregunta qué representa la posición sin usar en dos.'
  },
  '5.4C': {
    short:'Graph two rules|Grafica dos reglas',
    terms:[
      ['Rule|Regla','An instruction that turns each input into its matching output.|Instrucción que convierte cada entrada en la salida que le corresponde.'],
      ['Coordinate graph|Gráfica de coordenadas','A display where the two coordinates of each point connect an input and its output.|Representación en que las coordenadas de cada punto relacionan una entrada con su salida.']
    ],
    cues:[
      'Use the same inputs for two patterns. The first doubles the input. The second adds two to the input.|Usa las mismas entradas en dos patrones. El primero duplica la entrada. El segundo suma dos a la entrada.',
      'For each rule, keep the input as the first coordinate. Use the output as the second coordinate.|Para cada regla, conserva la entrada como primera coordenada. Usa la salida como segunda coordenada.',
      'Record both outputs and graph the pairs. Where do the two rules give the same point?|Anota ambas salidas y grafica los pares. ¿Dónde dan las dos reglas el mismo punto?'
    ],
    board:[
      ['x','y = 2 × x','y = x + 2'],['1','?','?'],['2','?','?'],['4','?','?']
    ],
    build:[['Double 1|Doble de 1',2],['Add 2 to 1|Suma 2 a 1',3],['Double 2|Doble de 2',4],['Add 2 to 2|Suma 2 a 2',4],['Double 4|Doble de 4',8],['Add 2 to 4|Suma 2 a 4',6]],
    reason:['Which point belongs to both rules?|¿Qué punto pertenece a ambas reglas?',
      '(2, 4)','(1, 2)','(4, 6)',
      'Look for a row with the same output in both columns.|Busca una fila con la misma salida en ambas columnas.',
      'At input 2, both 2 × 2 and 2 + 2 equal 4. At input 4, doubling gives 8 while adding two gives 6.|Con entrada 2, tanto 2 × 2 como 2 + 2 dan 4. Con entrada 4, duplicar da 8 y sumar dos da 6.'],
    warmups:[
      ['A rule triples the input. Which point belongs to it?|Una regla triplica la entrada. ¿Qué punto le corresponde?',
        '(4, 12)','(4, 7)','(12, 4)',
        'Multiply the first coordinate by three.|Multiplica la primera coordenada por tres.',
        '3 × 4 = 12. The output is the second coordinate.|3 × 4 = 12. La salida es la segunda coordenada.'],
      ['For the rule that adds five, what input gives an output of nine?|Con la regla que suma cinco, ¿qué entrada da una salida de nueve?',
        '4','14','5','Undo the addition by subtracting five from the output.|Deshaz la suma restando cinco de la salida.',
        '9 − 5 = 4. The point (4, 9) fits the rule.|9 − 5 = 4. El punto (4, 9) cumple la regla.']
    ],
    checks:[
      ['Which three points should carry the label for three times the input?|¿Qué tres puntos deben llevar la etiqueta de tres veces la entrada?',
        '(1, 3), (2, 6), (3, 9)','(1, 4), (2, 5), (3, 6)','(3, 1), (6, 2), (9, 3)',
        'Check whether the second coordinate is three times the first in every pair.|Revisa si la segunda coordenada es tres veces la primera en cada par.',
        'The products 3 × 1, 3 × 2 and 3 × 3 are 3, 6 and 9. Each input stays first.|Los productos 3 × 1, 3 × 2 y 3 × 3 son 3, 6 y 9. Cada entrada sigue primero.'],
      ['Which points show the rule that adds three? How do they rise?|¿Qué puntos muestran la regla que suma tres? ¿Cómo suben?',
        '(1, 4), (2, 5), (3, 6), up 1 each step|(1, 4), (2, 5), (3, 6), suben 1 por paso',
        '(1, 3), (2, 6), (3, 9), up 3 each step|(1, 3), (2, 6), (3, 9), suben 3 por paso',
        '(1, 3), (2, 4), (3, 5), up 1 each step|(1, 3), (2, 4), (3, 5), suben 1 por paso',
        'Add three to each input, including the first one.|Suma tres a cada entrada, incluida la primera.',
        'Each output is three more than its own input. As the input rises by one, the output rises by one as well.|Cada salida supera en tres a su propia entrada. Cuando la entrada aumenta uno, la salida también aumenta uno.']
    ],
    model:'Plot the two rules with different symbols. At the shared point, draw one symbol around the other. Ask why one common point does not make the two rules identical.|Grafica las dos reglas con símbolos distintos. En el punto común, dibuja un símbolo alrededor del otro. Pregunta por qué un punto en común no hace idénticas las dos reglas.',
    task:'Make a table for inputs one, two and three. Rule A multiplies by four. Rule B adds four. Plot both sets on one grid with different symbols. Explain which rule gives the larger result at input three.|Haz una tabla para las entradas uno, dos y tres. La regla A multiplica por cuatro. La regla B suma cuatro. Grafica ambos conjuntos en una cuadrícula con distintos símbolos. Explica qué regla da el resultado mayor con entrada tres.',
    fields:[['A at 1|A para 1',4],['B at 1|B para 1',5],['A at 2|A para 2',8],['B at 2|B para 2',6],['A at 3|A para 3',12],['B at 3|B para 3',7]],
    why:'Rule A gives (1, 4), (2, 8), (3, 12). Rule B gives (1, 5), (2, 6), (3, 7). At input 3, the product 12 exceeds the sum 7 by 5.|La regla A da (1, 4), (2, 8), (3, 12). La regla B da (1, 5), (2, 6), (3, 7). Con entrada 3, el producto 12 supera a la suma 7 por 5.',
    rubric:'Look for two labeled sets on the same scale. If rule B rises by four each time, ask whether four was added to each input or to the previous output.|Busca dos conjuntos identificados en la misma escala. Si la regla B sube cuatro cada vez, pregunta si se sumó cuatro a cada entrada o a la salida anterior.'
  },
  '5.4D': {
    short:'Find what stays constant|Busca lo que se mantiene',
    terms:[
      ['Additive pattern|Patrón aditivo','A rule that adds a fixed amount to each input. The difference between output and input stays the same.|Regla que suma una cantidad fija a cada entrada. La diferencia entre salida y entrada se mantiene.'],
      ['Multiplicative pattern|Patrón multiplicativo','A rule that multiplies each input by the same factor. For a nonzero input, divide output by input to find the factor.|Regla que multiplica cada entrada por el mismo factor. Si la entrada no es cero, divide la salida entre la entrada para hallar el factor.']
    ],
    cues:[
      'One machine adds a fixed number and another multiplies by a fixed number. Their labels have fallen off.|Una máquina suma un número fijo y otra multiplica por un número fijo. Se les cayeron las etiquetas.',
      'Use the first two rows to test each machine. Does the difference stay the same? Does the quotient stay the same?|Usa las dos primeras filas para probar cada máquina. ¿Se mantiene la diferencia? ¿Se mantiene el cociente?',
      'Predict the missing outputs and plot them. Describe how the two patterns rise when the input increases by one.|Predice las salidas que faltan y grafícalas. Describe cómo suben los dos patrones cuando la entrada aumenta uno.'
    ],
    board:[
      ['x','A','B'],['1','4','3'],['2','5','6'],['3','?','?'],['5','?','?']
    ],
    build:[['A at 3|A para 3',6],['B at 3|B para 3',9],['A at 5|A para 5',8],['B at 5|B para 5',15]],
    reason:['Which tests identify both machines?|¿Qué pruebas identifican ambas máquinas?',
      'A minus x is 3. B divided by x is 3.|A menos x da 3. B entre x da 3.',
      'A divided by x is 4. B minus x is 2.|A entre x da 4. B menos x da 2.',
      'Both machines add 3 to x.|Las dos máquinas suman 3 a x.',
      'A test must work for all rows, including the second.|La prueba debe funcionar en todas las filas, incluida la segunda.',
      'A = x + 3 rises one for each step right. B = 3 × x rises three for each step right. The first row alone cannot prove either rule.|A = x + 3 sube uno por cada paso a la derecha. B = 3 × x sube tres por cada paso a la derecha. La primera fila sola no basta para probar las reglas.'],
    warmups:[
      ['For the points (2, 8) and (5, 11), what is the constant difference between output and input?|En los puntos (2, 8) y (5, 11), ¿cuál es la diferencia constante entre salida y entrada?',
        '6','3','4',
        'Subtract within each pair, using the second number minus the first.|Resta dentro de cada par, tomando el segundo número menos el primero.',
        '8 − 2 = 6 and 11 − 5 = 6. The rule adds six.|8 − 2 = 6 y 11 − 5 = 6. La regla suma seis.'],
      ['A graph includes (1, 4), (2, 8) and (3, 12). Which rule fits all three points?|Una gráfica contiene (1, 4), (2, 8) y (3, 12). ¿Qué regla cumple los tres puntos?',
        'Multiply by 4.|Multiplicar por 4.','Add 3.|Sumar 3.','Add 4.|Sumar 4.',
        'Divide each output by its input.|Divide cada salida entre su entrada.',
        '4 ÷ 1, 8 ÷ 2 and 12 ÷ 3 all equal 4.|4 ÷ 1, 8 ÷ 2 y 12 ÷ 3 dan 4 en los tres casos.']
    ],
    checks:[
      ['What repeated calculation identifies the rule in table A?|¿Qué cálculo repetido identifica la regla de la tabla A?',
        '7 − 2 = 9 − 4 = 11 − 6 = 5','7 − 2 = 5, so multiply by 5.|7 − 2 = 5, así que se multiplica por 5.',
        'The outputs rise by 2, so add 2 to each input.|Las salidas suben de 2 en 2, así que se suma 2 a cada entrada.',
        'Compare each output to its own input, not the previous row.|Compara cada salida con su propia entrada, sin usar la fila anterior.',
        'Every output in A exceeds its input by 5. The change of 2 between rows comes from the input spacing.|Cada salida de A supera a su entrada por 5. El cambio de 2 entre filas se debe a la separación entre las entradas.'],
      ['What identifies table B, and what would its output be for input eight?|¿Qué identifica a la tabla B y qué salida daría para la entrada ocho?',
        'Multiply by 5, giving 40.|Multiplicar por 5 da 40.',
        'Add 5, giving 13.|Sumar 5 da 13.',
        'Multiply by 10, giving 80.|Multiplicar por 10 da 80.',
        'Check the quotients for all three nonzero inputs.|Comprueba los cocientes de las tres entradas distintas de cero.',
        '10 ÷ 2, 20 ÷ 4 and 30 ÷ 6 are all 5. The next product is 8 × 5 = 40.|10 ÷ 2, 20 ÷ 4 y 30 ÷ 6 valen 5. El siguiente producto es 8 × 5 = 40.']
    ],
    model:'Cover all but the first input-output pair. Invite two possible rules. Reveal the next point to test both ideas and link each rule to how high the graph rises in one step.|Tapa todos los pares de entrada y salida menos el primero. Pide dos reglas posibles. Muestra el siguiente punto para probar ambas ideas y relaciona cada regla con cuánto sube la gráfica en un paso.',
    task:'For inputs three, five and seven, machine A gives twelve, twenty and twenty-eight. Machine B gives nine, eleven and thirteen. One multiplies by a constant and the other adds a constant. Graph the points, identify the constants and predict both outputs for input ten.|Para las entradas tres, cinco y siete, la máquina A da doce, veinte y veintiocho. La B da nueve, once y trece. Una multiplica por una constante y la otra suma una constante. Grafica los puntos, identifica las constantes y predice ambas salidas para diez.',
    fields:[['Factor for the multiplicative rule|Factor de la regla multiplicativa',4],['Amount added by the additive rule|Cantidad que suma la regla aditiva',6],['A at 10|A para 10',40],['B at 10|B para 10',16]],
    why:'A has a constant quotient of 4. B has a constant difference of 6. At input 10, A gives 10 × 4 = 40 and B gives 10 + 6 = 16.|A tiene un cociente constante de 4. B tiene una diferencia constante de 6. Para 10, A da 10 × 4 = 40 y B da 10 + 6 = 16.',
    rubric:'Ask for a test across all three pairs. If the learner says A adds eight, ask which two inputs differ by two and what happens when the input increases by three instead.|Pide una prueba con los tres pares. Si dice que A suma ocho, pregunta qué dos entradas difieren en dos y qué ocurre al aumentar la entrada en tres.'
  }
};

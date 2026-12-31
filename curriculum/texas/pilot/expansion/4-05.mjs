export default {
  '4.3A': {
    short:'Build a whole and more|Forma más de un entero',
    terms:[
      ['Unit fraction|Fracción unitaria','One equal part of a whole, such as one sixth.|Una de las partes iguales de un entero, como un sexto.'],
      ['Mixed number|Número mixto','A whole number and a fraction written together to show their sum.|Un número entero y una fracción que se escriben juntos para mostrar su suma.']
    ],
    cues:[
      'One paper strip is a whole. Cut equal strips into sixths and line up eight pieces.|Una tira de papel representa un entero. Divide tiras iguales en sextos y pon ocho piezas en fila.',
      'Use six pieces to cover one strip. Each piece still stands for one sixth, even past the end of the strip.|Cubre una tira con seis piezas. Cada pieza sigue valiendo un sexto, incluso si pasa del final de la tira.',
      'Count the whole strips and the extra sixths in each row. How would you write each length as a sum?|Cuenta las tiras completas y los sextos que sobran en cada fila. ¿Cómo escribirías cada longitud como una suma?'
    ],
    board:[
      ['Sixths in all|Sextos en total','Whole strips|Tiras completas','Extra sixths|Sextos que sobran'],
      ['6','1','0'],['8','?','?'],['14','?','?']
    ],
    build:[['Wholes in 8 sixths|Enteros en 8 sextos',1],['Extra sixths from 8|Sextos sobrantes de 8',2],['Wholes in 14 sixths|Enteros en 14 sextos',2],['Extra sixths from 14|Sextos sobrantes de 14',2]],
    reason:['Why do both longer rows have the same number of extra pieces?|¿Por qué sobra el mismo número de piezas en las dos filas más largas?',
      'The difference is one whole strip of six sixths.|La diferencia es una tira completa de seis sextos.',
      'Every strip is eight pieces long.|Cada tira mide ocho piezas.',
      'Fourteen sixths and eight sixths are equal.|Catorce sextos y ocho sextos son iguales.',
      'Set the first eight pieces of each row side by side.|Compara las primeras ocho piezas de cada fila.',
      'Adding six copies of 1/6 adds one whole. It leaves the same two extra sixths.|Sumar seis veces 1/6 agrega un entero. Siguen sobrando dos sextos.'],
    warmups:[
      ['A pie is cut into five equal slices. What fraction is one slice?|Un pastel se corta en cinco rebanadas iguales. ¿Qué fracción representa una rebanada?',
        '1/5','5/1','1/4','Count all the equal slices, including the one you pick.|Cuenta todas las rebanadas iguales, incluida la que escoges.',
        'One of five equal parts is 1/5.|Una de cinco partes iguales es 1/5.'],
      ['How much do three one-eighth pieces of a strip make?|¿Cuánto suman tres piezas de un octavo cada una?',
        '3/8','3/24','8/3','What size is each piece after you line them up?|¿De qué tamaño sigue siendo cada pieza al ponerlas en fila?',
        '1/8 + 1/8 + 1/8 counts three eighths. The size stays one eighth.|1/8 + 1/8 + 1/8 suma tres octavos. El tamaño sigue siendo un octavo.']
    ],
    checks:[
      ['Which sum uses only unit fractions to make seven fourths?|¿Qué suma forma siete cuartos usando solo fracciones unitarias?',
        '1/4 + 1/4 + 1/4 + 1/4 + 1/4 + 1/4 + 1/4','1/7 + 1/7 + 1/7 + 1/7','4/4 + 3/4',
        'Check the size of every piece and the number of pieces.|Revisa el tamaño de cada pieza y el número de piezas.',
        'Here, seven copies of 1/4 give 7/4. The sum 4/4 + 3/4 has the same value, but its addends are not unit fractions.|Aquí, siete sumandos de 1/4 dan 7/4. La suma 4/4 + 3/4 vale lo mismo, pero sus sumandos no son fracciones unitarias.'],
      ['How can you group those fourths into a mixed number?|¿Cómo puedes agrupar esos cuartos para obtener un número mixto?',
        '1 whole and 3/4|1 entero y 3/4','1 whole and 4/7|1 entero y 4/7','2 wholes and 1/4|2 enteros y 1/4',
        'Circle the fourths needed for exactly one whole.|Encierra en un círculo los cuartos que forman exactamente un entero.',
        'Four fourths make one whole. Seven fourths leave three fourths after that group.|Cuatro cuartos forman un entero. De los siete cuartos sobran tres después de formar ese grupo.']
    ],
    model:'Lay one-sixth tiles on a strip, then keep adding them beyond the first whole. Ask which addition gives a second whole and why the denominator stays six.|Coloca piezas de un sexto sobre una tira y sigue agregando piezas después del primer entero. Pregunta qué suma completa el segundo entero y por qué el denominador sigue siendo seis.',
    task:'A path is eleven fifths of a meter long. Draw and write it as a sum of one-fifth lengths. Group full meters. Explain how many pieces remain.|Un sendero mide once quintos de metro. Dibuja y escribe su longitud como una suma de tramos de un quinto de metro. Agrupa metros completos y explica cuántas piezas sobran.',
    fields:[['One-fifth pieces in all|Piezas de un quinto en total',11],['Full meters|Metros completos',2],['Extra fifths|Quintos sobrantes',1]],
    why:'Eleven copies of 1/5 give 11/5. Two groups of five make 10/5, or 2 meters. One more fifth makes 2 1/5 meters.|Once sumandos de 1/5 dan 11/5. Dos grupos de cinco forman 10/5, o 2 metros. Un quinto más da 2 1/5 metros.',
    rubric:'Look for eleven equal pieces. If the learner counts five pieces total, ask which number names the size of each piece and which counts the pieces.|Busca once piezas iguales. Si solo hay cinco, pregunta qué número indica el tamaño de cada pieza y cuál cuenta las piezas.'
  },
  '4.3B': {
    short:'Split a fraction|Descompón una fracción',
    terms:[
      ['Decompose|Descomponer','Write a quantity as a sum of smaller parts.|Escribir una cantidad como la suma de partes más pequeñas.'],
      ['Like denominators|Denominadores iguales','The bottom numbers match, so the pieces have the same size when the wholes match.|Los números de abajo coinciden. Si los enteros son iguales, las piezas tienen el mismo tamaño.']
    ],
    cues:[
      'Shade nine tenths of a strip. Color some of those tenths blue and the rest gold.|Sombrea nueve décimos de una tira. Pinta algunos de esos décimos de azul y los demás de amarillo.',
      'One blue tenth and eight gold tenths cover the shaded length. Move the color boundary without changing that length.|Un décimo azul y ocho amarillos cubren la parte sombreada. Mueve el límite entre los colores sin cambiar esa longitud.',
      'Find the missing piece counts. Write two addition equations and explain what stays the same.|Halla las cantidades que faltan. Escribe dos ecuaciones de suma y explica qué se mantiene igual.'
    ],
    board:[
      ['Blue tenths|Décimos azules','Gold tenths|Décimos amarillos','Shaded tenths|Décimos sombreados'],
      ['1','8','9'],['3','?','9'],['?','2','9']
    ],
    build:[['Gold with 3 blue|Amarillos si hay 3 azules',6],['Blue with 2 gold|Azules si hay 2 amarillos',7]],
    reason:['What happens when two shaded tenths change from gold to blue?|¿Qué sucede si dos décimos sombreados cambian de amarillo a azul?',
      'Blue gains two and gold loses two. The sum is still 9/10.|Hay dos azules más y dos amarillos menos. La suma sigue siendo 9/10.',
      'The sum grows to 11/10.|La suma aumenta a 11/10.',
      'Each piece becomes a ninth.|Cada pieza se convierte en un noveno.',
      'Did the shaded part get longer?|¿Se alargó la parte sombreada?',
      'Only the colors change. The nine shaded pieces still come from ten equal parts.|Solo cambian los colores. Siguen sombreadas nueve de las diez partes iguales.'],
    warmups:[
      ['How many sixths go with two sixths to make five sixths?|¿Cuántos sextos hay que sumar a dos sextos para obtener cinco sextos?',
        '3','7','4','Count up from two to five.|Cuenta desde dos hasta cinco.',
        '2/6 + 3/6 = 5/6. All the pieces are sixths.|2/6 + 3/6 = 5/6. Todas las piezas son sextos.'],
      ['Which equation splits four fifths into two positive amounts in fifths?|¿Qué ecuación descompone cuatro quintos en dos cantidades positivas de quintos?',
        '4/5 = 1/5 + 3/5','4/5 = 1/5 + 4/5','4/5 = 2/10 + 2/10',
        'Check the total count and the size of the pieces.|Revisa la cantidad total y el tamaño de las piezas.',
        'One fifth and three fifths cover exactly four of the five equal parts.|Un quinto y tres quintos cubren exactamente cuatro de las cinco partes iguales.']
    ],
    checks:[
      ['The first strip has two blue eighths. How much more must be shaded to reach seven eighths?|La primera tira tiene dos octavos azules. ¿Cuánto falta sombrear para llegar a siete octavos?',
        '5/8','6/8','5/16','Count only the spaces from the second mark to the seventh.|Cuenta solo los espacios de la segunda marca a la séptima.',
        '2/8 + 5/8 = 7/8. One eighth of the full strip is still blank.|2/8 + 5/8 = 7/8. Un octavo de la tira completa queda sin sombrear.'],
      ['Which two equations show different splits, beyond just switching the colors?|¿Qué dos ecuaciones muestran descomposiciones distintas, más allá de intercambiar los colores?',
        '7/8 = 1/8 + 6/8, 7/8 = 3/8 + 4/8','7/8 = 1/8 + 6/8, 7/8 = 6/8 + 1/8','7/8 = 2/8 + 5/8, 7/8 = 4/8 + 4/8',
        'Check the total and compare the smaller group in each split.|Comprueba el total y compara el grupo más pequeño de cada descomposición.',
        'One plus six and three plus four both give seven. Switching one and six leaves the same group sizes.|Uno más seis y tres más cuatro dan siete. Intercambiar uno y seis deja los mismos tamaños de grupo.']
    ],
    model:'Make a fold at the end of the ninth tenth. Slide a paper clip along the shaded part to mark two color groups. Ask how the group sizes change together.|Dobla la tira al final del noveno décimo. Desliza un clip por la parte sombreada para separar dos grupos de colores. Pregunta cómo cambian juntas las cantidades de ambos grupos.',
    task:'Draw two identical strips and shade ten twelfths of each. Split the shaded part after three twelfths on one strip and after six twelfths on the other. Write both sums. How many shaded twelfths are to the right of each split?|Dibuja dos tiras iguales y sombrea diez doceavos de cada una. Separa la parte sombreada después de tres doceavos en una tira y de seis doceavos en la otra. Escribe las dos sumas. ¿Cuántos doceavos sombreados quedan a la derecha de cada corte?',
    fields:[['After 3 twelfths|Después de 3 doceavos',7],['After 6 twelfths|Después de 6 doceavos',4]],
    why:'10/12 = 3/12 + 7/12 and 10/12 = 6/12 + 4/12. Each strip has two unshaded twelfths.|10/12 = 3/12 + 7/12 y 10/12 = 6/12 + 4/12. En cada tira quedan dos doceavos sin sombrear.',
    rubric:'Check that each equation matches its strip. If the answers are nine and six, ask where the shading ends and which two pieces were counted by mistake.|Comprueba que cada ecuación coincida con su tira. Si responde nueve y seis, pregunta dónde termina el sombreado y qué dos piezas contó por error.'
  },
  '4.3C': {
    short:'Match the shaded lengths|Iguala las partes sombreadas',
    terms:[
      ['Equivalent fractions|Fracciones equivalentes','Fractions with the same value even when their numbers look different.|Fracciones de igual valor aunque se escriban con números diferentes.'],
      ['Numerator|Numerador','The top number of a fraction. It counts the parts named by the denominator.|El número de arriba de una fracción. Cuenta las partes que indica el denominador.']
    ],
    cues:[
      'Shade two thirds of a strip. Place another strip of the same length just below it.|Sombrea dos tercios de una tira. Pon otra tira del mismo largo justo debajo.',
      'Split each third into two equal parts. Now split each third into four equal parts on a third strip.|Divide cada tercio en dos partes iguales. En una tercera tira, divide cada tercio en cuatro partes iguales.',
      'Keep the ends of the shaded lengths lined up. How many parts should be shaded in each strip?|Mantén alineados los extremos de las partes sombreadas. ¿Cuántas partes debes sombrear en cada tira?'
    ],
    board:[
      ['Parts shaded|Partes sombreadas','Equal parts in one strip|Partes iguales en una tira'],
      ['2','3'],['?','6'],['?','12']
    ],
    build:[['Shaded sixths|Sextos sombreados',4],['Shaded twelfths|Doceavos sombreados',8]],
    reason:['Why can the number of shaded pieces grow without changing the shaded length?|¿Por qué puede aumentar el número de piezas sombreadas sin cambiar la longitud sombreada?',
      'Each old part is split into the same number of smaller parts.|Cada parte original se divide en el mismo número de partes más pequeñas.',
      'Both numbers increase by the same amount.|Los dos números aumentan en la misma cantidad.',
      'Only the shaded pieces get smaller.|Solo se hacen más pequeñas las piezas sombreadas.',
      'Look at one shaded third and one unshaded third.|Observa un tercio sombreado y otro sin sombrear.',
      'Cutting each third in two doubles both counts. Cutting each third in four multiplies both counts by four.|Dividir cada tercio en dos duplica ambas cantidades. Dividirlo en cuatro multiplica ambas por cuatro.'],
    warmups:[
      ['A half of a sandwich is cut into two equal pieces. What fraction of the original sandwich is each piece?|La mitad de un sándwich se corta en dos partes iguales. ¿Qué fracción del sándwich original representa cada parte?',
        '1/4','1/2','2/3','Imagine making the same cuts on the other half.|Imagina hacer los mismos cortes en la otra mitad.',
        'Both halves would make four equal pieces. Each new piece is a fourth.|Las dos mitades formarían cuatro partes iguales. Cada parte nueva es un cuarto.'],
      ['Which fraction has the same value as three fifths?|¿Qué fracción vale lo mismo que tres quintos?',
        '6/10','4/6','3/10','Turn each fifth into two tenths.|Convierte cada quinto en dos décimos.',
        '3 × 2 = 6 and 5 × 2 = 10. Both counts double.|3 × 2 = 6 y 5 × 2 = 10. Las dos cantidades se duplican.']
    ],
    checks:[
      ['Start both bars at the same mark. What should you see after shading three fourths and six eighths?|Alinea el inicio de ambas barras. ¿Qué debes observar al sombrear tres cuartos y seis octavos?',
        'The shading ends at the same mark.|Las partes sombreadas terminan en la misma marca.',
        'Six eighths extend twice as far.|Seis octavos llegan el doble de lejos.',
        'Three fourths cover more because fourths are larger.|Tres cuartos cubren más porque los cuartos son mayores.',
        'Draw an extra line through the middle of every fourth.|Traza otra línea por la mitad de cada cuarto.',
        'Each shaded fourth covers two eighths. Three of them cover all six shaded eighths.|Cada cuarto sombreado cubre dos octavos. Tres de ellos cubren los seis octavos sombreados.'],
      ['Which calculation confirms what the bars show?|¿Qué cálculo confirma lo que muestran las barras?',
        '3/4 = (3 × 2)/(4 × 2) = 6/8','3/4 = (3 + 4)/(4 + 4) = 7/8','3/4 = 3/(4 × 2) = 3/8',
        'Find the factor that changes four parts into eight.|Busca el factor que convierte cuatro partes en ocho.',
        'Multiplying both counts by 2 preserves the fraction. Adding 4 to each changes the value.|Multiplicar ambos números por 2 conserva la fracción. Sumar 4 a cada uno cambia su valor.']
    ],
    model:'Line up the left edges of three equal strips. Mark two thirds on the first and ask where the other two shaded regions should stop. Compare the factors for both counts.|Alinea los extremos izquierdos de tres tiras iguales. Marca dos tercios en la primera y pregunta dónde deben terminar las otras dos regiones sombreadas. Compara los factores de ambos números.',
    task:'Draw equal bars for four fifths and eight tenths. Use twentieths to test whether the fractions are equivalent. Write the two multiplications and enter each count of shaded twentieths.|Dibuja barras iguales para cuatro quintos y ocho décimos. Usa veinteavos para comprobar si son equivalentes. Escribe las dos multiplicaciones y anota cuántos veinteavos se sombrean en cada barra.',
    fields:[['Twentieths in 4/5|Veinteavos en 4/5',16],['Twentieths in 8/10|Veinteavos en 8/10',16]],
    why:'Four fifths give 4 × 4 = 16 twentieths. Eight tenths give 8 × 2 = 16 twentieths. The shaded ends match, so the fractions are equivalent.|Cuatro quintos dan 4 × 4 = 16 veinteavos. Ocho décimos dan 8 × 2 = 16 veinteavos. Los extremos sombreados coinciden, así que las fracciones son equivalentes.',
    rubric:'Ask the learner to show the four new parts in a fifth and the two in a tenth. If only the denominators change, ask why the shading would shrink.|Pide que muestre las cuatro partes nuevas de un quinto y las dos de un décimo. Si solo cambia los denominadores, pregunta por qué se reduciría el sombreado.'
  },
  '4.3D': {
    short:'Compare equal parts|Compara partes iguales',
    terms:[
      ['Common denominator|Denominador común','A denominator shared by fractions so you can count the same size pieces.|Un denominador que comparten varias fracciones para contar piezas del mismo tamaño.'],
      ['Comparison sign|Signo de comparación','A symbol that shows whether a value is less than, equal to or greater than another.|Un símbolo que muestra si un valor es menor, igual o mayor que otro.']
    ],
    cues:[
      'Maya walks five sixths of a trail and Luis walks three fourths of the same trail.|Maya recorre cinco sextos de un sendero y Luis recorre tres cuartos del mismo sendero.',
      'Divide a map of the trail into twelve equal parts. How many twelfths fit in one sixth? In one fourth?|Divide un mapa del sendero en doce partes iguales. ¿Cuántos doceavos caben en un sexto? ¿Y en un cuarto?',
      'Find each distance in twelfths. Who goes farther, and by how many twelfths?|Calcula cada distancia en doceavos. ¿Quién recorre más distancia y por cuántos doceavos?'
    ],
    board:[
      ['Walker|Caminante','Trail covered|Parte recorrida','Twelfths per part|Doceavos por parte','Twelfths walked|Doceavos recorridos'],
      ['Maya','5/6','?','?'],['Luis','3/4','?','?']
    ],
    build:[['Twelfths in one sixth|Doceavos en un sexto',2],['Twelfths for Maya|Doceavos de Maya',10],['Twelfths in one fourth|Doceavos en un cuarto',3],['Twelfths for Luis|Doceavos de Luis',9]],
    reason:['Which comparison matches the map?|¿Qué comparación coincide con el mapa?',
      '5/6 > 3/4','5/6 < 3/4','5/6 = 3/4',
      'Compare how many twelfths each walker covers.|Compara cuántos doceavos recorre cada caminante.',
      '10/12 is one twelfth farther than 9/12. The open side of the sign faces 5/6.|10/12 supera a 9/12 en un doceavo. El lado abierto del signo apunta a 5/6.'],
    warmups:[
      ['Which statement compares two amounts of the same whole correctly?|¿Qué enunciado compara correctamente dos cantidades del mismo entero?',
        '3/7 < 5/7','3/7 > 5/7','3/7 = 5/7','The parts are the same size. Compare the counts.|Las partes tienen el mismo tamaño. Compara las cantidades.',
        'Three sevenths cover two fewer pieces than five sevenths.|Tres séptimos cubren dos partes menos que cinco séptimos.'],
      ['Which sign belongs between two thirds and four sixths?|¿Qué signo va entre dos tercios y cuatro sextos?',
        '=','>','<','Break each third into two equal parts.|Divide cada tercio en dos partes iguales.',
        'Two thirds cover exactly four sixths. Different numerators can name equal amounts.|Dos tercios cubren exactamente cuatro sextos. Fracciones con numeradores distintos pueden representar cantidades iguales.']
    ],
    checks:[
      ['How many fortieths represent three fifths and five eighths, in that order?|¿Cuántos cuarentavos representan tres quintos y cinco octavos, en ese orden?',
        '24, 25','15, 40','3, 5','Find how many fortieths fit in a fifth and in an eighth.|Calcula cuántos cuarentavos caben en un quinto y en un octavo.',
        'Each fifth is 8/40 and each eighth is 5/40. Multiply by the numbers of pieces to get 24 and 25.|Cada quinto vale 8/40 y cada octavo vale 5/40. Multiplica por la cantidad de piezas para obtener 24 y 25.'],
      ['Which claim gives both the correct sign and a valid reason?|¿Qué afirmación incluye el signo correcto y una razón válida?',
        '3/5 < 5/8 because 24/40 < 25/40.|3/5 < 5/8 porque 24/40 < 25/40.',
        '3/5 > 5/8 because a fifth is larger than an eighth.|3/5 > 5/8 porque un quinto es mayor que un octavo.',
        '3/5 = 5/8 because both are above one half.|3/5 = 5/8 porque ambas superan un medio.',
        'Check the fractions using the same size pieces.|Comprueba las fracciones con piezas del mismo tamaño.',
        'Five eighths exceed three fifths by one fortieth. The size of one piece alone does not compare the totals.|Cinco octavos superan a tres quintos por un cuarentavo. El tamaño de una sola pieza no basta para comparar los totales.']
    ],
    model:'Mark sixths on one paper trail and fourths on another of equal length. Add marks to make twelfths. Ask which endpoints changed when the marks were added.|Marca sextos en un sendero de papel y cuartos en otro del mismo largo. Agrega marcas para formar doceavos. Pregunta qué puntos finales cambiaron al agregar marcas.',
    task:'Two identical bottles contain seven tenths and two thirds of a liter. Draw matching scales in thirtieths. Enter the counts and write a comparison with a sign. Explain the difference.|Dos botellas idénticas contienen siete décimos y dos tercios de litro. Dibuja escalas iguales en treintavos. Anota las cantidades y escribe una comparación con un signo. Explica la diferencia.',
    fields:[['Thirtieths in 7/10|Treintavos en 7/10',21],['Thirtieths in 2/3|Treintavos en 2/3',20],['Difference in thirtieths|Diferencia en treintavos',1]],
    why:'7/10 = 21/30 and 2/3 = 20/30. Since 21 > 20, we have 7/10 > 2/3 by 1/30 liter.|7/10 = 21/30 y 2/3 = 20/30. Como 21 > 20, se cumple que 7/10 > 2/3 por 1/30 de litro.',
    rubric:'Ask for the two scale factors and a sign opening toward the larger amount. If the comparison uses only the numerators, ask how one tenth differs from one third.|Pide los dos factores y un signo abierto hacia la cantidad mayor. Si solo compara los numeradores, pregunta en qué se diferencia un décimo de un tercio.'
  },
  '4.3E': {
    short:'Move on a number line|Avanza en la recta',
    terms:[
      ['Interval|Intervalo','The space between two marks on a number line.|El espacio entre dos marcas de una recta numérica.'],
      ['Difference|Diferencia','The result of a subtraction. A jump left can show how much you take away.|Resultado de una resta. Un salto hacia la izquierda puede mostrar cuánto quitas.']
    ],
    cues:[
      'Draw a line from zero to two. Divide each whole into six equal intervals. Start at four sixths.|Traza una recta de cero a dos. Divide cada entero en seis intervalos iguales. Empieza en cuatro sextos.',
      'Move five sixths to the right. Passing one whole does not change the size of a jump.|Avanza cinco sextos a la derecha. Pasar por un entero no cambia el tamaño de cada salto.',
      'Now move two sixths left. Record both landing points as counts of sixths from zero.|Ahora retrocede dos sextos a la izquierda. Anota a cuántos sextos de cero llegaste después de cada movimiento.'
    ],
    board:[
      ['Move|Movimiento','Sixths from zero|Sextos desde cero'],
      ['Start|Inicio','4'],['Right 5 sixths|5 sextos a la derecha','?'],['Left 2 sixths|2 sextos a la izquierda','?']
    ],
    build:[['After adding|Después de sumar',9],['After subtracting|Después de restar',7]],
    reason:['Why is the final landing point just past one whole?|¿Por qué queda el punto final justo después de un entero?',
      'Seven sixths are one sixth past six sixths.|Siete sextos superan a seis sextos por un sexto.',
      'Four plus five plus two makes eleven sixths.|Cuatro más cinco más dos son once sextos.',
      'We doubled the denominator when passing one.|Duplicamos el denominador al pasar por uno.',
      'Mark the tick for one whole and count the spaces to the final point.|Marca un entero y cuenta los espacios hasta el punto final.',
      '4/6 + 5/6 − 2/6 = 7/6. The tick for 6/6 is one step behind the final point.|4/6 + 5/6 − 2/6 = 7/6. La marca de 6/6 queda un paso antes del punto final.'],
    warmups:[
      ['A line from zero to one has ten equal intervals. How far do three jumps of one interval take you?|Una recta de cero a uno tiene diez intervalos iguales. ¿Qué distancia recorres en tres saltos de un intervalo?',
        '3/10','3/11','10/3','Count spaces between ticks, not the ticks themselves.|Cuenta los espacios entre las marcas.',
        'Each interval is 1/10, so three intervals give 3/10.|Cada intervalo mide 1/10, por lo que tres intervalos dan 3/10.'],
      ['Start at six sevenths. Which move shows subtracting four sevenths?|Empieza en seis séptimos. ¿Qué movimiento representa restar cuatro séptimos?',
        'Left to 2/7|A la izquierda hasta 2/7','Right to 10/7|A la derecha hasta 10/7','Left to 4/7|A la izquierda hasta 4/7',
        'Which way do you move to get closer to zero here?|¿En qué dirección debes moverte aquí para acercarte a cero?',
        'Moving four intervals left gives 6/7 − 4/7 = 2/7.|Retroceder cuatro intervalos a la izquierda da 6/7 − 4/7 = 2/7.']
    ],
    checks:[
      ['Which two points do you land on in order?|¿A qué dos puntos llegas en orden?',
        '7/8, 5/8','7/8, 9/8','7/16, 5/16','Move four right, then start from that point to move two left.|Avanza cuatro a la derecha. Desde ese punto, retrocede dos a la izquierda.',
        '3/8 + 4/8 = 7/8. Subtracting 2/8 brings you to 5/8.|3/8 + 4/8 = 7/8. Al restar 2/8 llegas a 5/8.'],
      ['What single move would give the same final point from three eighths?|¿Qué movimiento único te llevaría al mismo punto final desde tres octavos?',
        'Right 2/8|2/8 a la derecha','Right 6/8|6/8 a la derecha','Left 2/8|2/8 a la izquierda',
        'Pair each backward jump with a forward jump.|Empareja cada salto hacia atrás con uno hacia adelante.',
        'Two backward jumps undo two of the four forward jumps. The net move is two eighths right.|Dos saltos hacia atrás deshacen dos de los cuatro saltos hacia adelante. En total avanzas dos octavos a la derecha.']
    ],
    model:'Mark zero, six sixths and twelve sixths first. Move a counter one interval at a time. Have a partner tell where to start the second move and why.|Marca primero cero, seis sextos y doce sextos. Mueve una ficha un intervalo a la vez. Pide a un compañero que explique dónde comienza el segundo movimiento y por qué.',
    task:'A toy train starts at seven tenths of a meter on a track. It moves forward six tenths, then back five tenths. Draw the moves on a number line. Enter each new position in tenths from zero.|Un tren de juguete parte de la marca de siete décimos de metro. Avanza seis décimos y retrocede cinco décimos. Dibuja los movimientos en una recta y anota cada nueva posición en décimos desde cero.',
    fields:[['Tenths after moving forward|Décimos después de avanzar',13],['Tenths after moving back|Décimos después de retroceder',8]],
    why:'Moving forward gives 7/10 + 6/10 = 13/10 meter. Moving back gives 13/10 − 5/10 = 8/10 meter, one tenth beyond the start.|Al avanzar se obtiene 7/10 + 6/10 = 13/10 de metro. Al retroceder se obtiene 13/10 − 5/10 = 8/10 de metro, un décimo más allá del inicio.',
    rubric:'Check equal intervals on both sides of one meter and arrows joined at 13/10. If the final point is 2/10, ask where the return trip begins.|Revisa los intervalos iguales a ambos lados de un metro y las flechas unidas en 13/10. Si termina en 2/10, pregunta dónde empieza el regreso.'
  },
  '4.3F': {
    short:'Check with benchmarks|Usa puntos de referencia',
    terms:[
      ['Benchmark fraction|Fracción de referencia','A familiar fraction you use to judge the size of another amount.|Fracción conocida que sirve para evaluar el tamaño de otra cantidad.'],
      ['Reasonable result|Resultado razonable','A result that fits the size and direction you expect from the problem.|Un resultado que concuerda con la cantidad y el sentido del cambio que esperas en el problema.']
    ],
    cues:[
      'Mark zero, one fourth, one half, three fourths and one on the same strip.|Marca cero, un cuarto, un medio, tres cuartos y uno en la misma tira.',
      'Split each quarter into four equal pieces. Count sixteenths from the left edge to each benchmark.|Divide cada cuarto en cuatro partes iguales. Cuenta los dieciseisavos desde el extremo izquierdo hasta cada punto de referencia.',
      'Use your marks to decide whether eleven sixteenths minus five sixteenths can be more than one half.|Usa tus marcas para decidir si once dieciseisavos menos cinco dieciseisavos puede ser más de un medio.'
    ],
    board:[
      ['Benchmark|Referencia','Sixteenths from zero|Dieciseisavos desde cero'],
      ['0','0'],['1/4','?'],['1/2','?'],['3/4','?'],['1','16']
    ],
    build:[['At one fourth|En un cuarto',4],['At one half|En un medio',8],['At three fourths|En tres cuartos',12]],
    reason:['Which benchmark argument checks the difference?|¿Qué razonamiento con puntos de referencia comprueba la diferencia?',
      'Start below 3/4 and remove more than 1/4. Less than 1/2 remains.|Empiezas por debajo de 3/4 y quitas más de 1/4. Queda menos de 1/2.',
      'Starting above 1/2 means the result stays above 1/2.|Empezar por encima de 1/2 significa que el resultado sigue por encima de 1/2.',
      'Both numbers are less than 1, so the difference is 0.|Ambos números son menores que 1, así que la diferencia es 0.',
      'Compare 11 with the mark at three fourths and 5 with the mark at one fourth.|Compara 11 con la marca de tres cuartos y 5 con la de un cuarto.',
      '11/16 < 12/16 and 5/16 > 4/16. The difference is 6/16, below 8/16.|11/16 < 12/16 y 5/16 > 4/16. La diferencia es 6/16, menor que 8/16.'],
    warmups:[
      ['Which fraction lies exactly halfway between zero and one?|¿Qué fracción está justo a la mitad entre cero y uno?',
        '5/10','4/10','6/10','Split ten equal pieces into two equal groups.|Reparte diez partes iguales en dos grupos iguales.',
        'Five tenths make half, since 5/10 + 5/10 = 1.|Cinco décimos forman la mitad porque 5/10 + 5/10 = 1.'],
      ['Which pair adds to exactly one whole?|¿Qué par suma exactamente un entero?',
        '1/4 + 3/4','1/2 + 1/4','3/4 + 1/2','How many fourths complete a whole?|¿Cuántos cuartos completan un entero?',
        'One fourth and three fourths give all four fourths.|Un cuarto y tres cuartos dan los cuatro cuartos del entero.']
    ],
    checks:[
      ['How does one half help test the claim?|¿Cómo ayuda un medio a comprobar la afirmación?',
        'Both addends are below 6/12, so the sum is below 1.|Ambos sumandos son menores que 6/12, así que la suma es menor que 1.',
        'Both addends are below 6/12, so the sum is below 1/2.|Ambos sumandos son menores que 6/12, así que la suma es menor que 1/2.',
        'Both addends are above 1/4, so the sum is above 1.|Ambos sumandos son mayores que 1/4, así que la suma es mayor que 1.',
        'Imagine replacing each amount by one half. Does each grow or shrink?|Imagina cambiar cada cantidad por un medio. ¿Aumenta o disminuye cada una?',
        'Replacing both by halves increases the sum to one whole. The original sum was smaller.|Al cambiar ambas por medios, la suma aumenta hasta un entero. La suma original era menor.'],
      ['Which benchmark equals the exact sum?|¿Qué punto de referencia coincide con la suma exacta?',
        '3/4','1/2','1','Count the twelfths, then make equal groups of three.|Cuenta los doceavos y después forma grupos de tres.',
        '5/12 + 4/12 = 9/12. Three groups of three twelfths are three fourths.|5/12 + 4/12 = 9/12. Tres grupos de tres doceavos equivalen a tres cuartos.']
    ],
    model:'Fold a strip into quarters, then sixteenths. Compare a jump from 12 back 4 with a jump from 11 back 5. Ask which must land farther left before calculating.|Dobla una tira en cuartos y luego en dieciseisavos. Compara retroceder 4 desde 12 con retroceder 5 desde 11. Antes de calcular, pregunta dónde se llega más a la izquierda.',
    task:'A runner covers nine twentieths of a route, then four twentieths more. A friend says that is over three fourths of the route. Draw a strip in twentieths. Mark three fourths, find the total, and explain whether the friend is right.|Una corredora recorre nueve veinteavos de una ruta y luego cuatro veinteavos más. Un amigo dice que ya recorrió más de tres cuartos de la ruta. Dibuja una tira en veinteavos. Marca tres cuartos, halla el total y explica si el amigo tiene razón.',
    fields:[['Twentieths in 3/4|Veinteavos en 3/4',15],['Twentieths covered|Veinteavos recorridos',13],['Twentieths between those marks|Veinteavos entre esas marcas',2]],
    why:'9/20 is below 1/2 and 4/20 is below 1/4. Their sum is 13/20, two twentieths short of 15/20, or 3/4. The friend is mistaken.|9/20 es menor que 1/2 y 4/20 es menor que 1/4. Suman 13/20. Faltan dos veinteavos para llegar a 15/20, o 3/4. El amigo se equivoca.',
    rubric:'Look for one common whole. Ask for a benchmark argument as well as the calculation. If the learner adds the denominators, point to one interval and ask how its size changed.|Busca un mismo entero. Además del cálculo, pide un argumento con referencias. Si suma los denominadores, señala un intervalo y pregunta si cambió su tamaño.'
  }
};

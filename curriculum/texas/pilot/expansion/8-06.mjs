export default {
  '8.6C': {
    short:'Rearrange four triangles|Reordena cuatro triángulos',
    terms:[
      ['Hypotenuse|Hipotenusa','The side opposite the right angle in a right triangle.|Lado opuesto al ángulo recto de un triángulo rectángulo.'],
      ['Legs|Catetos','The two sides meeting at the right angle.|Los dos lados que forman el ángulo recto.']
    ],
    cues:[
      'Draw a square seven units on each side. Along every edge, mark three units from the starting corner as you travel clockwise.|Dibuja un cuadrado de siete unidades de lado. En cada lado marca tres unidades desde la esquina de partida al recorrerlo en sentido horario.',
      'Join consecutive marks. The corners hold four matching right triangles with legs three and four. The center is a square.|Une las marcas consecutivas. En las esquinas quedan cuatro triángulos rectángulos iguales de catetos tres y cuatro. El centro es un cuadrado.',
      'Subtract the four triangle areas from the large square. Compare the remaining area with the sum of the squares on the legs.|Resta del cuadrado grande las áreas de los cuatro triángulos. Compara lo que queda con la suma de las áreas de los cuadrados sobre los catetos.'
    ],
    board:[['Region|Región','Calculation|Cálculo','Area|Área'],['Outer square|Cuadrado exterior','7²','?'],['One corner|Una esquina','3 × 4 ÷ 2','?'],['Four corners|Cuatro esquinas','4 × one corner|4 × una esquina','?'],['Center|Centro','Outer − corners|Exterior − esquinas','?'],['Leg squares|Cuadrados de catetos','3² + 4²','?']],
    build:[['Outer area|Área exterior',49],['One corner|Una esquina',6],['Corners together|Todas las esquinas',24],['Central area|Área central',25],['Sum on legs|Suma sobre catetos',25]],
    reason:['Why is the central area the square of the hypotenuse length?|¿Por qué el área central es el cuadrado de la longitud de la hipotenusa?','Four equal hypotenuses meet at right angles.|Cuatro hipotenusas iguales se unen en ángulos rectos.','The center has the same side length as the outer square.|El centro tiene el mismo lado que el cuadrado exterior.','Any four-sided figure is a square.|Toda figura de cuatro lados es un cuadrado.','At each mark, the two acute corner angles together make 90 degrees.|En cada marca los dos ángulos agudos de las esquinas suman 90 grados.','Along a straight edge, the two acute angles use 90° and leave 90° inside. All four inner sides have length c, so the center has area c².|Sobre el lado recto los dos ángulos agudos ocupan 90° y dejan 90° dentro. Los cuatro lados interiores miden c, por lo que el área central es c².'],
    warmups:[
      ['What area does one right triangle with legs six and eight cover?|¿Qué área cubre un triángulo rectángulo de catetos seis y ocho?','24','48','14','Use half the area of a rectangle.|Usa la mitad del área de un rectángulo.','6 × 8 ÷ 2 = 24 square units.|6 × 8 ÷ 2 = 24 unidades cuadradas.'],
      ['Which expansion gives the area of a square with side a plus b?|¿Qué desarrollo da el área de un cuadrado de lado a más b?','a² + 2ab + b²','a² + b²','a² + ab + b²','Split both sides at distance a and count the rectangles.|Divide ambos lados a distancia a y cuenta los rectángulos.','Two squares and two rectangles contribute a², b² and twice ab.|Dos cuadrados y dos rectángulos aportan a², b² y dos veces ab.']
    ],
    checks:[
      ['How much of the outer square do the four congruent triangles occupy?|¿Qué área del cuadrado exterior ocupan los cuatro triángulos congruentes?','2ab','4ab','ab/2','Each corner takes half of a rectangle with sides a and b.|Cada esquina ocupa medio rectángulo de lados a y b.','Four copies of ab/2 cover 4 × ab/2 = 2ab.|Cuatro copias de ab/2 cubren 4 × ab/2 = 2ab.'],
      ['Which area comparison establishes the theorem?|¿Qué comparación de áreas establece el teorema?','c² = (a + b)² − 2ab = a² + b²','c² = (a + b)² = a² + b²','c² = (a + b)² − ab = a² + b²','Subtract every corner and expand the outer area.|Resta todas las esquinas y desarrolla el área exterior.','After subtracting the four triangles, the two cross terms cancel. The central square has area a² + b².|Al restar los cuatro triángulos se cancelan los dos términos cruzados. El cuadrado central tiene área a² + b².']
    ],
    model:'Cut out four 3 by 4 right triangles. First leave the central square, then arrange the same triangles in two rectangles to expose squares of sides 3 and 4. Ask what area stayed uncovered.|Recorta cuatro triángulos rectángulos de catetos 3 y 4. Primero deja el cuadrado central. Luego forma dos rectángulos con los mismos triángulos para dejar libres cuadrados de lados 3 y 4. Pregunta qué área siguió sin cubrir.',
    task:'Repeat the corner construction with four congruent right triangles of legs 5 and 12 units. Draw and label the outer square, the four corner areas together and the center. Find the central side length and check with the leg squares.|Repite la construcción con cuatro triángulos rectángulos congruentes de catetos 5 y 12 unidades. Dibuja y rotula el cuadrado exterior, el área conjunta de las esquinas y el centro. Halla el lado central y comprueba con los cuadrados de los catetos.',
    fields:[['Outer area|Área exterior',289],['Four corners combined|Cuatro esquinas juntas',120],['Central area|Área central',169],['Central side length|Lado central',13]],
    why:'The outer area is 17² = 289. The corners use 4 × 5 × 12 ÷ 2 = 120. The center has area 169 = 5² + 12². Its side is √169 = 13.|El área exterior es 17² = 289. Las esquinas ocupan 4 × 5 × 12 ÷ 2 = 120. El centro tiene área 169 = 5² + 12². Su lado mide √169 = 13.',
    rubric:'If 169 is given as a length, ask which unit belongs to the shaded square and how to recover one side from its area.|Si da 169 como longitud, pregunta qué unidad corresponde al cuadrado sombreado y cómo recuperar un lado a partir del área.'
  },
  '8.7C': {
    short:'Check a right angle|Verifica un ángulo recto',
    terms:[
      ['Pythagorean theorem|Teorema de Pitágoras','In a right triangle, the sum of the squares of the legs equals the square of the hypotenuse.|En un triángulo rectángulo, la suma de los cuadrados de los catetos equivale al cuadrado de la hipotenusa.'],
      ['Converse|Recíproco','Here, if the two shorter sides squared add to the square of the longest, the triangle is right.|Aquí, si los cuadrados de los dos lados menores suman el cuadrado del mayor, el triángulo es rectángulo.']
    ],
    cues:[
      'Two triangular frames look nearly square at one corner. Check their measured sides before drawing a conclusion.|Dos marcos triangulares parecen tener una esquina recta. Comprueba las medidas de sus lados antes de decidir.',
      'Identify the longest side first. Compare its square with the sum of the other two squares.|Identifica primero el lado más largo. Compara su cuadrado con la suma de los otros dos cuadrados.',
      'Only an exact match proves a right angle for these exact lengths. Which frame passes the test?|Solo una igualdad exacta demuestra un ángulo recto con estas medidas exactas. ¿Qué marco pasa la prueba?'
    ],
    board:[['Frame|Marco','Sides|Lados','a² + b²','c²'],['A','8, 15, 17','?','?'],['B','8, 15, 16','?','?']],
    build:[['A shorter squares sum|A suma de cuadrados menores',289],['A longest squared|A lado mayor al cuadrado',289],['B shorter squares sum|B suma de cuadrados menores',289],['B longest squared|B lado mayor al cuadrado',256]],
    reason:['Which frame has a right angle opposite its longest side?|¿Qué marco tiene un ángulo recto opuesto al lado más largo?','A only|Solo A','B only|Solo B','Both|Ambos','Compare the last two columns in each row.|Compara las dos últimas columnas de cada fila.','Only A has 8² + 15² = 17². For B, 289 differs from 256.|Solo A cumple 8² + 15² = 17². En B, 289 difiere de 256.'],
    warmups:[
      ['A right triangle has legs nine and twelve. How long is its hypotenuse?|Un triángulo rectángulo tiene catetos nueve y doce. ¿Cuánto mide la hipotenusa?','15','21','225','Find a square root after adding areas.|Halla una raíz cuadrada tras sumar las áreas.','√(81 + 144) = √225 = 15 units.|√(81 + 144) = √225 = 15 unidades.'],
      ['A right triangle has hypotenuse ten and one leg six. Which calculation finds the other leg?|Un triángulo rectángulo tiene hipotenusa diez y un cateto seis. ¿Qué cálculo halla el otro cateto?','√(10² − 6²)','√(10² + 6²)','10 − 6','The hypotenuse square already contains both leg squares.|El cuadrado de la hipotenusa ya incluye ambos cuadrados de los catetos.','Subtract 36 from 100 and take the positive square root to get 8.|Resta 36 de 100 y toma la raíz cuadrada positiva para obtener 8.']
    ],
    checks:[
      ['How high on the wall does the ladder reach?|¿A qué altura de la pared llega la escalera?','12 m','8 m','√194 m','The ladder is the longest side of the right triangle.|La escalera es el lado más largo del triángulo rectángulo.','The missing height is √(13² − 5²) = √144 = 12 meters.|La altura es √(13² − 5²) = √144 = 12 metros.'],
      ['What proves or disproves the right angle in the separate triangle?|¿Qué demuestra o descarta el ángulo recto del otro triángulo?','7² + 24² = 625 = 25², so it is right.|7² + 24² = 625 = 25², así que es rectángulo.','7 + 24 ≠ 25, so it is not right.|7 + 24 ≠ 25, así que no es rectángulo.','7² + 25² ≠ 24², so it is not right.|7² + 25² ≠ 24², así que no es rectángulo.','Put the longest side on its own.|Deja solo el lado más largo.','The converse applies since 49 + 576 = 625. The angle opposite 25 meters is right.|Se aplica el recíproco porque 49 + 576 = 625. El ángulo opuesto al lado de 25 metros es recto.']
    ],
    model:'Lay out two sets of three measured strips. Ask which side would face a right angle and why an appearance alone cannot certify a right angle.|Prepara dos grupos de tres tiras medidas. Pregunta qué lado estaría frente al ángulo recto y por qué la apariencia no basta para comprobarlo.',
    task:'A rectangular field is 20 meters by 21 meters. Find its diagonal. Separately, test a triangle with sides 20, 21 and 28 meters for a right angle. Compare the squares and explain both decisions.|Un campo rectangular mide 20 por 21 metros. Halla su diagonal. Por separado, prueba si un triángulo de lados 20, 21 y 28 metros tiene un ángulo recto. Compara los cuadrados y explica ambas decisiones.',
    fields:[['Field diagonal (m)|Diagonal del campo (m)',29],['Sum of shorter squares (m²)|Suma de cuadrados menores (m²)',841],['Longest side squared (m²)|Lado mayor al cuadrado (m²)',784]],
    why:'20² + 21² = 400 + 441 = 841, so the diagonal is 29 meters. Since 28² = 784 differs from 841, the other triangle is not right.|20² + 21² = 400 + 441 = 841, así que la diagonal mide 29 metros. Como 28² = 784 difiere de 841, el otro triángulo no es rectángulo.',
    rubric:'Check that the learner uses a known right angle to find a length in one problem and tests whether a right angle exists in the other.|Comprueba que use un ángulo recto conocido para hallar una longitud en el primer problema y verifique si existe tal ángulo en el segundo.'
  },
  '8.7D': {
    short:'Measure a diagonal|Mide una diagonal',
    terms:[
      ['Horizontal distance|Distancia horizontal','The nonnegative difference in x-coordinates, measured across the grid.|Diferencia no negativa entre coordenadas x medida horizontalmente en la cuadrícula.'],
      ['Straight-line distance|Distancia en línea recta','The length of the segment joining two points.|Longitud del segmento que une dos puntos.']
    ],
    cues:[
      'Plot A at (−4, −1) and B at (5, 11). Use the same unit scale on both axes.|Grafica A en (−4, −1) y B en (5, 11). Usa la misma escala de unidades en ambos ejes.',
      'Travel horizontally from A until you are directly below B. Then move vertically up to B.|Ve horizontalmente desde A hasta quedar justo debajo de B. Luego sube verticalmente hasta B.',
      'Find both leg lengths and use their squares to calculate the direct distance. Why is it shorter than the two moves together?|Halla los dos catetos y usa sus cuadrados para calcular la distancia directa. ¿Por qué es menor que la suma de los dos recorridos?'
    ],
    board:[['Path|Tramo','Endpoints|Extremos','Length|Longitud','Length squared|Cuadrado'],['Across|Horizontal','(−4, −1) → (5, −1)','?','?'],['Up|Vertical','(5, −1) → (5, 11)','?','?'],['Direct|Directo','A → B','?','?']],
    build:[['Horizontal distance|Distancia horizontal',9],['Horizontal square|Cuadrado horizontal',81],['Vertical distance|Distancia vertical',12],['Vertical square|Cuadrado vertical',144],['Direct distance|Distancia directa',15],['Direct square|Cuadrado de la distancia directa',225]],
    reason:['Why is adding the leg lengths the wrong operation for the direct distance?|¿Por qué sumar las longitudes de los catetos no da la distancia directa?','That sum measures the path around the corner.|La suma mide el recorrido que pasa por la esquina.','The legs point in opposite directions.|Los catetos apuntan en sentidos opuestos.','The diagonal must equal the longer leg.|La diagonal debe medir lo mismo que el cateto mayor.','Trace the broken path and the straight segment separately.|Recorre por separado el camino quebrado y el segmento recto.','The corner route covers 9 + 12 = 21 units. The diagonal covers √(81 + 144) = 15 units.|La ruta por la esquina mide 9 + 12 = 21 unidades. La diagonal mide √(81 + 144) = 15 unidades.'],
    warmups:[
      ['Find the distance from (−6, 4) to (3, 4).|Halla la distancia de (−6, 4) a (3, 4).','9','3','−9','Only the horizontal coordinate changes.|Solo cambia la coordenada horizontal.','The horizontal distance is 3 − (−6) = 9 units.|La distancia horizontal es 3 − (−6) = 9 unidades.'],
      ['What point completes a right triangle if you move horizontally from (1, 5) and then vertically to (7, 2)?|¿Qué punto completa un triángulo rectángulo al ir horizontalmente desde (1, 5) y luego verticalmente a (7, 2)?','(7, 5)','(1, 2)','(5, 7)','Keep the starting height until the turn.|Mantén la altura inicial hasta el giro.','The corner uses the final x and the initial y. Those coordinates are (7, 5).|La esquina usa la x final y la y inicial. Sus coordenadas son (7, 5).']
    ],
    checks:[
      ['Which corner and leg lengths work for the given points?|¿Qué esquina y catetos sirven para los puntos dados?','(5, 4), 8 and 6|(5, 4), 8 y 6','(5, 4), 2 and 2|(5, 4), 2 y 2','(4, 5), 8 and 6|(4, 5), 8 y 6','Take the x of B and the y of A for the corner.|Toma la x de B y la y de A para la esquina.','From −3 to 5 is 8 horizontally. From 4 down to −2 is 6 vertically.|De −3 a 5 hay 8 unidades horizontales. De 4 a −2 al bajar hay 6 verticales.'],
      ['What is the straight distance from A to B?|¿Cuál es la distancia recta de A a B?','10','14','100','Use the positive square root after adding the squares.|Usa la raíz cuadrada positiva tras sumar los cuadrados.','AB = √(8² + 6²) = √100 = 10 units.|AB = √(8² + 6²) = √100 = 10 unidades.']
    ],
    model:'Connect A to B with a string, then compare it with a route along the grid. Ask the learner to draw the other possible right-angle corner and compare the lengths.|Une A con B con un hilo y compáralo con un recorrido por la cuadrícula. Pide que dibuje la otra esquina recta posible y compare las longitudes.',
    task:'Plot a library at (−7, 3) and a park at (5, −2). Each grid unit represents 100 meters. Sketch a right triangle, give the two leg lengths and the straight distance in grid units, then convert the straight distance to meters.|Grafica una biblioteca en (−7, 3) y un parque en (5, −2). Cada unidad representa 100 metros. Dibuja un triángulo rectángulo, da los catetos y la distancia directa en unidades de cuadrícula y convierte la distancia directa a metros.',
    fields:[['Horizontal units|Unidades horizontales',12],['Vertical units|Unidades verticales',5],['Direct units|Unidades directas',13],['Direct meters|Metros en línea recta',1300]],
    why:'The distances are 5 − (−7) = 12 and 3 − (−2) = 5 units. The diagonal is √(144 + 25) = 13 units, or 13 × 100 = 1300 meters.|Las distancias son 5 − (−7) = 12 y 3 − (−2) = 5 unidades. La diagonal mide √(144 + 25) = 13 unidades, o 13 × 100 = 1300 metros.',
    rubric:'If the learner gives 1700 meters, ask which path turns at a corner. Check that the conversion to meters is applied once.|Si da 1700 metros, pregunta qué recorrido gira en una esquina. Revisa que convierta a metros una sola vez.'
  }
};


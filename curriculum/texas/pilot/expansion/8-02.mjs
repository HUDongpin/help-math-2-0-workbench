export default {
  '8.8D': {
    short:'Carry angles across|Traslada los ángulos',
    terms:[
      ['Alternate interior angles|Ángulos alternos internos','Angles between two lines on opposite sides of a transversal. They match when the lines are parallel.|Ángulos entre dos rectas en lados opuestos de una transversal. Son iguales si las rectas son paralelas.'],
      ['Angle-angle similarity|Semejanza ángulo-ángulo','Two triangles are similar if two angles in one match two in the other.|Dos triángulos son semejantes si dos ángulos de uno coinciden con dos del otro.']
    ],
    cues:[
      'Draw a triangle with base angles of fifty and seventy degrees. Through its top vertex draw a line parallel to the base.|Dibuja un triángulo con ángulos de cincuenta y setenta grados en la base. Traza por el vértice superior una paralela a la base.',
      'Each slanted side crosses the parallel lines. Find the alternate interior angle matching each base angle.|Cada lado inclinado corta las paralelas. Busca el ángulo alterno interno que corresponde a cada ángulo de la base.',
      'The two matching angles and the top angle fill a straight angle. Find the top angle and its adjacent exterior angle.|Los dos ángulos correspondientes y el superior completan un ángulo llano. Calcula el superior y su exterior adyacente.'
    ],
    board:[['Position|Posición','Given or rule|Dato o regla','Degrees|Grados'],['Left match|Par izquierdo','Left base 50°|Base izquierda 50°','?'],['Right match|Par derecho','Right base 70°|Base derecha 70°','?'],['Top|Superior','Straight total 180°|Total llano 180°','?'],['Exterior|Exterior','180° − top|180° − superior','?']],
    build:[['Left match (°)|Par izquierdo (°)',50],['Right match (°)|Par derecho (°)',70],['Top (°)|Superior (°)',60],['Exterior (°)|Exterior (°)',120]],
    reason:['Why does a second triangle with those same two base angles have the same shape?|¿Por qué otro triángulo con esos dos ángulos de base tiene la misma forma?','Two equal angle pairs guarantee AA similarity.|Dos pares de ángulos iguales garantizan la semejanza AA.','Equal angles force all sides to have identical lengths in both triangles.|Los ángulos iguales obligan a que ambos triángulos tengan lados de idénticas longitudes.','All triangles have the same shape.|Todos los triángulos tienen la misma forma.','Consider what happens to the angles if a picture is enlarged.|Piensa qué pasa con los ángulos al ampliar una imagen.','The two pairs fix the third angle as well. The scale can still change.|Los dos pares también determinan el tercer ángulo. La escala aún puede cambiar.'],
    warmups:[
      ['A transversal cuts two parallel lines. An interior angle is 68 degrees. What is its alternate interior angle?|Una transversal corta dos paralelas. Un ángulo interior mide 68 grados. ¿Cuánto mide su alterno interno?','68°','112°','22°','Follow the transversal to the opposite side between the lines.|Sigue la transversal hasta el lado opuesto entre las rectas.','Parallel lines give equal alternate interior angles.|Las rectas paralelas determinan ángulos alternos internos iguales.'],
      ['An exterior angle forms a straight line with a triangle angle of 83 degrees. Find the exterior angle.|Un ángulo exterior forma una recta con un ángulo de 83 grados de un triángulo. Halla el exterior.','97°','83°','7°','Use a straight angle as the whole.|Usa un ángulo llano como total.','The two angles sum to 180°, so the exterior is 180° − 83° = 97°.|Los dos suman 180°, así que el exterior mide 180° − 83° = 97°.']
    ],
    checks:[
      ['How do the parallel line and base angles determine the top and exterior angles?|¿Cómo determinan la paralela y los ángulos de la base el superior y el exterior?','Top 65°, exterior 115°|Superior 65°, exterior 115°','Top 115°, exterior 65°|Superior 115°, exterior 65°','Top 75°, exterior 105°|Superior 75°, exterior 105°','Mark the two alternate interior angles along the parallel.|Marca los dos alternos internos junto a la paralela.','The matching 52° and 63° use 115° of a straight angle. The remaining top angle is 65°, and its supplement is 115°.|Los 52° y 63° correspondientes ocupan 115° del ángulo llano. Quedan 65° para el superior y su suplemento mide 115°.'],
      ['Would matching both base angles force similarity?|¿Bastaría que coincidieran ambos ángulos de la base para garantizar la semejanza?','Yes, by the two matching angles.|Sí, por los dos ángulos iguales.','Only if the bases have equal lengths.|Solo si las bases tienen la misma longitud.','Only if both triangles are right triangles.|Solo si ambos triángulos son rectángulos.','Decide whether size matters for similarity.|Decide si el tamaño importa para la semejanza.','AA applies to any two triangles with two matching angle pairs. Equal base lengths are unnecessary.|AA se aplica a dos triángulos con dos pares de ángulos iguales. Las bases pueden tener longitudes distintas.']
    ],
    model:'Use one color for each transversal and mark its alternate interior angle pair. Extend a slanted side and ask how the two remote angles together match the exterior angle.|Usa un color para cada transversal y marca su par de alternos internos. Prolonga un lado inclinado y pregunta por qué los dos ángulos no adyacentes suman el exterior.',
    task:'A triangle has a 132-degree exterior angle at the top and a left base angle of 57 degrees. Use a parallel through the top to explain the remaining angles. Could a triangle with angles 57 and 75 degrees have the same shape? Justify.|Un triángulo tiene un ángulo exterior superior de 132 grados y un ángulo izquierdo de la base de 57 grados. Usa una paralela por el vértice superior para explicar los ángulos restantes. ¿Puede tener la misma forma un triángulo con ángulos de 57 y 75 grados? Justifica.',
    fields:[['Top interior (°)|Interior superior (°)',48],['Right base (°)|Base derecha (°)',75]],
    why:'The top interior is 180° − 132° = 48°. The parallel copies the base angles, so the right one is 132° − 57° = 75°. Two equal angle pairs prove AA similarity.|El interior superior mide 180° − 132° = 48°. La paralela reproduce los ángulos de la base, así que el derecho mide 132° − 57° = 75°. Dos pares de ángulos iguales demuestran la semejanza AA.',
    rubric:'Require a drawing with the parallel and matching pairs. If the learner concludes congruence, ask whether the base could be twice as long.|Pide un dibujo con la paralela y los pares correspondientes. Si concluye que hay congruencia, pregunta si la base podría medir el doble.'
  },
  '8.3A': {
    short:'Find one scale factor|Busca un solo factor',
    terms:[
      ['Dilation|Dilatación','A scaling about a center that multiplies all distances from that center by the same positive factor.|Cambio de escala desde un centro que multiplica todas las distancias a ese centro por el mismo factor positivo.'],
      ['Corresponding sides|Lados correspondientes','Sides connecting matching vertices in two figures.|Lados que unen vértices correspondientes de dos figuras.']
    ],
    cues:[
      'A triangular sign has sides five, twelve and thirteen inches. A printer enlarges the shortest side to seven and a half inches.|Un letrero triangular tiene lados de cinco, doce y trece pulgadas. Una impresora amplía el lado menor a siete pulgadas y media.',
      'Divide the new shortest length by the original. A dilation uses that same factor for every side.|Divide la nueva longitud menor entre la original. Una dilatación usa ese mismo factor para cada lado.',
      'Compute the two missing lengths. Check each image-to-original ratio and explain the pattern.|Calcula las dos longitudes que faltan. Comprueba cada razón de la imagen al original y explica el patrón.'
    ],
    board:[['Side|Lado','Original (in)|Original (pulg.)','Image (in)|Imagen (pulg.)','Image ÷ original|Imagen ÷ original'],['AB','5','7.5','?'],['BC','12','?','?'],['CA','13','?','?']],
    build:[['Ratio AB|Razón AB',1.5],['Image BC|Imagen de BC',18],['Ratio BC|Razón BC',1.5],['Image CA|Imagen de CA',19.5],['Ratio CA|Razón CA',1.5]],
    reason:['What would go wrong if you added two and a half inches to every side?|¿Qué fallaría si sumaras dos pulgadas y media a cada lado?','The side ratios would differ.|Las razones entre lados correspondientes serían distintas.','The new lengths would all be equal.|Todas las longitudes nuevas serían iguales.','The factor would stay 1.5.|El factor seguiría siendo 1.5.','Compare 14.5 divided by 12 with 7.5 divided by 5.|Compara 14.5 entre 12 con 7.5 entre 5.','The side of length 12 needs to become 18. Adding 2.5 gives 14.5 and changes the shape.|El lado de 12 debe pasar a 18. Sumar 2.5 da 14.5 y cambia la forma.'],
    warmups:[
      ['An image side measures eight and its original measures twelve. What is the scale factor?|Un lado de la imagen mide ocho y el original doce. ¿Cuál es el factor de escala?','2/3','3/2','4','A reduction needs a factor below 1.|Una reducción requiere un factor menor que 1.','The ratio is 8/12 = 2/3.|La razón es 8/12 = 2/3.'],
      ['A side of length nine is dilated by four thirds. What is its image length?|Un lado de longitud nueve se dilata con factor cuatro tercios. ¿Cuánto mide su imagen?','12','6.75','13','Find one third of nine, then use four such parts.|Halla un tercio de nueve y usa cuatro partes así.','9 × 4/3 = 12 units.|9 × 4/3 = 12 unidades.']
    ],
    checks:[
      ['Which ratios compare each image side to its matching original?|¿Qué razones comparan cada lado de la imagen con su original?','4.5/3 = 6/4 = 7.5/5 = 1.5','3/4.5 = 4/6 = 5/7.5 = 2/3','4.5/4 = 6/5 = 7.5/3 = 1.5','Keep the image lengths in the numerators.|Mantén las longitudes de la imagen en los numeradores.','Each image length divided by the corresponding original gives 1.5. The reciprocal compares the reverse direction.|Cada longitud de la imagen entre la original correspondiente da 1.5. El recíproco compara en sentido inverso.'],
      ['What holds for every positive dilation?|¿Qué se cumple en toda dilatación de factor positivo?','Every side length is multiplied by the same factor.|Todas las longitudes se multiplican por el mismo factor.','Each side increases by 1.5 units.|Cada lado aumenta en 1.5 unidades.','Only the longest side changes.|Solo cambia el lado mayor.','Imagine reducing a figure instead of enlarging it.|Imagina reducir una figura en lugar de ampliarla.','The factor can be above or below 1. All corresponding lengths share that ratio.|El factor puede ser mayor o menor que 1. Todas las longitudes correspondientes comparten esa razón.']
    ],
    model:'Color the three pairs of sides separately. Write one ratio for each color in the same direction and ask how to catch an accidental reversal.|Colorea por separado los tres pares de lados. Escribe una razón por color en el mismo sentido y pregunta cómo detectar una inversión accidental.',
    task:'A triangle has side lengths 9, 12 and 15 centimeters. In a reduced copy the shortest side is 6 centimeters. Give the scale factor in lowest terms and the other two lengths. Show all three matching ratios.|Un triángulo tiene lados de 9, 12 y 15 centímetros. En una copia reducida el lado menor mide 6 centímetros. Da el factor de escala como fracción simplificada y las otras dos longitudes. Muestra las tres razones correspondientes.',
    fields:[['Scale numerator in lowest terms|Numerador del factor simplificado',2],['Scale denominator in lowest terms|Denominador del factor simplificado',3],['New middle side (cm)|Nuevo lado intermedio (cm)',8],['New longest side (cm)|Nuevo lado mayor (cm)',10]],
    why:'The factor 6/9 reduces to 2/3. The other sides become 12 × 2/3 = 8 and 15 × 2/3 = 10. Check 6/9 = 8/12 = 10/15.|El factor 6/9 se reduce a 2/3. Los otros lados pasan a 12 × 2/3 = 8 y 15 × 2/3 = 10. Comprueba 6/9 = 8/12 = 10/15.',
    rubric:'If the answer uses 3/2, ask whether the copied side should be shorter than 9. Require the same order in all three ratios.|Si usa 3/2, pregunta si el lado de la copia debe ser menor que 9. Pide el mismo orden en las tres razones.'
  },
  '8.3B': {
    short:'Compare two triangles|Compara dos triángulos',
    terms:[
      ['Preimage|Figura original','The figure before a transformation.|Figura antes de una transformación.'],
      ['Image|Imagen','The figure obtained after applying the transformation.|Figura obtenida al aplicar la transformación.']
    ],
    cues:[
      'Plot the triangle with vertices A, B and C from the table. Its horizontal and vertical sides form a right angle.|Grafica el triángulo con vértices A, B y C de la tabla. Sus lados horizontal y vertical forman un ángulo recto.',
      'Dilate from the origin by one half. Place each new vertex halfway from the origin to the original point.|Aplica una dilatación desde el origen con factor un medio. Sitúa cada nuevo vértice a mitad de camino entre el origen y el punto original.',
      'Connect the new vertices. Compare the two leg lengths and the angle where they meet.|Une los nuevos vértices. Compara las longitudes de los catetos y el ángulo donde se encuentran.'
    ],
    board:[['Point|Punto','x','y','x′','y′'],['A','−6','−2','?','?'],['B','2','−2','?','?'],['C','2','4','?','?']],
    build:[['x′ of A|x′ de A',-3],['y′ of A|y′ de A',-1],['x′ of B|x′ de B',1],['y′ of B|y′ de B',-1],['x′ of C|x′ de C',1],['y′ of C|y′ de C',2]],
    reason:['How do the new legs and the angle at B compare with the originals?|¿Cómo se comparan los nuevos catetos y el ángulo en B con los originales?','Legs 4 and 3, angle 90°|Catetos 4 y 3, ángulo 90°','Legs 4 and 3, angle 45°|Catetos 4 y 3, ángulo 45°','Legs 8 and 6, angle 90°|Catetos 8 y 6, ángulo 90°','Count grid spaces and check whether the two sides are still perpendicular.|Cuenta los espacios y verifica si los lados siguen perpendiculares.','The legs shrink from 8 and 6 to 4 and 3. A horizontal and a vertical line still meet at 90°.|Los catetos pasan de 8 y 6 a 4 y 3. Una recta horizontal y otra vertical siguen formando 90°.'],
    warmups:[
      ['What is the distance from negative five to three along a horizontal axis?|¿Qué distancia hay de menos cinco a tres en un eje horizontal?','8','2','−8','Count the spaces on both sides of zero.|Cuenta los espacios a ambos lados del cero.','There are 5 units to zero and 3 more to the right, totaling 8.|Hay 5 unidades hasta cero y 3 más a la derecha, en total 8.'],
      ['Which point is halfway from the origin to the point with coordinates four and negative six?|¿Qué punto está a mitad de camino del origen al punto de coordenadas cuatro y menos seis?','(2, −3)','(2, 3)','(8, −12)','Halve both signed coordinates.|Divide ambas coordenadas con su signo entre dos.','4 ÷ 2 = 2 and −6 ÷ 2 = −3. The point stays below the horizontal axis.|4 ÷ 2 = 2 y −6 ÷ 2 = −3. El punto sigue debajo del eje horizontal.']
    ],
    checks:[
      ['Which ordered list gives the three new vertices?|¿Qué lista ordenada da los tres vértices nuevos?','(−4, 2), (4, 2), (4, 6)','(−4, 1), (4, 1), (4, 3)','(0, 3), (4, 3), (4, 5)','Double each coordinate, keeping its sign.|Duplica cada coordenada conservando el signo.','Both coordinates double. In particular, the first x moves from −2 to −4, farther from zero.|Ambas coordenadas se duplican. En particular, la primera x pasa de −2 a −4, más lejos del cero.'],
      ['Which comparison fits the two plotted triangles?|¿Qué comparación concuerda con los dos triángulos graficados?','AB doubles from 4 to 8, BC from 2 to 4, and the angle at B stays 90°.|AB pasa de 4 a 8, BC de 2 a 4 y el ángulo en B sigue midiendo 90°.','Every length and angle doubles.|Cada longitud y cada ángulo se duplica.','Only the horizontal length doubles.|Solo se duplica la longitud horizontal.','Compare coordinate differences and look at the corner at B.|Compara diferencias de coordenadas y observa el vértice B.','The factor 2 doubles all lengths. The legs remain perpendicular and all corresponding angles match.|El factor 2 duplica todas las longitudes. Los catetos siguen perpendiculares y los ángulos correspondientes son iguales.']
    ],
    model:'Use two colors for the original triangle and its image. Ask the learner to trace a ray from the origin through each pair of matching points and count lengths on the grid.|Usa dos colores para el triángulo original y su imagen. Pide que trace una semirrecta desde el origen por cada par de puntos correspondientes y cuente las longitudes en la cuadrícula.',
    task:'Plot A at (1, 1), B at (5, 1) and C at (5, 4). Triple both coordinates about the origin and draw the new triangle. Give the image of C, both new leg lengths and the angle at the new B. Explain which features stay fixed.|Grafica A en (1, 1), B en (5, 1) y C en (5, 4). Triplica ambas coordenadas desde el origen y dibuja el triángulo nuevo. Da la imagen de C, los dos catetos nuevos y el ángulo en el nuevo B. Explica qué se conserva.',
    fields:[['x′ of C|x′ de C',15],['y′ of C|y′ de C',12],['A′B′',12],['B′C′',9],['Angle at B′ (°)|Ángulo en B′ (°)',90]],
    why:'A′(3, 3), B′(15, 3) and C′(15, 12) give legs 15 − 3 = 12 and 12 − 3 = 9. The angle at B′ stays 90° and all angles are preserved.|A′(3, 3), B′(15, 3) y C′(15, 12) dan catetos de 15 − 3 = 12 y 12 − 3 = 9. El ángulo en B′ sigue en 90° y todos los ángulos se conservan.',
    rubric:'If the legs are reported as 15 and 12, ask where each segment starts. Check the plotted vertices as well as the numbers.|Si da catetos de 15 y 12, pregunta dónde empieza cada segmento. Revisa los vértices graficados además de los números.'
  },
  '8.3C': {
    short:'Scale about zero|Escala desde el origen',
    terms:[
      ['Center of dilation|Centro de dilatación','The fixed point from which distances are scaled.|Punto fijo desde el que se multiplican las distancias por un factor.'],
      ['Ray|Semirrecta','Part of a line beginning at one point and continuing in one direction.|Parte de una recta que comienza en un punto y continúa en un sentido.']
    ],
    cues:[
      'A map is enlarged about the origin by a factor of three halves. Track three landmarks.|Un mapa se amplía desde el origen con factor tres medios. Sigue tres puntos de referencia.',
      'For each signed coordinate, divide by two and multiply by three. Zero stays zero.|Para cada coordenada con su signo, divide entre dos y multiplica por tres. El cero sigue siendo cero.',
      'Find the new coordinates and draw the rays from the origin. Compare each distance with its original.|Halla las coordenadas nuevas y traza las semirrectas desde el origen. Compara cada distancia con la original.'
    ],
    board:[['Point|Punto','x','y','x′','y′'],['P','−4','6','?','?'],['Q','8','−2','?','?'],['R','0','−6','?','?']],
    build:[['x′ of P|x′ de P',-6],['y′ of P|y′ de P',9],['x′ of Q|x′ de Q',12],['y′ of Q|y′ de Q',-3],['x′ of R|x′ de R',0],['y′ of R|y′ de R',-9]],
    reason:['Which rule explains all three images?|¿Qué regla explica las tres imágenes?','(x, y) → (3x/2, 3y/2)','(x, y) → (x + 1.5, y + 1.5)','(x, y) → (2x/3, 2y/3)','Try the rule on the point with a zero coordinate first.|Prueba primero la regla en el punto con una coordenada cero.','Both coordinates multiply by 3/2. The distance along each ray also grows by that factor.|Ambas coordenadas se multiplican por 3/2. La distancia sobre cada semirrecta también crece por ese factor.'],
    warmups:[
      ['A dilation about the origin has factor two fifths. What happens to a distance of fifteen from the origin?|Una dilatación desde el origen tiene factor dos quintos. ¿Qué pasa con una distancia de quince al origen?','It becomes 6.|Pasa a 6.','It becomes 37.5.|Pasa a 37.5.','It becomes 13.|Pasa a 13.','Take two of five equal parts.|Toma dos de cinco partes iguales.','15 ÷ 5 × 2 = 6 units.|15 ÷ 5 × 2 = 6 unidades.'],
      ['Which point never moves under a dilation centered at the origin, for any positive factor?|¿Qué punto permanece fijo en una dilatación con centro en el origen para cualquier factor positivo?','(0, 0)','(1, 1)','(0, 1)','Multiply each coordinate by a factor of 2 as a test.|Prueba multiplicar cada coordenada por un factor de 2.','Both coordinates of the origin stay zero for every factor.|Ambas coordenadas del origen se mantienen en cero para todo factor.']
    ],
    checks:[
      ['Which rule and image go together for the given point?|¿Qué regla e imagen corresponden al punto dado?','(3x/4, 3y/4) → (−6, 9)','(4x/3, 4y/3) → (−6, 9)','(3x/4, 3y/4) → (6, 9)','Take three quarters of each signed coordinate.|Toma tres cuartos de cada coordenada con su signo.','−8 ÷ 4 × 3 = −6 and 12 ÷ 4 × 3 = 9.|Se obtiene −8 ÷ 4 × 3 = −6 y 12 ÷ 4 × 3 = 9.'],
      ['Where does the image lie relative to the origin and P?|¿Dónde queda la imagen respecto al origen y a P?','On the same ray at 3/4 of the distance|En la misma semirrecta a 3/4 de la distancia','On the opposite ray at 3/4 of the distance|En la semirrecta opuesta a 3/4 de la distancia','On the same ray at 4/3 of the distance|En la misma semirrecta a 4/3 de la distancia','Compare the factor with zero and one.|Compara el factor con cero y uno.','A positive factor keeps the direction. A factor below 1 brings the image closer to the center.|Un factor positivo conserva el sentido. Un factor menor que 1 acerca la imagen al centro.']
    ],
    model:'Graph P and its image. Mark halfway along the original ray segment, then extend the segment by that half. Ask how the diagram shows multiplication by three halves.|Grafica P y su imagen. Marca la mitad del segmento original sobre la semirrecta y prolóngalo esa misma mitad. Pregunta cómo se ve la multiplicación por tres medios.',
    task:'A dilation about the origin sends (6, 8) to (3, 4). Find the scale factor and the image of (−10, 4). Write the general rule and explain on a graph how the distance from the origin changes.|Una dilatación desde el origen lleva (6, 8) a (3, 4). Halla el factor de escala y la imagen de (−10, 4). Escribe la regla general y explica en una gráfica cómo cambia la distancia al origen.',
    fields:[['Scale factor|Factor de escala',0.5],['New x|Nueva x',-5],['New y|Nueva y',2]],
    why:'3/6 = 4/8 = 1/2. The rule (x, y) → (x/2, y/2) sends (−10, 4) to (−5, 2). Each distance from the origin halves.|3/6 = 4/8 = 1/2. La regla (x, y) → (x/2, y/2) lleva (−10, 4) a (−5, 2). Cada distancia al origen se reduce a la mitad.',
    rubric:'If only x changes, ask whether the image still lies on the same ray. Require the same scale factor on both coordinates.|Si solo cambia x, pregunta si la imagen aún está en la misma semirrecta. Pide el mismo factor en ambas coordenadas.'
  },
  '8.10D': {
    short:'Trace and tile|Traza y cubre',
    terms:[
      ['Perimeter|Perímetro','Total length around a polygon.|Longitud total del contorno de un polígono.'],
      ['Area scale factor|Factor de escala del área','The ratio of the new area to the original area after a dilation.|Razón entre el área nueva y la original después de una dilatación.']
    ],
    cues:[
      'Draw a four by three rectangle on grid paper. Make a second rectangle by doubling both dimensions.|Dibuja un rectángulo de cuatro por tres en papel cuadriculado. Haz otro duplicando ambas dimensiones.',
      'Trace the outer edges for perimeter. Count the rows and columns of squares for area.|Recorre los bordes para hallar el perímetro. Cuenta filas y columnas de cuadrados para hallar el área.',
      'Find the new perimeter and area. How many copies of the small rectangle fit in the large one?|Calcula el perímetro y el área nuevos. ¿Cuántas copias del rectángulo pequeño caben en el grande?'
    ],
    board:[['Figure|Figura','Width|Ancho','Height|Alto','Perimeter|Perímetro','Area|Área'],['Original|Original','4','3','14','12'],['Double|Doble','?','?','?','?'],['New ÷ old|Nuevo ÷ original','2','2','?','?']],
    build:[['New width|Ancho nuevo',8],['New height|Alto nuevo',6],['New perimeter|Perímetro nuevo',28],['New area|Área nueva',48],['Perimeter factor|Factor del perímetro',2],['Area factor|Factor del área',4]],
    reason:['Why does doubling the sides give four copies worth of area?|¿Por qué duplicar los lados da un área equivalente a cuatro copias?','Two copies fit across and two fit down.|Caben dos copias a lo ancho y dos a lo alto.','The original has four sides.|La figura original tiene cuatro lados.','Each new side is four times as long.|Cada lado nuevo mide cuatro veces el original.','Draw a line halfway across each dimension.|Traza una línea a la mitad de cada dimensión.','Each dimension contributes a factor of 2. Their product is 2 × 2 = 4.|Cada dimensión aporta un factor de 2. Su producto es 2 × 2 = 4.'],
    warmups:[
      ['A triangle has perimeter eighteen. A dilation triples each side. What is the new perimeter?|Un triángulo tiene perímetro dieciocho. Una dilatación triplica cada lado. ¿Cuál es el perímetro nuevo?','54','162','21','Add the tripled lengths.|Suma las longitudes triplicadas.','Tripling each term triples their sum, giving 3 × 18 = 54.|Triplicar cada término triplica su suma, así que 3 × 18 = 54.'],
      ['A square of area sixty-four is reduced by a length factor of one half. What area remains?|Un cuadrado de área sesenta y cuatro se reduce con factor de longitud un medio. ¿Qué área queda?','16','32','8','Apply the factor to the side length first.|Aplica el factor primero al lado.','The side shrinks from 8 to 4, so the area becomes 4² = 16.|El lado pasa de 8 a 4, así que el área queda en 4² = 16.']
    ],
    checks:[
      ['Which new sides and perimeter result from the given dilation?|¿Qué lados y perímetro nuevos resultan de la dilatación dada?','12 cm, 9 cm, 42 cm','12 cm, 9 cm, 21 cm','16 cm, 12 cm, 56 cm','Scale both sides, then include two of each.|Multiplica ambos lados por el factor y cuenta dos de cada uno.','The dimensions become 12 and 9. The perimeter is 2 × 21 = 42 cm, or 3/2 of 28 cm.|Las dimensiones pasan a 12 y 9. El perímetro es 2 × 21 = 42 cm, o 3/2 de 28 cm.'],
      ['What is the new area and its ratio to the original?|¿Cuál es el área nueva y su razón respecto a la original?','108 cm², 9/4','72 cm², 3/2','108 cm², 3/2','Compare the two width-times-height products.|Compara ambos productos de ancho por altura.','12 × 9 = 108. Dividing by 8 × 6 = 48 gives 9/4, the square of 3/2.|12 × 9 = 108. Dividir entre 8 × 6 = 48 da 9/4, el cuadrado de 3/2.']
    ],
    model:'Outline a 4 by 3 rectangle. Tile its doubled image with four original copies. Ask which edges of the tiles are inside and therefore contribute no perimeter.|Traza un rectángulo de 4 por 3. Cubre su ampliación al doble con cuatro copias. Pregunta qué bordes quedan dentro y por eso no aportan perímetro.',
    task:'Reduce a 15 by 9 centimeter rectangle by a scale factor of two thirds. Sketch both figures. Find the new perimeter and area. Give the new-to-original area ratio as a fraction in lowest terms and explain why it differs from the length factor.|Reduce un rectángulo de 15 por 9 centímetros con factor dos tercios. Dibuja ambas figuras. Halla el perímetro y el área nuevos. Da la razón del área nueva a la original como fracción simplificada y explica por qué difiere del factor de longitud.',
    fields:[['New perimeter (cm)|Perímetro nuevo (cm)',32],['New area (cm²)|Área nueva (cm²)',60],['Area ratio numerator|Numerador de la razón de áreas',4],['Area ratio denominator|Denominador de la razón de áreas',9]],
    why:'The new sides are 10 and 6. Perimeter is 2 × 16 = 32 cm and area is 60 cm². The ratio 60/135 = 4/9 equals (2/3)².|Los nuevos lados miden 10 y 6. El perímetro es 2 × 16 = 32 cm y el área es 60 cm². La razón 60/135 = 4/9 equivale a (2/3)².',
    rubric:'If both ratios are two thirds, ask the learner to show where each factor appears in width times height.|Si ambas razones son dos tercios, pide que muestre dónde aparece cada factor en el producto de ancho por altura.'
  },
  '8.10C': {
    short:'Turn a point|Gira un punto',
    terms:[
      ['Rotation|Rotación','A turn through a chosen angle around a fixed center.|Giro de un ángulo determinado alrededor de un centro fijo.'],
      ['Reflection|Reflexión','A flip across a line that places matching points at equal perpendicular distances from the line.|Volteo respecto de una recta que deja los puntos correspondientes a la misma distancia perpendicular de ella.']
    ],
    cues:[
      'Plot a point three units right and two units up from the origin. Turn it in quarter turns counterclockwise about the origin.|Marca un punto tres unidades a la derecha y dos hacia arriba desde el origen. Gíralo por cuartos de vuelta en sentido antihorario alrededor del origen.',
      'Each quarter turn sends a rightward step up and an upward step left. Switch the coordinates and negate the old vertical coordinate.|Cada cuarto de vuelta manda un paso a la derecha hacia arriba y un paso hacia arriba a la izquierda. Intercambia las coordenadas y cambia el signo de la antigua coordenada vertical.',
      'Record each turn from the start. Why does a full turn return both coordinates to their original values?|Anota cada giro desde el inicio. ¿Por qué una vuelta completa devuelve ambas coordenadas a sus valores originales?'
    ],
    board:[['Total turn|Giro total','x','y'],['0°','3','2'],['90°','?','?'],['180°','?','?'],['270°','?','?'],['360°','3','2']],
    build:[['x at 90°|x a 90°',-2],['y at 90°|y a 90°',3],['x at 180°|x a 180°',-3],['y at 180°|y a 180°',-2],['x at 270°|x a 270°',2],['y at 270°|y a 270°',-3]],
    reason:['Which rule represents a counterclockwise turn of 270 degrees about the origin?|¿Qué regla representa un giro antihorario de 270 grados alrededor del origen?','(x, y) → (y, −x)','(x, y) → (−y, x)','(x, y) → (−x, −y)','Three counterclockwise quarter turns equal one clockwise quarter turn.|Tres cuartos de vuelta antihorarios equivalen a un cuarto de vuelta horario.','A clockwise quarter turn sends up to right and right to down.|Al girar un cuarto de vuelta en sentido horario, arriba pasa a la derecha y la derecha pasa hacia abajo.'],
    warmups:[
      ['Translate the point (−1, 5) three units right and four down. Where does it land?|Traslada el punto (−1, 5) tres unidades a la derecha y cuatro abajo. ¿Dónde queda?','(2, 1)','(−4, 9)','(2, 9)','Horizontal changes affect x and vertical changes affect y.|Los cambios horizontales afectan a x y los verticales a y.','Add 3 to −1 and subtract 4 from 5 to get (2, 1).|Suma 3 a −1 y resta 4 de 5 para obtener (2, 1).'],
      ['Reflect the point (−4, 6) across the vertical axis. Which image results?|Refleja el punto (−4, 6) sobre el eje vertical. ¿Qué imagen resulta?','(4, 6)','(−4, −6)','(4, −6)','Keep the height unchanged.|Mantén la altura sin cambio.','Reflection over the y-axis negates x and preserves y.|La reflexión sobre el eje y cambia el signo de x y conserva y.']
    ],
    checks:[
      ['Start fresh each time. Which list gives the translation, reflection over x and reflection over y?|Empieza de nuevo cada vez. ¿Qué lista da la traslación, la reflexión sobre x y la reflexión sobre y?','(−3, −1), (2, 3), (−2, −3)','(−3, −1), (−2, −3), (2, 3)','(7, −5), (2, 3), (−2, −3)','For each reflection, keep the coordinate along the mirror axis.|En cada reflexión conserva la coordenada del eje que sirve de espejo.','The translation gives (2 − 5, −3 + 2). Reflecting over x negates y. Reflecting over y negates x.|La traslación da (2 − 5, −3 + 2). Reflejar sobre x cambia el signo de y. Reflejar sobre y cambia el de x.'],
      ['Which list gives the four counterclockwise turns in order?|¿Qué lista da los cuatro giros antihorarios en orden?','(3, 2), (−2, 3), (−3, −2), (2, −3)','(−3, −2), (−2, 3), (3, 2), (2, −3)','(3, 2), (2, 3), (−3, 2), (2, −3)','Apply the quarter-turn rule successively to trace the orbit.|Aplica la regla de un cuarto de vuelta repetidamente para recorrer la órbita.','One quarter turn maps (x, y) to (−y, x). Repeating gives (−x, −y), then (y, −x), then (x, y).|Un cuarto de vuelta lleva (x, y) a (−y, x). Al repetir se obtiene (−x, −y), luego (y, −x) y finalmente (x, y).']
    ],
    model:'Rotate tracing paper around the origin. Mark the basis directions first and ask why the old vertical coordinate changes sign when it becomes horizontal.|Gira papel transparente alrededor del origen. Marca primero los sentidos positivos de los ejes y pregunta por qué la antigua coordenada vertical cambia de signo al pasar a horizontal.',
    task:'Start at (−5, 2) for each move. Translate right 3 and down 4, reflect over the horizontal axis, then separately rotate 90 degrees counterclockwise about the origin. Plot all three images and write each rule.|Empieza en (−5, 2) para cada movimiento. Haz una traslación de 3 a la derecha y 4 abajo, una reflexión sobre el eje horizontal y, por separado, un giro antihorario de 90 grados alrededor del origen. Grafica las tres imágenes y escribe cada regla.',
    fields:[['Translation x|Traslación x',-2],['Translation y|Traslación y',-2],['Reflection x|Reflexión x',-5],['Reflection y|Reflexión y',-2],['Rotation x|Giro x',-2],['Rotation y|Giro y',-5]],
    why:'Translation uses (x + 3, y − 4), giving (−2, −2). Reflection uses (x, −y), giving (−5, −2). Rotation uses (−y, x), giving (−2, −5).|La traslación usa (x + 3, y − 4) y da (−2, −2). La reflexión usa (x, −y) y da (−5, −2). El giro usa (−y, x) y da (−2, −5).',
    rubric:'Check that all three arrows start at the original point. If rotation and reflection agree, ask which move exchanges coordinates.|Verifica que las tres flechas partan del punto original. Si el giro y la reflexión coinciden, pregunta qué movimiento intercambia coordenadas.'
  },
  '8.10A': {
    short:'Follow the labels|Sigue las letras',
    terms:[
      ['Orientation|Orientación','The clockwise or counterclockwise order of labeled vertices around a figure.|Orden horario o antihorario de los vértices rotulados al recorrer una figura.'],
      ['Congruent figures|Figuras congruentes','Figures that match exactly in shape and size after rigid motions.|Figuras que coinciden en forma y tamaño mediante movimientos rígidos.']
    ],
    cues:[
      'Plot A, B and C in order. Trace the path around the triangle counterclockwise.|Grafica A, B y C en orden. Recorre el triángulo en sentido antihorario.',
      'Reflect the triangle across the horizontal axis. Keep each horizontal coordinate and change the sign of its vertical coordinate.|Refleja el triángulo sobre el eje horizontal. Conserva cada coordenada horizontal y cambia el signo de la coordenada vertical.',
      'Trace the new labels in the same order. What happens to the direction of travel and to the side lengths?|Recorre las nuevas letras en el mismo orden. ¿Qué pasa con el sentido del recorrido y las longitudes de los lados?'
    ],
    board:[['Vertex|Vértice','x','y','x′','y′'],['A','1','1','1','?'],['B','5','1','5','?'],['C','1','4','1','?']],
    build:[['New y of A|Nueva y de A',-1],['New y of B|Nueva y de B',-1],['New y of C|Nueva y de C',-4]],
    reason:['What do you observe after this reflection?|¿Qué observas después de esta reflexión?','Clockwise order and unchanged lengths|Orden horario y longitudes iguales','Counterclockwise order and unchanged lengths|Orden antihorario y longitudes iguales','Clockwise order and doubled lengths|Orden horario y longitudes dobles','Walk from A to B. Which side of that path contains C before and after the flip?|Recorre de A a B. ¿En qué lado del camino queda C antes y después de reflejar?','C moves from above the horizontal edge to below its image. A reflection reverses the order while keeping lengths.|C pasa de estar arriba del lado horizontal a estar debajo de su imagen. La reflexión invierte el sentido y conserva las longitudes.'],
    warmups:[
      ['A triangle turns halfway around the origin. Its labeled vertices were clockwise. What is their new order?|Un triángulo da media vuelta alrededor del origen. Sus vértices estaban en sentido horario. ¿Cuál es el nuevo sentido?','Clockwise|Horario','Counterclockwise|Antihorario','No order remains|Ya no hay orden','Turn the paper without flipping it over.|Gira el papel sin voltearlo.','Rotating the page changes where the figure points but keeps its vertex order.|Girar la página cambia hacia dónde apunta la figura y conserva el orden de los vértices.'],
      ['What changes under a translation four units left?|¿Qué cambia al trasladar cuatro unidades a la izquierda?','Each x decreases by 4.|Cada x disminuye en 4.','All lengths decrease by 4.|Todas las longitudes disminuyen en 4.','The orientation reverses.|El sentido se invierte.','Move every point by the same vector.|Desplaza cada punto por el mismo vector.','Subtracting 4 from every x leaves differences between coordinates unchanged.|Restar 4 a todas las x conserva las diferencias entre las coordenadas.']
    ],
    checks:[
      ['Which moves keep the original counterclockwise order?|¿Qué movimientos conservan el sentido antihorario original?','Translation, rotation and dilation|Traslación, giro y dilatación','Translation, rotation and reflection|Traslación, giro y reflexión','Reflection and dilation only|Solo reflexión y dilatación','Trace the labels instead of judging which way one side points.|Recorre las letras en vez de fijarte solo en la dirección de un lado.','A slide, turn or positive scaling keeps the order. The mirror image reverses it.|Un deslizamiento, giro o cambio de escala positivo conserva el sentido. La imagen reflejada lo invierte.'],
      ['Which three images are congruent to the original?|¿Qué tres imágenes son congruentes con el original?','Translation, rotation and reflection|Traslación, giro y reflexión','Rotation, reflection and dilation|Giro, reflexión y dilatación','Translation, rotation and dilation|Traslación, giro y dilatación','Check the length of a single corresponding side first.|Comprueba primero la longitud de un lado correspondiente.','The dilation by 2 doubles all sides. The three rigid motions preserve all lengths and angles.|La dilatación de factor 2 duplica los lados. Los tres movimientos rígidos conservan longitudes y ángulos.']
    ],
    model:'Trace the labeled triangle onto transparent paper. Slide it, turn it and flip it. Ask the learner to report the direction of the letter path and whether the tracing still fits.|Calca el triángulo rotulado en papel transparente. Deslízalo, gíralo y voltéalo. Pide que indique el sentido del recorrido de las letras y si el calco aún coincide.',
    task:'A triangle labeled clockwise has a side 6 units long. Make four separate copies by translating, rotating, reflecting and dilating by a factor of 3. Record each matching length. Count the copies that stay clockwise and those that stay congruent. Explain why the two groups differ.|Un triángulo rotulado en sentido horario tiene un lado de 6 unidades. Haz cuatro copias por separado mediante traslación, giro, reflexión y dilatación de factor 3. Anota cada longitud correspondiente. Cuenta las copias que conservan el sentido horario y las congruentes. Explica por qué son grupos distintos.',
    fields:[['Translated side|Lado trasladado',6],['Rotated side|Lado girado',6],['Reflected side|Lado reflejado',6],['Dilated side|Lado dilatado',18],['Clockwise copies|Copias en sentido horario',3],['Congruent copies|Copias congruentes',3]],
    why:'The three rigid moves preserve length 6. Dilation gives 18. Only reflection reverses orientation, and only the given dilation loses congruence. Each group contains three copies.|Los tres movimientos rígidos conservan la longitud 6. La dilatación da 18. Solo la reflexión invierte el sentido y solo esta dilatación pierde la congruencia. Cada grupo contiene tres copias.',
    rubric:'The two counts happen to agree. Ask the learner to name the copy included in each group but excluded from the other.|Los dos conteos coinciden. Pide que identifique la copia de cada grupo que queda fuera del otro.'
  },
  '8.10B': {
    short:'Test congruence|Comprueba la congruencia',
    terms:[
      ['Rigid motion|Movimiento rígido','A transformation that preserves distances between all pairs of points.|Transformación que conserva la distancia entre cada par de puntos.'],
      ['Composition|Composición','Applying transformations in sequence to the result of the previous move.|Aplicación de transformaciones en orden al resultado del movimiento anterior.']
    ],
    cues:[
      'Begin with a triangle of sides six, eight and ten. Make two copies.|Empieza con un triángulo de lados seis, ocho y diez. Haz dos copias.',
      'Translate the first copy and then reflect it. On the second, use a dilation by one half and then rotate it.|Traslada la primera copia y refléjala después. A la segunda aplícale una dilatación de factor un medio y luego un giro.',
      'Record the final lengths in corresponding order. Which copy still fits exactly over the original?|Anota las longitudes finales en el orden correspondiente. ¿Qué copia todavía coincide exactamente con el original?'
    ],
    board:[['Triangle|Triángulo','AB','BC','CA'],['Original|Original','6','8','10'],['Slide and flip|Traslación y reflexión','?','?','?'],['Half and turn|Mitad y giro','?','?','?']],
    build:[['First AB|Primer AB',6],['First BC|Primer BC',8],['First CA|Primer CA',10],['Second AB|Segundo AB',3],['Second BC|Segundo BC',4],['Second CA|Segundo CA',5]],
    reason:['Why does turning the smaller image fail to restore congruence?|¿Por qué girar la imagen reducida no recupera la congruencia?','A turn preserves the reduced lengths.|Un giro conserva las longitudes reducidas.','A turn always reverses orientation.|Un giro siempre invierte el sentido.','Every dilation doubles the lengths.|Toda dilatación duplica las longitudes.','Compare side AB before and after the final turn.|Compara el lado AB antes y después del último giro.','The dilation reduces AB to 3. A rotation keeps it at 3 instead of restoring 6.|La dilatación reduce AB a 3. El giro lo mantiene en 3 sin devolverlo a 6.'],
    warmups:[
      ['Which dilation leaves all lengths unchanged?|¿Qué dilatación deja todas las longitudes iguales?','Factor 1|Factor 1','Factor 2|Factor 2','Factor 0.5|Factor 0.5','Test a segment of length 10.|Prueba un segmento de longitud 10.','Multiplying by 1 leaves every length unchanged.|Multiplicar por 1 conserva cada longitud.'],
      ['A square of side eight is reflected twice. What is its final perimeter?|Un cuadrado de lado ocho se refleja dos veces. ¿Cuál es su perímetro final?','32','16','64','Each reflection keeps the side length.|Cada reflexión conserva la longitud de los lados.','Four sides of length 8 still give 4 × 8 = 32.|Los cuatro lados de longitud 8 siguen dando 4 × 8 = 32.']
    ],
    checks:[
      ['Which copy must match the original in size and shape?|¿Qué copia debe coincidir con el original en tamaño y forma?','The reflected and rotated copy|La copia reflejada y girada','The copy scaled by one half|La copia reducida a la mitad','Both copies|Ambas copias','Trace one side through the sequence of moves.|Sigue un lado a lo largo de la secuencia.','A reflection and a rotation each preserve distances. The first copy stays congruent.|Tanto la reflexión como el giro conservan las distancias. La primera copia sigue siendo congruente.'],
      ['If the original side measures fourteen, what lengths do the first and second copies have?|Si el lado original mide catorce, ¿cuánto mide en la primera y la segunda copia?','14, 7','7, 14','14, 14','Apply the scale factor only to the second copy.|Aplica el factor de escala solo a la segunda copia.','The rigid moves keep 14. Multiplication by one half changes the side to 7.|Los movimientos rígidos conservan 14. Multiplicar por un medio cambia el lado a 7.']
    ],
    model:'Cut out the 6, 8, 10 triangle and compare it with both tracings. Allow a flip when matching. Ask what evidence rules out an exact fit for the smaller copy.|Recorta el triángulo de lados 6, 8 y 10 y compáralo con ambos calcos. Permite voltearlo al comparar. Pregunta qué evidencia descarta una coincidencia exacta con la copia pequeña.',
    task:'A rectangle measures 12 by 5. Copy A is rotated and translated. Copy B is enlarged by 2 and then reflected. Find the perimeter of each copy. What further positive dilation factor would restore copy B to the original size? Justify congruence on paper.|Un rectángulo mide 12 por 5. La copia A se gira y traslada. La B se amplía por 2 y luego se refleja. Halla el perímetro de cada copia. ¿Qué factor positivo adicional devolvería B al tamaño original? Justifica la congruencia en papel.',
    fields:[['Perimeter A|Perímetro A',34],['Perimeter B|Perímetro B',68],['Restoring factor|Factor para recuperar el tamaño',0.5]],
    why:'Copy A keeps 2 × (12 + 5) = 34. Copy B has sides 24 and 10, so its perimeter is 68. Scaling B by 1/2 restores sides 12 and 5 and all right angles remain.|A conserva 2 × (12 + 5) = 34. B tiene lados 24 y 10, por lo que su perímetro es 68. Reducir B por 1/2 devuelve los lados a 12 y 5 y se conservan los ángulos rectos.',
    rubric:'Look for matching sides and angles. A claim based only on equal perimeters needs a follow-up about other rectangles with that perimeter.|Busca lados y ángulos correspondientes iguales. Si solo compara perímetros, pregunta por otros rectángulos con ese mismo perímetro.'
  }
};


export default {
  '5.5': {
    short:'Nest families of shapes|Agrupa familias de figuras',
    terms:[
      ['Hierarchy|Jerarquía','A way to organize groups so a more specific group fits inside a broader group.|Forma de organizar grupos para que uno más específico quede dentro de otro más amplio.'],
      ['Parallelogram|Paralelogramo','A quadrilateral whose two pairs of opposite sides are parallel.|Cuadrilátero cuyos dos pares de lados opuestos son paralelos.']
    ],
    cues:[
      'Sort eight cards. Two show squares and three show rectangles that are not squares.|Clasifica ocho tarjetas. Dos muestran cuadrados y tres muestran rectángulos que no son cuadrados.',
      'One more card shows a parallelogram with no right angles. The last two show quadrilaterals with no parallel sides.|Otra tarjeta muestra un paralelogramo sin ángulos rectos. Las últimas dos muestran cuadriláteros sin lados paralelos.',
      'Draw nested loops from the largest family to the smallest. Count every card that belongs in each loop, including cards in smaller loops.|Dibuja óvalos anidados, de la familia más amplia a la más específica. Cuenta todas las tarjetas de cada óvalo, incluidas las de los óvalos interiores.'
    ],
    board:[
      ['Family|Familia','Cards inside|Tarjetas dentro'],
      ['Quadrilaterals|Cuadriláteros','8'],['Parallelograms|Paralelogramos','?'],['Rectangles|Rectángulos','?'],['Squares|Cuadrados','?']
    ],
    build:[['Parallelogram cards|Tarjetas de paralelogramos',6],['Rectangle cards|Tarjetas de rectángulos',5],['Square cards|Tarjetas de cuadrados',2]],
    reason:['Why do the counts add to more than eight even though you have only eight cards?|¿Por qué las cantidades suman más de ocho si solo hay ocho tarjetas?',
      'One shape can belong to several families.|Una figura puede pertenecer a varias familias.',
      'Every shape belongs to only one loop.|Cada figura pertenece a un solo óvalo.',
      'Every quadrilateral is a square.|Todo cuadrilátero es un cuadrado.',
      'Trace every loop that surrounds a square card.|Recorre todos los óvalos que rodean una tarjeta de cuadrado.',
      'Each square is also a rectangle, a parallelogram and a quadrilateral. Nested groups count some of the same cards.|Cada cuadrado también es rectángulo, paralelogramo y cuadrilátero. Los grupos anidados cuentan algunas de las mismas tarjetas.'],
    warmups:[
      ['What property do all quadrilaterals share?|¿Qué propiedad comparten todos los cuadriláteros?',
        'Four straight sides|Cuatro lados rectos','Four right angles|Cuatro ángulos rectos','Four equal sides|Cuatro lados iguales',
        'Draw a four-sided figure with no right angles.|Dibuja una figura de cuatro lados sin ángulos rectos.',
        'A quadrilateral is a polygon with four sides. The sides can have different lengths and the angles can differ.|Un cuadrilátero es un polígono de cuatro lados. Sus lados pueden tener longitudes distintas y sus ángulos pueden variar.'],
      ['A rectangle measures two units by five units. Which family does it belong to besides rectangles and quadrilaterals?|Un rectángulo mide dos unidades por cinco. Además de rectángulos y cuadriláteros, ¿a qué familia pertenece?',
        'Parallelograms|Paralelogramos','Squares|Cuadrados','Triangles|Triángulos',
        'Look for pairs of parallel opposite sides.|Busca pares de lados opuestos paralelos.',
        'Both pairs of opposite sides are parallel. The unequal side lengths keep it outside the square family.|Los dos pares de lados opuestos son paralelos. Las longitudes distintas hacen que no sea cuadrado.']
    ],
    checks:[
      ['Which order fits the loops from the outside to the inside?|¿Qué orden corresponde a los óvalos de afuera hacia adentro?',
        'Quadrilaterals, parallelograms, rectangles, squares|Cuadriláteros, paralelogramos, rectángulos, cuadrados',
        'Quadrilaterals, rectangles, parallelograms, squares|Cuadriláteros, rectángulos, paralelogramos, cuadrados',
        'Squares, rectangles, parallelograms, quadrilaterals|Cuadrados, rectángulos, paralelogramos, cuadriláteros',
        'An outer loop must contain every member of the next inner loop.|Un óvalo exterior debe incluir a todos los miembros del siguiente óvalo interior.',
        'Start with four sides, then require two pairs of parallel sides, then four right angles, then four equal sides as well.|Empieza con cuatro lados. Exige después dos pares de lados paralelos, luego cuatro ángulos rectos y finalmente también cuatro lados iguales.'],
      ['Why must every square be inside the rectangle loop?|¿Por qué debe estar todo cuadrado dentro del óvalo de los rectángulos?',
        'It is a quadrilateral with four right angles.|Es un cuadrilátero con cuatro ángulos rectos.',
        'Every four-sided shape is a rectangle.|Toda figura de cuatro lados es un rectángulo.',
        'Every rectangle has four equal sides.|Todo rectángulo tiene cuatro lados iguales.',
        'Name the angle requirement for a rectangle.|Indica qué requisito cumplen los ángulos de un rectángulo.',
        'A square satisfies every rectangle requirement. Equal sides give it an additional property.|Un cuadrado cumple todos los requisitos de un rectángulo. Sus lados iguales le dan una propiedad adicional.']
    ],
    model:'Put the eight cards inside a quadrilateral loop. Add smaller loops using parallel sides, right angles and equal side lengths. Ask which cards drop out of each smaller group and why.|Coloca las ocho tarjetas dentro del óvalo de cuadriláteros. Agrega óvalos según los lados paralelos, los ángulos rectos y los lados iguales. Pregunta qué tarjetas quedan fuera de cada grupo menor y por qué.',
    task:'Sort nine figures into nested loops. There are three squares, two other rectangles, two parallelograms without right angles and two quadrilaterals without parallel sides. Record the number inside each loop and explain why a rectangle need not be a square.|Clasifica nueve figuras en óvalos anidados. Hay tres cuadrados, otros dos rectángulos, dos paralelogramos sin ángulos rectos y dos cuadriláteros sin lados paralelos. Anota cuántas figuras quedan en cada óvalo y explica por qué un rectángulo puede no ser cuadrado.',
    fields:[['Squares|Cuadrados',3],['Rectangles including squares|Rectángulos incluidos los cuadrados',5],['All parallelograms|Todos los paralelogramos',7],['All quadrilaterals|Todos los cuadriláteros',9]],
    why:'Three squares plus two other rectangles give five rectangles. Adding two more parallelograms gives seven. All nine are quadrilaterals. A rectangle with different length and width cannot be a square.|Tres cuadrados más dos rectángulos adicionales dan cinco rectángulos. Al agregar otros dos paralelogramos se obtienen siete. Los nueve son cuadriláteros. Un rectángulo con largo y ancho distintos no puede ser cuadrado.',
    rubric:'Inspect nesting as well as counts. If the learner separates squares from rectangles, ask which property of a rectangle a square would fail to satisfy.|Revisa los óvalos y las cantidades. Si separa cuadrados de rectángulos, pregunta qué propiedad de un rectángulo no cumpliría un cuadrado.'
  },
  '5.6A': {
    short:'Fill without gaps|Llena sin huecos',
    terms:[
      ['Unit cube|Cubo unitario','A cube with edges one unit long. Its volume is one cubic unit.|Cubo con aristas de una unidad de longitud. Su volumen es una unidad cúbica.'],
      ['Volume|Volumen','A measure of the space a solid occupies or a container can hold, in cubic units.|Medida del espacio que ocupa un cuerpo o que puede contener un recipiente, en unidades cúbicas.']
    ],
    cues:[
      'A clear box is three units long, two wide and two high on the inside. Fill it with unit cubes.|Una caja transparente mide por dentro tres unidades de largo, dos de ancho y dos de alto. Llénala con cubos unitarios.',
      'Cover the bottom with two rows of three cubes. The next layer has the same shape, but one cube is missing.|Cubre el fondo con dos filas de tres cubos. La siguiente capa tiene la misma forma, pero le falta un cubo.',
      'Count the cubes already placed. Then complete the box and record its volume. Why must the gap be filled?|Cuenta los cubos ya colocados. Luego completa la caja y anota su volumen. ¿Por qué hay que llenar el hueco?'
    ],
    board:[
      ['Stage|Etapa','Cubes|Cubos'],
      ['Bottom layer|Capa inferior','?'],['Top layer with one missing|Capa superior sin un cubo','?'],['Both layers before filling gap|Ambas capas antes de llenar el hueco','?'],['Full box|Caja llena','?']
    ],
    build:[['Bottom layer|Capa inferior',6],['Top layer before filling gap|Capa superior antes de llenar el hueco',5],['Cubes before filling gap|Cubos antes de llenar el hueco',11],['Cubic units when full|Unidades cúbicas al llenar',12]],
    reason:['Why would counting only the cubes already placed give too small a volume for the box?|¿Por qué contar solo los cubos ya colocados daría un volumen demasiado pequeño para la caja?',
      'The empty space still holds one unit cube.|En el espacio vacío todavía cabe un cubo unitario.',
      'The bottom cubes count twice.|Los cubos inferiores cuentan dos veces.',
      'Only cubes you can see from above take up space.|Solo ocupan espacio los cubos que se ven desde arriba.',
      'Imagine placing a cube in the unfilled spot.|Imagina colocar un cubo en el espacio vacío.',
      'The box holds 6 + 6 = 12 unit cubes. Eleven cubes leave one cubic unit unmeasured.|En la caja caben 6 + 6 = 12 cubos unitarios. Once cubos dejan una unidad cúbica sin medir.'],
    warmups:[
      ['A cube has edges one centimeter long. What is its volume?|Un cubo tiene aristas de un centímetro. ¿Cuál es su volumen?',
        '1 cm³','1 cm²','1 cm',
        'Choose the unit that measures three-dimensional space.|Elige la unidad que mide espacio de tres dimensiones.',
        'A cube one centimeter along every edge occupies one cubic centimeter.|Un cubo con aristas de un centímetro ocupa un centímetro cúbico.'],
      ['A box holds two rows of four unit cubes in a single layer. How many cubes fill the layer?|Una caja contiene dos filas de cuatro cubos unitarios en una capa. ¿Cuántos cubos llenan la capa?',
        '8','6','4','Count the same number of cubes in both rows.|Cuenta el mismo número de cubos en ambas filas.',
        '4 + 4 = 8 cubes fill the layer.|4 + 4 = 8 cubos llenan la capa.']
    ],
    checks:[
      ['How many one-centimeter cubes fill the larger cube?|¿Cuántos cubos de un centímetro de arista llenan el cubo mayor?',
        '8','4','6','Count the cubes in one layer and include the layer above it.|Cuenta los cubos de una capa e incluye la capa de arriba.',
        'Each layer contains 2 × 2 = 4 unit cubes. Two layers give 8 cubes, or 8 cubic centimeters.|Cada capa contiene 2 × 2 = 4 cubos unitarios. Dos capas dan 8 cubos, o 8 centímetros cúbicos.'],
      ['What goes wrong if a drawing leaves gaps or counts overlapping cubes?|¿Qué error se comete si un dibujo deja huecos o cuenta cubos superpuestos?',
        'A gap omits space. An overlap counts space twice.|Un hueco omite espacio. Una superposición cuenta espacio dos veces.',
        'Both mistakes always give too few cubic units.|Ambos errores siempre dan muy pocas unidades cúbicas.',
        'Both mistakes are harmless when the outside looks full.|Ningún error importa si el exterior parece lleno.',
        'Imagine assigning one label to every cubic unit of space.|Imagina asignar una etiqueta a cada unidad cúbica de espacio.',
        'A correct count includes every cubic unit of space once and only once.|Un conteo correcto incluye cada unidad cúbica de espacio una sola vez.']
    ],
    model:'Build a complete bottom layer and leave one space open above. Ask what the gap measures. Contrast the eleven cubes in place with the twelve that measure the full inside volume.|Construye una capa inferior completa y deja un espacio vacío arriba. Pregunta cuánto mide el hueco. Compara los once cubos colocados con los doce que miden todo el volumen interior.',
    task:'A box measures four centimeters by two centimeters by two centimeters inside. It contains thirteen cubes with one-centimeter edges, set in rows without overlap. Sketch the full layers. Find how many cubes are missing and the full inside volume.|Una caja mide por dentro cuatro centímetros por dos centímetros por dos centímetros. Contiene trece cubos de un centímetro de arista colocados en filas sin superponerse. Dibuja las capas completas. Halla cuántos cubos faltan y el volumen interior total.',
    fields:[['Cubes in a full 4 by 2 layer|Cubos en una capa completa de 4 por 2',8],['Missing cubes|Cubos que faltan',3],['Full volume (cm³)|Volumen total (cm³)',16]],
    why:'Two layers of 4 × 2 = 8 cubes hold 16 cubes. The gap is 16 − 13 = 3 cubes. The full inside volume is 16 cubic centimeters.|Dos capas de 4 × 2 = 8 cubos contienen 16 cubos. Faltan 16 − 13 = 3 cubos. El volumen interior completo es de 16 centímetros cúbicos.',
    rubric:'Check the sketch for hidden interior cubes and unit labels. If the volume given is thirteen, ask whether it measures the blocks already placed or the whole box.|Revisa los cubos ocultos y las unidades en el dibujo. Si indica trece como volumen, pregunta si mide los bloques ya colocados o la caja completa.'
  },
  '5.6B': {
    short:'Count equal layers|Cuenta capas iguales',
    terms:[
      ['Layer|Capa','A slice one unit high made of unit cubes covering a base.|Conjunto de cubos unitarios que cubre una base y tiene una unidad de altura.'],
      ['Rectangular prism|Prisma rectangular','A solid with six rectangular faces. Layers of the same thickness parallel to the base have equal volume.|Cuerpo con seis caras rectangulares. Las capas paralelas a la base y de igual grosor tienen el mismo volumen.']
    ],
    cues:[
      'A block tower has a base four cubes long and three cubes wide. It will be five layers tall.|Una torre de bloques tiene una base de cuatro cubos de largo por tres de ancho. Tendrá cinco capas de alto.',
      'Count the cubes in a complete layer. Each new layer covers the same base, even when the layers below are hidden.|Cuenta los cubos de una capa completa. Cada capa nueva cubre la misma base, aunque las de abajo queden ocultas.',
      'Complete the running totals. Explain why jumping from two layers to five adds three full layers.|Completa los totales acumulados. Explica por qué pasar de dos capas a cinco agrega tres capas completas.'
    ],
    board:[
      ['Layers|Capas','Length|Largo','Width|Ancho','Total cubes|Cubos en total'],
      ['1','4','3','?'],['2','4','3','?'],['5','4','3','?']
    ],
    build:[['Cubes in one layer|Cubos en una capa',12],['Cubes in two layers|Cubos en dos capas',24],['Cubes in five layers|Cubos en cinco capas',60]],
    reason:['Which calculation gives only the extra cubes from two layers to five?|¿Qué cálculo da solo los cubos adicionales al pasar de dos capas a cinco?',
      '(5 − 2) × 12 = 36','5 × 12 = 60','(5 − 2) + 12 = 15',
      'How many new layers must be added to two layers?|¿Cuántas capas nuevas debes agregar a dos capas?',
      'Five layers need three more than two. The extra three layers contain 3 × 12 = 36 cubes.|Para pasar de dos capas a cinco hacen falta tres más. Las tres capas adicionales contienen 3 × 12 = 36 cubos.'],
    warmups:[
      ['A layer has six rows of five unit cubes. How many cubes are in it?|Una capa tiene seis filas de cinco cubos unitarios. ¿Cuántos cubos contiene?',
        '30','11','25','Each row contributes five cubes.|Cada fila aporta cinco cubos.',
        'Six equal rows of five give 6 × 5 = 30 cubes.|Seis filas iguales de cinco dan 6 × 5 = 30 cubos.'],
      ['A prism contains forty-eight cubes in equal layers of eight. How many layers does it have?|Un prisma contiene cuarenta y ocho cubos en capas iguales de ocho. ¿Cuántas capas tiene?',
        '6','8','40','Find the missing factor in eight times the layer count.|Busca el factor que falta al multiplicar ocho por el número de capas.',
        '48 ÷ 8 = 6 layers. Six layers of eight use all 48 cubes.|48 ÷ 8 = 6 capas. Seis capas de ocho usan los 48 cubos.']
    ],
    checks:[
      ['What does one complete horizontal layer of the box contain?|¿Qué contiene una capa horizontal completa de la caja?',
        '3 rows of 5 cubes, for 15 cubes|3 filas de 5 cubos, en total 15 cubos',
        '5 + 3 = 8 cubes|5 + 3 = 8 cubos',
        '4 rows of 5 cubes, for 20 cubes|4 filas de 5 cubos, en total 20 cubos',
        'Use the two base measurements before using the height.|Usa las dos medidas de la base antes de usar la altura.',
        'The base is 5 cm by 3 cm. A layer one centimeter high holds 5 × 3 = 15 cubes.|La base mide 5 cm por 3 cm. Una capa de un centímetro de alto contiene 5 × 3 = 15 cubos.'],
      ['Which pair gives the number of layers and the full volume?|¿Qué par da el número de capas y el volumen completo?',
        '4 layers, 60 cm³|4 capas, 60 cm³','3 layers, 45 cm³|3 capas, 45 cm³','4 layers, 19 cm³|4 capas, 19 cm³',
        'Each layer raises the stack by one centimeter.|Cada capa eleva la pila un centímetro.',
        'Four layers reach a height of 4 cm. The volume is 4 × 15 = 60 cubic centimeters.|Cuatro capas alcanzan 4 cm de altura. El volumen es 4 × 15 = 60 centímetros cúbicos.']
    ],
    model:'Build one layer with four cubes in each of three rows. Cover the first layer with the second. Ask how many cubes a viewer can no longer see from above and why they still count.|Construye una capa de tres filas con cuatro cubos en cada una. Cúbrela con otra. Pregunta cuántos cubos ya no se ven desde arriba y por qué aún se cuentan.',
    task:'A rectangular prism has a seven-centimeter by two-centimeter base and a height of six centimeters. Draw a base layer of one-centimeter cubes. Find the full volume and how many cubes are in the top two layers together.|Un prisma rectangular tiene una base de siete centímetros por dos centímetros y mide seis centímetros de alto. Dibuja una capa de cubos de un centímetro de arista. Halla el volumen completo y cuántos cubos contienen juntas las dos capas superiores.',
    fields:[['Cubes per layer|Cubos por capa',14],['Full volume (cm³)|Volumen total (cm³)',84],['Cubes in top two layers|Cubos de las dos capas superiores',28]],
    why:'Each layer has 7 × 2 = 14 cubes. Six layers give 6 × 14 = 84 cubic centimeters. The top two layers hold 2 × 14 = 28 cubes.|Cada capa tiene 7 × 2 = 14 cubos. Seis capas dan 6 × 14 = 84 centímetros cúbicos. Las dos capas superiores contienen 2 × 14 = 28 cubos.',
    rubric:'Ask the learner to mark the top two layers as part of the full six. If the answer adds two to fourteen, ask what a second complete layer contains.|Pide que marque las dos capas superiores como parte de las seis. Si suma dos a catorce, pregunta cuántos cubos tiene una segunda capa completa.'
  },
  '5.4G': {
    short:'Build a volume formula|Construye la fórmula del volumen',
    terms:[
      ['Base area|Área de la base','The area of the face chosen as the base. For a rectangle multiply length by width.|Área de la cara elegida como base. En un rectángulo, multiplica el largo por el ancho.'],
      ['Height|Altura','The perpendicular distance from the chosen base to the opposite parallel face.|Distancia perpendicular entre la base elegida y la cara paralela opuesta.']
    ],
    cues:[
      'Build two solids from unit cubes. One is four units by two by three. The second is a cube with edges three units long.|Forma dos cuerpos con cubos unitarios. Uno mide cuatro unidades por dos por tres. El segundo es un cubo de aristas de tres unidades.',
      'Multiply the first two dimensions to find the base area. Its number of square units also counts cubes in a layer one unit high.|Multiplica las dos primeras medidas para hallar el área de la base. La cantidad de unidades cuadradas también cuenta los cubos de una capa de una unidad de alto.',
      'Use the height to find each volume. Show why the same rule works when all three edge lengths are equal.|Usa la altura para hallar cada volumen. Muestra por qué sirve la misma regla cuando las tres aristas miden lo mismo.'
    ],
    board:[
      ['Length|Largo','Width|Ancho','Height|Altura','Base area|Área de base','Volume|Volumen'],
      ['4','2','3','?','?'],['3','3','3','?','?']
    ],
    build:[['Prism base area|Área de base del primer prisma',8],['Prism volume|Volumen del primer prisma',24],['Cube base area|Área de base del cubo',9],['Cube volume|Volumen del cubo',27]],
    reason:['Why does the cube have three more cubic units than the other solid?|¿Por qué tiene el cubo tres unidades cúbicas más que el otro cuerpo?',
      'Each of three layers contains one extra cube.|Cada una de sus tres capas tiene un cubo más.',
      'Its height is three units greater.|Su altura es tres unidades mayor.',
      'A cube always has three more units than any prism.|Un cubo siempre tiene tres unidades más que cualquier prisma.',
      'Compare the two base areas and then their heights.|Compara las áreas de las bases y luego las alturas.',
      'The layers hold 9 and 8 cubes. The difference of one cube per layer repeats three times.|Las capas contienen 9 y 8 cubos. La diferencia de un cubo por capa se repite tres veces.'],
    warmups:[
      ['A rectangular base is eight units long and five wide. What is its area?|Una base rectangular mide ocho unidades de largo y cinco de ancho. ¿Cuál es su área?',
        '40 square units|40 unidades cuadradas','26 units|26 unidades','40 cubic units|40 unidades cúbicas',
        'Count rows of square tiles on one face.|Cuenta filas de baldosas cuadradas en una cara.',
        '8 × 5 = 40 square units cover the base. The height has not been used.|8 × 5 = 40 unidades cuadradas cubren la base. Todavía no se usó la altura.'],
      ['A rectangular prism has base area twelve square units and height seven units. What is its volume?|Un prisma rectangular tiene base de doce unidades cuadradas y altura de siete unidades. ¿Cuál es su volumen?',
        '84 cubic units|84 unidades cúbicas','19 cubic units|19 unidades cúbicas','12 cubic units|12 unidades cúbicas',
        'Repeat one layer seven times.|Repite una capa siete veces.',
        'Each layer one unit high has a volume of 12 cubic units. Seven layers have 12 × 7 = 84 cubic units.|Cada capa de una unidad de altura tiene un volumen de 12 unidades cúbicas. Siete capas tienen 12 × 7 = 84 unidades cúbicas.']
    ],
    checks:[
      ['Why do the two volume formulas give the same result?|¿Por qué dan el mismo resultado las dos fórmulas de volumen?',
        'B is the product of length and width, so Bh = lwh.|B es el producto del largo por el ancho, así que Bh = lwh.',
        'B is the perimeter of the base.|B es el perímetro de la base.',
        'B counts layers and h counts edges.|B cuenta las capas y h cuenta las aristas.',
        'Which quantity does one layer of unit cubes represent numerically?|¿Qué cantidad representa numéricamente una capa de cubos unitarios?',
        'The rectangular base has area B = l × w. Multiplying by h counts the volume of all the layers.|La base rectangular tiene área B = l × w. Multiplicar por h da el volumen de todas las capas.'],
      ['What does the formula become for a cube with edge length s?|¿En qué se convierte la fórmula para un cubo de arista s?',
        'V = s × s × s','V = s × s','V = s + s + s',
        'Replace each of the three dimensions by the same edge length.|Sustituye las tres dimensiones por la misma longitud de arista.',
        'The square base has area s × s and the height is also s. Multiply all three lengths.|La base cuadrada tiene área s × s y la altura también es s. Multiplica las tres longitudes.']
    ],
    model:'Draw equal-height stacks with different bases. Cover the labels for length and width and keep only the base area. Ask what information is still needed to find the volume.|Dibuja pilas de igual altura con bases distintas. Tapa las medidas del largo y el ancho y deja solo el área de la base. Pregunta qué dato falta para hallar el volumen.',
    task:'A rectangular prism measures eight by two by four centimeters. A cube has four-centimeter edges. Sketch both with a height of four centimeters. Record each base area and volume. Explain what the two solids have in common.|Un prisma rectangular mide ocho por dos por cuatro centímetros. Un cubo tiene aristas de cuatro centímetros. Dibuja ambos con cuatro centímetros de altura. Anota cada área de base y volumen. Explica qué tienen en común.',
    fields:[['First base area (cm²)|Primera área de base (cm²)',16],['First volume (cm³)|Primer volumen (cm³)',64],['Cube base area (cm²)|Área de base del cubo (cm²)',16],['Cube volume (cm³)|Volumen del cubo (cm³)',64]],
    why:'8 × 2 = 16 and 4 × 4 = 16 square centimeters. Both have height 4 cm, so both have volume 16 × 4 = 64 cubic centimeters even though the bases have different shapes.|8 × 2 = 16 y 4 × 4 = 16 centímetros cuadrados. Ambos miden 4 cm de alto, así que ambos tienen volumen de 16 × 4 = 64 centímetros cúbicos aunque las bases tienen formas distintas.',
    rubric:'Look for two sketches with different base shapes. Ask the learner to derive the product of three lengths from the base area and the layer count in each.|Busca dos dibujos con distintas formas de base. Pide que deduzca el producto de tres longitudes a partir del área de la base y la cantidad de capas en cada caso.'
  },
  '5.4H': {
    short:'Edge, floor or space?|¿Borde, fondo o espacio?',
    terms:[
      ['Perimeter|Perímetro','The distance around a flat shape, measured in units of length.|Distancia alrededor de una figura plana, medida en unidades de longitud.'],
      ['Inside volume|Volumen interior','The space inside a container, measured in cubic units.|Espacio dentro de un recipiente, medido en unidades cúbicas.']
    ],
    cues:[
      'A rectangular planter is five feet long, three feet wide and two feet deep on the inside.|Una jardinera rectangular mide por dentro cinco pies de largo, tres de ancho y dos de profundidad.',
      'String goes around the top edge. A mat covers the bottom. Soil fills the space. Each job needs a different measure.|Un cordón rodea el borde superior. Una malla cubre el fondo. La tierra llena el espacio. Cada tarea necesita una medida distinta.',
      'Find the length, area and volume. Explain why only one of these jobs uses the depth.|Halla la longitud, el área y el volumen. Explica por qué solo una de estas tareas usa la profundidad.'
    ],
    board:[
      ['Job|Tarea','Unit|Unidad','Amount|Cantidad'],
      ['String|Cordón','Feet|Pies','?'],['Bottom mat|Malla del fondo','Square feet|Pies cuadrados','?'],['Soil|Tierra','Cubic feet|Pies cúbicos','?']
    ],
    build:[['Feet of string|Pies de cordón',16],['Square feet of mat|Pies cuadrados de malla',15],['Cubic feet of soil|Pies cúbicos de tierra',30]],
    reason:['What changes if the planter is one foot deeper with the same length and width?|¿Qué cambia si la jardinera gana un pie de profundidad sin cambiar el largo ni el ancho?',
      'The soil volume grows by 15 cubic feet.|El volumen de tierra aumenta 15 pies cúbicos.',
      'The string length grows by 1 foot.|La longitud del cordón aumenta 1 pie.',
      'The mat area grows by 15 square feet.|El área de la malla aumenta 15 pies cuadrados.',
      'Picture one more layer of soil over the same base.|Imagina una capa más de tierra sobre la misma base.',
      'One more layer of 5 × 3 × 1 cubic feet adds 15 cubic feet. The rim and bottom stay the same.|Una capa adicional de 5 × 3 × 1 pies cúbicos agrega 15 pies cúbicos. El borde y el fondo no cambian.'],
    warmups:[
      ['Which measure tells how much tape goes once around the edge of a rectangular poster?|¿Qué medida indica cuánta cinta rodea una vez el borde de un cartel rectangular?',
        'Perimeter|Perímetro','Area|Área','Volume|Volumen',
        'Trace the border with one finger.|Recorre el borde con un dedo.',
        'Tape along the edge measures the distance around the poster, its perimeter.|La cinta del borde mide la distancia alrededor del cartel, su perímetro.'],
      ['Which unit measures the amount of paper needed to cover the floor of a model room?|¿Qué unidad mide la cantidad de papel para cubrir el piso de un cuarto en miniatura?',
        'Square centimeters|Centímetros cuadrados','Centimeters|Centímetros','Cubic centimeters|Centímetros cúbicos',
        'Imagine covering the floor with small squares.|Imagina cubrir el piso con cuadrados pequeños.',
        'A flat covering measures area, so we count square units.|Una cubierta plana mide área, por eso se cuentan unidades cuadradas.']
    ],
    checks:[
      ['Which pair gives the rim length and floor area with the right units?|¿Qué par da la longitud del borde y el área del fondo con las unidades correctas?',
        '20 dm, 24 dm²','24 dm, 20 dm²','10 dm, 24 dm²',
        'Include all four edges around the rim. Count rows of squares for the floor.|Incluye los cuatro lados del borde. Cuenta filas de cuadrados para el fondo.',
        'The rim measures 2 × (6 + 4) = 20 decimeters. The floor covers 6 × 4 = 24 square decimeters.|El borde mide 2 × (6 + 4) = 20 decímetros. El fondo abarca 6 × 4 = 24 decímetros cuadrados.'],
      ['Which volume calculation uses the floor and the height correctly?|¿Qué cálculo de volumen usa correctamente el fondo y la altura?',
        '24 × 3 = 72 dm³','20 × 3 = 60 dm³','24 + 3 = 27 dm³',
        'How many one-decimeter layers fill the bin?|¿Cuántas capas de un decímetro llenan la caja?',
        'Each layer has 24 unit cubes and the height allows 3 layers. The volume is 72 cubic decimeters.|Cada capa tiene 24 cubos unitarios y caben 3 capas de alto. El volumen es de 72 decímetros cúbicos.']
    ],
    model:'Trace the planter rim, shade the base and sketch horizontal layers inside. Ask learners to match string, mat and soil with a linear, square or cubic unit.|Recorre el borde de la jardinera, sombrea la base y dibuja capas horizontales dentro. Pide que relacionen cordón, malla y tierra con unidades lineales, cuadradas o cúbicas.',
    task:'A rectangular aquarium measures eight decimeters long, five wide and four high on the inside. Sketch it. Find the distance around the inside top, the area of the bottom and the volume when water reaches three decimeters deep. Label each answer.|Una pecera rectangular mide por dentro ocho decímetros de largo, cinco de ancho y cuatro de alto. Dibújala. Halla la distancia alrededor del borde superior interior, el área del fondo y el volumen del agua cuando alcanza tres decímetros de profundidad. Rotula cada respuesta.',
    fields:[['Inside rim (dm)|Borde interior (dm)',26],['Bottom area (dm²)|Área del fondo (dm²)',40],['Water volume (dm³)|Volumen de agua (dm³)',120]],
    why:'The rim measures 2 × (8 + 5) = 26 dm. The bottom area is 8 × 5 = 40 dm². Only three layers contain water, so the water volume is 40 × 3 = 120 dm³.|El borde mide 2 × (8 + 5) = 26 dm. El área del fondo es 8 × 5 = 40 dm². Solo tres capas contienen agua, así que su volumen es 40 × 3 = 120 dm³.',
    rubric:'Inspect the water line and all three units. If the learner gives 160 cubic decimeters, ask whether that describes the water or the full capacity.|Revisa el nivel del agua y las tres unidades. Si indica 160 decímetros cúbicos, pregunta si eso describe el agua o la capacidad total.'
  }
};

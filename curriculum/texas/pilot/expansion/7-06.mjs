export default {
  '7.8A': {
    short:'Pour into a prism|Llena un prisma',
    terms:[
      ['Rectangular pyramid|Pirámide rectangular','A solid with a rectangular base and four triangular faces meeting at one vertex.|Sólido con base rectangular y cuatro caras triangulares que se unen en un vértice.'],
      ['Perpendicular height|Altura perpendicular','Distance straight from the tip to the plane of the base at a right angle.|Distancia de la punta al plano de la base medida en ángulo recto.']
    ],
    cues:[
      'A pyramid cup and a straight-sided prism have matching five by four centimeter bases. Both stand nine centimeters tall.|Un vaso piramidal y un prisma recto tienen bases iguales de cinco por cuatro centímetros. Ambos miden nueve centímetros de alto.',
      'Three full cups fill the prism. Find how much water the prism holds using its base area and height.|Tres vasos llenos completan el prisma. Halla cuánta agua cabe en el prisma usando el área de la base y la altura.',
      'Record the water in the prism after each pour. How is the volume of one cup related to the total?|Anota el agua en el prisma después de cada vertido. ¿Qué relación tiene el volumen de un vaso con el total?'
    ],
    board:[['Full cups|Vasos llenos','Prism depth (cm)|Nivel en el prisma (cm)','Water (cm³)|Agua (cm³)'],['0','0','0'],['1','3','?'],['2','6','?'],['3','9','?']],
    build:[['After 1 pour (cm³)|Tras 1 vertido (cm³)',60],['After 2 pours (cm³)|Tras 2 vertidos (cm³)',120],['Full prism (cm³)|Prisma lleno (cm³)',180]],
    reason:['What does the pouring model show for one pyramid of base area B and height h?|¿Qué muestra el modelo para una pirámide de área de base B y altura h?','V = Bh/3','V = Bh/2','V = 3Bh','Decide which container takes three full portions.|Decide qué recipiente recibe tres porciones completas.','The prism holds Bh. Each of the three equal pours supplies Bh/3.|El prisma contiene Bh. Cada uno de los tres vertidos iguales aporta Bh/3.'],
    warmups:[
      ['A rectangular base is seven by three centimeters. What is its area?|Una base rectangular mide siete por tres centímetros. ¿Cuál es su área?','21 cm²','20 cm²','10 cm²','Cover the base with equal rows.|Cubre la base con filas iguales.','Three rows of 7 squares cover 21 square centimeters.|Tres filas de 7 cuadrados cubren 21 centímetros cuadrados.'],
      ['A prism has base area twelve square inches and height five inches. What is its volume?|Un prisma tiene un área de base de doce pulgadas cuadradas y una altura de cinco pulgadas. ¿Cuál es su volumen?','60 in³|60 pulgadas cúbicas','20 in³|20 pulgadas cúbicas','17 in³|17 pulgadas cúbicas','Stack five layers one inch high.|Apila cinco capas de una pulgada de alto.','12 × 5 = 60 cubic inches.|12 × 5 = 60 pulgadas cúbicas.']
    ],
    checks:[
      ['Which values give the base area and full prism volume?|¿Qué valores dan el área de la base y el volumen del prisma lleno?','24 cm², 216 cm³','24 cm², 72 cm³','10 cm², 90 cm³','Use both base dimensions before the height.|Usa ambas dimensiones de la base antes de la altura.','B = 6 × 4 = 24 square centimeters. Then Bh = 24 × 9 = 216 cubic centimeters.|B = 6 × 4 = 24 centímetros cuadrados. Luego Bh = 24 × 9 = 216 centímetros cúbicos.'],
      ['Which formula and volume belong to the cup?|¿Qué fórmula y volumen corresponden al vaso?','Bh/3 = 72 cm³','Bh/2 = 108 cm³','Bh = 216 cm³','Split the full volume into the observed equal pours.|Reparte el volumen completo entre los vertidos iguales observados.','Three identical cupfuls make 216 cubic centimeters, so each is 216 ÷ 3 = 72 cubic centimeters.|Tres vasos iguales suman 216 centímetros cúbicos, así que cada uno aporta 216 ÷ 3 = 72 centímetros cúbicos.']
    ],
    model:'Outline a right prism and mark thirds along its vertical edge. Shade one layer per pour. Ask why the matched base and height matter.|Dibuja un prisma recto y divide su arista vertical en tercios. Sombrea una capa por vertido. Pregunta por qué importan la misma base y altura.',
    task:'A prism and a pyramid each have an 8 by 3 centimeter rectangular base and height 6 centimeters. Compute both volumes and the space left in the empty prism after two full pyramid pours. Sketch the fill levels.|Un prisma y una pirámide tienen cada uno base rectangular de 8 por 3 centímetros y altura de 6 centímetros. Calcula ambos volúmenes y el espacio libre en el prisma inicialmente vacío después de verter dos pirámides llenas. Dibuja los niveles.',
    fields:[['Prism (cm³)|Prisma (cm³)',144],['Pyramid (cm³)|Pirámide (cm³)',48],['Free space (cm³)|Espacio libre (cm³)',48]],
    why:'The base area is 24. The prism holds 24 × 6 = 144 and the pyramid holds 144 ÷ 3 = 48 cubic centimeters. After two pours, 144 − 96 = 48 cubic centimeters remain empty.|La base tiene área 24. En el prisma caben 24 × 6 = 144 y en la pirámide 144 ÷ 3 = 48 centímetros cúbicos. Tras dos vertidos quedan libres 144 − 96 = 48 centímetros cúbicos.',
    rubric:'If the last answer is 96, ask the learner to shade the water and point to the unshaded space.|Si la última respuesta es 96, pide que sombree el agua y señale el espacio sin sombrear.'
  },
  '7.8B': {
    short:'Change the base|Cambia la base',
    terms:[
      ['Triangular prism|Prisma triangular','A solid with two congruent, parallel triangular bases and three parallelogram faces joining them.|Sólido con dos bases triangulares congruentes y paralelas unidas por tres caras en forma de paralelogramo.'],
      ['Triangular pyramid|Pirámide triangular','A solid with a triangular base and three triangular sides that meet at a point.|Sólido con base triangular y tres caras triangulares laterales que se unen en un punto.']
    ],
    cues:[
      'Two molds have identical triangular bases. Each base has a side of eight centimeters and a perpendicular altitude of three centimeters to that side.|Dos moldes tienen bases triangulares idénticas. Cada base tiene un lado de ocho centímetros y una altura perpendicular de tres centímetros respecto a ese lado.',
      'The prism and pyramid each rise six centimeters above the base. Find the area of the triangle first.|El prisma y la pirámide se elevan seis centímetros sobre la base. Halla primero el área del triángulo.',
      'Three full pyramid molds fill the prism. Find the volumes and explain the two different divisions.|Tres moldes piramidales llenan el prisma. Calcula los volúmenes y explica las dos divisiones distintas.'
    ],
    board:[['Part|Parte','Calculation|Cálculo','Measure|Medida'],['Base (cm²)|Base (cm²)','8 × 3 ÷ 2','?'],['Prism (cm³)|Prisma (cm³)','B × 6','?'],['Pyramid (cm³)|Pirámide (cm³)','B × 6 ÷ 3','?']],
    build:[['Triangle area|Área triangular',12],['Prism volume|Volumen del prisma',72],['Pyramid volume|Volumen de la pirámide',24]],
    reason:['Why does the calculation for the pyramid use both two and three as divisors?|¿Por qué se divide entre dos y entre tres para la pirámide?','Two accounts for the triangular base and three for the pyramid volume.|Dos corresponde a la base triangular y tres al volumen de la pirámide.','Every prism has half the volume of a pyramid.|Todo prisma tiene la mitad del volumen de una pirámide.','The triangle has three sides and two bases.|El triángulo tiene tres lados y dos bases.','Separate the area calculation from the comparison of solids.|Separa el cálculo del área de la comparación de sólidos.','A triangle has half the area of a parallelogram with the same base and height. The pyramid holds one third of the matching prism.|Un triángulo tiene la mitad del área de un paralelogramo de igual base y altura. La pirámide contiene un tercio del prisma correspondiente.'],
    warmups:[
      ['A triangle has base ten and altitude four. What is its area in square units?|Un triángulo tiene base diez y altura cuatro. ¿Cuál es su área en unidades cuadradas?','20','40','14','Two copies form a parallelogram.|Dos copias forman un paralelogramo.','Half of 10 × 4 is 20.|La mitad de 10 × 4 es 20.'],
      ['A triangular pyramid holds fifteen cubic units. What does a prism with a matching base and height hold?|Una pirámide triangular contiene quince unidades cúbicas. ¿Cuántas contiene un prisma de igual base y altura?','45','5','30','Which solid holds three copies of the smaller volume?|¿Qué sólido contiene tres veces el volumen menor?','Three times 15 is 45 cubic units.|Tres veces 15 son 45 unidades cúbicas.']
    ],
    checks:[
      ['What are the prism and pyramid volumes in that order?|¿Cuáles son los volúmenes del prisma y de la pirámide en ese orden?','90 cm³, 30 cm³','45 cm³, 15 cm³','30 cm³, 90 cm³','Is 18 a side length or an area already?|¿El 18 es una longitud o ya es un área?','The base area is given. Multiply 18 by 5 to get 90, then divide by 3 to get 30.|Ya se conoce el área de la base. Multiplica 18 por 5 para obtener 90 y divide entre 3 para obtener 30.'],
      ['Which statement describes the relationship using B and h?|¿Qué enunciado describe la relación usando B y h?','Three pyramids of volume Bh/3 match one prism of volume Bh.|Tres pirámides de volumen Bh/3 igualan el volumen Bh de un prisma.','Both volumes are Bh/3 because both bases are triangles.|Ambos volúmenes son Bh/3 porque ambas bases son triángulos.','One prism holds half of Bh because its base is triangular.|Un prisma contiene la mitad de Bh porque su base es triangular.','Compare the volumes after calculating B only once.|Compara los volúmenes después de calcular B una sola vez.','The shape of the base is already included in B. The pyramid has one third of the matching prism volume.|La forma de la base ya se refleja en B. La pirámide tiene un tercio del volumen del prisma correspondiente.']
    ],
    model:'Color the altitude inside the triangular base blue and the solid height orange. Ask which height determines area and which determines volume.|Colorea de azul la altura dentro de la base triangular y de naranja la altura del sólido. Pregunta cuál determina el área y cuál interviene después en el volumen.',
    task:'A prism and a pyramid have matching right triangular bases with legs 5 and 6 centimeters. Both solids are 9 centimeters tall. Draw and label the two heights you use. Find the base area and both volumes. Describe their ratio.|Un prisma y una pirámide tienen bases triangulares rectángulas iguales con catetos de 5 y 6 centímetros. Ambos sólidos tienen 9 centímetros de altura. Dibuja e indica las dos alturas que usas. Halla el área de la base y los dos volúmenes. Describe su razón.',
    fields:[['Base area (cm²)|Área de la base (cm²)',15],['Prism (cm³)|Prisma (cm³)',135],['Pyramid (cm³)|Pirámide (cm³)',45]],
    why:'B = 5 × 6 ÷ 2 = 15 square centimeters. The prism has 15 × 9 = 135 cubic centimeters and the pyramid 135 ÷ 3 = 45. Their volumes compare as 3 to 1.|B = 5 × 6 ÷ 2 = 15 centímetros cuadrados. El prisma tiene 15 × 9 = 135 centímetros cúbicos y la pirámide 135 ÷ 3 = 45. Sus volúmenes están en razón de 3 a 1.',
    rubric:'Check that the 9 lies outside the base calculation. If the ratio is correct but both volumes double, revisit the diagonal of a 5 by 6 rectangle.|Comprueba que el 9 quede fuera del cálculo de la base. Si la razón es correcta pero se duplican ambos volúmenes, retoma la diagonal de un rectángulo de 5 por 6.'
  },
  '7.9A': {
    short:'Compare capacities|Compara capacidades',
    terms:[
      ['Base area|Área de la base','Number of square units covering the chosen base of a solid.|Cantidad de unidades cuadradas que cubren la base elegida de un sólido.'],
      ['Cubic unit|Unidad cúbica','Volume of a cube whose edges are one unit long.|Volumen de un cubo de aristas de una unidad.']
    ],
    cues:[
      'Compare two containers. A rectangular prism is four by three centimeters at the base and five centimeters tall.|Compara dos recipientes. Un prisma rectangular tiene base de cuatro por tres centímetros y mide cinco centímetros de alto.',
      'A triangular pyramid is nine centimeters tall. Its base is a right triangle with legs six and eight centimeters.|Una pirámide triangular mide nueve centímetros de alto. Su base es un triángulo rectángulo de catetos de seis y ocho centímetros.',
      'Calculate each base area and volume. Does the container with the pointed top still hold more?|Calcula el área de cada base y el volumen de cada recipiente. ¿Cabe más en el que termina en punta?'
    ],
    board:[['Solid|Sólido','Base (cm²)|Base (cm²)','Height (cm)|Altura (cm)','Volume (cm³)|Volumen (cm³)'],['Prism|Prisma','?','5','?'],['Pyramid|Pirámide','?','9','?']],
    build:[['Prism base area|Área de la base del prisma',12],['Prism volume|Volumen del prisma',60],['Pyramid base area|Área de la base de la pirámide',24],['Pyramid volume|Volumen de la pirámide',72]],
    reason:['Which container holds more, and by how much?|¿En qué recipiente cabe más y por cuánto?','The pyramid by 12 cm³|En la pirámide, por 12 cm³','The prism by 12 cm³|En el prisma, por 12 cm³','The pyramid by 156 cm³|En la pirámide, por 156 cm³','The bases and heights differ. Compute both volumes before comparing.|Las bases y alturas son distintas. Calcula ambos volúmenes antes de comparar.','The pyramid holds 24 × 9 ÷ 3 = 72. The prism holds 12 × 5 = 60. The difference is 12 cubic centimeters.|La pirámide contiene 24 × 9 ÷ 3 = 72. El prisma contiene 12 × 5 = 60. La diferencia es de 12 centímetros cúbicos.'],
    warmups:[
      ['A rectangular pyramid has base area thirty square feet and height six feet. What is its volume in cubic feet?|Una pirámide rectangular tiene área de base de treinta pies cuadrados y altura de seis pies. ¿Qué volumen tiene en pies cúbicos?','60','180','90','Compare with a matching prism.|Compara con un prisma de igual base y altura.','The pyramid takes one third of 30 × 6, giving 60 cubic feet.|La pirámide ocupa un tercio de 30 × 6, es decir, 60 pies cúbicos.'],
      ['A triangular prism holds eighty cubic units. Its base area is sixteen square units. Find its height.|Un prisma triangular contiene ochenta unidades cúbicas. Su base tiene dieciséis unidades cuadradas. Halla su altura.','5','15','10','Undo multiplication by the base area.|Deshaz la multiplicación por el área de la base.','80 ÷ 16 = 5 units. The given area already accounts for the triangle.|80 ÷ 16 = 5 unidades. El área dada ya tiene en cuenta el triángulo.']
    ],
    checks:[
      ['What is the first comparison, in cubic centimeters?|¿Cuál es la primera comparación en centímetros cúbicos?','Prism 240, pyramid 192, prism holds 48 more|Prisma 240, pirámide 192, el prisma contiene 48 más','Prism 480, pyramid 192, prism holds 288 more|Prisma 480, pirámide 192, el prisma contiene 288 más','Prism 240, pyramid 576, pyramid holds 336 more|Prisma 240, pirámide 576, la pirámide contiene 336 más','Which base needs a factor of one half? Which solid needs a factor of one third?|¿Qué base requiere un factor de un medio? ¿Qué sólido requiere un factor de un tercio?','The prism holds 24 × 10 = 240. The pyramid holds 48 × 12 ÷ 3 = 192. Subtract to get 48.|El prisma contiene 24 × 10 = 240. La pirámide contiene 48 × 12 ÷ 3 = 192. La diferencia es 48.'],
      ['What happens when the pyramid gets the triangular base?|¿Qué ocurre cuando la pirámide recibe la base triangular?','96 cm³, 144 cm³ less than the prism|96 cm³, 144 cm³ menos que el prisma','80 cm³, 160 cm³ less than the prism|80 cm³, 160 cm³ menos que el prisma','192 cm³, 48 cm³ less than the prism|192 cm³, 48 cm³ menos que el prisma','Keep the height of 12 centimeters.|Conserva la altura de 12 centímetros.','The new base area is 24. Its volume is 24 × 12 ÷ 3 = 96, and 240 − 96 = 144.|El área nueva de la base es 24. Su volumen es 24 × 12 ÷ 3 = 96, y 240 − 96 = 144.']
    ],
    model:'Make two base cards and two height cards. Ask which can be exchanged while keeping the same volume and what the pyramid factor changes.|Haz dos tarjetas de bases y dos de alturas. Pregunta cuáles se podrían intercambiar sin cambiar el volumen y qué cambia por el factor de la pirámide.',
    task:'A prism with a right triangular base of legs 4 and 9 meters is 6 meters tall. A pyramid with rectangular base 5 by 6 meters is 12 meters tall. Find both volumes and their positive difference. Explain which is larger.|Un prisma de base triangular rectángula con catetos de 4 y 9 metros mide 6 metros de alto. Una pirámide de base rectangular de 5 por 6 metros mide 12 metros de alto. Halla ambos volúmenes y su diferencia positiva. Explica cuál es mayor.',
    fields:[['Prism (m³)|Prisma (m³)',108],['Pyramid (m³)|Pirámide (m³)',120],['Difference (m³)|Diferencia (m³)',12]],
    why:'The prism volume is 4 × 9 ÷ 2 × 6 = 108. The pyramid volume is 5 × 6 × 12 ÷ 3 = 120. The pyramid exceeds the prism by 12 cubic meters.|El volumen del prisma es 4 × 9 ÷ 2 × 6 = 108. El de la pirámide es 5 × 6 × 12 ÷ 3 = 120. La pirámide supera al prisma por 12 metros cúbicos.',
    rubric:'If the learner assumes every pyramid holds less, ask whether the two base areas and heights match.|Si supone que toda pirámide contiene menos, pregunta si coinciden las áreas de las bases y las alturas.'
  },
  '7.9D': {
    short:'Unfold a solid|Despliega un sólido',
    terms:[
      ['Net|Desarrollo plano','A flat arrangement of faces that folds into a solid.|Conjunto de caras en el plano que se pliega para formar un sólido.'],
      ['Lateral area|Área lateral','Combined area of all faces except the designated base or bases.|Área de todas las caras excepto la base o las bases designadas.']
    ],
    cues:[
      'Draw a square of side six centimeters. Attach a triangle to each edge to make the net of a square pyramid.|Dibuja un cuadrado de seis centímetros de lado. Agrega un triángulo a cada borde para formar el desarrollo de una pirámide de base cuadrada.',
      'Each triangular face has a height of five centimeters measured along the face, perpendicular to its base.|Cada cara triangular tiene una altura de cinco centímetros medida sobre la cara y perpendicular a su base.',
      'Find the area of one triangle, all four sides, and the entire net. Which part covers the bottom?|Halla el área de un triángulo, de las cuatro caras laterales y de todo el desarrollo. ¿Qué parte cubre el fondo?'
    ],
    board:[['Region|Región','Dimensions or count|Medidas o cantidad','Area (cm²)|Área (cm²)'],['One face|Una cara','6 × 5 ÷ 2','?'],['Lateral|Lateral','4 triangles|4 triángulos','?'],['Base|Base','6 × 6','?'],['Whole net|Desarrollo completo','Lateral + base|Lateral + base','?']],
    build:[['One triangle|Un triángulo',15],['Lateral area|Área lateral',60],['Base area|Área de la base',36],['Total area|Área total',96]],
    reason:['What extra paper covers the base if the four triangles are already covered?|¿Qué papel adicional cubre la base si los cuatro triángulos ya están cubiertos?','One square of 36 cm²|Un cuadrado de 36 cm²','Two squares totaling 72 cm²|Dos cuadrados que suman 72 cm²','One triangle of 15 cm²|Un triángulo de 15 cm²','Count the bases of a pyramid.|Cuenta las bases de una pirámide.','The net has one square base. Its area is 6 × 6 = 36 square centimeters.|El desarrollo tiene una base cuadrada. Su área es 6 × 6 = 36 centímetros cuadrados.'],
    warmups:[
      ['A right rectangular prism has base four by two and height five. What is its lateral area in square units?|Un prisma rectangular recto tiene base de cuatro por dos y altura cinco. ¿Qué área lateral tiene en unidades cuadradas?','60','76','40','Lay the four side rectangles in a strip.|Alinea en una tira los cuatro rectángulos laterales.','The strip covers 5 × (4 + 2 + 4 + 2) = 60 square units.|La tira cubre 5 × (4 + 2 + 4 + 2) = 60 unidades cuadradas.'],
      ['Each face in this net of a triangular pyramid has an area of nine square units. Use the center triangle as the base. Find the lateral area, then the total area.|Cada cara de este desarrollo de una pirámide triangular tiene un área de nueve unidades cuadradas. Usa el triángulo central como base. Halla el área lateral y luego el área total.','27, 36','36, 27','27, 27','Imagine folding the net. Which triangles rise from the base?|Imagina que doblas el desarrollo. ¿Qué triángulos se levantan desde la base?','The three side faces cover 3 × 9 = 27 square units. Adding the base gives 27 + 9 = 36 square units.|Las tres caras laterales cubren 3 × 9 = 27 unidades cuadradas. Al incluir la base se obtienen 27 + 9 = 36 unidades cuadradas.']
    ],
    checks:[
      ['Which strip represents the lateral faces of the net?|¿Qué tira representa las caras laterales del desarrollo?','8 × (3 + 4 + 5) = 96 cm²','8 × (3 + 4) = 56 cm²','8 × (3 × 4 ÷ 2) = 48 cm²','Each edge of the triangular base touches one rectangle.|Cada lado de la base triangular toca un rectángulo.','The three rectangles share a length of 8 and have widths 3, 4 and 5. Their areas total 96.|Los tres rectángulos tienen largo 8 y anchos 3, 4 y 5. Sus áreas suman 96.'],
      ['What is the area of the entire net?|¿Cuál es el área de todo el desarrollo?','108 cm²','102 cm²','120 cm²','Attach a triangle at each end.|Añade un triángulo en cada extremo.','Each end covers 3 × 4 ÷ 2 = 6 square centimeters. The total is 96 + 2 × 6 = 108.|Cada extremo cubre 3 × 4 ÷ 2 = 6 centímetros cuadrados. El total es 96 + 2 × 6 = 108.']
    ],
    model:'Fold the four triangles over the square. Mark the altitude on one face before folding and ask why the vertical height inside the solid would not measure that face.|Dobla los cuatro triángulos sobre el cuadrado. Marca la altura de una cara antes de doblar y pregunta por qué la altura vertical interior del sólido no sirve para medir esa cara.',
    task:'A right rectangular prism has a base 7 by 3 inches and height 4 inches. Draw its net. Find the lateral area, the area of both bases together and the total surface area. Explain how each rectangle is counted.|Un prisma rectangular recto tiene base de 7 por 3 pulgadas y altura de 4 pulgadas. Dibuja su desarrollo. Halla el área lateral, el área de ambas bases juntas y el área total. Explica cómo cuentas cada rectángulo.',
    fields:[['Lateral (in²)|Lateral (pulg.²)',80],['Both bases (in²)|Ambas bases (pulg.²)',42],['Total (in²)|Total (pulg.²)',122]],
    why:'The lateral strip covers 4 × (7 + 3 + 7 + 3) = 80. Two bases add 2 × 7 × 3 = 42. The net covers 122 square inches.|La tira lateral cubre 4 × (7 + 3 + 7 + 3) = 80. Las dos bases añaden 2 × 7 × 3 = 42. El desarrollo cubre 122 pulgadas cuadradas.',
    rubric:'Check for six faces in three equal pairs. If 101 appears, ask which base still needs paper.|Comprueba que haya seis caras en tres pares iguales. Si aparece 101, pregunta qué base aún necesita papel.'
  }
};


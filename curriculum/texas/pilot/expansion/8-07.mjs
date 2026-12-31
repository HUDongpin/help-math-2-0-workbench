export default {
  '8.6A': {
    short:'Stack circular layers|Apila capas circulares',
    terms:[
      ['Base area|Área de la base','The area of one circular end of a cylinder, equal to πr².|Área de un extremo circular de un cilindro, igual a πr².'],
      ['Cross section|Sección transversal','The flat shape made when a plane cuts through a solid.|Figura plana que se forma cuando un plano corta un sólido.']
    ],
    cues:[
      'Picture a cylinder made of matching circular layers one centimeter thick. Each has a radius of four centimeters.|Imagina un cilindro hecho de capas circulares iguales de un centímetro de grosor. Cada capa tiene cuatro centímetros de radio.',
      'All cuts parallel to the base give circles with the same area. Multiply the area by the stack height.|Todos los cortes paralelos a la base dan círculos de igual área. Multiplica el área por la altura de la pila.',
      'Use three point one four for pi. Calculate the volume at three different heights. What stays constant?|Usa tres punto catorce para pi. Calcula el volumen para tres alturas diferentes. ¿Qué permanece constante?'
    ],
    board:[['Height (cm)|Altura (cm)','Base (cm²)|Base (cm²)','Volume (cm³)|Volumen (cm³)'],['1','3.14 × 4²','?'],['3','3.14 × 4²','?'],['5','3.14 × 4²','?']],
    build:[['One layer|Una capa',50.24],['Three layers|Tres capas',150.72],['Five layers|Cinco capas',251.2]],
    reason:['Why does volume vary directly with height here?|¿Por qué el volumen varía directamente con la altura aquí?','Every extra unit of height adds the same volume.|Cada unidad adicional de altura agrega el mismo volumen.','Each new layer increases the radius.|Cada capa nueva aumenta el radio.','The base circumference equals its area.|La longitud del borde de la base equivale a su área.','Compare any two one-centimeter layers.|Compara dos capas cualesquiera de un centímetro.','At zero height the volume is zero. Each layer adds a volume of π × 4² × 1. Stacking h such layers gives V = Bh for these whole heights.|A una altura de cero el volumen es cero. Cada capa añade un volumen de π × 4² × 1. Apilar h capas así da V = Bh para estas alturas enteras.'],
    warmups:[
      ['What is the area of a circle of radius two meters?|¿Cuál es el área de un círculo de radio dos metros?','4π m²','2π m²','8π m²','Square the radius before multiplying by pi.|Eleva el radio al cuadrado antes de multiplicar por pi.','The base covers π × 2² = 4π square meters.|La base cubre π × 2² = 4π metros cuadrados.'],
      ['If you double only the height of a cylinder, what happens to its volume?|Si duplicas solo la altura de un cilindro, ¿qué pasa con su volumen?','It doubles.|Se duplica.','It quadruples.|Se cuadruplica.','It stays the same.|Se mantiene igual.','Keep the base unchanged.|Conserva la base sin cambiarla.','B × 2h equals twice Bh.|B × 2h es el doble de Bh.']
    ],
    checks:[
      ['What area does each cross section parallel to the base have?|¿Qué área tiene cada sección paralela a la base?','9π cm²','6π cm²','21π cm²','Use the radius of the circular end.|Usa el radio del extremo circular.','All these sections are congruent circles with area π × 3² = 9π square centimeters.|Todas esas secciones son círculos congruentes de área π × 3² = 9π centímetros cuadrados.'],
      ['How do those sections lead to the cylinder volume?|¿Cómo llevan esas secciones al volumen del cilindro?','V = Bh = 9π × 7 = 63π cm³','V = 2πrh = 42π cm³','V = Bh/3 = 21π cm³','The cross section never shrinks as the height increases.|La sección no se reduce al aumentar la altura.','The same base area extends through 7 centimeters of height. Square centimeters times centimeters gives cubic centimeters.|La misma área se extiende por 7 centímetros de altura. Centímetros cuadrados por centímetros dan centímetros cúbicos.']
    ],
    model:'Stack identical disks and temporarily remove the top half. Ask which dimensions changed. Repeat with half-centimeter layers to show why fractional heights also work.|Apila discos iguales y retira un momento la mitad superior. Pregunta qué dimensiones cambiaron. Repite con capas de medio centímetro para mostrar que las alturas fraccionarias también funcionan.',
    task:'A cylinder has diameter 10 centimeters and height 2.5 centimeters. Sketch two full one-centimeter layers and a half layer. Use 3.14 for pi. Find its base area, half-layer volume and total volume.|Un cilindro tiene diámetro de 10 centímetros y altura de 2.5 centímetros. Dibuja dos capas de un centímetro y una de medio centímetro. Usa 3.14 para pi. Halla el área de la base, el volumen de media capa y el volumen total.',
    fields:[['Base area (cm²)|Área de la base (cm²)',78.5],['Half layer (cm³)|Media capa (cm³)',39.25],['Total volume (cm³)|Volumen total (cm³)',196.25]],
    why:'The radius is 5. The base area is about 3.14 × 25 = 78.5 square centimeters. Half a layer holds 39.25 cubic centimeters, and 78.5 × 2.5 = 196.25 cubic centimeters in all.|El radio es 5. La base mide aproximadamente 3.14 × 25 = 78.5 centímetros cuadrados. Media capa contiene 39.25 centímetros cúbicos y en total hay 78.5 × 2.5 = 196.25 centímetros cúbicos.',
    rubric:'If the learner uses 10 as the radius, ask for the segment from the center to the rim. Check labels on areas and volumes.|Si usa 10 como radio, pide que señale el segmento del centro al borde. Revisa las unidades de áreas y volúmenes.'
  },
  '8.6B': {
    short:'Fill the cylinder|Llena el cilindro',
    terms:[
      ['Cone|Cono','A solid with a circular base that tapers to one point.|Sólido de base circular que se estrecha hasta un vértice.'],
      ['Congruent bases|Bases congruentes','Bases with the same size and shape.|Bases que tienen el mismo tamaño y la misma forma.']
    ],
    cues:[
      'A cone and a right cylinder both have radius three centimeters and height twelve centimeters.|Un cono y un cilindro recto tienen ambos radio de tres centímetros y altura de doce centímetros.',
      'Three level cone fills reach the top of the cylinder. Each pour raises the water by the same amount.|Tres conos llenos al ras completan el cilindro. Cada vertido eleva el agua la misma cantidad.',
      'Record the water depth and the coefficient of pi in the volume after each pour. How much does one cone hold?|Anota el nivel del agua y el coeficiente de pi en el volumen tras cada vertido. ¿Cuánto contiene un cono?'
    ],
    board:[['Pours|Vertidos','Depth (cm)|Nivel (cm)','V ÷ π (cm³)'],['1','?','?'],['2','?','?'],['3','12','?']],
    build:[['Depth after 1|Nivel tras 1',4],['V ÷ π after 1|V ÷ π tras 1',36],['Depth after 2|Nivel tras 2',8],['V ÷ π after 2|V ÷ π tras 2',72],['Full V ÷ π|V ÷ π lleno',108]],
    reason:['Why is the cone volume one third of the cylinder volume in this comparison?|¿Por qué el volumen del cono es un tercio del volumen del cilindro en esta comparación?','Three equal cone fills occupy the matched cylinder.|Tres conos llenos ocupan el cilindro de base y altura iguales.','The cone radius is one third as long.|El radio del cono mide la tercera parte.','The cone height is one third as long.|La altura del cono mide la tercera parte.','Check which dimensions the two solids share.|Verifica qué medidas comparten los dos sólidos.','The cylinder holds 9π × 12 = 108π cubic centimeters. Each equal pour supplies 36π cubic centimeters.|El cilindro contiene 9π × 12 = 108π centímetros cúbicos. Cada vertido aporta 36π centímetros cúbicos.'],
    warmups:[
      ['Which pair of measurements must match to apply the one-third comparison directly to a cone and cylinder?|¿Qué dos medidas deben coincidir para aplicar directamente la comparación de un tercio entre cono y cilindro?','Base radius and perpendicular height|Radio de la base y altura perpendicular','Base radius and slant length|Radio de la base y longitud inclinada','Height and surface area|Altura y área total','Look at the factors in πr²h.|Observa los factores en πr²h.','Matching radii give equal base areas, and matching vertical heights keep the other volume factor the same.|Radios iguales dan áreas de base iguales y alturas iguales conservan el otro factor del volumen.'],
      ['A cylinder holds ninety cubic units. How much does its matching cone hold?|Un cilindro contiene noventa unidades cúbicas. ¿Cuánto contiene el cono de igual base y altura?','30','270','45','Divide into three equal parts.|Divide en tres partes iguales.','90 ÷ 3 = 30 cubic units.|90 ÷ 3 = 30 unidades cúbicas.']
    ],
    checks:[
      ['Which volume belongs to the full cylinder in the comparison?|¿Qué volumen corresponde al cilindro lleno de la comparación?','36π cm³','18π cm³','12π cm³','Multiply the circular base area by 9.|Multiplica el área de la base circular por 9.','Radius 2 gives base area 4π. Multiplying by 9 gives 36π cubic centimeters.|Un radio de 2 da área de base 4π. Multiplicar por 9 da 36π centímetros cúbicos.'],
      ['Which rule follows for the cone, and what does it give?|¿Qué regla se obtiene para el cono y qué resultado da?','V = πr²h/3 = 12π cm³','V = πr²h/2 = 18π cm³','V = 3πr²h = 108π cm³','Three full cone volumes equal one cylinder volume.|Tres volúmenes de cono equivalen a un volumen de cilindro.','Divide the whole product by 3 to find one pour. Here 36π ÷ 3 = 12π.|Divide el producto completo entre 3 para hallar un vertido. Aquí 36π ÷ 3 = 12π.']
    ],
    model:'Mark thirds on the side of the straight cylinder. Ask why equal volumes give equal depth changes there, then contrast with a vessel that narrows.|Marca tercios en el costado del cilindro recto. Pregunta por qué volúmenes iguales producen cambios de nivel iguales allí y compara con un recipiente que se estrecha.',
    task:'A cone and a cylinder share radius 4 meters and perpendicular height 6 meters. Draw the three-pour comparison. Write the volumes of the cylinder, one cone and two cones as multiples of pi. Enter only the coefficients.|Un cono y un cilindro tienen radio de 4 metros y altura perpendicular de 6 metros. Dibuja la comparación de tres vertidos. Escribe los volúmenes del cilindro, un cono y dos conos como múltiplos de pi. Anota solo los coeficientes.',
    fields:[['Cylinder V ÷ π|Cilindro V ÷ π',96],['One cone V ÷ π|Un cono V ÷ π',32],['Two cones V ÷ π|Dos conos V ÷ π',64]],
    why:'The cylinder holds 4² × 6 × π = 96π cubic meters. One cone holds 32π and two cones hold 64π cubic meters.|El cilindro contiene 4² × 6 × π = 96π metros cúbicos. Un cono contiene 32π y dos conos contienen 64π metros cúbicos.',
    rubric:'Check that the third pour would reach the full volume and that the written units are cubic. Ask why dividing the radius by 3 would change the model.|Verifica que el tercer vertido complete el volumen y que las unidades escritas sean cúbicas. Pregunta por qué dividir el radio entre 3 cambiaría el modelo.'
  },
  '8.7A': {
    short:'Compare three solids|Compara tres sólidos',
    terms:[
      ['Sphere|Esfera','A round solid whose surface points all have the same distance from the center.|Cuerpo redondo cuyos puntos de la superficie están a igual distancia del centro.'],
      ['Radius|Radio','Distance from the center of a sphere to its surface or from the center of a circular base to its edge.|Distancia del centro de una esfera a su superficie o del centro de una base circular al borde.']
    ],
    cues:[
      'A sphere has radius six centimeters. A cone and a cylinder have the same radius and a height of nine centimeters.|Una esfera tiene seis centímetros de radio. Un cono y un cilindro tienen el mismo radio y una altura de nueve centímetros.',
      'The sphere uses four thirds times pi times the radius cubed. Compare that with the two formulas using base area and height.|La esfera usa cuatro tercios por pi por el radio al cubo. Compárala con las dos fórmulas que usan área de base y altura.',
      'Calculate the coefficients of pi for all three volumes. Which solid holds the most?|Calcula los coeficientes de pi de los tres volúmenes. ¿Qué sólido tiene mayor volumen?'
    ],
    board:[['Solid|Sólido','Volume|Volumen','V ÷ π (cm³)'],['Cylinder|Cilindro','π × 6² × 9','?'],['Cone|Cono','π × 6² × 9 ÷ 3','?'],['Sphere|Esfera','4 × π × 6³ ÷ 3','?']],
    build:[['Cylinder coefficient|Coeficiente del cilindro',324],['Cone coefficient|Coeficiente del cono',108],['Sphere coefficient|Coeficiente de la esfera',288]],
    reason:['How does the sphere volume compare with the other two?|¿Cómo se compara el volumen de la esfera con los otros dos?','It is between the cone and the cylinder.|Está entre el cono y el cilindro.','It equals the cone volume.|Es igual al del cono.','It is greater than the cylinder volume.|Es mayor que el del cilindro.','All three volumes share the positive factor π.|Los tres volúmenes tienen el factor positivo π en común.','The coefficients satisfy 108 < 288 < 324. Multiplying by π preserves that order.|Los coeficientes cumplen 108 < 288 < 324. Multiplicar por π conserva ese orden.'],
    warmups:[
      ['What volume does a sphere of radius one and a half units have?|¿Qué volumen tiene una esfera de radio una unidad y media?','4.5π','3π','3.375π','Cube the radius, then multiply by four thirds and pi.|Eleva el radio al cubo y multiplica por cuatro tercios y por pi.','The volume is 4 × 3.375 × π ÷ 3 = 4.5π cubic units.|El volumen es 4 × 3.375 × π ÷ 3 = 4.5π unidades cúbicas.'],
      ['A cylinder and cone have radius four and height three. What is the difference in their volumes in cubic units?|Un cilindro y un cono tienen radio cuatro y altura tres. ¿Cuál es la diferencia entre los volúmenes en unidades cúbicas?','32π','16π','48π','Compute the full cylinder and remove one third.|Calcula el cilindro completo y quita una tercera parte.','The cylinder holds 48π and the cone holds 16π. The difference is 32π.|El cilindro contiene 48π y el cono 16π. La diferencia es 32π.']
    ],
    checks:[
      ['What are the cylinder, cone and sphere volumes, in that order, in cubic centimeters?|¿Cuáles son los volúmenes del cilindro, cono y esfera, en ese orden, en centímetros cúbicos?','54π, 18π, 36π','54π, 27π, 36π','18π, 54π, 12π','Use 6 as the height only in the cylinder and cone formulas.|Usa 6 como altura solo en las fórmulas del cilindro y del cono.','The cylinder gives 9π × 6 = 54π. The cone gives a third of that, 18π. The sphere gives 4π × 27 ÷ 3 = 36π.|El cilindro da 9π × 6 = 54π. El cono da un tercio, 18π. La esfera da 4π × 27 ÷ 3 = 36π.'],
      ['Why does the sum of the sphere and cone volumes match the cylinder in this case?|¿Por qué la suma de los volúmenes de la esfera y del cono coincide aquí con el cilindro?','The sphere occupies 2/3 of the cylinder volume and the cone 1/3.|La esfera equivale a 2/3 del volumen del cilindro y el cono a 1/3.','All three solids have equal volume.|Los tres sólidos tienen igual volumen.','The cone and sphere each give one half.|El cono y la esfera aportan la mitad cada uno.','Compare 36 and 18 with 54.|Compara 36 y 18 con 54.','Here the height equals the diameter, and 36π + 18π = 54π. Other heights can change the equality.|Aquí la altura coincide con el diámetro y 36π + 18π = 54π. Otra altura puede cambiar la igualdad.']
    ],
    model:'Write the common factor π outside a comparison chart and sort the coefficients. Ask why a sphere has no independent height to choose.|Escribe el factor común π fuera de una tabla comparativa y ordena los coeficientes. Pregunta por qué la esfera no admite elegir una altura independiente.',
    task:'A cone and a cylinder have radius 3 inches and height 10 inches. A sphere has radius 3 inches. Find all three volumes as multiples of pi and the positive difference between the cylinder and the combined cone and sphere volumes. Enter coefficients only. Explain the comparison.|Un cono y un cilindro tienen radio de 3 pulgadas y altura de 10 pulgadas. Una esfera tiene radio de 3 pulgadas. Halla los tres volúmenes como múltiplos de pi y la diferencia positiva entre el del cilindro y la suma de los del cono y la esfera. Anota solo los coeficientes. Explica la comparación.',
    fields:[['Cylinder V ÷ π|Cilindro V ÷ π',90],['Cone V ÷ π|Cono V ÷ π',30],['Sphere V ÷ π|Esfera V ÷ π',36],['Difference ÷ π|Diferencia ÷ π',24]],
    why:'The volumes are 9π × 10 = 90π, 90π ÷ 3 = 30π and 4π × 27 ÷ 3 = 36π cubic inches. The cylinder exceeds their sum by 90π − 66π = 24π cubic inches.|Los volúmenes son 9π × 10 = 90π, 90π ÷ 3 = 30π y 4π × 27 ÷ 3 = 36π pulgadas cúbicas. El cilindro supera la suma de los otros dos por 90π − 66π = 24π pulgadas cúbicas.',
    rubric:'Ask how changing the cylinder and cone height affects each formula. If the learner assumes the sum always matches, compare the height to the diameter.|Pregunta cómo afecta a cada fórmula cambiar la altura del cilindro y el cono. Si supone que la suma siempre coincide, compara la altura con el diámetro.'
  },
  '8.7B': {
    short:'Unwrap the surface|Despliega la superficie',
    terms:[
      ['Lateral area|Área lateral','Area around the sides of a solid, excluding the bases.|Área que cubre los lados de un sólido, sin incluir las bases.'],
      ['Total surface area|Área total de la superficie','Area of the entire outside of a solid, including the bases.|Área de toda la superficie exterior del sólido, incluidas las bases.']
    ],
    cues:[
      'A closed cylinder has radius two centimeters and height eight centimeters. Unroll its side into a rectangle.|Un cilindro cerrado tiene radio de dos centímetros y altura de ocho centímetros. Desenrolla el costado para formar un rectángulo.',
      'The rectangle is as long as the base circumference and as tall as the cylinder. Use three point one four for pi.|El largo del rectángulo es el contorno de la base y su altura es la del cilindro. Usa tres punto catorce para pi.',
      'Find the side area and add both circular ends. Which area would a label alone cover?|Halla el área lateral y añade ambas tapas circulares. ¿Qué área cubriría solo una etiqueta alrededor del cilindro?'
    ],
    board:[['Part|Parte','Calculation|Cálculo','Area (cm²)|Área (cm²)'],['Side|Costado','2 × 3.14 × 2 × 8','?'],['Both ends|Ambas tapas','2 × 3.14 × 2²','?'],['Whole surface|Superficie completa','Side + ends|Costado + tapas','?']],
    build:[['Lateral area|Área lateral',100.48],['Both bases|Ambas bases',25.12],['Total area|Área total',125.6]],
    reason:['Which rectangle wraps the cylinder exactly once, using the given estimate of pi?|¿Qué rectángulo rodea el cilindro una vez con la estimación dada de pi?','12.56 cm × 8 cm','4 cm × 8 cm','6.28 cm × 8 cm','Match the length around the rim to one rectangle edge.|Relaciona la longitud del borde circular con un lado del rectángulo.','The length around is 2 × 3.14 × 2 = 12.56 cm. The height remains 8 cm.|El contorno mide 2 × 3.14 × 2 = 12.56 cm. La altura sigue siendo 8 cm.'],
    warmups:[
      ['A right prism has base perimeter twenty and height six. What is the lateral area?|Un prisma recto tiene perímetro de base veinte y altura seis. ¿Cuál es el área lateral?','120','60','26','Imagine one long strip of side faces.|Imagina una tira larga de caras laterales.','The strip has area 20 × 6 = 120 square units.|La tira tiene área 20 × 6 = 120 unidades cuadradas.'],
      ['A right prism has lateral area ninety and base area twelve. Find its total surface area.|Un prisma recto tiene área lateral noventa y área de base doce. Halla su área total.','114','102','108','Count both bases.|Cuenta ambas bases.','90 + 2 × 12 = 114 square units.|90 + 2 × 12 = 114 unidades cuadradas.']
    ],
    checks:[
      ['Which lateral and total area pairs fit the rectangular prism and then the triangular prism, in square centimeters?|¿Qué pares de área lateral y total corresponden al prisma rectangular y luego al triangular en centímetros cuadrados?','(140, 164), (120, 132)','(120, 144), (60, 72)','(140, 152), (120, 126)','Use each base perimeter for the lateral area, then add both bases.|Usa cada perímetro de base para el área lateral y suma luego ambas bases.','The perimeters are 14 and 12, so the lateral areas are 140 and 120. Add 24 and 12 for the paired bases.|Los perímetros son 14 y 12, así que las áreas laterales son 140 y 120. Añade 24 y 12 por los respectivos pares de bases.'],
      ['Which lateral and total areas fit the cylinder in square centimeters?|¿Qué áreas lateral y total corresponden al cilindro en centímetros cuadrados?','60π, 78π','30π, 48π','60π, 69π','Use circumference for the side strip and area for each end.|Usa la circunferencia para la tira lateral y el área para cada tapa.','The side is 6π × 10 = 60π. Two ends add 2 × 9π = 18π, giving 78π.|El costado mide 6π × 10 = 60π. Dos tapas suman 2 × 9π = 18π, para un total de 78π.']
    ],
    model:'Unwrap a paper cylinder and flatten a prism net next to it. Trace the base perimeter along each strip. Ask which pieces a label or a sealed wrapper would require.|Desenrolla un cilindro de papel y extiende al lado el desarrollo de un prisma. Sigue el perímetro de la base por cada tira. Pregunta qué piezas requeriría una etiqueta o una envoltura cerrada.',
    task:'A right prism has right triangular bases with sides 5, 12 and 13 centimeters. Its height is 7 centimeters. A closed right cylinder has radius 5 and height 7 centimeters. Sketch both nets. Find both lateral and total areas. For the cylinder give coefficients of pi.|Un prisma recto tiene bases triangulares rectángulas de lados 5, 12 y 13 centímetros. Su altura mide 7 centímetros. Un cilindro recto cerrado mide 5 centímetros de radio y 7 de altura. Dibuja ambos desarrollos. Halla las áreas laterales y totales. Para el cilindro da los coeficientes de pi.',
    fields:[['Prism lateral (cm²)|Lateral del prisma (cm²)',210],['Prism total (cm²)|Total del prisma (cm²)',270],['Cylinder lateral ÷ π|Lateral del cilindro ÷ π',70],['Cylinder total ÷ π|Total del cilindro ÷ π',120]],
    why:'The prism has lateral area 30 × 7 = 210 and total area 210 + 2 × 30 = 270 cm². The cylinder has lateral area 10π × 7 = 70π and total area 70π + 50π = 120π cm².|El prisma tiene área lateral 30 × 7 = 210 y total 210 + 2 × 30 = 270 cm². El cilindro tiene área lateral 10π × 7 = 70π y total 70π + 50π = 120π cm².',
    rubric:'The triangle area and perimeter happen to have the same numerical value. Ask for both calculations with units to check that the learner distinguishes them.|El área y el perímetro del triángulo coinciden en valor numérico. Pide ambos cálculos con unidades para revisar que el estudiante los distinga.'
  }
};


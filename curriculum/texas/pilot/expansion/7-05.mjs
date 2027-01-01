export default {
  '7.5B': {
    short:'Measure pi|Mide pi',
    terms:[
      ['Circumference|Longitud de la circunferencia','Distance once around the circle.|Distancia de una vuelta completa al círculo.'],
      ['Diameter|Diámetro','A segment that joins two points on a circle through its center, or its length.|Segmento que une dos puntos de la circunferencia pasando por el centro, o su longitud.']
    ],
    cues:[
      'Wrap string once around a lid, then stretch it along a ruler. Measure straight across the center too.|Rodea una tapa una vez con un hilo y estíralo junto a una regla. Mide también de lado a lado por el centro.',
      'Divide the length around each lid by its diameter. Use the same unit for both lengths.|Divide la longitud del contorno de cada tapa entre su diámetro. Usa la misma unidad para ambas longitudes.',
      'Try the recorded measurements. Why do the ratios cluster near one number even for different lids?|Prueba las medidas registradas. ¿Por qué las razones se acercan al mismo número aunque las tapas sean distintas?'
    ],
    board:[['Lid|Tapa','Around (cm)|Contorno (cm)','Diameter (cm)|Diámetro (cm)','Ratio|Razón'],['A','18.84','6','?'],['B','25.2','8','?'],['C','31.4','10','?']],
    build:[['Ratio for A|Razón de A',3.14],['Ratio for B|Razón de B',3.15],['Ratio for C|Razón de C',3.14]],
    reason:['Why can the measured ratios vary slightly?|¿Por qué pueden variar un poco las razones medidas?','Measuring and rounding introduce small errors.|Al medir y redondear surgen pequeños errores.','Pi grows with the lid.|Pi crece con la tapa.','The ratio is a length in centimeters.|La razón es una longitud en centímetros.','Think about where the string ends on a ruler.|Piensa en dónde termina el hilo sobre una regla.','For a perfect circle the ratio is π. A small error in either length can change the estimate.|Para un círculo perfecto la razón es π. Un pequeño error en cualquiera de las longitudes puede alterar la estimación.'],
    warmups:[
      ['A radius is seven inches. What distance crosses the whole circle through the center?|El radio mide siete pulgadas. ¿Qué distancia cruza el círculo entero por el centro?','14 in|14 pulgadas','7 in|7 pulgadas','3.5 in|3.5 pulgadas','Count the radii on a diameter.|Cuenta los radios de un diámetro.','Two radii make the diameter, so 2 × 7 = 14 inches.|Dos radios forman el diámetro, así que 2 × 7 = 14 pulgadas.'],
      ['Which quotient estimates pi from a rim length C and diameter d?|¿Qué cociente estima pi a partir del contorno C y el diámetro d?','C/d','d/C','C/(2d)','Ask how many diameters fit around the rim.|Pregunta cuántos diámetros caben en el contorno.','The length around divided by the length across the center gives C/d.|La longitud del contorno dividida entre la que cruza el centro da C/d.']
    ],
    checks:[
      ['Which pair of ratios comes from the two measurements in order?|¿Qué par de razones proviene de las dos mediciones en orden?','3.14, 3.1375','3.14, 3.14 exactly|3.14, 3.14 exactamente','6.28, 6.275','Keep all digits of both quotients.|Conserva todas las cifras de ambos cocientes.','15.7 ÷ 5 = 3.14 and 25.1 ÷ 8 = 3.1375 before rounding.|15.7 ÷ 5 = 3.14 y 25.1 ÷ 8 = 3.1375 antes de redondear.'],
      ['What do these values estimate?|¿Qué estiman estos valores?','The same constant π|La misma constante π','Two different exact values of π|Dos valores exactos distintos de π','The radius of each circle|El radio de cada círculo','Compare the units in the numerator and denominator.|Compara las unidades del numerador y el denominador.','The centimeters cancel. Each measured ratio estimates the same unitless number π.|Los centímetros se cancelan. Cada razón medida estima el mismo número sin unidades, π.']
    ],
    model:'Mark successive diameter lengths on a string wrapped around a cap. Ask how much remains after three lengths and why a short leftover is reasonable.|Marca en un hilo la longitud del diámetro varias veces y rodea una tapa con él. Pregunta cuánto sobra del contorno tras tres diámetros y por qué queda un tramo corto.',
    task:'Two wheels have measured circumferences of 47.1 and 62.8 centimeters and diameters of 15 and 20 centimeters, respectively. Compute both ratios. Estimate the circumference of a wheel with diameter 30 centimeters using their common estimate. Explain why it is approximate.|Dos ruedas tienen contornos medidos de 47.1 y 62.8 centímetros y diámetros de 15 y 20 centímetros, respectivamente. Calcula las dos razones. Estima el contorno de una rueda de 30 centímetros de diámetro con la estimación común. Explica por qué es aproximada.',
    fields:[['First ratio|Primera razón',3.14],['Second ratio|Segunda razón',3.14],['Estimated length (cm)|Longitud estimada (cm)',94.2]],
    why:'47.1 ÷ 15 and 62.8 ÷ 20 both give 3.14. Thus 3.14 × 30 = 94.2 centimeters. The recorded measurements approximate the true lengths.|47.1 ÷ 15 y 62.8 ÷ 20 dan 3.14. Así, 3.14 × 30 = 94.2 centímetros. Las medidas registradas aproximan las longitudes reales.',
    rubric:'Check that the ratios have no units. Ask whether identical readings to two decimal places prove that π ends there.|Comprueba que las razones no tengan unidades. Pregunta si dos resultados iguales con dos decimales demuestran que π termina ahí.'
  },
  '7.8C': {
    short:'Rearrange sectors|Reordena sectores',
    terms:[
      ['Sector|Sector','Part of a disk bounded by two radii and the arc between them.|Parte del disco limitada por dos radios y el arco entre ellos.'],
      ['Radius|Radio','Distance from the center to any point on the circle.|Distancia del centro a cualquier punto de la circunferencia.']
    ],
    cues:[
      'Cut a paper disk of radius four centimeters into an even number of equal wedges.|Divide un disco de papel de cuatro centímetros de radio en un número par de sectores iguales.',
      'Alternate the tips up and down. Half the rim forms the top edge and half forms the bottom.|Alterna las puntas hacia arriba y hacia abajo. La mitad del borde forma la parte superior y la otra mitad la inferior.',
      'With thinner wedges the shape approaches a rectangle. Use three point one four for pi to estimate its dimensions and area.|Con sectores más finos la figura se acerca a un rectángulo. Usa tres punto catorce para pi y estima sus dimensiones y su área.'
    ],
    board:[['Quantity|Cantidad','Calculation|Cálculo','Estimate|Estimación'],['Rim (cm)|Contorno (cm)','3.14 × 8','?'],['Base (cm)|Base (cm)','C ÷ 2','?'],['Height (cm)|Altura (cm)','r','4'],['Area (cm²)|Área (cm²)','(C ÷ 2) × 4','?']],
    build:[['Rim length (cm)|Contorno (cm)',25.12],['Base (cm)|Base (cm)',12.56],['Area (cm²)|Área (cm²)',50.24]],
    reason:['Why does using the whole rim as the base double the result?|¿Por qué usar el contorno entero como base duplica el resultado?','The rim is split equally across two edges.|El contorno se reparte por igual entre dos bordes.','The height equals the diameter.|La altura equivale al diámetro.','Half the sectors were discarded.|Se descartó la mitad de los sectores.','Trace just the arcs along the lower edge.|Recorre solo los arcos del borde inferior.','The base approaches half the circumference. Counting both edges together doubles this length.|La base se acerca a la mitad del contorno. Contar ambos bordes juntos duplica esa longitud.'],
    warmups:[
      ['Sixteen equal sectors alternate up and down. How many arcs form the lower edge?|Dieciséis sectores iguales se alternan hacia arriba y abajo. ¿Cuántos arcos forman el borde inferior?','8','16','4','Pair an upward wedge with a downward wedge.|Empareja un sector que apunta hacia arriba con uno que apunta hacia abajo.','Each pair contributes one bottom arc, so 16 ÷ 2 = 8.|Cada par aporta un arco inferior, así que 16 ÷ 2 = 8.'],
      ['When the wedges become narrower, what happens to their total area?|Cuando los sectores se vuelven más estrechos, ¿qué sucede con su área total?','It stays the same.|Permanece igual.','It halves.|Se reduce a la mitad.','It doubles.|Se duplica.','Consider whether any paper is removed or overlapped.|Piensa si se quita o se superpone papel.','Cutting and rearranging every piece without overlap preserves area.|Cortar y reordenar todas las piezas sin superponerlas conserva el área.']
    ],
    checks:[
      ['What length does the straightened rim have and what base does the rearrangement approach?|¿Qué longitud tiene el borde enderezado y a qué base se aproxima el arreglo?','C = 2πr, b = πr','C = πr, b = 2πr','C = 2πr, b = 2πr','First express diameter using radius. Then trace one edge.|Expresa primero el diámetro con el radio. Luego recorre un borde.','The rim is π times the diameter. One long edge approaches half that length.|El contorno mide π veces el diámetro. Un borde largo se aproxima a la mitad de esa longitud.'],
      ['Which limiting height and area follow?|¿Qué altura y área se obtienen en el límite?','h = r, A = πr²','h = 2r, A = 2πr²','h = r, A = 2πr','Identify a straight side of a wedge and multiply base by height.|Identifica un lado recto de un sector y multiplica base por altura.','Height approaches r, so base times height approaches πr × r = πr².|La altura se acerca a r, así que base por altura se acerca a πr × r = πr².']
    ],
    model:'Compare paper models with 8 and 32 equal sectors. Ask which has straighter long edges and which length stays the radius.|Compara modelos de papel con 8 y 32 sectores iguales. Pregunta cuál tiene bordes largos más rectos y qué longitud sigue siendo el radio.',
    task:'Draw a disk of radius 5 centimeters and sketch its wedges in one row with alternating tips. Use 3.14 for pi. Find the full rim, the approximate rectangular base and the area. Explain the height of your model.|Dibuja un disco de 5 centímetros de radio y sus sectores con las puntas alternadas. Usa 3.14 para pi. Halla el contorno completo, la base aproximada del rectángulo y el área. Explica la altura del modelo.',
    fields:[['Rim (cm)|Contorno (cm)',31.4],['Base (cm)|Base (cm)',15.7],['Area (cm²)|Área (cm²)',78.5]],
    why:'The rim is about 2 × 3.14 × 5 = 31.4 centimeters. Half gives 15.7. The height approaches 5, so the area is about 15.7 × 5 = 78.5 square centimeters.|El contorno mide cerca de 2 × 3.14 × 5 = 31.4 centímetros. La mitad da 15.7. La altura se acerca a 5 y el área es aproximadamente 15.7 × 5 = 78.5 centímetros cuadrados.',
    rubric:'Ask the learner to trace the arcs that supply each long edge. Watch for using a diameter as the height.|Pide que señale los arcos que forman cada borde largo. Observa si usa un diámetro como altura.'
  },
  '7.9B': {
    short:'Edge or surface?|¿Borde o superficie?',
    terms:[
      ['Area|Área','Measure of the surface inside a figure in square units.|Medida de la superficie interior de una figura en unidades cuadradas.'],
      ['Exact value|Valor exacto','A value written without rounding, such as a multiple of pi.|Valor escrito sin redondear, como un múltiplo de pi.']
    ],
    cues:[
      'A circular stage needs trim around the edge and paint over the top. Its diameter is ten meters.|Un escenario circular necesita una cinta alrededor del borde y pintura sobre la superficie. Su diámetro mide diez metros.',
      'Use the diameter for the trim and the square of the radius for the paint.|Usa el diámetro para la cinta y el cuadrado del radio para la pintura.',
      'Estimate both amounts using three point one four for pi. Which answer needs square units?|Estima ambas cantidades usando tres punto catorce para pi. ¿Qué respuesta necesita unidades cuadradas?'
    ],
    board:[['Quantity|Cantidad','Rule|Regla','Measure|Medida'],['Radius (m)|Radio (m)','10 ÷ 2','?'],['Trim (m)|Cinta (m)','3.14 × 10','?'],['Paint coverage (m²)|Superficie a pintar (m²)','3.14 × r²','?']],
    build:[['Radius (m)|Radio (m)',5],['Trim (m)|Cinta (m)',31.4],['Surface (m²)|Superficie (m²)',78.5]],
    reason:['Why is the paint coverage given in square meters?|¿Por qué la superficie a pintar se expresa en metros cuadrados?','Two lengths multiply in the area formula.|En la fórmula del área se multiplican dos longitudes.','The diameter is twice the radius.|El diámetro es el doble del radio.','Pi has units of meters.|Pi tiene unidades de metros.','Track the units of r times r.|Sigue las unidades de r por r.','The radius squared supplies m². The trim traces one length in meters.|El radio al cuadrado aporta m². La cinta recorre una longitud en metros.'],
    warmups:[
      ['A disk has radius six centimeters. What is its exact circumference?|Un disco tiene seis centímetros de radio. ¿Cuál es la longitud exacta de su circunferencia?','12π cm','6π cm','36π cm','Find the diameter first.|Halla primero el diámetro.','The diameter is 12 cm, so C = 12π cm.|El diámetro es de 12 cm, así que C = 12π cm.'],
      ['A circular garden has an area of sixteen pi square meters. What is its radius?|Un jardín circular tiene un área de dieciséis pi metros cuadrados. ¿Cuál es su radio?','4 m','8 m','16 m','Find the positive length whose square is 16.|Busca la longitud positiva cuyo cuadrado es 16.','Since πr² = 16π, r² = 16 and r = 4 meters.|Como πr² = 16π, r² = 16 y r = 4 metros.']
    ],
    checks:[
      ['What radius and border length does the mat have?|¿Qué radio y longitud de borde tiene el tapete?','r = 7 cm, C = 14π cm','r = 14 cm, C = 28π cm','r = 7 cm, C = 7π cm','The given length crosses the center from edge to edge.|La longitud dada cruza el centro de borde a borde.','Half of 14 is 7. The circumference equals π times the diameter of 14 cm.|La mitad de 14 es 7. La circunferencia mide π veces el diámetro de 14 cm.'],
      ['Which result gives the surface covered by the mat?|¿Qué resultado da la superficie cubierta por el tapete?','49π cm²','196π cm²','49π cm','Check both the length being squared and the units.|Revisa tanto la longitud que elevas al cuadrado como las unidades.','π times 7 squared gives 49π square centimeters.|Pi por 7 al cuadrado da 49π centímetros cuadrados.']
    ],
    model:'Trace a circle with string and cover the inside with square tiles or pieces of tiles. Ask which quantity a tailor would need for edging.|Rodea un círculo con hilo y cubre el interior con fichas cuadradas o partes de ellas. Pregunta qué medida se necesita para coser un ribete.',
    task:'A circular sign has diameter 18 inches. Sketch it and label its radius. Find the length of its border and the area of one face. Use 3.14 for pi and label units on paper.|Un letrero circular mide 18 pulgadas de diámetro. Dibújalo e indica el radio. Calcula la longitud del borde y el área de una cara. Usa 3.14 para pi y escribe las unidades en papel.',
    fields:[['Radius (in)|Radio (pulg.)',9],['Border (in)|Borde (pulg.)',56.52],['Area (in²)|Área (pulg.²)',254.34]],
    why:'The radius is 18 ÷ 2 = 9 inches. The border is about 3.14 × 18 = 56.52 inches. The area is about 3.14 × 81 = 254.34 square inches.|El radio mide 18 ÷ 2 = 9 pulgadas. El borde mide unos 3.14 × 18 = 56.52 pulgadas. El área es de unos 3.14 × 81 = 254.34 pulgadas cuadradas.',
    rubric:'If the area is four times too large, ask which segment was squared. Check the unit labels separately.|Si el área es cuatro veces la correcta, pregunta qué segmento se elevó al cuadrado. Revisa las unidades por separado.'
  },
  '7.9C': {
    short:'Add and remove areas|Suma y quita áreas',
    terms:[
      ['Composite figure|Figura compuesta','A shape made by joining or removing simpler regions.|Figura que se obtiene al unir o quitar regiones más simples.'],
      ['Quarter circle|Cuarto de círculo','One of four equal sectors of a disk.|Uno de cuatro sectores iguales de un disco.']
    ],
    cues:[
      'Sketch an eight-meter square patio. Add a trapezoid outside one side with parallel bases eight and four meters and height three meters.|Dibuja un patio cuadrado de ocho metros por lado. Añade por fuera de un lado un trapecio de bases paralelas de ocho y cuatro metros y altura de tres metros.',
      'At a far corner of the square, remove a quarter circle of radius two meters for a tree.|En una esquina del cuadrado opuesta al trapecio, quita un cuarto de círculo de dos metros de radio para un árbol.',
      'Calculate each area using three point one four for pi. Which piece should be subtracted?|Calcula cada área usando tres punto catorce para pi. ¿Qué parte se debe restar?'
    ],
    board:[['Region|Región','Calculation|Cálculo','Area (m²)|Área (m²)'],['Square|Cuadrado','8 × 8','?'],['Trapezoid|Trapecio','(8 + 4) × 3 ÷ 2','?'],['Cutout|Recorte','3.14 × 2² ÷ 4','?'],['Patio|Patio','Sum minus cutout|Suma menos recorte','?']],
    build:[['Square area|Área del cuadrado',64],['Trapezoid area|Área del trapecio',18],['Cutout area|Área del recorte',3.14],['Patio area|Área del patio',78.86]],
    reason:['Why can we add the square and trapezoid areas directly?|¿Por qué se pueden sumar directamente las áreas del cuadrado y del trapecio?','They share only an edge, with no overlapping area.|Solo comparten un borde, sin superponer áreas.','Both have four sides.|Ambos tienen cuatro lados.','Their heights are equal.|Sus alturas son iguales.','Shade one piece at a time and look for any region shaded twice.|Sombrea una parte a la vez y busca zonas sombreadas dos veces.','Each patch of surface is counted once before the tree opening is removed.|Cada parte de la superficie se cuenta una vez antes de quitar el espacio del árbol.'],
    warmups:[
      ['A parallelogram has base ten and perpendicular height six. A triangle of area nine is cut out. What area remains?|Un paralelogramo tiene base diez y altura perpendicular seis. Se recorta un triángulo de área nueve. ¿Qué área queda?','51','21','69','Use base times height before removing the triangle.|Usa base por altura antes de quitar el triángulo.','The parallelogram has area 60. Removing 9 leaves 51 square units.|El paralelogramo tiene área 60. Al quitar 9 quedan 51 unidades cuadradas.'],
      ['A quarter circle has radius six. What is its exact area in square units?|Un cuarto de círculo tiene radio seis. ¿Cuál es su área exacta en unidades cuadradas?','9π','18π','3π','First find the area of the whole disk.|Halla primero el área del disco completo.','The disk has area 36π. A fourth of it has area 9π.|El disco tiene área 36π. La cuarta parte tiene área 9π.']
    ],
    checks:[
      ['How much area does the rounded end add to the park?|¿Cuánta área agrega el extremo redondeado al parque?','8π m²','32π m²','16π m²','Convert the diameter to a radius before halving a circle area.|Convierte el diámetro en radio antes de tomar la mitad del área de un círculo.','The radius is 4 meters. Half of 16π is 8π square meters.|El radio mide 4 metros. La mitad de 16π es 8π metros cuadrados.'],
      ['Which expression gives the final park area in square meters?|¿Qué expresión da el área final del parque en metros cuadrados?','90 + 8π','102 + 8π','84 + 8π','The removed triangle occupies half of its enclosing rectangle.|El triángulo que se quita ocupa la mitad del rectángulo que lo contiene.','Start with 96, add 8π and subtract 3 × 4 ÷ 2 = 6. That leaves 90 + 8π.|Empieza con 96, suma 8π y resta 3 × 4 ÷ 2 = 6. Quedan 90 + 8π.']
    ],
    model:'Mark the trapezoid height at right angles to its bases. Color additions and cutouts differently. Ask why the quarter circle removes less than a 2 by 2 square.|Marca la altura del trapecio perpendicular a las bases. Distingue con colores las partes añadidas y quitadas. Pregunta por qué el cuarto de círculo quita menos que un cuadrado de 2 por 2.',
    task:'A 10 by 6 meter wall gets a triangular top with base 10 meters and height 3 meters. A circular window of radius 1 meter lies inside the rectangle. Sketch and find the top area, window area and area to paint. Use 3.14 for pi.|Una pared de 10 por 6 metros recibe un remate triangular de base 10 metros y altura 3 metros. Una ventana circular de radio 1 metro queda dentro del rectángulo. Dibuja y halla el área del remate, la de la ventana y la que se va a pintar. Usa 3.14 para pi.',
    fields:[['Triangle (m²)|Triángulo (m²)',15],['Window (m²)|Ventana (m²)',3.14],['Painted area (m²)|Área pintada (m²)',71.86]],
    why:'The top adds 10 × 3 ÷ 2 = 15. The window removes about 3.14 × 1² = 3.14. Paint covers about 60 + 15 − 3.14 = 71.86 square meters.|El remate suma 10 × 3 ÷ 2 = 15. La ventana quita unos 3.14 × 1² = 3.14. Se pintan unos 60 + 15 − 3.14 = 71.86 metros cuadrados.',
    rubric:'Ask the learner to point to the region represented by each term. If the total exceeds 75, ask whether the window receives paint.|Pide que señale la región de cada término. Si el total supera 75, pregunta si se pinta la ventana.'
  }
};


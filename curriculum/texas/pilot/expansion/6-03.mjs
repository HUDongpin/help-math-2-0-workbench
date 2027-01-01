export default {
  '6.4C': {
    short:'Compare lengths|Compara longitudes',
    terms:[
      ['Ratio|Razón','A comparison by division. The order of the quantities matters.|Comparación mediante una división. Importa el orden de las cantidades.'],
      ['Factor|Factor','A number you multiply one quantity by to get another.|Número por el que multiplicas una cantidad para obtener otra.']
    ],
    cues:[
      'A lizard and its shadow have lengths measured in centimeters.|Una lagartija y su sombra tienen longitudes medidas en centímetros.',
      'To find how many times as long the shadow is, divide the shadow length by the body length.|Para hallar cuántas veces cabe el cuerpo en la sombra, divide la longitud de la sombra entre la del cuerpo.',
      'Complete the comparisons. Draw the shortest body length end to end along its shadow.|Completa las comparaciones. Dibuja varias veces el cuerpo más corto, sin dejar espacios, a lo largo de su sombra.'
    ],
    board:[['Body (cm)|Cuerpo (cm)','Shadow (cm)|Sombra (cm)','Shadow ÷ body|Sombra ÷ cuerpo'],['6','24','?'],['10','25','?'],['?','36','3']],
    build:[['Factor for 6 cm|Factor para 6 cm',4],['Factor for 10 cm|Factor para 10 cm',2.5],['Last body length (cm)|Última longitud del cuerpo (cm)',12]],
    reason:['What does a factor of two and a half mean for the second shadow?|¿Qué significa un factor de dos y medio para la segunda sombra?', 'It spans two body lengths and half of another.|Mide dos largos del cuerpo y la mitad de otro.', 'It is 2.5 cm longer than the body.|Mide 2.5 cm más que el cuerpo.', 'The body is 2.5 times as long as the shadow.|El cuerpo mide 2.5 veces lo que mide la sombra.', 'Use a strip 10 cm long and compare it with a strip 25 cm long.|Compara una tira de 10 cm con una de 25 cm.', 'Two 10 cm lengths and half of a 10 cm length make 25 cm.|Dos tramos de 10 cm y medio tramo de 10 cm suman 25 cm.'],
    warmups:[
      ['Which comparison uses two measurements of the same kind?|¿Qué comparación usa dos medidas del mismo tipo?', 'Height of one plant to height of another|Altura de una planta y altura de otra', 'Height of a plant to days of growth|Altura de una planta y días de crecimiento', 'Price to mass of seeds|Precio y masa de las semillas','Name the attribute measured in each quantity.|Nombra el atributo que mide cada cantidad.', 'Both heights measure length, so they can be compared in the same unit.|Ambas alturas son longitudes y se pueden comparar en la misma unidad.'],
      ['A red cord is 15 cm long and a blue one is 5 cm long. What is the red-to-blue ratio in simplest form?|Un cordón rojo mide 15 cm y uno azul mide 5 cm. ¿Cuál es la razón simplificada del rojo al azul?', '3 : 1','1 : 3','10 : 1','Keep red first and divide both lengths by the same number.|Pon primero el rojo y divide ambas longitudes entre el mismo número.', 'Dividing both 15 and 5 by 5 gives 3 to 1.|Al dividir 15 y 5 entre 5 se obtiene la razón 3 a 1.']
    ],
    checks:[
      ['Which pair could you draw to meet the ribbon condition?|¿Qué par podrías dibujar para cumplir la condición de las cintas?', '18 cm, 6 cm','9 cm, 6 cm','18 cm, 3 cm','Try covering the longer ribbon with three copies of the shorter one.|Intenta cubrir la cinta larga con tres copias de la corta.', 'Three lengths of 6 cm make 18 cm. The other pairs represent factors of 1.5 and 6.|Tres tramos de 6 cm forman 18 cm. Los otros pares tienen factores de 1.5 y 6.'],
      ['Which statement must hold for every valid pair?|¿Qué relación debe cumplirse en todo par válido?', 'Longer ÷ shorter = 3|Mayor ÷ menor = 3','Longer − shorter = 3|Mayor − menor = 3','Shorter ÷ longer = 3|Menor ÷ mayor = 3','Ask whether the given comparison counts equal copies or extra centimeters.|Piensa si la comparación cuenta copias iguales o centímetros adicionales.', 'Three copies give a longer-to-shorter ratio of 3 to 1, regardless of the unit used for both.|Tres copias dan una razón de 3 a 1 de la mayor a la menor, sin importar qué unidad se use para ambas.']
    ],
    model:'Use a 6 cm paper strip to measure a 24 cm shadow drawing. Ask what subtraction measures and what division measures. Repeat with a fractional final copy.|Mide una sombra dibujada de 24 cm con una tira de 6 cm. Pregunta qué mide la resta y qué mide la división. Repite con una última copia fraccionaria.',
    task:'A banner is 45 cm wide and a matching badge is 9 cm wide. Draw a strip model. Find the banner-to-badge width factor and the difference in widths. Invent a second pair with the same factor.|Una pancarta mide 45 cm de ancho y una insignia a juego mide 9 cm. Dibuja un modelo de tiras. Halla el factor que convierte el ancho de la insignia en el de la pancarta y la diferencia de anchos. Inventa otro par con el mismo factor.',
    fields:[['Width factor|Factor de ancho',5],['Difference (cm)|Diferencia (cm)',36]],
    why:'The banner is 45 ÷ 9 = 5 times as wide and 45 − 9 = 36 cm wider. Another example is 30 cm and 6 cm.|La pancarta mide 45 ÷ 9 = 5 veces el ancho de la insignia y tiene 45 − 9 = 36 cm más de ancho. Otro ejemplo es 30 cm y 6 cm.',
    rubric:'Accept any positive second pair with a factor of five in the same order. Ask why only the difference carries a length unit.|Acepta cualquier otro par positivo con factor cinco en el mismo orden. Pregunta por qué solo la diferencia lleva unidad de longitud.'
  },
  '6.4D': {
    short:'Label a rate|Identifica una tasa',
    terms:[
      ['Rate|Tasa','A rate compares two different attributes by division, such as distance and time.|Una tasa compara dos atributos distintos mediante una división, como la distancia y el tiempo.'],
      ['Per minute|Por minuto','The amount corresponding to one minute.|Cantidad que corresponde a un minuto.']
    ],
    cues:[
      'Three printers finish jobs of different lengths. Compare the number of pages printed per minute.|Tres impresoras terminan trabajos de distinta extensión. Compara las páginas impresas por minuto.',
      'Divide total pages by elapsed minutes for each job. The resulting rate describes an average.|Divide las páginas entre los minutos transcurridos en cada trabajo. La tasa obtenida representa un promedio.',
      'Find the missing entries. Explain how the units would change if you reversed the division.|Halla los datos que faltan. Explica cómo cambiarían las unidades si invirtieras la división.'
    ],
    board:[['Printer|Impresora','Pages|Páginas','Minutes|Minutos','Pages per minute|Páginas por minuto'],['A','56','8','?'],['B','45','?','9'],['C','?','6','7.5']],
    build:[['A, pages per minute|A, páginas por minuto',7],['B, minutes|B, minutos',5],['C, pages|C, páginas',45]],
    reason:['What does the quotient of eight minutes divided by fifty-six pages measure?|¿Qué mide el cociente de ocho minutos entre cincuenta y seis páginas?', 'Minutes per page|Minutos por página','Pages per minute|Páginas por minuto','Total pages|Páginas totales','Read the numerator unit first.|Lee primero la unidad del numerador.', 'Dividing minutes by pages gives the average time for one page. Reversing the division changes the units.|Al dividir minutos entre páginas se obtiene el tiempo promedio por página. Invertir la división cambia las unidades.'],
    warmups:[
      ['A bus goes 150 km in three hours. What is its average rate in kilometers per hour?|Un autobús recorre 150 km en tres horas. ¿Cuál es su tasa promedio en kilómetros por hora?', '50','450','0.02','Share the distance equally across the hours.|Reparte la distancia en partes iguales entre las horas.', 'Dividing 150 km by 3 hours gives 50 km per hour.|Dividir 150 km entre 3 horas da 50 km por hora.'],
      ['Which comparison is a rate between different attributes?|¿Qué comparación es una tasa entre atributos distintos?', 'Liters of water per second|Litros de agua por segundo', 'Number of red tiles to number of blue tiles|Cantidad de fichas rojas a cantidad de fichas azules', 'One rope length to another rope length|Longitud de una cuerda a longitud de otra', 'Name the two measurements in each option.|Nombra las dos medidas en cada opción.', 'Volume divided by time gives liters per second. The other comparisons use two counts or two lengths.|El volumen entre el tiempo da litros por segundo. Las otras comparaciones usan dos conteos o dos longitudes.']
    ],
    checks:[
      ['A reader turns 24 pages in 8 minutes. Which quotient describes pages per minute?|Una lectora pasa 24 páginas en 8 minutos. ¿Qué cociente expresa páginas por minuto?', '24 ÷ 8 = 3','8 ÷ 24 = 1/3','24 ÷ 3 = 8','Put the quantity measured in pages first.|Pon primero la cantidad medida en páginas.', 'The quotient 24 pages divided by 8 minutes gives 3 pages per minute.|El cociente de 24 páginas entre 8 minutos da 3 páginas por minuto.'],
      ['What does an average of three pages per minute tell us about a reading session?|¿Qué nos indica un promedio de tres páginas por minuto en una sesión de lectura?', 'The total page count equals three times the minutes.|El total de páginas equivale a tres veces los minutos.', 'Every minute had exactly three pages.|En cada minuto se leyeron exactamente tres páginas.', 'Each page required three minutes.|Cada página requirió tres minutos.', 'Could the reader pause and later catch up?|¿Podría la lectora hacer una pausa y después recuperar el ritmo?', 'An average links the two totals. Individual minutes may differ.|El promedio relaciona los dos totales. La cantidad en cada minuto puede variar.']
    ],
    model:'Label two cards “56 pages” and “8 minutes.” Put them on opposite sides of a fraction bar, reverse them and ask the class to name both units aloud.|Rotula dos tarjetas con “56 páginas” y “8 minutos”. Ponlas a ambos lados de una barra de fracción, inviértelas y pide que nombren ambas unidades en voz alta.',
    task:'A machine seals 30 envelopes in 12 minutes. Write a rate in envelopes per minute and a rate in minutes per envelope. Show how the units guide each division. Invent a similar rate with other units.|Una máquina sella 30 sobres en 12 minutos. Escribe una tasa en sobres por minuto y otra en minutos por sobre. Muestra cómo las unidades guían cada división. Inventa una tasa similar con otras unidades.',
    fields:[['Envelopes per minute|Sobres por minuto',2.5],['Minutes per envelope|Minutos por sobre',0.4]],
    why:'The rates are 30 ÷ 12 = 2.5 envelopes per minute and 12 ÷ 30 = 0.4 minute per envelope. Their product is one.|Las tasas son 30 ÷ 12 = 2.5 sobres por minuto y 12 ÷ 30 = 0.4 minutos por sobre. Su producto es uno.',
    rubric:'Ask the learner to label both numerator and denominator in each rate. Check that the invented rate compares two different attributes.|Pide que rotule el numerador y el denominador en cada tasa. Verifica que la tasa inventada compare dos atributos distintos.'
  },
  '6.5A': {
    short:'Scale a recipe|Ajusta una receta',
    terms:[
      ['Proportion|Proporción','An equation showing that two ratios are equal.|Igualdad entre dos razones.'],
      ['Scale factor|Factor de escala','The multiplier applied to both quantities to keep the ratio unchanged.|Multiplicador que se aplica a ambas cantidades para conservar la razón.']
    ],
    cues:[
      'A fruit drink needs four cups of water for every two cups of juice. Keep the flavor the same.|Una bebida lleva cuatro tazas de agua por cada dos tazas de jugo. Mantén el mismo sabor.',
      'To triple the batch, triple both ingredients. Plot juice on the horizontal axis and water on the vertical axis.|Para triplicar la receta, triplica ambos ingredientes. Grafica el jugo en el eje horizontal y el agua en el vertical.',
      'Complete the table, plot the points and write a proportion linking the first recipe to the largest one.|Completa la tabla, grafica los puntos y escribe una proporción que relacione la primera receta con la más grande.'
    ],
    board:[['Scale factor|Factor de escala','Juice (cups)|Jugo (tazas)','Water (cups)|Agua (tazas)'],['1','2','4'],['0.5','?','?'],['3','?','?'],['?','10','?']],
    build:[['Juice, half batch|Jugo para media receta',1],['Water, half batch|Agua para media receta',2],['Juice, triple batch|Jugo para el triple',6],['Water, triple batch|Agua para el triple',12],['Factor for 10 cups of juice|Factor para 10 tazas de jugo',5],['Water for 10 cups of juice|Agua para 10 tazas de jugo',20]],
    reason:['Which proportion preserves the water-to-juice ratio?|¿Qué proporción conserva la razón de agua a jugo?', '4/2 = 20/10','4/2 = 10/20','4/2 = 12/10','Read both fractions using water first.|Lee ambas fracciones empezando por el agua.', 'Each cup of juice needs two cups of water. Both ratios equal 2.|Cada taza de jugo requiere dos tazas de agua. Ambas razones valen 2.'],
    warmups:[
      ['Three wheels need 24 spokes in all. At the same rate, how many spokes do nine wheels need?|Tres ruedas necesitan 24 radios en total. A la misma tasa, ¿cuántos radios necesitan nueve ruedas?', '72','30','8','Find the scale factor from three wheels to nine.|Halla el factor de escala para pasar de tres ruedas a nueve.', 'Triple both amounts to get nine wheels and 72 spokes.|Triplica ambas cantidades para obtener nueve ruedas y 72 radios.'],
      ['Which point belongs on a graph showing four wheels per cart, with carts on the horizontal axis?|¿Qué punto pertenece a una gráfica de cuatro ruedas por carrito, con los carritos en el eje horizontal?', '(3, 12)','(12, 3)','(3, 7)','The first coordinate counts carts.|La primera coordenada cuenta carritos.', 'Three carts need 3 × 4 = 12 wheels.|Tres carritos necesitan 3 × 4 = 12 ruedas.']
    ],
    checks:[
      ['With pens on the horizontal axis, which points show the three purchases?|Con los bolígrafos en el eje horizontal, ¿qué puntos representan las tres compras?', '(2, 3), (4, 6), (6, 9)','(3, 2), (6, 4), (9, 6)','(2, 3), (4, 5), (6, 7)','Each additional pair costs three dollars.|Cada par adicional cuesta tres dólares.', 'Two, four and six pens cost $3, $6 and $9. All three points lie on the same line through zero.|Dos, cuatro y seis bolígrafos cuestan $3, $6 y $9. Los tres puntos están en la misma recta que pasa por el origen.'],
      ['Which scale factor and proportion connect two pens to six pens?|¿Qué factor de escala y qué proporción relacionan dos bolígrafos con seis?', '× 3, 3/2 = 9/6','× 4, 3/2 = 7/6','× 3, 3/2 = 6/9','Keep dollars above pens on both sides of the equation.|Escribe dólares sobre bolígrafos en ambos lados de la ecuación.', 'Tripling two pens gives six. Tripling $3 gives $9, so both rates are $1.50 per pen.|El triple de dos bolígrafos es seis. El triple de $3 es $9. Ambas tasas son $1.50 por bolígrafo.']
    ],
    model:'Draw two juice cups and four water cups. Duplicate the drawing twice more. Mark (2, 4) and (6, 12) on a graph and ask where half a batch belongs.|Dibuja dos tazas de jugo y cuatro de agua. Haz dos copias más. Marca (2, 4) y (6, 12) en una gráfica y pregunta dónde queda media receta.',
    task:'At a school fair, five tickets cost $4 at a fixed rate. Find the cost of 10 and 25 tickets. Give the scale factor from 5 to 25, then plot all three purchases and write a proportion in dollars per ticket.|En una feria escolar, cinco boletos cuestan $4 a precio constante. Halla el costo de 10 y 25 boletos. Da el factor de escala de 5 a 25. Grafica las tres compras y escribe una proporción en dólares por boleto.',
    fields:[['Cost of 10 ($)|Costo de 10 ($)',8],['Cost of 25 ($)|Costo de 25 ($)',20],['Scale factor from 5 to 25|Factor de 5 a 25',5]],
    why:'Double both quantities for (10, 8). Multiply both by five for (25, 20). The proportion 4/5 = 20/25 gives $0.80 per ticket.|Duplica ambas cantidades para obtener (10, 8). Multiplícalas por cinco para obtener (25, 20). La proporción 4/5 = 20/25 da $0.80 por boleto.',
    rubric:'Check axis labels and the order of the ratios. If a learner adds 20 dollars after adding 20 tickets, ask how much another group of five costs.|Revisa los rótulos de los ejes y el orden de las razones. Si suma 20 dólares al agregar 20 boletos, pregunta cuánto cuesta otro grupo de cinco.'
  },
  '6.4B': {
    short:'Compare two offers|Compara dos ofertas',
    terms:[
      ['Common quantity|Cantidad común','The same amount used to compare two offers fairly.|La misma cantidad que se usa para comparar dos ofertas de manera justa.'],
      ['Prediction|Predicción','An expected result based on a pattern or a stated rate.|Resultado esperado a partir de un patrón o una tasa dada.']
    ],
    cues:[
      'A class needs exactly thirty identical notebooks. One shop sells packs of five and another sells packs of six.|Una clase necesita exactamente treinta cuadernos iguales. Una tienda vende paquetes de cinco y otra de seis.',
      'A lower pack price can be misleading. Find the number of packs needed at each shop.|El precio más bajo por paquete puede engañar. Halla la cantidad de paquetes que se necesitan en cada tienda.',
      'Predict the cost for thirty notebooks at each shop. Explain how pack size affects your decision.|Predice el costo de treinta cuadernos en cada tienda. Explica cómo influye el tamaño del paquete en tu decisión.'
    ],
    board:[['Shop|Tienda','Per pack|Por paquete','Pack price ($)|Precio del paquete ($)','Packs for 30|Paquetes para 30','Total ($)'],['A','5','6','?','?'],['B','6','7','?','?']],
    build:[['Packs at A|Paquetes en A',6],['Cost at A ($)|Costo en A ($)',36],['Packs at B|Paquetes en B',5],['Cost at B ($)|Costo en B ($)',35]],
    reason:['Why does the more expensive pack give a lower total here?|¿Por qué el paquete más caro da un total menor en este caso?', 'The larger pack supplies enough extra notebooks to buy one fewer pack.|El paquete más grande trae suficientes cuadernos extra para comprar un paquete menos.', 'Larger packs always cost less per item.|Los paquetes más grandes siempre cuestan menos por artículo.', 'Both shops require the same number of packs.|Se necesita el mismo número de paquetes en ambas tiendas.', 'Compare six packs at one shop with five at the other.|Compara seis paquetes en una tienda con cinco en la otra.', 'Shop B supplies the same 30 notebooks for $35 instead of $36. That saves $1.|La tienda B ofrece los mismos 30 cuadernos por $35 en vez de $36. Se ahorra $1.'],
    warmups:[
      ['A robot packs eight boxes in two minutes at a steady pace. How many boxes can it pack in six minutes?|Un robot empaca ocho cajas en dos minutos a ritmo constante. ¿Cuántas puede empacar en seis minutos?', '24','12','48','How many two-minute intervals are there?|¿Cuántos intervalos de dos minutos hay?', 'Six minutes contains three intervals, so the robot packs 3 × 8 = 24 boxes.|En seis minutos hay tres intervalos. El robot empaca 3 × 8 = 24 cajas.'],
      ['Two stalls sell apples of the same size for the same total price per bag. Which offer costs less per apple?|Dos puestos venden manzanas del mismo tamaño al mismo precio por bolsa. ¿Qué oferta cuesta menos por manzana?', 'Eight per bag|Ocho por bolsa','Six per bag|Seis por bolsa','Both cost the same per apple.|Ambas cuestan lo mismo por manzana.', 'Spread the same positive price over two different counts.|Reparte el mismo precio positivo entre dos cantidades distintas.', 'Sharing a fixed price across more apples lowers the cost of each.|Repartir un precio fijo entre más manzanas reduce el costo de cada una.']
    ],
    checks:[
      ['How many packs of each kind give exactly twelve pens?|¿Cuántos paquetes de cada tipo dan exactamente doce bolígrafos?', 'A = 4, B = 3','A = 3, B = 4','A = 6, B = 4','Divide the target by the number of pens per pack.|Divide la meta entre los bolígrafos por paquete.', 'Four groups of 3 and three groups of 4 both make 12.|Cuatro grupos de 3 y tres grupos de 4 dan 12.'],
      ['Which cost comparison follows for twelve pens?|¿Qué comparación de costos se obtiene para doce bolígrafos?', 'A costs $8 and saves $1.|A cuesta $8 y permite ahorrar $1.', 'B costs $8 and saves $1.|B cuesta $8 y permite ahorrar $1.', 'Both cost $9.|Ambos cuestan $9.', 'Multiply each pack count by its own pack price.|Multiplica el número de paquetes de cada tipo por su precio.', 'With A, 4 × $2 = $8. With B, 3 × $3 = $9. The difference is $1.|Con A, 4 × $2 = $8. Con B, 3 × $3 = $9. La diferencia es $1.']
    ],
    model:'Lay out 30 counters in groups of five, then six. Put a price tag on each group. Ask learners to predict the cheaper option before totaling the tags.|Organiza 30 fichas en grupos de cinco y luego de seis. Pon un precio a cada grupo. Pide que predigan la opción más económica antes de sumar los precios.',
    task:'A team needs exactly 48 tennis balls. Pack A has 4 for $5. Pack B has 6 for $7. At these rates, find both total costs and the savings from the better offer. Explain how the same target makes the comparison fair.|Un equipo necesita exactamente 48 pelotas de tenis. El paquete A trae 4 por $5 y el B trae 6 por $7. Calcula cada costo total y el ahorro con la mejor oferta. Explica por qué es justo comparar la misma cantidad.',
    fields:[['Cost with A ($)|Costo con A ($)',60],['Cost with B ($)|Costo con B ($)',56],['Savings ($)|Ahorro ($)',4]],
    why:'Twelve packs of A cost 12 × $5 = $60. Eight packs of B cost 8 × $7 = $56. Both provide 48 balls, so B saves $4.|Doce paquetes A cuestan 12 × $5 = $60. Ocho paquetes B cuestan 8 × $7 = $56. Ambos dan 48 pelotas. Con B se ahorran $4.',
    rubric:'If the smaller pack price drives the decision, ask the learner to construct 48 balls with each pack and count the price tags.|Si decide según el precio más bajo por paquete, pide que forme 48 pelotas con cada tipo de paquete y cuente las etiquetas de precio.'
  },
  '6.4H': {
    short:'Change units|Cambia de unidades',
    terms:[
      ['Conversion factor|Factor de conversión','A ratio of equal measurements written in different units.|Razón entre dos medidas equivalentes expresadas en unidades distintas.'],
      ['Unit rate|Tasa unitaria','A rate expressed for one unit, such as 100 centimeters per meter.|Tasa expresada para una unidad, como 100 centímetros por metro.']
    ],
    cues:[
      'A stage crew measures ropes in meters and centimeters. A meter contains one hundred centimeters.|Un equipo de teatro mide cuerdas en metros y centímetros. Un metro contiene cien centímetros.',
      'For each rope, keep the number of centimeters per meter constant. Think about whether the new unit is smaller or larger.|Para cada cuerda, conserva la cantidad de centímetros por metro. Piensa si la nueva unidad es menor o mayor.',
      'Convert both ways. Write a proportion to verify one row.|Convierte en ambas direcciones. Escribe una proporción para verificar una fila.'
    ],
    board:[['Meters|Metros','Centimeters|Centímetros'],['1','100'],['2.75','?'],['?','45'],['?','360']],
    build:[['Centimeters in 2.75 m|Centímetros en 2.75 m',275],['Meters in 45 cm|Metros en 45 cm',0.45],['Meters in 360 cm|Metros en 360 cm',3.6]],
    reason:['Why is the number of meters smaller than the number of centimeters for each rope?|¿Por qué cada cuerda mide menos en número de metros que en número de centímetros?', 'A meter is a larger unit, so fewer are needed.|El metro es una unidad mayor y se necesitan menos unidades.', 'A meter is a smaller unit.|El metro es una unidad menor.', 'Converting units shortens the rope.|Cambiar de unidad acorta la cuerda.', 'Place a meter stick beside one centimeter mark.|Compara una vara de un metro con la separación de un centímetro.', 'One hundred centimeter intervals fill one meter. Dividing centimeters by 100 gives meters for the same length.|Cien intervalos de un centímetro forman un metro. Dividir los centímetros entre 100 da los metros de la misma longitud.'],
    warmups:[
      ['One kilogram equals 1,000 grams. How many grams are in 2.3 kilograms?|Un kilogramo equivale a 1,000 gramos. ¿Cuántos gramos hay en 2.3 kilogramos?', '2,300','230','0.0023','One kilogram already exceeds 900 grams.|Un solo kilogramo ya supera los 900 gramos.', 'Multiply 2.3 kilograms by 1,000 grams per kilogram to obtain 2,300 grams.|Multiplica 2.3 kilogramos por 1,000 gramos por kilogramo para obtener 2,300 gramos.'],
      ['One foot equals twelve inches. How many feet equal 30 inches?|Un pie equivale a doce pulgadas. ¿Cuántos pies equivalen a 30 pulgadas?', '2.5','2.6','360','How many groups of twelve fit, including a partial group?|¿Cuántos grupos de doce caben, incluida la parte de otro grupo?', 'Thirty inches includes two feet and six more inches, or half a foot more.|Treinta pulgadas son dos pies y seis pulgadas más, o sea, medio pie más.']
    ],
    checks:[
      ['Which proportion gives the number of feet, x, in the given yards?|¿Qué proporción da el número de pies, x, en las yardas dadas?', 'x/7.5 = 3/1','x/7.5 = 1/3','x/3 = 1/7.5','Keep feet above yards on both sides.|Escribe pies sobre yardas a ambos lados.', 'The unit rate is three feet per yard. The ratio of feet to yards stays 3 to 1.|La tasa unitaria es tres pies por yarda. La razón de pies a yardas se mantiene en 3 a 1.'],
      ['What is the length in feet, including the half yard?|¿Cuánto mide en pies la longitud completa, incluida la media yarda?', '22.5','21.5','2.5','Find the feet in seven full yards, then in half a yard.|Halla los pies de siete yardas y luego los de media yarda.', 'Seven yards gives 21 feet and half a yard adds 1.5 feet. The total is 22.5 feet.|Siete yardas equivalen a 21 pies y media yarda añade 1.5 pies. En total son 22.5 pies.']
    ],
    model:'Stretch a tape over a 2.75 m rope. Mark two complete meters and the extra centimeters. Ask how an equivalent ratio can be read in reverse.|Extiende una cinta métrica sobre una cuerda de 2.75 m. Marca dos metros completos y los centímetros adicionales. Pregunta cómo leer la razón equivalente al revés.',
    task:'One liter is 1,000 milliliters. A pitcher holds 1.75 liters and a bottle holds 625 milliliters. Convert the pitcher capacity to milliliters and the bottle capacity to liters. Write a proportion and find the combined capacity in liters.|Un litro equivale a 1,000 mililitros. Una jarra tiene capacidad de 1.75 litros y una botella de 625 mililitros. Convierte la capacidad de la jarra a mililitros y la de la botella a litros. Escribe una proporción y halla la capacidad total en litros.',
    fields:[['Pitcher (mL)|Jarra (mL)',1750],['Bottle (L)|Botella (L)',0.625],['Total (L)',2.375]],
    why:'Use 1,750/1.75 = 1,000/1 for milliliters per liter. The bottle holds 625 ÷ 1,000 = 0.625 L. The total is 1.75 + 0.625 = 2.375 L.|Usa 1,750/1.75 = 1,000/1 para los mililitros por litro. La botella contiene 625 ÷ 1,000 = 0.625 L. El total es 1.75 + 0.625 = 2.375 L.',
    rubric:'Ask which conversion increases the numerical value and why. Check that the learner adds capacities only after expressing both in the same unit.|Pregunta qué conversión aumenta el valor numérico y por qué. Comprueba que sume las capacidades tras expresarlas en la misma unidad.'
  }
};

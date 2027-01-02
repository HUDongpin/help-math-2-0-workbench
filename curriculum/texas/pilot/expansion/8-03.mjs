export default {
  '8.4A': {
    short:'Compare slope triangles|Compara triángulos',
    terms:[
      ['Slope|Pendiente','Vertical change divided by the corresponding nonzero horizontal change along a line.|Cambio vertical dividido entre el cambio horizontal correspondiente distinto de cero en una recta.'],
      ['Run|Avance horizontal','The change in the horizontal coordinate from one point to another.|Cambio en la coordenada horizontal de un punto a otro.']
    ],
    cues:[
      'Plot the points (0, 1), (2, 4) and (6, 10) on one straight line. Draw two right triangles starting at the first point.|Grafica los puntos (0, 1), (2, 4) y (6, 10) en una recta. Dibuja dos triángulos rectángulos a partir del primer punto.',
      'For each triangle, move horizontally to the ending x and then vertically to the line.|Para cada triángulo, avanza horizontalmente hasta la x final y luego verticalmente hasta la recta.',
      'Divide each rise by its run. Which angles explain why both slopes agree?|Divide cada ascenso entre su avance horizontal. ¿Qué ángulos explican por qué coinciden las pendientes?'
    ],
    board:[['From (0, 1) to|De (0, 1) a','Run|Avance','Rise|Ascenso','Slope|Pendiente'],['(2, 4)','?','?','?'],['(6, 10)','?','?','?']],
    build:[['Short run|Avance corto',2],['Short rise|Ascenso corto',3],['Short slope|Pendiente del corto',1.5],['Long run|Avance largo',6],['Long rise|Ascenso largo',9],['Long slope|Pendiente del largo',1.5]],
    reason:['What makes the two ratios equal?|¿Qué hace iguales las dos razones?','The right triangles share the angle at the start and are similar.|Los triángulos rectángulos comparten el ángulo inicial y son semejantes.','The triangles have equal areas.|Los triángulos tienen áreas iguales.','The rises have the same length.|Los ascensos miden lo mismo.','Identify a right angle and one shared acute angle.|Identifica un ángulo recto y un ángulo agudo común.','AA similarity scales both legs by the same factor. Multiplying rise and run by 3 leaves the ratio unchanged.|La semejanza AA cambia ambos catetos por el mismo factor. Multiplicar ascenso y avance por 3 conserva la razón.'],
    warmups:[
      ['A line rises five units as x increases by ten. What is its slope?|Una recta sube cinco unidades mientras x aumenta diez. ¿Cuál es su pendiente?','0.5','2','5','Put vertical change in the numerator.|Pon el cambio vertical en el numerador.','The change ratio is 5/10 = 0.5.|La razón de cambios es 5/10 = 0.5.'],
      ['From (1, 7) to (4, 1), what is the signed vertical change?|De (1, 7) a (4, 1), ¿cuál es el cambio vertical con su signo?','−6','6','3','Subtract the starting y from the ending y.|Resta la y inicial de la y final.','Moving down gives 1 − 7 = −6.|Al bajar se obtiene 1 − 7 = −6.']
    ],
    checks:[
      ['What slope does each given triangle show?|¿Qué pendiente muestra cada triángulo dado?','3/4 = 9/12','4/3 = 12/9','3/12 = 1/4','Use a rise and run from the same triangle.|Usa un ascenso y un avance del mismo triángulo.','Both vertical-to-horizontal ratios reduce to 3/4, or 0.75.|Ambas razones del cambio vertical al horizontal se reducen a 3/4, o 0.75.'],
      ['Why must a third slope triangle on this line agree?|¿Por qué debe coincidir un tercer triángulo de pendiente de esta recta?','Right angles and equal angles with the horizontal give AA similarity.|Los ángulos rectos y los ángulos iguales con la horizontal dan semejanza AA.','The third triangle must have run 4.|El tercer triángulo debe tener avance 4.','Every rising line has the same slope.|Todas las rectas ascendentes tienen igual pendiente.','Think about parallel horizontal legs cut by the same line.|Piensa en catetos horizontales paralelos cortados por la misma recta.','The line makes equal corresponding angles with the parallel legs. Similarity keeps the rise-to-run ratio fixed.|La recta forma ángulos correspondientes iguales con los catetos paralelos. La semejanza mantiene fija la razón de ascenso a avance.']
    ],
    model:'Draw a third triangle starting at (2, 4) and ending at (6, 10). Ask why its slope is still 6/4 even though it starts elsewhere.|Dibuja un tercer triángulo desde (2, 4) hasta (6, 10). Pregunta por qué su pendiente sigue siendo 6/4 aunque empieza en otro punto.',
    task:'Plot (−2, 5), (2, 3) and (8, 0). Draw consecutive slope triangles going left to right. Record the two runs, signed vertical changes and slopes. Explain their equality using angles.|Grafica (−2, 5), (2, 3) y (8, 0). Dibuja dos triángulos de pendiente consecutivos de izquierda a derecha. Anota los avances, los cambios verticales con signo y las pendientes. Explica la igualdad con ángulos.',
    fields:[['First run|Primer avance',4],['First vertical change|Primer cambio vertical',-2],['First slope|Primera pendiente',-0.5],['Second run|Segundo avance',6],['Second vertical change|Segundo cambio vertical',-3],['Second slope|Segunda pendiente',-0.5]],
    why:'The changes give (3 − 5)/(2 + 2) = −2/4 and (0 − 3)/(8 − 2) = −3/6. Both equal −0.5. The right triangles have matching acute angles, and both moves go down.|Los cambios dan (3 − 5)/(2 + 2) = −2/4 y (0 − 3)/(8 − 2) = −3/6. Ambas pendientes son −0.5. Los triángulos rectángulos tienen ángulos agudos correspondientes iguales y ambos recorridos bajan.',
    rubric:'If both slopes are positive, ask which coordinate decreases while moving to the right. Check that both differences use the same endpoint order.|Si ambas pendientes son positivas, pregunta qué coordenada disminuye al avanzar a la derecha. Revisa que ambas diferencias usen el mismo orden de puntos.'
  },
  '8.4B': {
    short:'Read a unit rate|Lee una tasa unitaria',
    terms:[
      ['Unit rate|Tasa unitaria','The amount of one quantity for one unit of the other.|Cantidad de una magnitud por una unidad de la otra.'],
      ['Origin|Origen','The point where both coordinates are zero.|Punto donde ambas coordenadas valen cero.']
    ],
    cues:[
      'A cyclist travels twelve kilometers every forty minutes at a constant rate. Start the distance at zero.|Una ciclista recorre doce kilómetros cada cuarenta minutos a ritmo constante. La distancia empieza en cero.',
      'Find the distance per minute. Use minutes on the horizontal axis and kilometers on the vertical axis.|Halla la distancia por minuto. Usa minutos en el eje horizontal y kilómetros en el vertical.',
      'Complete the table and draw the line. Compare the distance traveled in one minute, a tenth of a horizontal grid interval, with the distance traveled in ten minutes.|Completa la tabla y traza la recta. Compara la distancia recorrida en un minuto, la décima parte de un intervalo horizontal de la cuadrícula, con la recorrida en diez minutos.'
    ],
    board:[['Minutes|Minutos','Kilometers|Kilómetros'],['0','0'],['1','?'],['10','?'],['40','12'],['60','?']],
    build:[['At 1 minute (km)|Al minuto (km)',0.3],['At 10 minutes (km)|A los 10 minutos (km)',3],['At 60 minutes (km)|A los 60 minutos (km)',18]],
    reason:['What is the slope with these axes?|¿Cuál es la pendiente con estos ejes?','0.3 kilometers per minute|0.3 kilómetros por minuto','40/12 minutes per kilometer|40/12 minutos por kilómetro','12 kilometers per minute|12 kilómetros por minuto','Read the vertical units per horizontal unit.|Lee las unidades verticales por unidad horizontal.','12 kilometers divided by 40 minutes gives 0.3 kilometers per minute. The graph rises 0.3 for each minute.|12 kilómetros entre 40 minutos dan 0.3 kilómetros por minuto. La gráfica sube 0.3 por minuto.'],
    warmups:[
      ['A steady pump delivers ten gallons in four minutes. What is the number of gallons per minute?|Una bomba suministra diez galones en cuatro minutos a ritmo constante. ¿Cuántos galones suministra por minuto?','2.5','0.4','6','Divide volume by time.|Divide el volumen entre el tiempo.','10 ÷ 4 = 2.5 gallons per minute.|10 ÷ 4 = 2.5 galones por minuto.'],
      ['Which point must be on a graph of a proportional relationship that includes zero input?|¿Qué punto debe pertenecer a la gráfica de una relación proporcional que incluye la entrada cero?','(0, 0)','(0, 1)','(1, 0)','Multiply the rate by zero.|Multiplica la tasa por cero.','Any finite rate times zero gives zero, so the graph passes through the origin.|Toda tasa finita por cero da cero, así que la gráfica pasa por el origen.']
    ],
    checks:[
      ['Which points should be on the tank graph, in minutes and liters?|¿Qué puntos deben aparecer en la gráfica del tanque, en minutos y litros?','(0, 0), (3, 4.5), (6, 9)','(0, 4.5), (3, 9), (6, 13.5)','(0, 0), (4.5, 3), (9, 6)','Start empty and double the time from 3 to 6.|Empieza con el tanque vacío y duplica el tiempo de 3 a 6.','Each three-minute interval adds 4.5 liters, reaching 9 liters at minute 6.|Cada intervalo de tres minutos añade 4.5 litros y se llega a 9 litros al minuto 6.'],
      ['What does the slope tell you about the tank?|¿Qué indica la pendiente sobre el tanque?','It gains 1.5 liters per minute.|Recibe 1.5 litros por minuto.','It gains 3 liters per minute.|Recibe 3 litros por minuto.','It takes 1.5 minutes per liter.|Tarda 1.5 minutos por litro.','Use the change in liters over elapsed minutes.|Divide el cambio en litros entre los minutos transcurridos.','4.5 ÷ 3 = 1.5 liters each minute. At one minute the graph has height 1.5.|4.5 ÷ 3 = 1.5 litros por minuto. Al minuto, la altura de la gráfica es 1.5.']
    ],
    model:'Draw a slope triangle from the origin to (40, 12). Scale it down to a run of one minute. Ask why the vertical leg now gives the unit rate.|Dibuja un triángulo de pendiente desde el origen hasta (40, 12). Redúcelo a un avance de un minuto. Pregunta por qué el cateto vertical da ahora la tasa unitaria.',
    task:'A scanner moves steadily 15 centimeters in 6 seconds. Graph distance traveled against time from zero through 10 seconds. Give the slope, distance at 4 seconds and distance at 10 seconds. Explain the units of the slope.|Un escáner avanza a ritmo constante 15 centímetros en 6 segundos. Grafica la distancia recorrida en función del tiempo de cero a 10 segundos. Da la pendiente y las distancias a los 4 y 10 segundos. Explica las unidades de la pendiente.',
    fields:[['Slope (cm per second)|Pendiente (cm por segundo)',2.5],['At 4 seconds (cm)|A los 4 segundos (cm)',10],['At 10 seconds (cm)|A los 10 segundos (cm)',25]],
    why:'The line starts at (0, 0) and rises 15 ÷ 6 = 2.5 centimeters per second. Multiplying by 4 and 10 gives 10 and 25 centimeters.|La recta empieza en (0, 0) y sube 15 ÷ 6 = 2.5 centímetros por segundo. Al multiplicar por 4 y por 10 se obtienen 10 y 25 centímetros.',
    rubric:'Check the axis labels. If the slope is 0.4, ask whether the learner calculated time per centimeter or distance per second.|Revisa los rótulos de los ejes. Si la pendiente es 0.4, pregunta si calculó tiempo por centímetro o distancia por segundo.'
  },
  '8.5A': {
    short:'Build a proportional rule|Crea una regla proporcional',
    terms:[
      ['Constant of proportionality|Constante de proporcionalidad','The fixed multiplier that turns each input into its output.|Factor fijo que convierte cada entrada en su salida.'],
      ['Proportional relationship|Relación proporcional','A relationship described by y = kx with the same k for all inputs.|Relación que se expresa con y = kx usando la misma k para todas las entradas.']
    ],
    cues:[
      'A baker uses two and a half cups of oats per batch. Half batches are allowed.|Un panadero usa dos tazas y media de avena por tanda. Puede preparar medias tandas.',
      'Let x count batches and y measure cups. Multiply every input by the same number.|Usa x para las tandas e y para las tazas. Multiplica cada entrada por el mismo número.',
      'Fill in your table and plot the points. How do the graph and the equation show zero oats for zero batches?|Completa la tabla y grafica los puntos. ¿Cómo muestran la gráfica y la ecuación que cero tandas requieren cero tazas?'
    ],
    board:[['Batches x|Tandas x','Cups y|Tazas y'],['0','?'],['0.5','?'],['1','2.5'],['3','?'],['4','?']],
    build:[['Cups for 0 batches|Tazas para 0 tandas',0],['Cups for half a batch|Tazas para media tanda',1.25],['Cups for 3|Tazas para 3',7.5],['Cups for 4|Tazas para 4',10]],
    reason:['Which equation fits every row?|¿Qué ecuación concuerda con cada fila?','y = 2.5x','y = x + 2.5','y = x/2.5','Test zero and half a batch.|Prueba con cero y media tanda.','Multiplying by 2.5 gives zero for zero batches and 1.25 for half a batch. Every nonzero row has y/x = 2.5.|Multiplicar por 2.5 da cero para cero tandas y 1.25 para media tanda. En cada fila con x distinta de cero, y/x = 2.5.'],
    warmups:[
      ['A proportional rule gives y equal to twenty-one when x equals six. Find the multiplier.|Una regla proporcional da una salida de veintiuno para una entrada de seis. Halla el factor.','3.5','15','6/21','Divide output by nonzero input.|Divide la salida entre la entrada distinta de cero.','21 ÷ 6 = 3.5, so y = 3.5x.|21 ÷ 6 = 3.5, así que y = 3.5x.'],
      ['Which point belongs to the line y equals four times x?|¿Qué punto pertenece a la recta de salida igual a cuatro veces la entrada?','(2, 8)','(8, 2)','(2, 6)','Multiply the first coordinate by 4.|Multiplica la primera coordenada por 4.','For input 2 the output is 4 × 2 = 8.|Para la entrada 2 la salida es 4 × 2 = 8.']
    ],
    checks:[
      ['Which rows belong in the rice table, in kilograms and dollars?|¿Qué filas pertenecen a la tabla del arroz, en kilogramos y dólares?','(0, 0), (2, 4.50), (4, 9)','(0, 2.25), (2, 4.25), (4, 6.25)','(0, 0), (2, 2.25), (4, 4.50)','Use the price of each kilogram, including both kilograms in the second row.|Usa el precio de cada kilogramo, incluidos los dos de la segunda fila.','Multiplying 0, 2 and 4 by $2.25 gives $0, $4.50 and $9.|Multiplicar 0, 2 y 4 por $2.25 da $0, $4.50 y $9.'],
      ['Which equation and graph describe the purchase?|¿Qué ecuación y gráfica describen la compra?','y = 2.25x through (0, 0)|y = 2.25x por (0, 0)','y = x + 2.25 through (0, 2.25)|y = x + 2.25 por (0, 2.25)','y = 4.50x through (0, 0)|y = 4.50x por (0, 0)','The slope is the price for one kilogram.|La pendiente es el precio de un kilogramo.','With no extra charge the graph passes through zero. The slope is 2.25 dollars per kilogram.|Al no haber cargo adicional, la gráfica pasa por el origen. La pendiente es 2.25 dólares por kilogramo.']
    ],
    model:'Plot half a batch before a full batch. Ask whether the origin alone determines the line, then use the one-batch point to fix its slope.|Grafica media tanda antes de una tanda completa. Pregunta si el origen solo determina la recta y usa el punto de una tanda para fijar la pendiente.',
    task:'Fabric costs 3.75 dollars per yard with no fee. Make a table for zero, two and six yards, draw the graph, and write an equation for cost in terms of yards. Enter the multiplier and the three costs.|Una tela cuesta 3.75 dólares por yarda sin cuota fija. Haz una tabla para cero, dos y seis yardas, traza la gráfica y escribe una ecuación del costo según las yardas. Anota el factor y los tres costos.',
    fields:[['Dollars per yard|Dólares por yarda',3.75],['Cost at 0 ($)|Costo para 0 ($)',0],['Cost at 2 ($)|Costo para 2 ($)',7.5],['Cost at 6 ($)|Costo para 6 ($)',22.5]],
    why:'The equation y = 3.75x gives points (0, 0), (2, 7.50) and (6, 22.50). The cost per yard stays at $3.75.|La ecuación y = 3.75x da los puntos (0, 0), (2, 7.50) y (6, 22.50). El costo por yarda se mantiene en $3.75.',
    rubric:'Check for a straight graph through the origin. If an extra charge appears, ask what a customer owes for zero yards.|Revisa si la gráfica es una recta que pasa por el origen. Si aparece un cargo adicional, pregunta cuánto se debe por cero yardas.'
  },
  '8.5E': {
    short:'Scale a recipe|Ajusta una receta',
    terms:[
      ['Direct variation|Variación directa','A relationship in which each output is a fixed multiple of the input.|Relación en la que cada salida es un múltiplo fijo de la entrada.'],
      ['Unit ratio|Razón por unidad','The ratio written as an amount for one unit of input.|Razón expresada como cantidad por cada unidad de entrada.']
    ],
    cues:[
      'A kitchen uses nine cups of broth for six cups of rice. The amount of broth varies directly with the amount of rice.|Una cocina usa nueve tazas de caldo para seis tazas de arroz. La cantidad de caldo varía directamente con la de arroz.',
      'Find the broth needed for one cup of rice. Multiply by that rate to go from rice to broth.|Halla el caldo para una taza de arroz. Multiplica por esa tasa para pasar del arroz al caldo.',
      'Find the missing amounts. When broth is given instead, how can you undo the multiplication?|Halla las cantidades que faltan. Cuando conoces el caldo, ¿cómo puedes deshacer la multiplicación?'
    ],
    board:[['Rice (cups)|Arroz (tazas)','Broth (cups)|Caldo (tazas)'],['1','?'],['4','?'],['6','9'],['?','12']],
    build:[['Broth for 1 cup of rice|Caldo para 1 taza de arroz',1.5],['Broth for 4 cups of rice|Caldo para 4 tazas de arroz',6],['Rice with 12 cups of broth|Arroz para 12 tazas de caldo',8]],
    reason:['Which operation recovers the rice amount from a known amount of broth?|¿Qué operación recupera la cantidad de arroz al conocer la de caldo?','Divide broth by 1.5|Divide el caldo entre 1.5','Multiply broth by 1.5|Multiplica el caldo por 1.5','Subtract 3 from broth|Resta 3 al caldo','Test 9 cups and 12 cups of broth. Does the same rule work for both?|Prueba con 9 y con 12 tazas de caldo. ¿Funciona la misma regla en ambos casos?','The rule is broth = 1.5 × rice. Dividing both sides by 1.5 isolates the rice amount.|La regla es caldo = 1.5 × arroz. Dividir ambos lados entre 1.5 despeja la cantidad de arroz.'],
    warmups:[
      ['In a direct variation, doubling a positive input does what to the output?|En una variación directa, ¿qué ocurre con la salida al duplicar una entrada positiva?','Doubles it|La duplica','Adds 2|Le suma 2','Halves it|La reduce a la mitad','Compare k times x with k times twice x.|Compara k por x con k por el doble de x.','k(2x) is twice kx. The multiplier k stays fixed.|k(2x) es el doble de kx. El factor k permanece fijo.'],
      ['Five bags of equal mass weigh twelve kilograms together. What is the mass of one bag?|Cinco bolsas de igual masa tienen juntas doce kilogramos. ¿Cuál es la masa de una bolsa?','2.4 kg','7 kg','0.5 kg','Share the mass equally.|Reparte la masa por igual.','12 ÷ 5 = 2.4 kilograms per bag.|12 ÷ 5 = 2.4 kilogramos por bolsa.']
    ],
    checks:[
      ['Which equation gives dye in milliliters from fabric in kilograms?|¿Qué ecuación da el tinte en mililitros a partir de la tela en kilogramos?','y = 1.5x','y = (2/3)x','y = x + 6','Put the amount of dye over the fabric mass.|Divide la cantidad de tinte entre la masa de tela.','18 ÷ 12 = 1.5 milliliters per kilogram, giving y = 1.5x.|18 ÷ 12 = 1.5 mililitros por kilogramo, lo que da y = 1.5x.'],
      ['How much dye goes with seven kilograms of fabric?|¿Cuánto tinte corresponde a siete kilogramos de tela?','10.5 mL','13 mL','8.5 mL','Multiply the unit amount by the new mass.|Multiplica la cantidad unitaria por la nueva masa.','Seven groups of 1.5 milliliters give 10.5 milliliters.|Siete grupos de 1.5 mililitros dan 10.5 mililitros.']
    ],
    model:'Set six rice counters beside nine broth counters. Separate them into three matching groups and ask how a two-to-three ratio becomes a rate per cup.|Coloca seis fichas de arroz junto a nueve de caldo. Sepáralas en tres grupos iguales y pregunta cómo pasar de la razón dos a tres a una tasa por taza.',
    task:'A machine uses 14 meters of ribbon for 8 identical bows. Ribbon length varies directly with the number of bows. Write the rule, find the length for 12 bows and the number of bows from 35 meters. Show the reverse calculation.|Una máquina usa 14 metros de cinta para 8 lazos iguales. La longitud de cinta varía directamente con la cantidad de lazos. Escribe la regla, calcula la longitud para 12 lazos y cuántos lazos salen de 35 metros. Muestra el cálculo inverso.',
    fields:[['Meters per bow|Metros por lazo',1.75],['Meters for 12|Metros para 12',21],['Bows from 35 meters|Lazos de 35 metros de cinta',20]],
    why:'The rule is y = 1.75x since 14/8 = 1.75. Twelve bows need 12 × 1.75 = 21 meters. Divide 35 by 1.75 to get 20 bows.|La regla es y = 1.75x porque 14/8 = 1.75. Doce lazos requieren 12 × 1.75 = 21 metros. Divide 35 entre 1.75 para obtener 20 lazos.',
    rubric:'Ask the learner to attach units to each quotient. If both steps multiply, ask which question gives the output and seeks the input.|Pide que asigne unidades a cada cociente. Si multiplica en ambos pasos, pregunta en cuál se conoce la salida y se busca la entrada.'
  },
  '8.4C': {
    short:'Find the hidden start|Halla el valor inicial',
    terms:[
      ['Slope|Pendiente','The rate of vertical change per unit of horizontal change.|Tasa de cambio vertical por unidad de cambio horizontal.'],
      ['Vertical intercept|Intersección con el eje vertical','The point where the line crosses the vertical axis, with x equal to zero.|Punto en el que la recta corta el eje vertical, donde x vale cero.']
    ],
    cues:[
      'A snow sculpture melts at a constant rate. After two hours it is twenty-eight inches high. After five hours it is twenty-two inches high.|Una escultura de nieve se derrite a ritmo constante. A las dos horas mide veintiocho pulgadas de alto y a las cinco horas mide veintidós.',
      'Divide the change in height by the elapsed hours. The sign tells you whether the height increases or decreases.|Divide el cambio de altura entre las horas transcurridas. El signo indica si la altura aumenta o disminuye.',
      'Work backward to find the starting height, then forward to hour eight. Where will the graph cross the vertical axis?|Retrocede para hallar la altura inicial y avanza hasta la hora ocho. ¿Dónde cortará la gráfica el eje vertical?'
    ],
    board:[['Hours|Horas','Height (in)|Altura (pulg.)'],['0','?'],['2','28'],['5','22'],['8','?']],
    build:[['Starting height|Altura inicial',32],['Height at hour 8|Altura a las 8 horas',16]],
    reason:['Which slope and intercept describe the graph?|¿Qué pendiente e intersección describen la gráfica?','m = −2, (0, 32)','m = 2, (0, 24)','m = −6, (0, 28)','Use the change over three hours, then reverse two hourly changes.|Usa el cambio en tres horas y después deshaz dos cambios de una hora.','The sculpture loses 6 inches over 3 hours. The slope is −2. Two hours before height 28 it was 4 inches taller.|La escultura pierde 6 pulgadas en 3 horas. La pendiente es −2. Dos horas antes de medir 28 pulgadas medía 4 más.'],
    warmups:[
      ['The line passes through (2, 6) and (6, 8). What is the slope?|La recta pasa por (2, 6) y (6, 8). ¿Cuál es su pendiente?','0.5','2','3','Find both coordinate differences in the same order.|Calcula ambas diferencias de coordenadas en el mismo orden.','The ratio (8 − 6)/(6 − 2) equals 2/4 = 0.5.|La razón (8 − 6)/(6 − 2) equivale a 2/4 = 0.5.'],
      ['A line has slope three and contains (1, 8). What is its y-intercept?|Una recta tiene pendiente tres y contiene (1, 8). ¿Dónde corta el eje vertical?','(0, 5)','(0, 8)','(0, 11)','Move one step left and undo the rise.|Avanza un paso a la izquierda y deshaz el ascenso.','At zero the output is 8 − 3 = 5.|En cero la salida es 8 − 3 = 5.']
    ],
    checks:[
      ['Which calculation gives the slope using the first two rows?|¿Qué cálculo da la pendiente con las primeras dos filas?','(5 − 11)/(1 − (−2)) = −2','(11 − 5)/(1 − (−2)) = 2','(5 − 11)/(1 − 2) = 6','Subtract the first point from the second in both coordinates.|Resta las coordenadas del primer punto de las del segundo.','The output falls by 6 as x rises by 3. The slope is −6/3 = −2.|La salida baja 6 mientras x aumenta 3. La pendiente es −6/3 = −2.'],
      ['How can you recover the missing intercept?|¿Cómo recuperas la intersección que falta?','5 = −2 × 1 + b → (0, 7)','5 = 2 × 1 + b → (0, 3)','Use the first output → (0, 11)|Usar la primera salida → (0, 11)','Use the known row with x equal to 1.|Usa la fila conocida donde x vale 1.','Add 2 to both sides of 5 = −2 + b to get b = 7. Check that −2 × 4 + 7 = −1.|Suma 2 a ambos lados de 5 = −2 + b para obtener b = 7. Comprueba que −2 × 4 + 7 = −1.']
    ],
    model:'Cover the first row and plot only the two measured heights. Count horizontal grid intervals between them and ask what happens to height when time moves back one hour.|Tapa la primera fila y grafica solo las dos alturas medidas. Cuenta los intervalos horizontales entre ellas y pregunta qué pasa con la altura al retroceder una hora.',
    task:'A straight line passes through (−3, −8) and (1, 2). Find its slope, the vertical intercept value and the output when x is 5. Show how to get the intercept without reading a graph.|Una recta pasa por (−3, −8) y (1, 2). Halla la pendiente, el valor de la intersección vertical y la salida cuando x vale 5. Muestra cómo hallar la intersección sin leer una gráfica.',
    fields:[['Slope|Pendiente',2.5],['Value at x = 0|Valor en x = 0',-0.5],['Value at x = 5|Valor en x = 5',12]],
    why:'The slope is (2 + 8)/(1 + 3) = 2.5. Substituting (1, 2) gives b = 2 − 2.5 = −0.5. Then y = 2.5 × 5 − 0.5 = 12.|La pendiente es (2 + 8)/(1 + 3) = 2.5. Al sustituir (1, 2) se obtiene b = 2 − 2.5 = −0.5. Luego y = 2.5 × 5 − 0.5 = 12.',
    rubric:'If the intercept is positive, ask for a substitution check at x = 1. Look for consistent subtraction of negative coordinates.|Si la intersección es positiva, pide comprobar por sustitución en x = 1. Revisa que reste correctamente las coordenadas negativas.'
  },
  '8.5B': {
    short:'Separate the fixed fee|Separa la cuota fija',
    terms:[
      ['Fixed fee|Cuota fija','A charge that stays the same as usage changes.|Cobro que permanece igual aunque cambie el uso.'],
      ['Nonproportional line|Recta no proporcional','A line representing a linear rule with a nonzero vertical intercept value.|Recta que representa una regla lineal con valor inicial distinto de cero.']
    ],
    cues:[
      'A canoe rental starts with a six-dollar launch fee. Each hour adds four dollars, with partial hours billed proportionally.|Al alquilar una canoa se pagan seis dólares por la salida. Cada hora cuesta cuatro dólares y las fracciones de hora se cobran proporcionalmente.',
      'Begin with the fee even at zero hours. Add four times the hours used.|Empieza con la cuota incluso a las cero horas. Suma cuatro veces las horas de uso.',
      'Plot the costs. Why does a straight graph here miss the origin?|Grafica los costos. ¿Por qué esta recta no pasa por el origen?'
    ],
    board:[['Hours x|Horas x','Cost y ($)|Costo y ($)'],['0','?'],['1','10'],['2.5','?'],['4','?']],
    build:[['Starting cost ($)|Costo inicial ($)',6],['Cost at 2.5 hours ($)|Costo a las 2.5 horas ($)',16],['Cost at 4 hours ($)|Costo a las 4 horas ($)',22]],
    reason:['Which rule accounts for both the starting charge and the hourly price?|¿Qué regla representa tanto el cobro inicial como el precio por hora?','y = 4x + 6','y = 6x + 4','y = 10x','Compare the value at zero with the increase per hour.|Compara el valor en cero con el aumento por hora.','The slope is 4 and the intercept is 6. At zero hours, the cost still includes the launch fee.|La pendiente es 4 y el valor inicial es 6. A las cero horas el costo aún incluye la cuota de salida.'],
    warmups:[
      ['A line has equation y equals three x plus five. Which point is its vertical intercept?|Una recta tiene ecuación y igual a tres por x más cinco. ¿Cuál es su intersección vertical?','(0, 5)','(5, 0)','(0, 3)','Set x equal to zero.|Haz que x valga cero.','At zero, the term 3x vanishes and 5 remains.|En cero el término 3x desaparece y queda 5.'],
      ['A taxi charges two dollars to start and three dollars per mile. How much for four miles?|Un taxi cobra dos dólares al inicio y tres dólares por milla. ¿Cuánto cuesta recorrer cuatro millas?','$14','$20','$12','Charge the starting fee once.|Cuenta el cobro inicial una sola vez.','The four miles cost $12, plus $2 to start, totaling $14.|Las cuatro millas cuestan $12, más $2 al inicio, para un total de $14.']
    ],
    checks:[
      ['Which equation and table match the bicycle rental prices?|¿Qué ecuación y tabla corresponden a los precios del alquiler de bicicleta?','y = 2.50x + 4 → (0, 4), (2, 9), (4, 14)','y = 4x + 2.50 → (0, 2.50), (2, 10.50), (4, 18.50)','y = 2.50x → (0, 0), (2, 5), (4, 10)','Treat unlocking and riding as separate charges.|Separa el cargo por desbloquear de los cargos por uso.','Unlocking costs $4. Two hours add $5 and four hours add $10, giving totals of $9 and $14.|Desbloquear cuesta $4. Dos horas añaden $5 y cuatro horas añaden $10, para totales de $9 y $14.'],
      ['Why is the bicycle rule nonproportional?|¿Por qué no es proporcional la regla de la bicicleta?','Its line crosses the vertical axis at 4.|La recta corta el eje vertical en 4.','Each hour adds a constant amount.|Cada hora suma una cantidad constante.','The price per hour includes a decimal.|El precio por hora tiene decimales.','Where must every proportional line pass?|¿Por dónde debe pasar toda recta proporcional?','The point (0, 4) puts the line above the origin when x is zero. The total cost divided by hours varies.|El punto (0, 4) deja la recta por encima del origen cuando x vale cero. El costo total dividido entre las horas varía.']
    ],
    model:'Plot the hourly charge alone, then shift every point up 6. Ask what changed about the intercept and what stayed the same about the slope.|Grafica solo el cobro por hora y sube cada punto 6 unidades. Pregunta qué cambió en la intersección y qué se conservó en la pendiente.',
    task:'A print order has a 7-dollar setup charge and costs 1.25 dollars per poster. Give total costs for zero, four and twelve posters after setup. Write a linear rule and plot the allowed whole-number points. Explain why doubling the posters does not double the total.|Un pedido tiene un cargo de preparación de 7 dólares y cuesta 1.25 dólares por cartel. Da los costos para cero, cuatro y doce carteles después de preparar el pedido. Escribe una regla lineal y grafica los puntos permitidos para cantidades enteras. Explica por qué duplicar los carteles no duplica el total.',
    fields:[['Zero posters ($)|Cero carteles ($)',7],['Four posters ($)|Cuatro carteles ($)',12],['Twelve posters ($)|Doce carteles ($)',22]],
    why:'The rule y = 1.25x + 7 gives $7, $12 and $22. Only the printing part doubles with the poster count. Setup remains $7.|La regla y = 1.25x + 7 da $7, $12 y $22. Solo se duplica la parte de impresión al duplicar los carteles. La preparación sigue costando $7.',
    rubric:'Look for points at whole-number inputs. If the graph starts at the origin, ask which charge was paid before the first poster.|Busca puntos en entradas enteras. Si la gráfica empieza en el origen, pregunta qué cargo se pagó antes del primer cartel.'
  },
  '8.5F': {
    short:'Same slope, different start|Misma pendiente, distinto inicio',
    terms:[
      ['Constant ratio|Razón constante','The same output divided by input ratio at every nonzero input.|El mismo cociente de salida entre entrada para toda entrada distinta de cero.'],
      ['Parallel lines|Rectas paralelas','Distinct lines in one plane that never meet.|Rectas distintas de un plano que nunca se cortan.']
    ],
    cues:[
      'Two tanks fill at two liters per minute. One starts empty and the other already has five liters.|Dos tanques reciben dos litros por minuto. Uno empieza vacío y el otro ya tiene cinco litros.',
      'Mark both starting points. For each minute, increase the amount in both tanks by two liters.|Marca ambos puntos iniciales. Por cada minuto aumenta dos litros la cantidad en ambos tanques.',
      'Plot the two lines. Compare the amount per elapsed minute at one and three minutes. Which ratio stays fixed?|Grafica ambas rectas. Compara la cantidad por minuto transcurrido al minuto uno y al minuto tres. ¿Qué razón se mantiene fija?'
    ],
    board:[['Minutes|Minutos','Tank A (L)|Tanque A (L)','Tank B (L)|Tanque B (L)'],['0','0','5'],['1','?','?'],['3','?','?'],['5','?','?']],
    build:[['A at 1|A al minuto 1',2],['B at 1|B al minuto 1',7],['A at 3|A al minuto 3',6],['B at 3|B al minuto 3',11],['A at 5|A al minuto 5',10],['B at 5|B al minuto 5',15]],
    reason:['Why is only tank A proportional to time?|¿Por qué solo el volumen del tanque A es proporcional al tiempo?','Only A starts at zero and keeps volume divided by time constant for positive times.|Solo A empieza en cero y conserva la razón de volumen a tiempo para tiempos positivos.','Only A gains 2 liters per minute.|Solo A recibe 2 litros por minuto.','Only A graphs as a straight line.|Solo A se grafica como recta.','Compare the starting points and the ratios at positive times.|Compara los puntos iniciales y las razones para tiempos positivos.','A follows y = 2x. B follows y = 2x + 5. The lines are parallel but only A passes through the origin.|A sigue y = 2x. B sigue y = 2x + 5. Las rectas son paralelas pero solo A pasa por el origen.'],
    warmups:[
      ['Which is a proportional rule?|¿Cuál es una regla proporcional?','y = 0.4x','y = x + 0.4','y = 4x − 1','Check each output at zero.|Revisa cada salida en cero.','Only y = 0.4x has no fixed term and keeps y/x constant when x is nonzero.|Solo y = 0.4x carece de término fijo y mantiene constante y/x para x distinta de cero.'],
      ['A line passes through (0, 3) and (1, 7). Which statement holds?|Una recta pasa por (0, 3) y (1, 7). ¿Qué afirmación se cumple?','Its slope is 4 and it misses the origin.|Su pendiente es 4 y no pasa por el origen.','Its slope is 3 and it passes through zero.|Su pendiente es 3 y pasa por el origen.','Its slope is 7 and its intercept is zero.|Su pendiente es 7 y su valor inicial es cero.','Compare the change in y with the value at zero.|Compara el cambio de y con el valor en cero.','The rise is 7 − 3 = 4 for a run of 1. The intercept value is 3.|El ascenso es 7 − 3 = 4 para un avance de 1. El valor inicial es 3.']
    ],
    checks:[
      ['Which rules produce the two given sets of outputs?|¿Qué reglas producen los dos grupos de salidas dados?','A = 3x, B = 3x + 2','A = 3x, B = 5x','A = x + 2, B = x + 4','Test both x equal to 1 and x equal to 2.|Prueba tanto x igual a 1 como x igual a 2.','Each output rises by 3 per unit. Working back from x = 1 gives starts of 0 and 2.|Cada salida sube 3 por unidad. Al retroceder desde x = 1 se obtienen valores iniciales de 0 y 2.'],
      ['Which ratio and graph evidence confirms proportionality?|¿Qué evidencia de razones y gráficas confirma la proporcionalidad?','Only A has ratio 3 throughout and passes through (0, 0).|Solo A tiene razón 3 en toda la tabla y pasa por (0, 0).','Both qualify because the lines are parallel.|Ambas cumplen porque las rectas son paralelas.','Only B qualifies because it starts higher.|Solo B cumple porque empieza más arriba.','Compare B at the first, second and third inputs after dividing by x.|Compara B en las tres entradas después de dividir entre x.','A has ratio 3. The ratios for B are 5, 4 and 11/3. Its graph crosses at (0, 2).|A tiene razón 3. Las razones de B son 5, 4 y 11/3. Su gráfica corta el eje vertical en (0, 2).']
    ],
    model:'Cover the starting row. Ask whether equal increases alone prove proportionality. Uncover the row and test both ratios at nonzero times.|Tapa la fila inicial. Pregunta si los aumentos iguales bastan para probar proporcionalidad. Destapa la fila y comprueba ambas razones en tiempos distintos de cero.',
    task:'For inputs 2 and 4, linear model P gives 8 and 16. Linear model Q gives 11 and 19. Find both slopes and vertical intercept values. Sketch the lines, compare output-to-input ratios and identify the proportional model.|Para las entradas 2 y 4, el modelo lineal P da 8 y 16. El modelo lineal Q da 11 y 19. Halla ambas pendientes y los valores iniciales. Dibuja las rectas, compara las razones de salida a entrada e identifica el modelo proporcional.',
    fields:[['Slope P|Pendiente P',4],['Intercept value P|Valor inicial P',0],['Slope Q|Pendiente Q',4],['Intercept value Q|Valor inicial Q',3]],
    why:'For P, the slope is (16 − 8)/(4 − 2) = 4. For Q, it is (19 − 11)/(4 − 2) = 4. P follows y = 4x, so y/x stays at 4. Q follows y = 4x + 3, so y/x changes from 11/2 to 19/4. Only P is proportional.|En P, la pendiente es (16 − 8)/(4 − 2) = 4. En Q, es (19 − 11)/(4 − 2) = 4. En P, y = 4x y la razón y/x se mantiene en 4. En Q, y = 4x + 3 y la razón y/x cambia de 11/2 a 19/4. Solo P es proporcional.',
    rubric:'If both are called proportional, ask the learner to compare the ratios for Q and locate its intercept on the graph.|Si clasifica ambos como proporcionales, pide comparar las razones de Q y localizar su intersección vertical en la gráfica.'
  }
};


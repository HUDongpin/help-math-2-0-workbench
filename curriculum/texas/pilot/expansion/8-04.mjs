export default {
  '8.5G': {
    short:'Trace each input|Sigue cada entrada',
    terms:[
      ['Function|Función','A rule that assigns exactly one output to each input in its domain.|Regla que asigna exactamente una salida a cada entrada de su dominio.'],
      ['Vertical line test|Prueba de la recta vertical','A graph shows a function of x if every vertical line meets it at most once.|Una gráfica representa una función de x si cada recta vertical la corta a lo sumo una vez.']
    ],
    cues:[
      'Plot the four pairs in the table. Leave the points unconnected.|Grafica los cuatro pares de la tabla. Deja los puntos sin unir.',
      'Slide a vertical edge across the plot. Count how many different outputs match each input.|Desliza un borde vertical por la gráfica. Cuenta cuántas salidas distintas hay para cada entrada.',
      'Draw a mapping diagram from the table. Which input has two arrows leaving it? What must change to make a function?|Dibuja un diagrama de correspondencia a partir de la tabla. ¿De qué entrada salen dos flechas? ¿Qué debe cambiar para obtener una función?'
    ],
    board:[['x','y','Distinct outputs for this x|Salidas distintas para esta x'],['1','3','?'],['2','3','?'],['2','5','?'],['4','5','?']],
    build:[['Outputs at 1|Salidas en 1',1],['Outputs at 2 in row 2|Salidas para 2 en la fila 2',2],['Outputs at 2 in row 3|Salidas para 2 en la fila 3',2],['Outputs at 4|Salidas en 4',1]],
    reason:['Which change alone makes this set a function of x?|¿Qué cambio por sí solo convierte el conjunto en una función de x?','Remove (2, 5).|Quitar (2, 5).','Remove (1, 3).|Quitar (1, 3).','Remove (4, 5).|Quitar (4, 5).','Locate the vertical line that meets the graph twice.|Ubica la vertical que corta la gráfica dos veces.','At x = 2 the outputs are 3 and 5. Removing (2, 5) leaves one output for each input. Two inputs may share 3.|En x = 2 las salidas son 3 y 5. Al quitar (2, 5) queda una salida por entrada. Dos entradas pueden compartir el 3.'],
    warmups:[
      ['Which mapping is a function of the left-hand numbers?|¿Qué correspondencia es función de los números de la izquierda?','1 → 6, 2 → 6, 3 → 6','1 → 6, 1 → 7, 2 → 8','1 → 4, 2 → 5, 2 → 6','Count arrows starting at each input.|Cuenta las flechas que salen de cada entrada.','Sending three inputs to the same output is allowed. Each input has only one arrow leaving it.|Tres entradas pueden ir a la misma salida. De cada entrada sale una sola flecha.'],
      ['A vertical line meets a graph at (−3, 1) and (−3, 8). What does that show?|Una vertical corta una gráfica en (−3, 1) y (−3, 8). ¿Qué muestra eso?','One input has two different outputs.|Una entrada tiene dos salidas distintas.','Two inputs share one output.|Dos entradas comparten una salida.','The graph passes the vertical line test.|La gráfica pasa la prueba de la recta vertical.','Read the first coordinate of each point.|Lee la primera coordenada de cada punto.','Both points have x = −3 and different y values, so the graph fails the test.|Ambos puntos tienen x = −3 y valores de y distintos. La gráfica no pasa la prueba.']
    ],
    checks:[
      ['Which relation assigns one output to every listed input?|¿Qué relación asigna una salida a cada entrada dada?','A only|Solo A','B only|Solo B','Both|Ambas','An output may repeat for different inputs.|Una salida puede repetirse para entradas distintas.','A sends both 1 and 2 to 4, which is allowed. In B, input 1 leads to both 4 and 5.|A lleva 1 y 2 a 4, lo cual se permite. En B, la entrada 1 lleva tanto a 4 como a 5.'],
      ['Which vertical line demonstrates the problem in B?|¿Qué recta vertical muestra el problema en B?','x = 1','x = 2','y = 4','Identify the repeated first coordinate.|Identifica la primera coordenada repetida.','The line x = 1 meets B at (1, 4) and (1, 5). No vertical line meets A twice.|La recta x = 1 corta B en (1, 4) y (1, 5). Ninguna vertical corta A dos veces.']
    ],
    model:'Make a two-column mapping diagram beside the plot. Trace from x = 2 to each of its outputs, then contrast with two arrows ending at the same output.|Haz un diagrama de correspondencia de dos columnas junto a la gráfica. Traza desde x = 2 hacia cada salida y compara con dos flechas que terminan en una misma salida.',
    task:'Graph the pairs (−2, 4), (0, 1), (3, 4) and (3, 7). Draw arrows from inputs to outputs. Identify the input with two outputs and give those outputs in increasing order. Cross out one pair to make a function and explain.|Grafica los pares (−2, 4), (0, 1), (3, 4) y (3, 7). Traza flechas de entradas a salidas. Identifica la entrada con dos salidas y anótalas en orden creciente. Tacha un par para obtener una función y explica.',
    fields:[['Repeated input|Entrada repetida',3],['Smaller output there|Salida menor allí',4],['Larger output there|Salida mayor allí',7]],
    why:'The vertical line x = 3 meets two points, at heights 4 and 7. Removing either (3, 4) or (3, 7) leaves one output for each input.|La vertical x = 3 corta dos puntos, a alturas 4 y 7. Quitar (3, 4) o (3, 7) deja una salida por entrada.',
    rubric:'Accept either valid deletion. If the learner removes (−2, 4), ask whether the vertical line at 3 still meets two points.|Acepta cualquiera de las dos eliminaciones válidas. Si quita (−2, 4), pregunta si la vertical en 3 todavía corta dos puntos.'
  },
  '8.5H': {
    short:'Compare two functions|Compara dos funciones',
    terms:[
      ['Input|Entrada','A value supplied to a rule, such as the number of items.|Valor que se usa en una regla, como el número de artículos.'],
      ['Output|Salida','The value assigned by the rule, such as the total cost.|Valor asignado por la regla, como el costo total.']
    ],
    cues:[
      'One photo booth charges three dollars per strip. A second charges four dollars to start and one dollar per strip.|Una cabina cobra tres dólares por tira de fotos. Otra cobra cuatro dólares al inicio y un dólar por tira.',
      'Compare the two bills at one, two and four strips. Each booth gives a single total for each count.|Compara las dos cuentas para una, dos y cuatro tiras. Cada cabina da un solo total para cada cantidad.',
      'Divide each bill by the number of strips. Which booth has a constant average cost per strip?|Divide cada cuenta entre el número de tiras. ¿Qué cabina tiene un costo promedio constante por tira?'
    ],
    board:[['Strips|Tiras','Booth A ($)|Cabina A ($)','Booth B ($)|Cabina B ($)'],['1','?','?'],['2','?','?'],['4','?','?']],
    build:[['A for 1|A para 1',3],['B for 1|B para 1',5],['A for 2|A para 2',6],['B for 2|B para 2',6],['A for 4|A para 4',12],['B for 4|B para 4',8]],
    reason:['What is true even though both booths charge the same for two strips?|¿Qué es cierto aunque ambas cabinas cobren lo mismo por dos tiras?','Both rules are functions. Only A is proportional.|Ambas reglas son funciones. Solo A es proporcional.','Only A is a function.|Solo A es función.','Both rules are proportional.|Ambas reglas son proporcionales.','Compare the average price at one and four strips for each booth.|Compara el precio promedio de una y cuatro tiras en cada cabina.','A always costs $3 per strip. At B the average drops from $5 to $2. Both booths still assign one total to each input.|A siempre cuesta $3 por tira. En B el promedio baja de $5 a $2. Cada cabina sigue asignando un total por entrada.'],
    warmups:[
      ['Which statement is enough to make cost a function of weight?|¿Qué afirmación basta para que el costo sea función del peso?','Every allowed weight has one cost.|Cada peso permitido tiene un costo.','One weight can have two costs.|Un peso puede tener dos costos.','Only two weights are allowed.|Solo se permiten dos pesos.','Consider how many outputs an input can have.|Piensa cuántas salidas puede tener una entrada.','The requirement is one output per input. Different weights can have the same cost.|Se requiere una salida por entrada. Pesos distintos pueden tener el mismo costo.'],
      ['Which cost is proportional to the number of tickets?|¿Qué costo es proporcional al número de boletos?','$5 per ticket only|Solo $5 por boleto','$5 per ticket plus $2 per order|$5 por boleto más $2 por pedido','$5 for the whole order of any size|$5 por todo el pedido de cualquier tamaño','Compare one ticket with two.|Compara un boleto con dos.','Multiplying the ticket count by $5 keeps the average cost at $5 for any positive count.|Multiplicar la cantidad por $5 mantiene el promedio en $5 para cualquier cantidad positiva.']
    ],
    checks:[
      ['Is the cost at each print shop a function of the page count?|¿Es el costo de cada imprenta una función del número de páginas?','Yes, both give one cost for each count.|Sí, ambas dan un costo por cantidad.','Only the shop with no fixed fee does.|Solo la imprenta sin cuota fija.','No, the shops charge different amounts.|No, las imprentas cobran cantidades distintas.','Consider each shop as its own rule.|Considera cada imprenta como una regla distinta.','Each formula assigns exactly one cost to any given page count, even when the two shops disagree.|Cada fórmula asigna un solo costo a cada cantidad de páginas, aunque difieran las dos imprentas.'],
      ['Which shop has a proportional cost and what explains it?|¿Qué imprenta tiene costo proporcional y por qué?','The first, because total divided by positive page count stays $0.10.|La primera, porque el total entre la cantidad positiva de páginas sigue en $0.10.','The second, because it has a lower rate per added page.|La segunda, porque cobra menos por página adicional.','Both, because the costs rise steadily.|Ambas, porque los costos suben a ritmo constante.','Spread the fixed fee over 10 pages and then over 100.|Reparte la cuota fija entre 10 páginas y luego entre 100.','The second average is $0.08 plus $2 divided by the page count. That average changes as the count changes.|El segundo promedio es $0.08 más $2 divididos entre la cantidad de páginas. Ese promedio cambia al variar la cantidad.']
    ],
    model:'Make a receipt for each booth. Cover the fixed fee and ask what changes when it is uncovered. Distinguish one price per input from one constant price per unit.|Haz un recibo por cabina. Tapa la cuota fija y pregunta qué cambia al destaparla. Distingue un precio por entrada de un precio constante por unidad.',
    task:'Plan A charges 4 dollars per visit. Plan B charges 9 dollars once plus 1 dollar per visit. Compute both totals at 2 and 5 visits. Explain whether both are functions and compare average costs to identify the proportional one.|El plan A cobra 4 dólares por visita. El B cobra 9 dólares una sola vez y 1 dólar por visita. Calcula ambos totales para 2 y 5 visitas. Explica si ambos son funciones y compara costos promedio para hallar el proporcional.',
    fields:[['A for 2 ($)|A para 2 ($)',8],['B for 2 ($)|B para 2 ($)',11],['A for 5 ($)|A para 5 ($)',20],['B for 5 ($)|B para 5 ($)',14]],
    why:'A costs $8 and $20 at a constant $4 per visit. B costs $11 and $14, averaging $5.50 and $2.80 per visit. Both are functions and only A is proportional.|A cuesta $8 y $20 a $4 por visita. B cuesta $11 y $14, con promedios de $5.50 y $2.80 por visita. Ambos son funciones y solo A es proporcional.',
    rubric:'If plan B is rejected as a function, ask whether two different bills are possible for exactly five visits under that one rule.|Si descarta B como función, pregunta si con esa misma regla se pueden obtener dos cuentas distintas para exactamente cinco visitas.'
  },
  '8.5I': {
    short:'Build the equation|Construye la ecuación',
    terms:[
      ['Linear model|Modelo lineal','A rule of the form y = mx + b that uses a constant rate of change.|Regla de la forma y = mx + b con una tasa de cambio constante.'],
      ['Intercept value|Valor inicial','The value of y at x = 0, represented by b.|Valor de y cuando x = 0, representado por b.']
    ],
    cues:[
      'A candle maker records height after lighting a sample. At two hours it measures fourteen centimeters. At six hours it measures eight.|Una fabricante de velas registra la altura de una muestra encendida. A las dos horas mide catorce centímetros y a las seis mide ocho.',
      'Assume a constant burn rate. Divide the height change by the time change and work back to the start.|Supón un ritmo constante de consumo. Divide el cambio de altura entre el cambio de tiempo y retrocede al inicio.',
      'Complete the table, plot the line and write its rule. Which part of the rule shows the loss per hour?|Completa la tabla, grafica la recta y escribe su regla. ¿Qué parte de la regla muestra la pérdida por hora?'
    ],
    board:[['Hours x|Horas x','Height y (cm)|Altura y (cm)'],['0','?'],['2','14'],['4','?'],['6','8'],['8','?']],
    build:[['Initial height (cm)|Altura inicial (cm)',17],['At 4 hours (cm)|A las 4 horas (cm)',11],['At 8 hours (cm)|A las 8 horas (cm)',5]],
    reason:['Which equation matches the table and the descending graph?|¿Qué ecuación concuerda con la tabla y la gráfica descendente?','y = −1.5x + 17','y = 1.5x + 11','y = −3x + 20','Compare the change per hour with the change over two hours.|Compara el cambio por hora con el cambio en dos horas.','The slope is (8 − 14)/(6 − 2) = −1.5. At x = 2, the value 14 gives b = 14 + 3 = 17.|La pendiente es (8 − 14)/(6 − 2) = −1.5. En x = 2, el valor 14 da b = 14 + 3 = 17.'],
    warmups:[
      ['A line starts at negative two on the vertical axis and rises five per step right. What is its equation?|Una recta empieza en menos dos sobre el eje vertical y sube cinco por paso a la derecha. ¿Cuál es su ecuación?','y = 5x − 2','y = −2x + 5','y = 5x + 2','Separate the starting value from the change.|Separa el valor inicial del cambio.','The starting value is −2 and the slope is 5, so y = 5x − 2.|El valor inicial es −2 y la pendiente es 5, así que y = 5x − 2.'],
      ['A line goes through (0, 6) and (4, 6). Which rule fits?|Una recta pasa por (0, 6) y (4, 6). ¿Qué regla concuerda?','y = 6','y = 6x','y = x + 6','Compare the two heights.|Compara ambas alturas.','The line stays at height 6. Its slope is zero.|La recta permanece a la altura 6. Su pendiente es cero.']
    ],
    checks:[
      ['What hourly rate follows from the two charges?|¿Qué tarifa por hora se obtiene de los dos cobros?','$4','$6','$8.50','Compare the extra cost with the additional hours.|Compara el costo adicional con las horas adicionales.','The extra $12 covers 3 more hours. That is $4 per hour.|Los $12 adicionales cubren 3 horas más. Son $4 por hora.'],
      ['Which equation correctly separates time from the fixed cost?|¿Qué ecuación separa correctamente el tiempo del costo fijo?','y = 4x + 9','y = 9x + 4','y = 4x + 17','Remove two hours of work from the two-hour bill.|Quita dos horas de trabajo de la cuenta de dos horas.','The fixed charge is 17 − 2 × 4 = 9 dollars. At 5 hours, 4 × 5 + 9 = 29 dollars.|El cargo fijo es 17 − 2 × 4 = 9 dólares. A las 5 horas, 4 × 5 + 9 = 29 dólares.']
    ],
    model:'Mark the two measured points and draw the segment backward to the vertical axis. Ask the student to connect the intercept and slope to separate phrases in the story.|Marca ambos puntos medidos y prolonga el segmento hasta el eje vertical. Pide relacionar el valor inicial y la pendiente con frases distintas de la historia.',
    task:'A service charges 18 dollars for 3 hours and 33 dollars for 7 hours. Assume a linear cost. Write the equation, plot both charges and show the vertical intercept. Give the hourly rate, fixed fee and cost for 9 hours.|Un servicio cobra 18 dólares por 3 horas y 33 dólares por 7 horas. Supón un costo lineal. Escribe la ecuación, grafica ambos cobros y marca la intersección vertical. Da la tarifa por hora, el cargo fijo y el costo para 9 horas.',
    fields:[['Dollars per hour|Dólares por hora',3.75],['Fixed fee ($)|Cuota fija ($)',6.75],['Nine-hour total ($)|Total de nueve horas ($)',40.5]],
    why:'The rate is (33 − 18)/(7 − 3) = 3.75. The fixed fee is 18 − 3 × 3.75 = 6.75. The model y = 3.75x + 6.75 gives $40.50 at 9 hours.|La tarifa es (33 − 18)/(7 − 3) = 3.75. La cuota es 18 − 3 × 3.75 = 6.75. El modelo y = 3.75x + 6.75 da $40.50 por 9 horas.',
    rubric:'If the hourly rate is 6, ask whether multiplying that by 7 gives the other charge. Check that both original points satisfy the proposed rule.|Si la tarifa es 6, pregunta si multiplicarla por 7 da el otro cobro. Verifica que ambos puntos originales cumplan la regla propuesta.'
  }
};


export default {
  '8.8A': {
    short:'Compare two rules|Compara dos reglas',
    terms:[
      ['Coefficient|Coeficiente','The number multiplying a variable in a term.|Número que multiplica una variable en un término.'],
      ['No more than|No más que','A comparison that allows the first quantity to be less than or equal to the second.|Comparación que permite que la primera cantidad sea menor o igual que la segunda.']
    ],
    cues:[
      'Studio A charges three dollars to enter and two and a half dollars per hour. Studio B charges nine dollars to enter and one dollar per hour.|El estudio A cobra tres dólares de entrada y dos dólares y medio por hora. El estudio B cobra nueve dólares de entrada y un dólar por hora.',
      'Use the same number of hours in both rules. Keep each entry fee separate from its hourly charge.|Usa la misma cantidad de horas en ambas reglas. Mantén cada entrada separada de su cobro por hora.',
      'Compare totals before and after the prices match. Write the condition for A to cost at most as much as B.|Compara los totales antes y después de que se igualen los precios. Escribe la condición para que A no cueste más que B.'
    ],
    board:[['Hours|Horas','A ($)','B ($)'],['0','3','9'],['2','?','?'],['4','?','?'],['6','?','?']],
    build:[['A at 2|A a las 2',8],['B at 2|B a las 2',11],['A at 4|A a las 4',13],['B at 4|B a las 4',13],['A at 6|A a las 6',18],['B at 6|B a las 6',15]],
    reason:['Which comparison permits A to cost less or tie?|¿Qué comparación permite que A cueste menos o lo mismo?','3 + 2.5x ≤ 9 + x','3 + 2.5x < 9 + x','3x + 2.5 ≤ 9x + 1','Test the row where both costs match.|Prueba la fila donde coinciden los costos.','Each side uses its own fee and rate for the same x. The sign ≤ includes the tie at four hours.|Cada lado usa su cuota y tarifa para la misma x. El signo ≤ incluye el empate a las cuatro horas.'],
    warmups:[
      ['Which expression gives a two-dollar fee plus seventy-five cents per item, in dollars?|¿Qué expresión da en dólares una cuota de dos dólares más setenta y cinco centavos por artículo?','2 + 0.75x','2x + 0.75','2 + 75x','Convert cents before adding.|Convierte los centavos antes de sumar.','Each item costs $0.75. The $2 fee occurs once.|Cada artículo cuesta $0.75. La cuota de $2 se cobra una vez.'],
      ['A is strictly cheaper than B. Which comparison matches?|A cuesta estrictamente menos que B. ¿Qué comparación corresponde?','A < B','A ≤ B','A > B','Is a tie included?|¿Se admite un empate?','Strictly cheaper excludes equality, so use less than.|Estrictamente menor excluye la igualdad, por eso se usa menor que.']
    ],
    checks:[
      ['Which equation compares the visit plans at equal total cost?|¿Qué ecuación compara los planes de visitas a igual costo total?','4.50 + 2.25x = 10.50 + 1.50x','4.50x + 2.25 = 10.50x + 1.50','4.50 + 2.25x = 10.50 + 1.50','Use x for the visit count on both sides.|Usa x para la cantidad de visitas en ambos lados.','Multiply each per-visit price by x, then add the corresponding fixed fee.|Multiplica cada precio por visita por x y luego suma la cuota fija correspondiente.'],
      ['What condition allows plan A to cost no more than plan B?|¿Qué condición permite que el plan A no cueste más que el B?','4.50 + 2.25x ≤ 10.50 + 1.50x','4.50 + 2.25x < 10.50 + 1.50x','4.50 + 2.25x ≥ 10.50 + 1.50x','Check zero visits and a possible tie.|Verifica cero visitas y un posible empate.','The ≤ sign includes equality. For 8 visits both totals are $22.50. Counts from 0 through 8 are allowed.|El signo ≤ incluye la igualdad. Con 8 visitas ambos totales son $22.50. Se permiten cantidades enteras de 0 a 8.']
    ],
    model:'Draw two receipts with the same hours but different fixed and hourly amounts. Ask which sign includes both a lower price and an exact match.|Dibuja dos recibos con las mismas horas pero diferentes cuotas y tarifas. Pregunta qué signo incluye tanto un precio menor como un empate.',
    task:'Delivery A costs 5 dollars plus 1.75 dollars per box. B costs 11 dollars plus 1 dollar per box. Write an equation for equal costs and an inequality for A to cost no more. Give the number of boxes at the tie, the shared cost and the first whole count where A costs more.|El envío A cuesta 5 dólares más 1.75 dólares por caja. El B cuesta 11 dólares más 1 dólar por caja. Escribe una ecuación de costos iguales y una desigualdad para que A no cueste más. Da la cantidad de cajas del empate, el costo común y la primera cantidad entera con A más caro.',
    fields:[['Boxes at the tie|Cajas del empate',8],['Shared cost ($)|Costo común ($)',19],['First count with A higher|Primera cantidad con A más caro',9]],
    why:'5 + 1.75x = 11 + x gives 0.75x = 6, so x = 8 and both cost $19. The comparison 5 + 1.75x ≤ 11 + x fails first at 9 boxes, with $20.75 versus $20.|5 + 1.75x = 11 + x da 0.75x = 6. Así, x = 8 y ambos cuestan $19. La condición 5 + 1.75x ≤ 11 + x falla por primera vez con 9 cajas, con $20.75 frente a $20.',
    rubric:'Ask the learner to identify the amount multiplied by the box count in each rule. Check that the inequality includes the tie.|Pide que identifique el importe que se multiplica por la cantidad de cajas en cada regla. Revisa que la desigualdad incluya el empate.'
  },
  '8.8C': {
    short:'Close the gap|Cierra la diferencia',
    terms:[
      ['Equivalent equations|Ecuaciones equivalentes','Equations that have exactly the same solutions.|Ecuaciones que tienen exactamente las mismas soluciones.'],
      ['Balance|Equilibrio','Equality preserved when the same amount is added to or removed from both sides.|Igualdad que se conserva al sumar o quitar la misma cantidad en ambos lados.']
    ],
    cues:[
      'Two plants grow steadily. One starts at eighteen centimeters and gains half a centimeter a week. The other starts at nine and gains two centimeters a week.|Dos plantas crecen a ritmo constante. Una empieza en dieciocho centímetros y gana medio centímetro por semana. La otra empieza en nueve y gana dos centímetros por semana.',
      'Compare the starting gap and the extra growth each week. Subtract the slower growth from both sides.|Compara la diferencia inicial y el crecimiento adicional por semana. Resta el crecimiento más lento de ambos lados.',
      'Find when the plants reach equal heights. Check the height with both rules.|Calcula cuándo las plantas alcanzan la misma altura. Comprueba la altura con ambas reglas.'
    ],
    board:[['Quantity|Cantidad','Calculation|Cálculo','Result|Resultado'],['Gap (cm)|Diferencia (cm)','18 − 9','?'],['Gain per week (cm)|Ventaja semanal (cm)','2 − 0.5','?'],['Weeks t|Semanas t','Gap ÷ gain|Diferencia ÷ ventaja','?'],['Height (cm)|Altura (cm)','18 + 0.5t','?']],
    build:[['Starting gap|Diferencia inicial',9],['Weekly gain in the comparison|Ventaja por semana',1.5],['Weeks|Semanas',6],['Height at match|Altura al igualarse',21]],
    reason:['Which equation isolates the extra growth needed to close the gap?|¿Qué ecuación aísla el crecimiento adicional para cerrar la diferencia?','9 = 1.5t','9 = 2.5t','27 = 1.5t','Subtract 9 and half of t from both sides of the original equation.|Resta 9 y la mitad de t a ambos lados de la ecuación original.','18 + 0.5t = 9 + 2t becomes 9 = 1.5t. At 6 weeks both heights are 21 centimeters.|18 + 0.5t = 9 + 2t se convierte en 9 = 1.5t. A las 6 semanas ambas alturas son de 21 centímetros.'],
    warmups:[
      ['What remains after subtracting two x from both sides of five x plus one equals two x plus ten?|¿Qué queda al restar dos por x a ambos lados de cinco por x más uno igual a dos por x más diez?','3x + 1 = 10','7x + 1 = 10','3x + 1 = 8','Remove equal variable terms on both sides.|Quita términos variables iguales de ambos lados.','5x − 2x leaves 3x. The constant terms remain unchanged.|5x − 2x deja 3x. Los términos constantes quedan iguales.'],
      ['Solve one and a quarter times x equals five.|Resuelve uno y un cuarto por x igual a cinco.','x = 4','x = 6.25','x = 3.75','Divide by the coefficient.|Divide entre el coeficiente.','5 ÷ 1.25 = 4 and 1.25 × 4 = 5.|Se cumple 5 ÷ 1.25 = 4 y 1.25 × 4 = 5.']
    ],
    checks:[
      ['Which reduced equation and time follow from equal jar balances?|¿Qué ecuación simplificada y qué tiempo resultan de igualar los saldos?','7.50 = 1.25x, x = 6','7.50 = 5.25x, x = 6','17.50 = 1.25x, x = 14','Subtract both the smaller starting amount and the slower rate term.|Resta tanto el saldo inicial menor como el término de la tasa menor.','12.50 + 2x = 5 + 3.25x reduces to 7.50 = 1.25x. Dividing yields 6 weeks.|12.50 + 2x = 5 + 3.25x se reduce a 7.50 = 1.25x. Al dividir se obtienen 6 semanas.'],
      ['Which substitution checks both jars at that time?|¿Qué sustitución comprueba ambos frascos en ese momento?','12.50 + 2 × 6 = 5 + 3.25 × 6 = 24.50','12.50 + 6 = 5 + 6 = 18.50','2 × 6 = 3.25 × 6 = 12','Include the money already in both jars.|Incluye el dinero que ya había en ambos frascos.','The first jar gains $12 and the second gains $19.50. Both finish at $24.50.|El primer frasco gana $12 y el segundo $19.50. Ambos terminan con $24.50.']
    ],
    model:'Draw two growing bars. Remove the common starting 9 and the common half centimeter per week. Ask what each remaining length represents.|Dibuja dos barras que crecen. Quita los 9 iniciales comunes y el medio centímetro semanal común. Pregunta qué representa cada longitud restante.',
    task:'One tank begins with 42 liters and loses 2.5 liters per minute. Another starts with 10 liters and gains 1.5 liters per minute. Write and solve the equality. Give the time and both checked volumes. Explain why the rate gap uses addition here.|Un tanque empieza con 42 litros y pierde 2.5 litros por minuto. Otro empieza con 10 litros y gana 1.5 litros por minuto. Plantea y resuelve la igualdad. Da el tiempo y ambos volúmenes comprobados. Explica por qué aquí se suman las magnitudes de las tasas.',
    fields:[['Minutes|Minutos',8],['First tank (L)|Primer tanque (L)',22],['Second tank (L)|Segundo tanque (L)',22]],
    why:'42 − 2.5t = 10 + 1.5t gives 32 = 4t. The tanks approach each other by 4 liters per minute. At 8 minutes the volumes are 42 − 20 = 22 and 10 + 12 = 22 liters.|42 − 2.5t = 10 + 1.5t da 32 = 4t. La diferencia disminuye 4 litros por minuto. A los 8 minutos los volúmenes son 42 − 20 = 22 y 10 + 12 = 22 litros.',
    rubric:'Check the sign of the draining rate. Ask whether draining and filling both reduce the initial gap, and require both substitutions.|Revisa el signo de la tasa de vaciado. Pregunta si tanto el vaciado como el llenado reducen la diferencia inicial y pide ambas sustituciones.'
  },
  '8.8B': {
    short:'Write the question|Escribe la pregunta',
    terms:[
      ['Context|Contexto','The situation that gives the numbers, units and variable their meaning.|Situación que da sentido a los números, las unidades y la variable.'],
      ['Break-even point|Punto de igualdad','A point where two compared totals are equal.|Punto en que dos totales comparados son iguales.']
    ],
    cues:[
      'Invent a rental question for two prices. The first is two dollars per hour plus twelve dollars. The second is three and a half dollars per hour plus six dollars.|Inventa una pregunta de alquiler para dos precios. El primero es de dos dólares por hora más doce dólares. El segundo es de tres dólares y medio por hora más seis dólares.',
      'Use the same hours for both prices. Decide what each constant and multiplier means.|Usa las mismas horas para ambos precios. Decide qué significa cada constante y cada factor.',
      'Find when the first price is at most the second. Include the moment when the two match.|Halla cuándo el primer precio no supera al segundo. Incluye el momento en que los dos coinciden.'
    ],
    board:[['Hours x|Horas x','2x + 12 ($)','3.5x + 6 ($)'],['2','?','?'],['4','?','?'],['6','?','?']],
    build:[['First at 2|Primero a las 2',16],['Second at 2|Segundo a las 2',13],['First at 4|Primero a las 4',20],['Second at 4|Segundo a las 4',20],['First at 6|Primero a las 6',24],['Second at 6|Segundo a las 6',27]],
    reason:['What question matches the inequality with the first rental on the left and a less-than-or-equal sign?|¿Qué pregunta corresponde a la desigualdad con el primer alquiler a la izquierda y el signo menor o igual?','For which durations is the first price no greater than the second?|¿Para qué duraciones el primer precio no supera al segundo?','When is the first price strictly higher?|¿Cuándo es estrictamente mayor el primer precio?','How many rentals cost exactly $12?|¿Cuántos alquileres cuestan exactamente $12?','Read both expressions as totals in dollars.|Lee ambas expresiones como totales en dólares.','2x + 12 ≤ 3.5x + 6 gives x ≥ 4. At 4 hours the prices tie, then the first is lower.|2x + 12 ≤ 3.5x + 6 da x ≥ 4. A las 4 horas empatan y después el primero es menor.'],
    warmups:[
      ['Which story fits five x plus two for x days?|¿Qué historia corresponde a cinco por x más dos para x días?','$5 per day and $2 once|$5 por día y $2 una vez','$2 per day and $5 once|$2 por día y $5 una vez','$7 per day|$7 por día','Identify what is repeated for each day.|Identifica qué se repite cada día.','The 5 multiplies the day count. The 2 is added once.|El 5 multiplica la cantidad de días. El 2 se suma una vez.'],
      ['When comparing two distances for the same time t, what should both sides of the equation measure?|Al comparar dos distancias para el mismo tiempo t, ¿qué deben medir ambos lados de la ecuación?','Distances in the same unit|Distancias en la misma unidad','Distance on one side and time on the other|Distancia en un lado y tiempo en el otro','Two different times|Dos tiempos distintos','Decide what kind of amounts can be equal here.|Decide qué tipo de cantidades pueden ser iguales aquí.','Use one time variable and compare both resulting distances in a common unit.|Usa una variable de tiempo y compara ambas distancias en una unidad común.']
    ],
    checks:[
      ['Which story uses every term of the equation as given?|¿Qué historia usa cada término de la ecuación tal como está?','When do $8 plus $3.50 per hour and $14 plus $2 per hour cost the same?|¿Cuándo cuestan lo mismo $8 más $3.50 por hora y $14 más $2 por hora?','When do $3.50 plus $8 per hour and $2 plus $14 per hour cost the same?|¿Cuándo cuestan lo mismo $3.50 más $8 por hora y $2 más $14 por hora?','When does the first rental cost more?|¿Cuándo cuesta más el primer alquiler?','Match each coefficient to an hourly amount and the sign to the question.|Relaciona cada coeficiente con un importe por hora y el signo con la pregunta.','Both sides measure dollars for x hours. The equality asks when the two totals match.|Ambos lados miden dólares por x horas. La igualdad pregunta cuándo coinciden los dos totales.'],
      ['For that rental story, what duration and price solve the question?|Para esa historia, ¿qué duración y qué precio resuelven la pregunta?','4 hours at $22 each|4 horas a $22 cada uno','6 hours at $26 each|6 horas a $26 cada uno','4 hours at $14 each|4 horas a $14 cada uno','Compare the difference in flat charges to the difference in rates.|Compara la diferencia de cuotas fijas con la de tarifas.','1.5x = 6 gives x = 4. The prices are 3.5 × 4 + 8 = 22 and 2 × 4 + 14 = 22.|1.5x = 6 da x = 4. Los precios son 3.5 × 4 + 8 = 22 y 2 × 4 + 14 = 22.']
    ],
    model:'Cover the rental story and show only the comparison. Ask for another story involving the same units on both sides, then exchange stories to reconstruct the inequality.|Tapa la historia del alquiler y muestra solo la comparación. Pide otra historia con las mismas unidades en ambos lados e intercámbienlas para reconstruir la desigualdad.',
    task:'Create a story for 1.5 times x plus 15 being at most 2.5 times x plus 8. Let x count whole items. Explain the fixed and repeated quantities. Find the smallest allowed x, the common total there and both totals one item earlier.|Crea una historia en la que 1.5 por x más 15 sea menor o igual que 2.5 por x más 8. Usa x para contar artículos enteros. Explica las cantidades fijas y repetidas. Halla la menor x permitida, el total común allí y ambos totales con un artículo menos.',
    fields:[['Least x|Menor x',7],['Common total|Total común',25.5],['Left total at one fewer|Total izquierdo con uno menos',24],['Right total at one fewer|Total derecho con uno menos',23]],
    why:'Compare two shops with fees $15 and $8 and prices $1.50 and $2.50 per item. The first costs no more when x ≥ 7. Seven items cost $25.50 at either shop. Six cost $24 and $23.|Compara tiendas con cuotas de $15 y $8 y precios de $1.50 y $2.50 por artículo. La primera no cuesta más cuando x ≥ 7. Siete artículos cuestan $25.50 en ambas. Seis cuestan $24 y $23.',
    rubric:'Accept any situation with consistent units and one shared count. Ask how the question changes if equality is excluded.|Acepta una situación con unidades coherentes y una sola cantidad compartida. Pregunta cómo cambia la pregunta si se excluye la igualdad.'
  },
  '8.9': {
    short:'Find the intersection|Busca el cruce',
    terms:[
      ['Intersection|Intersección','A point that belongs to both graphs.|Punto que pertenece a ambas gráficas.'],
      ['Simultaneous solution|Solución simultánea','One ordered pair that makes both equations true at the same time.|Un par ordenado que hace verdaderas las dos ecuaciones a la vez.']
    ],
    cues:[
      'Graph two lines on the same axes. One starts at two and rises one per step. The other starts at eleven and drops two per step.|Grafica dos rectas en los mismos ejes. Una empieza en dos y sube uno por paso. La otra empieza en once y baja dos por paso.',
      'Use the same horizontal input for both heights in a row. Look for equal outputs.|Usa la misma entrada horizontal para las dos alturas de una fila. Busca salidas iguales.',
      'Read the point where the lines cross. How can you check both coordinates in each equation?|Lee el punto donde se cruzan las rectas. ¿Cómo puedes comprobar ambas coordenadas en cada ecuación?'
    ],
    board:[['x','y = x + 2','y = 11 − 2x'],['0','2','11'],['2','?','?'],['3','?','?'],['4','?','?']],
    build:[['First at 2|Primera en 2',4],['Second at 2|Segunda en 2',7],['First at 3|Primera en 3',5],['Second at 3|Segunda en 3',5],['First at 4|Primera en 4',6],['Second at 4|Segunda en 4',3]],
    reason:['Why does the point (3, 5) solve both equations?|¿Por qué el punto (3, 5) resuelve ambas ecuaciones?','Both rules give 5 when x is 3.|Ambas reglas dan 5 cuando x vale 3.','Both slopes equal 3.|Ambas pendientes valen 3.','Each line starts at 5.|Cada recta empieza en 5.','Substitute the same x in both expressions.|Sustituye la misma x en ambas expresiones.','3 + 2 and 11 − 2 × 3 both equal 5. The same point lies on both lines.|3 + 2 y 11 − 2 × 3 dan 5. El mismo punto pertenece a ambas rectas.'],
    warmups:[
      ['Which point lies on the line y equals three x minus one?|¿Qué punto pertenece a la recta y igual a tres por x menos uno?','(2, 5)','(5, 2)','(2, 7)','Check the first coordinate against the rule.|Prueba la primera coordenada en la regla.','3 × 2 − 1 = 5, so (2, 5) fits.|3 × 2 − 1 = 5, por lo que (2, 5) cumple.'],
      ['Two lines have different heights at x equal to one. What follows?|Dos rectas tienen distintas alturas en x igual a uno. ¿Qué se deduce?','They do not intersect at x = 1.|No se cruzan en x = 1.','They never intersect.|Nunca se cruzan.','Both pass through (1, 0).|Ambas pasan por (1, 0).','Consider what is known only at this one input.|Considera lo que se sabe solo para esta entrada.','An intersection needs a shared y at the same x. Different heights here do not decide other inputs.|Una intersección requiere la misma y para la misma x. Las alturas distintas aquí no determinan lo que ocurre en otras entradas.']
    ],
    checks:[
      ['Where do the two lines you just graphed intersect?|¿Dónde se cruzan las dos rectas que acabas de graficar?','(2, 5)','(5, 2)','(0, 1)','Trace the crossing down to the x-axis first.|Desde el cruce baja primero al eje x.','Equating 2x + 1 and −x + 7 gives 3x = 6, so x = 2. Both heights are 5.|Al igualar 2x + 1 y −x + 7 se obtiene 3x = 6, así que x = 2. Ambas alturas son 5.'],
      ['Which check verifies both equations for the same point?|¿Qué comprobación verifica ambas ecuaciones con el mismo punto?','2 × 2 + 1 = 5, −2 + 7 = 5','2 × 5 + 1 = 11, −5 + 7 = 2','2 × 2 + 1 = 5, −5 + 7 = 2','Use the same input and require the same output twice.|Usa la misma entrada y exige la misma salida dos veces.','The coordinates (2, 5) satisfy each equation, so the point belongs to both lines.|Las coordenadas (2, 5) satisfacen cada ecuación. Por eso el punto está en ambas rectas.']
    ],
    model:'Draw the two lines with different strokes. Drop a vertical guide through x = 2 and then x = 3. Ask when the guide reaches both lines at one height.|Dibuja las dos rectas con trazos diferentes. Traza una guía vertical en x = 2 y luego en x = 3. Pregunta cuándo toca a ambas a una sola altura.',
    task:'Graph y equals twice x plus eight and y equals negative x minus one. Read the intersection, then substitute its x-coordinate in each equation. Give x and both output values. Explain why one matching equation alone would not be enough.|Grafica y igual al doble de x más ocho e y igual a menos x menos uno. Lee el cruce y sustituye su coordenada x en ambas ecuaciones. Da x y las dos salidas. Explica por qué no bastaría cumplir una sola ecuación.',
    fields:[['Intersection x|Coordenada x del cruce',-3],['First output|Primera salida',2],['Second output|Segunda salida',2]],
    why:'2x + 8 = −x − 1 gives 3x = −9, so x = −3. The outputs are 2(−3) + 8 = 2 and −(−3) − 1 = 2. Both lines contain (−3, 2).|2x + 8 = −x − 1 da 3x = −9, así que x = −3. Las salidas son 2(−3) + 8 = 2 y −(−3) − 1 = 2. Ambas rectas contienen (−3, 2).',
    rubric:'Require the same x in both substitutions. If the axes are swapped, ask the learner to locate the crossing relative to the vertical axis.|Pide la misma x en ambas sustituciones. Si intercambia los ejes, pide que ubique el cruce respecto del eje vertical.'
  }
};


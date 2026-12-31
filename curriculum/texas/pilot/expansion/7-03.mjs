export default {
  '7.7': {
    short:'Track a descent|Sigue un descenso',
    terms:[
      ['Rate of change|Tasa de cambio','Change in output divided by the corresponding change in input.|Cambio en la salida dividido entre el cambio correspondiente en la entrada.'],
      ['Initial value|Valor inicial','The output when the input is zero.|La salida cuando la entrada vale cero.']
    ],
    cues:[
      'A stage platform starts twelve feet above the floor. It drops two feet each second.|Una plataforma empieza a doce pies del piso del escenario. Baja dos pies por segundo.',
      'After one second, the height is ten feet. Each new second subtracts two more feet.|Después de un segundo, la altura es de diez pies. Cada segundo que pasa se restan dos pies más.',
      'Find the missing heights. Plot time horizontally and height vertically. How does the line show the descent?|Calcula las alturas que faltan. Grafica el tiempo en el eje horizontal y la altura en el vertical. ¿Cómo muestra la recta el descenso?'
    ],
    board:[['Seconds|Segundos','Height (ft)|Altura (pies)'],['0','12'],['1','10'],['3','?'],['6','?']],
    build:[['Feet after 3 seconds|Pies a los 3 segundos',6],['Feet after 6 seconds|Pies a los 6 segundos',0]],
    reason:['Which rule gives the height h after t seconds during the descent?|¿Qué regla da la altura h a los t segundos durante el descenso?','h = 12 − 2t','h = 2 − 12t','h = 12 + 2t','Check the height at zero and the direction of change.|Verifica la altura inicial y el sentido del cambio.','The line starts at (0, 12) and drops 2 feet for every second to the right.|La recta comienza en (0, 12) y baja 2 pies por cada segundo que avanza a la derecha.'],
    warmups:[
      ['A line passes through (0, 5) and (3, 11). How much does y increase per unit of x?|Una recta pasa por (0, 5) y (3, 11). ¿Cuánto aumenta y por unidad de x?','2','6','5','Count the horizontal steps in the change.|Cuenta los pasos horizontales del cambio.','The rise of 6 spans 3 steps, so 6 ÷ 3 = 2.|El aumento de 6 abarca 3 pasos, así que 6 ÷ 3 = 2.'],
      ['Which point lies on the vertical axis for the line y equals four x minus three?|¿Qué punto está en el eje vertical de la recta y igual a cuatro por x menos tres?','(0, −3)','(−3, 0)','(0, 4)','Which coordinate vanishes on that axis?|¿Qué coordenada vale cero en ese eje?','Set x to 0. Then y = 4 × 0 − 3 = −3.|Haz que x valga 0. Entonces y = 4 × 0 − 3 = −3.']
    ],
    checks:[
      ['Which points should you join on a graph of minutes and liters, in that order?|¿Qué puntos debes unir en una gráfica de minutos y litros, en ese orden?','(0, 18), (2, 21), (4, 24)','(0, 0), (2, 3), (4, 6)','(0, 18), (2, 24), (4, 30)','Mark the starting volume before adding water.|Marca el volumen inicial antes de añadir agua.','Start at 18 liters and add 3 liters for each two-minute interval.|Empieza con 18 litros y agrega 3 litros por cada intervalo de dos minutos.'],
      ['Which equation gives the volume V after t minutes?|¿Qué ecuación da el volumen V después de t minutos?','V = 1.5t + 18','V = 3t + 18','V = 18t + 1.5','Convert the gain to liters per minute.|Convierte el aumento a litros por minuto.','Dividing 3 liters by 2 minutes gives 1.5 liters per minute. The first 18 liters are already there.|Dividir 3 litros entre 2 minutos da 1.5 litros por minuto. Los primeros 18 litros ya están en el tanque.']
    ],
    model:'Mark 12 on a vertical ruler and move down two marks per beat. Plot the matching points and ask where the line should stop when the platform reaches the floor.|Marca el 12 en una regla vertical y baja dos marcas por pulso. Grafica los puntos correspondientes y pregunta dónde debe terminar la recta cuando la plataforma toque el piso.',
    task:'A candle is 15 centimeters tall and burns down steadily by 3 centimeters every 2 hours. Find its signed change per hour and its heights after 2 and 6 hours. Write the equation and graph the first 6 hours on paper.|Una vela mide 15 centímetros y se consume a ritmo constante de 3 centímetros cada 2 horas. Halla el cambio por hora con su signo y las alturas a las 2 y 6 horas. Escribe la ecuación y grafica las primeras 6 horas en papel.',
    fields:[['Change (cm per hour)|Cambio (cm por hora)',-1.5],['Height at 2 hours (cm)|Altura a las 2 horas (cm)',12],['Height at 6 hours (cm)|Altura a las 6 horas (cm)',6]],
    why:'The rate is −3 ÷ 2 = −1.5. The rule h = 15 − 1.5t gives the points (0, 15), (2, 12) and (6, 6) along one segment.|La tasa es −3 ÷ 2 = −1.5. La regla h = 15 − 1.5t da los puntos (0, 15), (2, 12) y (6, 6) sobre un mismo segmento.',
    rubric:'Check that the graph begins at 15. If the rate is positive, ask which way the top of the candle moves as time passes.|Verifica que la gráfica empiece en 15. Si la tasa es positiva, pregunta hacia dónde se mueve la punta de la vela al pasar el tiempo.'
  },
  '7.10A': {
    short:'Set a spending limit|Fija un límite de gasto',
    terms:[
      ['Constraint|Restricción','A condition that limits which values work.|Una condición que limita los valores posibles.'],
      ['At most|Como máximo','Less than or equal to the stated limit.|Menor o igual al límite indicado.']
    ],
    cues:[
      'An art club pays five dollars for delivery and two dollars per brush.|Un club de arte paga cinco dólares por el envío y dos dólares por pincel.',
      'Write the delivery charge once. Multiply the price of one brush by the number of brushes.|Escribe el costo del envío una sola vez. Multiplica el precio de un pincel por la cantidad de pinceles.',
      'Complete each order. Which totals fit a budget of at most seventeen dollars?|Completa cada pedido. ¿Qué totales caben en un presupuesto máximo de diecisiete dólares?'
    ],
    board:[['Brushes|Pinceles','Brush cost ($)|Pinceles ($)','With delivery ($)|Con envío ($)'],['1','2','7'],['6','?','?'],['7','14','?']],
    build:[['Cost of 6 brushes ($)|Costo de 6 pinceles ($)',12],['Total for 6 ($)|Total por 6 ($)',17],['Total for 7 ($)|Total por 7 ($)',19]],
    reason:['Which inequality models the limit for b brushes?|¿Qué desigualdad representa el límite para b pinceles?','5 + 2b ≤ 17','(5 + 2)b ≤ 17','5 + 2b < 17','Can the club spend exactly the budgeted amount?|¿Puede el club gastar exactamente lo presupuestado?','Delivery is a single charge. Six brushes cost exactly $17 with delivery, which is allowed.|El envío se cobra una sola vez. Se permiten seis pinceles, que cuestan exactamente $17 con envío.'],
    warmups:[
      ['A cart weighs 8 pounds. Each of n crates adds 5 pounds. What is the total weight in pounds?|Un carrito pesa 8 libras. Cada una de n cajas agrega 5 libras. ¿Cuál es el peso total en libras?','8 + 5n','8n + 5','13n','Picture a cart with no crates.|Imagina el carrito vacío.','The cart contributes 8 once. Each crate contributes 5.|El carrito aporta 8 una sola vez. Cada caja aporta 5.'],
      ['A score s of at least 80 qualifies. Which condition shows this?|Se necesita una puntuación s de por lo menos 80 para clasificar. ¿Qué condición lo indica?','s ≥ 80','s > 80','s ≤ 80','Test scores of 80 and 81.|Prueba con 80 y 81 puntos.','Both 80 and all higher scores qualify.|Se clasifica con 80 puntos o más.']
    ],
    checks:[
      ['Which equation represents spending exactly twenty-five dollars?|¿Qué ecuación representa gastar exactamente veinticinco dólares?','4 + 3.50n = 25','4n + 3.50 = 25','(4 + 3.50)n = 25','Identify the charge that repeats with every ride.|Identifica el cargo que se repite en cada paseo.','The $4 entry fee stays fixed. Each of n rides adds $3.50.|La entrada de $4 es fija. Cada uno de los n paseos suma $3.50.'],
      ['Which rule allows every affordable number of rides?|¿Qué regla permite todas las cantidades de paseos que se pueden pagar?','4 + 3.50n ≤ 25','4 + 3.50n < 25','4 + 3.50n ≥ 25','Check six rides and then five.|Comprueba primero seis paseos y después cinco.','For whole numbers n from 0 through 6, the cost stays at or below $25. Six rides use the full amount.|Para enteros n del 0 al 6, el costo no supera los $25. Seis paseos agotan el presupuesto.']
    ],
    model:'List delivery and brush costs separately. Ask which of two signs includes the order for six brushes. Cross out fractional counts and ask why.|Anota por separado el envío y el costo de los pinceles. Pregunta qué signo incluye el pedido de seis pinceles. Tacha las cantidades fraccionarias de pinceles y pide una explicación.',
    task:'One box weighs 3 pounds. Each book adds 2.5 pounds. Write an equation for exactly 18 pounds and an inequality for at most 18 pounds. Record the fixed weight, the coefficient of the book count and the most books allowed. Explain the sign.|Una caja pesa 3 libras. Cada libro añade 2.5 libras. Escribe una ecuación para exactamente 18 libras y una desigualdad para un máximo de 18 libras. Anota el peso fijo, el coeficiente de la cantidad de libros y el máximo de libros. Explica el signo.',
    fields:[['Fixed weight (lb)|Peso fijo (libras)',3],['Pounds per book|Libras por libro',2.5],['Maximum books|Máximo de libros',6]],
    why:'For b books, 3 + 2.5b = 18 gives b = 6. The limit 3 + 2.5b ≤ 18 permits 0 through 6 whole books.|Para b libros, 3 + 2.5b = 18 da b = 6. El límite 3 + 2.5b ≤ 18 permite de 0 a 6 libros enteros.',
    rubric:'Look for both relations. If the box weight repeats, ask the learner to count the boxes in a shipment of two books.|Busca ambas relaciones. Si se repite el peso de la caja, pide que cuente las cajas en un envío de dos libros.'
  },
  '7.11A': {
    short:'Undo two steps|Deshaz dos pasos',
    terms:[
      ['Inverse operations|Operaciones inversas','Operations that undo each other, such as adding and subtracting the same amount.|Operaciones que se anulan entre sí, como sumar y restar la misma cantidad.'],
      ['Solution set|Conjunto solución','All values that make a statement true in the given situation.|Todos los valores que hacen verdadero un enunciado en la situación dada.']
    ],
    cues:[
      'A team needs at least thirty points. It starts with six and gains four per goal.|Un equipo necesita al menos treinta puntos. Empieza con seis y gana cuatro por gol.',
      'Remove the six starting points from both sides. The goals must supply the rest.|Resta los seis puntos iniciales de ambos lados. Los goles deben aportar el resto.',
      'Find the minimum number of goals. Check your boundary by scoring one goal fewer.|Halla el mínimo de goles. Comprueba el límite con un gol menos.'
    ],
    board:[['Step|Paso','Expression|Expresión','Minimum|Mínimo'],['All points|Todos los puntos','4g + 6','30'],['Goal points|Puntos por goles','4g','?'],['Goals|Goles','g','?']],
    build:[['Points still needed|Puntos que faltan',24],['Fewest goals|Mínimo de goles',6]],
    reason:['Which scores fall just short and exactly meet the target?|¿Qué puntajes quedan justo por debajo del mínimo y justo en él?','5 → 26, 6 → 30','5 → 20, 6 → 24','5 → 34, 6 → 38','Include the starting points in both calculations.|Incluye los puntos iniciales en ambos cálculos.','Five goals fall short. Six reach 30, and any larger count also qualifies.|Cinco goles no bastan. Con seis se llega a 30 y con más también se cumple la meta.'],
    warmups:[
      ['Solve three times x plus five equals twenty.|Resuelve tres por x más cinco igual a veinte.','x = 5','x = 15','x = 8','Remove the 5 first.|Primero resta 5.','3x = 15, so x = 5.|3x = 15, así que x = 5.'],
      ['What follows if twice x minus four is greater than eight?|¿Qué se deduce si el doble de x menos cuatro es mayor que ocho?','x > 6','x ≥ 6','x > 2','Add 4 on both sides. Test the boundary.|Suma 4 en ambos lados. Prueba el valor límite.','2x > 12 gives x > 6. At 6 the sides would be equal.|2x > 12 da x > 6. Con 6, los lados serían iguales.']
    ],
    checks:[
      ['Which model and solution give the exact total?|¿Qué modelo y solución dan el total exacto?','3x + 4 = 25, x = 7','3(x + 4) = 25, x = 7','3x + 4 = 25, x = 21','Set the loose marbles aside first.|Aparta primero las canicas sueltas.','The bags hold 25 − 4 = 21 altogether, so each has 21 ÷ 3 = 7.|Las bolsas contienen 25 − 4 = 21 en total, así que cada una tiene 21 ÷ 3 = 7.'],
      ['For at most twenty-five marbles, which values can each bag hold?|Para un máximo de veinticinco canicas, ¿cuántas puede contener cada bolsa?','0 through 7, whole numbers|De 0 a 7, números enteros','0 through 6, whole numbers|De 0 a 6, números enteros','7 or more|7 o más','Can a bag contain a negative or fractional marble here?|¿Puede una bolsa contener una cantidad negativa o fraccionaria de canicas aquí?','3x + 4 ≤ 25 gives 3x ≤ 21 and x ≤ 7. The count starts at zero.|3x + 4 ≤ 25 da 3x ≤ 21 y x ≤ 7. El conteo empieza en cero.']
    ],
    model:'Draw a strip of 30. Set aside 6, then mark off groups of 4. Have the learner explain how adding another goal affects the inequality.|Dibuja una tira de 30. Separa 6 y luego marca grupos de 4. Pide que explique cómo afecta otro gol a la desigualdad.',
    task:'A banner uses 8 feet of ribbon for ties and 5 feet per flag. You have 53 feet. Write and solve an equation for using all the ribbon and an inequality for staying within the supply. Check one flag beyond the limit.|Un banderín grande usa 8 pies de cinta para amarres y 5 pies por cada bandera pequeña. Tienes 53 pies. Plantea y resuelve una ecuación para usar toda la cinta y una desigualdad para no excederla. Prueba con una bandera de más.',
    fields:[['Feet left after ties|Pies que quedan tras los amarres',45],['Maximum flags|Máximo de banderas',9],['Total feet with one flag too many|Pies en total con una bandera de más y los amarres',58]],
    why:'5f + 8 = 53 leaves 45 feet for 9 flags. The inequality 5f + 8 ≤ 53 allows 0 to 9 flags. Ten require 50 + 8 = 58 feet.|5f + 8 = 53 deja 45 pies para 9 banderas. La desigualdad 5f + 8 ≤ 53 permite de 0 a 9 banderas. Diez requieren 50 + 8 = 58 pies.',
    rubric:'If the learner rounds 53 ÷ 5 down to ten, ask how much ribbon would remain for ties.|Si redondea 53 ÷ 5 hacia abajo a diez, pregunta cuánta cinta quedaría para los amarres.'
  },
  '7.11B': {
    short:'Test a candidate|Prueba un valor',
    terms:[
      ['Substitute|Sustituir','Replace a variable with a chosen value everywhere it occurs.|Reemplazar una variable por el valor elegido en cada lugar donde aparece.'],
      ['Strict inequality|Desigualdad estricta','A comparison using less than or greater than that excludes equality.|Comparación que usa < o > y excluye la igualdad.']
    ],
    cues:[
      'A robot starts at position nine. Each move takes it two units to the left.|Un robot comienza en la posición nueve. Cada movimiento lo lleva dos unidades a la izquierda.',
      'Try two, three and four moves. Double each count before subtracting from nine.|Prueba dos, tres y cuatro movimientos. Duplica cada cantidad antes de restarla de nueve.',
      'Which trial reaches position three? Which ends strictly to its left?|¿Qué intento llega a la posición tres? ¿Cuál termina estrictamente a su izquierda?'
    ],
    board:[['Moves|Movimientos','2m','9 − 2m'],['2','4','?'],['3','6','?'],['4','8','?']],
    build:[['Position after 2|Posición después de 2',5],['Position after 3|Posición después de 3',3],['Position after 4|Posición después de 4',1]],
    reason:['Which tested count makes the final position less than three?|¿Con qué cantidad probada la posición final es menor que tres?','4','3','2','Compare the last column with 3, then report the move count.|Compara la última columna con 3 y luego indica el número de movimientos.','Of the tested counts, only 4 moves give a position below 3. The position is 1.|De las cantidades probadas, solo 4 movimientos dan una posición menor que 3. La posición es 1.'],
    warmups:[
      ['Evaluate four x plus one when x is negative two.|Calcula cuatro por x más uno cuando x vale menos dos.','−7','−9','9','Multiply before adding.|Multiplica antes de sumar.','Start at −8 and add 1 to get −7.|Empieza en −8 y suma 1 para obtener −7.'],
      ['Which comparison holds when a equals six?|¿Qué comparación se cumple cuando a vale seis?','2a − 1 ≥ 11','2a − 1 > 11','2a − 1 < 11','Decide whether equality is allowed.|Decide si se permite la igualdad.','Substitution gives 11. The sign ≥ allows equality.|La sustitución da 11. El signo ≥ admite la igualdad.']
    ],
    checks:[
      ['What results do you get, in the order tested?|¿Qué resultados obtienes en el orden indicado?','7, 10, 13','3, 6, 9','11, 14, 17','Subtract 2 only after multiplying each input by 3.|Resta 2 solo después de multiplicar cada entrada por 3.','The products 9, 12 and 15 each decrease by 2.|Los productos 9, 12 y 15 disminuyen en 2 cada uno.'],
      ['Which tested inputs satisfy each condition?|¿Qué entradas probadas cumplen cada condición?','Equation 4, inequality 3 and 4|Ecuación 4, desigualdad 3 y 4','Equation 4, inequality 3 only|Ecuación 4, desigualdad solo 3','Equation 4, inequality 4 and 5|Ecuación 4, desigualdad 4 y 5','Separate the equal result from the smaller one.|Distingue el resultado igual del menor.','Only 4 gives 10. Both 7 and 10 are at most 10, so inputs 3 and 4 pass the second test.|Solo 4 da 10. Tanto 7 como 10 son a lo sumo 10, así que las entradas 3 y 4 pasan la segunda prueba.']
    ],
    model:'Mark 9 on a number line. Jump left in pairs and write the jump count above each landing. Ask which number goes into the expression.|Marca el 9 en una recta. Salta de dos en dos hacia la izquierda y anota el número de saltos sobre cada llegada. Pregunta qué número se sustituye en la expresión.',
    task:'Test negative one, zero and two in five x plus three. Write all three outputs. On paper circle the inputs that give at least three and underline the input that gives exactly three.|Prueba menos uno, cero y dos en cinco por x más tres. Anota las tres salidas. En papel encierra las entradas que den al menos tres y subraya la que dé exactamente tres.',
    fields:[['Output at −1|Salida para −1',-2],['Output at 0|Salida para 0',3],['Output at 2|Salida para 2',13]],
    why:'5(−1) + 3 = −2, 5(0) + 3 = 3 and 5(2) + 3 = 13. Circle 0 and 2. Underline 0.|5(−1) + 3 = −2, 5(0) + 3 = 3 y 5(2) + 3 = 13. Encierra 0 y 2. Subraya 0.',
    rubric:'Check the marks on the inputs. If 3 and 13 are circled, ask which numbers replaced x.|Revisa las marcas en las entradas. Si se encerraron 3 y 13, pregunta qué números reemplazaron a x.'
  },
  '7.10B': {
    short:'Shade the solutions|Sombrea las soluciones',
    terms:[
      ['Boundary|Límite','The point where the two sides of a linear inequality are equal.|Punto donde los dos lados de una desigualdad lineal son iguales.'],
      ['Open circle|Círculo abierto','A mark showing the endpoint is excluded from the solution.|Marca que indica que el extremo queda fuera de la solución.']
    ],
    cues:[
      'Graph all real values of x that make eight minus three times x less than two.|Grafica todos los valores reales de x que hacen que ocho menos tres por x sea menor que dos.',
      'Find the boundary by trying equality. Test one number on each side of it.|Halla el límite probando la igualdad. Prueba un número a cada lado del límite.',
      'Complete the table and sketch the solution. Should the boundary be included?|Completa la tabla y dibuja la solución. ¿Se incluye el límite?'
    ],
    board:[['x','8 − 3x','Target|Meta'],['1','?','< 2'],['2','?','< 2'],['3','?','< 2']],
    build:[['Value at 1|Valor en 1',5],['Value at 2|Valor en 2',2],['Value at 3|Valor en 3',-1]],
    reason:['How should the solution appear on the number line?|¿Cómo debe verse la solución en la recta numérica?','Open at 2, shade right|Abierto en 2, sombrear a la derecha','Closed at 2, shade right|Cerrado en 2, sombrear a la derecha','Open at 2, shade left|Abierto en 2, sombrear a la izquierda','Decide which test value works and whether 2 itself works.|Decide qué valor de prueba funciona y si el propio 2 funciona.','Dividing −3x < −6 by −3 reverses the sign. The solution x > 2 includes 3 but excludes 2.|Al dividir −3x < −6 entre −3 se invierte el signo. La solución x > 2 incluye 3 pero excluye 2.'],
    warmups:[
      ['A solid dot at negative one with shading left means what?|¿Qué significa un punto cerrado en menos uno con sombreado a la izquierda?','x ≤ −1','x < −1','x ≥ −1','Test the dot itself and a point to the left.|Prueba el punto mismo y otro a su izquierda.','A solid dot includes −1. The shading includes all smaller numbers.|El punto cerrado incluye −1. El sombreado incluye todos los números menores.'],
      ['Which value satisfies negative four times x greater than eight?|¿Qué valor cumple que menos cuatro por x es mayor que ocho?','−3','−2','3','Compute each product including its sign.|Calcula cada producto con su signo.','The three products for −3, −2 and 3 are 12, 8 and −12. Only 12 exceeds 8.|Los productos para −3, −2 y 3 son 12, 8 y −12. Solo 12 supera a 8.']
    ],
    checks:[
      ['What belongs on the line for the equation alone?|¿Qué se marca en la recta de la ecuación?','Only a solid dot at 4|Solo un punto cerrado en 4','Only a solid dot at −4|Solo un punto cerrado en −4','All numbers below 4|Todos los números menores que 4','Subtract 5, then divide by −2.|Resta 5 y luego divide entre −2.','−2x = −8 gives x = 4. The equation has just one solution.|−2x = −8 da x = 4. La ecuación tiene una sola solución.'],
      ['What changes on the line for the inequality?|¿Qué cambia en la recta de la desigualdad?','Keep 4 and shade left|Incluye 4 y sombrea a la izquierda','Keep 4 and shade right|Incluye 4 y sombrea a la derecha','Exclude 4 and shade left|Excluye 4 y sombrea a la izquierda','Try 0 in the original inequality.|Prueba 0 en la desigualdad original.','Dividing −2x ≥ −8 by −2 gives x ≤ 4. Zero works, confirming the side.|Dividir −2x ≥ −8 entre −2 da x ≤ 4. El cero funciona y confirma el lado.']
    ],
    model:'Draw two rays from 2 in different colors. Evaluate one point on each and erase the ray that fails. Ask how equality would change the endpoint.|Dibuja dos semirrectas desde 2 con colores distintos. Evalúa un punto de cada una y borra la que no funcione. Pregunta cómo cambiaría el extremo si se admitiera la igualdad.',
    task:'On separate lines graph seven minus twice x equals thirteen and seven minus twice x is at most thirteen. Give the equation solution, then the smallest solution of the inequality and the next integer to its right. Explain the shading.|En rectas distintas grafica siete menos el doble de x igual a trece y siete menos el doble de x menor o igual que trece. Da la solución de la ecuación, la menor solución de la desigualdad y el siguiente entero a su derecha. Explica el sombreado.',
    fields:[['Equation solution|Solución de la ecuación',-3],['Least solution|Menor solución',-3],['Next integer right|Siguiente entero a la derecha',-2]],
    why:'−2x = 6 gives a single point at −3. Dividing −2x ≤ 6 by −2 gives x ≥ −3. Fill −3 and shade right through −2.|−2x = 6 da un único punto en −3. Dividir −2x ≤ 6 entre −2 da x ≥ −3. Marca un punto cerrado en −3 y sombrea hacia la derecha pasando por −2.',
    rubric:'Check both the dot and direction. If the ray goes left, ask whether zero satisfies the original inequality.|Verifica el punto y el sentido. Si la semirrecta va a la izquierda, pregunta si cero satisface la desigualdad original.'
  },
  '7.10C': {
    short:'Tell the math story|Cuenta la historia',
    terms:[
      ['Fixed amount|Cantidad fija','An amount counted once regardless of the number of items.|Cantidad que se cuenta una vez sin importar cuántos artículos haya.'],
      ['Variable|Variable','A symbol representing a quantity that may change.|Símbolo que representa una cantidad que puede cambiar.']
    ],
    cues:[
      'Invent a packing story for five plus four times n at most thirty.|Inventa una historia de empaque para cinco más cuatro por n menor o igual que treinta.',
      'A box weighs five pounds. Each of n kits adds four pounds. The scale allows up to thirty pounds.|Una caja pesa cinco libras. Cada uno de los n paquetes añade cuatro libras. Se permiten hasta treinta libras.',
      'Try a count just below and another just above the limit. What question could the packer ask?|Prueba las dos cantidades a ambos lados del límite. ¿Qué pregunta podría hacer quien empaca?'
    ],
    board:[['Kits|Paquetes','Kit weight (lb)|Peso de paquetes (libras)','Total (lb)|Total (libras)'],['1','4','9'],['6','?','?'],['7','28','?']],
    build:[['Weight of 6 kits|Peso de 6 paquetes',24],['Total with 6|Total con 6',29],['Total with 7|Total con 7',33]],
    reason:['Which question uses the inequality and asks for the greatest possible n?|¿Qué pregunta usa la desigualdad y pide el mayor valor posible de n?','What is the greatest number of whole kits allowed by the weight limit?|¿Cuántos paquetes enteros se pueden incluir como máximo sin exceder el límite de peso?','How many kits weigh exactly 30 pounds alone?|¿Cuántos paquetes pesan exactamente 30 libras sin la caja?','How heavy is the empty box?|¿Cuánto pesa la caja vacía?','Include the box and consider the word “maximum.”|Incluye la caja y piensa en la palabra «máximo».','Six kits bring the box to 29 pounds. Seven exceed the limit even though one pound was unused.|Con seis paquetes se llega a 29 libras. Siete superan el límite aunque quedaba una libra disponible.'],
    warmups:[
      ['A story for eight plus three n equals twenty uses a single setup fee. What is that fee in dollars?|Una historia para ocho más tres por n igual a veinte tiene una sola cuota inicial. ¿Cuánto vale en dólares?','8','3','20','Look for the amount independent of n on the left.|Busca la cantidad del lado izquierdo que no depende de n.','The 8 stays fixed. Each item adds 3 to reach a total of 20.|El 8 queda fijo. Cada artículo suma 3 para llegar al total de 20.'],
      ['Which phrase matches a total strictly below fifty?|¿Qué frase corresponde a un total estrictamente inferior a cincuenta?','Less than 50|Menos de 50','At most 50|Como máximo 50','At least 50|Por lo menos 50','Can the total equal 50?|¿Puede el total ser 50?','Strictly below means 50 itself is excluded.|Estrictamente inferior excluye el propio 50.']
    ],
    checks:[
      ['Which story matches the given expression and limit?|¿Qué historia corresponde a la expresión y al límite dados?','Pay $6 once plus $2 per game, with $20 available.|Paga una cuota única de $6 y luego $2 por juego, con $20 disponibles.','Pay $2 once plus $6 per game, with $20 available.|Paga una cuota única de $2 y luego $6 por juego, con $20 disponibles.','Pay $6 once plus $2 per game and spend more than $20.|Paga una cuota única de $6 y luego $2 por juego. Gasta más de $20.','Match each term with a charge and the sign with a spending condition.|Relaciona cada término con un cobro y el signo con una condición de gasto.','The number of games is n. A total equal to $20 or below is allowed.|El número de juegos es n. Se permite un total de $20 o menos.'],
      ['How many whole games can you play at most in that story?|¿Cuántos juegos enteros puedes jugar como máximo en esa historia?','7','6','10','Reserve the fee before counting games.|Aparta la cuota antes de contar juegos.','The $14 remaining buys 7 games. An eighth would bring the cost to $22.|Los $14 restantes pagan 7 juegos. Con un octavo juego el costo subiría a $22.']
    ],
    model:'Write “once”, “per item” and “limit” on cards. Have learners match them to the three numbers, then exchange stories and check the units.|Escribe «una vez», «por artículo» y «límite» en tarjetas. Pide que las asocien con los tres números y luego intercambien historias y revisen las unidades.',
    task:'Write a real-life question for nine plus five times n is at least forty-two. Use whole items for n. Find the smallest count, its total and the total with one fewer. Explain why your story requires a minimum.|Escribe una pregunta cotidiana para nueve más cinco por n mayor o igual que cuarenta y dos. Usa artículos enteros para n. Halla la menor cantidad, su total y el total con un artículo menos. Explica por qué tu historia exige un mínimo.',
    fields:[['Fewest items|Mínimo de artículos',7],['Total at minimum|Total con el mínimo',44],['Total with one fewer|Total con uno menos',39]],
    why:'For example, start with 9 books and add packs of 5 until there are at least 42 books. Six packs give 39. Seven give 44 and reach the goal.|Por ejemplo, empieza con 9 libros y agrega paquetes de 5 hasta tener al menos 42 libros. Seis paquetes dan 39. Siete dan 44 y cumplen la meta.',
    rubric:'Accept other coherent stories. If a learner proposes 6.6 packs, ask what one whole pack represents and what six leave missing.|Acepta otras historias coherentes. Si propone 6.6 paquetes, pregunta qué representa un paquete entero y cuánto falta con seis.'
  },
  '7.11C': {
    short:'Solve for angles|Calcula los ángulos',
    terms:[
      ['Supplementary angles|Ángulos suplementarios','Two angles whose measures add to 180 degrees.|Dos ángulos cuyas medidas suman 180 grados.'],
      ['Exterior angle|Ángulo exterior','The angle formed by a side of a triangle and the extension of an adjacent side.|Ángulo formado por un lado de un triángulo y la prolongación de un lado adyacente.']
    ],
    cues:[
      'Sketch a triangle with two equal angles. The third angle measures forty degrees.|Dibuja un triángulo con dos ángulos iguales. El tercero mide cuarenta grados.',
      'Subtract forty from the sum of the three angles. Share what remains equally.|Resta cuarenta de la suma de los tres ángulos. Reparte lo que queda en partes iguales.',
      'Extend a side at the forty-degree corner. Find the exterior angle and compare it to the two equal angles together.|Prolonga un lado en el vértice de cuarenta grados. Halla el ángulo exterior y compáralo con la suma de los dos ángulos iguales.'
    ],
    board:[['Measures|Medidas','Equation|Ecuación','Degrees|Grados'],['Two equal angles together|Dos iguales juntos','2x + 40 = 180','?'],['Each angle|Cada uno','x = (180 − 40) ÷ 2','?'],['Exterior|Exterior','e + 40 = 180','?']],
    build:[['Sum of equal angles|Suma de los iguales',140],['One equal angle|Uno de los iguales',70],['Exterior angle|Ángulo exterior',140]],
    reason:['Why do the two equal angles together match the exterior angle?|¿Por qué la suma de los dos ángulos iguales coincide con el exterior?','Both measures equal 180° − 40°.|Ambas medidas equivalen a 180° − 40°.','Each angle equals 40°.|Cada ángulo mide 40°.','The exterior angle is always 180°.|El ángulo exterior siempre mide 180°.','Compare the triangle sum to a straight angle.|Compara la suma del triángulo con un ángulo llano.','Both sums include the same 40° corner. Subtracting it from 180° leaves 140° in each case.|Ambas sumas incluyen el mismo ángulo de 40°. Al restarlo de 180° quedan 140° en cada caso.'],
    warmups:[
      ['A right angle is split into two angles. One is thirty-two degrees. What is the other?|Un ángulo recto se divide en dos. Uno mide treinta y dos grados. ¿Cuánto mide el otro?','58°','148°','68°','Identify the measure of a quarter turn.|Identifica la medida de un cuarto de vuelta.','A quarter turn is 90°, and 90° − 32° = 58°.|Un cuarto de vuelta mide 90°, y 90° − 32° = 58°.'],
      ['Two lines intersect. One angle measures sixty-three degrees. What does its vertical angle measure?|Dos rectas se cortan. Un ángulo mide sesenta y tres grados. ¿Cuánto mide su opuesto por el vértice?','63°','117°','27°','Look directly across the intersection.|Mira al otro lado del punto de intersección.','Vertical angles have equal measures. The adjacent angle is 117°.|Los ángulos opuestos por el vértice son iguales. El adyacente mide 117°.']
    ],
    checks:[
      ['Which equation uses all three angles, and what are the unknown measures?|¿Qué ecuación usa los tres ángulos y cuánto miden los desconocidos?','2x + 90 = 180 → 45°, 65°','2x + 70 = 180 → 55°, 75°','2x + 90 = 360 → 135°, 155°','Combine the two x terms and the constants separately.|Combina por separado los dos términos con x y las constantes.','x + (x + 20) + 70 = 180 leaves 2x = 90. The angles are 45° and 65°.|De x + (x + 20) + 70 = 180 resulta 2x = 90. Los ángulos miden 45° y 65°.'],
      ['Which measure completes the straight angle with the given seventy degrees?|¿Qué medida completa el ángulo llano junto con los setenta grados dados?','110°','20°','70°','Trace the extended side in one straight path.|Sigue el lado prolongado en línea recta.','180° − 70° = 110°, also the sum of the other two interior angles.|180° − 70° = 110°, que también es la suma de los otros dos ángulos interiores.']
    ],
    model:'Tear off the corners of a paper triangle and arrange them along a straight edge. Ask which two pieces fill the space outside the third angle.|Separa las esquinas de un triángulo de papel y alínealas en un borde recto. Pregunta qué dos piezas llenan el espacio exterior del tercer ángulo.',
    task:'One exterior angle of a triangle measures 126 degrees. The two interior angles away from it measure x and twice x in degrees. Sketch the triangle and write an equation. Find both remote angles and the interior angle next to the exterior one.|Un ángulo exterior de un triángulo mide 126 grados. Los dos ángulos interiores no adyacentes a él miden x y el doble de x en grados. Dibuja el triángulo y escribe una ecuación. Halla ambos ángulos y el interior adyacente al exterior.',
    fields:[['Smaller remote angle (°)|Menor no adyacente (°)',42],['Larger remote angle (°)|Mayor no adyacente (°)',84],['Adjacent interior angle (°)|Interior adyacente (°)',54]],
    why:'x + 2x = 126 gives x = 42 and 2x = 84. The adjacent angle is 180° − 126° = 54°. All three total 180°.|x + 2x = 126 da x = 42 y 2x = 84. El ángulo adyacente mide 180° − 126° = 54°. Los tres suman 180°.',
    rubric:'If 126 is included in the triangle sum, ask the learner to shade only the angles inside the triangle and trace the straight line.|Si incluye 126 en la suma del triángulo, pide que sombree solo los ángulos interiores y siga la línea recta.'
  }
};


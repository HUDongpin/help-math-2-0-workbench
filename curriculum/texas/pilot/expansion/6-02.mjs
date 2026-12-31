export default {
  '6.3C': {
    short:'Trade zero pairs|Forma pares de cero',
    terms:[
      ['Counter|Ficha','A token representing one positive or one negative unit.|Pieza que representa una unidad positiva o una negativa.'],
      ['Zero pair|Par de cero','One positive and one negative counter. Together they have value zero.|Una ficha positiva y una negativa. Juntas valen cero.']
    ],
    cues:[
      'Start with four negative counters. Your job is to take away three positive counters.|Empieza con cuatro fichas negativas. Tu tarea es quitar tres fichas positivas.',
      'Make the counters you need by adding three zero pairs. Count each sign separately.|Agrega tres pares de cero para tener las fichas necesarias. Cuenta por separado las fichas de cada signo.',
      'Remove the three positives. Record the counts and values after each move, then write the subtraction.|Quita las tres positivas. Anota las cantidades y los valores después de cada paso y escribe la resta.'
    ],
    board:[
      ['Move|Paso','Positive counters|Fichas positivas','Negative counters|Fichas negativas','Value|Valor'],
      ['Start|Inicio','0','4','−4'],['Add 3 zero pairs|Agrega 3 pares de cero','?','?','?'],['Remove 3 positives|Quita 3 positivas','?','?','?']
    ],
    build:[['Positives after trading|Positivas tras agregar pares',3],['Negatives after trading|Negativas tras agregar pares',7],['Value with pairs|Valor con pares',-4],['Positives left|Positivas restantes',0],['Negatives left|Negativas restantes',7],['Final value|Valor final',-7]],
    reason:['Which equation matches the change in value?|¿Qué igualdad representa el cambio de valor?', '−4 − 3 = −4 + (−3)','−4 − 3 = −4 + 3','−4 − 3 = 4 − 3','What remains from a zero pair after the positive counter is removed?|¿Qué queda de un par de cero al quitar la ficha positiva?', 'Removing three positives leaves three extra negatives. Subtracting three is equivalent to adding negative three.|Quitar tres positivas deja tres negativas adicionales. Restar tres equivale a sumar menos tres.'],
    warmups:[
      ['A tray holds five positives and eight negatives. What is its value?|Una bandeja tiene cinco fichas positivas y ocho negativas. ¿Cuánto valen en total?', '−3','3','−13','Pair opposite signs until one color runs out.|Empareja signos opuestos hasta agotar un tipo de ficha.', 'Five pairs cancel and three negative counters remain.|Se cancelan cinco pares y quedan tres fichas negativas.'],
      ['Two positives are on the table. How many zero pairs must you add at a minimum to remove five positives?|Hay dos fichas positivas. ¿Cuántos pares de cero debes agregar como mínimo para poder quitar cinco positivas?', '3','5','7','Count the extra positives you need.|Cuenta cuántas positivas faltan.', 'Each pair supplies one positive, so 5 − 2 = 3 pairs suffice.|Cada par aporta una positiva. Bastan 5 − 2 = 3 pares.']
    ],
    checks:[
      ['Starting anew at negative three each time, which results match addition of two and subtraction of two, in that order?|Si empiezas cada vez en menos tres, ¿qué resultados dan sumar dos y restar dos, en ese orden?', '−1, −5','−5, −1','1, 5','Adding positives cancels negatives. To remove positives, add zero pairs first.|Al sumar positivas se cancelan negativas. Para quitar positivas, agrega antes pares de cero.', 'Two cancellations leave −1. Removing two positives after adding two zero pairs leaves −5.|Al cancelar dos pares queda −1. Al quitar dos positivas después de agregar dos pares de cero queda −5.'],
      ['Which results represent two groups of negative three, then negative six shared between two groups?|¿Qué resultados representan dos grupos de menos tres y luego menos seis repartido entre dos grupos?', '−6, −3','6, 3','−3, −6','Distinguish the total from the value in one group.|Distingue el total del valor de un grupo.', 'Six negatives have value −6. In two equal groups, each group has three negatives, worth −3.|Seis negativas valen −6. Al formar dos grupos iguales, cada uno tiene tres negativas y vale −3.']
    ],
    model:'Start with four negative counters. Add three zero pairs. Why is the value still −4? Now remove the three positive counters. What is the new value? Show why −4 − 3 = −7.|Empieza con cuatro fichas negativas. Agrega tres pares de cero. ¿Por qué el valor sigue siendo −4? Ahora quita las tres fichas positivas. ¿Cuál es el nuevo valor? Muestra por qué −4 − 3 = −7.',
    task:'Start with two positive counters. Model subtracting four negative counters using the fewest zero pairs. Draw the moves, write the matching addition and divide the result into three equal groups.|Empieza con dos fichas positivas. Representa la resta de cuatro fichas negativas con la menor cantidad posible de pares de cero. Dibuja los pasos, escribe la suma equivalente y reparte el resultado en tres grupos iguales.',
    fields:[['Zero pairs added|Pares de cero agregados',4],['Value after subtraction|Valor después de restar',6],['Value of each group|Valor de cada grupo',2]],
    why:'Add four pairs, then remove the four negatives. Six positives remain. Thus 2 − (−4) = 2 + 4 = 6 and 6 ÷ 3 = 2.|Agrega cuatro pares y quita las cuatro negativas. Quedan seis positivas. Así, 2 − (−4) = 2 + 4 = 6 y 6 ÷ 3 = 2.',
    rubric:'If the result is −2, ask the learner to point to the sign of each removed counter. Make sure each added pair leaves the starting value intact.|Si obtiene −2, pide que indique el signo de cada ficha retirada. Comprueba que cada par agregado deje intacto el valor inicial.'
  },
  '6.3D': {
    short:'Track the signs|Sigue los signos',
    terms:[
      ['Signed integer|Entero con signo','An integer written with its sign to show its position relative to zero.|Entero escrito con su signo para indicar su posición respecto al cero.'],
      ['Additive inverse|Inverso aditivo','A number that adds to the original number to make zero.|Número que al sumarse al original da cero.']
    ],
    cues:[
      'In a game, work out each score by multiplying and dividing before you combine the results.|En un juego, calcula cada puntuación multiplicando y dividiendo antes de combinar los resultados.',
      'Record the sign with each product and quotient. Two negative factors give a positive product.|Anota el signo de cada producto y cociente. Dos factores negativos dan un producto positivo.',
      'Subtract the quotient from the product in each row. Explain how to subtract a negative number.|Resta el cociente del producto en cada fila. Explica cómo restar un número negativo.'
    ],
    board:[['Play|Jugada','Product|Producto','Quotient|Cociente','Product − quotient|Producto − cociente'],['3 × (−5) − (−12 ÷ 4)','?','?','?'],['(−4) × (−2) − (18 ÷ 3)','?','?','?']],
    build:[['First product|Primer producto',-15],['First quotient|Primer cociente',-3],['First score|Primera puntuación',-12],['Second product|Segundo producto',8],['Second quotient|Segundo cociente',6],['Second score|Segunda puntuación',2]],
    reason:['Why does the first score exceed the first product?|¿Por qué la primera puntuación supera al primer producto?', 'Subtracting −3 adds 3.|Restar −3 equivale a sumar 3.', 'Dividing −12 by 4 gives 3.|Dividir −12 entre 4 da 3.', 'Every subtraction increases a negative number.|Toda resta aumenta un número negativo.', 'Find the opposite of the quotient.|Halla el opuesto del cociente.', 'The quotient is −3, so −15 − (−3) becomes −15 + 3 = −12.|El cociente es −3, así que −15 − (−3) se convierte en −15 + 3 = −12.'],
    warmups:[
      ['What is negative thirty divided by negative five?|¿Cuánto es menos treinta entre menos cinco?', '6','−6','−25','Multiply each possible quotient by negative five.|Multiplica cada posible cociente por menos cinco.', 'Since 6 × (−5) = −30, the quotient is 6.|Como 6 × (−5) = −30, el cociente es 6.'],
      ['Start at negative eight and subtract negative eleven. Where do you land?|Empieza en menos ocho y resta menos once. ¿Adónde llegas?', '3','−19','−3','Replace subtraction with addition of the opposite.|Cambia la resta por la suma del opuesto.', 'Add eleven to negative eight. Eight steps reach zero, then three more reach 3.|Suma once a menos ocho. Con ocho pasos llegas a cero y con tres más a 3.']
    ],
    checks:[
      ['What are the quotient and product before adding them?|¿Cuál es el cociente y cuál es el producto antes de sumarlos?', '−4, −6','4, −6','−4, 6','Compare the signs within each operation separately.|Compara los signos de cada operación por separado.', 'Each pair has different signs. The quotient is −4 and the product is −6.|Cada par tiene signos distintos. El cociente es −4 y el producto es −6.'],
      ['Which finish preserves all the signs?|¿Qué cálculo final respeta todos los signos?', '−10 + 5 = −5','−10 − 5 = −15','10 − 5 = 5','Identify the number being subtracted, including its sign.|Identifica el número que se resta con su signo.', 'Add −4 and −6 to get −10. Subtracting −5 moves five spaces to the right.|Suma −4 y −6 para obtener −10. Al restar −5 avanzas cinco espacios a la derecha.']
    ],
    model:'Have learners cover the final subtraction. Predict the signs of both terms, calculate them, then uncover the subtraction and explain the direction of the move.|Pide que tapen la resta final. Que predigan los signos de ambos términos, los calculen, destapen la resta y expliquen la dirección del movimiento.',
    task:'Evaluate (−36 ÷ −6) + 4 × (−5) − (−9). Write the quotient, product, sum before the last subtraction and final value. Explain the last sign change.|Calcula (−36 ÷ −6) + 4 × (−5) − (−9). Escribe el cociente, el producto, la suma anterior a la última resta y el valor final. Explica el último cambio de signo.',
    fields:[['Quotient|Cociente',6],['Product|Producto',-20],['Sum|Suma',-14],['Final value|Valor final',-5]],
    why:'The quotient is 6 and the product is −20. Their sum is −14. Adding the opposite of −9 gives −14 + 9 = −5.|El cociente es 6 y el producto es −20. Su suma es −14. Al sumar el opuesto de −9 se obtiene −14 + 9 = −5.',
    rubric:'Check the first incorrect sign. For a final answer of −23 after a correct sum, ask which addition would replace subtraction of a negative.|Localiza el primer signo incorrecto. Si llega a −23 tras una suma correcta, pregunta qué suma equivale a restar un número negativo.'
  },
  '6.3B': {
    short:'Stretch or shrink|Amplía o reduce',
    terms:[
      ['Scale factor|Factor de escala','A multiplier that compares a new size with the original size.|Multiplicador que compara una medida nueva con la original.'],
      ['Unit fraction|Fracción unitaria','A fraction with numerator one and a positive whole-number denominator.|Fracción con numerador uno y denominador entero positivo.']
    ],
    cues:[
      'A designer resizes a strip that is twenty centimeters long. Predict each new length compared with the original.|Una diseñadora cambia el tamaño de una tira de veinte centímetros. Predice cómo se compara cada longitud nueva con la original.',
      'One fifth of the strip is four centimeters. Count how many fifths make each new strip.|Un quinto de la tira mide cuatro centímetros. Cuenta cuántos quintos forman cada tira nueva.',
      'Complete the lengths. Explain how the numerator and denominator helped you predict the change.|Completa las longitudes. Explica cómo te ayudaron el numerador y el denominador a predecir el cambio.'
    ],
    board:[['Original (cm)','Scale factor|Factor de escala','New length (cm)|Longitud nueva (cm)'],['20','2/5','?'],['20','5/5','?'],['20','7/5','?']],
    build:[['Two fifths (cm)|Dos quintos (cm)',8],['Five fifths (cm)|Cinco quintos (cm)',20],['Seven fifths (cm)|Siete quintos (cm)',28]],
    reason:['Why does seven fifths produce a longer strip?|¿Por qué el factor de siete quintos produce una tira más larga?', 'It includes one whole strip and two extra fifths.|Incluye una tira entera y dos quintos más.', 'Every multiplication makes a length longer.|Toda multiplicación aumenta la longitud.', 'Every denominator of five means five times as long.|Un denominador de cinco siempre quintuplica la longitud.', 'Compare the number of fifths to the number needed for one whole.|Compara la cantidad de quintos con los que forman un entero.', 'Seven fifths equals five fifths plus two fifths. Those two extra fifths add 8 cm.|Siete quintos equivalen a cinco quintos más dos quintos. Los dos quintos adicionales suman 8 cm.'],
    warmups:[
      ['Which factor leaves a positive length unchanged?|¿Qué factor deja igual una longitud positiva?', '9/9','8/9','10/9','Find the fraction equal to one.|Busca la fracción equivalente a uno.', 'Nine equal ninths make a whole, so the factor is one.|Nueve novenos forman un entero, así que el factor es uno.'],
      ['Without finding the products, which is less than 36?|Sin calcular los productos, ¿cuál es menor que 36?', '36 × 11/12','36 × 12/11','36 × 11/11','Only a positive factor below one will shrink this length.|Solo un factor positivo menor que uno reducirá esta longitud.', 'Eleven twelfths leaves out one twelfth of 36.|Al tomar once doceavos queda fuera un doceavo de 36.']
    ],
    checks:[
      ['Which prediction follows from comparing the factors with one?|¿Qué predicción resulta de comparar los factores con uno?', 'The first is below 12 and the second above 12.|El primero es menor que 12 y el segundo mayor que 12.', 'Both are below 12 because both use fractions.|Ambos son menores que 12 porque usan fracciones.', 'Both are above 12 because both multiply.|Ambos son mayores que 12 porque se multiplica.', 'How many fourths make one whole?|¿Cuántos cuartos forman un entero?', 'Three fourths omits a fourth. Five fourths includes an extra fourth.|A tres cuartos les falta un cuarto para formar el entero. Cinco cuartos incluyen un cuarto más.'],
      ['What are the two products, in order?|¿Cuáles son los dos productos en orden?', '9, 15','8, 16','9, 12','First find one fourth of twelve.|Primero halla un cuarto de doce.', 'One fourth is 3. Three such parts make 9 and five make 15.|Un cuarto vale 3. Tres partes así dan 9 y cinco dan 15.']
    ],
    model:'Mark five equal sections on a 20 cm strip. Ask learners to predict before measuring. Add two more sections and compare the drawing with 20 times seven fifths.|Marca cinco secciones iguales en una tira de 20 cm. Pide predicciones antes de medir. Agrega dos secciones y compara el dibujo con 20 por siete quintos.',
    task:'Two posters start at a width of 32 inches. Scale the first by five eighths and the second by eleven eighths. Predict the changes on paper. Give both new widths and their difference.|Dos carteles miden inicialmente 32 pulgadas de ancho. Aplica un factor de cinco octavos al primero y de once octavos al segundo. Predice los cambios por escrito. Da ambos anchos nuevos y su diferencia.',
    fields:[['First width (inches)|Primer ancho (pulgadas)',20],['Second width (inches)|Segundo ancho (pulgadas)',44],['Difference (inches)|Diferencia (pulgadas)',24]],
    why:'Five eighths shrinks and eleven eighths enlarges. Each eighth is 4 inches, giving widths of 20 and 44 inches, a difference of 24 inches.|El factor de cinco octavos reduce y el de once octavos amplía. Cada octavo mide 4 pulgadas. Los anchos son 20 y 44 pulgadas y la diferencia es 24 pulgadas.',
    rubric:'Look for a prediction made by comparing each factor with 1. If both widths are smaller, ask the learner to build eleven eighths from eight eighths and three more.|Busca una predicción basada en comparar cada factor con 1. Si ambos anchos son menores, pide que forme once octavos con ocho octavos y tres más.'
  },
  '6.3A': {
    short:'Make the divisor one|Convierte el divisor en uno',
    terms:[
      ['Reciprocal|Recíproco','A number that multiplies another number to give one. Zero has no reciprocal.|Número que al multiplicarse por otro da uno. El cero no tiene recíproco.'],
      ['Quotient|Cociente','The result of dividing one number by a nonzero number.|Resultado de dividir un número entre otro distinto de cero.']
    ],
    cues:[
      'How many servings, including partial servings, are in three liters of juice? Try two sizes.|¿Cuántas porciones, incluso las parciales, hay en tres litros de jugo? Prueba con dos tamaños.',
      'For each size, find the number of servings in one liter. Multiply the total liters by that reciprocal.|Para cada tamaño, halla cuántas porciones hay en un litro. Multiplica los litros totales por ese recíproco.',
      'Complete the table. Show how multiplying both amounts by the same factor turns the divisor into one.|Completa la tabla. Muestra cómo multiplicar ambas cantidades por el mismo factor convierte el divisor en uno.'
    ],
    board:[['Liters|Litros','Liters per serving|Litros por porción','Servings per liter|Porciones por litro','Servings|Porciones'],['3','1/2','?','?'],['3','2/5','?','?']],
    build:[['Half-liter servings per liter|Porciones de medio litro por litro',2],['Total half-liter servings|Total de porciones de medio litro',6],['Two-fifths servings per liter|Porciones de dos quintos por litro',2.5],['Total two-fifths servings|Total de porciones de dos quintos',7.5]],
    reason:['Why can three divided by two fifths be written as three times five halves?|¿Por qué se puede escribir tres entre dos quintos como tres por cinco medios?', 'Scaling both numbers by 5/2 makes the divisor 1.|Multiplicar ambos números por 5/2 convierte el divisor en 1.', 'Only the dividend changes.|Solo cambia el dividendo.', 'The divisor equals its own reciprocal.|El divisor es igual a su recíproco.', 'Look at the product of the serving size and the servings per liter.|Observa el producto del tamaño de la porción por las porciones por litro.', 'The ratio stays the same because both quantities scale together. The new division is 7.5 ÷ 1.|La razón se conserva al aplicar el mismo factor a ambas cantidades. La nueva división es 7.5 ÷ 1.'],
    warmups:[
      ['Which number is the reciprocal of two sevenths?|¿Qué número es el recíproco de dos séptimos?', '7/2','−2/7','5/7','Multiply each choice by two sevenths. Which product is one?|Multiplica cada opción por dos séptimos. ¿Qué producto da uno?', 'A reciprocal gives a product of 1. Here, 2/7 × 7/2 = 14/14 = 1. Multiplying 2/7 by −2/7 gives −4/49 and by 5/7 gives 10/49.|Al multiplicar por el recíproco se obtiene 1. Aquí, 2/7 × 7/2 = 14/14 = 1. Multiplicar 2/7 por −2/7 da −4/49 y por 5/7 da 10/49.'],
      ['How many quarter-meter pieces fit in two meters?|¿Cuántos pedazos de un cuarto de metro caben en dos metros?', '8','0.5','2.25','Mark fourths along each meter.|Marca cuartos en cada metro.', 'Each meter gives four pieces. Two meters give 2 × 4 = 8 pieces.|Cada metro da cuatro pedazos. Dos metros dan 2 × 4 = 8 pedazos.']
    ],
    checks:[
      ['Which multiplication gives the same quotient?|¿Qué multiplicación da el mismo cociente?', '3/4 × 5/2 = 15/8','4/3 × 2/5 = 8/15','3/4 × 2/5 = 3/10','Identify the number after the division sign.|Identifica el número que sigue al signo de división.', 'Multiplying the dividend and divisor by 5/2 gives (15/8) ÷ 1, so the quotient is 15/8.|Multiplicar el dividendo y el divisor por 5/2 da (15/8) ÷ 1. Por eso el cociente es 15/8.'],
      ['Why would the method fail with a divisor of zero?|¿Por qué fallaría el método con un divisor igual a cero?', 'Zero times any number is zero, never one.|Cero por cualquier número da cero, nunca uno.', 'Zero is its own reciprocal.|Cero es su propio recíproco.', 'The dividend must always be zero.|El dividendo siempre debe ser cero.', 'Ask what product defines a reciprocal.|Recuerda qué producto define un recíproco.', 'No multiplier turns zero into one. Division by zero has no defined value.|Ningún factor convierte el cero en uno. La división entre cero no está definida.']
    ],
    model:'Mark fifths on three one-liter drawings. Circle pairs of fifths. Ask how the last fifth represents half a serving and why 7.5 counts partial servings.|Marca quintos en tres dibujos de un litro. Rodea pares de quintos. Pregunta por qué el último quinto representa media porción y por qué 7.5 incluye parte de una porción.',
    task:'A craft uses three eighths of a meter per bow. You have two and one fourth meters. Write a reciprocal multiplication, enter the reciprocal as a fraction in lowest terms and find the number of bows.|Cada moño usa tres octavos de metro. Tienes dos metros y un cuarto. Escribe una multiplicación por el recíproco, anota el recíproco como fracción simplificada y halla el número de moños.',
    fields:[['Reciprocal numerator|Numerador del recíproco',8],['Reciprocal denominator|Denominador del recíproco',3],['Bows|Moños',6]],
    why:'The reciprocal of 3/8 is 8/3. The length gives 9/4 × 8/3 = 6 bows. Check that six lengths of 3/8 meter make 18/8 = 2.25 meters.|El recíproco de 3/8 es 8/3. La longitud da 9/4 × 8/3 = 6 moños. Se comprueba con seis tramos de 3/8 de metro, o sea, 18/8 = 2.25 metros.',
    rubric:'Have the learner identify the length for one bow. If both fractions were inverted, ask which quantity needs to become one.|Pide que identifique la longitud para un moño. Si invirtió ambas fracciones, pregunta cuál cantidad debe convertirse en uno.'
  },
  '6.3E': {
    short:'Mix and portion|Mezcla y reparte',
    terms:[
      ['Product|Producto','The result of multiplying two or more factors.|Resultado de multiplicar dos o más factores.'],
      ['Equivalent forms|Formas equivalentes','Different ways to write the same number, such as 0.25 and 1/4.|Maneras distintas de escribir un mismo número, como 0.25 y 1/4.']
    ],
    cues:[
      'A kitchen uses only part of a bag of oats. First find the mass used in kilograms.|En una cocina se usa solo una parte de una bolsa de avena. Primero calcula la masa usada en kilogramos.',
      'Multiply the bag mass by the fraction used. Then divide that result by the mass in one portion.|Multiplica la masa de la bolsa por la fracción usada. Luego divide ese resultado entre la masa de una porción.',
      'Finish both recipes. Check each answer by rebuilding the mass used from equal portions.|Completa las dos recetas. Comprueba cada resultado reconstruyendo la masa usada con porciones iguales.'
    ],
    board:[['Bag (kg)|Bolsa (kg)','Fraction used|Fracción usada','Used (kg)|Uso (kg)','kg per portion|kg por porción','Portions|Porciones'],['2.4','3/4','?','0.3','?'],['1.6','5/8','?','0.25','?']],
    build:[['First mass used (kg)|Primera masa usada (kg)',1.8],['First portion count|Primera cantidad de porciones',6],['Second mass used (kg)|Segunda masa usada (kg)',1],['Second portion count|Segunda cantidad de porciones',4]],
    reason:['Why does the second bag give four portions?|¿Por qué la segunda bolsa da cuatro porciones?', 'Five eighths of 1.6 kg is 1 kg, enough for four quarters of a kilogram.|Cinco octavos de 1.6 kg equivalen a 1 kg, que da cuatro cuartos de kilogramo.', 'A quarter of 1.6 kg equals 4 kg.|Un cuarto de 1.6 kg equivale a 4 kg.', 'Dividing by 0.25 always gives 4.|Dividir entre 0.25 siempre da 4.', 'Find one eighth of the bag before counting portions.|Halla un octavo de la bolsa antes de contar porciones.', 'Each eighth is 0.2 kg. Five give 1 kg and 1 ÷ 0.25 = 4.|Cada octavo equivale a 0.2 kg. Cinco dan 1 kg y 1 ÷ 0.25 = 4.'],
    warmups:[
      ['What is two thirds of 1.2 liters?|¿Cuánto son dos tercios de 1.2 litros?', '0.8 L','0.4 L','1.8 L','Find one third and double it.|Calcula un tercio y duplícalo.', 'One third is 0.4 L, so two thirds is 0.8 L.|Un tercio equivale a 0.4 L y dos tercios equivalen a 0.8 L.'],
      ['Which quotient counts 0.2-meter strips in 1.4 meters?|¿Qué cociente cuenta las tiras de 0.2 metros que caben en 1.4 metros?', '1.4 ÷ 0.2 = 7','1.4 ÷ 2 = 0.7','14 ÷ 0.2 = 70','Express both lengths in tenths of a meter.|Expresa ambas longitudes en décimos de metro.', 'Fourteen tenths split into groups of two tenths make seven groups.|Catorce décimos divididos en grupos de dos décimos dan siete grupos.']
    ],
    checks:[
      ['Which decimal calculation gives the product?|¿Qué cálculo decimal da el producto?', '1.5 × 0.8 = 1.2','1.5 × 0.45 = 0.675','1.5 × 1.25 = 1.875','Express four fifths in tenths.|Expresa cuatro quintos en décimos.', 'Four fifths equals eight tenths, so 15 tenths times 8 tenths gives 120 hundredths.|Cuatro quintos equivalen a ocho décimos. Quince décimos por ocho décimos dan 120 centésimos.'],
      ['How can you divide nine tenths by three fourths using whole numbers?|¿Cómo puedes dividir nueve décimos entre tres cuartos usando enteros positivos?', '90 ÷ 75 = 1.2','9 ÷ 75 = 0.12','90 ÷ 3 = 30','Express both quantities in hundredths.|Expresa ambas cantidades en centésimos.', 'The division 0.90 ÷ 0.75 becomes 90 ÷ 75 when both numbers are multiplied by 100.|La división 0.90 ÷ 0.75 se convierte en 90 ÷ 75 al multiplicar ambos números por 100.']
    ],
    model:'Draw a 2.4 kg bar split into fourths. Shade three parts, then mark 0.3 kg groups within the shading. Ask which amount is divided at the second step.|Dibuja una barra de 2.4 kg en cuartos. Sombrea tres partes y marca grupos de 0.3 kg en la zona sombreada. Pregunta qué cantidad se divide en el segundo paso.',
    task:'A club uses five sixths of 3.6 liters of paint. It fills jars with 0.375 liter each using that amount. Find liters used, full jars and liters left in the original can. Show a check.|Un club usa cinco sextos de 3.6 litros de pintura. Con esa cantidad llena frascos de 0.375 litros cada uno. Halla los litros usados, los frascos llenos y los litros que quedan en la lata original. Muestra una comprobación.',
    fields:[['Liters used|Litros usados',3],['Full jars|Frascos llenos',8],['Liters left in can|Litros en la lata',0.6]],
    why:'Each sixth is 0.6 L, so five sixths is 3 L. Since 3 ÷ 0.375 = 8, eight jars use 3 L. The can holds the remaining 0.6 L.|Cada sexto equivale a 0.6 L. Cinco sextos dan 3 L. Como 3 ÷ 0.375 = 8, ocho frascos usan 3 L. Quedan 0.6 L en la lata.',
    rubric:'If the jar count uses the whole can, ask which amount was set aside. Check that filled jars and unused paint account for all 3.6 liters.|Si calcula los frascos con toda la lata, pregunta qué cantidad quedó aparte. Comprueba que los frascos y la pintura restante sumen 3.6 litros.'
  }
};

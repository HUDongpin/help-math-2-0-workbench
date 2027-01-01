export default {
  '8.2A': {
    short:'Nest the number sets|Anida conjuntos',
    terms:[
      ['Rational number|Número racional','A number that can be written as a ratio of two integers with a nonzero denominator.|Número que puede escribirse como cociente de dos enteros con denominador distinto de cero.'],
      ['Irrational number|Número irracional','A real number that cannot be expressed as a ratio of two integers.|Número real que no puede expresarse como cociente de dos enteros.']
    ],
    cues:[
      'Draw a box for all real numbers. Split it into rational and irrational regions.|Dibuja un recuadro para todos los números reales. Sepáralo en dos regiones, racionales e irracionales.',
      'Inside the rational side, draw an integer box. Nest the whole numbers inside it, including zero.|En la región racional, dibuja un recuadro para los enteros. Dentro coloca los enteros no negativos, incluido el cero.',
      'Place negative six, zero, four, one half, the square root of five and pi. Count all members of each set, including its smaller boxes.|Coloca menos seis, cero, cuatro, un medio, la raíz cuadrada de cinco y pi. Cuenta todos los miembros de cada conjunto, incluidos los recuadros interiores.'
    ],
    board:[['Larger set|Conjunto mayor','Group|Grupo','Count|Cantidad'],['Real|Reales','−6, 0, 4, 1/2, √5, π','6'],['Real|Reales','Rational|Racionales','?'],['Rational|Racionales','Integers|Enteros','?'],['Integers|Enteros','Whole|Enteros no negativos','?'],['Real|Reales','Irrational|Irracionales','?']],
    build:[['Rational count|Cantidad de racionales',4],['Integer count|Cantidad de enteros',3],['Whole count|Enteros no negativos',2],['Irrational count|Cantidad de irracionales',2]],
    reason:['Why does negative six count as both integer and rational?|¿Por qué se cuenta menos seis como entero y racional?','It is an integer and equals −6/1.|Es un entero y equivale a −6/1.','All negative numbers are integers.|Todos los números negativos son enteros.','All rational numbers are integers.|Todos los números racionales son enteros.','Try a denominator of 1.|Prueba un denominador de 1.','Every integer is a ratio with denominator 1. A fraction such as 1/2 is rational but lies outside the integers.|Todo entero es una razón con denominador 1. Una fracción como 1/2 es racional pero queda fuera de los enteros.'],
    warmups:[
      ['Which of these is irrational?|¿Cuál de estos números es irracional?','√7','√9','−1/7','Check for a perfect square under the radical.|Busca un cuadrado perfecto bajo el radical.','Seven is a positive integer that is not a perfect square, so √7 is irrational. √9 equals 3.|Siete es un entero positivo que no es cuadrado perfecto, por lo que √7 es irracional. √9 equivale a 3.'],
      ['Which group contains all whole numbers and their opposites?|¿Qué grupo incluye todos los enteros no negativos y sus opuestos?','Integers|Enteros','Positive integers|Enteros positivos','Irrationals|Irracionales','Test whether −2, 0 and 2 all fit.|Prueba si caben −2, 0 y 2.','Integers extend in both directions from zero in steps of one.|Los enteros se extienden desde cero en ambos sentidos en pasos de uno.']
    ],
    checks:[
      ['Where should zero, negative four and two fifths go in the smallest listed regions?|¿Dónde van cero, menos cuatro y dos quintos en las menores regiones indicadas?','Whole, integer outside whole, rational outside integer|Entero no negativo, entero negativo, racional no entero','Irrational, whole, integer|Irracional, entero no negativo, entero','Whole, rational outside integer, integer|Entero no negativo, racional no entero, entero','Start with the innermost region and move outward only as needed.|Empieza en la región más interna y sal solo lo necesario.','Zero is whole. Negative four is an integer below zero. Two fifths is a noninteger ratio.|Cero es entero no negativo. Menos cuatro es entero negativo. Dos quintos es una razón no entera.'],
      ['Where do pi and the square root of three belong?|¿Dónde se colocan pi y la raíz cuadrada de tres?','Inside the reals, outside the rationals|Dentro de los reales, fuera de los racionales','Outside the real numbers|Fuera de los números reales','Inside the rational region|Dentro de la región racional','An approximation can be rational even if the original value is irrational.|Una aproximación puede ser racional aunque el valor original sea irracional.','Both numbers are real and irrational. A rounded decimal gives only an approximation to either.|Ambos números son reales e irracionales. Un decimal redondeado solo aproxima cada uno.']
    ],
    model:'Make nested paper frames. Place zero in the smallest frame and trace every frame containing it. Ask whether the irrational region overlaps the rational frame.|Haz marcos de papel anidados. Coloca el cero en el más pequeño y recorre cada marco que lo contiene. Pregunta si la región irracional se superpone al marco racional.',
    task:'Diagram these six real numbers on paper. Use negative three, zero, eight, three fourths, the square root of sixteen and the square root of two. Count each set including all its subsets. Explain both roots.|Representa en un diagrama estos seis números reales. Usa menos tres, cero, ocho, tres cuartos, la raíz cuadrada de dieciséis y la raíz cuadrada de dos. Cuenta cada conjunto con todos sus subconjuntos. Explica las dos raíces.',
    fields:[['Whole numbers|Enteros no negativos',3],['Integers|Enteros',4],['Rational numbers|Racionales',5],['Irrational numbers|Irracionales',1]],
    why:'√16 = 4 joins 0 and 8 as whole numbers. Include −3 for four integers, then 3/4 for five rationals. Only √2 is irrational.|√16 = 4 se une a 0 y 8 como enteros no negativos. Incluye −3 para tener cuatro enteros y luego 3/4 para cinco racionales. Solo √2 es irracional.',
    rubric:'If both roots were placed outside the rationals, ask which one simplifies to an integer. Check that whole numbers also count as integers.|Si coloca ambas raíces fuera de los racionales, pregunta cuál se simplifica a un entero. Verifica que también cuente los enteros no negativos entre los enteros.'
  },
  '8.2B': {
    short:'Bracket a root|Acota una raíz',
    terms:[
      ['Square root|Raíz cuadrada','A number whose square gives the original value. The square root symbol selects the nonnegative root.|Número cuyo cuadrado da el valor original. El símbolo de raíz cuadrada indica la raíz no negativa.'],
      ['Approximation|Aproximación','A nearby value used to represent a number to a chosen precision.|Valor cercano que representa un número con la precisión elegida.']
    ],
    cues:[
      'Mark the square root of fifty on a number line between seven and eight.|Marca la raíz cuadrada de cincuenta en una recta numérica entre siete y ocho.',
      'Square each positive candidate to see whether the root lies to its left or right.|Eleva al cuadrado cada candidato positivo para ver si la raíz queda a su izquierda o a su derecha.',
      'Test the midpoint between seven and seven point one. Which tenth is closer?|Prueba el punto medio entre siete y siete punto uno. ¿Qué décima queda más cerca?'
    ],
    board:[['Candidate|Candidato','Square|Cuadrado'],['7','49'],['7.05','?'],['7.1','?'],['8','64']],
    build:[['Square of 7.05|Cuadrado de 7.05',49.7025],['Square of 7.1|Cuadrado de 7.1',50.41]],
    reason:['Where should the root be marked to the nearest tenth?|¿Dónde se debe marcar la raíz a la décima más cercana?','7.1','7.0','7.2','Compare 50 to the square of the midpoint.|Compara 50 con el cuadrado del punto medio.','7.05² < 50 < 7.1² places the root above the midpoint, closer to 7.1.|7.05² < 50 < 7.1² sitúa la raíz por encima del punto medio, más cerca de 7.1.'],
    warmups:[
      ['Between which consecutive integers is the square root of one hundred thirty?|¿Entre qué enteros consecutivos está la raíz cuadrada de ciento treinta?','11 and 12|11 y 12','10 and 11|10 y 11','12 and 13|12 y 13','Find perfect squares just below and above 130.|Busca los cuadrados perfectos justo por debajo y por encima de 130.','11² = 121 and 12² = 144 place the root between 11 and 12.|11² = 121 y 12² = 144 sitúan la raíz entre 11 y 12.'],
      ['Which decimal places pi to the nearest tenth?|¿Qué decimal ubica pi a la décima más cercana?','3.1','3.2','3.0','Compare 3.14159 with the midpoint of the two neighboring tenths.|Compara 3.14159 con el punto medio de las dos décimas vecinas.','Pi is above 3.1 and below 3.15, so it rounds to 3.1.|Pi es mayor que 3.1 y menor que 3.15, así que se redondea a 3.1.']
    ],
    checks:[
      ['What labels belong on the number line for pi and the square root of twenty, in that order?|¿Qué etiquetas corresponden a pi y a la raíz cuadrada de veinte, en ese orden?','3.14, 4.47','3.14, 4.48','3.15, 4.47','Keep the hundredths and inspect the thousandths.|Conserva las centésimas y revisa las milésimas.','Pi is about 3.14159 and √20 is about 4.47214. Mark 3.14 and 4.47.|Pi vale aproximadamente 3.14159 y √20 vale aproximadamente 4.47214. Marca 3.14 y 4.47.'],
      ['Which check proves the rounding of the square root?|¿Qué comprobación demuestra el redondeo de la raíz?','4.47² < 20 < 4.475²','4.475² < 20 < 4.48²','4.48² < 20 < 4.49²','Use the midpoint between 4.47 and 4.48.|Usa el punto medio entre 4.47 y 4.48.','4.47² = 19.9809 and 4.475² = 20.025625. The root falls below the rounding midpoint.|4.47² = 19.9809 y 4.475² = 20.025625. La raíz queda por debajo del punto medio de redondeo.']
    ],
    model:'Enlarge the interval from 7 to 7.1. Mark its midpoint before using a calculator. Ask whether squaring preserves the order for these positive numbers.|Amplía el intervalo de 7 a 7.1. Marca su punto medio antes de usar la calculadora. Pregunta si elevar al cuadrado conserva el orden de estos números positivos.',
    task:'On a number line from 9 to 11, locate the square root of 110. Give its neighboring integers and its value rounded to hundredths. Use a calculator to square the rounding midpoint and explain your choice.|En una recta de 9 a 11 ubica la raíz cuadrada de 110. Da los enteros vecinos y el valor redondeado a centésimas. Usa una calculadora para elevar al cuadrado el punto medio de redondeo y explica tu elección.',
    fields:[['Lower integer|Entero inferior',10],['Upper integer|Entero superior',11],['Nearest hundredth|Centésima más cercana',10.49]],
    why:'100 < 110 < 121. Since 10.485² = 109.935225 and 10.49² = 110.0401, the root is above the midpoint and rounds to 10.49.|100 < 110 < 121. Como 10.485² = 109.935225 y 10.49² = 110.0401, la raíz supera el punto medio y se redondea a 10.49.',
    rubric:'Ask the learner to mark 10.48 and 10.49 on a magnified interval. Check which side of the midpoint contains the root.|Pide que marque 10.48 y 10.49 en un intervalo ampliado. Comprueba en qué lado del punto medio queda la raíz.'
  },
  '8.2D': {
    short:'Order close values|Ordena valores cercanos',
    terms:[
      ['Ascending order|Orden ascendente','Listing values from least to greatest.|Lista de valores de menor a mayor.'],
      ['Precision|Precisión','The level of detail used when expressing a value.|Grado de detalle con que se expresa un valor.']
    ],
    cues:[
      'Mark three positions left of zero. Use negative nine fourths, the negative square root of five, and negative two point two.|Marca tres posiciones a la izquierda del cero. Usa menos nueve cuartos, menos la raíz cuadrada de cinco y menos dos punto dos.',
      'Use a calculator to express each position to the nearest hundredth. Keep every negative sign.|Usa una calculadora para expresar cada posición a la centésima más cercana. Conserva cada signo negativo.',
      'Read your number line from left to right. Which marker is farthest from zero?|Lee la recta numérica de izquierda a derecha. ¿Qué marca está más lejos del cero?'
    ],
    board:[['Marker|Marca','Position|Posición','Nearest hundredth|Centésima más cercana'],['A','−9/4','?'],['B','−√5','?'],['C','−2.2','?']],
    build:[['Position A|Posición A',-2.25],['Position B|Posición B',-2.24],['Position C|Posición C',-2.2]],
    reason:['What is the order from left to right?|¿Cuál es el orden de izquierda a derecha?','A, B, C','C, B, A','B, A, C','For negatives, greater distance from zero means a smaller number.|Para números negativos, una distancia mayor al cero indica un número menor.','−2.25 < −√5 < −2.2 because √5 is approximately 2.236. A is farthest left.|−2.25 < −√5 < −2.2 porque √5 vale aproximadamente 2.236. A queda más a la izquierda.'],
    warmups:[
      ['Which is larger, three fourths or seven tenths?|¿Qué es mayor, tres cuartos o siete décimos?','3/4','7/10','They are equal.|Son iguales.','Compare both in hundredths.|Compara ambos en centésimas.','75 hundredths exceed 70 hundredths.|75 centésimas superan a 70 centésimas.'],
      ['Which value exceeds two but is less than two and a half?|¿Qué número está entre dos y dos y medio?','√6','√7','√3','Square the endpoints of the interval.|Eleva al cuadrado los extremos del intervalo.','4 < 6 < 6.25, so 2 < √6 < 2.5.|Como 4 < 6 < 6.25, se cumple 2 < √6 < 2.5.']
    ],
    checks:[
      ['What is the order of cord lengths from shortest to longest?|¿Cuál es el orden de las longitudes de menor a mayor?','3.1 < π < √10 < 16/5','3.1 < √10 < π < 16/5','π < 3.1 < 16/5 < √10','Compare the fraction as a decimal and keep three decimal places for the middle pair.|Expresa la fracción como decimal y conserva tres decimales para el par central.','The approximate list in meters is 3.100, 3.142, 3.162, 3.200.|La lista aproximada en metros es 3.100, 3.142, 3.162, 3.200.'],
      ['Which estimates distinguish the two middle lengths to the nearest thousandth?|¿Qué estimaciones distinguen las dos longitudes centrales al milésimo más cercano?','π ≈ 3.142, √10 ≈ 3.162','π ≈ 3.162, √10 ≈ 3.142','π ≈ 3.141, √10 ≈ 3.163','Use the fourth digit after the decimal point to round.|Usa la cuarta cifra decimal para redondear.','Pi is about 3.14159 and √10 is about 3.16228. Their thousandths approximations differ by 0.020 meter.|Pi vale cerca de 3.14159 y √10 cerca de 3.16228. Sus aproximaciones a milésimos difieren en 0.020 metros.']
    ],
    model:'Zoom into the interval from −2.3 to −2.2. Ask how moving away from zero changes the order on this side and whether tenths alone separate all three values.|Amplía el intervalo de −2.3 a −2.2. Pregunta cómo cambia el orden al alejarse del cero en este lado y si las décimas bastan para distinguir los tres valores.',
    task:'The lengths of three rods, in meters, are 3.43, the square root of 12, and seven halves. Order the lengths on paper using their original forms. Report the three lengths in increasing order rounded to hundredths.|Tres varillas miden, en metros, 3.43, la raíz cuadrada de 12 y 7 medios. Ordénalas en papel con sus expresiones originales. Anota las tres longitudes en orden creciente redondeadas a centésimas.',
    fields:[['Shortest (m)|Menor (m)',3.43],['Middle (m)|Intermedia (m)',3.46],['Longest (m)|Mayor (m)',3.5]],
    why:'√12 is about 3.4641, while 7/2 = 3.50. Therefore 3.43 < √12 < 7/2 and the rounded lengths are 3.43, 3.46 and 3.50 meters.|√12 vale aproximadamente 3.4641 y 7/2 = 3.50. Por tanto, 3.43 < √12 < 7/2 y las longitudes redondeadas son 3.43, 3.46 y 3.50 metros.',
    rubric:'If two lengths appear equal, ask for another decimal place. Check that the original radical stays in the written ordering.|Si dos longitudes parecen iguales, pide otra cifra decimal. Comprueba que se conserve el radical original en el orden escrito.'
  },
  '8.2C': {
    short:'Move the decimal|Mueve el punto decimal',
    terms:[
      ['Scientific notation|Notación científica','For a positive number, a product of a factor from 1 up to but excluding 10 and an integer power of ten.|Para un número positivo, producto de un factor desde 1 hasta antes de 10 y una potencia de diez con exponente entero.'],
      ['Exponent|Exponente','The power on ten that tells how many factors of ten to multiply or divide by.|Potencia indicada sobre el diez que señala cuántos factores de diez se usan para multiplicar o dividir.']
    ],
    cues:[
      'Compare two measurements in meters, thirty-two thousand and zero point zero zero zero three two.|Compara dos medidas en metros, treinta y dos mil y cero punto cero cero cero tres dos.',
      'Use a factor that is at least one and less than ten. Multiply it by a power of ten to check that you get the original value.|Escribe cada una como un factor desde uno hasta antes de diez por una potencia de diez. Reconstruye el valor original para comprobar el signo del exponente.',
      'Complete both directions of the conversion. What does a negative exponent do to a positive factor?|Completa la conversión en ambos sentidos. ¿Qué hace un exponente negativo a un factor positivo?'
    ],
    board:[['Decimal|Decimal','Factor|Factor','Exponent of 10|Exponente de 10'],['32000','3.2','?'],['0.00032','3.2','?'],['?','6.7','−3'],['?','1.05','5']],
    build:[['Exponent for 32000|Exponente para 32000',4],['Exponent for 0.00032|Exponente para 0.00032',-4],['Decimal for 6.7 × 10⁻³|Decimal de 6.7 × 10⁻³',0.0067],['Decimal for 1.05 × 10⁵|Decimal de 1.05 × 10⁵',105000]],
    reason:['How can equal factors represent such different measurements?|¿Cómo pueden factores iguales representar medidas tan distintas?','The exponents multiply or divide by 10000.|Los exponentes indican multiplicar o dividir entre 10000.','The smaller measurement must be negative.|La medida menor debe ser negativa.','Only the sign of the factor changes.|Solo cambia el signo del factor.','Start at 3.2 and move four places in each direction.|Empieza en 3.2 y avanza cuatro lugares en cada dirección.','3.2 × 10⁴ multiplies by 10000, while 3.2 × 10⁻⁴ divides by 10000. Both results are positive.|3.2 × 10⁴ multiplica por 10000 y 3.2 × 10⁻⁴ divide entre 10000. Ambos resultados son positivos.'],
    warmups:[
      ['Which is in standard scientific notation for sixty-five thousand?|¿Qué opción expresa sesenta y cinco mil en notación científica normalizada?','6.5 × 10⁴','65 × 10³','0.65 × 10⁵','Check the size of the first factor.|Revisa el tamaño del primer factor.','All three products have the same value, but only 6.5 lies from 1 up to 10, excluding 10.|Los tres productos tienen el mismo valor, pero solo 6.5 está entre 1 y 10 sin incluir 10.'],
      ['What is nine times ten to the negative second power?|¿Cuánto es nueve por diez elevado a menos dos?','0.09','−900','0.009','Divide by ten twice.|Divide entre diez dos veces.','9 ÷ 100 = 0.09, still positive.|9 ÷ 100 = 0.09, que sigue siendo positivo.']
    ],
    checks:[
      ['Which notation represents the small decimal, and why?|¿Qué notación representa el decimal pequeño y por qué?','7.2 × 10⁻⁵, divide by 100000|7.2 × 10⁻⁵, dividir entre 100000','7.2 × 10⁵, multiply by 100000|7.2 × 10⁵, multiplicar por 100000','7.2 × 10⁻⁴, divide by 10000|7.2 × 10⁻⁴, dividir entre 10000','Count positions from the decimal point in 7.2.|Cuenta posiciones desde el punto decimal de 7.2.','Moving five places left turns 7.2 into 0.000072, so the exponent is −5.|Mover el punto cinco lugares a la izquierda convierte 7.2 en 0.000072. El exponente es −5.'],
      ['What is the second value in ordinary notation?|¿Cuál es el segundo valor en notación decimal ordinaria?','5,040,000','504,000','5,400,000','Preserve the zero between 5 and 4.|Conserva el cero entre 5 y 4.','5.04 times one million is 5,040,000. The 4 is in the ten-thousands place.|5.04 por un millón es 5,040,000. El 4 está en las decenas de millar.']
    ],
    model:'Write 3.2 on a place-value chart. Move the digits four places left and then return to the start before moving four places right. Ask which product is less than one.|Escribe 3.2 en una tabla de valor de posición. Mueve las cifras cuatro lugares a la izquierda y vuelve al inicio antes de moverlas cuatro lugares a la derecha. Pregunta qué producto es menor que uno.',
    task:'Express 0.000508 in scientific notation. Then write 8.03 times ten to the seventh power in ordinary decimal form without grouping commas. Show both conversions on a place-value chart.|Expresa 0.000508 en notación científica. Luego escribe 8.03 por diez elevado a siete en forma decimal ordinaria sin comas de agrupación. Muestra ambas conversiones en una tabla de valor de posición.',
    fields:[['First factor|Primer factor',5.08],['Exponent|Exponente',-4],['Second value in decimal form|Segundo valor en forma decimal',80300000]],
    why:'5.08 divided by 10000 is 0.000508, giving 5.08 × 10⁻⁴. Moving the decimal in 8.03 seven places right gives 80300000.|5.08 dividido entre 10000 da 0.000508, de modo que se escribe 5.08 × 10⁻⁴. Mover el punto de 8.03 siete lugares a la derecha da 80300000.',
    rubric:'If either zero inside a factor is dropped, ask the learner to name the place occupied by each nonzero digit before and after the move.|Si omite algún cero interior, pide que nombre la posición de cada cifra distinta de cero antes y después del cambio.'
  }
};


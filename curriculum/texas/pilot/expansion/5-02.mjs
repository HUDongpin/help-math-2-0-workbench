export default {
  '5.3B': {
    short:'Line up partial products|Alinea productos parciales',
    terms:[
      ['Partial product|Producto parcial','A product made with one part of a factor, such as its tens.|Producto que se obtiene al usar una parte de un factor, como sus decenas.'],
      ['Regroup|Reagrupar','Trade ten of one place for one of the next larger place, keeping the same amount.|Cambiar diez unidades de una posición por una de la posición mayor siguiente, sin cambiar la cantidad.']
    ],
    cues:[
      'A printer makes thirty-six bundles with two hundred forty-eight flyers each. Write the multiplication vertically.|Una imprenta prepara treinta y seis paquetes de doscientos cuarenta y ocho volantes cada uno. Escribe la multiplicación en vertical.',
      'Start with the six ones. Multiply from right to left and regroup. The three in the next row stands for three tens.|Empieza con las seis unidades. Multiplica de derecha a izquierda y reagrupa. El tres de la siguiente fila representa tres decenas.',
      'Find both partial products and add them. Why must the row for the tens end in zero?|Halla ambos productos parciales y súmalos. ¿Por qué debe terminar en cero la fila de las decenas?'
    ],
    board:[
      ['Row|Fila','Bundles|Paquetes','Flyers per bundle|Volantes por paquete','Flyers|Volantes'],
      ['Ones|Unidades','6','248','?'],['Tens|Decenas','30','248','?'],['Total','36','248','?']
    ],
    build:[['Product for 6 ones|Producto de 6 unidades',1488],['Product for 3 tens|Producto de 3 decenas',7440],['Flyers in 36 bundles|Volantes en 36 paquetes',8928]],
    reason:['Why does the second row represent seven thousand four hundred forty flyers?|¿Por qué representa la segunda fila siete mil cuatrocientos cuarenta volantes?',
      '248 × 3 tens gives 744 tens.|248 × 3 decenas da 744 decenas.',
      'The tens row counts just 3 bundles.|La fila de las decenas cuenta solo 3 paquetes.',
      'We always add 10 to a partial product.|Siempre se suma 10 a un producto parcial.',
      'Compare the numbers of bundles represented by three and thirty.|Compara las cantidades de paquetes que representan tres y treinta.',
      'Thirty bundles are ten times as many as three. Multiply 744 by 10 to get 7,440.|Treinta paquetes son diez veces la cantidad de tres paquetes. Multiplica 744 por 10 para obtener 7,440.'],
    warmups:[
      ['When multiplying 137 by 5, the first step gives 35 ones. What goes in the ones place, and how many tens are carried?|Al multiplicar 137 por 5, el primer paso da 35 unidades. ¿Qué se escribe en las unidades y cuántas decenas se llevan?',
        '5 ones, 3 tens|5 unidades, 3 decenas','3 ones, 5 tens|3 unidades, 5 decenas','5 ones, 35 tens|5 unidades, 35 decenas',
        'Break 35 into groups of ten and leftovers.|Descompón 35 en grupos de diez y unidades sobrantes.',
        '35 = 30 + 5. Record 5 in the ones place and add 3 tens to the next product.|35 = 30 + 5. Escribe 5 en las unidades y agrega 3 decenas al siguiente producto.'],
      ['What is the tens partial product in 152 times 43?|¿Cuál es el producto parcial de las decenas en 152 por 43?',
        '6,080','608','456','Separate forty-three into forty and three.|Descompón el número en cuatro decenas y tres unidades.',
        '152 × 40 = 6,080. Multiplying by 3 gives the ones row instead.|152 × 40 = 6,080. Multiplicar por 3 da la fila de las unidades.']
    ],
    checks:[
      ['Which rows should the standard algorithm add?|¿Qué filas debe sumar el algoritmo estándar?',
        '1,304 + 6,520','1,304 + 652','1,304 + 13,040',
        'Read the two in twenty-four with its place value.|Lee el dos de veinticuatro según su posición.',
        '326 × 4 = 1,304. The 2 means two tens, so 326 × 20 = 6,520.|326 × 4 = 1,304. El 2 significa dos decenas, así que 326 × 20 = 6,520.'],
      ['A student gets 1,956 by adding 1,304 and 652. What should change?|Alguien obtiene 1,956 al sumar 1,304 y 652. ¿Qué debe cambiar?',
        'Use 652 tens to get 7,824.|Usar 652 decenas para obtener 7,824.',
        'Use 1,304 tens to get 13,692.|Usar 1,304 decenas para obtener 13,692.',
        'Keep both rows as ones.|Conservar ambas filas como unidades.',
        'Imagine 24 groups with over 300 in each. The product must exceed 6,000.|Piensa en veinticuatro grupos de más de trescientos. El total debe superar seis mil.',
        'The row for 20 was counted as 2. The corrected sum is 1,304 + 6,520 = 7,824.|La fila de 20 se contó como 2. La suma corregida es 1,304 + 6,520 = 7,824.']
    ],
    model:'Write 248 above 36. Think aloud through 6 × 8 = 48 and the regrouping. Start the next product in the tens column and ask how to name its value before adding.|Escribe 248 encima de 36. Explica en voz alta 6 × 8 = 48 y la reagrupación. Empieza el siguiente producto en las decenas y pide que indiquen su valor antes de sumar.',
    task:'A theater has 53 sections with 427 seats each. Use the standard algorithm on paper. Record the two partial products and the total. Explain which digit in the multiplier changes the place of the second row.|Un teatro tiene 53 secciones de 427 asientos cada una. Usa el algoritmo estándar en papel. Anota los dos productos parciales y el total. Explica qué cifra del multiplicador cambia la posición de la segunda fila.',
    fields:[['Seats in 3 sections|Asientos en 3 secciones',1281],['Seats in 50 sections|Asientos en 50 secciones',21350],['Seats in all|Asientos en total',22631]],
    why:'427 × 3 = 1,281 and 427 × 50 = 21,350. The 5 stands for five tens. The sum is 22,631 seats.|427 × 3 = 1,281 y 427 × 50 = 21,350. El 5 representa cinco decenas. La suma es 22,631 asientos.',
    rubric:'Inspect regrouping and column alignment. If the second row reads 2,135 ones, ask how many sections that product actually counts.|Revisa la reagrupación y la alineación de columnas. Si la segunda fila dice 2,135 unidades, pregunta cuántas secciones cuenta realmente ese producto.'
  },
  '5.3C': {
    short:'Keep the zero in the quotient|Conserva el cero en el cociente',
    terms:[
      ['Quotient|Cociente','The result of division. It can count groups or show how much goes in each group.|Resultado de una división. Puede indicar cuántos grupos hay o cuánto recibe cada grupo.'],
      ['Remainder|Residuo','What remains after making as many full groups as possible. It must be smaller than the divisor.|Cantidad que sobra después de formar todos los grupos completos posibles. Debe ser menor que el divisor.']
    ],
    cues:[
      'Share one thousand seven hundred twenty-eight cards equally among sixteen teams. Begin long division with seventeen hundreds.|Reparte mil setecientas veintiocho tarjetas por igual entre dieciséis equipos. Empieza la división larga con diecisiete centenas.',
      'Each team gets one hundred. Change the remaining hundred into tens and bring down the two tens.|Cada equipo recibe una centena. Cambia la centena que queda por decenas y baja las dos decenas.',
      'Decide how many full tens each team gets. Bring down the ones and finish. Check by multiplying.|Decide cuántas decenas completas recibe cada equipo. Baja las unidades y termina. Comprueba con una multiplicación.'
    ],
    board:[
      ['Place|Posición','Amount to share|Cantidad a repartir','Teams|Equipos','Quotient digit|Cifra del cociente'],
      ['Hundreds|Centenas','17','16','1'],['Tens|Decenas','?','16','?'],['Ones|Unidades','?','16','?']
    ],
    build:[['Tens to share|Decenas para repartir',12],['Tens per team|Decenas por equipo',0],['Ones to share|Unidades para repartir',128],['Ones per team|Unidades por equipo',8]],
    reason:['Why is a zero needed between the one and the eight?|¿Por qué hace falta un cero entre el uno y el ocho?',
      'Twelve tens cannot give a full ten to each of sixteen teams.|Doce decenas no alcanzan para dar una decena a cada uno de los dieciséis equipos.',
      'There are no cards left after sharing the hundreds.|No quedan tarjetas después de repartir las centenas.',
      'A zero at the end would give the same quotient.|Un cero al final daría el mismo cociente.',
      'Imagine handing a bundle of ten cards to every team.|Imagina entregar un paquete de diez tarjetas a cada equipo.',
      'No full tens can be shared equally. The 12 tens become 120 ones. With 8 more ones, 128 ÷ 16 = 8. The quotient is 108.|No se puede repartir ni una decena completa por equipo. Las 12 decenas pasan a 120 unidades. Con 8 más, 128 ÷ 16 = 8. El cociente es 108.'],
    warmups:[
      ['Which estimate helps begin 2,436 divided by 12?|¿Qué estimación ayuda a empezar a dividir 2,436 entre 12?',
        '2,400 ÷ 12 = 200','240 ÷ 12 = 20','24,000 ÷ 12 = 2,000',
        'Keep the dividend close to its original size.|Mantén el dividendo cerca de su tamaño original.',
        '2,400 is only 36 below 2,436. The quotient will be just above 200.|2,400 es solo 36 menos que 2,436. El cociente será un poco mayor que 200.'],
      ['What quotient and remainder do you get for 95 divided by 14?|¿Qué cociente y residuo se obtienen al dividir 95 entre 14?',
        '6, remainder 11|6, residuo 11','5, remainder 25|5, residuo 25','7, remainder 3|7, residuo 3',
        'Find the largest multiple of fourteen that does not exceed ninety-five.|Busca el mayor múltiplo de catorce que no supere noventa y cinco.',
        '14 × 6 = 84 and 95 − 84 = 11. A seventh group would take 98.|14 × 6 = 84 y 95 − 84 = 11. Un séptimo grupo necesitaría 98.']
    ],
    checks:[
      ['After subtracting forty-two from forty-three and bringing down six, what goes in the tens place?|Después de restar cuarenta y dos de cuarenta y tres y bajar el seis, ¿qué va en las decenas?',
        '0','1','6','Compare the new partial dividend with twenty-one.|Compara el nuevo dividendo parcial con veintiuno.',
        'The partial dividend is 16 tens, less than 21 tens. Record 0 tens before bringing down the 8.|El dividendo parcial es de 16 decenas, menos de 21 decenas. Anota 0 decenas antes de bajar el 8.'],
      ['Which multiplication verifies the final quotient?|¿Qué multiplicación comprueba el cociente final?',
        '208 × 21 = 4,368','28 × 21 = 588','280 × 21 = 5,880',
        'The product must match the full dividend.|El producto debe coincidir con el dividendo completo.',
        '168 ÷ 21 = 8 completes 208. The check is 4,200 + 168 = 4,368.|168 ÷ 21 = 8 completa el 208. La comprobación es 4,200 + 168 = 4,368.']
    ],
    model:'Take away 16 groups of 100 from 1,728 before doing long division. Ask why the 128 left over gives only ones in each group. Compare both methods.|Quita 16 grupos de 100 de 1,728 antes de hacer la división larga. Pregunta por qué las 128 restantes solo dan unidades a cada grupo. Compara ambos métodos.',
    task:'Pack 5,712 pencils equally into 28 boxes with none left. Use long division and show the tens step. Record the quotient and verify it by multiplying the number of boxes by the pencils per box.|Empaca 5,712 lápices por igual en 28 cajas sin que sobre ninguno. Haz la división larga y muestra el paso de las decenas. Anota el cociente y compruébalo multiplicando las cajas por los lápices de cada caja.',
    fields:[['Tens digit of quotient|Cifra de las decenas del cociente',0],['Pencils per box|Lápices por caja',204],['Product for the check|Producto de comprobación',5712]],
    why:'57 − 56 = 1. Bring down 1 for 11 tens. Since 11 < 28, write 0 tens. Bring down 2 for 112 ones, which give 4 per box. Check 204 × 28 = 5,712.|57 − 56 = 1. Baja el 1 para obtener 11 decenas. Como 11 < 28, escribe 0 decenas. Baja el 2 para obtener 112 unidades, que dan 4 por caja. Comprueba 204 × 28 = 5,712.',
    rubric:'Ask what the 11 represents. If the answer is 24, have the learner compare 28 × 24 with 5,712 and label the quotient places.|Pregunta qué representa el 11. Si responde 24, pide que compare 28 × 24 con 5,712 y rotule las posiciones del cociente.'
  },
  '5.4A': {
    short:'Sort by factors|Clasifica por factores',
    terms:[
      ['Prime number|Número primo','A whole number greater than one with exactly two positive factors, one and itself.|Número entero mayor que uno con exactamente dos factores positivos, el uno y el mismo número.'],
      ['Composite number|Número compuesto','A whole number greater than one with more than two positive factors.|Número entero mayor que uno con más de dos factores positivos.']
    ],
    cues:[
      'Arrange square tiles into rectangles with no gaps. Use all the tiles in each row of the table.|Forma rectángulos sin huecos con fichas cuadradas. Usa todas las fichas que indica cada fila de la tabla.',
      'Record the side lengths as factor pairs. Count each different positive factor only once, even for a square.|Anota las longitudes de los lados como pares de factores. Cuenta cada factor positivo distinto una sola vez, incluso en un cuadrado.',
      'Finish the table. Which numbers are prime or composite? Is there a number that belongs to neither group?|Completa la tabla. ¿Qué números son primos o compuestos? ¿Hay alguno que no pertenezca a ninguno de los dos grupos?'
    ],
    board:[
      ['Tiles|Fichas','Rectangles up to rotation|Rectángulos sin repetir giros','Different positive factors|Factores positivos distintos'],
      ['1','1 × 1','?'],['13','1 × 13','?'],['16','1 × 16, 2 × 8, 4 × 4','?']
    ],
    build:[['Factors of 1|Factores de 1',1],['Factors of 13|Factores de 13',2],['Factors of 16|Factores de 16',5]],
    reason:['Why is sixteen composite even though its square repeats a side length?|¿Por qué es compuesto el dieciséis aunque su cuadrado repita la longitud de un lado?',
      'Its distinct factors are 1, 2, 4, 8 and 16.|Sus factores distintos son 1, 2, 4, 8 y 16.',
      'It has only the factors 1 and 16.|Solo tiene los factores 1 y 16.',
      'Each side of the square must count as a different factor.|Cada lado del cuadrado debe contar como un factor diferente.',
      'List every side length and cross out repeated numbers.|Enumera las longitudes de los lados y tacha los números repetidos.',
      'Four appears twice in 4 × 4 but is one distinct factor. Five different factors are more than two.|El cuatro aparece dos veces en 4 × 4, pero cuenta como un solo factor distinto. Cinco factores distintos son más de dos.'],
    warmups:[
      ['Which pair shows that fifteen is composite?|¿Qué par demuestra que quince es compuesto?',
        '3 × 5','1 × 15','2 × 7',
        'Find two whole numbers greater than one whose product is fifteen.|Busca dos enteros mayores que uno cuyo producto sea quince.',
        'The factors 3 and 5 show that 15 has more factors than 1 and 15. The pair 1 and 15 alone cannot show that.|Los factores 3 y 5 demuestran que 15 tiene más factores que 1 y 15. El par 1 y 15 por sí solo no lo demuestra.'],
      ['Which even number is prime?|¿Qué número par es primo?',
        '2','4','6','List the positive factors of each choice.|Enumera los factores positivos de cada opción.',
        'Only 2 has exactly two factors, 1 and 2. Both 4 and 6 have 2 as an additional factor.|Solo el 2 tiene exactamente dos factores, 1 y 2. Tanto el 4 como el 6 tienen al 2 como factor adicional.']
    ],
    checks:[
      ['Which full list of positive factors shows that twenty-one is composite?|¿Qué lista completa de factores positivos demuestra que veintiuno es compuesto?',
        '1, 3, 7, 21','1, 21','1, 3, 6, 7, 21',
        'Look for a rectangle with three rows. Check every product.|Busca un rectángulo de tres filas. Comprueba cada producto.',
        '1 × 21 and 3 × 7 give all the pairs. Six does not divide 21 evenly.|1 × 21 y 3 × 7 dan todos los pares. El seis no divide a 21 exactamente.'],
      ['How do the factor lists for one and seventeen differ?|¿En qué se diferencian las listas de factores de uno y diecisiete?',
        '1 has only 1, so it is neither. 17 has 1 and 17, so it is prime.|El 1 solo tiene a 1 y no es primo ni compuesto. El 17 tiene a 1 y 17 y es primo.',
        'Both are prime because each is a factor of itself.|Ambos son primos porque cada uno es factor de sí mismo.',
        '1 is prime and 17 is composite because it is odd.|El 1 es primo y el 17 es compuesto porque es impar.',
        'Count distinct factors, even in the pair one times one.|Cuenta los factores distintos, incluso en el par uno por uno.',
        'The only pair for 1 repeats the same factor. The only pair for 17 has two distinct factors.|El único par para 1 repite el mismo factor. El único par para 17 tiene dos factores distintos.']
    ],
    model:'Build rectangles with 16 tiles. Turn one around to show that rotation repeats a pair. Ask why the count of rectangles differs from the count of distinct factors.|Forma rectángulos con 16 fichas. Gira uno para mostrar que al girarlo se repite un par. Pregunta por qué la cantidad de rectángulos difiere de la de factores distintos.',
    task:'List the positive factors of nineteen, twenty-five and twenty-seven. Record each count. Draw a rectangle to prove one number is composite and explain which number is prime.|Enumera los factores positivos de diecinueve, veinticinco y veintisiete. Anota cada cantidad. Dibuja un rectángulo para demostrar que un número es compuesto y explica cuál es primo.',
    fields:[['Number of factors of 19|Cantidad de factores de 19',2],['Number of factors of 25|Cantidad de factores de 25',3],['Number of factors of 27|Cantidad de factores de 27',4]],
    why:'19 has only 1 and 19, so it is prime. The factors of 25 are 1, 5 and 25. The factors of 27 are 1, 3, 9 and 27. Rectangles of 5 × 5 or 3 × 9 show the extra factors.|El 19 solo tiene a 1 y 19, así que es primo. Los factores de 25 son 1, 5 y 25. Los de 27 son 1, 3, 9 y 27. Los rectángulos de 5 × 5 o de 3 × 9 muestran los factores adicionales.',
    rubric:'Ask for all factor pairs before accepting a prime label. If 25 is given four factors, ask which side length occurs twice and whether it represents two distinct numbers.|Pide todos los pares de factores antes de aceptar que un número sea primo. Si da cuatro factores para 25, pregunta qué longitud se repite y si representa dos números distintos.'
  }
};

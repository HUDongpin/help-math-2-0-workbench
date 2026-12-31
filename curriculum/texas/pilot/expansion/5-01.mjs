export default {
  '5.2A': {
    short:'Read thousandths|Lee milésimos',
    terms:[
      ['Thousandth|Milésimo','One of a thousand equal parts of one whole. Ten thousandths make one hundredth.|Una de mil partes iguales de un entero. Diez milésimos forman un centésimo.'],
      ['Expanded notation|Notación desarrollada','Writing a number as a sum that shows the value of each digit.|Forma de escribir un número como suma de los valores de sus cifras.']
    ],
    cues:[
      'A scale shows a mass in kilograms. Read each digit by its distance from the decimal point.|Una balanza indica una masa en kilogramos. Lee cada cifra según su distancia al punto decimal.',
      'A zero in the hundredths place holds that spot. The next digit to the right counts thousandths.|Un cero en los centésimos ocupa esa posición. La siguiente cifra a la derecha cuenta milésimos.',
      'Fill the place-value chart. Then write a sum for each number. How does the value of the six change?|Completa la tabla de valor de posición. Luego escribe una suma para cada número. ¿Cómo cambia el valor del seis?'
    ],
    board:[
      ['Mass (kg)|Masa (kg)','Ones|Unidades','Tenths|Décimos','Hundredths|Centésimos','Thousandths|Milésimos'],
      ['2.406','2','?','?','?'],['2.064','2','?','?','?']
    ],
    build:[['Tenths digit in 2.406|Cifra de décimos en 2.406',4],['Hundredths digit in 2.406|Cifra de centésimos en 2.406',0],['Thousandths digit in 2.406|Cifra de milésimos en 2.406',6],['Tenths digit in 2.064|Cifra de décimos en 2.064',0],['Hundredths digit in 2.064|Cifra de centésimos en 2.064',6],['Thousandths digit in 2.064|Cifra de milésimos en 2.064',4]],
    reason:['What happens to the value of the six from the first row to the second?|¿Cómo cambia el valor del seis de la primera fila a la segunda?',
      'It grows from 0.006 to 0.06.|Aumenta de 0.006 a 0.06.',
      'It shrinks from 0.06 to 0.006.|Disminuye de 0.06 a 0.006.',
      'It stays at 6 kilograms.|Se mantiene en 6 kilogramos.',
      'Name the place of the six in each row.|Nombra la posición del seis en cada fila.',
      'Moving one place left takes the six from thousandths to hundredths. Its value becomes ten times as great.|Al moverse una posición a la izquierda, el seis pasa de milésimos a centésimos. Su valor se multiplica por diez.'],
    warmups:[
      ['Which decimal represents eight thousandths?|¿Qué decimal representa ocho milésimos?',
        '0.008','0.08','0.8','Find the third place after the decimal point.|Busca la tercera posición después del punto decimal.',
        '8 × 0.001 = 0.008. The tenths and hundredths digits are zero.|8 × 0.001 = 0.008. Las cifras de décimos y centésimos son cero.'],
      ['Which number is six plus three hundredths plus one thousandth?|¿Qué número es seis más tres centésimos más un milésimo?',
        '6.031','6.301','6.31','Which place has no parts to add?|¿En qué posición no hay partes que sumar?',
        '6 + 0.03 + 0.001 = 6.031. There are zero tenths.|6 + 0.03 + 0.001 = 6.031. Hay cero décimos.']
    ],
    checks:[
      ['Which standard and expanded forms match the given places?|¿Qué formas usual y desarrollada corresponden a las posiciones dadas?',
        '40.207 = 40 + 0.2 + 0.007','4.207 = 4 + 0.2 + 0.007','40.027 = 40 + 0.02 + 0.007',
        'Check the tens, then find the very first place to the right of the point.|Revisa las decenas y luego busca la primera posición a la derecha del punto.',
        'Four tens make 40. Two tenths add 0.2, the hundredths place is empty, and seven thousandths add 0.007.|Cuatro decenas forman 40. Dos décimos suman 0.2, hay cero centésimos y siete milésimos suman 0.007.'],
      ['Which product gives the value of the digit seven?|¿Qué producto representa el valor de la cifra siete?',
        '7 × 0.001','7 × 0.01','7 × 0.1','Locate the seven relative to the decimal point.|Ubica el siete respecto al punto decimal.',
        'The seven is three places to the right of the point, so its value is 7 × 0.001 = 0.007.|El siete está tres posiciones a la derecha del punto, así que su valor es 7 × 0.001 = 0.007.']
    ],
    model:'Lay a card for each digit of 2.406 on a place-value mat. Keep the point fixed and move the decimal digits to make 2.064. Ask what each six contributes to the sum.|Coloca una tarjeta por cada cifra de 2.406 en una tabla de posiciones. Mantén fijo el punto y mueve las cifras decimales para formar 2.064. Pregunta cuánto aporta cada seis a la suma.',
    task:'A measurement has three tens, five ones, eight hundredths and nine thousandths. Write the number and its expanded notation on paper. Enter the number and the values contributed by eight and nine.|Una medida tiene tres decenas, cinco unidades, ocho centésimos y nueve milésimos. Escribe el número y su notación desarrollada en papel. Anota el número y los valores que aportan el ocho y el nueve.',
    fields:[['Number|Número',35.089],['Value of 8|Valor del 8',0.08],['Value of 9|Valor del 9',0.009]],
    why:'30 + 5 + 0.08 + 0.009 = 35.089. The zero immediately after the point keeps the eight in the hundredths place.|30 + 5 + 0.08 + 0.009 = 35.089. El cero justo después del punto mantiene el ocho en la posición de los centésimos.',
    rubric:'Check the two decimal addends. If the learner writes 35.89, ask which digit would show tenths and how many tenths were given.|Revisa los dos sumandos decimales. Si escribe 35.89, pregunta qué cifra mostraría los décimos y cuántos décimos se indicaron.'
  },
  '5.2B': {
    short:'Order close decimals|Ordena decimales cercanos',
    terms:[
      ['Trailing zero|Cero final','A zero added after the last decimal digit without changing the number.|Cero que se agrega después de la última cifra decimal sin cambiar el número.'],
      ['First differing place|Primera posición distinta','The leftmost place where two aligned numbers have different digits.|Primera posición desde la izquierda donde dos números alineados tienen cifras diferentes.']
    ],
    cues:[
      'Two runners finish in eight and sixty-two hundredths seconds and eight and six hundred two thousandths seconds.|Dos corredores tardan ocho segundos con sesenta y dos centésimos y ocho segundos con seiscientos dos milésimos.',
      'Line up the decimal points. You may add a zero at the end of a decimal to show thousandths.|Alinea los puntos decimales. Puedes agregar un cero al final de un decimal para mostrar milésimos.',
      'Record only the part after eight seconds in thousandths. Who finishes first? Explain using a comparison sign.|Anota en milésimos solo la parte que pasa de ocho segundos. ¿Quién llega primero? Explica con un signo de comparación.'
    ],
    board:[
      ['Runner|Corredor','Time (s)|Tiempo (s)','Thousandths beyond 8 s|Milésimos después de 8 s'],
      ['Ana','8.62','?'],['Noé','8.602','?']
    ],
    build:[['Ana, extra thousandths|Ana, milésimos adicionales',620],['Noé, extra thousandths|Noé, milésimos adicionales',602]],
    reason:['Which comparison identifies the faster time?|¿Qué comparación identifica el menor tiempo?',
      '8.602 < 8.620, Noé','8.620 < 8.602, Ana','8.62 = 8.602',
      'The ones and tenths match. Compare the next digits.|Las unidades y los décimos coinciden. Compara las siguientes cifras.',
      'The hundredths digits are 0 and 2. Noé finishes 18 thousandths of a second sooner.|Las cifras de los centésimos son 0 y 2. Noé llega 18 milésimos de segundo antes.'],
    warmups:[
      ['Which decimal equals five tenths?|¿Qué decimal equivale a cinco décimos?',
        '0.500','0.050','0.005','Keep the five in the tenths place.|Mantén el cinco en la posición de los décimos.',
        'Adding zeros after the five gives 0.5 = 0.500.|Agregar ceros después del cinco da 0.5 = 0.500.'],
      ['Which number lies between 2.301 and 2.309?|¿Qué número está entre 2.301 y 2.309?',
        '2.305','2.31','2.3','Write all three choices with three decimal digits.|Escribe las tres opciones con tres cifras decimales.',
        '2.301 < 2.305 < 2.309. The other choices are 2.310 and 2.300.|2.301 < 2.305 < 2.309. Las otras opciones son 2.310 y 2.300.']
    ],
    checks:[
      ['Which comparison places the two numbers in order from least to greatest?|¿Qué comparación ordena los dos números de menor a mayor?',
        '3.405 < 3.45','3.45 < 3.405','3.405 = 3.45',
        'Compare the hundredths after lining up the points.|Compara los centésimos después de alinear los puntos.',
        'Both begin with 3.4. Zero hundredths is less than five hundredths, so 3.405 is smaller.|Ambos comienzan con 3.4. Cero centésimos es menor que cinco centésimos, así que 3.405 es menor.'],
      ['Why can you write the shorter decimal with three decimal places?|¿Por qué puedes escribir el decimal más corto con tres cifras decimales?',
        '3.45 and 3.450 differ by zero thousandths.|3.45 y 3.450 se diferencian en cero milésimos.',
        'Any zero anywhere in a decimal can be removed.|Se puede quitar cualquier cero de un decimal.',
        'The added zero moves the five into the tenths place.|El cero añadido mueve el cinco a los décimos.',
        'Read the value of the five before and after adding the zero.|Lee el valor del cinco antes y después de agregar el cero.',
        'The five stays in the hundredths place. The final zero contributes no thousandths, so the comparison stays the same.|El cinco sigue en los centésimos. El cero final no agrega milésimos, así que la comparación se mantiene.']
    ],
    model:'Align the race times by their decimal points. Cover the thousandths and compare the hundredths first. Ask whether uncovering the last digit could reverse this comparison.|Alinea los tiempos por el punto decimal. Tapa los milésimos y compara primero los centésimos. Pregunta si destapar la última cifra podría invertir esta comparación.',
    task:'Two boards measure 1.508 and 1.58 meters. Write a comparison on paper and circle the first digits that differ. Enter the shorter and longer lengths, then the difference in thousandths of a meter.|Dos tablas miden 1.508 y 1.58 metros. Escribe una comparación y encierra las primeras cifras distintas. Anota la medida menor y la mayor, y luego la diferencia en milésimos de metro.',
    fields:[['Shorter length (m)|Longitud menor (m)',1.508],['Longer length (m)|Longitud mayor (m)',1.58],['Difference in thousandths|Diferencia en milésimos',72]],
    why:'1.508 < 1.580 because 0 hundredths is less than 8 hundredths. The difference is 580 − 508 = 72 thousandths of a meter.|1.508 < 1.580 porque 0 centésimos es menor que 8 centésimos. La diferencia es 580 − 508 = 72 milésimos de metro.',
    rubric:'Look for a circle around the hundredths in each length. If the longer numeral was chosen as the larger value, ask the learner to write both with three decimal places.|Busca un círculo en los centésimos de cada medida. Si elige como mayor el número con más cifras, pide que escriba ambos con tres cifras decimales.'
  },
  '5.2C': {
    short:'Round twice from the start|Redondea desde el valor original',
    terms:[
      ['Midpoint|Punto medio','The number halfway between two endpoints.|Número que está a la misma distancia de los dos extremos.'],
      ['Round|Redondear','Choose the nearest value at a given place. Here a number at the midpoint goes to the higher endpoint.|Elegir el valor más cercano para una posición dada. Aquí, en el punto medio se elige el extremo mayor.']
    ],
    cues:[
      'A stick measures four and six hundred forty-nine thousandths of a meter. Use two separate number lines.|Un palo mide cuatro metros con seiscientos cuarenta y nueve milésimos de metro. Usa dos rectas numéricas distintas.',
      'On each line, mark the midpoint between the endpoints. Compare the original length to that midpoint.|En cada recta marca el punto medio entre los extremos. Compara la longitud original con ese punto.',
      'Enter the nearest tenth and nearest hundredth. Why could rounding an already rounded number give a different result?|Escribe el décimo y el centésimo más cercanos. ¿Por qué podrías obtener otro resultado si redondeas un número ya redondeado?'
    ],
    board:[
      ['Place|Posición','Left|Izquierda','Midpoint|Punto medio','Right|Derecha','Nearest to 4.649|Más cercano a 4.649'],
      ['Tenths|Décimos','4.6','?','4.7','?'],['Hundredths|Centésimos','4.64','?','4.65','?']
    ],
    build:[['Tenths midpoint|Punto medio entre décimos',4.65],['Nearest tenth|Décimo más cercano',4.6],['Hundredths midpoint|Punto medio entre centésimos',4.645],['Nearest hundredth|Centésimo más cercano',4.65]],
    reason:['Why is rounding to hundredths first risky here?|¿Por qué puede causar un error redondear primero a centésimos?',
      '4.65 is at the tenths midpoint, but 4.649 is just below it.|4.65 es el punto medio entre los décimos, pero 4.649 está justo debajo.',
      '4.649 is already the midpoint.|4.649 ya es el punto medio.',
      'The tenths digit changes to five in 4.65.|La cifra de los décimos cambia a cinco en 4.65.',
      'Compare 4.649 and 4.650 before rounding either one.|Compara 4.649 y 4.650 antes de redondear.',
      'The original 4.649 rounds directly to 4.6. Using 4.65 instead would lead to 4.7.|El valor original 4.649 se redondea directamente a 4.6. Si se usara 4.65, se obtendría 4.7.'],
    warmups:[
      ['What is 3.72 to the nearest tenth?|¿Cuánto es 3.72 redondeado al décimo más cercano?',
        '3.7','3.8','4.0','The midpoint between 3.7 and 3.8 is 3.75.|El punto medio entre 3.7 y 3.8 es 3.75.',
        '3.72 is below 3.75 and closer to 3.7.|3.72 está por debajo de 3.75 y más cerca de 3.7.'],
      ['Round 0.385 to hundredths. At a tie, choose the higher endpoint.|Redondea 0.385 a centésimos. Si hay empate, elige el extremo mayor.',
        '0.39','0.38','0.40','Find the two adjacent hundredths.|Identifica los dos centésimos consecutivos.',
        '0.385 is exactly between 0.38 and 0.39. The tie rule gives 0.39.|0.385 está exactamente entre 0.38 y 0.39. La regla del empate da 0.39.']
    ],
    checks:[
      ['Which pair shows the nearest tenth followed by the nearest hundredth?|¿Qué par muestra primero el décimo más cercano y luego el centésimo más cercano?',
        '10.0, 10.00','9.9, 9.99','10.0, 9.99',
        'Compare 9.996 with both midpoints, 9.95 and 9.995.|Compara 9.996 con los dos puntos medios, 9.95 y 9.995.',
        '9.996 is above both midpoints. Both answers are ten, shown with one and two decimal places.|9.996 supera ambos puntos medios. Las dos respuestas valen diez, con una y dos cifras decimales.'],
      ['Why does rounding to the nearest hundredth change the whole-number part?|¿Por qué cambia la parte entera al redondear al centésimo más cercano?',
        'The next hundredth after 9.99 is 10.00.|El centésimo que sigue a 9.99 es 10.00.',
        'The six adds six whole units.|El seis agrega seis unidades enteras.',
        'Any decimal ending in six becomes the next whole number.|Todo decimal que termina en seis pasa al siguiente entero.',
        'Add one hundredth to 9.99 one place at a time.|Suma un centésimo a 9.99, posición por posición.',
        'Ten hundredths regroup as a tenth. Ten tenths form one whole, bringing nine wholes to ten.|Diez centésimos forman un décimo. Diez décimos forman un entero y los nueve enteros pasan a ser diez.']
    ],
    model:'Put 4.649 on two number lines. Ask learners to defend the upper or lower endpoint on each line separately. Contrast their answer with rounding 4.65 to tenths.|Ubica 4.649 en dos rectas. Pide que justifiquen por separado el extremo elegido en cada recta. Compara con el resultado de redondear 4.65 a décimos.',
    task:'A rope measures 6.954 meters. Round the original measure separately to tenths and hundredths. Draw two number lines, label the midpoints and explain why the two rounded values differ.|Una cuerda mide 6.954 metros. Redondea la medida original por separado a décimos y centésimos. Dibuja dos rectas, marca los puntos medios y explica por qué difieren los resultados.',
    fields:[['Nearest tenth (m)|Al décimo más cercano (m)',7],['Nearest hundredth (m)|Al centésimo más cercano (m)',6.95]],
    why:'6.954 is above 6.95, the midpoint between 6.9 and 7.0, so the nearest tenth is 7.0. It is below 6.955, so the nearest hundredth is 6.95.|6.954 supera 6.95, el punto medio entre 6.9 y 7.0, así que el décimo más cercano es 7.0. Queda por debajo de 6.955, así que el centésimo más cercano es 6.95.',
    rubric:'Check that the tenths answer on paper shows 7.0, even if the entry is 7. If both answers are seven, ask where 6.954 falls between 6.95 and 6.96.|Verifica que en papel escriba 7.0 al redondear a décimos, aunque ingrese 7. Si ambas respuestas son siete, pregunta dónde cae 6.954 entre 6.95 y 6.96.'
  },
  '5.3A': {
    short:'Estimate a project|Estima un proyecto',
    terms:[
      ['Estimate|Estimación','A value close enough to help you plan or check an answer.|Valor aproximado que ayuda a planear o comprobar un resultado.'],
      ['Compatible numbers|Números compatibles','Nearby numbers that work well together for mental math.|Números cercanos que facilitan el cálculo mental al usarlos juntos.']
    ],
    cues:[
      'A club can spend five hundred dollars. It expects to pay one hundred eighty-seven dollars for paint and ninety-six dollars for wood.|Un club puede gastar quinientos dólares. Calcula que pagará ciento ochenta y siete dólares por pintura y noventa y seis por madera.',
      'Round the two costs to the nearest ten dollars. Add them to estimate the total cost.|Redondea los dos costos a la decena de dólares más cercana. Súmalos para estimar el costo total.',
      'Estimate the money left. Decide whether the actual amount left should be more or less than that estimate.|Estima cuánto dinero queda. Decide si la cantidad real que queda será mayor o menor que esa estimación.'
    ],
    board:[
      ['Budget item|Concepto','Given dollars|Dólares dados','Estimate in dollars|Estimación en dólares'],
      ['Paint|Pintura','187','?'],['Wood|Madera','96','?'],['Combined cost|Costo conjunto','—','?'],['Left from budget|Resto del presupuesto','500 − cost|500 − costo','?']
    ],
    build:[['Rounded paint cost|Pintura redondeada',190],['Rounded wood cost|Madera redondeada',100],['Estimated cost|Costo estimado',290],['Estimated money left|Dinero restante estimado',210]],
    reason:['How does rounding both costs affect the money left in this example?|¿Cómo afecta redondear los dos costos al dinero que queda en este ejemplo?',
      'Both costs round up, so the estimate of money left is low.|Los dos costos aumentan al redondear, así que se estima de menos lo que queda.',
      'Both costs round up, so the estimate of money left is high.|Los dos costos aumentan al redondear, así que se estima de más lo que queda.',
      'Rounding always gives the exact amount left.|El redondeo siempre da la cantidad exacta que queda.',
      'Imagine subtracting a bigger amount from the same budget.|Imagina restar una cantidad mayor del mismo presupuesto.',
      'The estimated cost is $290 instead of $283. Subtracting it leaves $210 instead of $217.|El costo estimado es de $290 en vez de $283. Al restarlo quedan $210 en vez de $217.'],
    warmups:[
      ['Estimate the sum of 286 and 412 by rounding both numbers to the nearest hundred.|Estima la suma de 286 y 412 redondeando ambos números a la centena más cercana.',
        '700','600','800','Find the closest hundred to each addend.|Busca la centena más cercana a cada sumando.',
        '286 rounds to 300 and 412 rounds to 400. The estimate is 700.|286 se redondea a 300 y 412 a 400. La estimación es 700.'],
      ['A shop sells 47 of its 192 pencils. Round both counts to the nearest ten to estimate what remains.|Una tienda vende 47 de sus 192 lápices. Redondea ambas cantidades a la decena más cercana para estimar cuántos quedan.',
        '140','240','150','Decide whether a sale adds pencils to the shop or removes them.|Decide si una venta aumenta o reduce la cantidad de lápices de la tienda.',
        '190 − 50 = 140 pencils. Rounding to tens keeps both counts near their actual values.|190 − 50 = 140 lápices. Redondear a decenas mantiene ambas cantidades cerca de sus valores reales.']
    ],
    checks:[
      ['Using the nearest hundred for the dividend and nearest ten for the divisor, which estimate fits the quotient?|Al redondear el dividendo a centenas y el divisor a decenas, ¿qué estimación corresponde al cociente?',
        '400 ÷ 20 = 20','400 ÷ 2 = 200','400 × 20 = 8,000',
        'Keep the original operation. Which multiple of ten is close to nineteen?|Conserva la operación original. ¿Qué múltiplo de diez está cerca de diecinueve?',
        '398 is near 400 and 19 is near 20. About twenty groups of twenty make four hundred.|398 está cerca de 400 y 19 de 20. Unos veinte grupos de veinte forman cuatrocientos.'],
      ['Round both chair counts to tens. Which estimate represents the seats in all the rows?|Redondea a decenas la cantidad de filas y de sillas por fila. ¿Qué estimación representa todos los asientos?',
        '20 × 30 = 600','20 + 30 = 50','20 × 40 = 800',
        'Picture equal rows. Use the nearest ten to thirty-one.|Imagina filas iguales. Usa la decena más cercana a treinta y uno.',
        'About 20 rows with 30 seats each give about 600 seats. The exact count of 589 is close.|Unas 20 filas de 30 asientos dan unos 600 asientos. El total exacto de 589 queda cerca.']
    ],
    model:'Draw a $500 budget bar. Shade the rounded costs and ask how rounding changes the unshaded part. Compare with the exact cost only after predicting the direction of the error.|Dibuja una barra de $500. Sombrea los costos redondeados y pregunta cómo cambia la parte sin sombrear. Compara con el costo exacto después de predecir el sentido del error.',
    task:'A library expects 297 children at 19 stations. Round the children to the nearest hundred and the stations to the nearest ten. Estimate children per station. Each station needs 38 cards. Round that to tens and estimate all the cards using the rounded station count. Explain both operations.|Una biblioteca espera a 297 niños en 19 estaciones. Redondea los niños a centenas y las estaciones a decenas. Estima cuántos niños habrá por estación. Cada estación necesita 38 tarjetas. Redondea esa cantidad a decenas y estima el total con el número redondeado de estaciones. Explica ambas operaciones.',
    fields:[['Rounded stations|Estaciones redondeadas',20],['Children per station, estimated|Niños por estación, estimación',15],['Cards in all, estimated|Total de tarjetas, estimación',800]],
    why:'Using the stated rounding gives 300 ÷ 20 = 15 children per station and 20 × 40 = 800 cards. Both factors round up, so this estimate exceeds the exact number of cards.|Con el redondeo indicado se obtienen 300 ÷ 20 = 15 niños por estación y 20 × 40 = 800 tarjetas. Ambos factores aumentan al redondear, así que esta estimación supera la cantidad exacta de tarjetas.',
    rubric:'Check division for sharing and multiplication for repeated groups. Compare with a second estimate using 19 × 40. Ask which estimate would better guide an order and why.|Revisa la división para repartir y la multiplicación para grupos repetidos. Compara con otra estimación usando 19 × 40. Pregunta qué estimación serviría mejor para hacer un pedido y por qué.'
  }
};

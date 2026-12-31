export default {
  '5.3D': {
    short:'Measure the overlap|Mide la parte común',
    terms:[
      ['Area model|Modelo de área','A rectangle whose side lengths are factors and whose area is the product.|Rectángulo cuyas longitudes de los lados son factores y cuya área es el producto.'],
      ['Hundredth|Centésimo','One of the hundred equal squares in a ten-by-ten grid worth one whole.|Uno de los cien cuadros iguales de una cuadrícula de diez por diez que vale un entero.']
    ],
    cues:[
      'Draw two ten-by-ten grids. Each full grid represents one whole. Each column and each row covers one tenth.|Dibuja dos cuadrículas de diez por diez. Cada cuadrícula completa vale un entero. Cada columna y cada fila cubren un décimo.',
      'Shade the given columns in blue and the given rows in yellow. Count only the squares with both colors.|Sombrea las columnas indicadas de azul y las filas indicadas de amarillo. Cuenta solo los cuadros con ambos colores.',
      'Write each overlap as a count and as a decimal. Why is each product smaller than either factor?|Expresa cada parte común como cantidad de cuadros y como decimal. ¿Por qué es cada producto menor que cualquiera de sus factores?'
    ],
    board:[
      ['Columns|Columnas','Rows|Filas','Shared cells|Cuadros comunes','Product|Producto'],
      ['6','2','?','?'],['5','7','?','?']
    ],
    build:[['Shared cells for 6 by 2|Cuadros comunes de 6 por 2',12],['Product of 0.6 and 0.2|Producto de 0.6 y 0.2',0.12],['Shared cells for 5 by 7|Cuadros comunes de 5 por 7',35],['Product of 0.5 and 0.7|Producto de 0.5 y 0.7',0.35]],
    reason:['Why does five tenths times seven tenths cover half of the seven shaded rows?|¿Por qué cinco décimos por siete décimos cubre la mitad de las siete filas sombreadas?',
      'Five of the ten columns cover half of each row.|Cinco de las diez columnas cubren la mitad de cada fila.',
      'The rows and columns should be added.|Se deben sumar las filas y las columnas.',
      'Each shared square is worth one tenth.|Cada cuadro común vale un décimo.',
      'Focus on one yellow row. How many squares also have blue?|Observa una sola fila amarilla. ¿Cuántos cuadros también tienen azul?',
      'Five squares in each of seven rows give 35 hundredths. That is half of 70 hundredths.|Cinco cuadros en cada una de las siete filas dan 35 centésimos. Esa es la mitad de 70 centésimos.'],
    warmups:[
      ['One full column of a hundred-square grid contains ten squares. What part of the whole is that?|Una columna completa de una cuadrícula de cien cuadros contiene diez cuadros. ¿Qué parte del entero representa?',
        '0.1','0.01','1','Compare the ten squares with all one hundred squares.|Compara los diez cuadros con los cien de la cuadrícula.',
        '10/100 = 1/10 = 0.1. A single small square would be 0.01.|10/100 = 1/10 = 0.1. Un solo cuadro pequeño valdría 0.01.'],
      ['Three columns cross two rows on a ten-by-ten grid. How many squares are in both regions?|Tres columnas cruzan dos filas en una cuadrícula de diez por diez. ¿Cuántos cuadros están en ambas regiones?',
        '6','5','60','Count the intersections in one row, then repeat.|Cuenta las intersecciones de una fila y luego repite.',
        'Two rows contain three shared squares each, for a total of 6.|Dos filas contienen tres cuadros comunes cada una, para un total de 6.']
    ],
    checks:[
      ['Which part of the drawing shows the product?|¿Qué parte del dibujo muestra el producto?',
        'The 12 squares where 4 columns cross 3 rows.|Los 12 cuadros donde se cruzan 4 columnas y 3 filas.',
        'All 40 squares in the columns.|Los 40 cuadros de las columnas.',
        'All 30 squares in the rows.|Los 30 cuadros de las filas.',
        'Look for squares shaded in both directions.|Busca cuadros sombreados en ambas direcciones.',
        'The width is four tenths and the height is three tenths. The shared rectangle contains 4 × 3 = 12 squares.|El ancho mide cuatro décimos y la altura tres décimos. El rectángulo común contiene 4 × 3 = 12 cuadros.'],
      ['How do you write the shared area as a decimal?|¿Cómo se escribe el área común como decimal?',
        '0.12','1.2','0.7',
        'How many small squares make the entire grid?|¿Cuántos cuadros pequeños forman la cuadrícula completa?',
        '12 of 100 equal squares give 12/100 = 0.12. Adding the side lengths would not measure the overlap.|12 de 100 cuadros iguales dan 12/100 = 0.12. Sumar las longitudes de los lados no mide la parte común.']
    ],
    model:'Use a transparent strip to cover six columns of a hundred grid. Lay a second strip across two rows. Ask which region shows two tenths of six tenths and what each square is worth.|Cubre seis columnas de una cuadrícula de cien con una tira transparente. Coloca otra sobre dos filas. Pregunta qué región muestra dos décimos de seis décimos y cuánto vale cada cuadro.',
    task:'On a ten-by-ten grid worth one, model eight tenths times three tenths. Shade eight columns and three rows. Find the number of shared squares and their decimal value. Explain why the product is less than three tenths.|En una cuadrícula de diez por diez que vale uno, representa ocho décimos por tres décimos. Sombrea ocho columnas y tres filas. Halla la cantidad de cuadros comunes y su valor decimal. Explica por qué el producto es menor que tres décimos.',
    fields:[['Shared squares|Cuadros comunes',24],['Value of the overlap|Valor de la parte común',0.24]],
    why:'8 × 3 = 24 shared squares, so 0.8 × 0.3 = 0.24. The overlap includes only eight of the ten squares in each of three rows.|8 × 3 = 24 cuadros comunes, así que 0.8 × 0.3 = 0.24. La parte común abarca solo ocho de los diez cuadros de cada una de las tres filas.',
    rubric:'Ask the learner to trace the common rectangle. If the answer is 2.4, ask how a region inside one grid could exceed one whole.|Pide que trace el contorno del rectángulo común. Si responde 2.4, pregunta cómo una parte de una sola cuadrícula podría superar un entero.'
  },
  '5.3E': {
    short:'Multiply dollars and cents|Multiplica dólares y centavos',
    terms:[
      ['Cent|Centavo','One hundredth of a dollar. One hundred cents make one dollar.|La centésima parte de un dólar. Cien centavos forman un dólar.'],
      ['Factor|Factor','A number multiplied by another. The number of items and the price per item are factors in a total cost.|Número que se multiplica por otro. La cantidad de artículos y el precio por artículo son factores del costo total.']
    ],
    cues:[
      'Four art kits cost three dollars and sixty-eight cents each. Split each price into dollars and cents.|Cuatro juegos de arte cuestan tres dólares con sesenta y ocho centavos cada uno. Separa cada precio en dólares y centavos.',
      'Multiply each part by four. Trade every hundred cents for one dollar before combining the amounts.|Multiplica cada parte por cuatro. Cambia cada grupo de cien centavos por un dólar antes de combinar las cantidades.',
      'Record the partial costs and the total. Is the result close to four times four dollars?|Anota los costos parciales y el total. ¿Se acerca el resultado a cuatro veces cuatro dólares?'
    ],
    board:[
      ['Part|Parte','Per kit|Por juego','For 4 kits|Por 4 juegos'],
      ['Whole dollars|Dólares enteros','3','?'],['Extra cents|Centavos extra','68','?'],['Total in dollars|Total en dólares','3.68','?']
    ],
    build:[['Whole-dollar part times 4|Parte de dólares enteros por 4',12],['Cents part times 4, in cents|Parte de centavos por 4, en centavos',272],['Total in dollars|Total en dólares',14.72]],
    reason:['How should you regroup two hundred seventy-two cents?|¿Cómo debes reagrupar doscientos setenta y dos centavos?',
      '2 dollars and 72 cents|2 dólares con 72 centavos','27 dollars and 2 cents|27 dólares con 2 centavos','272 dollars|272 dólares',
      'How many groups of one hundred cents can you make?|¿Cuántos grupos de cien centavos puedes formar?',
      '272 cents are $2.72. Add $12 from the whole-dollar part for $14.72.|272 centavos equivalen a $2.72. Al sumar $12 de la parte de dólares enteros se obtienen $14.72.'],
    warmups:[
      ['What is three times six tenths?|¿Cuánto es tres por seis décimos?',
        '1.8','0.18','18','Count the product in tenths before regrouping.|Cuenta el producto en décimos antes de reagrupar.',
        'Three groups of six tenths make eighteen tenths, or 1.8.|Tres grupos de seis décimos forman dieciocho décimos, o 1.8.'],
      ['A pack costs one dollar and five cents. How much do six packs cost?|Un paquete cuesta un dólar con cinco centavos. ¿Cuánto cuestan seis paquetes?',
        '$6.30','$6.05','$9.00','Multiply both the dollar and the five cents by six.|Multiplica tanto el dólar como los cinco centavos por seis.',
        '6 × $1 plus 6 × $0.05 gives $6 + $0.30 = $6.30.|6 × $1 más 6 × $0.05 da $6 + $0.30 = $6.30.']
    ],
    checks:[
      ['Which calculation correctly splits the notebook prices?|¿Qué cálculo separa correctamente los precios de los cuadernos?',
        '3 × $2 + 3 × $0.35 = $7.05','3 × $2 + $0.35 = $6.35','$2 + 3 × $0.35 = $3.05',
        'Each of the three notebooks has both parts of the price.|Cada uno de los tres cuadernos tiene las dos partes del precio.',
        'The dollar parts total $6. The cents total 105 cents, or $1.05. Together they give $7.05.|Las partes de dólares suman $6. Los centavos suman 105 centavos, o $1.05. Juntos dan $7.05.'],
      ['Why does the final five belong in the hundredths place?|¿Por qué va el cinco final en los centésimos?',
        'Five cents are five hundredths of a dollar.|Cinco centavos son cinco centésimos de dólar.',
        'Five cents are five tenths of a dollar.|Cinco centavos son cinco décimos de dólar.',
        'The number of notebooks sets the decimal place.|La cantidad de cuadernos determina la posición decimal.',
        'How many cents are in one dollar?|¿Cuántos centavos hay en un dólar?',
        'One cent is $0.01, so five cents are $0.05. Writing $7.50 instead would show fifty cents beyond seven dollars.|Un centavo vale $0.01, así que cinco son $0.05. Escribir $7.50 indicaría cincuenta centavos además de los siete dólares.']
    ],
    model:'Write four copies of $3.68 as two columns of dollars and cents. Trade 200 cents for two dollars. Ask how a single calculation in cents confirms the regrouping.|Escribe cuatro veces $3.68 en dos columnas de dólares y centavos. Cambia 200 centavos por dos dólares. Pregunta cómo confirma la reagrupación un solo cálculo en centavos.',
    task:'A club buys seven badges for one dollar and forty-six cents each. Find the total first in cents and then in dollars. Show how to regroup the cents and estimate to check your answer.|Un club compra siete insignias a un dólar con cuarenta y seis centavos cada una. Halla el total primero en centavos y luego en dólares. Muestra cómo reagrupar los centavos y estima para revisar tu respuesta.',
    fields:[['Total cents|Centavos en total',1022],['Total dollars|Total en dólares',10.22]],
    why:'7 × 146 = 1,022 cents. Ten groups of 100 leave 22 cents, so the total is $10.22. Seven times $1.50 gives a nearby $10.50.|7 × 146 = 1,022 centavos. Diez grupos de 100 dejan 22 centavos, así que el total es $10.22. Siete veces $1.50 da una estimación cercana de $10.50.',
    rubric:'Compare the units of the two answers. If the learner writes $102.20, use the estimated price of $1.50 to check the size of the product.|Compara las unidades de las dos respuestas. Si escribe $102.20, usa el precio aproximado de $1.50 para comprobar el tamaño del producto.'
  },
  '5.3F': {
    short:'Share hundredths in rows|Reparte centésimos en filas',
    terms:[
      ['Dividend|Dividendo','The amount being divided into equal groups.|Cantidad que se divide en grupos iguales.'],
      ['Equal share|Parte igual','One group when an amount is divided so every group has the same value.|Un grupo de un reparto en el que todos los grupos tienen el mismo valor.']
    ],
    cues:[
      'Share one and forty-four hundredths among twelve groups. Draw one row for each group and use one cell for each hundredth.|Reparte un entero y cuarenta y cuatro centésimos entre doce grupos. Dibuja una fila por grupo y usa una casilla por centésimo.',
      'Trade the whole for one hundred hundredths. Add the forty-four more before arranging the cells in rows.|Cambia el entero por cien centésimos. Suma los otros cuarenta y cuatro antes de colocar las casillas en filas.',
      'Find the value of one row. If the total doubles but the number of rows stays fixed, how does each share change?|Halla el valor de una fila. Si se duplica el total y no cambia la cantidad de filas, ¿cómo cambia cada parte?'
    ],
    board:[
      ['Dividend|Dividendo','Cells|Casillas','Rows|Filas','Cells per row|Casillas por fila','Share|Parte'],
      ['1.44','?','12','?','?'],['2.88','?','12','?','?']
    ],
    build:[['Cells for 1.44|Casillas de 1.44',144],['Cells per row for 1.44|Casillas por fila de 1.44',12],['One share of 1.44|Una parte de 1.44',0.12],['Cells for 2.88|Casillas de 2.88',288],['Cells per row for 2.88|Casillas por fila de 2.88',24],['One share of 2.88|Una parte de 2.88',0.24]],
    reason:['What happens if you put two identical twelve-row rectangles side by side, lining up their rows?|¿Qué pasa si colocas dos rectángulos idénticos de doce filas uno junto al otro, alineando sus filas?',
      'The row length and each share double.|Se duplican el largo de cada fila y el valor de cada parte.',
      'There are twice as many rows and the same share.|Hay el doble de filas y la misma parte.',
      'Each cell doubles in value.|Se duplica el valor de cada casilla.',
      'Trace a row across the joined rectangles.|Sigue una fila a lo largo de los dos rectángulos unidos.',
      'Each row grows from 12 to 24 hundredths. Its value grows from 0.12 to 0.24 while the number of groups stays twelve.|Cada fila pasa de 12 a 24 centésimos. Su valor pasa de 0.12 a 0.24 y la cantidad de grupos sigue siendo doce.'],
    warmups:[
      ['How many hundredths are in one and five hundredths?|¿Cuántos centésimos hay en un entero y cinco centésimos?',
        '105','15','150','Trade one whole for a hundred hundredths.|Cambia un entero por cien centésimos.',
        '100 hundredths plus 5 hundredths give 105 hundredths.|100 centésimos más 5 centésimos dan 105 centésimos.'],
      ['An array has sixty cells in ten equal rows. Each cell is worth one hundredth. What is one row worth?|Un arreglo tiene sesenta casillas en diez filas iguales. Cada casilla vale un centésimo. ¿Cuánto vale una fila?',
        '0.06','0.6','6','Find the number of cells in one row, then name their value.|Halla la cantidad de casillas de una fila y luego indica su valor.',
        '60 ÷ 10 = 6 cells. Six hundredths equal 0.06.|60 ÷ 10 = 6 casillas. Seis centésimos equivalen a 0.06.']
    ],
    checks:[
      ['How many cells must each row have to use the full rectangle?|¿Cuántas casillas debe tener cada fila para usar todo el rectángulo?',
        '8','12','84','Find the missing factor when twelve rows contain ninety-six cells.|Busca el factor que falta si doce filas contienen noventa y seis casillas.',
        '12 × 8 = 96. The number of rows is 12 and the number of cells in one row is 8.|12 × 8 = 96. Hay 12 filas y 8 casillas en cada fila.'],
      ['Why is the quotient eight hundredths instead of eight tenths?|¿Por qué es el cociente ocho centésimos en lugar de ocho décimos?',
        'Eight cells each have value 0.01.|Ocho casillas valen 0.01 cada una.',
        'Twelve rows always give hundredths.|Doce filas siempre dan centésimos.',
        'Eight cells each have value 0.1.|Ocho casillas valen 0.1 cada una.',
        'Read the stated value of one cell.|Lee el valor indicado para una casilla.',
        'One row is 8 × 0.01 = 0.08. Twelve rows give 12 × 0.08 = 0.96.|Una fila vale 8 × 0.01 = 0.08. Doce filas dan 12 × 0.08 = 0.96.']
    ],
    model:'Arrange paper squares worth one hundredth in twelve equal rows. Place a second identical array beside the first. Ask what doubled and what each cell still represents.|Acomoda cuadros de papel de un centésimo en doce filas iguales. Pon otro arreglo idéntico al lado. Pregunta qué se duplicó y cuánto sigue representando cada cuadro.',
    task:'Fifteen cups share 2.25 liters of juice equally. Draw fifteen equal rows of cells worth one hundredth of a liter. Record the total cells, cells per row and liters per cup. Check with multiplication.|Reparte 2.25 litros de jugo por igual en quince vasos. Dibuja quince filas iguales de casillas de un centésimo de litro. Anota las casillas totales, las de cada fila y los litros por vaso. Comprueba con una multiplicación.',
    fields:[['Total cells|Casillas totales',225],['Cells per row|Casillas por fila',15],['Liters per cup|Litros por vaso',0.15]],
    why:'2.25 liters are 225 hundredths. The array has 225 ÷ 15 = 15 cells per row, so each cup gets 0.15 liter. The check is 15 × 0.15 = 2.25.|2.25 litros son 225 centésimos. El arreglo tiene 225 ÷ 15 = 15 casillas por fila, así que cada vaso recibe 0.15 litros. Se comprueba con 15 × 0.15 = 2.25.',
    rubric:'Look for equal rows and a key for the cells. If the answer is 15 liters per cup, ask which is larger, one share or the entire amount.|Busca filas iguales y una clave para las casillas. Si responde 15 litros por vaso, pregunta qué cantidad es mayor, una porción o el total.'
  },
  '5.3G': {
    short:'Divide by place value|Divide por posiciones',
    terms:[
      ['Divisor|Divisor','The number you divide by. In equal sharing it can be the number of groups.|Número entre el que se divide. En un reparto equitativo puede ser la cantidad de grupos.'],
      ['Partial dividend|Dividendo parcial','The amount at one stage of long division after regrouping and bringing down a digit.|Cantidad que se reparte en un paso de la división larga después de reagrupar y bajar una cifra.']
    ],
    cues:[
      'Divide forty-five and thirty-six hundredths by eighteen. Place the decimal point in the quotient above the one in the dividend.|Divide cuarenta y cinco enteros y treinta y seis centésimos entre dieciocho. Coloca el punto decimal del cociente sobre el del dividendo.',
      'Eighteen fits twice into forty-five. The nine remaining ones become ninety tenths. Bring down the three tenths.|Dieciocho cabe dos veces en cuarenta y cinco. Las nueve unidades que sobran se convierten en noventa décimos. Baja los tres décimos.',
      'Finish the tenths and hundredths steps. Multiply the quotient by eighteen to check it.|Termina los pasos de los décimos y centésimos. Multiplica el cociente por dieciocho para comprobarlo.'
    ],
    board:[
      ['Place|Posición','Partial dividend|Dividendo parcial','Divisor','Quotient digit|Cifra del cociente','Remainder|Residuo'],
      ['Ones|Unidades','45','18','2','9'],['Tenths|Décimos','?','18','?','?'],['Hundredths|Centésimos','?','18','?','?']
    ],
    build:[['Tenths to divide|Décimos a dividir',93],['Tenths digit|Cifra de décimos',5],['Tenths remaining|Décimos restantes',3],['Hundredths to divide|Centésimos a dividir',36],['Hundredths digit|Cifra de centésimos',2],['Hundredths remaining|Centésimos restantes',0]],
    reason:['Which quotient has the correct size and place values?|¿Qué cociente tiene el tamaño y los valores de posición correctos?',
      '2.52','25.2','0.252',
      'Compare forty-five with two groups and three groups of eighteen.|Compara cuarenta y cinco con dos grupos y tres grupos de dieciocho.',
      'The result is between 2 and 3. The digits are 2 ones, 5 tenths and 2 hundredths. Multiplying 2.52 by 18 gives 45.36.|El resultado está entre 2 y 3. Son 2 unidades, 5 décimos y 2 centésimos. Multiplicar 2.52 por 18 da 45.36.'],
    warmups:[
      ['Twelve groups share 25.2 equally. After giving each group two ones, how many tenths remain to divide?|Doce grupos se reparten 25.2 por igual. Después de dar dos unidades a cada grupo, ¿cuántos décimos quedan para repartir?',
        '12','2','1','Subtract twenty-four and rename the remainder in tenths.|Resta veinticuatro y expresa el residuo en décimos.',
        '25.2 − 24 = 1.2, which is 12 tenths.|25.2 − 24 = 1.2, lo que equivale a 12 décimos.'],
      ['Which product checks a proposed quotient of 0.45 for 9 divided by 20?|¿Qué producto comprueba el cociente propuesto de 0.45 para 9 entre 20?',
        '0.45 × 20 = 9','0.45 × 9 = 4.05','9 × 20 = 180',
        'Which number was the divisor?|¿Qué número era el divisor?',
        'Multiplying the quotient by 20 must give the dividend, 9.|Al multiplicar el cociente por 20 se debe obtener el dividendo, 9.']
    ],
    checks:[
      ['After dividing thirty-seven by sixteen, what happens at the tenths step?|Después de dividir treinta y siete entre dieciséis, ¿qué sucede en el paso de los décimos?',
        '54 tenths give 3 tenths per piece and 6 tenths left.|54 décimos dan 3 décimos por tramo y sobran 6 décimos.',
        '4 tenths give 0 tenths per piece and 4 left.|4 décimos dan 0 décimos por tramo y sobran 4.',
        '54 tenths give 4 tenths per piece and 0 left.|54 décimos dan 4 décimos por tramo y sobran 0.',
        'Regroup the five whole meters left after cutting two meters for each piece.|Reagrupa los cinco metros enteros que quedan después de asignar dos metros a cada tramo.',
        '37 − 32 = 5. Bring down the 4 to get 54 tenths. Then 54 − 3 × 16 = 6 tenths.|37 − 32 = 5. Baja el 4 para obtener 54 décimos. Luego 54 − 3 × 16 = 6 décimos.'],
      ['Which piece length and multiplication check match the ribbon?|¿Qué longitud por tramo y qué comprobación corresponden a la cinta?',
        '2.34 m, 16 × 2.34 = 37.44','2.30 m, 16 × 2.30 = 36.80','23.4 m, 16 × 23.4 = 374.4',
        'Bring down the last four to make sixty-four hundredths.|Baja el último cuatro para obtener sesenta y cuatro centésimos.',
        '64 ÷ 16 = 4 gives four hundredths per piece. All sixteen pieces of 2.34 meters total 37.44 meters.|64 ÷ 16 = 4 da cuatro centésimos por tramo. Los dieciséis tramos de 2.34 metros suman 37.44 metros.']
    ],
    model:'Label each long-division line with its unit. Pause at the three remaining tenths and ask how they become thirty hundredths before bringing down the six.|Rotula cada línea de la división larga con su unidad. Detente en los tres décimos restantes y pregunta cómo pasan a treinta centésimos antes de bajar el seis.',
    task:'A rope measuring 32.64 meters is cut into 24 equal pieces. Show long division on paper. Enter the ones, tenths and hundredths digits of the length of each piece and the full length per piece. Verify your result.|Una cuerda de 32.64 metros se corta en 24 tramos iguales. Muestra la división larga en papel. Anota las cifras de unidades, décimos y centésimos de la longitud de cada tramo y la longitud completa por tramo. Verifica el resultado.',
    fields:[['Ones digit|Cifra de unidades',1],['Tenths digit|Cifra de décimos',3],['Hundredths digit|Cifra de centésimos',6],['Meters per piece|Metros por tramo',1.36]],
    why:'32 − 24 = 8 ones. The 86 tenths give 3 each and 14 left. The 144 hundredths give 6 each. The length is 1.36 meters, and 1.36 × 24 = 32.64.|32 − 24 = 8 unidades. Los 86 décimos dan 3 por tramo y sobran 14. Los 144 centésimos dan 6 por tramo. La longitud es 1.36 metros y 1.36 × 24 = 32.64.',
    rubric:'Look for the decimal points directly above each other and a final remainder of zero. If decimal placement is wrong, ask how many whole meters each piece can contain.|Busca los puntos decimales alineados y un residuo final de cero. Si el punto está mal colocado, pregunta cuántos metros enteros caben en cada tramo.'
  }
};

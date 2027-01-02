export default {
  '5.3H': {
    short:'Find a common partition|Busca una división común',
    terms:[
      ['Unlike denominators|Denominadores distintos','Bottom numbers that name different-sized parts of the same whole.|Números de abajo que indican partes de distinto tamaño del mismo entero.'],
      ['Common multiple|Múltiplo común','A number that is a multiple of each of the given numbers.|Número que puedes obtener al multiplicar cada uno de los números dados por algún entero.']
    ],
    cues:[
      'Draw equal meter strips. Mark five sixths of a meter on one and one fourth on another.|Dibuja tiras iguales de un metro. Marca cinco sextos de metro en una y un cuarto en otra.',
      'Mark each strip in twelfths without changing its length. Find how many twelfths cover each original part.|Divide cada tira en doceavos sin cambiar su longitud. Halla cuántos doceavos cubren cada parte original.',
      'Join the lengths to add. Line them up from the same end to subtract. How many twelfths do you get each time?|Une las longitudes para sumar. Alinéalas desde el mismo extremo para restar. ¿Cuántos doceavos obtienes en cada caso?'
    ],
    board:[
      ['Length in meters|Longitud en metros','Number of twelfths|Cantidad de doceavos'],
      ['5/6','?'],['1/4','?'],['5/6 + 1/4','?'],['5/6 − 1/4','?']
    ],
    build:[['Twelfths in 5/6|Doceavos en 5/6',10],['Twelfths in 1/4|Doceavos en 1/4',3],['Sum in twelfths|Suma en doceavos',13],['Difference in twelfths|Diferencia en doceavos',7]],
    reason:['Why does the sum extend past one meter?|¿Por qué supera un metro la suma?',
      'A fourth adds three twelfths, and only two twelfths were missing.|Un cuarto agrega tres doceavos y solo faltaban dos doceavos.',
      'Adding two fractions always gives more than one.|Sumar dos fracciones siempre da más de uno.',
      'The new denominator is ten, so the sum is over one.|El nuevo denominador es diez, así que la suma supera uno.',
      'Compare the empty part of the first strip with the length on the second strip.|Compara la parte vacía de la primera tira con la longitud marcada en la segunda.',
      '5/6 = 10/12 leaves a gap of 2/12. Adding 3/12 fills that gap and goes 1/12 past a meter.|5/6 = 10/12 deja un espacio de 2/12. Sumar 3/12 llena ese espacio y supera el metro por 1/12.'],
    warmups:[
      ['Which denominator lets you write both halves and fifths with whole-number counts of equal pieces?|¿Qué denominador permite expresar medios y quintos con cantidades enteras de piezas iguales?',
        '10','7','5','Find a multiple that both two and five divide evenly.|Busca un múltiplo que se pueda dividir exactamente entre dos y entre cinco.',
        'A half is 5/10 and a fifth is 2/10. Each can be made of whole tenths.|Un medio es 5/10 y un quinto es 2/10. Ambos se forman con décimos completos.'],
      ['What is three fourths minus one half of the same whole?|¿Cuánto es tres cuartos menos un medio del mismo entero?',
        '1/4','2/4','2/2','Rename the half as fourths.|Expresa el medio en cuartos.',
        '3/4 − 2/4 = 1/4. Subtract the counts of equal parts.|3/4 − 2/4 = 1/4. Resta las cantidades de partes iguales.']
    ],
    checks:[
      ['What must be true about the pieces you count together?|¿Qué condición deben cumplir las partes que cuentas juntas?',
        'One twelfth must have the same size on both strips.|Un doceavo debe medir lo mismo en ambas tiras.',
        'The numerator must be the same in both fractions.|El numerador debe ser igual en las dos fracciones.',
        'The two shaded parts must be identical.|Las dos partes sombreadas deben ser idénticas.',
        'Imagine taking a twelfth of a much longer strip.|Imagina tomar un doceavo de una tira mucho más larga.',
        'Equal wholes give equal twelfths. Then 2/3 covers eight of those pieces and 1/4 covers three.|Enteros iguales dan doceavos iguales. Entonces 2/3 cubre ocho de esas piezas y 1/4 cubre tres.'],
      ['Which pair gives the sum and then the difference?|¿Qué par da primero la suma y luego la diferencia?',
        '11/12, 5/12','3/7, 1/7','11/12, 7/12',
        'Use eight twelfths as the starting length for both operations.|Usa ocho doceavos como longitud inicial en ambas operaciones.',
        '8/12 + 3/12 = 11/12 and 8/12 − 3/12 = 5/12. The piece size stays fixed.|8/12 + 3/12 = 11/12 y 8/12 − 3/12 = 5/12. El tamaño de las piezas no cambia.']
    ],
    model:'Fold one strip into sixths and another into fourths. Split the sixths in two and the fourths in three. Ask why a shared tick spacing helps with both joining and comparing lengths.|Dobla una tira en sextos y otra en cuartos. Divide los sextos en dos y los cuartos en tres. Pregunta por qué una misma separación entre marcas ayuda a unir y comparar longitudes.',
    task:'A green ribbon is three fifths of a meter long. A gold ribbon is one fourth of a meter long. Draw meter strips in twentieths. How long are the ribbons together? How much longer is the green ribbon? Give both counts in twentieths.|Una cinta verde mide tres quintos de metro y una dorada mide un cuarto de metro. Dibuja tiras de un metro en veinteavos. ¿Cuánto miden las cintas juntas? ¿Cuánto más mide la verde? Da ambas cantidades en veinteavos.',
    fields:[['Twentieths together|Veinteavos en total',17],['Extra twentieths of green|Veinteavos de más de la verde',7]],
    why:'3/5 = 12/20 and 1/4 = 5/20. Join them to get 17/20 meter. Compare them to find a difference of 7/20 meter.|3/5 = 12/20 y 1/4 = 5/20. Al unirlas se obtienen 17/20 de metro. Al compararlas se halla una diferencia de 7/20 de metro.',
    rubric:'Check that the strips share the same whole. If the sum has denominator nine, ask how many twentieths are in each original part and which sizes can be counted together.|Comprueba que las tiras usen el mismo entero. Si el denominador de la suma es nueve, pregunta cuántos veinteavos tiene cada parte original y qué tamaños se pueden contar juntos.'
  },
  '5.3K': {
    short:'Combine fractions and decimals|Combina fracciones y decimales',
    terms:[
      ['Positive rational number|Número racional positivo','A number greater than zero that can be written as a fraction of whole numbers with a nonzero denominator.|Número mayor que cero que puede escribirse como fracción de números enteros con denominador distinto de cero.'],
      ['Equivalent forms|Formas equivalentes','Different names for the same number, such as one half and five tenths.|Distintas maneras de expresar un mismo número, como un medio y cinco décimos.']
    ],
    cues:[
      'A roll has two and six tenths meters of paper. Add half a meter and then cut off eighty-five hundredths of a meter.|Un rollo tiene dos metros y seis décimos de metro de papel. Agrega medio metro y después corta ochenta y cinco centésimos de metro.',
      'Write the half as fifty hundredths. Use the same unit to track the amount after each change.|Expresa el medio como cincuenta centésimos. Usa la misma unidad para seguir la cantidad después de cada cambio.',
      'Calculate the two new lengths. Can you check the final length by undoing the cut and the addition?|Calcula las dos nuevas longitudes. ¿Puedes comprobar la longitud final deshaciendo el corte y la suma?'
    ],
    board:[
      ['Action|Acción','Change (m)|Cambio (m)','Length now (m)|Longitud actual (m)'],
      ['Start|Inicio','—','2.60'],['Join|Unir','+ 1/2','?'],['Cut|Cortar','− 0.85','?']
    ],
    build:[['After joining (m)|Después de unir (m)',3.1],['After cutting (m)|Después de cortar (m)',2.25]],
    reason:['Which calculation reverses both changes in the correct order?|¿Qué cálculo deshace ambos cambios en el orden correcto?',
      '2.25 + 0.85 − 0.50 = 2.60','2.25 − 0.85 + 0.50 = 1.90','2.25 + 0.85 + 0.50 = 3.60',
      'Undo the last action first.|Deshaz primero la última acción.',
      'Put back 0.85 meter to recover 3.10 meters. Remove the extra half meter to get the starting length.|Devuelve 0.85 metros para recuperar 3.10 metros. Quita el medio metro adicional para volver a la longitud inicial.'],
    warmups:[
      ['Which decimal is equal to two fifths?|¿Qué decimal equivale a dos quintos?',
        '0.4','0.25','0.02','Express fifths as tenths.|Expresa los quintos en décimos.',
        '2/5 = 4/10 = 0.4.|2/5 equivale a 4/10, es decir, 0.4.'],
      ['What is the difference between 3.05 and 1.8?|¿Cuál es la diferencia entre 3.05 y 1.8?',
        '1.25','2.97','1.35','Write both values in hundredths.|Expresa ambos valores en centésimos.',
        '3.05 − 1.80 = 1.25. Add 1.80 to check that you return to 3.05.|3.05 − 1.80 = 1.25. Suma 1.80 para comprobar que vuelves a 3.05.']
    ],
    checks:[
      ['How much water is in the bottle just before pouring any out?|¿Cuánta agua hay en la botella justo antes de sacar agua?',
        '1.95 L','1.50 L','1.55 L','Express three fourths as hundredths of a liter.|Expresa tres cuartos en centésimos de litro.',
        '3/4 = 0.75 and 1.20 + 0.75 = 1.95 liters.|3/4 = 0.75 y 1.20 + 0.75 = 1.95 litros.'],
      ['Which result accounts for both changes?|¿Qué resultado toma en cuenta ambos cambios?',
        '1.60 L','2.30 L','0.85 L','The second change removes water from the new amount.|El segundo cambio quita agua de la nueva cantidad.',
        '1.95 − 0.35 = 1.60 liters. The net gain is 0.40 liter because 0.75 − 0.35 = 0.40.|1.95 − 0.35 = 1.60 litros. El aumento total es de 0.40 litros porque 0.75 − 0.35 = 0.40.']
    ],
    model:'Mark a paper roll in hundredths of a meter. Write the added half meter as 0.50. Ask whether the roll ends longer or shorter than it started before computing the final length.|Marca un rollo de papel en centésimos de metro. Escribe el medio metro añadido como 0.50. Antes de calcular, pregunta si el rollo terminará más largo o más corto que al inicio.',
    task:'A bowl holds 2.35 kilograms of clay. A class uses three fifths of a kilogram, then adds 0.48 kilogram. Show both changes on paper. Give the amount after using clay and the amount at the end in kilograms.|Un recipiente tiene 2.35 kilogramos de arcilla. Una clase usa tres quintos de kilogramo y luego agrega 0.48 kilogramos. Muestra ambos cambios en papel. Da la cantidad después de usar arcilla y la cantidad final en kilogramos.',
    fields:[['Kilograms after use|Kilogramos después del uso',1.75],['Final kilograms|Kilogramos finales',2.23]],
    why:'3/5 = 0.60. First 2.35 − 0.60 = 1.75 kilograms. Then 1.75 + 0.48 = 2.23 kilograms, a net loss of 0.12 kilogram.|3/5 = 0.60. Primero, 2.35 − 0.60 = 1.75 kilogramos. Después, 1.75 + 0.48 = 2.23 kilogramos, una pérdida total de 0.12 kilogramos.',
    rubric:'Ask how the learner changed fifths to hundredths. If the amount increases overall, compare the clay used with the clay added before reviewing the arithmetic.|Pregunta cómo convirtió quintos a centésimos. Si al final aumenta la cantidad, compara la arcilla usada con la agregada antes de revisar los cálculos.'
  },
  '5.3I': {
    short:'Repeat fractional areas|Repite áreas fraccionarias',
    terms:[
      ['Repeated group|Grupo repetido','The same quantity used several times to form a product.|Cantidad que se usa varias veces para formar un producto.'],
      ['Area unit|Unidad de área','An area chosen as one whole for comparison, such as one equal-sized tile.|Área elegida como un entero para comparar, por ejemplo, una baldosa del mismo tamaño que las demás.']
    ],
    cues:[
      'Four identical flower beds each have two thirds of their area planted. Draw the beds as equal rectangles.|Cuatro jardines idénticos tienen cada uno dos tercios de su área plantada. Dibújalos como rectángulos iguales.',
      'Cut each rectangle into three equal parts and shade two. Slide the shaded pieces together to make full beds.|Divide cada rectángulo en tres partes iguales y sombrea dos. Junta las piezas sombreadas para formar jardines completos.',
      'Find the planted area for two beds and for all four. State your totals in thirds and in whole beds with extra thirds.|Halla el área plantada de dos jardines y de los cuatro. Expresa cada total en tercios y en jardines completos con los tercios sobrantes.'
    ],
    board:[
      ['Beds|Jardines','Planted thirds in all|Tercios plantados','Full beds|Jardines completos','Extra thirds|Tercios sobrantes'],
      ['1','2','0','2'],['2','?','?','?'],['4','?','?','?']
    ],
    build:[['Thirds for 2 beds|Tercios de 2 jardines',4],['Full beds from 2 planted in part|Jardines completos de los 2',1],['Extra thirds for 2 beds|Tercios sobrantes de 2 jardines',1],['Thirds for 4 beds|Tercios de 4 jardines',8],['Whole beds for 4 beds planted in part|Jardines completos de los 4',2],['Extra thirds for 4 beds|Tercios sobrantes de 4 jardines',2]],
    reason:['Why does the denominator stay three when you use four beds?|¿Por qué se mantiene el denominador tres al usar cuatro jardines?',
      'Each piece still covers one third of one bed.|Cada pieza sigue cubriendo un tercio de un jardín.',
      'The four beds together now represent one bed.|Los cuatro jardines juntos ahora representan un jardín.',
      'Multiplying always leaves every denominator unchanged.|Multiplicar siempre deja todos los denominadores iguales.',
      'Choose one bed as the unit and compare a single piece with it.|Elige un jardín como unidad y compara una sola pieza con él.',
      '4 × 2/3 counts eight pieces the size of one third of a bed. The planted area equals 2 2/3 beds.|4 × 2/3 cuenta ocho piezas de un tercio de jardín. El área plantada equivale a 2 2/3 jardines.'],
    warmups:[
      ['What sum shows three groups of one fourth?|¿Qué suma muestra tres grupos de un cuarto?',
        '1/4 + 1/4 + 1/4','3/4 + 3/4 + 3/4','1/3 + 1/3 + 1/3',
        'Use one copy of the given fraction for each group.|Usa una copia de la fracción dada por cada grupo.',
        'Three copies of 1/4 give 3/4.|Tres copias de 1/4 dan 3/4.'],
      ['How many whole squares and extra fifths can you make from eleven one-fifth pieces?|¿Cuántos cuadrados completos y quintos sobrantes puedes formar con once piezas de un quinto?',
        '2 wholes and 1 fifth|2 enteros y 1 quinto','1 whole and 1 fifth|1 entero y 1 quinto','2 wholes and 2 fifths|2 enteros y 2 quintos',
        'Group five pieces at a time.|Agrupa cinco piezas a la vez.',
        'Two groups of five use ten fifths. One fifth remains.|Dos grupos de cinco usan diez quintos. Sobra un quinto.']
    ],
    checks:[
      ['How many fifths are shaded across the three rectangles?|¿Cuántos quintos se sombrean entre los tres rectángulos?',
        '6','2','15','Count shaded pieces only, keeping one rectangle as the whole.|Cuenta solo las piezas sombreadas y conserva un rectángulo como entero.',
        'Each rectangle contributes two shaded fifths. Three groups of two give six fifths.|Cada rectángulo aporta dos quintos sombreados. Tres grupos de dos dan seis quintos.'],
      ['Which expression measures the shaded area in units of one rectangle?|¿Qué expresión mide el área sombreada en unidades de un rectángulo?',
        '6/5 = 1 + 1/5','6/15 = 2/5','3/5 = 1/5 + 2/5',
        'How many of the six shaded pieces fill one rectangle?|¿Cuántas de las seis piezas sombreadas llenan un rectángulo?',
        'Five fifths fill one rectangle and one fifth remains. The fraction 6/15 would use all three rectangles together as the whole.|Cinco quintos llenan un rectángulo y sobra un quinto. La fracción 6/15 usaría los tres rectángulos juntos como entero.']
    ],
    model:'Cut out the two shaded thirds from each rectangle. Have learners assemble complete rectangles. Ask why the total can exceed one bed while each shaded part is smaller than one.|Recorta los dos tercios sombreados de cada rectángulo. Pide que armen rectángulos completos. Pregunta por qué el total puede superar un jardín aunque cada parte sombreada sea menor que uno.',
    task:'Five equal floor tiles each have three fourths of their area painted. Sketch the tiles and rearrange the painted pieces. How many fourths of one tile are painted in all? Give the number of full tiles and extra fourths.|Cinco baldosas iguales tienen cada una tres cuartos de su área pintada. Dibuja las baldosas y reordena las partes pintadas. ¿Cuántos cuartos de una baldosa están pintados en total? Indica las baldosas completas y los cuartos sobrantes.',
    fields:[['Painted fourths|Cuartos pintados',15],['Whole tiles|Baldosas completas',3],['Extra fourths|Cuartos sobrantes',3]],
    why:'5 × 3/4 = 15/4. Twelve fourths cover three whole tiles, leaving three fourths. The painted area equals 3 3/4 tiles.|5 × 3/4 = 15/4. Doce cuartos cubren tres baldosas completas y sobran tres cuartos. El área pintada equivale a 3 3/4 baldosas.',
    rubric:'Check the unit of area. If the learner gives 15/20, ask whether that expresses a fraction of all five tiles or an area measured in single tiles.|Comprueba la unidad de área. Si responde 15/20, pregunta si eso expresa una fracción de las cinco baldosas juntas o un área medida en baldosas individuales.'
  },
  '5.3J': {
    short:'Share or count pieces|Reparte o cuenta piezas',
    terms:[
      ['Unit fraction|Fracción unitaria','A fraction with numerator one, representing one equal part of a whole.|Fracción de numerador uno que representa una de las partes iguales de un entero.'],
      ['Group size|Tamaño de un grupo','The amount in one group. We can find it by sharing or use it to count groups.|Cantidad que corresponde a un grupo. Se puede hallar al repartir o usar para contar grupos.']
    ],
    cues:[
      'Draw a rectangle worth one whole and shade one fourth. Share the shaded part equally between two people.|Dibuja un rectángulo que valga un entero y sombrea un cuarto. Reparte lo sombreado por igual entre dos personas.',
      'Split every fourth in half to see the size of one share. Now draw two whole rectangles and cut them into fourths.|Divide cada cuarto por la mitad para ver el tamaño de una parte. Ahora dibuja dos rectángulos enteros y divídelos en cuartos.',
      'Compare sharing a fourth with counting fourths in two wholes. What does the answer count in each drawing?|Compara repartir un cuarto con contar los cuartos de dos enteros. ¿Qué representa la respuesta en cada dibujo?'
    ],
    board:[
      ['Drawing|Dibujo','Known amount|Cantidad dada','What to count|Qué contar','Count|Cantidad'],
      ['Share|Reparto','1/4 ÷ 2','Equal pieces in one whole after splitting|Partes iguales del entero tras dividir','?'],
      ['Group|Agrupación','2 ÷ 1/4','Fourth-size pieces in two wholes|Cuartos en dos enteros','?']
    ],
    build:[['Denominator of one share|Denominador de una parte',8],['Fourth-size groups|Grupos de un cuarto',8]],
    reason:['What do the two counts mean?|¿Qué significan las dos cantidades?',
      'Each person gets 1/8 of a whole. Two wholes hold 8 fourths.|Cada persona recibe 1/8 de entero. En dos enteros caben 8 cuartos.',
      'Both quotients are 8 wholes.|Ambos cocientes son 8 enteros.',
      'Both quotients are 1/8 of a whole.|Ambos cocientes son 1/8 de entero.',
      'In which drawing do you need the size of just one piece?|¿En cuál dibujo necesitas saber el tamaño de una sola pieza?',
      'One drawing uses 8 as a denominator. The other counts 8 separate pieces of size one fourth.|Un dibujo usa el 8 como denominador. El otro cuenta 8 piezas distintas de un cuarto cada una.'],
    warmups:[
      ['A whole strip is split into three thirds. Each third is split in half. How many equal pieces cover the strip now?|Una tira se divide en tres tercios y cada tercio se parte por la mitad. ¿Cuántas piezas iguales cubren ahora la tira?',
        '6','5','3','Each of the original pieces makes a pair.|Cada pieza original forma un par.',
        'Three pairs give six equal pieces. Each piece is one sixth.|Tres pares forman seis piezas iguales. Cada una es un sexto.'],
      ['How many half-meter pieces fit in three meters?|¿Cuántos tramos de medio metro caben en tres metros?',
        '6','3','1.5','Draw two halves in every meter.|Dibuja dos medios en cada metro.',
        'Each meter holds two halves, so three meters hold six halves.|En cada metro caben dos medios, así que en tres metros caben seis medios.']
    ],
    checks:[
      ['What does each person receive when one third is divided equally between two people?|¿Qué recibe cada persona al repartir un tercio por igual entre dos personas?',
        '1/6 of a strip|1/6 de tira','2/3 of a strip|2/3 de tira','6 strips|6 tiras',
        'Cut every third into two equal pieces to see the new unit.|Divide cada tercio en dos partes iguales para ver la nueva unidad.',
        'Two equal pieces fill each third. Six of the smaller pieces fill a whole, so each person gets 1/6.|Dos partes iguales llenan cada tercio. Seis piezas pequeñas llenan un entero, así que cada persona recibe 1/6.'],
      ['What does two divided by one third count in the other drawing?|¿Qué cuenta dos entre un tercio en el otro dibujo?',
        '6 pieces of size 1/3|6 piezas de 1/3','2 pieces of size 1/3|2 piezas de 1/3','1 piece of size 1/6|1 pieza de 1/6',
        'Count the thirds in one whole strip, then include the second strip.|Cuenta los tercios de una tira entera e incluye después la segunda tira.',
        'Each whole strip contains three thirds, so two strips contain six pieces that are each one third of a strip.|Cada tira entera contiene tres tercios, así que dos tiras contienen seis piezas de un tercio de tira cada una.']
    ],
    model:'Put one quarter of a paper rectangle between two partners. Fold it equally, then unfold a whole rectangle divided the same way. Compare with cutting two full rectangles into fourths.|Pon un cuarto de un rectángulo de papel entre dos compañeros. Dóblalo por la mitad y despliega un rectángulo entero dividido de la misma forma. Compara con cortar dos rectángulos completos en cuartos.',
    task:'Share one fifth of a sheet equally among three artists. Then cut three full sheets into fifths. Draw both area models. Write the fraction each artist gets and the number of fifths cut in the second drawing.|Reparte un quinto de hoja por igual entre tres artistas. Luego corta tres hojas completas en quintos. Dibuja ambos modelos de área. Escribe la fracción que recibe cada artista y la cantidad de quintos del segundo dibujo.',
    fields:[['Numerator for one artist, simplest form|Numerador por artista, forma simplificada',1],['Denominator for one artist, simplest form|Denominador por artista, forma simplificada',15],['Fifths in 3 sheets|Quintos en 3 hojas',15]],
    why:'Splitting every fifth into three equal pieces makes fifteen parts in one sheet. One artist gets 1/15 sheet. In the second model, 3 × 5 = 15 pieces each measure 1/5 sheet.|Dividir cada quinto en tres partes iguales da quince partes en una hoja. Cada artista recibe 1/15 de hoja. En el segundo modelo hay 3 × 5 = 15 piezas de 1/5 de hoja cada una.',
    rubric:'Ask the learner to point to one share, then to all fifteen pieces in the second drawing. The units should distinguish one fifteenth of a sheet from fifteen fifth-size pieces.|Pide que señale una parte del reparto y luego las quince piezas del segundo dibujo. Las unidades deben distinguir un quinceavo de hoja de quince piezas de un quinto.'
  },
  '5.3L': {
    short:'Check both quotients|Comprueba ambos cocientes',
    terms:[
      ['Quotient|Cociente','The number that tells how many groups fit or how large each equal share is.|Número que indica cuántos grupos caben o cuánto mide cada parte igual.'],
      ['Inverse operations|Operaciones inversas','Operations that undo each other. Multiply a quotient by its divisor to recover the dividend.|Operaciones que se deshacen entre sí. Multiplica un cociente por su divisor para recuperar el dividendo.']
    ],
    cues:[
      'A baker cuts three loaves into eighths. How many pieces of one eighth does the baker get?|Una persona corta tres panes en octavos. ¿Cuántas piezas de un octavo obtiene?',
      'Now the baker shares one eighth of a loaf equally among three people. Each share is a smaller fraction of one loaf.|Ahora reparte un octavo de pan por igual entre tres personas. Cada parte es una fracción más pequeña de un pan.',
      'Calculate both quotients. For the second, record the denominator of the unit fraction. Check each answer by multiplying.|Calcula ambos cocientes. Para el segundo, anota el denominador de la fracción unitaria. Comprueba cada respuesta multiplicando.'
    ],
    board:[
      ['Division|División','Result to enter|Dato que debes anotar','Value|Valor'],
      ['3 ÷ 1/8','Number of pieces|Número de piezas','?'],['1/8 ÷ 3','Denominator of one share|Denominador de una parte','?']
    ],
    build:[['Number of eighths in 3|Cantidad de octavos en 3',24],['Denominator after sharing|Denominador tras repartir',24]],
    reason:['Which multiplication checks the size of one share of the eighth?|¿Qué multiplicación comprueba el tamaño de una parte del octavo repartido?',
      '1/24 × 3 = 1/8','24 × 1/8 = 3','3 × 1/8 = 3/8',
      'The three people together should get exactly the amount shared.|Las tres personas juntas deben recibir exactamente la cantidad repartida.',
      'Three shares of 1/24 add up to 3/24 = 1/8. Multiplying 24 by 1/8 checks the other problem.|Tres porciones de 1/24 suman 3/24 = 1/8. Multiplicar 24 por 1/8 comprueba el otro problema.'],
    warmups:[
      ['How many one-sixth portions fit in five wholes?|¿Cuántas porciones de un sexto caben en cinco enteros?',
        '30','5/6','1/30','Count six portions per whole.|Cuenta seis porciones por entero.',
        '5 ÷ 1/6 = 5 × 6 = 30. Each group of six portions fills one whole.|5 ÷ 1/6 = 5 × 6 = 30. Cada grupo de seis porciones llena un entero.'],
      ['One half is shared among five people equally. What fraction of the whole does each receive?|Se reparte un medio por igual entre cinco personas. ¿Qué fracción del entero recibe cada una?',
        '1/10','5/2','10',
        'Imagine splitting both halves of the whole into five equal parts each.|Imagina dividir cada una de las dos mitades del entero en cinco partes iguales.',
        'Five equal shares of 1/10 make 5/10, or 1/2.|Cinco porciones iguales de 1/10 forman 5/10, o 1/2.']
    ],
    checks:[
      ['Which result and check match four divided by one fifth?|¿Qué resultado y comprobación corresponden a cuatro entre un quinto?',
        '20, 20 × 1/5 = 4','1/20, 1/20 × 4 = 1/5','4/5, 4/5 × 5 = 4',
        'The divisor in the check must be one fifth.|El divisor que usas en la comprobación debe ser un quinto.',
        'Each of four wholes contains five fifths. Twenty copies of one fifth make four.|Cada uno de los cuatro enteros contiene cinco quintos. Veinte veces un quinto forman cuatro.'],
      ['How do you check one fifth divided by four?|¿Cómo compruebas un quinto entre cuatro?',
        '1/20 × 4 = 1/5','20 × 1/5 = 4','1/5 × 4 = 4/5',
        'The product must recover the original one fifth.|El producto debe recuperar el quinto original.',
        'Sharing 1/5 in four equal parts gives 1/20 each. Four twentieths equal one fifth.|Repartir 1/5 en cuatro partes iguales da 1/20 por parte. Cuatro veinteavos equivalen a un quinto.']
    ],
    model:'Write two related division stories on separate cards. Circle the dividend in each. Ask learners to build multiplication checks and explain why one product must be three and the other one eighth.|Escribe dos historias de división relacionadas en tarjetas distintas. Encierra cada dividendo. Pide que construyan comprobaciones con multiplicación y expliquen por qué un producto debe ser tres y el otro un octavo.',
    task:'A cook has six cups of rice and a scoop that holds one fourth of a cup. How many full scoops fit? Now share one fourth of a cup equally among six bowls. State the share per bowl as a unit fraction. Check both divisions on paper.|Una persona tiene seis tazas de arroz y una cuchara que contiene un cuarto de taza. ¿Cuántas cucharadas completas caben? Ahora reparte un cuarto de taza por igual entre seis tazones. Expresa la parte por tazón como fracción unitaria. Comprueba ambas divisiones en papel.',
    fields:[['Full scoops in 6 cups|Cucharadas completas en 6 tazas',24],['Numerator per bowl|Numerador por tazón',1],['Denominator per bowl|Denominador por tazón',24]],
    why:'6 ÷ 1/4 = 24 scoops, and 24 × 1/4 = 6 cups. In the other order, 1/4 ÷ 6 = 1/24 cup per bowl. Six shares give 6/24 = 1/4 cup.|6 ÷ 1/4 = 24 cucharadas y 24 × 1/4 = 6 tazas. En el otro orden, 1/4 ÷ 6 = 1/24 de taza por tazón. Seis partes dan 6/24 = 1/4 de taza.',
    rubric:'Look for two different units, scoops and cups per bowl. If both quotients are 24, ask whether each bowl could hold more rice than the total shared.|Busca dos unidades diferentes, cucharadas y tazas por tazón. Si ambos cocientes son 24, pregunta si cada tazón podría recibir más arroz que el total repartido.'
  }
};

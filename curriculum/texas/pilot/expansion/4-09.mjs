export default {
  '4.9A': {
    short:'Display every measurement|Representa cada medida',
    terms:[
      ['Frequency|Frecuencia','How many times a value appears in a set of data.|Número de veces que aparece un valor en un conjunto de datos.'],
      ['Stem-and-leaf plot|Diagrama de tallo y hojas','A display that groups numbers by their first digits. Each leaf supplies the final digit of one observation.|Diagrama que agrupa números por sus primeras cifras. Cada hoja da la última cifra de una observación.']
    ],
    cues:[
      'Seven plants have heights of twelve, fourteen, fourteen, nineteen, twenty, twenty and twenty-three centimeters.|Siete plantas miden doce, catorce, catorce, diecinueve, veinte, veinte y veintitrés centímetros.',
      'Use the tens digit as the stem and each ones digit as a leaf. Two leaves of four on stem one mean two plants are fourteen centimeters tall.|Usa las decenas como tallo y cada cifra de las unidades como hoja. Dos hojas con cuatro en el tallo uno representan dos plantas de catorce centímetros.',
      'Find the missing leaf and count the plants in each row. Make a dot plot on paper and keep all repeated values.|Halla la hoja que falta y cuenta las plantas de cada fila. Haz un diagrama de puntos en papel y conserva todos los valores repetidos.'
    ],
    board:[
      ['Stem (tens)|Tallo (decenas)','First leaves|Primeras hojas','Last leaf|Última hoja','Plants|Plantas'],
      ['1','2, 4, 4','?','?'],['2','0, 0','?','?']
    ],
    build:[['Last leaf on stem 1|Última hoja del tallo 1',9],['Plants from 10 to 19 cm|Plantas de 10 a 19 cm',4],['Last leaf on stem 2|Última hoja del tallo 2',3],['Plants from 20 to 29 cm|Plantas de 20 a 29 cm',3]],
    reason:['Why does the row for stem two need two zeros?|¿Por qué necesita dos ceros la fila del tallo dos?',
      'Each zero stands for a different plant measuring 20 cm.|Cada cero representa una planta distinta de 20 cm.',
      'Each zero represents a plant of height 0 cm.|Cada cero representa una planta de 0 cm.',
      'The zeros mark two missing observations.|Los ceros marcan dos observaciones que faltan.',
      'Combine the stem with one leaf at a time.|Combina el tallo con una hoja a la vez.',
      'Two tens and zero ones make 20. The value 20 occurs twice, so it needs two leaves.|Dos decenas y cero unidades forman 20. El valor 20 aparece dos veces, así que necesita dos hojas.'],
    warmups:[
      ['A list of scores is 3, 5, 5, 3, 5, 4. What is the frequency of five?|Una lista de puntajes es 3, 5, 5, 3, 5, 4. ¿Cuál es la frecuencia del cinco?',
        '3','5','6','Mark each occurrence of five once.|Marca una vez cada aparición del cinco.',
        'Five occurs in positions two, three and five. Its frequency is 3.|El cinco aparece en los lugares dos, tres y cinco. Su frecuencia es 3.'],
      ['A dot plot has one dot per jump. Three jumps are each one and a half feet long. Where do the three dots go?|Un diagrama tiene un punto por salto. Tres saltos miden un pie y medio cada uno. ¿Dónde van los tres puntos?',
        'Stacked above 1 1/2|Apilados sobre 1 1/2','Above 1, 2 and 3|Sobre 1, 2 y 3','One dot above 4 1/2|Un punto sobre 4 1/2',
        'Each dot marks the distance of one jump.|Cada punto señala la distancia de un salto.',
        'The three distances match, so all three dots belong above the same mark.|Las tres distancias coinciden, por lo que los tres puntos van sobre la misma marca.']
    ],
    checks:[
      ['What equal step size places all four ribbon lengths on consecutive marks?|¿Qué intervalo igual permite colocar las cuatro longitudes de cinta en marcas consecutivas?',
        '1/2 foot|1/2 pie','1 foot|1 pie','2 feet|2 pies',
        'Find the distance from the first length to the next different length.|Halla la distancia entre la primera longitud y la siguiente longitud distinta.',
        'Starting at 1/2 foot, equal half-foot steps give 1, 1 1/2 and 2 feet.|Desde 1/2 pie, los pasos de medio pie dan 1, 1 1/2 y 2 pies.'],
      ['How many dots go above each mark from shortest to longest?|¿Cuántos puntos van sobre cada marca, de menor a mayor longitud?',
        '1, 2, 1, 3','1, 1, 1, 1','1, 2, 3, 1',
        'Cross off one ribbon in the list each time you draw a dot.|Tacha una cinta de la lista cada vez que dibujes un punto.',
        'There is one half-foot ribbon, two one-foot ribbons, one ribbon of a foot and a half, and three two-foot ribbons. The seven dots account for all ribbons.|Hay una cinta de medio pie, dos de un pie, una de un pie y medio y tres de dos pies. Los siete puntos representan todas las cintas.']
    ],
    model:'Give each plant a card with its height. Move the cards to rows for tens. Ask learners to record a leaf for every card and compare the leaf count with the number of dots on a plot.|Asigna a cada planta una tarjeta con su altura. Agrupa las tarjetas por decenas. Pide una hoja por tarjeta y compara la cantidad de hojas con la de puntos en un diagrama.',
    task:'The lengths of six shells in inches are 1/4, 1/2, 1/4, 3/4, 1, 1/2. Make a frequency table and draw a dot plot with quarter-inch steps. Write how you know no shell was lost.|Las longitudes de seis conchas en pulgadas son 1/4, 1/2, 1/4, 3/4, 1, 1/2. Haz una tabla de frecuencias y un diagrama de puntos con intervalos de un cuarto de pulgada. Explica cómo sabes que no faltó ninguna concha.',
    fields:[['Dots at 1/4 inch|Puntos en 1/4 de pulgada',2],['Dots at 1/2 inch|Puntos en 1/2 pulgada',2],['Dots at 3/4 inch|Puntos en 3/4 de pulgada',1],['Dots at 1 inch|Puntos en 1 pulgada',1]],
    why:'The two quarter-inch shells and two half-inch shells each make stacks of two. The other two lengths have one dot each. The check is 2 + 2 + 1 + 1 = 6.|Las dos conchas de un cuarto de pulgada y las dos de media pulgada forman dos columnas de dos puntos. Las otras dos longitudes tienen un punto cada una. Se comprueba con 2 + 2 + 1 + 1 = 6.',
    rubric:'Inspect equal spacing and the inch label. If the learner plots just four points, ask which shells share a measurement and how the display can keep both.|Revisa el espaciado uniforme y la unidad en pulgadas. Si solo dibuja cuatro puntos, pregunta qué conchas miden lo mismo y cómo puede representar ambas.'
  },
  '4.9B': {
    short:'Read counts and amounts|Interpreta frecuencias y cantidades',
    terms:[
      ['Frequency table|Tabla de frecuencias','A table pairing each value with the number of times it occurs.|Tabla que muestra cada valor y cuántas veces aparece.'],
      ['Total length|Longitud total','The sum of all the lengths, counting every item in each group.|Suma de las longitudes que incluye todos los objetos de cada grupo.']
    ],
    cues:[
      'A craft box holds string pieces of two different lengths. Each dot represents one piece of string.|Una caja de manualidades contiene trozos de cordón de dos longitudes. Cada punto representa un trozo de cordón.',
      'Count the dots in each row. To find the length in that row, add the same length once per dot.|Cuenta los puntos de cada fila. Para hallar la longitud de esa fila, suma una vez la misma longitud por cada punto.',
      'Complete the frequencies and lengths in feet. How much string is in the box altogether?|Completa las frecuencias y las longitudes en pies. ¿Cuánto cordón hay en la caja en total?'
    ],
    board:[
      ['Feet per piece|Pies por trozo','Dots|Puntos','Pieces|Trozos','Total feet|Pies en total'],
      ['1/2','● ● ●','?','?'],['3/4','● ●','?','?'],['All pieces|Todos los trozos','—','?','?']
    ],
    build:[['Half-foot pieces|Trozos de medio pie',3],['Feet from half-foot pieces|Pies en trozos de medio pie',1.5],['Three-quarter-foot pieces|Trozos de tres cuartos de pie',2],['Feet from longer pieces|Pies en trozos más largos',1.5],['Pieces in all|Trozos en total',5],['Feet in all|Pies en total',3]],
    reason:['Why do the two rows give the same total length?|¿Por qué dan la misma longitud total las dos filas?',
      'Three halves and two groups of three fourths both make six fourths.|Tres medios y dos grupos de tres cuartos dan seis cuartos cada uno.',
      'The groups have the same number of pieces.|Los grupos tienen la misma cantidad de trozos.',
      'Each dot always means one foot.|Cada punto siempre significa un pie.',
      'Express each half-foot piece in fourths of a foot.|Expresa cada trozo de medio pie en cuartos de pie.',
      '3 × 2/4 = 6/4 and 2 × 3/4 = 6/4. Both groups measure a foot and a half.|3 × 2/4 = 6/4 y 2 × 3/4 = 6/4. Ambos grupos miden un pie y medio.'],
    warmups:[
      ['A stem-and-leaf plot uses tens for stems. Stem three has leaves two, two and seven. How many values in this row exceed thirty-five?|En un diagrama de tallo y hojas, los tallos son decenas. El tallo tres tiene las hojas dos, dos y siete. ¿Cuántos valores de esta fila superan treinta y cinco?',
        '1','2','3','Read each leaf together with its stem.|Lee cada hoja junto con su tallo.',
        'The row shows 32, 32 and 37. Only 37 exceeds 35.|La fila muestra 32, 32 y 37. Solo 37 supera a 35.'],
      ['On a dot plot, two dots over one fourth and one dot over one half show lengths in yards. What is the total length?|En un diagrama, dos puntos sobre un cuarto y uno sobre un medio muestran longitudes en yardas. ¿Cuánto suman?',
        '1 yard|1 yarda','3/4 yard|3/4 de yarda','3 yards|3 yardas',
        'Write a length for each dot, including the repeated one.|Escribe una longitud por punto, incluida la repetida.',
        '1/4 + 1/4 + 1/2 = 1 yard. Three dots mean three pieces.|1/4 + 1/4 + 1/2 = 1 yarda. Tres puntos representan tres trozos.']
    ],
    checks:[
      ['Which sum includes every bag in the table?|¿Qué suma incluye todas las bolsas de la tabla?',
        '0.5 + 0.5 + 1.25','0.5 + 1.25','0.5 + 1.25 + 1.25',
        'Check which mass has a frequency of two.|Comprueba qué masa tiene una frecuencia de dos.',
        'Each of the two lighter bags adds 0.5 kg. Only one bag adds 1.25 kg.|Cada una de las dos bolsas más ligeras aporta 0.5 kg. Solo una bolsa aporta 1.25 kg.'],
      ['A student reports a total of 1.75 kilograms. What correction is needed?|Alguien obtiene un total de 1.75 kilogramos. ¿Qué corrección hace falta?',
        'Add 0.5 kg to get 2.25 kg.|Sumar 0.5 kg para obtener 2.25 kg.',
        'Add 1.25 kg to get 3 kg.|Sumar 1.25 kg para obtener 3 kg.',
        'Keep 1.75 kg because there are two rows.|Conservar 1.75 kg porque hay dos filas.',
        'How many bags do the two rows represent?|¿Cuántas bolsas representan las dos filas?',
        'One half-kilogram bag was missed. The two lighter bags total 1 kg. Add 1.25 kg for 2.25 kg.|Faltó una bolsa de medio kilogramo. Las dos más ligeras suman 1 kg. Al agregar 1.25 kg se obtienen 2.25 kg.']
    ],
    model:'Place one piece of string by each dot. Compare the group with more pieces to the group with longer pieces. Ask learners to justify the two totals using fourths.|Pon un trozo de cordón junto a cada punto. Compara el grupo con más trozos con el grupo de trozos más largos. Pide que justifiquen ambos totales usando cuartos.',
    task:'A table lists three jars holding 0.25 liter each and two jars holding 0.5 liter each. Find the total liters in each group and in all five jars. Draw one dot per jar and explain your sums.|Una tabla muestra tres frascos con 0.25 litros cada uno y dos con 0.5 litros cada uno. Halla los litros de cada grupo y de los cinco frascos juntos. Dibuja un punto por frasco y explica tus sumas.',
    fields:[['Liters in 3 smaller jars|Litros en los 3 frascos pequeños',0.75],['Liters in 2 larger jars|Litros en los 2 frascos grandes',1],['Total liters|Litros en total',1.75]],
    why:'0.25 + 0.25 + 0.25 = 0.75 liter. The other jars hold 0.5 + 0.5 = 1 liter. Together they hold 1.75 liters.|0.25 + 0.25 + 0.25 = 0.75 litros. Los otros frascos contienen 0.5 + 0.5 = 1 litro. Juntos contienen 1.75 litros.',
    rubric:'Compare the five dots with the five addends. If the total is 0.75, ask whether that value represents one group or both.|Compara los cinco puntos con los cinco sumandos. Si el total es 0.75, pregunta si ese valor representa un grupo o los dos.'
  }
};

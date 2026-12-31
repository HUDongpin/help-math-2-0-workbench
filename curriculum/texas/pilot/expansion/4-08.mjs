export default {
  '4.8A': {
    short:'Compare unit sizes|Compara unidades',
    terms:[
      ['Customary units|Unidades usuales de EE. UU.','Units such as inches, feet and yards that belong to the same measurement system.|Unidades como pulgadas, pies y yardas que pertenecen al mismo sistema de medidas.'],
      ['Metric units|Unidades métricas','Units such as meters and centimeters related by groups of ten.|Unidades como metros y centímetros que se relacionan mediante grupos de diez.']
    ],
    cues:[
      'Imagine laying rulers end to end. One foot has twelve inches. One meter has one hundred centimeters.|Imagina varias reglas colocadas una tras otra. Un pie tiene doce pulgadas. Un metro tiene cien centímetros.',
      'Measure two feet with foot rulers and then in inches. The length stays fixed while your count changes.|Mide dos pies con reglas de un pie y después en pulgadas. La longitud se mantiene aunque cambie la cantidad.',
      'Complete both pairs of rows. Explain why using the smaller unit gives a bigger count for the same length.|Completa los dos pares de filas. Explica por qué obtienes una cantidad mayor al usar la unidad más pequeña para medir la misma longitud.'
    ],
    board:[
      ['Length|Longitud','Smaller unit|Unidad menor','Count|Cantidad'],
      ['1 foot|1 pie','Inch|Pulgada','12'],['2 feet|2 pies','Inch|Pulgada','?'],
      ['1 meter|1 metro','Centimeter|Centímetro','100'],['2 meters|2 metros','Centimeter|Centímetro','?']
    ],
    build:[['Inches in 2 feet|Pulgadas en 2 pies',24],['Centimeters in 2 meters|Centímetros en 2 metros',200]],
    reason:['Why do two feet and twenty-four inches describe the same length?|¿Por qué dos pies y veinticuatro pulgadas describen la misma longitud?',
      'A foot covers twelve inch-long spaces.|Un pie cubre doce espacios de una pulgada.',
      'A foot covers twenty-four inch-long spaces.|Un pie cubre veinticuatro espacios de una pulgada.',
      'A larger count always means a longer object.|Una cantidad mayor siempre indica un objeto más largo.',
      'Count the blocks of 12 inches. How many blocks make two feet?|Cuenta los bloques de 12 pulgadas. ¿Cuántos bloques forman dos pies?',
      'Two groups of twelve inches cover two feet without changing the length measured.|Dos grupos de doce pulgadas cubren dos pies sin cambiar la longitud medida.'],
    warmups:[
      ['A pound contains sixteen ounces. Which is heavier, one pound or one ounce?|Una libra contiene dieciséis onzas. ¿Qué pesa más, una libra o una onza?',
        'One pound|Una libra','One ounce|Una onza','They weigh the same.|Pesan lo mismo.',
        'Which unit takes sixteen copies of the other?|¿Qué unidad se forma con dieciséis de la otra?',
        'A pound has the weight of sixteen one-ounce portions.|Una libra pesa lo mismo que dieciséis porciones de una onza.'],
      ['A kilogram contains one thousand grams. Which measure is less than one kilogram?|Un kilogramo contiene mil gramos. ¿Qué medida es menor que un kilogramo?',
        '900 grams|900 gramos','1,000 grams|1,000 gramos','1,100 grams|1,100 gramos',
        'Use a thousand grams as your reference.|Usa mil gramos como referencia.',
        '900 grams are 100 grams short of one kilogram.|A 900 gramos les faltan 100 gramos para completar un kilogramo.']
    ],
    checks:[
      ['Which number of one-foot rulers reaches exactly one yard with no gaps or overlaps?|¿Cuántas reglas de un pie cubren exactamente una yarda sin dejar huecos ni superponerse?',
        '3','12','36','Think of how many foot-long sections are on a yardstick.|Piensa en las secciones de un pie de una regla de una yarda.',
        'A yard is larger than a foot. Its 36 inches form three groups of 12 inches, or 3 feet.|Una yarda es mayor que un pie. Sus 36 pulgadas forman tres grupos de 12 pulgadas, o 3 pies.'],
      ['Which statement correctly compares the two liquid units?|¿Qué afirmación compara correctamente las dos unidades de volumen líquido?',
        'One liter holds 1,000 milliliters.|Un litro equivale a 1,000 mililitros.',
        'One liter holds 100 milliliters.|Un litro equivale a 100 mililitros.',
        'One milliliter holds 1,000 liters.|Un mililitro equivale a 1,000 litros.',
        'Picture a liter bottle and a tiny dropper that holds a single milliliter.|Imagina una botella de un litro y un gotero que contiene un solo mililitro.',
        'The liter is the larger unit. A milliliter is one thousandth of a liter.|El litro es la unidad mayor. Un mililitro es la milésima parte de un litro.']
    ],
    model:'Lay two foot rulers beside a tape marked in inches. Mark the same endpoints on both scales. Repeat with meters and centimeters. Ask which number changes and why.|Coloca dos reglas de un pie junto a una cinta marcada en pulgadas. Señala los mismos extremos en ambas escalas. Repite con metros y centímetros. Pregunta qué número cambia y por qué.',
    task:'One gallon contains four quarts. One liter contains one thousand milliliters. Sketch each larger unit as equal smaller units or groups. How many quarts are in three gallons? How many milliliters are in two liters? Explain which unit is larger in each pair.|Un galón contiene cuatro cuartos de galón. Un litro contiene mil mililitros. Dibuja cada unidad mayor con unidades menores o grupos iguales. ¿Cuántos cuartos de galón hay en tres galones? ¿Cuántos mililitros hay en dos litros? Explica qué unidad es mayor en cada par.',
    fields:[['Quarts in 3 gallons|Cuartos de galón en 3 galones',12],['Milliliters in 2 liters|Mililitros en 2 litros',2000]],
    why:'Each gallon contains 4 quarts, so 3 × 4 = 12 quarts. Each liter contains 1,000 milliliters, so 2 × 1,000 = 2,000 milliliters. The gallon and liter are the larger units in their own pairs.|Cada galón contiene 4 cuartos de galón, así que 3 × 4 = 12 cuartos. Cada litro contiene 1,000 mililitros, así que 2 × 1,000 = 2,000 mililitros. El galón y el litro son las unidades mayores en sus respectivos pares.',
    rubric:'Ask the learner to label each group with a unit. If they compare 12 with 2,000 to decide which container is larger, ask whether the units match.|Pide que anote la unidad de cada grupo. Si compara 12 con 2,000 para decidir qué recipiente es mayor, pregunta si las unidades son iguales.'
  },
  '4.8B': {
    short:'Read a conversion table|Usa una tabla de equivalencias',
    terms:[
      ['Equivalent measures|Medidas equivalentes','Different ways to name the same amount, such as two feet and twenty-four inches.|Distintas formas de expresar la misma cantidad, como dos pies y veinticuatro pulgadas.'],
      ['Conversion factor|Factor de conversión','The number of one unit that fits in another, such as twelve inches per foot.|Cantidad de unidades de un tipo que forman otra unidad, como doce pulgadas por pie.']
    ],
    cues:[
      'A craft shop labels fabric in feet and inches. The first row shows an equal length in both units.|Una tienda de manualidades indica las medidas de tela en pies y pulgadas. La primera fila muestra la misma longitud en ambas unidades.',
      'To go from feet to inches, count twelve inches for each foot. To go back, make groups of twelve.|Para pasar de pies a pulgadas, cuenta doce pulgadas por cada pie. Para volver a pies, forma grupos de doce.',
      'Complete the fabric labels. How can the opposite operation check each label?|Completa las etiquetas de la tela. ¿Cómo puedes comprobar cada etiqueta con la operación inversa?'
    ],
    board:[
      ['Feet|Pies','Inches|Pulgadas'],['1','12'],['4','?'],['?','84'],['9','?']
    ],
    build:[['Inches in 4 feet|Pulgadas en 4 pies',48],['Feet in 84 inches|Pies en 84 pulgadas',7],['Inches in 9 feet|Pulgadas en 9 pies',108]],
    reason:['Which calculation converts eighty-four inches to feet?|¿Qué cálculo convierte ochenta y cuatro pulgadas a pies?',
      '84 ÷ 12 = 7','84 × 12 = 1,008','84 − 12 = 72',
      'How many complete groups of twelve fit in eighty-four?|¿Cuántos grupos completos de doce caben en ochenta y cuatro?',
      'One group of twelve inches is a foot. Seven groups give 84 inches, so the measure is 7 feet.|Un grupo de doce pulgadas forma un pie. Siete grupos dan 84 pulgadas, así que la medida es de 7 pies.'],
    warmups:[
      ['A chart shows one quart equals two pints. How many pints are in five quarts?|Una tabla muestra que un cuarto de galón equivale a dos pintas. ¿Cuántas pintas hay en cinco cuartos de galón?',
        '10','7','3','Draw one pair of pints for each quart.|Dibuja un par de pintas por cada cuarto de galón.',
        'Five groups of two pints make 10 pints.|Cinco grupos de dos pintas forman 10 pintas.'],
      ['A table shows one kilogram equals one thousand grams. How many kilograms equal three thousand grams?|Una tabla indica que un kilogramo equivale a mil gramos. ¿Cuántos kilogramos equivalen a tres mil gramos?',
        '3','30','300','Group the grams by thousands.|Agrupa los gramos de mil en mil.',
        '3,000 ÷ 1,000 = 3. Each group is a kilogram.|3,000 ÷ 1,000 = 3. Cada grupo es un kilogramo.']
    ],
    checks:[
      ['Which label gives the same length as eight yards?|¿Qué etiqueta indica la misma longitud que ocho yardas?',
        '24 feet|24 pies','11 feet|11 pies','8 feet|8 pies',
        'Use the row for one yard eight times.|Usa ocho veces la fila de una yarda.',
        'There are 3 feet per yard, so 8 × 3 = 24 feet.|Hay 3 pies por yarda, así que 8 × 3 = 24 pies.'],
      ['Which conversion and check fit the six hundred centimeters?|¿Qué conversión y comprobación corresponden a los seiscientos centímetros?',
        '6 m, 6 × 100 = 600 cm','60 m, 60 × 10 = 600 cm','600 m, 600 × 1 = 600 cm',
        'How many centimeters must each meter contain?|¿Cuántos centímetros debe tener cada metro?',
        '600 ÷ 100 = 6 meters. The check must use 100 centimeters per meter.|600 ÷ 100 = 6 metros. La comprobación debe usar 100 centímetros por metro.']
    ],
    model:'Cover one table entry at a time. Ask whether the new count should grow or shrink, then ask for an inverse calculation using the same two units.|Tapa un dato de la tabla a la vez. Pregunta si el número debe aumentar o disminuir y pide una operación inversa con las mismas dos unidades.',
    task:'Make two short tables. One mile equals 5,280 feet. One kilometer equals 1,000 meters. Record two miles in feet and seven thousand meters in kilometers. Explain why you use opposite operations.|Haz dos tablas pequeñas. Una milla equivale a 5,280 pies. Un kilómetro equivale a 1,000 metros. Expresa dos millas en pies y siete mil metros en kilómetros. Explica por qué usas operaciones inversas.',
    fields:[['Feet in 2 miles|Pies en 2 millas',10560],['Kilometers in 7,000 meters|Kilómetros en 7,000 metros',7]],
    why:'Count 2 groups of 5,280 to get 10,560 feet. Group 7,000 meters by thousands to get 7 kilometers. A smaller unit gives a larger count for the same length.|Cuenta 2 grupos de 5,280 para obtener 10,560 pies. Agrupa 7,000 metros de mil en mil para obtener 7 kilómetros. Una unidad menor da una cantidad mayor para la misma longitud.',
    rubric:'Look for two equivalence tables with unit labels. If both answers come from multiplication, ask which problem gives the number of small units and asks for large ones.|Busca dos tablas de equivalencias con unidades. Si usa multiplicación en ambos casos, pregunta en cuál problema se dan unidades pequeñas y se piden unidades grandes.'
  },
  '4.8C': {
    short:'Plan a school walk|Planea una caminata',
    terms:[
      ['Elapsed time|Tiempo transcurrido','The amount of time from the start of an event to its end.|Tiempo que pasa desde que empieza una actividad hasta que termina.'],
      ['Mass|Masa','A measure of how much matter is in an object, often given in grams or kilograms.|Medida de la cantidad de materia de un objeto, a menudo expresada en gramos o kilogramos.']
    ],
    cues:[
      'A class walks four laps of two hundred meters. Each lap takes five minutes. The class takes one ten-minute break.|Una clase da cuatro vueltas de doscientos metros. Cada vuelta dura cinco minutos. El grupo hace una sola pausa de diez minutos.',
      'Find what repeats on every lap. The break adds time without adding distance.|Identifica lo que se repite en cada vuelta. La pausa agrega tiempo sin agregar distancia.',
      'Calculate the distance and time for the laps. Then include the break. Sketch a timeline to check your totals.|Calcula la distancia y el tiempo de las vueltas. Después incluye la pausa. Dibuja una línea de tiempo para revisar los totales.'
    ],
    board:[
      ['Activity|Actividad','Meters|Metros','Minutes|Minutos'],
      ['One lap|Una vuelta','200','5'],['Four laps|Cuatro vueltas','?','?'],['One break|Una pausa','0','10'],['Laps and break|Vueltas y pausa','?','?']
    ],
    build:[['Meters in 4 laps|Metros en 4 vueltas',800],['Minutes walking|Minutos de caminata',20],['Total meters|Metros totales',800],['Total minutes|Minutos totales',30]],
    reason:['Which expression counts the total minutes and explains the break?|¿Qué expresión cuenta los minutos totales y tiene en cuenta la pausa?',
      '4 × 5 + 10, one break|4 × 5 + 10, una pausa',
      '4 × (5 + 10), one break per lap|4 × (5 + 10), una pausa por vuelta',
      '4 × 200 + 10, add the break to the distance|4 × 200 + 10, sumar la pausa a la distancia',
      'Name the unit for each number before combining them.|Di la unidad de cada número antes de combinarlos.',
      'Four five-minute laps take 20 minutes. One ten-minute break brings the total to 30 minutes.|Cuatro vueltas de cinco minutos tardan 20 minutos. Con una pausa de diez minutos, el total es de 30 minutos.'],
    warmups:[
      ['A snack box holds one kilogram of fruit. The class eats three hundred grams. How many grams remain?|Una caja contiene un kilogramo de fruta. La clase come trescientos gramos. ¿Cuántos gramos quedan?',
        '700','1,300','200','One kilogram contains one thousand grams.|Un kilogramo contiene mil gramos.',
        'Subtract the fruit eaten. 1,000 − 300 = 700 grams.|Resta la fruta que se comió. 1,000 − 300 = 700 gramos.'],
      ['Three tickets cost seventy-five cents each. You pay with three dollars. How many cents do you get back?|Tres boletos cuestan setenta y cinco centavos cada uno. Pagas con tres dólares. ¿Cuántos centavos te devuelven?',
        '75','225','25','Find the cost of all three tickets before subtracting it from three hundred cents.|Halla el costo de los tres boletos antes de restarlo de trescientos centavos.',
        '3 × 75 = 225 cents. The change is 300 − 225 = 75 cents.|3 × 75 = 225 centavos. El cambio es 300 − 225 = 75 centavos.']
    ],
    checks:[
      ['How many milliliters go into all six cups together?|¿Cuántos mililitros se sirven entre los seis vasos?',
        '1,500','250','500','Use one group of two hundred fifty milliliters for each cup.|Usa un grupo de doscientos cincuenta mililitros por vaso.',
        'Six equal servings give 6 × 250 = 1,500 milliliters poured.|Seis porciones iguales dan 6 × 250 = 1,500 mililitros servidos.'],
      ['Which calculation finds the juice left in the pitcher, in milliliters?|¿Qué cálculo da los mililitros de jugo que quedan en la jarra?',
        '2,000 − 6 × 250 = 500','2,000 − 250 = 1,750','2,000 + 6 × 250 = 3,500',
        'Convert both quantities to milliliters. Does pouring make the amount in the pitcher grow or shrink?|Convierte ambas cantidades a mililitros. ¿Hay más o menos jugo en la jarra después de servir?',
        'Two liters hold 2,000 milliliters. After pouring 1,500 milliliters, 500 remain.|Dos litros equivalen a 2,000 mililitros. Después de servir 1,500 mililitros quedan 500.']
    ],
    model:'Draw four equal walking segments and one shaded rest. Write meters under each segment and minutes above it. Ask why the rest has only one nonzero label.|Dibuja cuatro tramos iguales de caminata y una pausa sombreada. Escribe metros debajo y minutos encima de cada tramo. Pregunta por qué solo una de las medidas de la pausa es distinta de cero.',
    task:'A team starts packing at nine forty-five in the morning. It fills eight bags with two hundred fifty grams of rice each. Each bag takes three minutes. Then the team cleans up for six minutes. Show the total mass in kilograms and draw a timeline to the finish.|Un equipo empieza a empacar a las nueve y cuarenta y cinco de la mañana. Llena ocho bolsas con doscientos cincuenta gramos de arroz cada una. Cada bolsa tarda tres minutos. Luego limpia durante seis minutos. Muestra la masa total en kilogramos y dibuja una línea de tiempo hasta el final.',
    fields:[['Kilograms of rice|Kilogramos de arroz',2],['Total minutes|Minutos totales',30],['Finish hour|Hora de término',10],['Minutes past that hour|Minutos después de esa hora',15]],
    why:'8 × 250 = 2,000 grams, or 2 kilograms. Packing and cleaning take 8 × 3 + 6 = 30 minutes. Fifteen minutes bring the clock to 10:00 and fifteen more to 10:15.|8 × 250 = 2,000 gramos, o 2 kilogramos. Empacar y limpiar toma 8 × 3 + 6 = 30 minutos. En quince minutos son las 10:00 y en otros quince son las 10:15.',
    rubric:'Check that cleanup appears once and that the timeline crosses the hour after fifteen minutes. If the time is written as 9:75, ask how many minutes fill one hour.|Comprueba que aparezca una sola limpieza y que la línea cruce la hora después de quince minutos. Si escribe 9:75, pregunta cuántos minutos completan una hora.'
  }
};

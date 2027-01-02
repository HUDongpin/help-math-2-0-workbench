export default {
  '5.7': {
    short:'Convert before combining|Convierte antes de combinar',
    terms:[
      ['Conversion|Conversión','Expressing the same measurement in a different unit.|Expresar una misma medida en otra unidad.'],
      ['Equivalent length|Longitud equivalente','A length equal to another even when the number and unit are different.|Longitud igual a otra aunque se usen un número y una unidad diferentes.']
    ],
    cues:[
      'A spool holds three and a half yards of cord. A craft project uses thirty inches. One yard equals thirty-six inches.|Un carrete tiene tres yardas y media de cordón. Un proyecto usa treinta pulgadas. Una yarda equivale a treinta y seis pulgadas.',
      'Find the inches in three whole yards and the inches in half a yard. Combine them before subtracting the cut.|Halla las pulgadas de tres yardas enteras y las de media yarda. Súmalas antes de restar lo que se corta.',
      'Find the inches left, then express that length in feet. Remember that a foot has twelve inches.|Halla las pulgadas que quedan y expresa esa longitud en pies. Recuerda que un pie tiene doce pulgadas.'
    ],
    board:[
      ['Part|Parte','Measure|Medida','Unit|Unidad'],
      ['3 yards|3 yardas','?','Inches|Pulgadas'],['Half a yard|Media yarda','?','Inches|Pulgadas'],
      ['Full spool|Carrete completo','?','Inches|Pulgadas'],['After cut|Después del corte','?','Inches|Pulgadas'],
      ['After cut|Después del corte','?','Feet|Pies']
    ],
    build:[['Inches in 3 yards|Pulgadas en 3 yardas',108],['Inches in half a yard|Pulgadas en media yarda',18],['Initial inches|Pulgadas iniciales',126],['Inches left|Pulgadas restantes',96],['Feet left|Pies restantes',8]],
    reason:['Why do you divide by twelve at the end?|¿Por qué divides entre doce al final?',
      'Each group of twelve remaining inches makes one foot.|Cada grupo de doce pulgadas restantes forma un pie.',
      'Each remaining inch makes twelve feet.|Cada pulgada restante forma doce pies.',
      'Each yard has twelve inches.|Cada yarda tiene doce pulgadas.',
      'Compare the sizes of an inch and a foot.|Compara el tamaño de una pulgada y un pie.',
      'There are 96 inches left. Grouping them into sets of 12 gives 8 feet. The length stays the same.|Quedan 96 pulgadas. Al agruparlas de 12 en 12 se obtienen 8 pies. La longitud no cambia.'],
    warmups:[
      ['One liter contains one thousand milliliters. How many milliliters are in 1.25 liters?|Un litro contiene mil mililitros. ¿Cuántos mililitros hay en 1.25 litros?',
        '1,250','125','12,500','Break the amount into one liter and a quarter liter.|Separa la cantidad en un litro y un cuarto de litro.',
        'One liter gives 1,000 mL and a quarter liter gives 250 mL. The total is 1,250 mL.|Un litro da 1,000 mL y un cuarto de litro da 250 mL. El total es de 1,250 mL.'],
      ['One pound is sixteen ounces. How many pounds are forty ounces?|Una libra equivale a dieciséis onzas. ¿A cuántas libras equivalen cuarenta onzas?',
        '2.5','2.8','640',
        'Two pounds account for thirty-two ounces. What fraction of a pound is left?|Dos libras equivalen a treinta y dos onzas. ¿Qué fracción de libra queda?',
        'The remaining 8 ounces are half a pound. Altogether, 40 ÷ 16 = 2.5 pounds.|Las 8 onzas restantes son media libra. En total, 40 ÷ 16 = 2.5 libras.']
    ],
    checks:[
      ['Which calculation correctly converts the starting length to centimeters and subtracts the cut?|¿Qué cálculo convierte correctamente la longitud inicial a centímetros y resta el corte?',
        '240 cm − 65 cm = 175 cm','2,400 cm − 65 cm = 2,335 cm','240 cm − 6.5 cm = 233.5 cm',
        'Multiply the starting length in meters by the centimeters in one meter.|Multiplica la longitud inicial en metros por los centímetros que tiene un metro.',
        '2.4 × 100 gives 240 centimeters. Subtract 65 centimeters to leave 175 centimeters.|2.4 × 100 da 240 centímetros. Resta 65 centímetros y quedan 175 centímetros.'],
      ['How can you express the remaining tape in meters and check it?|¿Cómo puedes expresar la cinta restante en metros y comprobar el resultado?',
        '1.75 m, 1.75 × 100 = 175 cm','17.5 m, 17.5 × 10 = 175 cm','0.175 m, 0.175 × 1,000 = 175 cm',
        'A length between one hundred and two hundred centimeters should be between which two whole meters?|¿Entre qué dos metros enteros debe quedar una longitud de entre cien y doscientos centímetros?',
        '175 ÷ 100 = 1.75 meters. Adding the removed 0.65 meter returns the original 2.4 meters.|175 ÷ 100 = 1.75 metros. Al sumar los 0.65 metros cortados se recuperan los 2.4 metros iniciales.']
    ],
    model:'Stretch a yardstick beside a twelve-inch ruler. Have learners mark three and a half yards in inches on paper. Ask how to verify the final number of feet by converting back to inches.|Coloca una vara de una yarda junto a una regla de doce pulgadas. Pide que marquen en papel tres yardas y media en pulgadas. Pregunta cómo comprobar los pies finales al volver a pulgadas.',
    task:'A bag holds 3.2 kilograms of flour. A baker uses 750 grams. One kilogram contains 1,000 grams. Show the subtraction in grams and report the remaining amount in both grams and kilograms.|Una bolsa contiene 3.2 kilogramos de harina. Se usan 750 gramos. Un kilogramo contiene 1,000 gramos. Muestra la resta en gramos y expresa lo que queda en gramos y en kilogramos.',
    fields:[['Starting grams|Gramos iniciales',3200],['Grams left|Gramos restantes',2450],['Kilograms left|Kilogramos restantes',2.45]],
    why:'3.2 × 1,000 = 3,200 grams. After using 750 grams, 3,200 − 750 = 2,450 grams remain. Divide by 1,000 for 2.45 kilograms.|3.2 × 1,000 = 3,200 gramos. Después de usar 750 gramos quedan 3,200 − 750 = 2,450 gramos. Divide entre 1,000 para obtener 2.45 kilogramos.',
    rubric:'Check that both terms in the subtraction are grams. If the answer exceeds 3.2 kilograms, ask whether removing flour should increase the mass.|Verifica que ambos términos de la resta estén en gramos. Si la respuesta supera 3.2 kilogramos, pregunta si quitar harina debería aumentar la masa.'
  },
  '5.9A': {
    short:'Match the data to a display|Elige cómo representar los datos',
    terms:[
      ['Categorical data|Datos categóricos','Labels describing groups, such as colors or kinds of pets.|Etiquetas que describen grupos, como colores o tipos de mascotas.'],
      ['Numerical data|Datos numéricos','Counts or measurements with numerical values, such as a height or a number of pages.|Conteos o medidas con valores numéricos, como una altura o la cantidad de páginas.']
    ],
    cues:[
      'Six notebooks have covers in this order. Blue, green, blue, red, green, blue. Their page counts are twelve, sixteen, twenty, sixteen, sixteen and twelve.|Seis cuadernos tienen tapas en este orden. Azul, verde, azul, rojo, verde, azul. Sus cantidades de páginas son doce, dieciséis, veinte, dieciséis, dieciséis y doce.',
      'Use one table for the color categories and another for the page counts. Include each notebook once in each display.|Usa una tabla para los colores y otra para las cantidades de páginas. Incluye cada cuaderno una vez en cada representación.',
      'Complete the frequencies. Draw bars for the colors and dots for the page counts. How can you check both displays?|Completa las frecuencias. Dibuja barras para los colores y puntos para las cantidades de páginas. ¿Cómo puedes revisar ambas representaciones?'
    ],
    board:[
      ['Color','Bar height|Altura de barra','Pages|Páginas','Dots|Puntos'],
      ['Blue|Azul','?','12','?'],['Green|Verde','?','16','?'],['Red|Rojo','?','20','?']
    ],
    build:[['Blue covers|Tapas azules',3],['Dots at 12|Puntos en 12',2],['Green covers|Tapas verdes',2],['Dots at 16|Puntos en 16',3],['Red covers|Tapas rojas',1],['Dots at 20|Puntos en 20',1]],
    reason:['How can you check that each display accounts for all six notebooks?|¿Cómo compruebas que cada representación incluye los seis cuadernos?',
      'Add the bar heights separately from the dot counts. Both totals must be six.|Suma las alturas de las barras por separado de las cantidades de puntos. Ambos totales deben ser seis.',
      'Add the page labels to get six.|Suma las etiquetas de las páginas para obtener seis.',
      'There must be six different colors.|Debe haber seis colores distintos.',
      'How many times should a notebook appear in each display?|¿Cuántas veces debe aparecer un cuaderno en cada representación?',
      'A color bar counts notebooks in a category. Each dot counts one notebook at its page count. Both displays contain six observations.|Una barra de color cuenta los cuadernos de una categoría. Cada punto representa un cuaderno según su cantidad de páginas. Ambas representaciones contienen seis observaciones.'],
    warmups:[
      ['Which information is a category rather than a measurement?|¿Qué dato es una categoría y no una medida?',
        'Kind of tree|Tipo de árbol','Height in meters|Altura en metros','Trunk width in centimeters|Ancho del tronco en centímetros',
        'Which answer can be a name such as oak?|¿Qué respuesta podría ser un nombre como roble?',
        'A tree kind is a label. Height and width are numerical measurements.|Un tipo de árbol es una etiqueta. La altura y el ancho son medidas numéricas.'],
      ['A stem-and-leaf plot uses tens as stems. Which leaves go on stem two for 21, 24, 24 and 32?|En un diagrama con decenas como tallos, ¿qué hojas van en el tallo dos para 21, 24, 24 y 32?',
        '1, 4, 4','1, 4','1, 2, 4, 4','Keep every value in the twenties, including repeats.|Conserva todos los valores entre veinte y veintinueve, incluidas las repeticiones.',
        '21, 24 and 24 use stem 2. Both fours are needed. The 32 belongs on stem 3.|21, 24 y 24 usan el tallo 2. Hacen falta ambos cuatros. El 32 va en el tallo 3.']
    ],
    checks:[
      ['How high should the two color bars be if one unit represents one ribbon?|¿Qué altura deben tener las barras si una unidad representa una cinta?',
        'Red 3, blue 2|Rojo 3, azul 2','Red 2, blue 3|Rojo 2, azul 3','Red 1, blue 1|Rojo 1, azul 1',
        'Tally each color every time it appears.|Haz una marca por cada aparición de cada color.',
        'Three ribbons are red and two are blue. Both bars together account for five ribbons.|Tres cintas son rojas y dos azules. Las dos barras representan las cinco cintas.'],
      ['How many dots go above 0.5, 0.75 and 1 meter in that order?|¿Cuántos puntos van sobre 0.5, 0.75 y 1 metro en ese orden?',
        '2, 2, 1','1, 2, 1','2, 1, 2',
        'Which fraction and decimal name the same length?|¿Qué fracción y qué decimal indican la misma longitud?',
        'The lengths 1/2 and 0.5 are equal. Stack those dots together, stack the two at 0.75, and place one at 1. Use equal quarter-meter spacing.|Las longitudes 1/2 y 0.5 son iguales. Apila esos puntos juntos, coloca dos en 0.75 y uno en 1. Usa espacios iguales de un cuarto de metro.']
    ],
    model:'Give each notebook a card with a color and a page count. Sort once by category and again by number. Ask why numerical labels need equal spacing while category names can be reordered.|Asigna a cada cuaderno una tarjeta con color y número de páginas. Ordena por categoría y luego por número. Pregunta por qué las etiquetas numéricas necesitan intervalos iguales y los nombres de categorías se pueden reordenar.',
    task:'Five posters have themes of space, sea, sea, space and sea. Their widths in feet are 1, 1.5, 2, 1 and 1.5. Draw a bar graph of themes and a dot plot of widths. Enter the heights of both bars and the dot counts.|Cinco carteles tienen los temas espacio, mar, mar, espacio y mar. Sus anchos en pies son 1, 1.5, 2, 1 y 1.5. Dibuja una gráfica de barras de los temas y un diagrama de puntos de los anchos. Anota las alturas de ambas barras y las cantidades de puntos.',
    fields:[['Space posters|Carteles del espacio',2],['Sea posters|Carteles del mar',3],['Dots at 1 foot|Puntos en 1 pie',2],['Dots at 1.5 feet|Puntos en 1.5 pies',2],['Dots at 2 feet|Puntos en 2 pies',1]],
    why:'The bar counts are 2 and 3. The dot stacks are 2, 2 and 1. Both displays represent five posters. The numerical marks are half a foot apart.|Las barras indican 2 y 3. Las columnas de puntos muestran 2, 2 y 1. Ambas gráficas representan cinco carteles. Las marcas numéricas están separadas por medio pie.',
    rubric:'Check bar labels, a zero baseline and equal intervals on the dot plot. If one dot is missing, ask the learner to match one poster at a time to each display.|Revisa las etiquetas, el inicio de las barras en cero y los intervalos iguales del diagrama. Si falta un punto, pide que relacione cada cartel con ambas gráficas.'
  },
  '5.9B': {
    short:'Keep pairs together|Conserva los pares',
    terms:[
      ['Scatterplot|Diagrama de dispersión','A graph with a point for each pair of numerical observations.|Gráfica con un punto por cada par de observaciones numéricas.'],
      ['Discrete data|Datos discretos','Values counted separately, such as whole numbers of attempts or goals.|Valores que se cuentan por separado, como cantidades enteras de intentos o goles.']
    ],
    cues:[
      'Four players take shots. In order, they take three, four, four and six shots. They miss one, three, one and two shots.|Cuatro jugadores hacen tiros. En orden, hacen tres, cuatro, cuatro y seis tiros. Fallan uno, tres, uno y dos tiros.',
      'Subtract the misses from the shots for each player. Keep the number of shots and the number of goals together.|Resta los fallos de los tiros de cada jugador. Mantén juntos el número de tiros y el de goles.',
      'Plot the pairs in player order. How can two players have the same first coordinate and different heights?|Grafica los pares en el orden de los jugadores. ¿Cómo pueden dos jugadores tener la misma primera coordenada y alturas distintas?'
    ],
    board:[
      ['x · shots|x · tiros','y · goals|y · goles'],['3','?'],['4','?'],['4','?'],['6','?']
    ],
    build:[['Goals for player 1|Goles del jugador 1',2],['Goals for player 2|Goles del jugador 2',1],['Goals for player 3|Goles del jugador 3',3],['Goals for player 4|Goles del jugador 4',4]],
    reason:['Why are two points directly above four shots?|¿Por qué hay dos puntos justo encima de cuatro tiros?',
      'Two players took four shots but scored different numbers of goals.|Dos jugadores hicieron cuatro tiros, pero marcaron distintas cantidades de goles.',
      'Four shots must always give four goals.|Cuatro tiros siempre deben dar cuatro goles.',
      'The two scores need to be added into one point.|Los dos puntajes se deben sumar en un solo punto.',
      'Compare the misses of the second and third players.|Compara los fallos del segundo y del tercer jugador.',
      'One player scored 4 − 3 = 1 goal and the other scored 4 − 1 = 3 goals. Plot both (4, 1) and (4, 3).|Un jugador marcó 4 − 3 = 1 gol y el otro marcó 4 − 1 = 3 goles. Marca tanto (4, 1) como (4, 3).'],
    warmups:[
      ['A horizontal axis counts games and a vertical axis counts wins. What does (5, 3) mean?|El eje horizontal cuenta partidos y el vertical cuenta victorias. ¿Qué significa (5, 3)?',
        '5 games, 3 wins|5 partidos, 3 victorias','3 games, 5 wins|3 partidos, 5 victorias','5 games, 2 wins|5 partidos, 2 victorias',
        'Match the first coordinate with the horizontal label.|Relaciona la primera coordenada con la etiqueta horizontal.',
        'The first count is 5 games. The second is 3 wins. The other two games were not wins.|La primera cantidad es de 5 partidos. La segunda es de 3 victorias. Los otros dos partidos no fueron victorias.'],
      ['Which observations give two counts you could pair on a scatterplot?|¿Qué observaciones dan dos conteos que puedes emparejar en un diagrama de dispersión?',
        'Books and pages read by each student|Libros y páginas que leyó cada estudiante',
        'Favorite color and favorite season|Color y estación favoritos',
        'Name and favorite fruit|Nombre y fruta favorita',
        'Each point needs two numbers from the same observation.|Cada punto necesita dos números de una misma observación.',
        'Books and pages are both counts for each reader. The other choices give categories or names.|Los libros y las páginas son conteos de cada lector. Las otras opciones dan categorías o nombres.']
    ],
    checks:[
      ['Which set of points keeps books on the horizontal axis and each sticker count with its reader?|¿Qué conjunto mantiene los libros en el eje horizontal y las calcomanías de cada lector con sus libros?',
        '(1, 2), (2, 5), (2, 4), (4, 7)','(2, 1), (5, 2), (4, 2), (7, 4)','(1, 2), (2, 9), (4, 7)',
        'Use one point for each reader. Check both coordinate labels.|Usa un punto por lector. Revisa las etiquetas de ambas coordenadas.',
        'The four separate points keep the books first and the stickers second. Two readers share a horizontal coordinate.|Los cuatro puntos separados conservan primero los libros y después las calcomanías. Dos lectores comparten una coordenada horizontal.'],
      ['What does the vertical gap above two books represent?|¿Qué representa la separación vertical sobre dos libros?',
        'One sticker separates two readers who each read two books.|Hay una calcomanía de diferencia entre dos lectores que leyeron dos libros cada uno.',
        'The two readers differ by one book.|Los dos lectores se diferencian en un libro.',
        'One reader earned nine stickers.|Un lector ganó nueve calcomanías.',
        'Compare the second coordinates for the two matching book counts.|Compara las segundas coordenadas de los dos conteos iguales de libros.',
        'The points are (2, 5) and (2, 4). Their sticker counts differ by 5 − 4 = 1.|Los puntos son (2, 5) y (2, 4). Sus cantidades de calcomanías difieren en 5 − 4 = 1.']
    ],
    model:'Give each player a card listing shots and misses. Calculate goals on that card before plotting. Ask how sorting the goal counts independently could create a false pair.|Asigna a cada jugador una tarjeta con tiros y fallos. Calcula los goles en esa tarjeta antes de graficar. Pregunta cómo se podría crear un par falso al ordenar los goles por separado.',
    task:'Plot these pairs of puzzles tried and puzzles solved. Use (2, 1), (3, 3), (3, 2), (5, 4) and (6, 4). Label the axes. Count the points, find both heights above three attempts and explain what they mean.|Grafica estos pares de acertijos intentados y resueltos. Usa (2, 1), (3, 3), (3, 2), (5, 4) y (6, 4). Rotula los ejes. Cuenta los puntos, halla ambas alturas sobre tres intentos y explica qué representan.',
    fields:[['Number of points|Cantidad de puntos',5],['Lower height at 3 attempts|Altura menor en 3 intentos',2],['Upper height at 3 attempts|Altura mayor en 3 intentos',3]],
    why:'All five pairs are different. Two points have first coordinate 3. One player solved two of three puzzles and the other solved all three.|Los cinco pares son distintos. Dos puntos tienen primera coordenada 3. Una persona resolvió dos de tres acertijos y la otra resolvió los tres.',
    rubric:'Check for five separate points, including two at height four and two above input three. Ask why a line connecting players would suggest a sequence that was never given.|Busca cinco puntos separados, incluidos dos a altura cuatro y dos sobre la entrada tres. Pregunta por qué una línea entre jugadores sugeriría una secuencia que no se dio.'
  },
  '5.9C': {
    short:'Solve from a display|Resuelve con una gráfica',
    terms:[
      ['Observation|Observación','One recorded value or pair of values in a data set.|Un valor o par de valores registrado en un conjunto de datos.'],
      ['Combined frequency|Frecuencia combinada','The total count for selected groups that do not overlap.|Suma de las cantidades de grupos seleccionados que no se superponen.']
    ],
    cues:[
      'A class records the number of laps each runner completes. Each dot in a row represents one runner.|Una clase registra cuántas vueltas completa cada corredor. Cada punto de una fila representa a un corredor.',
      'Count runners first. Multiply the number of runners in each row by the laps each one completes.|Cuenta primero a los corredores. Multiplica la cantidad de corredores de cada fila por las vueltas que completa cada uno.',
      'Fill both columns. Which row has the most runners, and which row accounts for the most laps?|Completa ambas columnas. ¿Qué fila tiene más corredores y cuál representa más vueltas?'
    ],
    board:[
      ['Laps each|Vueltas por persona','Dots|Puntos','Runners|Corredores','Group laps|Vueltas del grupo'],
      ['1','● ● ● ●','?','?'],['2','● ● ●','?','?'],['4','● ●','?','?']
    ],
    build:[['Runners with 1 lap|Corredores de 1 vuelta',4],['Total from 1-lap group|Total del grupo de 1 vuelta',4],['Runners with 2 laps|Corredores de 2 vueltas',3],['Total from 2-lap group|Total del grupo de 2 vueltas',6],['Runners with 4 laps|Corredores de 4 vueltas',2],['Total from 4-lap group|Total del grupo de 4 vueltas',8]],
    reason:['Why does the smallest group complete the most laps in all?|¿Por qué completa más vueltas en total el grupo más pequeño?',
      'Its two runners each complete four laps, giving eight laps.|Sus dos corredores completan cuatro vueltas cada uno, para un total de ocho.',
      'Each dot represents four runners in every row.|Cada punto representa cuatro corredores en todas las filas.',
      'Two dots always represent more laps than four dots.|Dos puntos siempre representan más vueltas que cuatro puntos.',
      'Compare the values per runner as well as the number of dots.|Compara los valores por corredor además de las cantidades de puntos.',
      'The groups complete 4, 6 and 8 laps. A larger frequency does not guarantee a larger total when each runner does a different number of laps.|Los grupos completan 4, 6 y 8 vueltas. Una frecuencia mayor no garantiza un total mayor si cambia la cantidad de vueltas por corredor.'],
    warmups:[
      ['A stem-and-leaf plot uses tens for stems. Stem one has leaves two, five, nine. Stem two has leaves one, four. How many values are at least fifteen?|En un diagrama, los tallos son decenas. El tallo uno tiene hojas dos, cinco y nueve. El tallo dos tiene hojas uno y cuatro. ¿Cuántos valores son de quince en adelante?',
        '4','3','2',
        'Include fifteen itself and all values on stem two.|Incluye el quince y todos los valores del tallo dos.',
        'The qualifying values are 15, 19, 21 and 24. Only 12 is below 15.|Los valores que cumplen son 15, 19, 21 y 24. Solo 12 está por debajo de 15.'],
      ['A scatterplot of games and goals has points (2, 3), (2, 5) and (4, 6). How many goals in all were scored by the players with exactly two games?|Un diagrama de partidos y goles tiene puntos (2, 3), (2, 5) y (4, 6). ¿Cuántos goles sumaron los jugadores con exactamente dos partidos?',
        '8','2','14','Select the points with first coordinate two.|Elige los puntos cuya primera coordenada es dos.',
        'The two qualifying points show 3 and 5 goals. Together those players scored 8.|Los dos puntos que cumplen muestran 3 y 5 goles. Juntos esos jugadores marcaron 8.']
    ],
    checks:[
      ['How many readers read either one or two books?|¿Cuántos lectores leyeron uno o dos libros?',
        '5','3','8',
        'Count the dots in the first two groups. Each dot means one reader.|Cuenta los puntos de los dos primeros grupos. Cada punto representa un lector.',
        'There are two readers at one book and three at two books. Together that makes 2 + 3 = 5 readers.|Hay dos lectores en un libro y tres en dos libros. Juntos suman 2 + 3 = 5 lectores.'],
      ['How many more readers are in those two groups combined than in the three-book group?|¿Cuántos lectores más hay en esos dos grupos juntos que en el grupo de tres libros?',
        '4','2','6',
        'Use the number of dots at three books, not the label three itself.|Usa la cantidad de puntos en tres libros en vez de la etiqueta tres.',
        'Five readers read one or two books. One reader read three books. The difference is 5 − 1 = 4 readers.|Cinco lectores leyeron uno o dos libros. Un lector leyó tres libros. La diferencia es 5 − 1 = 4 lectores.']
    ],
    model:'Point to one dot and ask which label tells how many laps that runner completed. Compare the row with the most dots to the row with the most total laps.|Señala un punto y pregunta qué etiqueta indica las vueltas de ese corredor. Compara la fila con más puntos con la de más vueltas en total.',
    task:'A table shows four students with two tickets each, three students with three tickets each and two students with five tickets each. Draw a dot plot. Find the number of students with at least three tickets, the tickets held by that group and how many more tickets they have than the two-ticket group.|Una tabla muestra cuatro estudiantes con dos boletos cada uno, tres con tres boletos cada uno y dos con cinco boletos cada uno. Dibuja un diagrama de puntos. Halla cuántos estudiantes tienen al menos tres boletos, cuántos boletos suman y cuántos más tienen que el grupo de dos boletos.',
    fields:[['Students with at least 3|Estudiantes con al menos 3',5],['Tickets in that group|Boletos de ese grupo',19],['Extra tickets compared with the 2-ticket group|Boletos de más frente al grupo de 2',11]],
    why:'3 + 2 = 5 students have at least three tickets. They have 3 × 3 + 2 × 5 = 19 tickets. The other four students have 8 tickets, so the difference is 19 − 8 = 11.|3 + 2 = 5 estudiantes tienen al menos tres boletos. Suman 3 × 3 + 2 × 5 = 19 boletos. Los otros cuatro tienen 8 boletos, así que la diferencia es 19 − 8 = 11.',
    rubric:'Inspect the empty mark at four tickets and the units on each answer. If the difference is one, ask whether the question compares students or tickets.|Revisa la marca vacía en cuatro boletos y las unidades de cada respuesta. Si la diferencia es uno, pregunta si se comparan estudiantes o boletos.'
  }
};

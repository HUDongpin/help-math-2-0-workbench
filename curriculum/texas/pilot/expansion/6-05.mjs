export default {
  '6.7A': {
    short:'Build prime powers|Forma potencias de primos',
    terms:[
      ['Prime factorization|Factorización prima','Writing a whole number greater than one as a product of prime numbers.|Escritura de un entero mayor que uno como producto de números primos.'],
      ['Exponent|Exponente','For a positive whole-number exponent, the number of times the base appears as a factor.|Si es un entero positivo, indica cuántas veces aparece la base como factor.']
    ],
    cues:[
      'Draw a factor tree for one hundred eight. Use the count of each prime factor as its exponent.|Haz un árbol de factores para ciento ocho. Usa como exponente de cada primo el número de veces que aparece.',
      'Multiply the prime powers to check that you get one hundred eight. In the divisor, cube two before adding four.|Multiplica las potencias para comprobar que dan ciento ocho. En el divisor, eleva dos al cubo antes de sumar cuatro.',
      'Complete each step of the division in the table. Explain why the parentheses change what you divide by.|Completa cada paso de la división de la tabla. Explica cómo los paréntesis determinan entre qué número divides.'
    ],
    board:[['Step|Paso','Expression|Expresión','Value|Valor'],['Exponent a|Exponente a','108 = 2ᵃ × 3ᵇ','?'],['Exponent b|Exponente b','108 = 2ᵃ × 3ᵇ','?'],['Power|Potencia','2³','?'],['Divisor','2³ + 4','?'],['Quotient|Cociente','108 ÷ (2³ + 4)','?']],
    build:[['Exponent of 2 in 108|Exponente del 2 en 108',2],['Exponent of 3 in 108|Exponente del 3 en 108',3],['Two cubed|Dos al cubo',8],['Divisor',12],['Quotient|Cociente',9]],
    reason:['Why must you compute the power before adding four inside the parentheses?|¿Por qué debes calcular la potencia antes de sumar cuatro dentro de los paréntesis?', 'The exponent applies to the base 2 alone.|El exponente solo afecta a la base 2.', 'The exponent means to multiply 2 by 3.|El exponente indica multiplicar 2 por 3.', 'The whole sum is cubed.|Toda la suma se eleva al cubo.', 'Expand the power into repeated factors.|Escribe la potencia como factores repetidos.', 'The divisor is 2 × 2 × 2 + 4 = 12. The grouped sum is one divisor.|El divisor es 2 × 2 × 2 + 4 = 12. Toda la suma agrupada es un solo divisor.'],
    warmups:[
      ['Which expression is a prime factorization of sixty?|¿Qué expresión es una factorización prima de sesenta?', '2² × 3 × 5','4 × 15','2 × 3 × 5','Check both the product and whether each base is prime.|Revisa el producto y comprueba si cada base es prima.', 'Sixty is 2 × 2 × 3 × 5. The factors 4 and 15 can still be split.|Sesenta es 2 × 2 × 3 × 5. Los factores 4 y 15 aún se pueden descomponer.'],
      ['Find three squared plus two times five.|Calcula tres al cuadrado más dos por cinco.', '19','55','16','Write the square as a product. Complete both products before adding.|Escribe el cuadrado como producto. Calcula ambos productos antes de sumar.', 'The sum is 3 × 3 + 2 × 5 = 9 + 10 = 19.|La suma es 3 × 3 + 2 × 5 = 9 + 10 = 19.']
    ],
    checks:[
      ['Which prime powers multiply to seventy-two?|¿Qué potencias de primos dan setenta y dos al multiplicarse?', '2³ × 3²','2² × 3³','2³ × 3','Try factoring eight times nine.|Intenta descomponer ocho por nueve.', 'Eight is 2³ and nine is 3². Their product is 72.|Ocho es 2³ y nueve es 3². Su producto es 72.'],
      ['Which rewrite evaluates the entire grouped divisor correctly?|¿Qué reescritura calcula bien todo el divisor agrupado?', '(2³ × 3²) ÷ 9 = 8','(2³ × 3²) ÷ 8 + 1 = 10','(2³ × 3²) ÷ 3³ = 8/3','Evaluate the power inside the parentheses before the addition.|Calcula la potencia dentro de los paréntesis antes de sumar.', 'The divisor equals 8 + 1 = 9. Dividing 72 by 9 leaves 8.|El divisor equivale a 8 + 1 = 9. Dividir 72 entre 9 da 8.']
    ],
    model:'Split 108 into 4 and 27, then factor both branches to primes. Compare the exponent of 2 in that factorization with the exponent of 2 in the separate divisor.|Descompón 108 en 4 y 27 y factoriza ambas ramas hasta obtener primos. Compara el exponente del 2 en esa factorización con el del 2 en el divisor.',
    task:'Write 200 as a product of powers of two and five. Use your factorization to rewrite 200 ÷ (3² + 1). Show the order of operations and enter both exponents, the divisor and the quotient.|Escribe 200 como producto de potencias de dos y de cinco. Usa tu factorización para reescribir 200 ÷ (3² + 1). Muestra el orden de las operaciones y anota ambos exponentes, el divisor y el cociente.',
    fields:[['Exponent of 2|Exponente del 2',3],['Exponent of 5|Exponente del 5',2],['Divisor',10],['Quotient|Cociente',20]],
    why:'Factor 200 as 8 × 25 = 2³ × 5². Then (2³ × 5²) ÷ (3² + 1) = 200 ÷ 10 = 20.|Se descompone 200 en 8 × 25 = 2³ × 5². Luego (2³ × 5²) ÷ (3² + 1) = 200 ÷ 10 = 20.',
    rubric:'If the learner multiplies each base by its exponent, ask for the full list of prime factors. Check that the entire sum acts as the divisor.|Si multiplica la base por el exponente, pide que escriba todos los factores primos. Comprueba que la suma completa sea el divisor.'
  },
  '6.7B': {
    short:'Value or equality?|¿Valor o igualdad?',
    terms:[
      ['Expression|Expresión','Numbers, variables or operations that represent a value.|Números, variables u operaciones que representan un valor.'],
      ['Equation|Ecuación','A statement with an equals sign claiming two expressions have the same value.|Enunciado con signo igual que afirma que dos expresiones tienen el mismo valor.']
    ],
    cues:[
      'A school cart holds a changing number of books. Add five more to the number already there.|Un carrito escolar contiene una cantidad variable de libros. Agrega cinco a los que ya hay.',
      'The sum names an amount. Saying that the sum equals twelve makes a claim we can test.|La suma representa una cantidad. Decir que la suma es igual a doce plantea una afirmación que podemos comprobar.',
      'Find both sides for each starting count. Which starting count makes the equation true?|Halla el valor de ambos lados para cada cantidad inicial. ¿Qué cantidad inicial hace verdadera la ecuación?'
    ],
    board:[['Start x|Inicio x','Left side x + 5|Lado izquierdo x + 5','Right side|Lado derecho','Equation|Ecuación'],['4','?','12','x + 5 = 12'],['7','?','12','x + 5 = 12'],['9','?','12','x + 5 = 12']],
    build:[['Value at x = 4|Valor con x = 4',9],['Value at x = 7|Valor con x = 7',12],['Value at x = 9|Valor con x = 9',14]],
    reason:['Which statement describes the difference between the sum and the equation?|¿Qué enunciado describe la diferencia entre la suma y la ecuación?', 'The sum has a value. The equation tests whether that value equals 12.|La suma tiene un valor. La ecuación plantea si ese valor es 12.', 'Any use of x makes an equation.|Toda escritura con x es una ecuación.', 'The equation is an expression whenever x differs from 7.|La ecuación es una expresión cuando x es distinto de 7.', 'Find the sign that relates the two sides.|Busca el signo que relaciona ambos lados.', 'The expression x + 5 names a sum. The equation x + 5 = 12 is true only when x = 7.|La expresión x + 5 representa una suma. La ecuación x + 5 = 12 solo se cumple si x = 7.'],
    warmups:[
      ['Which wording describes an expression?|¿Qué frase describe una expresión?', 'Twice a number plus one|El doble de un número más uno', 'Twice a number equals ten|El doble de un número es igual a diez', 'One plus one equals two|Uno más uno es igual a dos','Listen for a claim that two amounts are equal.|Identifica si se afirma que dos cantidades son iguales.', 'The phrase for 2n + 1 names a value without claiming an equality.|La frase para 2n + 1 representa un valor sin afirmar una igualdad.'],
      ['How would you classify “eight plus one equals ten”?|¿Cómo clasificarías “ocho más uno es igual a diez”?', 'A false equation|Una ecuación falsa','A true equation|Una ecuación verdadera','An expression without an equality|Una expresión sin igualdad','Identify the equals sign before checking the arithmetic.|Identifica el signo igual antes de revisar la aritmética.', 'The statement 8 + 1 = 10 claims equality, but 9 differs from 10.|El enunciado 8 + 1 = 10 afirma una igualdad, pero 9 es distinto de 10.']
    ],
    checks:[
      ['Which numerical pair shows an expression first and a true equation second?|¿Qué par numérico muestra primero una expresión y luego una ecuación verdadera?', '9 − 2, 9 − 2 = 7','9 − 2 = 7, 9 − 2','9 − 2, 9 − 2 = 8','Check both the placement of the equals sign and the subtraction.|Revisa tanto la posición del signo igual como la resta.', 'The difference names a value. Setting it equal to 7 makes a true equation.|La diferencia representa un valor. Al igualarla a 7 se forma una ecuación verdadera.'],
      ['Which variable pair names a quantity and then claims it is eighteen?|¿Qué par con variable representa una cantidad y luego afirma que vale dieciocho?', '3x, 3x = 18','3x, 3x + 18','3x = 18, 3x','An operation and an equality serve different purposes.|Una operación y una igualdad cumplen funciones distintas.', 'The product 3x is an expression. The equation 3x = 18 holds for x = 6.|El producto 3x es una expresión. La ecuación 3x = 18 se cumple para x = 6.']
    ],
    model:'Write x + 5 on one card and = 12 on another. Read the first alone, then join them. Ask whether the joined statement stops being an equation when x is four.|Escribe x + 5 en una tarjeta y = 12 en otra. Lee la primera y luego júntalas. Pregunta si el enunciado deja de ser ecuación cuando x vale cuatro.',
    task:'A box holds n markers. Three are removed. Write an expression for the number left and an equation saying nine remain. Evaluate the expression when n is 16, then find n that makes the equation true. Explain the difference.|Una caja contiene n marcadores. Se quitan tres. Escribe una expresión para los que quedan y una ecuación que indique que quedan nueve. Evalúa la expresión con n igual a 16 y halla el valor de n que cumple la ecuación. Explica la diferencia.',
    fields:[['Left when n = 16|Quedan si n = 16',13],['Starting n to leave 9|Valor inicial de n para que queden 9',12]],
    why:'The expression n − 3 has value 13 for n = 16. The equation n − 3 = 9 requires n = 12, since 12 − 3 = 9.|La expresión n − 3 vale 13 si n = 16. La ecuación n − 3 = 9 requiere n = 12, pues 12 − 3 = 9.',
    rubric:'Look for the equals sign only in the equation. If the learner writes two expressions, ask where the condition about nine remaining markers appears.|Busca el signo igual solo en la ecuación. Si escribe dos expresiones, pregunta dónde aparece la condición de que queden nueve marcadores.'
  },
  '6.7C': {
    short:'Test tile models|Comprueba los modelos con fichas',
    terms:[
      ['Equivalent expressions|Expresiones equivalentes','Expressions with the same value for every allowed value of the variable.|Expresiones que valen lo mismo para cada valor permitido de la variable.'],
      ['Variable tile|Ficha de variable','A tile standing for an unknown or changing value. Matching tiles represent the same value.|Ficha que representa un valor desconocido o variable. Las fichas iguales representan el mismo valor.']
    ],
    cues:[
      'Build four identical bags. Each contains two tiles marked x and three unit tiles.|Prepara cuatro bolsas iguales. Cada una contiene dos fichas marcadas con x y tres fichas de una unidad.',
      'Empty one bag at a time. Keep the variable tiles separate from the unit tiles.|Vacía una bolsa a la vez. Separa las fichas de variable de las fichas de una unidad.',
      'Complete the totals for two, three and four bags. Write a single expression for all four bags.|Completa los totales para dos, tres y cuatro bolsas. Escribe una sola expresión para las cuatro bolsas.'
    ],
    board:[['Bags|Bolsas','Tiles marked x|Fichas con x','Unit tiles|Fichas de una unidad'],['1','2','3'],['2','?','?'],['3','?','?'],['4','?','?']],
    build:[['x tiles in 2 bags|Fichas con x en 2 bolsas',4],['Units in 2 bags|Unidades en 2 bolsas',6],['x tiles in 3 bags|Fichas con x en 3 bolsas',6],['Units in 3 bags|Unidades en 3 bolsas',9],['x tiles in 4 bags|Fichas con x en 4 bolsas',8],['Units in 4 bags|Unidades en 4 bolsas',12]],
    reason:['Which expression matches four bags for every value of x?|¿Qué expresión representa cuatro bolsas para todo valor de x?', '8x + 12','8x + 3','20x','Count each type of tile without assuming its value.|Cuenta cada tipo de ficha sin suponer su valor.', 'The model gives four copies of both terms, so 4(2x + 3) = 8x + 12.|El modelo da cuatro copias de ambos términos, así que 4(2x + 3) = 8x + 12.'],
    warmups:[
      ['Which expression represents two packets of one unknown tile and five units each?|¿Qué expresión representa dos paquetes con una ficha de valor desconocido y cinco unidades en cada uno?', '2(x + 5)','2x + 5','x + 10','Enclose the contents of one packet first.|Agrupa primero el contenido de un paquete.', 'Both packets contain x + 5, so the total is 2(x + 5).|Ambos paquetes contienen x + 5. El total es 2(x + 5).'],
      ['Two expressions agree at x equal to one. What can you conclude from that test alone?|Dos expresiones coinciden cuando x vale uno. ¿Qué puedes concluir solo con esa prueba?', 'Only a match at one has been established.|Solo sabemos que coinciden en ese valor.', 'They must agree for every x.|Deben coincidir para todo valor de x.', 'They cannot be equivalent.|No pueden ser equivalentes.', 'Compare x and x squared at one, then at two.|Compara x y x al cuadrado con uno y luego con dos.', 'At one, x and x² agree. At two they differ. One match cannot prove equivalence.|Con uno, x y x² coinciden. Con dos difieren. Una coincidencia no demuestra equivalencia.']
    ],
    checks:[
      ['What should you count after opening the three groups?|¿Qué debes contar al abrir los tres grupos?', '3 tiles marked x and 6 units|3 fichas con x y 6 unidades','3 tiles marked x and 2 units|3 fichas con x y 2 unidades','1 tile marked x and 6 units|1 ficha con x y 6 unidades','Make a separate mark for each unit in each group.|Haz una marca por cada unidad en cada grupo.', 'Three groups each supply one variable tile and two units. This gives 3x + 6.|Cada uno de los tres grupos aporta una ficha de variable y dos unidades. Se obtiene 3x + 6.'],
      ['Which argument establishes equivalence for every x?|¿Qué argumento demuestra la equivalencia para todo valor de x?', 'Distribute 3 to both x and 2.|Distribuir 3 tanto a x como a 2.', 'Multiply only x because 2 has no variable.|Multiplicar solo x porque 2 no tiene variable.', 'Check one convenient value and stop.|Probar un valor conveniente y terminar.', 'Connect the repeated groups with a multiplication property.|Relaciona los grupos repetidos con una propiedad de la multiplicación.', 'The distributive property gives 3(x + 2) = 3x + 3 × 2 = 3x + 6 for all x.|La propiedad distributiva da 3(x + 2) = 3x + 3 × 2 = 3x + 6 para todo valor de x.']
    ],
    model:'Draw four loops around identical groups. Slide the variable tiles into one row and the units into another. Ask whether moving a tile changes its value.|Dibuja cuatro círculos alrededor de grupos iguales. Junta las fichas con variable en una fila y las unidades en otra. Pregunta si mover una ficha cambia su valor.',
    task:'Make a drawing of five groups, each with three x tiles and two unit tiles. Write an expression without parentheses for the total. Count each type and evaluate at x equal to four. Explain why your expression works for any x.|Dibuja cinco grupos con tres fichas de x y dos de una unidad en cada uno. Escribe una expresión sin paréntesis para el total. Cuenta cada tipo y evalúa cuando x vale cuatro. Explica por qué tu expresión sirve para cualquier x.',
    fields:[['Tiles marked x|Fichas marcadas con x',15],['Unit tiles|Fichas de una unidad',10],['Value at x = 4|Valor con x = 4',70]],
    why:'Each group adds 3x + 2, so 5(3x + 2) = 15x + 10. At x = 4 this is 15 × 4 + 10 = 70.|Cada grupo suma 3x + 2, por lo que 5(3x + 2) = 15x + 10. Con x = 4 se obtiene 15 × 4 + 10 = 70.',
    rubric:'If two units appear only once, ask the learner to point to the pair in each of the five groups. Require the drawing or distribution to justify all values of x.|Si aparecen solo dos unidades, pide que señale el par de cada uno de los cinco grupos. Busca un dibujo o una distribución que justifique todos los valores de x.'
  },
  '6.7D': {
    short:'Regroup and simplify|Reagrupa y simplifica',
    terms:[
      ['Distributive property|Propiedad distributiva','Multiplying a sum by a factor gives the sum of the products of that factor with each term.|Multiplicar una suma por un factor da la suma de los productos de ese factor por cada término.'],
      ['Additive identity|Identidad aditiva','Zero, the number you can add without changing a value.|El cero, número que puedes sumar sin cambiar un valor.']
    ],
    cues:[
      'Simplify three times the sum of x and five, plus seven, plus negative fifteen.|Simplifica el triple de la suma de x y cinco, más siete, más quince negativo.',
      'Distribute first. Reorder and regroup the numbers so that a number and its opposite sit together.|Primero distribuye. Reordena y reagrupa los números para que un número y su opuesto queden juntos.',
      'Track the coefficients and constants in the table. Explain why adding zero changes nothing.|Sigue los coeficientes y las constantes en la tabla. Explica por qué sumar cero no cambia el valor.'
    ],
    board:[['Starting expression|Expresión inicial','3(x + 5) + 7 + (−15)'],['Coefficient of x after distribution|Coeficiente de x al distribuir','?'],['Product of 3 and 5|Producto de 3 y 5','?'],['That product plus −15|Ese producto más −15','?'],['Constant left|Constante que queda','?'],['Value at x = 2|Valor con x = 2','?']],
    build:[['Coefficient of x|Coeficiente de x',3],['Distributed constant|Constante al distribuir',15],['Sum of opposites|Suma de opuestos',0],['Final constant|Constante final',7],['Value at 2|Valor con 2',13]],
    reason:['What permits moving seven before fifteen and then grouping the opposites?|¿Qué permite pasar el siete delante del quince y luego agrupar los opuestos?', 'Commutative and associative properties of addition|Propiedades conmutativa y asociativa de la suma','Only the identity property|Solo la propiedad de identidad','A rule allowing any number to be deleted|Una regla que permite borrar cualquier número','Distinguish changing the order from changing the grouping.|Distingue entre cambiar el orden y cambiar la agrupación.', 'Commuting changes the order. Associating groups 15 with −15. Inverses give zero, leaving 3x + 7.|Conmutar cambia el orden. Asociar agrupa 15 con −15. Los inversos suman cero y queda 3x + 7.'],
    warmups:[
      ['Which pair sums to the additive identity?|¿Qué par suma el elemento neutro de la suma?', '−12, 12','12, 0','−12, −12','Find equal distances from zero on opposite sides.|Busca distancias iguales del cero en lados opuestos.', 'Opposite numbers add to zero, the additive identity.|Los opuestos suman cero, el elemento neutro de la suma.'],
      ['Which change uses the associative property of addition?|¿Qué cambio usa la propiedad asociativa de la suma?', '(x + 6) + 4 = x + (6 + 4)','x + 6 = 6 + x','6(x + 4) = 6x + 24','Look for unchanged order but a different grouping.|Busca el mismo orden con otra agrupación.', 'The terms stay in order while the parentheses move. The other changes commute or distribute.|Los términos conservan su orden y cambian los paréntesis. Los otros cambios conmutan o distribuyen.']
    ],
    checks:[
      ['Which line distributes the factor correctly without changing other terms?|¿Qué línea distribuye correctamente el factor sin cambiar los demás términos?', '2x + 8 + 3 + (−8)','2x + 4 + 3 + (−8)','2x + 8 + 6 + (−16)','Which terms are inside the original parentheses after the factor two?|¿Qué términos están dentro de los primeros paréntesis después del factor dos?', 'Only x and 4 are multiplied by 2. The remaining 3 and −8 keep their values.|Solo x y 4 se multiplican por 2. Los términos 3 y −8 conservan sus valores.'],
      ['Which simplification explains why two constants disappear?|¿Qué simplificación explica por qué desaparecen dos constantes?', '2x + 3 + [8 + (−8)] = 2x + 3','2x + 3 + [8 + (−8)] = 2x + 19','2x + [3 + (−8)] = 2x − 5','Keep all terms until you form an inverse pair.|Conserva todos los términos hasta formar un par de inversos.', 'Reorder and regroup 8 and −8. They sum to zero. The identity property leaves 2x + 3 unchanged.|Reordena y agrupa 8 y −8. Suman cero. Por la propiedad de identidad, 2x + 3 no cambia.']
    ],
    model:'Write each signed term on a card after distributing. Switch two cards, group the opposites and remove their zero sum. Ask which property justifies each move.|Después de distribuir, escribe cada término con su signo en una tarjeta. Intercambia dos tarjetas, agrupa los opuestos y retira la suma cero. Pregunta qué propiedad justifica cada paso.',
    task:'Simplify 4(x + 3) + 5 + (−12). Name the properties you use. Give the coefficient of x and the constant in the simplified expression. Evaluate both forms at x equal to negative two.|Simplifica 4(x + 3) + 5 + (−12). Nombra las propiedades que usas. Da el coeficiente de x y la constante de la expresión simplificada. Evalúa ambas formas cuando x vale menos dos.',
    fields:[['Coefficient|Coeficiente',4],['Constant|Constante',5],['Common value at −2|Valor común con −2',-3]],
    why:'Distribute to get 4x + 12 + 5 + (−12). Switch and regroup to pair 12 and −12. Their sum is zero, so 4x + 5 remains. At −2 both forms give −3.|Distribuye para obtener 4x + 12 + 5 + (−12). Reordena y reagrupa para juntar 12 y −12. Suman cero y queda 4x + 5. Con −2 ambas formas dan −3.',
    rubric:'Listen for distribution, commutation, association, additive inverses and the additive identity. Ask whether a removed term could have been removed by itself.|Escucha si menciona distribución, conmutación, asociación, inversos aditivos e identidad aditiva. Pregunta si se podría quitar un solo término del par.'
  }
};

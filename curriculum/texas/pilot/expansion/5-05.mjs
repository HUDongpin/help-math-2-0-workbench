export default {
  '5.4E': {
    short:'Read groups in an expression|Lee agrupaciones',
    terms:[
      ['Parentheses|Paréntesis','Curved symbols that group a calculation so its result can act as one number.|Signos curvos que agrupan un cálculo para usar su resultado como un solo número.'],
      ['Brackets|Corchetes','Square symbols that group part of an expression. They can surround a calculation containing parentheses.|Signos rectos que agrupan parte de una expresión. Pueden encerrar un cálculo que contiene paréntesis.']
    ],
    cues:[
      'Each of three boxes has fourteen pencils. In each box, four pencils are red and two are blue. Find the total left after removing both colors.|Cada una de tres cajas tiene catorce lápices. En cada caja hay cuatro rojos y dos azules. Halla cuántos quedan en total al retirar ambos colores.',
      'The parentheses group the pencils removed from one box. The brackets group the pencils left in that box.|Los paréntesis agrupan los lápices que se retiran de una caja. Los corchetes agrupan los que quedan en esa caja.',
      'Find the value of each group, then the total. Explain why the three multiplies the entire bracket.|Calcula el valor de cada grupo y luego el total. Explica por qué el tres multiplica todo lo que está entre corchetes.'
    ],
    board:[
      ['Meaning|Significado','Expression|Expresión','Pencils|Lápices'],
      ['Removed per box|Retirados por caja','(4 + 2)','?'],['Left per box|Quedan por caja','[14 − (4 + 2)]','?'],['Left in all boxes|Quedan en total','3 × [14 − (4 + 2)]','?']
    ],
    build:[['Removed from one box|Retirados de una caja',6],['Left in one box|Quedan en una caja',8],['Left in all three|Quedan en las tres',24]],
    reason:['What would change if you used three times fourteen minus the sum of four and two?|¿Qué cambiaría si usaras tres por catorce menos la suma de cuatro y dos?',
      'You would remove the colored pencils only once.|Quitarías los lápices de colores una sola vez.',
      'You would remove the colored pencils from each box.|Quitarías los lápices de colores de cada caja.',
      'You would count only the blue pencils.|Contarías solo los lápices azules.',
      'Compare 3 × 14 − (4 + 2) with 3 × [14 − (4 + 2)].|Compara 3 × 14 − (4 + 2) con 3 × [14 − (4 + 2)].',
      'Without the brackets, 42 − 6 leaves 36. Removing six from each box means removing eighteen in all, leaving twenty-four.|Sin los corchetes, 42 − 6 deja 36. Quitar seis de cada caja equivale a quitar dieciocho en total y dejar veinticuatro.'],
    warmups:[
      ['Which part is grouped in five times the sum of seven and two?|¿Qué parte se agrupa en cinco veces la suma de siete y dos?',
        '(7 + 2)','(5 × 7)','(5 + 2)',
        'Which two numbers make up the sum?|¿Qué dos números forman la suma?',
        'The sum is 7 + 2. The full expression is 5 × (7 + 2).|La suma es 7 + 2. La expresión completa es 5 × (7 + 2).'],
      ['In the expression 24 ÷ [8 − (2 + 3)], which quantity is the divisor?|En la expresión 24 ÷ [8 − (2 + 3)], ¿qué cantidad es el divisor?',
        '[8 − (2 + 3)]','8','(2 + 3)',
        'Trace the group that follows the division sign.|Señala el grupo que sigue al signo de división.',
        'The full bracket is the divisor. Its value is 8 − 5 = 3.|Todo el grupo entre corchetes es el divisor. Su valor es 8 − 5 = 3.']
    ],
    checks:[
      ['What do the grouping symbols ask you to do before multiplying by two?|¿Qué indican los signos de agrupación que debes hacer antes de multiplicar por dos?',
        'Add 3 and 1, then subtract that sum from 9.|Sumar 3 y 1 y restar esa suma de 9.',
        'Subtract 3 from 9, then add 1.|Restar 3 de 9 y luego sumar 1.',
        'Multiply 2 by 9 first.|Multiplicar primero 2 por 9.',
        'Read from the innermost group outward.|Lee desde el grupo más interno hacia afuera.',
        'The parentheses make 4. The brackets then give 9 − 4 = 5. That entire value is doubled.|Los paréntesis dan 4. Luego los corchetes dan 9 − 4 = 5. Ese valor completo se duplica.'],
      ['Which pair gives the grouped value and then the ungrouped value?|¿Qué par da el valor con agrupación y luego el valor sin agrupación?',
        '10, 16','10, 14','16, 16',
        'Without grouping, multiply first and then add or subtract from left to right.|Sin agrupación, multiplica primero y luego suma o resta de izquierda a derecha.',
        'With grouping, 2 × 5 = 10. Without it, 18 − 3 + 1 = 16. The last one is added in the second expression.|Con agrupación, 2 × 5 = 10. Sin ella, 18 − 3 + 1 = 16. En la segunda expresión se suma el último uno.']
    ],
    model:'Draw three boxes and cross out both color groups in each. Point to the parentheses for the removed group and draw a frame around everything repeated three times.|Dibuja tres cajas y tacha ambos grupos de colores en cada una. Señala los paréntesis del grupo retirado y enmarca todo lo que se repite tres veces.',
    task:'Each of four trays holds fifteen cups. On every tray, three cups are cracked and two other cups are dirty. Write a grouped expression for the usable cups. Explain what each group represents and enter the three counts.|Cada una de cuatro bandejas contiene quince vasos. En cada bandeja hay tres vasos agrietados y otros dos sucios. Escribe una expresión con agrupaciones para los vasos utilizables. Explica qué representa cada grupo y anota las tres cantidades.',
    fields:[['Unusable per tray|Inutilizables por bandeja',5],['Usable per tray|Utilizables por bandeja',10],['Usable in all|Utilizables en total',40]],
    why:'4 × [15 − (3 + 2)] = 4 × [15 − 5] = 4 × 10 = 40. Each tray loses five cups and keeps ten.|4 × [15 − (3 + 2)] = 4 × [15 − 5] = 4 × 10 = 40. Cada bandeja pierde cinco vasos y conserva diez.',
    rubric:'Look for a group that repeats for each tray. If the answer is 55, ask whether the five unusable cups came from one tray or every tray.|Busca un grupo que se repita por cada bandeja. Si responde 55, pregunta si los cinco vasos inutilizables procedían de una bandeja o de cada una.'
  },
  '5.4F': {
    short:'Simplify from the inside|Simplifica desde adentro',
    terms:[
      ['Numerical expression|Expresión numérica','Numbers and operations written together to represent a value.|Números y operaciones que juntos representan un valor.'],
      ['Order of operations|Orden de las operaciones','Rules for evaluating an expression. Work inside groups first and read operations of equal priority from left to right.|Reglas para evaluar una expresión. Resuelve primero los grupos y lee de izquierda a derecha las operaciones de igual prioridad.']
    ],
    cues:[
      'Study the expression in the table. Trace the innermost group before looking at the operations outside the brackets.|Estudia la expresión de la tabla. Localiza el grupo más interno antes de mirar las operaciones fuera de los corchetes.',
      'Replace each completed group with its value. Keep every other number and operation in place.|Sustituye cada grupo resuelto por su valor. Conserva en su lugar todos los demás números y operaciones.',
      'After finishing the brackets, decide which comes first, division or multiplication. Record the final result.|Al terminar los corchetes, decide qué va primero, la división o la multiplicación. Anota el resultado final.'
    ],
    board:[
      ['Stage|Etapa','Expression|Expresión','Value|Valor'],
      ['Parentheses|Paréntesis','(8 − 5)','?'],['Brackets|Corchetes','[3 + (8 − 5)]','?'],
      ['Division|División','72 ÷ [3 + (8 − 5)]','?'],['Full expression|Expresión completa','72 ÷ [3 + (8 − 5)] × 2','?']
    ],
    build:[['Value in parentheses|Valor entre paréntesis',3],['Value in brackets|Valor entre corchetes',6],['Quotient|Cociente',12],['Final value|Valor final',24]],
    reason:['Why should you divide before multiplying in the final line?|¿Por qué debes dividir antes de multiplicar en la última línea?',
      'Both have equal priority, and division comes first from the left.|Tienen la misma prioridad y la división aparece primero desde la izquierda.',
      'Division always comes before multiplication.|La división siempre va antes de la multiplicación.',
      'The two belongs inside the brackets.|El dos pertenece al grupo entre corchetes.',
      'Read the remaining expression after replacing the brackets with one number.|Lee la expresión que queda después de sustituir los corchetes por un solo número.',
      '72 ÷ 6 × 2 goes from left to right. Using 72 ÷ (6 × 2) would create a new group.|72 ÷ 6 × 2 se resuelve de izquierda a derecha. Usar 72 ÷ (6 × 2) crearía un grupo nuevo.'],
    warmups:[
      ['What is the value of 18 − 4 × 3?|¿Cuánto vale 18 − 4 × 3?',
        '6','42','2','Which operation takes priority without parentheses?|¿Qué operación tiene prioridad cuando no hay paréntesis?',
        'Multiply first. 18 − 12 = 6.|Multiplica primero. 18 − 12 = 6.'],
      ['What is the value of 30 − 8 + 2?|¿Cuánto vale 30 − 8 + 2?',
        '24','20','40','Addition and subtraction have equal priority.|La suma y la resta tienen la misma prioridad.',
        'Read left to right. 30 − 8 = 22 and 22 + 2 = 24.|Lee de izquierda a derecha. 30 − 8 = 22 y 22 + 2 = 24.']
    ],
    checks:[
      ['Which number will you divide forty-eight by?|¿Entre qué número vas a dividir cuarenta y ocho?',
        '8','4','11',
        'Subtract inside the parentheses and then multiply by two.|Resta dentro de los paréntesis y luego multiplica por dos.',
        'The inner difference is 7 − 3 = 4. The bracket value is 2 × 4 = 8.|La diferencia interna es 7 − 3 = 4. El valor entre corchetes es 2 × 4 = 8.'],
      ['Which next line and result preserve the original expression?|¿Qué línea siguiente y resultado conservan la expresión original?',
        '48 ÷ 8 + 5 = 11','48 ÷ 2 × 4 + 5 = 101','48 ÷ 4 + 5 = 17',
        'Replace the entire bracket, including the multiplication, with one value.|Sustituye todo el grupo entre corchetes, incluida la multiplicación, por un valor.',
        'The divisor is 8. Divide first to get 6, then add the 5 outside the brackets to get 11.|El divisor es 8. Divide primero para obtener 6 y luego suma el 5 que está fuera de los corchetes para obtener 11.']
    ],
    model:'Underline one group at a time and rewrite the full line each time. Ask how the result would change if the final multiplication were inside the divisor.|Subraya un grupo a la vez y vuelve a escribir toda la línea en cada paso. Pregunta cómo cambiaría el resultado si la multiplicación final formara parte del divisor.',
    task:'Simplify 90 ÷ [4 + (9 − 3)] × 3 − 7. On paper, write one line for each step and explain the order of division and multiplication.|Simplifica 90 ÷ [4 + (9 − 3)] × 3 − 7. Escribe en papel una línea por paso y explica el orden de la división y la multiplicación.',
    fields:[['Parentheses|Paréntesis',6],['Brackets|Corchetes',10],['Quotient|Cociente',9],['Final value|Valor final',20]],
    why:'9 − 3 = 6 and 4 + 6 = 10. The remaining expression is 90 ÷ 10 × 3 − 7 = 9 × 3 − 7 = 27 − 7 = 20.|9 − 3 = 6 y 4 + 6 = 10. La expresión restante es 90 ÷ 10 × 3 − 7 = 9 × 3 − 7 = 27 − 7 = 20.',
    rubric:'Check that the divisor is ten. If the learner multiplies ten by three before dividing, ask where the brackets end and which equal-priority operation appears first.|Comprueba que el divisor sea diez. Si multiplica diez por tres antes de dividir, pregunta dónde terminan los corchetes y qué operación de igual prioridad aparece primero.'
  },
  '5.4B': {
    short:'Write a sharing equation|Escribe una ecuación de reparto',
    terms:[
      ['Unknown|Incógnita','The quantity a problem asks you to find. A letter can stand for it.|Cantidad que debes hallar en un problema. Se puede representar con una letra.'],
      ['Equation|Ecuación','A statement that two expressions have equal value.|Enunciado que indica que dos expresiones tienen el mismo valor.']
    ],
    cues:[
      'Five bags each hold eighteen tokens. A teacher keeps six tokens and shares the rest equally among seven teams.|Cinco bolsas tienen dieciocho fichas cada una. Una maestra se queda con seis fichas y reparte el resto por igual entre siete equipos.',
      'Use the letter t for tokens per team. Find the starting total before removing the six tokens once.|Usa la letra t para las fichas de cada equipo. Halla el total inicial antes de quitar las seis fichas una sola vez.',
      'Complete the quantities. Write an equation with the letter t and check that every token is accounted for.|Completa las cantidades. Escribe una ecuación con la letra t y comprueba que se hayan contado todas las fichas.'
    ],
    board:[
      ['Quantity|Cantidad','How to find it|Cómo hallarla','Tokens|Fichas'],
      ['Before sharing|Al inicio','5 × 18','?'],['For the teams|Para los equipos','Total − 6','?'],['Per team|Por equipo','7 × t = total − 6','?']
    ],
    build:[['Starting total|Total inicial',90],['Available for teams|Disponibles para equipos',84],['Tokens per team|Fichas por equipo',12]],
    reason:['Which equation uses the letter t for the amount one team receives?|¿Qué ecuación usa la letra t para la cantidad que recibe un equipo?',
      '7 × t + 6 = 5 × 18','7 × (t + 6) = 5 × 18','t + 6 = 5 × 18',
      'How many groups of t go back together with the six saved tokens?|¿Cuántos grupos de t se juntan con las seis fichas guardadas?',
      'Seven teams receive 7 × t tokens. The six saved tokens bring the count back to 90. Check 7 × 12 + 6 = 90.|Los siete equipos reciben 7 × t fichas. Las seis guardadas completan las 90. Comprueba 7 × 12 + 6 = 90.'],
    warmups:[
      ['A box has 24 beads. Add 6 beads and split all the beads equally into 5 bags. Which expression gives the number per bag?|Una caja tiene 24 cuentas. Agrega 6 y reparte todas por igual en 5 bolsas. ¿Qué expresión da la cantidad por bolsa?',
        '(24 + 6) ÷ 5','24 + 6 × 5','24 − 6 + 5',
        'Group everything shared before dividing.|Agrupa todo lo que se reparte antes de dividir.',
        'There are 30 beads in all. Dividing 30 by 5 gives 6 per bag.|Hay 30 cuentas en total. Dividir 30 entre 5 da 6 por bolsa.'],
      ['Four identical packs and three loose cards make 35 cards. What is the value of p in 4 × p + 3 = 35?|Cuatro paquetes iguales y tres tarjetas sueltas suman 35 tarjetas. ¿Cuánto vale p en 4 × p + 3 = 35?',
        '8','32','7',
        'Set the three loose cards aside before sharing the rest among the packs.|Aparta las tres tarjetas sueltas antes de repartir el resto entre los paquetes.',
        '35 − 3 = 32 and 32 ÷ 4 = 8. Each pack has eight cards.|35 − 3 = 32 y 32 ÷ 4 = 8. Cada paquete contiene ocho tarjetas.']
    ],
    checks:[
      ['Which equation models the markers received by each team?|¿Qué ecuación representa los marcadores que recibe cada equipo?',
        'm = (6 × 8 + 12 − 5) ÷ 5','m = 6 × (8 + 12 − 5) ÷ 5','m = (6 × 8 + 12) ÷ 5 − 5',
        'Are the five markers set aside once or once for every team?|¿Los cinco marcadores se apartan una sola vez o una vez por equipo?',
        'The packs contain 48 markers. Add the 12 loose markers once and remove 5 once before dividing.|Los paquetes contienen 48 marcadores. Agrega los 12 sueltos una vez y quita 5 una vez antes de dividir.'],
      ['How many markers does each team receive, and what check recovers the starting supply including loose markers?|¿Cuántos marcadores recibe cada equipo y qué comprobación recupera el total inicial con los sueltos?',
        '11, 5 × 11 + 5 = 60','12, 5 × 12 = 60','7, 5 × (7 + 5) = 60',
        'Make five equal groups, then return the single set of five saved markers.|Forma cinco grupos iguales y devuelve el único conjunto de cinco marcadores apartados.',
        'There are 55 markers to share. Each team gets 11. The 55 markers and the 5 saved markers make 60.|Se reparten 55 marcadores. Cada equipo recibe 11. Los 55 marcadores y los 5 apartados suman 60.']
    ],
    model:'Represent the seven teams with equal boxes labeled t. Put a single group of six outside. Ask learners to write both a division equation and a multiplication check from that drawing.|Representa los siete equipos con cajas iguales marcadas con t. Deja un solo grupo de seis afuera. Pide una ecuación de división y una comprobación con multiplicación a partir del dibujo.',
    task:'A library receives eight boxes of fifteen books and nine loose books. It keeps three for display and shares the rest equally among six rooms. Use the letter b for books per room. Write and check an equation on paper.|Una biblioteca recibe ocho cajas de quince libros y nueve libros sueltos. Reserva tres para exhibirlos y reparte el resto por igual entre seis salones. Usa la letra b para los libros por salón. Escribe y comprueba una ecuación en papel.',
    fields:[['Books received|Libros recibidos',129],['Books to share|Libros para repartir',126],['Books per room|Libros por salón',21]],
    why:'b = (8 × 15 + 9 − 3) ÷ 6. First 120 + 9 = 129. Then 129 − 3 = 126 and 126 ÷ 6 = 21. Check 6 × 21 + 3 = 129.|b = (8 × 15 + 9 − 3) ÷ 6. Primero, 120 + 9 = 129. Luego, 129 − 3 = 126 y 126 ÷ 6 = 21. Comprueba 6 × 21 + 3 = 129.',
    rubric:'Accept equivalent forms such as 6 × b + 3 = 129 with an explanation of 129. Ask whether b counts all shared books or the books in just one room.|Acepta formas equivalentes como 6 × b + 3 = 129 si se explica el 129. Pregunta si b cuenta todos los libros repartidos o los de un solo salón.'
  }
};

export default {
  '7.5A': {
    short:'Match the sides|Relaciona los lados',
    terms:[
      ['Corresponding sides|Lados correspondientes','Sides that match when two figures are aligned in the same orientation.|Lados que coinciden en posición al orientar las dos figuras de la misma manera.'],
      ['Scale factor|Factor de escala','The ratio of an image length to the corresponding original length.|Razón de una longitud de la imagen a la longitud original correspondiente.']
    ],
    cues:[
      'A rectangular photo is six inches wide and nine inches tall. Make two larger copies without stretching it out of shape.|Una foto rectangular mide seis pulgadas de ancho y nueve de alto. Haz dos ampliaciones sin deformarla.',
      'Compare each new width with six. Multiply the original height by that same factor.|Compara cada ancho nuevo con seis. Multiplica la altura original por el mismo factor.',
      'Finish the table and compare width to height within each copy. What ratio survives both changes?|Completa la tabla y compara el ancho con la altura de cada copia. ¿Qué razón se conserva en ambas ampliaciones?'
    ],
    board:[['Photo|Foto','Width (in)|Ancho (pulg.)','Height (in)|Alto (pulg.)','Factor|Factor'],['Original|Original','6','9','1'],['A','12','?','2'],['B','15','?','?']],
    build:[['Height of A|Alto de A',18],['Height of B|Alto de B',22.5],['Factor for B|Factor de B',2.5]],
    reason:['Why do the scaled photos keep their shape?|¿Por qué las fotos ampliadas conservan la forma?','Both dimensions scale together, keeping width over height at 2/3.|Ambas dimensiones cambian por el mismo factor y la razón de ancho a alto sigue siendo 2/3.','The height always exceeds the width by 3.|La altura siempre supera al ancho por 3.','All rectangles have the same shape.|Todos los rectángulos tienen la misma forma.','Reduce the three width-to-height ratios.|Simplifica las tres razones de ancho a alto.','6/9, 12/18 and 15/22.5 all equal 2/3. All four corners remain right angles.|6/9, 12/18 y 15/22.5 equivalen a 2/3. Las cuatro esquinas siguen siendo ángulos rectos.'],
    warmups:[
      ['A side grows from four to ten units. What is the scale factor?|Un lado pasa de cuatro a diez unidades. ¿Cuál es el factor de escala?','2.5','0.4','6','Divide the new length by the original.|Divide la longitud nueva entre la original.','10 ÷ 4 = 2.5. The difference of 6 measures added length.|10 ÷ 4 = 2.5. La diferencia de 6 mide la longitud añadida.'],
      ['A rectangle has short side eight and long side twenty. What is its short-to-long ratio?|El lado corto de un rectángulo mide ocho y el largo veinte. ¿Cuál es la razón del corto al largo?','2/5','5/2','2/3','Use the short length as numerator.|Usa el lado corto como numerador.','Divide both terms of 8/20 by 4 to get 2/5.|Divide ambos términos de 8/20 entre 4 para obtener 2/5.']
    ],
    checks:[
      ['Which rectangle has the same internal ratio as the original?|¿Qué rectángulo tiene la misma razón interna que el original?','10 × 15','10 × 16','Both|Ambos','Compare short side to long side in each rectangle.|Compara el lado corto con el largo de cada rectángulo.','4/6 and 10/15 both reduce to 2/3. The ratio 10/16 reduces to 5/8.|4/6 y 10/15 se reducen a 2/3. La razón 10/16 se reduce a 5/8.'],
      ['Which calculation compares corresponding sides between the similar figures?|¿Qué cálculo compara lados correspondientes entre las figuras semejantes?','10/4 = 15/6 = 2.5','10/4 = 16/6 = 2.5','10/6 = 15/4 = 2.5','Pair short with short and long with long.|Empareja corto con corto y largo con largo.','A single factor of 2.5 changes 4 into 10 and 6 into 15.|Un solo factor de 2.5 convierte 4 en 10 y 6 en 15.']
    ],
    model:'Draw a 6 by 9 grid. Double both sides and then try adding 6 to both instead. Ask which new rectangle preserves the diagonal direction.|Dibuja una cuadrícula de 6 por 9. Duplica ambos lados y luego prueba sumar 6 a ambos. Pregunta qué rectángulo conserva la dirección de la diagonal.',
    task:'A rectangular badge is 12 centimeters wide and 8 tall. A similar copy is 9 centimeters wide. Find the scale factor, the new height and the ratio of width to height. Show both kinds of ratios on a sketch.|Una insignia rectangular mide 12 centímetros de ancho y 8 de alto. Una copia semejante mide 9 centímetros de ancho. Halla el factor de escala, la nueva altura y la razón de ancho a alto. Muestra ambos tipos de razones en un dibujo.',
    fields:[['Scale factor|Factor de escala',0.75],['New height (cm)|Nueva altura (cm)',6],['Width divided by height|Ancho entre altura',1.5]],
    why:'9/12 = 0.75. Multiply 8 by 0.75 to get 6. Both 12/8 and 9/6 equal 1.5.|9/12 = 0.75. Multiplica 8 por 0.75 para obtener 6. Tanto 12/8 como 9/6 equivalen a 1.5.',
    rubric:'If the height is 5, ask whether subtracting 3 from each side keeps the two internal ratios equal.|Si la altura es 5, pregunta si restar 3 a cada lado mantiene iguales las dos razones internas.'
  },
  '7.5C': {
    short:'Redraw the map|Cambia la escala',
    terms:[
      ['Scale drawing|Dibujo a escala','A drawing in which all lengths use the same scale.|Dibujo en el que todas las longitudes usan la misma escala.'],
      ['Map scale|Escala del mapa','A comparison of distance on a map with the distance it represents.|Comparación entre una distancia del mapa y la distancia que representa.']
    ],
    cues:[
      'A garden plan uses one centimeter for every three meters. One path is twelve meters long.|En el plano de un jardín, un centímetro representa tres metros. Un camino mide doce metros.',
      'Count how many groups of three meters fit into twelve. Draw that many centimeters.|Cuenta cuántos grupos de tres metros caben en doce. Dibuja esa cantidad de centímetros.',
      'Fill the missing distances in both directions. Explain when to multiply and when to divide.|Completa las distancias en ambos sentidos. Explica cuándo multiplicar y cuándo dividir.'
    ],
    board:[['Path|Camino','Plan (cm)|Plano (cm)','Garden (m)|Jardín (m)'],['A','1','3'],['B','?','12'],['C','2.5','?'],['D','?','16.5']],
    build:[['Plan B (cm)|Plano B (cm)',4],['Garden C (m)|Jardín C (m)',7.5],['Plan D (cm)|Plano D (cm)',5.5]],
    reason:['If one centimeter now represents six meters, what happens to the drawn length of path B?|Si un centímetro representa ahora seis metros, ¿qué pasa con la longitud dibujada del camino B?','It halves to 2 cm.|Se reduce a la mitad, a 2 cm.','It doubles to 8 cm.|Se duplica a 8 cm.','It stays at 4 cm.|Se mantiene en 4 cm.','The actual path keeps its length.|El camino real conserva su longitud.','Each centimeter covers twice as much garden. Now 12 ÷ 6 = 2 centimeters suffice.|Cada centímetro representa el doble de jardín. Ahora bastan 12 ÷ 6 = 2 centímetros.'],
    warmups:[
      ['On a model, one inch represents four feet. What do five inches represent?|En una maqueta, una pulgada representa cuatro pies. ¿Qué representan cinco pulgadas?','20 ft|20 pies','9 ft|9 pies','1.25 ft|1.25 pies','Count five groups of four feet.|Cuenta cinco grupos de cuatro pies.','5 × 4 = 20 feet.|5 × 4 = 20 pies.'],
      ['A small triangle has sides three, four and five. In a similar triangle the shortest side is nine. How long is the longest?|Un triángulo pequeño tiene lados de tres, cuatro y cinco. En otro semejante el lado más corto mide nueve. ¿Cuánto mide el más largo?','15','11','12','Scale each side by the ratio of the shortest sides.|Multiplica cada lado por la razón de los lados más cortos.','The factor is 9 ÷ 3 = 3, so the longest side is 5 × 3 = 15.|El factor es 9 ÷ 3 = 3, así que el lado más largo mide 5 × 3 = 15.']
    ],
    checks:[
      ['How long should the segment be on the first map?|¿Qué longitud debe tener el segmento en el primer mapa?','7 cm','43.75 cm','15 cm','Count groups of 2.5 kilometers.|Cuenta grupos de 2.5 kilómetros.','17.5 ÷ 2.5 = 7 centimeters. Each centimeter accounts for 2.5 kilometers.|17.5 ÷ 2.5 = 7 centímetros. Cada centímetro representa 2.5 kilómetros.'],
      ['Which second drawing represents the same trail?|¿Qué segundo dibujo representa el mismo sendero?','3.5 cm at 5 km per centimeter|3.5 cm a 5 km por centímetro','14 cm at 5 km per centimeter|14 cm a 5 km por centímetro','7 cm at 5 km per centimeter|7 cm a 5 km por centímetro','Multiply each possible length by the new scale.|Multiplica cada longitud posible por la escala nueva.','3.5 × 5 = 17.5 kilometers. Doubling the kilometers per centimeter halves the drawn length.|3.5 × 5 = 17.5 kilómetros. Al duplicar los kilómetros por centímetro, la longitud dibujada se reduce a la mitad.']
    ],
    model:'Put two rulers side by side on paper, one labeled with plan centimeters and one with corresponding garden meters. Ask for the point halfway from 6 to 9 meters.|Dibuja dos reglas paralelas. Marca centímetros del plano en una y los metros correspondientes del jardín en otra. Pregunta por el punto medio entre 6 y 9 metros.',
    task:'A classroom plan shows a rectangle 6 centimeters by 4.5 centimeters. One centimeter means 2 meters. Find the real length and width. Redraw it with 3 meters per centimeter and label both new lengths.|Un plano de un salón muestra un rectángulo de 6 por 4.5 centímetros. Un centímetro representa 2 metros. Halla el largo y el ancho reales. Vuelve a dibujarlo a 3 metros por centímetro e indica las dos medidas nuevas.',
    fields:[['Length (m)|Largo (m)',12],['Width (m)|Ancho (m)',9],['New length (cm)|Largo nuevo (cm)',4],['New width (cm)|Ancho nuevo (cm)',3]],
    why:'Multiply by 2 to obtain 12 by 9 meters. Divide both actual distances by 3 to draw 4 by 3 centimeters.|Multiplica por 2 para obtener 12 por 9 metros. Divide ambas distancias reales entre 3 para dibujar 4 por 3 centímetros.',
    rubric:'Check units on the sketch. If only one side changes, ask whether the width and length still share one scale.|Revisa las unidades del dibujo. Si solo cambia un lado, pregunta si el ancho y el largo siguen usando la misma escala.'
  }
};


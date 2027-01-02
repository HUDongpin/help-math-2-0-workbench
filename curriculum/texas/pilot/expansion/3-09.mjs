// Each situation is fictional. The children explain choices, not their own finances.
export default {
  '3.9A': {
    short:'Skills and pay|Habilidades y pago',
    terms:[
      ['Skill|Habilidad','Something you learn to do well, such as sewing on a button.|Algo que aprendes a hacer bien, como coser un botón.'],
      ['Earnings|Ingresos por trabajo','Money a person receives for doing work.|Dinero que una persona recibe por su trabajo.']
    ],
    cues:[
      'On Saturday, Jo earns two dollars for each shirt she irons.|El sábado, Jo gana dos dólares por cada camisa que plancha.',
      'She learns to sew. Now a customer also pays her three dollars to fix a pocket.|Aprende a coser. Ahora un cliente también le paga tres dólares por arreglar un bolsillo.',
      'Find her pay for four shirts, then include the pocket. What if nobody needs a repair?|Calcula su pago por cuatro camisas y luego incluye el bolsillo. ¿Qué pasaría si nadie necesitara un arreglo?'
    ],
    board:[['Work|Trabajo','Jobs|Tareas','Pay per job ($)|Pago por tarea ($)','Earned ($)|Ingreso ($)'],
      ['Iron a shirt|Planchar una camisa','4','2','?'],['Fix a pocket|Arreglar un bolsillo','1','3','3'],['All work|Todo el trabajo','5','—','?']],
    build:[['Pay for ironing ($)|Pago por planchar ($)',8],['Total pay ($)|Pago total ($)',11]],
    reason:['Why does Jo earn more this Saturday?|¿Por qué gana más Jo este sábado?', 'A customer pays for her new skill.|Un cliente paga por su nueva habilidad.', 'Every shirt now pays more.|Ahora le pagan más por cada camisa.', 'Learning alone adds money to her pay.|Solo por aprender ya gana más.', 'Compare the two kinds of work on the bill.|Compara los dos tipos de trabajo en la cuenta.', 'Ironing still pays $2 per shirt. The paid repair adds $3.|Planchar sigue dando $2 por camisa. El arreglo pagado añade $3.'],
    warmups:[
      ['Which payment is earned by working?|¿Qué pago se gana trabajando?', '$6 for sweeping a porch|$6 por barrer un porche', 'A $6 birthday gift|Un regalo de cumpleaños de $6', '$6 borrowed from a friend|$6 prestados por un amigo', 'Look for a service someone provides.|Busca un servicio que presta alguien.', 'Sweeping is work. A gift and a loan are different ways to receive money.|Barrer es un trabajo. Un regalo y un préstamo son otras formas de recibir dinero.'],
      ['A helper gets four dollars per flower bed. How much for three beds?|Un ayudante recibe cuatro dólares por cada jardín de flores. ¿Cuánto recibe por tres jardines?', '$12','$7','$16','Use three equal groups.|Forma tres grupos iguales.', 'Each of the three jobs pays $4, so $4 + $4 + $4 = $12.|Cada uno de los tres trabajos paga $4, así que $4 + $4 + $4 = $12.']
    ],
    checks:[
      ['What can the worker now offer a customer?|¿Qué puede ofrecerle ahora a un cliente?', 'A wash or a repair|Un lavado o una reparación', 'Only a wash|Solo un lavado', 'A bicycle for free|Una bicicleta gratis','Name the new skill and the old one.|Nombra la habilidad nueva y la anterior.', 'Learning to repair bicycles adds a service the worker can sell.|Aprender a reparar bicicletas añade un servicio por el que puede cobrar.'],
      ['The same number of bikes get washed at the same price. When would pay go up?|Se lava la misma cantidad de bicicletas al mismo precio. ¿Cuándo subirían los ingresos?', 'A rider also pays for a repair.|Un ciclista también paga por una reparación.', 'The worker practices on a bike for free.|La persona practica gratis en una bicicleta.', 'No one asks for repairs.|Nadie pide reparaciones.', 'Which choice adds paid work?|¿Qué opción añade trabajo pagado?', 'The skill creates an opportunity. A paying customer turns it into earnings.|La habilidad da una oportunidad. Un cliente que paga la convierte en ingresos.']
    ],
    model:'Make a bill for four shirts. Cover the repair row, then uncover it. Ask whether the price per shirt changed and which service was added.|Haz una cuenta por cuatro camisas. Tapa la fila del arreglo y luego destápala. Pregunta si cambió el precio por camisa y qué servicio se agregó.',
    task:'A gardener earns five dollars for each of three lawns. After learning to trim bushes, the gardener also gets seven dollars for one trimming job. Show the pay with and without the new job. Explain when the skill helps.|Una jardinera gana cinco dólares por cada uno de tres jardines. Aprende a podar arbustos y recibe además siete dólares por una poda. Muestra el pago con el nuevo trabajo y sin él. Explica cuándo le ayuda la habilidad.',
    fields:[['Lawns only ($)|Solo jardines ($)',15],['Lawns and trimming ($)|Jardines y poda ($)',22]],
    why:'Three lawns pay 3 × $5 = $15. One paid trimming job brings the sum to $15 + $7 = $22.|Los tres jardines dan 3 × $5 = $15. Con una poda pagada, la suma es $15 + $7 = $22.',
    rubric:'Ask what the gardener would earn if no one requested trimming. Listen for the link between skill, paid work and earnings.|Pregunta cuánto ganaría si nadie pidiera una poda. Busca la relación entre habilidad, trabajo pagado e ingresos.'
  },
  '3.9B': {
    short:'When supplies shrink|Cuando hay menos',
    terms:[
      ['Supply|Oferta','How much of an item sellers have for sale.|La cantidad de un artículo que los vendedores ofrecen.'],
      ['Scarcity|Escasez','There is too little of something to meet all the wants for it.|No hay suficiente de algo para satisfacer todos los deseos.']
    ],
    cues:[
      'Ten families each want one small pumpkin. The farm has twelve pumpkins.|Diez familias quieren una calabaza pequeña cada una. La granja tiene doce calabazas.',
      'After a freeze, only six can be sold. The same ten families still want one each.|Después de una helada, solo se pueden vender seis. Las mismas diez familias aún quieren una cada una.',
      'Find how many families cannot get one in each case. How might this change the price?|Calcula cuántas familias se quedan sin calabaza en cada caso. ¿Cómo podría cambiar el precio?'
    ],
    board:[['At the farm|En la granja','Wanted|Se piden','For sale|En venta','Families without one|Familias sin calabaza'],
      ['Before|Antes','10','12','?'],['After|Después','10','6','?']],
    build:[['Families without a pumpkin before|Familias sin calabaza antes',0],['Families without a pumpkin after|Familias sin calabaza después',4]],
    reason:['Why might a pumpkin cost more after the freeze?|¿Por qué podría costar más una calabaza tras la helada?', 'Fewer pumpkins are available for the same buyers.|Hay menos calabazas para los mismos compradores.', 'Four more pumpkins are for sale.|Hay cuatro calabazas más en venta.', 'Six families stopped wanting pumpkins.|Seis familias ya no quieren calabazas.', 'Compare what the families want with what is on the stand.|Compara lo que quieren las familias con lo que hay en el puesto.', 'Only six families can buy one. A shortage can push the price up, but the seller may also keep the old price.|Solo seis familias pueden comprar una. La escasez puede hacer subir el precio, aunque el vendedor también puede mantenerlo.'],
    warmups:[
      ['Eight shoppers want one bag each. Which stand has enough?|Ocho clientes quieren una bolsa cada uno. ¿Qué puesto tiene suficientes?', '9 bags|9 bolsas','7 bags|7 bolsas','4 bags|4 bolsas', 'Match a bag with each shopper.|Asigna una bolsa a cada cliente.', 'Nine bags serve eight shoppers with one left.|Con nueve bolsas se atiende a ocho clientes y sobra una.'],
      ['Twelve children each want one ticket. Only nine tickets are left. How many more are needed?|Doce niños quieren un boleto cada uno. Solo quedan nueve boletos. ¿Cuántos más se necesitan?', '3','9','21','Count from nine up to twelve.|Cuenta desde nueve hasta doce.', '12 − 9 = 3. Three children would need another ticket each.|12 − 9 = 3. A tres niños les faltaría un boleto a cada uno.']
    ],
    checks:[
      ['What changed after the storm?|¿Qué cambió después de la tormenta?', 'There are fewer peaches for sale.|Hay menos duraznos en venta.', 'More shoppers want peaches.|Más clientes quieren duraznos.', 'More peaches are available.|Hay más duraznos disponibles.', 'Separate the fruit from the number of shoppers.|Distingue la cantidad de fruta del número de clientes.', 'The storm damaged the fruit. The number of shoppers stayed the same.|La tormenta dañó la fruta. El número de clientes se mantuvo igual.'],
      ['What can we say about the price?|¿Qué podemos decir del precio?', 'It may go up because peaches are scarce.|Puede subir porque escasean los duraznos.', 'It must double.|Tiene que duplicarse.', 'It must fall because more peaches are available.|Tiene que bajar porque hay más duraznos.', 'Do we know what price the seller will choose?|¿Sabemos qué precio elegirá el vendedor?', 'Fewer peaches for the same shoppers can lead to a higher price. We cannot predict an exact change.|Menos duraznos para los mismos clientes pueden hacer subir el precio. No podemos predecir un cambio exacto.']
    ],
    model:'Match ten counters with pumpkin drawings before and after the freeze. Ask whether a shortage tells us the exact new price.|Empareja diez fichas con dibujos de calabazas antes y después de la helada. Pregunta si la escasez indica el nuevo precio exacto.',
    task:'Nine campers each want one flashlight. The store has five. A truck brings six more. How many campers would go without a flashlight before and after the delivery? Explain how more supply might affect the price.|Nueve campistas quieren una linterna cada uno. Hay cinco en la tienda. Llegan seis más. ¿Cuántos campistas se quedarían sin linterna antes y después de la entrega? Explica cómo podría afectar al precio esta mayor oferta.',
    fields:[['Without one before|Sin linterna antes',4],['Without one after|Sin linterna después',0]],
    why:'At first, 9 − 5 = 4 campers would go without. Later, 5 + 6 = 11 is enough for all nine. The shortage is gone, so the price might fall.|Al principio faltarían 9 − 5 = 4 linternas. Luego, 5 + 6 = 11 alcanzan para los nueve. Ya no hay escasez, así que el precio podría bajar.',
    rubric:'If the second answer is 2, ask whether those two are extra flashlights or campers still waiting. Accept a possible price change with a reason.|Si la segunda respuesta es 2, pregunta si sobran dos linternas o si dos campistas siguen esperando. Acepta un cambio de precio posible con una razón.'
  },
  '3.9C': {
    short:'Spend now or wait?|¿Gastar o esperar?',
    terms:[
      ['Planned spending|Gasto planeado','Buying something you decided on ahead of time.|Comprar algo que decidiste comprar con anticipación.'],
      ['Trade-off|Renuncia al elegir','What you give up when you pick one option over another.|Lo que dejas de tener al elegir una opción en vez de otra.']
    ],
    cues:[
      'Iris has ten dollars. She plans to buy a ten-dollar puzzle on Friday.|Iris tiene diez dólares. Piensa comprar un rompecabezas de diez dólares el viernes.',
      'Today she sees a kite for four dollars. She could fly it right away.|Hoy ve una cometa de cuatro dólares. Podría volarla enseguida.',
      'Compare the two plans. How much money would she still need for the puzzle?|Compara los dos planes. ¿Cuánto dinero le faltaría para el rompecabezas?'
    ],
    board:[['Today|Hoy','Spend ($)|Gasta ($)','Left ($)|Queda ($)','Still needed ($)|Falta ($)'],
      ['Wait|Esperar','0','10','0'],['Buy kite|Comprar cometa','4','?','?']],
    build:[['Left after the kite ($)|Queda tras la compra ($)',6],['Still needed for puzzle ($)|Falta para el rompecabezas ($)',4]],
    reason:['What does Iris give up by buying the kite today?|¿A qué renuncia Iris si compra hoy la cometa?', 'She has to wait for the puzzle unless she gets more money.|Tiene que esperar para comprar el rompecabezas si no consigue más dinero.', 'The puzzle will now cost only six dollars.|El rompecabezas ahora costará solo seis dólares.', 'She loses all ten dollars.|Se queda sin los diez dólares.', 'Compare what she has left with the price of the puzzle.|Compara el dinero que le queda con el precio del rompecabezas.', 'She can fly the kite now. Her $6 will not cover the $10 puzzle.|Puede volar la cometa ahora. Los $6 que le quedan no alcanzan para el rompecabezas de $10.'],
    warmups:[
      ['Which purchase was planned?|¿Qué compra estaba planeada?', 'A notebook on your shopping list|Un cuaderno de tu lista de compras', 'A surprise treat you notice at checkout|Un dulce que acabas de ver en la caja', 'A sticker you just decided to buy|Una calcomanía que acabas de decidir comprar', 'Which one did you think of before the trip?|¿En cuál pensaste antes de salir?', 'The list shows you chose the notebook earlier.|La lista indica que elegiste el cuaderno antes.'],
      ['A sticker costs two dollars. You pay with five dollars. How much change do you get?|Una calcomanía cuesta dos dólares. Pagas con cinco dólares. ¿Cuánto cambio recibes?', '$3','$2','$7','What goes with two to make five?|¿Qué número se suma a dos para obtener cinco?', 'The store keeps $2 and returns $5 − $2 = $3.|La tienda se queda con $2 y devuelve $5 − $2 = $3.']
    ],
    checks:[
      ['What benefit could the toy bring?|¿Qué ventaja podría tener comprar el juguete?', 'You could play with it today.|Podrías jugar con él hoy.', 'You would have more money for the book.|Tendrías más dinero para el libro.', 'The book would become free.|El libro sería gratis.', 'Think about what you get for the money.|Piensa en lo que recibes por el dinero.', 'Play now is a possible benefit of the unplanned purchase.|Jugar ahora es una posible ventaja de la compra imprevista.'],
      ['Which comparison includes a cost of each choice?|¿Qué comparación incluye un costo de cada opción?', 'Buy the toy and be $3 short, or wait and miss playing with it today.|Comprar el juguete y quedar a $3 de la meta, o esperar y no jugar con él hoy.', 'Buy the toy and keep $8, or wait and lose $3.|Comprar el juguete y conservar $8, o esperar y perder $3.', 'Spend $3 and be $5 short, or buy both with $8.|Gastar $3 y quedar a $5 de la meta, o comprar ambos con $8.', 'Subtract the toy price. Then compare the money left with the book price.|Resta el precio del juguete. Luego compara lo que queda con el precio del libro.', 'Buying leaves $5, so the book must wait. Saving keeps the book within reach but means waiting for the toy.|Al comprar quedan $5 y el libro tendrá que esperar. Ahorrar permite comprar el libro, pero obliga a esperar para tener el juguete.']
    ],
    model:'Start with ten counters. Set aside four for the kite. Ask Iris to compare flying it now with keeping enough money for the puzzle.|Empieza con diez fichas. Aparta cuatro para la cometa. Pide a Iris que compare volarla hoy con conservar suficiente dinero para el rompecabezas.',
    task:'Leo has fifteen dollars and plans to buy a twelve-dollar ball. A snack he had not planned to buy costs five dollars. If he buys the snack, how much is left? How much more does he need for the ball? Explain a benefit of each choice.|Leo tiene quince dólares y piensa comprar una pelota de doce dólares. Una merienda que no pensaba comprar cuesta cinco dólares. Si compra la merienda, ¿cuánto le queda? ¿Cuánto le falta para la pelota? Explica una ventaja de cada opción.',
    fields:[['Left after snack ($)|Queda tras la merienda ($)',10],['Needed for ball ($)|Falta para la pelota ($)',2]],
    why:'After the snack, $15 − $5 = $10. The gap is $12 − $10 = $2. Leo can eat now or keep enough for the ball.|Tras la merienda quedan $15 − $5 = $10. Faltan $12 − $10 = $2. Leo puede comer ahora o conservar suficiente para la pelota.',
    rubric:'Ask why spending $5 leaves a gap of only $2. Look for recognition of the original $3 extra and a benefit of each plan.|Pregunta por qué gastar $5 deja un faltante de solo $2. Busca que identifique los $3 que sobraban al principio y una ventaja de cada plan.'
  },
  '3.9D': {
    short:'Borrow and repay|Pedir y devolver',
    terms:[
      ['Borrower|Prestatario','A person or group that receives money and agrees to pay it back.|Persona o grupo que recibe dinero y acepta devolverlo.'],
      ['Interest|Interés','An extra amount a borrower may pay for using money that belongs to a lender.|Cantidad extra que se puede pagar por usar dinero de quien lo presta.']
    ],
    cues:[
      'The art club needs eighteen dollars for clay today. It has twelve dollars.|El club de arte necesita dieciocho dólares para comprar arcilla hoy. Tiene doce dólares.',
      'A lender will lend just the missing money. The club promises to pay back that amount plus two dollars in interest.|Le prestarán justo lo que falta. El club promete devolver esa cantidad más dos dólares de interés.',
      'Find the amount borrowed. Then show the full payment due later.|Calcula cuánto pide prestado. Luego muestra el pago completo que deberá hacer.'
    ],
    board:[['Find|Calcula','Relationship|Relación','Dollars|Dólares'],
      ['Borrow today|Pedir hoy','18 − 12','?'],['Repay later|Devolver después','Loan + 2|Préstamo + 2','?']],
    build:[['Borrowed ($)|Dinero prestado ($)',6],['Repayment with interest ($)|Pago con interés ($)',8]],
    reason:['Why is the later payment larger than the loan?|¿Por qué el pago de después es mayor que el préstamo?', 'It includes the two dollars in interest.|Incluye los dos dólares de interés.', 'The club must buy the clay twice.|El club tiene que comprar la arcilla dos veces.', 'Every loan doubles in size.|Todos los préstamos se duplican.', 'Look at the promise the club made.|Recuerda lo que prometió el club.', 'The club returns the $6 it borrowed and pays $2 more for using that money.|El club devuelve los $6 que pidió prestados y paga $2 más por usar ese dinero.'],
    warmups:[
      ['Which action is borrowing?|¿Qué acción es pedir prestado?', 'Getting $4 and agreeing to return it|Recibir $4 y aceptar devolverlos', 'Getting $4 as a gift|Recibir $4 de regalo', 'Earning $4 for washing a car|Ganar $4 por lavar un auto', 'Which action includes a promise to give money back?|¿En qué acción se promete devolver dinero?', 'A loan comes with a duty to repay the lender.|Un préstamo implica la obligación de devolver dinero a quien lo presta.'],
      ['A club has fourteen dollars and needs twenty dollars. How much is missing?|Un club tiene catorce dólares y necesita veinte. ¿Cuánto le falta?', '$6','$14','$34','Count up from fourteen to twenty.|Cuenta desde catorce hasta veinte.', '$14 + $6 = $20, so the gap is $6.|$14 + $6 = $20, así que faltan $6.']
    ],
    checks:[
      ['Why did the club borrow money?|¿Por qué pidió dinero prestado el club?', 'It needed $10 more for supplies.|Le faltaban $10 para materiales.', 'The loan was a $30 gift.|El préstamo era un regalo de $30.', 'It already had $10 more than it needed.|Ya tenía $10 de sobra.', 'Compare the amount needed and the amount available.|Compara la cantidad necesaria con la disponible.', 'Supplies cost $30 and the club has $20. It borrows the $10 difference.|Los materiales cuestan $30 y el club tiene $20. Pide prestados los $10 que faltan.'],
      ['What does the club owe the lender altogether?|¿Cuánto debe pagar en total a quien le prestó el dinero?', '$11','$1','$31','Add interest to the amount borrowed, not to all the cash spent.|Suma el interés al préstamo. Distingue el préstamo del gasto total.', 'The $10 loan plus $1 interest makes an $11 payment.|El préstamo de $10 más $1 de interés da un pago de $11.']
    ],
    model:'Use one color for the club’s $12 and another for the borrowed amount. On a second line, return only the borrowed counters and add two for interest.|Usa un color para los $12 del club y otro para el préstamo. En otra fila, devuelve solo las fichas prestadas y añade dos por el interés.',
    task:'A puppet group needs twenty-five dollars to buy a curtain now. It has sixteen dollars. It borrows the difference and agrees to pay three dollars in interest. How much does it borrow and how much must it repay? Draw the two amounts.|Un grupo de títeres necesita veinticinco dólares para comprar una cortina hoy. Tiene dieciséis. Pide prestada la diferencia y acepta pagar tres dólares de interés. ¿Cuánto pide y cuánto debe devolver? Dibuja las dos cantidades.',
    fields:[['Loan ($)|Préstamo ($)',9],['Full payment ($)|Pago completo ($)',12]],
    why:'The curtain costs $25, so the group borrows $25 − $16 = $9. It must pay $9 + $3 = $12 to the lender.|La cortina cuesta $25, así que el grupo pide $25 − $16 = $9. Debe pagar $9 + $3 = $12 a quien le prestó el dinero.',
    rubric:'Ask who receives the $25 and who receives the $12. Check that the learner adds interest only to the loan.|Pregunta quién recibe los $25 y quién recibe los $12. Verifica que sume el interés solo al préstamo.'
  },
  '3.9E': {
    short:'Two savings goals|Dos metas de ahorro',
    terms:[
      ['Savings goal|Meta de ahorro','Something you want to have money for in the future.|Algo para lo que quieres tener dinero en el futuro.'],
      ['Savings plan|Plan de ahorro','A decision about how much to set aside and how often.|Una decisión sobre cuánto guardar y con qué frecuencia.']
    ],
    cues:[
      'Maya uses two envelopes. One is for a book next month. The other is for college supplies years from now.|Maya usa dos sobres. Uno es para un libro el próximo mes. El otro es para útiles universitarios dentro de varios años.',
      'Each week she adds three dollars to the book envelope and two to the college envelope. Both start empty.|Cada semana guarda tres dólares para el libro y dos para la universidad. Los dos sobres empiezan vacíos.',
      'Show the savings after four weeks. Which goal can Maya reach sooner if the book costs twelve dollars and the supplies cost much more?|Muestra el ahorro tras cuatro semanas. ¿Qué meta alcanzará primero si el libro cuesta doce dólares y los útiles cuestan mucho más?'
    ],
    board:[['Week|Semana','Book ($)|Libro ($)','College ($)|Universidad ($)'],
      ['1','3','2'],['2','6','4'],['3','9','6'],['4','?','?']],
    build:[['Book savings ($)|Ahorro para el libro ($)',12],['College savings ($)|Ahorro para la universidad ($)',8]],
    reason:['Why keep adding to the college envelope?|¿Por qué seguir guardando dinero en el sobre para la universidad?', 'Small amounts add up for a later expense.|Pequeñas cantidades se acumulan para un gasto futuro.', 'The college supplies are free after four weeks.|Los útiles universitarios salen gratis después de cuatro semanas.', 'Saving for the book also fills the college envelope.|Ahorrar para el libro también llena el sobre de la universidad.', 'Follow just the college column down the table.|Sigue solo la columna de la universidad.', 'Each week adds $2 to the college fund. The later goal takes more weeks, but the fund is growing.|Cada semana se suman $2 al fondo para la universidad. La meta lejana toma más semanas, pero el fondo crece.'],
    warmups:[
      ['Which goal is for a shorter time?|¿Qué meta es a más corto plazo?', 'A park ticket next week|Una entrada al parque la próxima semana', 'Books for college in ten years|Libros para la universidad dentro de diez años', 'A bicycle next year|Una bicicleta el próximo año', 'Compare the waiting times.|Compara cuánto hay que esperar.', 'One week is less time than one year or ten years.|Una semana es menos tiempo que un año o diez años.'],
      ['How much do five weekly deposits of two dollars make?|¿Cuánto suman cinco depósitos semanales de dos dólares?', '$10','$7','$3','Draw one pair of dollars for each week.|Dibuja un par de dólares por semana.', 'Five groups of $2 total $10.|Cinco grupos de $2 suman $10.']
    ],
    checks:[
      ['Which pair names a near goal and a reason to save for college?|¿Qué par indica una meta cercana y una razón para ahorrar para la universidad?', 'A ball next month and college books later|Una pelota el próximo mes y libros universitarios en el futuro', 'Two toys for today|Dos juguetes para hoy', 'Only a new game for tomorrow|Solo un juego nuevo para mañana', 'Look for one expense at each time.|Busca un gasto para cada momento.', 'The ball is a near goal. Books may be an expense during college.|La pelota es una meta cercana. Los libros pueden ser un gasto durante la universidad.'],
      ['Which plan shows how a little each week can help?|¿Qué plan muestra cómo ayuda ahorrar un poco cada semana?', 'Save $3 weekly for six weeks to set aside $18.|Guardar $3 semanales durante seis semanas para reunir $18.', 'Spend $3 weekly and count it as savings.|Gastar $3 semanales y contarlos como ahorro.', 'Save $3 only once and count six deposits.|Guardar $3 una vez y contar seis depósitos.', 'How many times did money actually go into savings?|¿Cuántas veces se guardó dinero de verdad?', 'Six deposits of $3 make $18. A schedule helps track progress.|Seis depósitos de $3 suman $18. Un calendario ayuda a seguir el avance.']
    ],
    model:'Mark four weeks on a calendar. Add one deposit to each envelope at each mark. Ask why reaching the book goal does not mean the college goal is complete.|Marca cuatro semanas en un calendario. Añade un depósito a cada sobre en cada marca. Pregunta por qué alcanzar la meta del libro no completa la de la universidad.',
    task:'Eli starts with empty jars. Each week he saves four dollars for a helmet and one dollar for future college books. After five weeks, how much is in each jar? Explain why the two goals may take different amounts of time.|Eli empieza con frascos vacíos. Cada semana ahorra cuatro dólares para un casco y un dólar para libros universitarios. Después de cinco semanas, ¿cuánto hay en cada frasco? Explica por qué las metas pueden tomar tiempos distintos.',
    fields:[['Helmet ($)|Casco ($)',20],['College books ($)|Libros universitarios ($)',5]],
    why:'Five deposits of $4 make $20 for the helmet. Five deposits of $1 make $5 for college books. The weekly amounts and the costs of the goals can differ.|Cinco depósitos de $4 suman $20 para el casco. Cinco de $1 suman $5 para los libros universitarios. Las cantidades semanales y los costos de las metas pueden ser distintos.',
    rubric:'Ask the learner to point to five deposits for each jar and give a reason for saving ahead. Distinguish weekly deposits from the running total.|Pide que señale cinco depósitos en cada frasco y dé una razón para ahorrar con anticipación. Distingue el depósito semanal del total acumulado.'
  },
  '3.9F': {
    short:'Follow the money|Sigue el dinero',
    terms:[
      ['Donate|Donar','Give something to help others without expecting repayment.|Dar algo para ayudar a otros sin esperar que lo devuelvan.'],
      ['Credit|Crédito','An agreement to get money or goods now and pay later.|Acuerdo para recibir dinero o bienes ahora y pagar después.']
    ],
    cues:[
      'Noah earns twelve dollars helping at a garden. He spends five on lunch.|Noah gana doce dólares ayudando en un jardín. Gasta cinco en el almuerzo.',
      'He gives two dollars to a food bank and saves everything left. He borrows nothing.|Dona dos dólares a un banco de alimentos y ahorra lo que queda. No pide nada prestado.',
      'Track the cash after each choice. Explain why a donation is different from a loan.|Sigue el dinero después de cada decisión. Explica por qué una donación es distinta de un préstamo.'
    ],
    board:[['Action|Acción','Change ($)|Cambio ($)','Money left ($)|Queda ($)'],
      ['Earn|Ganar','+12','12'],['Spend|Gastar','−5','?'],['Give|Donar','−2','?']],
    build:[['After lunch ($)|Después del almuerzo ($)',7],['Left to save ($)|Queda para ahorrar ($)',5]],
    reason:['How can you tell the two dollars were a donation?|¿Cómo sabes que los dos dólares fueron una donación?', 'Noah gives to help and expects no payment back.|Noah da para ayudar y no espera que le devuelvan nada.', 'Noah must repay the food bank.|Noah debe devolver el dinero al banco de alimentos.', 'Noah receives two dollars for working.|Noah recibe dos dólares por trabajar.', 'Who gives money? Who has to pay it back?|¿Quién da el dinero? ¿Quién debe devolverlo?', 'He gives the money freely. A loan would require repayment.|Da el dinero voluntariamente. Un préstamo exigiría devolverlo.'],
    warmups:[
      ['Tina puts part of her pay aside for next year. What is that choice?|Tina aparta parte de su pago para el próximo año. ¿Qué decisión toma?', 'Saving|Ahorrar','Spending|Gastar','Borrowing|Pedir prestado','When will she use this money?|¿Cuándo usará este dinero?', 'She keeps the money for later.|Guarda el dinero para después.'],
      ['Which choice brings money in with a promise to repay it?|¿Con qué decisión entra dinero con la promesa de devolverlo?', 'Taking a loan|Pedir un préstamo','Selling a drawing|Vender un dibujo','Giving to an animal shelter|Donar a un refugio de animales','Look for a future payment owed.|Busca un pago que se deba hacer después.', 'A borrower gets money now and owes a payment later.|Quien pide prestado recibe dinero ahora y debe pagar después.']
    ],
    checks:[
      ['Which labels fit the first three actions in order?|¿Qué palabras corresponden a las tres primeras acciones en orden?', 'Spend, save, earn|Gastar, ahorrar, ganar','Earn, give, save|Ganar, donar, ahorrar','Save, borrow, give|Ahorrar, pedir prestado, donar','Follow the money for lunch, money set aside and work for pay.|Sigue el dinero del almuerzo, el dinero guardado y el trabajo pagado.', 'Lunch costs money. Setting money aside is saving. Dog walking for pay earns income.|El almuerzo cuesta dinero. Apartar dinero es ahorrar. Pasear al perro por un pago genera ingresos.'],
      ['How do the last two actions differ?|¿En qué se diferencian las dos últimas acciones?', 'The donation helps others. The loan must be repaid.|La donación ayuda a otros. El préstamo debe devolverse.', 'Both are gifts to you.|Ambas son regalos para ti.', 'Both are earnings from a job.|Ambas son ingresos por trabajo.', 'Look for the action with a duty to repay.|Busca la acción que obliga a devolver dinero.', 'Giving sends money to the food bank. Borrowing brings money in and creates a debt.|Donar envía dinero al banco de alimentos. Pedir prestado trae dinero y crea una deuda.']
    ],
    model:'Label five envelopes with the five actions. Place a lunch receipt, a savings note, a pay stub, a donation receipt and a loan agreement. Ask which one creates a debt.|Rotula cinco sobres con las cinco acciones. Reparte un recibo del almuerzo, una nota de ahorro, un comprobante de pago, un recibo de donación y un contrato de préstamo. Pregunta cuál crea una deuda.',
    task:'Rosa earns twenty dollars. She spends eight on a game, donates three and saves the rest. The next day she borrows four dollars with no interest and keeps it separate. How much did she save from her work? What does she owe? Label the five actions.|Rosa gana veinte dólares. Gasta ocho en un juego, dona tres y ahorra el resto. Al día siguiente pide cuatro dólares prestados sin interés y los guarda aparte. ¿Cuánto ahorró de su trabajo? ¿Cuánto debe? Nombra las cinco acciones.',
    fields:[['Saved from earnings ($)|Ahorro de su trabajo ($)',9],['Owed ($)|Deuda ($)',4]],
    why:'She earns $20, spends $8 and gives $3. She saves $20 − $8 − $3 = $9. The separate $4 loan must be repaid.|Gana $20, gasta $8 y dona $3. Ahorra $20 − $8 − $3 = $9. Debe devolver los $4 del préstamo aparte.',
    rubric:'Ask whether the borrowed $4 counts as pay for work. Check the five labels and the difference between saved money and a debt.|Pregunta si los $4 prestados cuentan como pago por trabajo. Revisa las cinco acciones y la diferencia entre ahorro y deuda.'
  }
};

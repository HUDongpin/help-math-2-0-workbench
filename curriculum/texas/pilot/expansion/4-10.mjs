export default {
  '4.10A': {
    short:'Fixed or variable?|¿Fijo o variable?',
    terms:[
      ['Fixed expense|Gasto fijo','A cost that stays the same over the period or choices being compared.|Costo que se mantiene igual durante el período o entre las opciones que se comparan.'],
      ['Variable expense|Gasto variable','A cost that can change, for example when more people attend.|Costo que puede cambiar, por ejemplo, cuando asisten más personas.']
    ],
    cues:[
      'The chess club pays eight dollars to use a hall for one night, no matter how many players come.|El club de ajedrez paga ocho dólares por usar un salón una noche, sin importar cuántas personas jueguen.',
      'It also buys a three-dollar snack for each player. With two players, the snacks cost six dollars.|También compra una merienda de tres dólares para cada jugador. Con dos jugadores, las meriendas cuestan seis dólares.',
      'Finish the bill for five players. Which expense stays the same? Which total changes?|Completa la cuenta para cinco jugadores. ¿Qué gasto queda igual? ¿Qué total cambia?'
    ],
    board:[['Players|Jugadores','Hall ($)|Salón ($)','Snacks ($)|Meriendas ($)','Total ($)'],
      ['2','8','6','14'],['5','?','?','?']],
    build:[['Hall fee ($)|Renta del salón ($)',8],['All snacks ($)|Todas las meriendas ($)',15],['Bill ($)|Cuenta ($)',23]],
    reason:['The snack price stays at three dollars. Why is the snack expense variable?|El precio de una merienda sigue en tres dólares. ¿Por qué varía el gasto en meriendas?', 'The number of snacks can change.|Puede cambiar la cantidad de meriendas.', 'Every player pays for a separate hall.|Cada jugador paga un salón distinto.', 'Three dollars is less than eight.|Tres dólares son menos que ocho.', 'Compare a single snack with the full order.|Compara una sola merienda con el pedido completo.', 'Five snacks cost $15. Two cost $6. The cost per snack stays fixed while the total varies.|Cinco meriendas cuestan $15 y dos cuestan $6. El costo de una se mantiene fijo y el total varía.'],
    warmups:[
      ['A shop charges the same nine dollars every month for a locker. What type of expense is the monthly locker fee?|Una tienda cobra los mismos nueve dólares cada mes por un casillero. ¿Qué tipo de gasto es en esos meses?', 'Fixed|Fijo','Different every month|Distinto cada mes','Free|Gratis','Compare two monthly bills.|Compara dos cuentas mensuales.', 'The monthly cost stays at $9.|El costo mensual se mantiene en $9.'],
      ['Each paint kit costs four dollars. What do six kits cost?|Cada juego de pinturas cuesta cuatro dólares. ¿Cuánto cuestan seis juegos?', '$24','$10','$20','Count six groups of four.|Cuenta seis grupos de cuatro.', '6 × $4 = $24. The total depends on the number of kits.|6 × $4 = $24. El total depende de la cantidad de juegos.']
    ],
    checks:[
      ['Which description fits these bills?|¿Qué descripción corresponde a estas cuentas?', 'Room rent is fixed and the total for supplies varies.|La renta es fija y el total de materiales varía.', 'Both totals are fixed.|Ambos totales son fijos.', 'Room rent varies and the total for supplies is fixed.|La renta varía y el total de materiales es fijo.', 'Imagine one visitor and then ten visitors.|Imagina primero un visitante y luego diez.', 'The room still costs $12 a month. Supplies rise from $2 to $20 as the count goes from 1 to 10.|El salón sigue costando $12 al mes. Los materiales suben de $2 a $20 al pasar de 1 a 10 visitantes.'],
      ['How much more does the club spend with seven visitors instead of four?|¿Cuánto más gasta el club con siete visitantes en vez de cuatro?', '$6','$3','$18','Count only the extra visitors. Does the rent change?|Cuenta solo a los visitantes adicionales. ¿Cambia la renta?', 'Three more visitors need $6 in extra supplies. Rent stays the same.|Tres visitantes más requieren $6 adicionales en materiales. La renta sigue igual.']
    ],
    model:'Write the room fee once. Add one $3 counter for each chess player. Ask what stays on the bill if no player comes but the hall is still rented.|Escribe una vez la renta del salón. Añade una ficha de $3 por jugador. Pregunta qué queda en la cuenta si no viene nadie pero se sigue rentando el salón.',
    task:'A puppet show costs eighteen dollars to reserve the stage plus two dollars per ticket printed. Find the cost of printing nine tickets and the total bill. What would the bill be for twelve tickets? Explain which expense stayed fixed.|Un espectáculo de títeres cuesta dieciocho dólares por reservar el escenario más dos dólares por boleto impreso. Calcula el costo de imprimir nueve boletos y la cuenta total. ¿Cuál sería la cuenta por doce boletos? Explica qué gasto siguió fijo.',
    fields:[['Printing nine ($)|Imprimir nueve ($)',18],['Bill for nine ($)|Cuenta por nueve ($)',36],['Bill for twelve ($)|Cuenta por doce ($)',42]],
    why:'Printing nine costs 9 × $2 = $18. With the $18 stage fee the bill is $36. Twelve tickets make the bill $18 + $24 = $42.|Imprimir nueve cuesta 9 × $2 = $18. Con los $18 del escenario la cuenta es $36. Para doce boletos, la cuenta es $18 + $24 = $42.',
    rubric:'At nine tickets both expenses equal $18. Ask why only one of them changes at twelve tickets.|Con nueve boletos, ambos gastos valen $18. Pregunta por qué solo uno cambia con doce boletos.'
  },
  '4.10B': {
    short:'What is the profit?|¿Cuál es la ganancia?',
    terms:[
      ['Revenue|Ingresos por ventas','The money received from selling goods or services before subtracting costs.|Dinero que se recibe por ventas antes de restar los costos.'],
      ['Profit|Ganancia','Subtract all costs from sales revenue to find the profit. If sales equal costs, the profit is zero. If sales are lower, there is a loss.|Resta todos los costos de los ingresos por ventas para hallar la ganancia. Si los ingresos igualan los costos, la ganancia es cero. Si son menores, hay una pérdida.']
    ],
    cues:[
      'A club sells ten small plants at four dollars each. The soil costs nine dollars in all.|Un club vende diez plantas a cuatro dólares cada una. Toda la tierra cuesta nueve dólares.',
      'The pots cost eleven dollars in all. There are no other costs. Combine both costs before you subtract.|Todas las macetas cuestan once dólares. No hay otros gastos. Junta los dos costos antes de restar.',
      'Find the revenue, costs and profit. Which amount could the club keep?|Calcula los ingresos por ventas, los costos y la ganancia. ¿Qué cantidad podría conservar el club?'
    ],
    board:[['Record|Registro','Calculation|Cálculo','Dollars|Dólares'],['Revenue|Ingresos','10 × 4','?'],
      ['Costs|Costos','9 + 11','?'],['Profit|Ganancia','Revenue − costs|Ingresos − costos','?']],
    build:[['Revenue ($)|Ingresos ($)',40],['Total costs ($)|Costos totales ($)',20],['Profit ($)|Ganancia ($)',20]],
    reason:['What happens if you subtract only the cost of soil?|¿Qué pasa si restas solo el costo de la tierra?', 'The profit looks $11 too high.|La ganancia parece $11 mayor de lo real.', 'The profit looks $11 too low.|La ganancia parece $11 menor de lo real.', 'The profit is unchanged.|La ganancia no cambia.', 'Which bill would be missing?|¿Qué cuenta faltaría?', 'Leaving out the $11 pot cost makes the profit appear to be $31 instead of $20.|Al omitir los $11 de macetas, la ganancia parece ser de $31 en vez de $20.'],
    warmups:[
      ['A booth sells seven prints for five dollars each. How much money comes in?|Un puesto vende siete láminas a cinco dólares cada una. ¿Cuánto dinero entra?', '$35','$12','$30','Multiply the number sold by the price.|Multiplica la cantidad vendida por el precio.', '7 × $5 = $35 in sales.|7 × $5 = $35 en ventas.'],
      ['Sales are thirty dollars. All costs together are thirty dollars. What is the profit?|Las ventas son de treinta dólares. Todos los costos suman treinta dólares. ¿Cuál es la ganancia?', '$0','$30','$60','What is left after the bills are paid?|¿Qué queda después de pagar las cuentas?', 'The sales cover the costs exactly. $30 − $30 = $0.|Las ventas cubren exactamente los costos. $30 − $30 = $0.']
    ],
    checks:[
      ['What amount came in from all the bookmarks?|¿Cuánto dinero entró por todos los separadores?', '$36','$20','$13','How many times did the class collect two dollars?|¿Cuántas veces cobró dos dólares la clase?', 'The class sold 18 at $2 each. Revenue is 18 × $2 = $36.|La clase vendió 18 a $2 cada uno. Los ingresos son 18 × $2 = $36.'],
      ['Which calculation finds the profit?|¿Con qué cálculo se obtiene la ganancia?', '18 × 2 − 13 = 23','18 × 2 + 13 = 49','18 − 13 = 5','Use the number of dollars earned before subtracting supplies.|Usa los dólares de las ventas antes de restar los materiales.', 'Revenue is $36. Subtract the full $13 cost once to get $23.|Los ingresos son $36. Resta una vez el costo total de $13 para obtener $23.']
    ],
    model:'Draw a bar for $40 in sales. Set aside $9 for soil and $11 for pots. Ask the learner to verify the remaining part by adding all three parts.|Dibuja una barra para los $40 de ventas. Aparta $9 para tierra y $11 para macetas. Pide comprobar la parte restante sumando las tres partes.',
    task:'A class sells fourteen postcards at three dollars each. It pays eight dollars for paper and nine dollars for ink. There are no other costs. Find revenue, total cost and profit. Show how to check your answer.|Una clase vende catorce postales a tres dólares cada una. Paga ocho dólares por papel y nueve por tinta. No hay otros costos. Calcula ingresos por ventas, costo total y ganancia. Muestra cómo comprobar tu respuesta.',
    fields:[['Revenue ($)|Ingresos por ventas ($)',42],['Costs ($)|Costos ($)',17],['Profit ($)|Ganancia ($)',25]],
    why:'Sales bring in 14 × $3 = $42. Paper and ink cost $8 + $9 = $17. Profit is $42 − $17 = $25. Check that $25 + $17 = $42.|Entran 14 × $3 = $42. El papel y la tinta cuestan $8 + $9 = $17. La ganancia es $42 − $17 = $25. Se comprueba con $25 + $17 = $42.',
    rubric:'If the learner reports $42 as profit, ask who still needs to be paid. Look for both costs and a check against sales.|Si se dan $42 como ganancia, pregunta a quién falta pagar. Busca los dos costos y una comprobación con las ventas.'
  },
  '4.10E': {
    short:'Deposits and loans|Depósitos y préstamos',
    terms:[
      ['Deposit|Depósito','Money put into an account for safekeeping.|Dinero que se pone en una cuenta para guardarlo.'],
      ['Lender|Prestamista','A person or institution that provides money with an agreement that it will be repaid.|Persona o institución que entrega dinero con el acuerdo de que se le devolverá.']
    ],
    cues:[
      'A tailor puts thirty dollars into an empty bank account and later adds twelve dollars.|Una modista deposita treinta dólares en una cuenta bancaria vacía y luego añade doce dólares.',
      'Separately, the bank lends her twenty dollars in cash. She repays eight in cash. This example has no fees or interest.|Aparte, el banco le presta veinte dólares en efectivo. Devuelve ocho en efectivo. En este ejemplo no hay cargos ni intereses.',
      'Keep the account and the loan separate. Find the deposit balance and the unpaid debt.|Separa la cuenta del préstamo. Calcula el saldo de los depósitos y la deuda pendiente.'
    ],
    board:[['Record|Registro','Start ($)|Inicio ($)','Change ($)|Cambio ($)','End ($)|Final ($)'],
      ['Account|Cuenta','30','+12','?'],['Loan owed|Deuda','20','−8','?']],
    build:[['Account balance ($)|Saldo de la cuenta ($)',42],['Loan still owed ($)|Deuda pendiente ($)',12]],
    reason:['Why did the repayment change only the second row?|¿Por qué el pago cambió solo la segunda fila?', 'She used cash outside the account to repay part of the loan.|Usó efectivo fuera de la cuenta para pagar parte del préstamo.', 'A loan is a gift to the borrower.|Un préstamo es un regalo para quien lo recibe.', 'Every deposit pays off a loan.|Cada depósito liquida un préstamo.', 'Trace where the eight dollars came from.|Sigue el origen de los ocho dólares.', 'The bank holds her account and also lends to her. The cash payment reduces the debt without a withdrawal.|El banco guarda su dinero y también le presta. El pago en efectivo reduce la deuda sin retirar dinero de la cuenta.'],
    warmups:[
      ['Which action puts money into an account?|¿Qué acción pone dinero en una cuenta?', 'Making a deposit|Hacer un depósito','Making a withdrawal|Hacer un retiro','Spending cash at a market|Gastar efectivo en un mercado','Think about the direction of the money.|Piensa en la dirección del dinero.', 'A deposit adds money to the account. A withdrawal takes it out.|Un depósito añade dinero a la cuenta. Un retiro lo saca.'],
      ['A bank lends a club forty dollars. Who is the borrower?|Un banco presta cuarenta dólares a un club. ¿Quién recibe el préstamo?', 'The club|El club','The bank|El banco','Everyone who has a bank account|Quienes tienen una cuenta bancaria', 'Who agrees to return the money?|¿Quién acepta devolver el dinero?', 'The bank lends. The club borrows and must repay.|El banco presta. El club pide prestado y debe pagar.']
    ],
    checks:[
      ['What two services does the bank provide?|¿Qué dos servicios presta el banco?', 'It holds deposits and lends money.|Guarda depósitos y presta dinero.', 'It bakes bread and sells ovens.|Hornea pan y vende hornos.', 'It gives away an oven and buys bread.|Regala un horno y compra pan.', 'Trace the sales money and then the oven money.|Sigue el dinero de las ventas y luego el del horno.', 'The bakery deposits money for safekeeping. The bank also provides a loan for equipment.|La panadería deposita dinero para guardarlo. El banco también le da un préstamo para equipo.'],
      ['Who owes money for the oven loan?|¿Quién debe dinero por el préstamo para el horno?', 'The bakery owes the bank.|La panadería le debe al banco.', 'The bank owes the bakery the loan payment.|El banco le debe a la panadería el pago del préstamo.', 'The bakery’s customers owe the bank.|Los clientes de la panadería le deben al banco.', 'Who asked for the loan?|¿Quién pidió el préstamo?', 'The bakery is the borrower, so it must repay the lender under the agreement.|La panadería pidió el préstamo y debe pagarlo al banco según el acuerdo.']
    ],
    model:'Draw separate arrows for deposits, a cash loan and a cash repayment. Ask the learner to name the bank’s role at both ends of the loan.|Dibuja flechas distintas para depósitos, un préstamo en efectivo y un pago en efectivo. Pide señalar la función del banco al prestar y al recibir el pago.',
    task:'A florist deposits fifty dollars in an empty account and withdraws fifteen. The florist also borrows thirty dollars in cash and repays twelve in cash separately. Ignore interest and fees. Find the account balance and the amount owed. Draw arrows to show both bank services.|Una florista deposita cincuenta dólares en una cuenta vacía y retira quince. Aparte pide treinta dólares prestados en efectivo y devuelve doce en efectivo. No cuentes intereses ni cargos. Calcula el saldo y la deuda. Dibuja flechas para mostrar los dos servicios del banco.',
    fields:[['Account balance ($)|Saldo de la cuenta ($)',35],['Debt ($)|Deuda ($)',18]],
    why:'The account holds $50 − $15 = $35. The loan balance is $30 − $12 = $18. The florist owes that amount to the bank.|En la cuenta hay $50 − $15 = $35. Del préstamo quedan $30 − $12 = $18. La florista debe esa cantidad al banco.',
    rubric:'Ask why receiving a cash loan does not make the deposit balance $65. Look for separate arrows for the account and debt.|Pregunta por qué recibir un préstamo en efectivo no eleva el saldo de la cuenta a $65. Busca flechas distintas para la cuenta y la deuda.'
  },
  '4.10C': {
    short:'Ways to save|Formas de ahorrar',
    terms:[
      ['Access|Acceso','How easily and how soon you can use your money.|La facilidad y rapidez con que puedes usar tu dinero.'],
      ['Withdrawal|Retiro','Money taken out of an account.|Dinero que se saca de una cuenta.']
    ],
    cues:[
      'Compare two pretend plans for twenty dollars. A box at home lets you use all the cash today.|Compara dos planes imaginarios para veinte dólares. Una caja en casa permite usar todo el efectivo hoy.',
      'A savings club holds all twenty dollars for four weeks, then adds a two-dollar bonus. No early withdrawals are allowed.|Un club de ahorro guarda los veinte dólares por cuatro semanas y luego añade dos de premio. No permite retiros anticipados.',
      'Complete both plans assuming you leave the money alone. Which plan could pay a fifteen-dollar field trip fee tomorrow?|Completa los dos planes suponiendo que dejas el dinero guardado. ¿Qué plan permitiría pagar mañana los quince dólares de una excursión?'
    ],
    board:[['Plan','Start ($)|Inicio ($)','Available tomorrow ($)|Disponible mañana ($)','Available in 4 weeks ($)|Disponible en 4 semanas ($)'],
      ['Box|Caja','20','20','?'],['Club','20','?','?']],
    build:[['Box after four weeks ($)|Caja en cuatro semanas ($)',20],['Club tomorrow ($)|Club mañana ($)',0],['Club after four weeks ($)|Club en cuatro semanas ($)',22]],
    reason:['Which statement compares both plans fairly?|¿Qué afirmación compara los dos planes de forma justa?', 'The box gives faster access. Waiting gives two extra dollars.|La caja permite usar el dinero antes. Esperar da dos dólares extra.', 'Both let you withdraw everything tomorrow.|Ambos permiten retirar todo mañana.', 'The club loses all the money tomorrow.|El club pierde todo el dinero mañana.', 'Separate the amount saved from the amount available right now.|Separa el ahorro total de la cantidad disponible ahora.', 'The club still holds $20 tomorrow, but you cannot collect it yet. After the wait, you can collect $22.|El club aún guarda $20 mañana, pero todavía no puedes retirarlos. Después de la espera puedes retirar $22.'],
    warmups:[
      ['You save six dollars a week for three weeks. How much have you saved starting from zero?|Ahorras seis dólares semanales durante tres semanas. ¿Cuánto has ahorrado si empezaste de cero?', '$18','$9','$12','Count three deposits.|Cuenta tres depósitos.', '3 × $6 = $18. All three deposits count.|3 × $6 = $18. Se cuentan los tres depósitos.'],
      ['A pass costs ten dollars today. Which plan makes enough money available today?|Un pase cuesta diez dólares hoy. ¿Qué plan permite disponer hoy de suficiente dinero?', '$10 now|$10 ahora','$15 next week only|$15 solo la próxima semana','$8 now|$8 ahora','Check both the amount and the date.|Revisa la cantidad y la fecha.', 'Ten dollars now meets both the cost and the deadline.|Diez dólares ahora cubren el costo a tiempo.']
    ],
    checks:[
      ['What is one benefit and one risk of the jar?|¿Cuál es una ventaja y un riesgo del frasco?', 'Easy access, but it could be lost.|Es fácil sacar el dinero, pero el frasco puede perderse.', 'It cannot be lost, but it charges fees.|No puede perderse, pero cobra cargos.', 'It automatically adds money, but it locks for a year.|Añade dinero solo, pero se cierra por un año.', 'Where is the cash and who keeps track of it?|¿Dónde está el efectivo y quién lo cuida?', 'You can reach the jar quickly. You are also responsible for keeping it safe.|Puedes llegar al frasco rápido. También tienes que cuidarlo.'],
      ['Which trade-off might come with the bank account?|¿Qué ventaja y qué dificultad podría tener la cuenta bancaria?', 'The bank holds the money, but getting cash may take a trip.|El banco guarda el dinero, pero quizá tengas que salir a buscar efectivo.', 'Every bank doubles savings overnight.|Todos los bancos duplican los ahorros en una noche.', 'You lose ownership of every deposit.|Pierdes el derecho a todo lo que depositas.', 'Compare safekeeping and getting cash in hand.|Compara la protección del dinero y la facilidad de obtener efectivo.', 'The bank can safeguard savings. Access to cash depends on the account and available withdrawal options.|El banco puede proteger los ahorros. El acceso al efectivo depende de la cuenta y de las opciones de retiro.']
    ],
    model:'Place two $20 cards on a time line. Mark when each can first be spent. Move the trip date from tomorrow to five weeks away and compare the choices again.|Coloca dos tarjetas de $20 en una línea de tiempo. Marca cuándo se puede gastar cada cantidad. Cambia la excursión de mañana a dentro de cinco semanas y vuelve a comparar.',
    task:'Plan A makes thirty dollars available any day. Plan B holds thirty dollars for six weeks and then adds four dollars. No early withdrawal is allowed. If you leave both plans untouched, what can you use from each in week two? What will Plan B offer after six weeks? Explain one drawback of each plan.|El plan A ofrece treinta dólares cualquier día. El plan B guarda treinta por seis semanas y luego añade cuatro. No permite retiros anticipados. Si no tocas el dinero, ¿cuánto puedes usar de cada plan en la semana dos? ¿Cuánto ofrecerá el plan B al terminar las seis semanas? Explica una desventaja de cada plan.',
    fields:[['A in week 2 ($)|A en semana 2 ($)',30],['B in week 2 ($)|B en semana 2 ($)',0],['B after week 6 ($)|B tras semana 6 ($)',34]],
    why:'In week two, A offers $30 and B offers $0 for withdrawal. B later offers $30 + $4 = $34. A earns no bonus and B requires waiting.|En la segunda semana se pueden retirar $30 de A y $0 de B. Luego B ofrece $30 + $4 = $34. A no da premio y B exige esperar.',
    rubric:'Ask whether $0 available means the savings vanished. Look for a comparison of the date and the extra $4 rather than one best choice for every goal.|Pregunta si tener $0 disponibles significa que desaparecieron los ahorros. Busca una comparación de la fecha y los $4 extra según la meta.'
  },
  '4.10D': {
    short:'Divide an allowance|Repartir la mesada',
    terms:[
      ['Allowance|Mesada','Money given on a regular schedule, such as each week.|Dinero que se recibe de manera regular, por ejemplo, cada semana.'],
      ['Allocation|Reparto','The amount you choose for each part of a plan.|Cantidad que decides destinar a cada parte de un plan.']
    ],
    cues:[
      'Luis has a weekly allowance of fifteen dollars. He sets aside six for spending, five for college and the rest for sharing.|Luis recibe quince dólares cada semana. Aparta seis para gastar, cinco para la universidad y el resto para compartir.',
      'Next week he wants to give two dollars more. He keeps spending at six dollars.|La semana siguiente quiere donar dos dólares más. Mantiene sus gastos en seis dólares.',
      'Complete both weeks without going over fifteen dollars. Which part of the plan changes to make room for giving?|Completa las dos semanas sin pasar de quince dólares. ¿Qué parte cambia para poder donar más?'
    ],
    board:[['Week|Semana','Spend ($)|Gastar ($)','College ($)|Universidad ($)','Give ($)|Donar ($)','Total ($)'],
      ['1','6','5','?','15'],['2','6','?','?','15']],
    build:[['Give in week one ($)|Donar en semana uno ($)',4],['College in week two ($)|Universidad en semana dos ($)',3],['Give in week two ($)|Donar en semana dos ($)',6]],
    reason:['Why does the college amount change in the second plan?|¿Por qué cambia el ahorro universitario en el segundo plan?', 'Giving rises by $2 while spending and the total stay fixed.|Se donan $2 más y los gastos y el total quedan fijos.', 'The allowance grows by $2.|La mesada aumenta $2.', 'Saving for college has to stop.|Hay que dejar de ahorrar para la universidad.', 'Which two numbers must stay the same?|¿Qué dos números deben quedar iguales?', 'The $6 spending leaves $9. Giving $6 out of that leaves $3 for college.|Tras gastar $6 quedan $9. Si se donan $6 de esos $9, quedan $3 para la universidad.'],
    warmups:[
      ['Choose three amounts that add up to ten dollars.|Elige tres cantidades que sumen diez dólares.', '$3 + $2 + $5','$5 + $2 + $4','$1 + $4 + $4','Add two amounts and compare the third with what is left.|Suma dos cantidades y compara la tercera con lo que falta.', '3 + 2 = 5 and 5 + 5 = 10.|3 + 2 = 5 y 5 + 5 = 10.'],
      ['If you save two dollars each week for college, how much do you put aside in eight weeks?|Si ahorras dos dólares cada semana para la universidad, ¿cuánto apartas en ocho semanas?', '$16','$10','$8','Each week adds the same two dollars.|Cada semana se suman los mismos dos dólares.', '8 × $2 = $16 toward a future expense.|8 × $2 = $16 para un gasto futuro.']
    ],
    checks:[
      ['Which spending, college and giving amounts meet all the conditions, in that order?|¿Qué cantidades para gastar, ahorrar para la universidad y donar cumplen todas las condiciones en ese orden?', '$5, $5, $2','$6, $6, $0','$5, $6, $2','Check both the total and each part.|Revisa el total y cada parte.', 'Five plus five plus two is twelve. Each part gets more than zero. Other valid plans are possible.|Cinco más cinco más dos son doce. Cada parte recibe más de cero. Hay otros planes válidos.'],
      ['You keep five dollars for spending and increase sharing from two to three dollars. How much goes to college savings?|Guardas cinco dólares para gastar y subes la cantidad para compartir de dos a tres dólares. ¿Cuánto va al ahorro universitario?', '$4','$5','$6','Subtract both amounts from the whole allowance.|Resta ambas cantidades de la mesada completa.', '$12 − $5 − $3 = $4. An extra dollar to share means a dollar less for college in this plan.|$12 − $5 − $3 = $4. En este plan, un dólar más para compartir significa uno menos para la universidad.']
    ],
    model:'Make three labeled piles from fifteen tokens. Keep one pile fixed and move two tokens between the others. Ask how to prove the weekly budget still balances.|Forma tres grupos con quince fichas y rotúlalos. Deja uno fijo y mueve dos fichas entre los otros. Pregunta cómo comprobar que el presupuesto sigue equilibrado.',
    task:'Nina gets twenty dollars a week. She spends eight, gives three and saves the rest for college. Next week she keeps the same allowance and the same spending, but saves two dollars more for college. Find both savings amounts and her second donation. Draw another plan for twenty dollars. Give each of the three categories more than zero dollars and explain one choice.|Nina recibe veinte dólares por semana. Gasta ocho, dona tres y ahorra el resto para la universidad. La próxima semana recibe y gasta lo mismo, pero ahorra dos dólares más para la universidad. Calcula ambos ahorros y la segunda donación. Dibuja otro plan para repartir veinte dólares. Asigna más de cero dólares a cada una de las tres categorías y explica una decisión.',
    fields:[['First savings ($)|Primer ahorro ($)',9],['Second savings ($)|Segundo ahorro ($)',11],['Second donation ($)|Segunda donación ($)',1]],
    why:'First, $20 − $8 − $3 = $9. Next, $9 + $2 = $11 goes to college savings. This leaves $20 − $8 − $11 = $1 to donate.|Primero, $20 − $8 − $3 = $9. Luego se destinan $9 + $2 = $11 a la universidad. Queda $20 − $8 − $11 = $1 para donar.',
    rubric:'Check both sums of $20. For the learner’s own plan, accept any three positive amounts totaling $20 with a reason for a choice.|Comprueba que ambas sumas sean $20. En el plan propio, acepta tres cantidades positivas que sumen $20 con una razón para una decisión.'
  }
};

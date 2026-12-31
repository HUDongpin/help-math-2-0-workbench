export default {
  '5.10A': {
    short:'Match a tax to its base|Relaciona impuesto y base',
    terms:[
      ['Tax|Impuesto','Money a government requires people or businesses to pay to help fund public services.|Dinero que un gobierno exige a las personas o empresas para ayudar a financiar servicios públicos.'],
      ['Tax base|Base del impuesto','The amount used to calculate a tax, such as a taxable purchase price or the assessed value of a home.|Cantidad usada para calcular un impuesto, como el precio de una compra gravada o el valor tasado de una vivienda.']
    ],
    cues:[
      'In an imaginary town, a classroom game uses four tax cards. Each card names the amount being taxed and a made-up rule.|En un pueblo imaginario, un juego de clase usa cuatro tarjetas de impuestos. Cada tarjeta indica la cantidad gravada y una regla inventada.',
      'For each hundred dollars in the base, use the dollar amount in the next column. Count the groups of one hundred first.|Por cada cien dólares de la base, usa los dólares de la siguiente columna. Cuenta primero los grupos de cien.',
      'Compute each tax in the game. Explain how a tax on a sale differs from a tax on property.|Calcula cada impuesto del juego. Explica en qué se diferencia un impuesto sobre una venta de uno sobre la propiedad.'
    ],
    board:[
      ['Tax|Impuesto','Base in dollars|Base en dólares','Dollars per $100|Dólares por $100','Tax in dollars|Impuesto en dólares'],
      ['Income|Renta','2,000 income|2,000 de ingresos','2','?'],
      ['Payroll|Nómina','500 wages|500 de salario','3','?'],
      ['Sales|Ventas','200 purchase|200 de compra','4','?'],
      ['Property|Propiedad','6,000 assessed value|6,000 de valor tasado','1','?']
    ],
    build:[['Income tax|Impuesto sobre la renta',40],['Payroll tax|Impuesto sobre la nómina',15],['Sales tax|Impuesto sobre las ventas',8],['Property tax|Impuesto sobre la propiedad',60]],
    reason:['Which change raises only the sales tax in this game if the other amounts stay fixed?|¿Qué cambio aumenta solo el impuesto sobre las ventas en este juego si las otras cantidades quedan fijas?',
      'The taxable purchase price increases.|Aumenta el precio de la compra gravada.',
      'The assessed value of the property increases.|Aumenta el valor tasado de la propiedad.',
      'The wages on the payroll card increase.|Aumenta el salario de la tarjeta de nómina.',
      'Find the row that uses a price at checkout.|Busca la fila que usa el precio al pagar una compra.',
      'Sales tax uses the taxable sale price. Property tax uses the assessed value. The game keeps these bases separate.|El impuesto sobre las ventas usa el precio gravado. El de la propiedad usa el valor tasado. El juego mantiene estas bases separadas.'],
    warmups:[
      ['A pretend receipt adds two dollars of tax to a twenty-dollar sale. Which amount is the tax base before adding the tax?|Un recibo ficticio agrega dos dólares de impuesto a una venta de veinte dólares. ¿Qué cantidad es la base antes de agregar el impuesto?',
        '$20','$2','$22','Separate the original price from the tax and the total.|Distingue el precio original, el impuesto y el total.',
        'The $20 price is the base. The tax is $2 and the total is $22.|El precio de $20 es la base. El impuesto es $2 y el total es $22.'],
      ['In a game, a tax is one dollar for every hundred dollars of value. What is the tax on eight hundred dollars?|En un juego se cobra un dólar de impuesto por cada cien dólares de valor. ¿Cuál es el impuesto sobre ochocientos dólares?',
        '$8','$80','$800',
        'How many groups of one hundred are there?|¿Cuántos grupos de cien hay?',
        'There are eight groups of $100. At $1 per group, the tax is $8.|Hay ocho grupos de $100. A $1 por grupo, el impuesto es de $8.']
    ],
    checks:[
      ['Which two taxes match annual taxable income and wages on each payroll, in that order?|¿Qué impuestos corresponden al ingreso anual gravado y al salario de cada nómina, en ese orden?',
        'Income tax and payroll tax|Impuesto sobre la renta e impuesto sobre la nómina',
        'Sales tax and property tax|Impuesto sobre las ventas e impuesto sobre la propiedad',
        'Payroll tax and sales tax|Impuesto sobre la nómina e impuesto sobre las ventas',
        'Separate the yearly income base from the wages for a pay period.|Distingue la base anual de ingresos del salario de un período de pago.',
        'The town uses annual taxable income for income tax and the wages in a pay period for payroll tax. Wages may also be part of yearly income.|El pueblo usa el ingreso anual gravado para la renta y el salario de un período para la nómina. El salario también puede formar parte del ingreso anual.'],
      ['Which pair matches a retail purchase and the assessed value of an existing home?|¿Qué par corresponde a una compra en una tienda y al valor tasado de una vivienda existente?',
        'Sales tax and property tax|Impuesto sobre las ventas e impuesto sobre la propiedad',
        'Property tax and income tax|Impuesto sobre la propiedad e impuesto sobre la renta',
        'Payroll tax and sales tax|Impuesto sobre la nómina e impuesto sobre las ventas',
        'One amount comes from a sale. The other comes from valuing a property.|Una cantidad proviene de una venta y la otra de la tasación de una propiedad.',
        'The taxed retail price is the sales tax base. The assessed home value is the property tax base in the example.|El precio gravado de la compra es la base del impuesto sobre las ventas. El valor tasado de la vivienda es la base del impuesto sobre la propiedad en el ejemplo.']
    ],
    model:'Use four fictional cards for annual income, pay-period wages, a purchase and a home assessment. Cover the tax names and ask learners to label the cards before calculating. The game rules are invented.|Usa cuatro tarjetas ficticias con ingresos anuales, salarios del período, una compra y una tasación. Tapa los nombres de los impuestos y pide que rotulen las tarjetas antes de calcular. Las reglas son inventadas.',
    task:'In a made-up town, annual income is $4,000, one payroll lists $300 in wages, a taxable sale is $100 and a home is assessed at $8,000. For this game each tax is one dollar per hundred dollars of its own base. Name the four taxes, connect them to their bases on paper and find each tax.|En un pueblo inventado, el ingreso anual es de $4,000, una nómina muestra $300 de salario, una venta gravada es de $100 y una vivienda está tasada en $8,000. En el juego cada impuesto es de un dólar por cada cien dólares de su propia base. Nombra los cuatro impuestos, relaciónalos en papel con sus bases y calcula cada uno.',
    fields:[['Income tax ($)|Impuesto sobre la renta ($)',40],['Payroll tax ($)|Impuesto sobre la nómina ($)',3],['Sales tax ($)|Impuesto sobre las ventas ($)',1],['Property tax ($)|Impuesto sobre la propiedad ($)',80]],
    why:'Count hundreds in each base. Annual income has 40, payroll wages have 3, the sale has 1 and assessed value has 80. The invented taxes are $40, $3, $1 and $80, respectively.|Cuenta las centenas de cada base. Hay 40 en el ingreso anual, 3 en el salario, 1 en la venta y 80 en el valor tasado. Los impuestos inventados son $40, $3, $1 y $80, respectivamente.',
    rubric:'Ask for the base of each tax in words. If the two pay-related taxes are switched, ask which record covers one pay period and which covers the year. Use only the fictional example.|Pide que describa la base de cada impuesto. Si intercambia los dos relacionados con el salario, pregunta qué registro abarca un período de pago y cuál abarca el año. Usa solo el ejemplo ficticio.'
  },
  '5.10B': {
    short:'Read a pay stub|Lee un recibo de pago',
    terms:[
      ['Gross income|Ingreso bruto','The full amount earned before taxes or other deductions are taken out.|Cantidad total ganada antes de descontar impuestos u otras deducciones.'],
      ['Net income|Ingreso neto','The amount of pay left after all deductions.|Cantidad del pago que queda después de todas las deducciones.']
    ],
    cues:[
      'A sample pay stub shows twenty hours of work at fourteen dollars an hour. Find the earnings before deductions.|Un recibo de ejemplo muestra veinte horas de trabajo a catorce dólares por hora. Halla lo ganado antes de las deducciones.',
      'The sample lists twenty-two dollars in taxes and eight dollars for a benefit. Both amounts come out of gross pay.|El ejemplo indica veintidós dólares de impuestos y ocho dólares por un beneficio. Ambas cantidades se descuentan del pago bruto.',
      'Find total deductions and take-home pay. Explain why the amount earned and the amount received differ.|Calcula las deducciones totales y el pago neto. Explica por qué la cantidad ganada es distinta de la recibida.'
    ],
    board:[
      ['Pay stub entry|Dato del recibo','Calculation|Cálculo','Dollars|Dólares'],
      ['Gross pay|Pago bruto','20 × 14','?'],['Deductions|Deducciones','22 + 8','?'],['Net pay|Pago neto','Gross − deductions|Bruto − deducciones','?']
    ],
    build:[['Gross pay|Pago bruto',280],['Total deductions|Total de deducciones',30],['Net pay|Pago neto',250]],
    reason:['Which equation checks the difference between gross and net pay?|¿Qué ecuación comprueba la diferencia entre el pago bruto y el neto?',
      '$250 + $30 = $280','$280 + $30 = $310','$250 − $30 = $220',
      'Put back the amount taken out of the paycheck.|Vuelve a sumar la cantidad descontada del pago.',
      'Take-home pay plus deductions gives gross pay. The $30 has already been subtracted from the $280.|El pago neto más las deducciones da el pago bruto. Los $30 ya se descontaron de los $280.'],
    warmups:[
      ['A sample worker earns twelve dollars per hour for fifteen hours. What is the gross pay?|Una persona en un ejemplo gana doce dólares por hora y trabaja quince horas. ¿Cuál es el pago bruto?',
        '$180','$27','$150',
        'Count fifteen groups of twelve dollars.|Cuenta quince grupos de doce dólares.',
        '15 × $12 = $180 before any deductions.|15 × $12 = $180 antes de las deducciones.'],
      ['Gross pay is $315 and net pay is $286. What are the total deductions?|El pago bruto es de $315 y el neto de $286. ¿Cuánto suman las deducciones?',
        '$29','$39','$601',
        'Find the gap between the two amounts.|Halla la diferencia entre ambas cantidades.',
        '$315 − $286 = $29. Adding $29 to $286 recovers the gross pay.|$315 − $286 = $29. Al sumar $29 a $286 se recupera el pago bruto.']
    ],
    checks:[
      ['Which amount is gross income and why?|¿Qué cantidad es el ingreso bruto y por qué?',
        '$480, the earnings before deductions|$480, lo ganado antes de las deducciones',
        '$36, the amount taken out|$36, la cantidad descontada',
        '$444, the take-home amount|$444, la cantidad recibida',
        'Look for the earnings line before any subtraction.|Busca lo ganado antes de restar.',
        'The sample shows $480 earned. Gross pay is that full amount before removing $36.|El ejemplo indica $480 ganados. El pago bruto es esa cantidad completa antes de descontar $36.'],
      ['Which calculation gives the net income?|¿Qué cálculo da el ingreso neto?',
        '$480 − $36 = $444','$480 + $36 = $516','$480 − $36 − $36 = $408',
        'Take the deductions out exactly once.|Descuenta las deducciones una sola vez.',
        'The amount received is $444. The $36 difference is the deduction on this pay stub.|Se reciben $444. La diferencia de $36 es la deducción de este recibo.']
    ],
    model:'Draw a bar for gross earnings and mark two deduction sections. Cover the sections taken out and ask which amount could appear as a deposit. Never ask for a family pay stub.|Dibuja una barra para el ingreso bruto y marca dos secciones de deducciones. Tapa las secciones descontadas y pregunta qué cantidad podría aparecer como depósito. No pidas recibos familiares.',
    task:'A fictional worker earns $16 per hour for 25 hours. A sample pay stub lists $34 in taxes and $11 in other deductions. Calculate gross income, total deductions and net income. Explain the difference with a bar drawing.|Una persona ficticia gana $16 por hora durante 25 horas. Su recibo indica $34 de impuestos y $11 de otras deducciones. Calcula el ingreso bruto, las deducciones totales y el ingreso neto. Explica la diferencia con una barra.',
    fields:[['Gross income ($)|Ingreso bruto ($)',400],['Deductions ($)|Deducciones ($)',45],['Net income ($)|Ingreso neto ($)',355]],
    why:'25 × $16 = $400 in gross income. The deductions total $34 + $11 = $45. Net income is $400 − $45 = $355.|25 × $16 = $400 de ingreso bruto. Las deducciones suman $34 + $11 = $45. El ingreso neto es $400 − $45 = $355.',
    rubric:'Ask the learner to explain all three parts of the bar. If net pay equals $366, ask which deduction has not yet been removed.|Pide que explique las tres partes de la barra. Si el pago neto es de $366, pregunta qué deducción falta todavía.'
  },
  '5.10C': {
    short:'Compare ways to pay|Compara formas de pago',
    terms:[
      ['Debit card|Tarjeta de débito','A card that uses money in a linked account to pay for a purchase.|Tarjeta que usa el dinero de una cuenta vinculada para pagar una compra.'],
      ['Credit card|Tarjeta de crédito','A card that lets the buyer borrow for a purchase and repay the card issuer later.|Tarjeta que permite al comprador pedir dinero prestado para una compra y pagar después al emisor.']
    ],
    cues:[
      'Compare two ways to buy a twenty-four dollar game. In each example, an adult starts with sixty dollars in a checking account and no debt.|Compara dos formas de comprar un juego de veinticuatro dólares. En cada ejemplo, una persona adulta empieza con sesenta dólares en su cuenta de cheques y sin deudas.',
      'The debit purchase has cleared. In the credit example, the charge is on the card and the bill has not been paid yet. Assume no fees or interest.|La compra con débito ya se descontó. En el ejemplo con crédito, el cargo está en la tarjeta y la factura sigue pendiente. Supón que no hay cargos extra ni intereses.',
      'Find the account balance and the amount owed in each case. Explain what happens when the credit bill is paid from that account.|Halla el saldo de la cuenta y la deuda en cada caso. Explica qué ocurre al pagar la factura de crédito con esa cuenta.'
    ],
    board:[
      ['Payment stage|Etapa del pago','Checking balance ($)|Saldo en cuenta ($)','Card debt ($)|Deuda de tarjeta ($)'],
      ['After debit|Después del débito','?','0'],['Credit before payment|Crédito antes de pagar','?','?'],['Credit paid in full|Crédito pagado por completo','?','?']
    ],
    build:[['Balance after debit|Saldo después del débito',36],['Balance before paying credit bill|Saldo antes de pagar la factura',60],['Credit charge owed|Cargo de crédito pendiente',24],['Balance after paying credit bill|Saldo tras pagar la factura',36],['Debt after full payment|Deuda tras el pago completo',0]],
    reason:['Why does the higher checking balance before the credit bill is paid not make the game free?|¿Por qué el saldo mayor antes de pagar la factura de crédito no significa que el juego sea gratis?',
      'The buyer owes the card issuer $24.|El comprador debe $24 al emisor de la tarjeta.',
      'The store gives back $24 when credit is used.|La tienda devuelve $24 al usar crédito.',
      'Credit permanently adds $24 to the account.|El crédito agrega $24 a la cuenta para siempre.',
      'Read the account and the debt columns together.|Lee juntas la columna de saldo y la de deuda.',
      'Before the bill is paid, $60 is in the account and $24 is owed. Paying the bill leaves $36 and clears that debt.|Antes de pagar la factura hay $60 en la cuenta y se deben $24. Al pagarla quedan $36 y se salda esa deuda.'],
    warmups:[
      ['A store accepts a paper check. What does the check ask the bank to do?|Una tienda acepta un cheque en papel. ¿Qué le pide el cheque al banco?',
        'Pay the named recipient from the checking account.|Pagar al destinatario indicado con fondos de la cuenta de cheques.',
        'Give the buyer a free item.|Dar un artículo gratis al comprador.',
        'Add the purchase price to the account.|Sumar el importe de la compra a la cuenta.',
        'Think about whose account provides the money when the check clears.|Piensa de qué cuenta sale el dinero al cobrarse el cheque.',
        'A check directs a payment from the account. Writing the check also gives details the buyer can record.|Un cheque ordena un pago desde la cuenta. Al escribirlo, el comprador dispone de datos que puede registrar.'],
      ['A pretend payment app draws $9 from a $30 balance with no fee. What balance remains after the payment clears?|Una aplicación ficticia descuenta $9 de un saldo de $30 sin comisión. ¿Qué saldo queda al procesarse el pago?',
        '$21','$39','$30',
        'The app uses the existing balance in this example.|En este ejemplo la aplicación usa el saldo existente.',
        '$30 − $9 = $21. A digital payment still uses money from a source.|$30 − $9 = $21. Un pago digital también usa dinero de alguna fuente.']
    ],
    checks:[
      ['Which comparison describes a benefit and a limitation for both a check and a payment app at the sale?|¿Qué comparación describe una ventaja y una limitación tanto del cheque como de la aplicación en la venta?',
        'A check allows a paper record but takes time to write. An app can be quick but needs a working device.|Un cheque permite un registro en papel, pero lleva tiempo escribirlo. Una aplicación puede ser rápida, pero requiere un dispositivo que funcione.',
        'A check and an app both require a phone, but only a check can leave a record.|Tanto el cheque como la aplicación requieren un teléfono, pero solo el cheque puede dejar constancia.',
        'Only a paper check can come from a bank account. An app always borrows the money.|Solo un cheque en papel puede usar dinero de una cuenta. Una aplicación siempre usa dinero prestado.',
        'Consider the time and tools needed for each method.|Piensa en el tiempo y los recursos que requiere cada método.',
        'A buyer can keep a check record, but writing it takes time. A supported app can send payment quickly if the required device is available.|Se puede guardar un registro del cheque, pero escribirlo lleva tiempo. Una aplicación aceptada puede enviar el pago rápidamente si se dispone del dispositivo necesario.'],
      ['How do debit and credit differ for the twelve-dollar book if both are accepted without extra charges?|¿En qué se diferencian el débito y el crédito para el libro de doce dólares si se aceptan ambos sin cargos extra?',
        'Debit uses available funds. Credit delays payment but creates a $12 debt.|El débito usa fondos disponibles. El crédito aplaza el pago, pero crea una deuda de $12.',
        'Debit always borrows $12. Credit immediately removes $12 from checking.|El débito siempre pide $12 prestados. El crédito retira $12 de inmediato de la cuenta de cheques.',
        'Both methods give the buyer $12 of new income.|Ambos métodos dan $12 de ingreso nuevo al comprador.',
        'Which method uses account money and which creates a bill to repay?|¿Qué método usa fondos de la cuenta y cuál genera una factura pendiente?',
        'Debit avoids borrowing here but lowers the account balance. Credit lets the buyer pay later and creates a bill for the book.|Aquí el débito evita pedir prestado, pero reduce el saldo. El crédito permite pagar después y genera una factura por el libro.']
    ],
    model:'Draw an account column and a debt column for each payment option. Use play money and fictional records. Ask how a paper check or an app funded from the account would affect the balance after clearing.|Dibuja columnas de saldo y deuda para cada opción. Usa dinero de juguete y datos ficticios. Pregunta cómo cambiaría el saldo al procesarse un cheque o un pago con una aplicación vinculada a la cuenta.',
    task:'An adult has $85 in a fictional account and buys a $27 backpack. Compare a cleared debit payment with an unpaid credit charge, starting each case with no debt and no extra costs. Record the balances and debt. Explain a benefit and a drawback of each option, including a check and an app.|Una persona adulta tiene $85 en una cuenta ficticia y compra una mochila de $27. Compara un pago con débito ya procesado con un cargo de crédito pendiente. Empieza cada caso sin deuda ni cargos extra. Anota los saldos y la deuda. Explica una ventaja y una desventaja de cada opción, incluyendo un cheque y una aplicación.',
    fields:[['Account after debit ($)|Cuenta tras el débito ($)',58],['Account before paying credit bill ($)|Cuenta antes de pagar el crédito ($)',85],['Credit debt ($)|Deuda de crédito ($)',27]],
    why:'Debit leaves $85 − $27 = $58. Before paying the credit bill, the account still holds $85 and the adult owes $27. A check can leave a paper trail but takes time. An app can be quick but needs a device.|El débito deja $85 − $27 = $58. Antes de pagar la factura de crédito quedan $85 en la cuenta y se deben $27. Un cheque puede dejar constancia en papel, pero lleva tiempo. Una aplicación puede ser rápida, pero necesita un dispositivo.',
    rubric:'Require a benefit and limitation for each method. Ask how a later credit payment changes both columns. Accept other justified comparisons consistent with the example.|Pide una ventaja y una limitación de cada método. Pregunta cómo cambia ambas columnas un pago posterior del crédito. Acepta otras comparaciones justificadas que concuerden con el ejemplo.'
  },
  '5.10D': {
    short:'Keep a running record|Lleva un registro de saldos',
    terms:[
      ['Transaction|Transacción','An event that changes a balance, such as receiving money or making a payment.|Movimiento que cambia un saldo, como recibir dinero o hacer un pago.'],
      ['Running balance|Saldo acumulado','The amount available immediately after each recorded transaction.|Cantidad disponible justo después de cada transacción registrada.']
    ],
    cues:[
      'A pretend class shop starts with forty dollars. It spends twelve dollars on supplies, receives twenty-five dollars from sales and pays six dollars for signs.|Una tienda escolar ficticia empieza con cuarenta dólares. Gasta doce en materiales, recibe veinticinco de ventas y paga seis por letreros.',
      'Keep transactions in date order. Start each row with the balance from the previous row. Add money in and subtract money out.|Mantén los movimientos en orden de fecha. Empieza cada fila con el saldo anterior. Suma las entradas y resta las salidas.',
      'Finish the record. Check the ending balance a second way by adding all receipts and subtracting all payments from the opening balance.|Completa el registro. Verifica el saldo final de otra forma al sumar todos los ingresos y restar todos los pagos del saldo inicial.'
    ],
    board:[
      ['Date|Fecha','Category|Categoría','In ($)|Entrada ($)','Out ($)|Salida ($)','Balance ($)|Saldo ($)'],
      ['Apr 1|1 abr','Start|Inicio','—','—','40'],['Apr 2|2 abr','Supplies|Materiales','0','12','?'],
      ['Apr 4|4 abr','Sales|Ventas','25','0','?'],['Apr 5|5 abr','Signs|Letreros','0','6','?']
    ],
    build:[['Balance April 2|Saldo del 2 de abril',28],['Balance April 4|Saldo del 4 de abril',53],['Balance April 5|Saldo del 5 de abril',47]],
    reason:['Another record ends at fifty-three dollars. Which missing entry explains it if all other rows match?|Otro registro termina con cincuenta y tres dólares. Si todas las demás filas coinciden, ¿qué movimiento falta?',
      'The $6 payment for signs|El pago de $6 por letreros','The $12 payment for supplies|El pago de $12 por materiales','The $25 from sales|Los $25 de ventas',
      'Find the first date when the two balances could differ.|Busca la primera fecha en que los saldos podrían diferir.',
      'The balance was $53 after the sale. The last payment lowers it to $47, so leaving that payment out would give $53.|Después de la venta había $53. El último pago reduce el saldo a $47, así que al omitir ese pago quedarían $53.'],
    warmups:[
      ['A receipt shows that a club paid $14 for paper. Which entry records it correctly?|Un recibo muestra que un club pagó $14 por papel. ¿Qué registro es correcto?',
        'Supplies, $14 out|Materiales, salida de $14','Sales, $14 in|Ventas, entrada de $14','Supplies, $14 in|Materiales, entrada de $14',
        'Did the club receive money or pay it?|¿El club recibió dinero o lo pagó?',
        'The club paid for paper, so the supplies entry lowers its balance by $14.|El club pagó por el papel, así que el registro de materiales reduce su saldo en $14.'],
      ['Which record helps trace a payment back to its receipt?|¿Qué registro permite relacionar un pago con su recibo?',
        'Date, purpose, amount and receipt number|Fecha, propósito, cantidad y número de recibo',
        'Only the ending balance|Solo el saldo final','Only the month|Solo el mes',
        'Imagine two payments for different items in the same month.|Imagina dos pagos por artículos diferentes en el mismo mes.',
        'A date, purpose, amount and receipt number help distinguish separate payments.|La fecha, el propósito, la cantidad y el número de recibo ayudan a distinguir los pagos.']
    ],
    checks:[
      ['Which dated record correctly follows the class fund?|¿Qué registro por fechas sigue correctamente el fondo de la clase?',
        'May 2, $8 out, $22 left. May 4, $15 in, $37 left.|2 de mayo, salen $8, quedan $22. 4 de mayo, entran $15, quedan $37.',
        'May 2, $8 in, $38 left. May 4, $15 out, $23 left.|2 de mayo, entran $8, quedan $38. 4 de mayo, salen $15, quedan $23.',
        'May 2, $8 out, $22 left. May 4, $15 out, $7 left.|2 de mayo, salen $8, quedan $22. 4 de mayo, salen $15, quedan $7.',
        'Buying paper lowers the balance. A sale raises it.|Comprar papel reduce el saldo. Una venta lo aumenta.',
        'The paper costs $8, leaving $22. Then $15 comes in, giving $37.|El papel cuesta $8 y quedan $22. Luego entran $15 y el saldo llega a $37.'],
      ['How should you describe the reported ending balance of thirty-five dollars?|¿Cómo debes describir el saldo final declarado de treinta y cinco dólares?',
        '$2 too low|Faltan $2 en el informe','$2 too high|Sobran $2 en el informe','Correct as reported|Correcto tal como se informó',
        'Compare the reported amount with the balance after both entries.|Compara la cifra del informe con el saldo después de ambos movimientos.',
        'The record gives $37. The report shows $35, which is $2 less. Check the entries before deciding why.|El registro da $37. El informe muestra $35, que son $2 menos. Revisa los movimientos antes de decidir la causa.']
    ],
    model:'Create a class ledger with one line per fictional receipt. Ask learners to cover the last row, compare balances and explain which record is needed to trace the difference.|Crea un registro de clase con una línea por recibo ficticio. Pide que tapen la última fila, comparen saldos y expliquen qué documento necesitan para rastrear la diferencia.',
    task:'A club starts June with $55. It earns $18 on June 3, pays $21 for paint on June 5 and buys brushes for $7 on June 6. Design a dated ledger. Record each balance and how much higher or lower the reported $49 is than the correct balance. Give the size of the difference as a positive number.|Un club empieza junio con $55. Recibe $18 el 3 de junio, paga $21 por pintura el día 5 y compra pinceles por $7 el día 6. Diseña un registro por fechas. Anota cada saldo y explica si los $49 declarados son más o menos que el saldo correcto. Da la diferencia como número positivo.',
    fields:[['June 3 balance ($)|Saldo del 3 de junio ($)',73],['June 5 balance ($)|Saldo del 5 de junio ($)',52],['June 6 balance ($)|Saldo del 6 de junio ($)',45],['Size of difference ($)|Tamaño de la diferencia ($)',4]],
    why:'$55 + $18 = $73. Subtract $21 to get $52 and then $7 to get $45. The report is $49 − $45 = $4 too high.|$55 + $18 = $73. Resta $21 para obtener $52 y luego $7 para obtener $45. El informe supera el saldo correcto por $49 − $45 = $4.',
    rubric:'Check dates, purposes, money in or out and the balance after each entry. Ask how to find the first discrepancy without assuming the missing evidence shows a particular error.|Comprueba fechas, conceptos, entradas, salidas y saldo tras cada movimiento. Pregunta cómo localizar la primera diferencia sin suponer de antemano su causa.'
  },
  '5.10E': {
    short:'Close a budget gap|Cubre un déficit',
    terms:[
      ['Shortfall|Déficit','The amount by which planned spending exceeds the money available.|Cantidad por la que los gastos previstos superan el dinero disponible.'],
      ['Flexible expense|Gasto flexible','A cost whose amount can be changed in the plan, such as how much a club spends on decorations.|Gasto que puede ajustarse en un plan, como el dinero que un club destina a decoraciones.']
    ],
    cues:[
      'A school play has two hundred forty dollars available. The room costs one hundred sixty dollars. Props and decorations cost one hundred ten dollars together.|Una obra escolar dispone de doscientos cuarenta dólares. El salón cuesta ciento sesenta. La utilería y las decoraciones cuestan ciento diez en total.',
      'Find the planned spending and the amount missing. The room cost is fixed, but the other costs can change.|Halla los gastos previstos y la cantidad que falta. El costo del salón es fijo, pero los demás gastos pueden cambiar.',
      'Make funds equal spending in two ways. Lower only flexible costs in one plan. Raise only the available funds in the other.|Iguala los fondos y los gastos de dos maneras. En un plan reduce solo los gastos flexibles. En el otro aumenta solo los fondos disponibles.'
    ],
    board:[
      ['Plan','Available ($)|Disponible ($)','Room ($)|Salón ($)','Flexible ($)','Shortfall ($)|Déficit ($)'],
      ['Original','240','160','110','?'],['Reduce costs|Reducir gastos','240','160','?','0'],['Raise funds|Recaudar fondos','?','160','110','0']
    ],
    build:[['Original shortfall|Déficit original',30],['Flexible spending after cut|Gasto flexible tras el recorte',80],['Funds needed without cuts|Fondos necesarios sin recortes',270]],
    reason:['Which combined change also closes the original gap exactly?|¿Qué combinación de cambios cubre también el déficit original de manera exacta?',
      'Raise $10 and cut $20.|Recaudar $10 y recortar $20.',
      'Raise $10 and spend $20 more.|Recaudar $10 y gastar $20 más.',
      'Cut $10 and raise $10.|Recortar $10 y recaudar $10.',
      'Each extra dollar received and each dollar cut from spending closes one dollar of the gap.|Cada dólar adicional que entra y cada dólar de gasto que se reduce cubren un dólar del déficit.',
      'The first plan spends $270 with only $240. An extra $10 and a $20 cut give $250 available and $250 planned.|El plan original gasta $270 con solo $240. Al recaudar $10 y recortar $20, se dispone de $250 y se planea gastar $250.'],
    warmups:[
      ['A club has $125 available and plans $148 of spending. What is the shortfall?|Un club dispone de $125 y planea gastar $148. ¿Cuál es el déficit?',
        '$23','$273','$33',
        'Find how much the larger amount exceeds the smaller amount.|Halla cuánto supera la cantidad mayor a la menor.',
        '$148 − $125 = $23. The plan needs that much more income or that much less spending.|$148 − $125 = $23. Hace falta aumentar los ingresos o reducir los gastos en esa cantidad.'],
      ['A contract fixes the room cost at $90. A club can choose how many posters to print. What is flexible in this plan?|Un contrato fija el costo del salón en $90. El club puede elegir cuántos carteles imprimir. ¿Qué gasto es flexible en este plan?',
        'Printing posters|Imprimir carteles','The room fee|La cuota del salón','Both costs are fixed.|Ambos gastos son fijos.',
        'Which amount can the club change by choosing a smaller quantity?|¿Qué cantidad puede cambiar el club si elige una cantidad menor de artículos?',
        'The room price is fixed by the contract. Printing fewer posters can lower the printing cost.|El precio del salón está fijado por el contrato. Imprimir menos carteles puede reducir el costo de impresión.']
    ],
    checks:[
      ['What are the total planned expenses and the shortfall?|¿Cuáles son los gastos previstos totales y el déficit?',
        '$960 spent, $60 short|$960 de gastos, faltan $60',
        '$960 spent, $60 left|$960 de gastos, sobran $60',
        '$720 spent, $180 left|$720 de gastos, sobran $180',
        'Include both kinds of expenses before comparing the total with income.|Incluye ambos tipos de gastos antes de comparar el total con los ingresos.',
        '$720 + $240 = $960. That exceeds $900 by $60.|$720 + $240 = $960. Esa cantidad supera a $900 por $60.'],
      ['Which pair gives two separate plans that each balance the budget, changing just one amount at a time?|¿Qué par ofrece dos planes distintos que equilibran el presupuesto al cambiar una sola cantidad a la vez?',
        'Lower flexible costs to $180 or raise income to $960.|Bajar los gastos flexibles a $180 o aumentar los ingresos a $960.',
        'Lower flexible costs to $210 or raise income to $930.|Bajar los gastos flexibles a $210 o aumentar los ingresos a $930.',
        'Raise flexible costs to $300 or lower income to $840.|Subir los gastos flexibles a $300 o bajar los ingresos a $840.',
        'Test each proposed change by itself, keeping the original fixed bills.|Prueba cada cambio por separado y conserva las cuentas fijas originales.',
        '$720 + $180 = $900 balances the first plan. Raising income to $960 covers all original costs in the second.|$720 + $180 = $900 equilibra el primer plan. Subir los ingresos a $960 cubre todos los gastos originales en el segundo.']
    ],
    model:'Use two copies of a pretend play budget. On one copy change only costs, and on the other change only funds. Ask which change would require a new source of income and why.|Usa dos copias de un presupuesto ficticio para una obra. En una cambia solo los costos y en la otra solo los fondos. Pregunta qué cambio requeriría una nueva fuente de ingresos y por qué.',
    task:'A team has $360 available. Travel is fixed at $245 and optional supplies are planned at $155. Find the gap. On paper, make two plans that match the funds to the costs exactly. In the first, change supplies only. In the second, keep all planned costs and change only the money available.|Un equipo dispone de $360. El viaje cuesta $245 fijos y se planean $155 de materiales opcionales. Halla el déficit. En papel, haz dos planes donde los fondos sean exactamente iguales a los gastos. En el primero cambia solo los materiales. En el segundo conserva los gastos y cambia solo el dinero disponible.',
    fields:[['Original gap ($)|Déficit original ($)',40],['New supplies budget ($)|Nuevo presupuesto de materiales ($)',115],['Funds needed without cuts ($)|Fondos necesarios sin recortes ($)',400]],
    why:'$245 + $155 = $400, leaving a $40 gap. The first plan allows $360 − $245 = $115 for supplies. The second needs $400 of funds to pay all costs.|$245 + $155 = $400 y faltan $40. El primer plan permite $360 − $245 = $115 en materiales. El segundo necesita $400 para pagar todo.',
    rubric:'Check that the student changes only one amount in each plan and explains a trade-off. If $40 is given as the new supply budget, ask how the size of a cut differs from the amount left.|Revisa que cambie una sola cantidad por plan y explique qué se gana o se pierde. Si da $40 como nuevo presupuesto de materiales, pregunta en qué se diferencia el recorte de lo que queda.'
  },
  '5.10F': {
    short:'Balance a spending plan|Equilibra un presupuesto',
    terms:[
      ['Budget|Presupuesto','A plan for the money coming in and how much to spend or save over a period of time.|Plan del dinero que entra y de cuánto se gastará o ahorrará durante un período.'],
      ['Balanced budget|Presupuesto equilibrado','In this plan, income equals planned spending plus money set aside for savings.|En este plan, los ingresos igualan los gastos previstos más el dinero reservado para ahorrar.']
    ],
    cues:[
      'A science club has three hundred dollars for a month. It plans one hundred twenty dollars for supplies and ninety-five for a trip.|Un club de ciencias tiene trescientos dólares para un mes. Planea gastar ciento veinte en materiales y noventa y cinco en una excursión.',
      'Printing costs thirty-five dollars. Set aside every remaining dollar for a future project.|Imprimir cuesta treinta y cinco dólares. Reserva todos los dólares restantes para un proyecto futuro.',
      'Track what remains after each step. Record the savings amount and show that no dollar is assigned twice.|Sigue el saldo después de cada paso. Anota el ahorro y muestra que ningún dólar se asigna dos veces.'
    ],
    board:[
      ['Use|Destino','Amount assigned ($)|Cantidad asignada ($)','Unassigned ($)|Sin asignar ($)'],
      ['Start|Inicio','0','300'],['Supplies|Materiales','120','?'],['Trip|Excursión','95','?'],['Printing|Impresión','35','?'],['Savings|Ahorro','?','0']
    ],
    build:[['After supplies|Después de materiales',180],['After trip|Después de la excursión',85],['After printing|Después de imprimir',50],['Savings|Ahorro',50]],
    reason:['What does zero unassigned dollars mean here?|¿Qué significa que queden cero dólares sin asignar?',
      'All the money has a purpose, including the savings.|Todo el dinero tiene un destino, incluido el ahorro.',
      'The club spent all the money and saved nothing.|El club gastó todo y no ahorró nada.',
      'The club owes the amount it saved.|El club debe la cantidad que ahorró.',
      'Separate the money spent from the money set aside.|Separa el dinero gastado del dinero reservado.',
      'The club plans $250 of spending and $50 of savings. Together they use the full $300 budget.|El club planea $250 en gastos y $50 en ahorros. Juntos cubren los $300 del presupuesto.'],
    warmups:[
      ['A fund receives $80 in dues and $45 from a sale. How much can it plan to spend or save?|Un fondo recibe $80 de cuotas y $45 por una venta. ¿Cuánto puede destinar a gastos o ahorros?',
        '$125','$35','$80',
        'Both entries bring money into the fund.|Los dos movimientos aportan dinero al fondo.',
        'The total available is $80 + $45 = $125.|El total disponible es $80 + $45 = $125.'],
      ['Which plan assigns exactly $100 to spending and savings together?|¿Qué plan asigna exactamente $100 entre gastos y ahorros?',
        'Spend $73 and save $27.|Gastar $73 y ahorrar $27.',
        'Spend $73 and save $37.|Gastar $73 y ahorrar $37.',
        'Spend $73 and save $17.|Gastar $73 y ahorrar $17.',
        'Subtract the spending from the amount available.|Resta los gastos de la cantidad disponible.',
        '$100 − $73 = $27. The two amounts add to exactly $100.|$100 − $73 = $27. Las dos cantidades suman exactamente $100.']
    ],
    checks:[
      ['What do the three listed costs total before saving?|¿Cuánto suman los tres gastos indicados antes de ahorrar?',
        '$125','$93','$150',
        'Include supplies, transportation and snacks once each.|Incluye una vez cada gasto de materiales, transporte y refrigerios.',
        '$65 + $28 = $93. Adding $32 gives $125 of planned costs.|$65 + $28 = $93. Al agregar $32 se obtienen $125 de gastos previstos.'],
      ['Which savings amount and check balance the club budget?|¿Qué ahorro y qué comprobación equilibran el presupuesto del club?',
        'Save $25, $125 + $25 = $150.|Ahorrar $25, $125 + $25 = $150.',
        'Save $57, $93 + $57 = $150.|Ahorrar $57, $93 + $57 = $150.',
        'Save $0, $125 + $0 = $125.|Ahorrar $0, $125 + $0 = $125.',
        'Subtract all three costs from the full budget.|Resta los tres gastos del presupuesto completo.',
        'After all costs, $150 − $125 = $25 is available to save. Saving $57 would leave no money for the snacks.|Después de todos los gastos se pueden ahorrar $150 − $125 = $25. Si se ahorraran $57, no quedaría dinero para los refrigerios.']
    ],
    model:'Start with three hundred pretend dollars. Move each amount to a named envelope, including a savings envelope. Ask why an empty starting pile does not mean the savings were spent.|Empieza con trescientos dólares de juguete. Pasa cada cantidad a un sobre rotulado, incluido uno de ahorro. Pregunta por qué vaciar la pila inicial no significa haber gastado los ahorros.',
    task:'A garden club has $225. It plans $68 for seeds, $47 for tools and $75 for soil. Put the rest into savings. Then lower the tool cost by $12 and move that amount to savings. Show both balanced plans on paper.|Un club de jardinería tiene doscientos veinticinco dólares. Planea $68 para semillas, $47 para herramientas y $75 para tierra. Reserva el resto para ahorrar. Luego reduce el costo de las herramientas en $12 y pasa esa cantidad al ahorro. Muestra ambos planes equilibrados en papel.',
    fields:[['Original spending ($)|Gasto inicial ($)',190],['Original savings ($)|Ahorro inicial ($)',35],['Updated spending ($)|Gasto actualizado ($)',178],['Updated savings ($)|Ahorro actualizado ($)',47]],
    why:'$68 + $47 + $75 = $190. The first plan saves $225 − $190 = $35. The second spends $190 − $12 = $178 and saves $35 + $12 = $47. Both totals equal $225.|$68 + $47 + $75 = $190. El primer plan ahorra $225 − $190 = $35. El segundo gasta $190 − $12 = $178 y ahorra $35 + $12 = $47. Ambos totales son $225.',
    rubric:'Check both complete totals. If the second plan still saves $35, ask which amount was freed when tools cost less and where that money was assigned.|Comprueba ambos totales. Si el segundo plan todavía ahorra $35, pregunta qué cantidad quedó libre al bajar el costo de las herramientas y a qué se destinó.'
  }
};

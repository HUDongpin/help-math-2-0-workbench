'use client';

import {useState, type ReactNode} from 'react';
import {
  Banknote, Bike, BriefcaseBusiness, Calculator, CalendarDays, ChartPie, Check,
  Coins, CreditCard, Disc3, GraduationCap, HandCoins, House, Landmark, PiggyBank,
  Scale, TicketPercent, TrendingUp, Wallet, type LucideIcon,
} from 'lucide-react';
import styles from './finance-lab.module.css';

interface FinanceLabProps {
  code: string;
  locale: 'en' | 'es';
  beat: number;
  onExplore: () => void;
}

type Translate = (en: string, es: string) => string;
type Inputs = Partial<Record<string, number>>;
type Color = 'blue' | 'mint' | 'violet' | 'gold';
type Slice = [name: string, amount: number, color: Color];

const currency = new Intl.NumberFormat('en-US', {
  style: 'currency', currency: 'USD', maximumFractionDigits: 2, minimumFractionDigits: 2,
});

// Keep growth unrounded between years. Round to cents only for the displayed result.
const nearestCent = (amount:number) => Math.round((amount + Number.EPSILON * amount) * 100) / 100;
function money(amount: number) {
  const absolute = nearestCent(Math.abs(amount));
  return (amount < 0 && absolute ? '−' : '') + currency.format(absolute).replace(/\.00$/, '');
}

function choice(
  key: string, label: string, value: number | undefined, target: number,
  values: number[], format: (amount: number) => string = String,
) {
  return {key, label, value, target, values, format};
}

interface Model {
  icon: LucideIcon;
  name: string;
  context: string;
  metric: string;
  value: string;
  visual: ReactNode;
  equation: string;
  task: string;
  controls: ReturnType<typeof choice>[];
  feedback: string;
}

// A common baseline makes the comparison readable even when the amounts are close.
function Bars({rows, max}: {rows: Slice[]; max: number}) {
  return <div className={styles.bars}>
    {rows.map(([label, amount, color]) => (
      <div className={styles.barRow} key={label}>
        <span>{label}</span>
        <div className={styles.track} aria-hidden="true">
          <i data-ink={color} style={{width: (100 * amount / max) + '%'}}/>
        </div>
        <strong>{money(amount)}</strong>
      </div>
    ))}
  </div>;
}

function Allocation({rows}: {rows: Slice[]}) {
  const total = rows.reduce((sum, [,amount]) => sum + amount, 0);
  return <div className={styles.allocation}>
    <div className={styles.ribbon} aria-hidden="true">
      {rows.map(([label, amount, color]) => (
        <i key={label} data-ink={color} style={{width: (amount * 100 / total) + '%'}}/>
      ))}
    </div>
    <div className={styles.key}>
      {rows.map(([label, amount, color]) => (
        <div key={label}>
          <i data-ink={color} aria-hidden="true"/>
          <span>{label}</span>
          <strong>{money(amount)}</strong>
          <small>{Number((100 * amount / total).toFixed(1))}%</small>
        </div>
      ))}
    </div>
  </div>;
}

function Ledger({rows}: {rows: [string, string, LucideIcon][]}) {
  return <div className={styles.ledger}>
    {rows.map(([label, value, Icon]) => (
      <div key={label} data-negative={value.startsWith('−')}>
        <Icon size={24} aria-hidden="true"/>
        <span>{label}</span>
        <strong>{value}</strong>
      </div>
    ))}
  </div>;
}

function interestModel(grade8: boolean, beat: number, inputs: Inputs, t: Translate): Model {
  // NMS002 L6 P040 and P049 establish simple interest. Texas adds a matched annual model.
  const principal = grade8 ? 300 : 750;
  const rate = grade8 ? 3.5 : 4.5;
  const last = grade8 ? 5 : 3;
  const years = grade8 ? [1, 2, 3, 4, 5] : [1, 2, 3];
  const year = beat === 0 ? 1 : beat === 1 ? (grade8 ? 3 : 1) : inputs.year ?? last - 1;
  const simple = (n: number) => principal * rate * n / 100;
  const compound = (n: number) => principal * ((1 + rate / 100) ** n - 1);
  const difference = compound(year) - simple(year);
  const simpleText = t('Simple interest to date', 'Interés simple acumulado');
  const compoundText = t('Compound interest to date', 'Interés compuesto acumulado');
  const oneYear = beat === 0 || year === 1;
  return {
    icon: grade8 ? TrendingUp : PiggyBank,
    name: t('One deposit, two paths', 'Un depósito, dos caminos'),
    context: t(money(principal) + ' at ' + rate + '% per year', money(principal) + ' al ' + rate + '% anual'),
    metric: oneYear ? t('First year’s interest', 'Interés del primer año') : t('Extra interest', 'Interés adicional'),
    value: money(oneYear ? simple(1) : difference),
    visual: beat === 0 ? <Ledger rows={[
      [t('Deposit', 'Depósito'), money(principal), Banknote],
      [t('Annual rate', 'Tasa anual'), rate + '%', Calculator],
      [t('Interest earned', 'Interés ganado'), money(simple(1)), Coins],
    ]}/> : <div className={styles.growth}>
      <div className={styles.legend}>
        <span><i data-ink="blue"/>{simpleText} <b>{money(simple(year))}</b></span>
        <span><i data-ink="mint"/>{compoundText} <b>{money(compound(year))}</b></span>
      </div>
      <div className={styles.chart} role="group" aria-label={t('Interest earned by year', 'Interés acumulado por año')}>
        {years.map(n => (
          <div key={n} data-active={year === n}>
            <div className={styles.pair} aria-hidden="true">
              <i data-ink="blue" style={{height: (n <= year ? 100 * simple(n) / compound(last) : 0) + '%'}}/>
              <i data-ink="mint" style={{height: (n <= year ? 100 * compound(n) / compound(last) : 0) + '%'}}/>
            </div>
            <span>{t('Year ', 'Año ')}{n}
              {n <= year && <span className={styles.srOnly}>
                {', ' + simpleText + ' ' + money(simple(n)) + ', ' + compoundText + ' ' + money(compound(n))}
              </span>}
            </span>
          </div>
        ))}
      </div>
    </div>,
    equation: oneYear
      ? money(principal) + ' × ' + rate + '% = ' + money(simple(1))
      : money(compound(year)) + ' − ' + money(simple(year)) + ' = ' + money(difference),
    task: t('Select year ' + last + '. How much extra interest has compounding earned?',
      'Elige el año ' + last + '. ¿Cuánto interés adicional generó la capitalización?'),
    controls: [choice('year', t('Year', 'Año'), year, last, years)],
    feedback: year === last
      ? t('Reinvesting interest adds ' + money(difference) + '. The balance reaches ' + money(principal + compound(year)) + '.',
        'Reinvertir los intereses añade ' + money(difference) + '. El saldo llega a ' + money(principal + compound(year)) + '.')
      : year === 1
        ? t('Both start with the same principal. Look at the later years.', 'Ambos empiezan con el mismo capital. Mira los años siguientes.')
        : t('The gap is growing. Check the last year to see the full difference.', 'La diferencia aumenta. Revisa el último año para ver la diferencia total.'),
  };
}

function borrowingModel(monthly: boolean, beat: number, inputs: Inputs, t: Translate): Model {
  // Both loans are fictional, single-payment, simple-interest examples.
  const principal = monthly ? 200 : 500;
  const baseRate = monthly ? 1 : 5;
  const baseTerm = monthly ? 3 : 2;
  const rate = beat === 2 ? inputs.rate ?? baseRate : baseRate;
  const term = beat === 2 ? (monthly ? inputs.months : inputs.years) ?? baseTerm : baseTerm;
  const fee = monthly && beat >= 1 ? 4 : 0;
  const baseInterest = principal * baseRate * baseTerm / 100;
  const interest = principal * rate * term / 100;
  const difference = Math.abs(interest + fee - baseInterest);
  const goalRate = monthly ? 2 : 4;
  const goalTerm = monthly ? 2 : 1;
  const period = monthly ? t('months', 'meses') : t('years', 'años');
  const reference = monthly ? t('Card', 'Tarjeta') : t('Original', 'Original');
  const edited = monthly ? t('Quick loan', 'Préstamo rápido') : t('New loan', 'Nuevo préstamo');
  const details = monthly ? t('Monthly simple interest', 'Interés simple mensual') : t('Annual simple interest', 'Interés simple anual');
  const change = difference === 0 ? t('Same cost', 'Mismo costo') :
    interest + fee > baseInterest ? t('More to repay', 'Pago adicional') : t('You save', 'Ahorras');
  return {
    icon: monthly ? Calculator : Landmark,
    name: monthly ? t('Repayment calculator', 'Calculadora de pagos') : t('One payment at the end', 'Un pago al final'),
    context: details + ' · ' + money(principal),
    metric: beat === 0 ? t('Principal', 'Capital') : beat === 1 ? t('Total repayment', 'Pago total') : change,
    value: beat === 0 ? money(principal) : beat === 1 ? money(principal + interest + fee) : money(difference),
    visual: beat === 0 ? <Ledger rows={[
      [t('Borrowed', 'Préstamo'), money(principal), Banknote],
      [monthly ? t('Each month', 'Cada mes') : t('Each year', 'Cada año'), rate + '%', Calculator],
      [t('Term', 'Plazo'), term + ' ' + period, CalendarDays],
    ]}/> : <div className={styles.compare}>
      <div className={styles.totals}>
        <span>{reference} <b>{money(principal + baseInterest)}</b></span>
        <span>{edited} <b>{money(principal + interest + fee)}</b></span>
      </div>
      <Bars rows={[
        [reference + ' · ' + baseRate + '% × ' + baseTerm + ' ' + period, baseInterest, 'blue'],
        [edited + ' · ' + rate + '% × ' + term + ' ' + (term === 1 ? t('year', 'año') : period), interest + fee, 'violet'],
      ]} max={monthly ? 28 : 90}/>
      <small>{monthly ? t('Bars show interest and fees. The card has no fee.', 'Las barras muestran intereses y comisiones. La tarjeta no cobra comisión.')
        : t('Bars show the interest only. Neither loan has a fee.', 'Las barras muestran solo los intereses. Ningún préstamo cobra comisión.')}</small>
    </div>,
    equation: beat === 0 ? money(principal) + ' × ' + rate + '% × ' + term + ' = ' + money(interest) + t(' interest', ' de interés')
      : money(principal) + ' + (' + money(principal) + ' × ' + rate + '% × ' + term + ')' +
        (fee ? ' + ' + money(fee) : '') + ' = ' + money(principal + interest + fee),
    task: monthly
      ? t('Set the quick loan to 2% a month for 2 months. Compare the total with the card.',
        'Elige el 2% mensual y 2 meses para el préstamo rápido. Compara el total con la tarjeta.')
      : t('Set the loan to 4% for 1 year. How much interest do you save?',
        'Elige un 4% anual por 1 año. ¿Cuánto ahorras en intereses?'),
    controls: [
      choice('rate', monthly ? t('Monthly rate', 'Tasa mensual') : t('Annual rate', 'Tasa anual'), rate, goalRate,
        monthly ? [1, 2, 3] : [4, 5, 6], n => n + '%'),
      choice(monthly ? 'months' : 'years', monthly ? t('Months', 'Meses') : t('Years', 'Años'), term, goalTerm,
        monthly ? [2, 3, 4] : [1, 2, 3]),
    ],
    feedback: rate === goalRate && term === goalTerm
      ? monthly
        ? t('The quick loan costs $6 more. It adds $8 in interest and a $4 fee to the $200.',
          'El préstamo rápido cuesta $6 más. Añade $8 de interés y $4 de comisión a los $200.')
        : t('Interest drops from $50 to $20. A lower rate and a shorter term save $30.',
          'Los intereses bajan de $50 a $20. La tasa menor y el plazo más corto ahorran $30.')
      : rate === goalRate
        ? t('The rate is right. Now adjust the term.', 'La tasa es correcta. Ahora ajusta el plazo.')
        : t('Compare the rates first. The original amount stays fixed.', 'Compara primero las tasas. El capital inicial no cambia.'),
  };
}

function modelFor(code: string, beat: number, inputs: Inputs, t: Translate): Model | null {
  switch (code) {
    case '7.13A': {
      const wages = beat === 2;
      const tax = inputs.tax;
      const correct = tax === 25;
      const price = t('Bike price', 'Precio de la bicicleta');
      const pay = t('Gross wages', 'Salario bruto');
      return {
        icon: wages ? BriefcaseBusiness : Bike,
        name: wages ? t('Payday', 'Día de pago') : t('At the bike shop', 'En la tienda de bicicletas'),
        context: wages ? t('5% income tax', '5% de impuesto sobre ingresos') : t('8% sales tax', '8% de impuesto sobre ventas'),
        metric: wages ? t('Tax withheld', 'Impuesto retenido') : beat === 0 ? price : t('At checkout', 'Total a pagar'),
        value: wages ? (correct ? '$25' : '?') : beat === 0 ? '$200' : '$216',
        visual: <Ledger rows={wages ? [
          [pay, '$500', Banknote],
          [t('Income tax', 'Impuesto'), correct ? '−$25' : '− ?', HandCoins],
          [t('Take-home pay', 'Pago neto'), correct ? '$475' : '?', Wallet],
        ] : [
          [price, '$200', Bike],
          [t('Sales tax', 'Impuesto'), beat ? '+$16' : '8%', Coins],
          [t('Total', 'Total'), beat ? '$216' : '?', Wallet],
        ]}/>,
        equation: wages ? (correct ? '$500 − $25 = $475' : '$500 × 5% = ?')
          : beat ? '$200 + $16 = $216' : '$200 × 8% = ?',
        task: t('Which amount is withheld from $500 in wages at 5%?', '¿Cuánto se retiene de un salario de $500 con una tasa del 5%?'),
        controls: [choice('tax', t('Tax amount', 'Impuesto'), tax, 25, [16, 25, 475], money)],
        feedback: correct
          ? t('The tax is $25, leaving $475 to take home.', 'Se retienen $25 y recibes $475 de pago neto.')
          : tax === 475
            ? t('That is the take-home pay. Choose just the tax.', 'Esa es la paga neta. Elige solo el impuesto.')
            : t('That was the tax on the bike. Multiply the wages by 0.05.', 'Ese era el impuesto de la bicicleta. Multiplica el salario por 0.05.'),
      };
    }
    case '7.13F': {
      const sale = t('15% off', '15% menos');
      const coupon = t('$30 coupon', 'Cupón de $30');
      const rebate = t('$24 rebate', 'Reembolso de $24');
      const offers = [sale, coupon, rebate];
      const savings = [175 * 0.15, 30, 24];
      const selected = inputs.offer;
      const saved = savings[selected ?? 0];
      return {
        icon: beat === 0 ? Disc3 : TicketPercent,
        name: beat === 0 ? t('A DVD on sale', 'Un DVD en oferta') : t('Three offers, one bike', 'Tres ofertas para una bicicleta'),
        context: beat === 0 ? t('$20 original price', 'Precio original de $20') : t('$175 before savings · no tax', 'Precio de $175 · sin impuestos'),
        metric: beat < 2 ? t('Sale price', 'Precio rebajado') : t('Final cost', 'Costo final'),
        value: beat === 0 ? '$18' : money(175 - saved),
        visual: beat === 0
          ? <Allocation rows={[[t('You pay', 'Pagas'), 18, 'blue'], [t('You save', 'Ahorras'), 2, 'mint']]}/>
          : <Bars max={30} rows={[
            [t('Sale savings', 'Rebaja'), savings[0], 'blue'],
            [t('Coupon savings', 'Cupón'), savings[1], 'mint'],
            [t('Rebate savings', 'Reembolso'), savings[2], 'violet'],
          ]}/>,
        equation: beat === 0 ? '$20 − ($20 × 10%) = $18'
          : (selected ?? 0) === 0 ? '$175 − ($175 × 15%) = $148.75' : '$175 − ' + money(saved) + ' = ' + money(175 - saved),
        task: t('Which single offer gives the lowest final cost?', '¿Con cuál de las tres ofertas pagas menos al final?'),
        controls: [choice('offer', t('Choose one', 'Elige una'), selected, 1, [0, 1, 2], n => offers[n])],
        feedback: selected === 1
          ? t('The coupon saves $30. You pay $145, which is $3.75 less than the sale price.',
            'El cupón ahorra $30. Pagas $145, es decir, $3.75 menos que con la rebaja.')
          : t('This saves ' + money(saved) + '. Look for a larger saving.', 'Ahorras ' + money(saved) + '. Busca una oferta con un ahorro mayor.'),
      };
    }
    case '7.13E':
    case '8.12D':
      return interestModel(code === '8.12D', beat, inputs, t);
    case '7.13B': {
      const savings = beat === 0 ? 0 : inputs.reserve ?? 20;
      const supplies = 200 - 50 - 80 - savings;
      const percent = savings / 2;
      return {
        icon: ChartPie, name: t('Class party budget', 'Presupuesto de la fiesta'),
        context: t('$200 total · room cost is fixed', 'Total de $200 · salón a precio fijo'),
        metric: t('Reserved', 'Reserva'), value: percent + '%',
        visual: <Allocation rows={[
          [t('Room', 'Salón'), 50, 'blue'], [t('Food', 'Comida'), 80, 'violet'],
          [t('Supplies', 'Materiales'), supplies, 'gold'], [t('Savings', 'Ahorro'), savings, 'mint'],
        ]}/>,
        equation: money(savings) + ' ÷ $200 = ' + (savings / 200) + ' = ' + percent + '%',
        task: t('Set aside 20% of the budget. Watch how much remains for supplies.',
          'Reserva el 20% del presupuesto. Observa cuánto queda para materiales.'),
        controls: [choice('reserve', t('Set aside', 'Reservar'), savings, 40, [20, 30, 40, 50], money)],
        feedback: savings === 40
          ? t('$40 is one fifth of $200. That leaves $30 for supplies.', '$40 es la quinta parte de $200. Quedan $30 para materiales.')
          : t('You reserved ' + percent + '%. Aim for one fifth of the total.', 'Reservaste el ' + percent + '%. Busca la quinta parte del total.'),
      };
    }
    case '7.13D': {
      const hours = inputs.hours ?? 160;
      const rate = 2400 / hours;
      return {
        icon: House, name: t('One household, one paycheck', 'Una familia, un salario'),
        context: t('Sample city · monthly needs for a family of 3', 'Ciudad ficticia · gastos al mes para una familia de 3'),
        metric: beat ? t('Net pay per hour', 'Pago neto por hora') : t('Monthly total', 'Total mensual'),
        value: beat ? money(rate) : '$2,400',
        visual: <Allocation rows={[
          [t('Housing', 'Vivienda'), 1000, 'blue'], [t('Food', 'Comida'), 400, 'mint'],
          [t('Travel', 'Transporte'), 200, 'gold'], [t('Other needs', 'Otros gastos'), 800, 'violet'],
        ]}/>,
        equation: beat ? '$2,400 ÷ ' + hours + ' = ' + money(rate) + '/h' : '$1,000 + $400 + $200 + $800 = $2,400',
        task: t('Which number of paid hours requires $20 per hour to cover the month?',
          '¿Con cuántas horas de trabajo se necesitan $20 por hora para cubrir el mes?'),
        controls: [choice('hours', t('Paid hours', 'Horas pagadas'), hours, 120, [120, 160, 200])],
        feedback: hours === 120
          ? t('120 hours at $20 cover $2,400. Fewer hours require higher hourly pay.',
            '120 horas a $20 cubren $2,400. Con menos horas se necesita un pago mayor por hora.')
          : t('At ' + hours + ' hours, the rate is ' + money(rate) + '. Try fewer hours.',
            'Con ' + hours + ' horas se necesitan ' + money(rate) + ' por hora. Prueba con menos horas.'),
      };
    }
    case '7.13C': {
      const paid = inputs.repay ?? 0;
      const savings = 200 - paid;
      const assets = savings + 80;
      const debt = 60 - paid;
      return {
        icon: Scale, name: t('What you own and owe', 'Lo que tienes y lo que debes'),
        context: t('Use savings to repay the debt', 'Paga la deuda con tus ahorros'),
        metric: t('Net worth', 'Patrimonio neto'), value: beat ? money(assets - debt) : '?',
        visual: <Ledger rows={[
          [t('Savings', 'Ahorros'), money(savings), PiggyBank],
          [t('Bike value', 'Valor de la bici'), '$80', Bike],
          [t('Debt owed', 'Deuda'), money(debt), HandCoins],
        ]}/>,
        equation: money(savings) + ' + $80 − ' + money(debt) + ' = ' + (beat ? money(assets - debt) : '?'),
        task: t('Pay $20 from savings. What changes and what stays the same?',
          'Paga $20 con los ahorros. ¿Qué cambia y qué sigue igual?'),
        controls: [choice('repay', t('Debt payment', 'Abono'), paid, 20, [0, 20, 40, 60], money)],
        feedback: paid === 20
          ? t('Assets and debt each fell by $20, so net worth is still $220.',
            'Los activos y la deuda bajan $20 cada uno. El patrimonio neto sigue en $220.')
          : t('You have ' + money(assets) + ' in assets and owe ' + money(debt) + '. Try a $20 payment.',
            'Tienes ' + money(assets) + ' en activos y debes ' + money(debt) + '. Prueba un abono de $20.'),
      };
    }
    case '8.12E': {
      const method = beat === 0 ? 0 : inputs.pay ?? 1;
      const labels = [t('Cash', 'Efectivo'), t('Debit', 'Débito'), t('Credit', 'Crédito')];
      const equations = ['$65 − $40 = $25', '$120 − $40 = $80', '$0 + $40 = $40'];
      const wallet = method === 0 ? 25 : 65;
      const bank = method === 1 ? 80 : 120;
      const debt = method === 2 ? 40 : 0;
      return {
        icon: CreditCard, name: t('How will you pay?', '¿Cómo vas a pagar?'),
        context: t('One $40 purchase · try each method', 'Una compra de $40 · prueba cada método'),
        metric: t('Payment', 'Pago'), value: labels[method],
        visual: <Ledger rows={[
          [t('In your wallet', 'En la cartera'), money(wallet), Wallet],
          [t('Checking', 'Cuenta de cheques'), money(bank), Landmark],
          [t('Debt', 'Deuda'), money(debt), CreditCard],
        ]}/>,
        equation: labels[method] + ' · ' + equations[method],
        task: t('Which method keeps your $65 in cash and $120 in checking today but adds debt?',
          '¿Cómo conservas hoy $65 en efectivo y $120 en la cuenta, pero contraes una deuda?'),
        controls: [choice('pay', t('Pay with', 'Pagar con'), method, 2, [0, 1, 2], n => labels[n])],
        feedback: method === 2
          ? t('Credit lets you pay later. You now owe $40 and may pay interest if you carry the balance.',
            'El crédito permite pagar después. Debes $40 y podrías pagar intereses si queda saldo pendiente.')
          : method === 0
            ? t('Cash leaves no debt but reduces the money in your wallet.', 'El efectivo no deja deuda, pero reduce el dinero de tu cartera.')
            : t('Debit leaves no debt but lowers your checking balance now.', 'El débito no deja deuda, pero reduce de inmediato el saldo de tu cuenta.'),
      };
    }
    case '8.12A':
    case '8.12B':
      return borrowingModel(code === '8.12B', beat, inputs, t);
    case '8.12C': {
      const deposits = beat === 0 ? 1 : inputs.deposits ?? 2;
      const deposit = 2 * 100;
      let balance = 0;
      // Deposits arrive at year end, after interest accrues on the opening balance.
      for (let year = 1; year <= deposits; year++) balance = balance * 1.05 + deposit;
      // Subtract only after rounding the final balance. The fourth year
      // ends at exactly $862.025, so $800 and $62.03 must add to $862.03.
      balance = nearestCent(balance);
      const contributed = deposit * deposits;
      const interest = balance - contributed;
      return {
        icon: PiggyBank, name: t('A little each school day', 'Un poco cada día de clase'),
        context: t('$2 a day for 100 days each year', '$2 al día durante 100 días al año'),
        metric: t('Year-end balance', 'Saldo al cierre'), value: money(balance),
        visual: <Ledger rows={[
          [t('Deposits', 'Depósitos'), money(contributed), Banknote],
          [t('Interest earned', 'Intereses'), money(interest), Coins],
          [t('Total saved', 'Ahorro total'), money(balance), PiggyBank],
        ]}/>,
        equation: beat === 0 ? '$2 × 100 = $200' :
          t('Each year, previous balance × 1.05 + $200', 'Cada año, saldo anterior × 1.05 + $200'),
        task: t('Make 3 year-end deposits. How much of the balance comes from interest?',
          'Haz 3 depósitos de fin de año. ¿Qué parte del saldo proviene de los intereses?'),
        controls: [choice('deposits', t('Deposits', 'Depósitos'), deposits, 3, [1, 2, 3, 4])],
        feedback: deposits === 3
          ? t('$600 came from deposits. The other $30.50 includes growth on the first $10 of interest.',
            'Aportaste $600. Los otros $30.50 incluyen ganancias sobre los primeros $10 de interés.')
          : t('This model adds $200 at each year’s end. Compare the balance after 3 deposits.',
            'El modelo añade $200 al final de cada año. Compara el saldo después de 3 depósitos.'),
      };
    }
    case '8.12F': {
      const now = beat > 0 && inputs.buy !== 1;
      const today = 100 - (now ? 25 : 0);
      const tomorrow = today - 80;
      const after = tomorrow + 30 - (!now && beat > 0 ? 25 : 0);
      return {
        icon: CalendarDays, name: t('Time your purchase', 'Elige cuándo comprar'),
        context: t('Start with $100 · $80 bill · $30 deposit', 'Inicio $100 · factura $80 · depósito $30'),
        metric: t('Lowest balance', 'Saldo mínimo'), value: money(Math.min(today, tomorrow, after)),
        visual: <Ledger rows={[
          [t('Today', 'Hoy'), money(today), Wallet],
          [t('Bill due', 'Pago de factura'), money(tomorrow), CalendarDays],
          [t('Next day', 'Día siguiente'), money(after), Banknote],
        ]}/>,
        equation: beat === 0 ? '$100 − $80 + $30 = $50' : now
          ? '$100 − $25 − $80 + $30 = $25' : '$100 − $80 + $30 − $25 = $25',
        task: t('When can you spend $25 without your balance falling below zero?',
          '¿Cuándo puedes gastar $25 sin que el saldo sea negativo?'),
        controls: [choice('buy', t('Buy', 'Comprar'), now ? 0 : 1, 1, [0, 1],
          n => n ? t('After the deposit', 'Tras el depósito') : t('Today', 'Hoy'))],
        feedback: now
          ? t('The bill would leave you $5 short. Try delaying the purchase.',
            'Te faltarían $5 al pagar la factura. Prueba esperar para comprar.')
          : t('Both plans end at $25. Waiting keeps enough cash for the bill and avoids the $5 shortfall.',
            'Ambos planes terminan con $25. Esperar permite pagar la factura sin que falten $5.'),
      };
    }
    case '8.12G': {
      const program = inputs.program ?? 2;
      const months = inputs.months ?? 20;
      const yearly = program === 2 ? 4800 : 8400;
      const goal = yearly / 4;
      return {
        icon: GraduationCap, name: t('Plan for college', 'Plan para la universidad'),
        context: t('Annual costs include fees · no interest', 'Costos anuales con cuotas · sin intereses'),
        metric: beat === 0 ? t('Two years', 'Dos años') : beat === 1
          ? t('Family share', 'Aporte familiar') : t('Save each month', 'Ahorro mensual'),
        value: beat === 0 ? '$9,600' : beat === 1 ? money(goal) : money(goal / months),
        visual: <Bars rows={[
          [t('2 years × $4,800', '2 años × $4,800'), 9600, 'blue'],
          [t('4 years × $8,400', '4 años × $8,400'), 33600, 'violet'],
        ]} max={33600}/>,
        equation: beat === 0 ? t('Full cost = yearly cost × years', 'Costo total = costo anual × años')
          : beat === 1 ? money(yearly) + ' × 25% = ' + money(goal)
            : money(yearly) + ' × 25% ÷ ' + months + ' = ' + money(goal / months),
        task: t('Choose 4 years and 30 months to save 25% of the first year’s cost.',
          'Elige el programa de 4 años y 30 meses para ahorrar el 25% del costo del primer año.'),
        controls: [
          choice('program', t('Program in years', 'Años de estudio'), program, 4, [2, 4]),
          choice('months', t('Months to save', 'Meses de ahorro'), months, 30, [20, 24, 30]),
        ],
        feedback: program === 4 && months === 30
          ? t('A quarter of $8,400 is $2,100. Saving $70 a month for 30 months meets the goal.',
            'La cuarta parte de $8,400 es $2,100. Ahorrar $70 al mes por 30 meses alcanza la meta.')
          : program === 4
            ? t('Your family needs $2,100. Spread that over 30 months.', 'Tu familia necesita $2,100. Reparte esa cantidad entre 30 meses.')
            : t('Try the 4-year program. Use only the first year’s cost to find the family share.',
              'Prueba el programa de 4 años. Usa solo el costo del primer año para hallar el aporte familiar.'),
      };
    }
    default:
      return null;
  }
}

export function FinanceLab({code, locale, beat, onExplore}: FinanceLabProps) {
  const [inputs, setInputs] = useState<Inputs>({});
  const [earned, setEarned] = useState(false);
  const t: Translate = (en, es) => locale === 'es' ? es : en;
  const model = modelFor(code, beat, inputs, t);
  if (!model) return null;
  const {icon: Icon, name, context, metric, value, visual, equation, task, controls, feedback} = model;
  const enabled = beat === 2;
  const attempted = Object.keys(inputs).length > 0;
  const solved = enabled && controls.every(control => control.target === control.value);

  function choose(key: string, amount: number) {
    if (!enabled) return;
    setInputs(current => ({...current, [key]: amount}));
    if (!earned && controls.every(control => control.target === (control.key === key ? amount : control.value))) {
      setEarned(true);
      onExplore();
    }
  }

  return <section
    lang={locale}
    className={styles.lab}
    aria-label={name}
    data-finance-lab={code}
    data-finance-beat={beat}
    data-lab-beat={beat}
    data-lab-complete={earned}
    data-finance-complete={earned ? 'true' : 'false'}
    data-finance-solved={solved ? 'true' : 'false'}
  >
    <div className={styles.model}>
      <header className={styles.head}>
        <div className={styles.symbol}><Icon size={35} strokeWidth={1.9} aria-hidden="true"/></div>
        <div className={styles.title}>
          <strong>{name}</strong>
          <span>{context}</span>
        </div>
        <div className={styles.readout}>
          <span>{metric}</span>
          <strong data-finance-value data-negative={value.startsWith('−')}>{value}</strong>
        </div>
      </header>
      <div className={styles.visual} key={beat}>{visual}</div>
      <div className={styles.equation} data-finance-equation>{equation}</div>
    </div>

    {enabled && <div className={styles.challenge}>
      <p className={styles.task}>{task}</p>
      <div className={styles.controls}>
        {controls.map(control => (
          <div key={control.key} role="group" className={styles.group} aria-label={control.label}>
            <span>{control.label}</span>
            <div className={styles.options}>
              {control.values.map(amount => (
                <button
                  type="button"
                  data-finance-action={control.key + '-' + amount}
                  aria-pressed={control.value === amount}
                  key={amount}
                  onClick={() => choose(control.key, amount)}
                >
                  {control.format(amount)}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div role="status" aria-atomic="true" data-finance-feedback className={styles.feedback} data-solved={solved}>
        {attempted && <>
          <span className={styles.srOnly}>{metric + ' ' + value + '. ' + equation + '. '}</span>
          {solved ? <Check size={19} strokeWidth={3} aria-hidden="true"/> : <Calculator size={19} aria-hidden="true"/>}
          <span>{feedback}</span>
        </>}
      </div>
    </div>}
    <small className={styles.note}>{t('Practice scenario · All amounts in US dollars', 'Simulación · Importes en dólares estadounidenses')}</small>
  </section>;
}

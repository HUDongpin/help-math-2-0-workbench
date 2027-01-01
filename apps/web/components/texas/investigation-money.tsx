'use client';

import {useState, type ReactNode} from 'react';
import styles from './investigation-money.module.css';

type Example = {code:string; locale:'en'|'es'};
type Tone = 'blue'|'green'|'gold'|'red'|'violet'|'removed';
type Slice = [number,Tone];

const words = (locale:Example['locale']) => (en:string,es:string) => locale==='es'?es:en;
const dollars = (amount:number) => '$'+amount.toLocaleString('en-US',{maximumFractionDigits:2});
const groups = (n:number,amount:number,tone:Tone) =>
  Array.from({length:n},():Slice=>[amount,tone]);

// All bars in a comparison use the same unit scale. Show the operation
// behind the drawing and leave the numerical result for the learner.
function Bar({label,expression,scale,parts}:{
  label:string; expression:string; scale:number; parts:Slice[];
}) {
  return <div>
    <div className={styles.readout}><span>{label}</span><b>{expression}</b></div>
    <div className={styles.track} aria-hidden="true">
      {parts.map(([amount,color],k)=>amount>0&&
        <span key={k} className={styles[color]} style={{width:(100*amount/scale)+'%'}}/>)}
    </div>
  </div>;
}

function Experiment({title,controls,children,note}:{
  title:string; controls:ReactNode; children:ReactNode; note:string;
}) {
  return <div className={styles.experiment}>
    <div className={styles.controls}>
      <strong>{title}</strong>
      {controls}
    </div>
    <div className={styles.chart} aria-live="polite" aria-atomic="true">
      {children}
      <div className={styles.note}>{note}</div>
    </div>
  </div>;
}

function Slider({label,value,change,min=0,max,step=1,display=String(value)}:{
  label:string; value:number; change:(n:number)=>void; min?:number; max:number; step?:number; display?:string;
}) {
  return <label className={styles.slider}>
    <span className={styles.readout}>{label}<b>{display}</b></span>
    <input type="range" min={min} max={max} step={step} value={value}
      aria-label={label} aria-valuetext={display} onChange={e=>change(e.currentTarget.valueAsNumber)}/>
  </label>;
}

function Club({code,locale}:Example) {
  const t=words(locale),chess=code==='4.10A';
  const [count,setCount]=useState(chess?2:10);
  if(chess)return <Experiment title={t('Change the guest list','Cambia la lista de invitados')}
    controls={<Slider label={t('Players','Jugadores')} value={count} change={setCount} max={8}/>}
    note={t('The first block is the hall. Each new block buys one snack. What stays fixed?',
      'El primer bloque es el salón. Cada bloque nuevo paga una merienda. ¿Qué se mantiene fijo?')}>
    <Bar label={t('Hall only','Solo el salón')} expression="$8" scale={32} parts={[[8,'violet']]}/>
    <Bar label={t('With snacks','Con meriendas')} expression={'$8 + '+count+' × $3'} scale={32}
      parts={[[8,'violet'],...groups(count,3,'blue')]}/>
  </Experiment>;
  const sales=4*count,costs=9+11;
  return <Experiment title={t('Keep the same soil and pot costs','Mantén los costos de tierra y macetas')}
    controls={<>
      <Slider label={t('Plants sold','Plantas vendidas')} value={count} change={setCount} max={10}/>
      <div className={styles.buttons}><button type="button" disabled={count===10} onClick={()=>setCount(10)}>
        {t('Back to 10 plants','Volver a 10 plantas')}</button></div>
    </>}
    note={sales<costs?t('Sales fall short. Try selling another plant.','Las ventas no alcanzan. Prueba vender otra planta.'):
      sales===costs?t('Sales cover the two bills exactly. What happens with one more sale?',
        'Las ventas cubren justo los dos gastos. ¿Qué pasa si vendes una más?'):
        t('Sales exceed costs. Which part of the top bar is profit?',
          'Las ventas superan los costos. ¿Qué parte de la barra superior es ganancia?')}>
    <Bar label={t('Sales','Ventas')} expression={count+' × $4'} scale={40}
      parts={[...groups(Math.min(costs/4,count),4,'blue'),...groups(Math.max(0,count-costs/4),4,'green')]}/>
    <Bar label={t('Soil and pots','Tierra y macetas')} expression="$9 + $11" scale={40} parts={[[9,'violet'],[11,'gold']]}/>
  </Experiment>;
}

function Savings({locale}:Example) {
  const t=words(locale);
  const [day,setDay]=useState(1);
  const unlocked=day>=28;
  return <Experiment title={t('Try a different trip date','Cambia la fecha de la excursión')}
    controls={<Slider label={t('Days from now','Días desde hoy')} value={day} change={setDay} min={1} max={35}/>}
    note={unlocked?t('Four weeks have passed. Which plan leaves more after the $15 trip?',
      'Ya pasaron cuatro semanas. ¿Qué plan deja más después de la excursión de $15?'):
      t('The club still holds the money. Could you use it for a $15 trip on this day?',
        'El club aún guarda el dinero. ¿Podrías usarlo ese día para una excursión de $15?')}>
    <Bar label={t('Box','Caja')} expression="$20" scale={22} parts={[[20,'blue']]}/>
    <Bar label={t('Club','Club')} expression={unlocked?'$20 + $2':t('$20 locked','$20 sin acceso')}
      scale={22} parts={unlocked?[[20,'blue'],[2,'green']]:[[20,'gold']]}/>
  </Experiment>;
}

function SeparateAmounts({code,locale}:Example) {
  const t=words(locale),pay=code==='5.10B';
  const [first,setFirst]=useState(false),[second,setSecond]=useState(false);
  const controls=<div className={styles.buttons}>
    <button type="button" aria-pressed={first} onClick={()=>setFirst(!first)}>
      {pay?t('Tax −$22','Impuesto −$22'):t('Deposit +$12','Depósito +$12')}
    </button>
    <button type="button" aria-pressed={second} onClick={()=>setSecond(!second)}>
      {pay?t('Benefit −$8','Beneficio −$8'):t('Repay $8 in cash','Devuelve $8 en efectivo')}
    </button>
  </div>;
  if(pay){
    const taxes=first?22:0,benefit=second?8:0,gross=20*14;
    return <Experiment title={t('Apply each deduction','Aplica cada deducción')} controls={controls}
      note={t('The first bar is the full pay. Each deduction shortens the amount you take home.',
        'La primera barra es el pago completo. Cada deducción reduce lo que recibes.')}>
      <Bar label={t('Gross pay','Pago bruto')} expression="20 × $14" scale={gross}
        parts={[[gross-taxes-benefit,'blue'],[taxes,'gold'],[benefit,'violet']]}/>
      <Bar label={t('Take-home pay','Pago neto')} expression={'20 × $14'+(first?' − $22':'')+(second?' − $8':'')}
        scale={gross} parts={[[gross-taxes-benefit,'blue']]}/>
    </Experiment>;
  }
  return <Experiment title={t('Try each transaction','Prueba cada movimiento')} controls={controls}
    note={t('The repayment comes from separate cash. Watch which bar changes.',
      'El pago se hace con efectivo aparte. Observa qué barra cambia.')}>
    <Bar label={t('Bank account','Cuenta bancaria')} expression={first?'$30 + $12':'$30'} scale={45}
      parts={[[30,'blue'],[first?12:0,'green']]}/>
    <Bar label={t('Loan owed','Deuda pendiente')} expression={second?'$20 − $8':'$20'} scale={45}
      parts={[[20-(second?8:0),'red']]}/>
  </Experiment>;
}

function TaxCards({locale}:Example) {
  const t=words(locale);
  const [selected,setSelected]=useState(0);
  const cards=[
    {name:t('Income','Renta'),base:2000,rate:2},
    {name:t('Payroll','Nómina'),base:500,rate:3},
    {name:t('Sales','Ventas'),base:200,rate:4},
    {name:t('Property','Propiedad'),base:6000,rate:1},
  ];
  const card=cards[selected];
  return <Experiment title={t('Pick a fictional tax card','Elige una tarjeta de impuesto ficticia')}
    controls={<div className={styles.buttons}>
      {cards.map((c,k)=><button key={k} type="button" aria-pressed={selected===k} onClick={()=>setSelected(k)}>{c.name}</button>)}
    </div>}
    note={t('Each tile stands for $100. How many groups do you count?','Cada ficha representa $100. ¿Cuántos grupos cuentas?')}>
    <div className={styles.readout}><b>{dollars(card.base)}</b>
      <span>{dollars(card.rate)} {t('per $100','por cada $100')}</span>
    </div>
    <div className={styles.tiles} aria-hidden="true">
      {Array.from({length:card.base/100},(_,k)=><span key={k}/>)}
    </div>
  </Experiment>;
}

function Purchase({code,locale}:Example) {
  const t=words(locale),game=code==='5.10C';
  const [stage,setStage]=useState<'start'|'debit'|'credit'|'paid'>('start');
  const start=game?60:80, price=game?24:32;
  const cleared=stage==='debit'||stage==='paid';
  const debt=stage==='credit'?price:0;
  return <Experiment title={game?t('One $24 game','Un juego de $24'):t('One pair of $32 shoes','Un par de zapatos de $32')}
    controls={<div className={styles.buttons}>
      <button type="button" aria-pressed={stage==='debit'} onClick={()=>setStage('debit')}>{t('Debit','Débito')}</button>
      <button type="button" aria-pressed={stage==='credit'} onClick={()=>setStage('credit')}>{t('Credit','Crédito')}</button>
      <button type="button" disabled={stage!=='credit'&&stage!=='paid'} onClick={()=>setStage(stage==='paid'?'credit':'paid')}>
        {stage==='paid'?t('Undo payment','Deshacer pago'):t('Pay bill','Pagar factura')}
      </button>
      <button type="button" onClick={()=>setStage('start')}>{t('Reset','Reiniciar')}</button>
    </div>}
    note={stage==='start'?t('Choose a card. Each choice starts a fresh purchase.','Elige una tarjeta. Cada opción inicia una compra nueva.'):
      stage==='credit'?t('The bill is unpaid. What happens to each bar when you pay it?',
        'La factura está pendiente. ¿Qué ocurre con cada barra cuando la pagas?'):
      stage==='paid'?t('The bill is paid. Compare this with a debit purchase.',
        'La factura está pagada. Compara con una compra de débito.'):
        t('The debit payment has cleared. Switch to credit to compare.',
          'El débito ya se descontó. Cambia a crédito para comparar.')}>
    <Bar label={t('Checking','Cuenta de cheques')} expression={dollars(start)+(cleared?' − '+dollars(price):'')}
      scale={start} parts={[[start-(cleared?price:0),'blue']]}/>
    <Bar label={t('Card debt','Deuda de tarjeta')} expression={stage==='paid'?dollars(price)+' − '+dollars(price):dollars(debt)}
      scale={start} parts={[[debt,'red']]}/>
  </Experiment>;
}

type Entry=[string,number];
function Ledger({code,locale}:Example) {
  const t=words(locale),shop=code==='5.10D';
  const [index,setIndex]=useState(0);
  const start=shop?40:120;
  const entries:Entry[]=shop?[
    [t('Supplies','Materiales'),-12],[t('Sales','Ventas'),25],[t('Signs','Letreros'),-6],
  ]:[
    [t('Deposit','Depósito'),46],[t('ATM withdrawal','Retiro en cajero'),-20],
    [t('To savings','A ahorros'),-15],[t('From savings','De ahorros'),9],
  ];
  const expression=(count:number)=>dollars(start)+entries.slice(0,count)
    .map(([,delta])=>(delta<0?' − ':' + ')+dollars(Math.abs(delta))).join('');
  const current=entries.slice(0,index).reduce((balance,[,delta])=>balance+delta,start);
  const delta=entries[index-1]?.[1]??0;
  const before=current-delta;
  const scale=shop?60:180;
  return <Experiment title={shop?t('Track the class shop','Sigue el saldo de la tienda'):t('Track checking only','Sigue solo la cuenta de cheques')}
    controls={<div className={styles.buttons}>
      <button type="button" disabled={index===0} onClick={()=>setIndex(index-1)}>{t('Back one','Retroceder')}</button>
      <button type="button" onClick={()=>setIndex(index===entries.length?0:index+1)}>
        {entries[index]?.[0]??t('Start over','Volver al inicio')}
      </button>
    </div>}
    note={index===0?t('Predict the direction of each change before applying it.',
      'Predice el sentido de cada cambio antes de aplicarlo.'):
      entries[index-1][0]+' · '+(delta>0?t('Money in','Entrada'):t('Money out','Salida'))+' '+dollars(Math.abs(delta))}>
    <Bar label={t('Before','Antes')} expression={expression(Math.max(0,index-1))}
      scale={scale} parts={[[Math.min(before,current),'blue'],[Math.max(-delta,0),'gold']]}/>
    <Bar label={t('After','Después')} expression={expression(index)} scale={scale}
      parts={[[Math.min(before,current),'blue'],[Math.max(delta,0),'green']]}/>
  </Experiment>;
}

function Balance({locale}:Example) {
  const t=words(locale);
  const [cut,setCut]=useState(0),[extra,setExtra]=useState(0);
  const funds=240+extra,flexible=110-cut,expenses=160+flexible;
  return <Experiment title={t('Try to align the bar ends','Intenta igualar las barras')}
    controls={<>
      <Slider label={t('Cut flexible costs','Recorta gastos flexibles')} display={dollars(cut)} value={cut}
        change={setCut} max={60} step={5}/>
      <Slider label={t('Raise funds','Recauda fondos')} display={dollars(extra)} value={extra}
        change={setExtra} max={60} step={5}/>
    </>}
    note={funds===expenses?t('Balanced. Can you match the bars a different way?',
      'En equilibrio. ¿Puedes igualar las barras de otra manera?'):
      funds<expenses?t('Costs exceed funds. The room always costs $160.','Los gastos superan los fondos. El salón siempre cuesta $160.'):
        t('Funds exceed costs. Try a smaller adjustment.','Los fondos superan los gastos. Prueba un ajuste menor.')}>
    <Bar label={t('Funds','Fondos')} expression={'$240 + '+dollars(extra)} scale={300}
      parts={[[240,'blue'],[extra,'green']]}/>
    <Bar label={t('Room and other costs','Salón y otros gastos')} expression={'$160 + ($110 − '+dollars(cut)+')'}
      scale={300} parts={[[160,'violet'],[flexible,'gold']]}/>
  </Experiment>;
}

function Allocation({code,locale}:Example) {
  const t=words(locale),college=code==='6.14G';
  const [index,setIndex]=useState(0);
  const total=college?3000:300;
  const entries:Entry[]=college?[
    [t('Savings','Ahorros'),650],[t('Grant','Subvención'),900],
    [t('Scholarship','Beca'),450],[t('Work-study pay','Pago ya ganado'),300],
  ]:[
    [t('Supplies','Materiales'),120],[t('Trip','Excursión'),95],[t('Printing','Impresión'),35],
  ];
  const final=college?t('Borrow the rest','Pedir el resto'):t('Save the rest','Ahorrar el resto');
  const done=index>entries.length;
  const applied=entries.slice(0,index);
  const rest=total-applied.reduce((sum,[,amount])=>sum+amount,0);
  const steps=[...entries.map(([label,amount])=>label+' '+dollars(amount)),final];
  const colors:Tone[]=['blue','violet','gold','green'];
  const slices:Slice[]=applied.map(([,amount],k)=>[amount,colors[k]]);
  if(done)slices.push([rest,college?'red':'green']);
  return <Experiment title={college?t('Cover the $3,000 bill','Cubre la factura de $3,000'):t('Assign the $300','Reparte los $300')}
    controls={<div className={styles.buttons}>
      <button type="button" disabled={index===0} onClick={()=>setIndex(index-1)}>{t('Undo','Deshacer')}</button>
      <button type="button" onClick={()=>setIndex(done?0:index+1)}>{steps[index]??t('Start over','Volver al inicio')}</button>
    </div>}
    note={done?(college?t('The bill is covered. The last part is now a debt to repay.',
      'La factura está cubierta. La última parte ahora es una deuda por pagar.'):
      t('Every dollar has a purpose. The last part is saved for a future project.',
        'Cada dólar tiene un destino. La última parte se ahorra para otro proyecto.')):
      (index===0?t('Try the steps in order.','Prueba los pasos en orden.'):steps[index-1])+' · '+
      (college?t('How much is still due?','¿Cuánto falta por pagar?'):t('How much is unassigned?','¿Cuánto queda sin asignar?'))}>
    <Bar label={college?t('Covered','Cubierto'):t('Assigned','Asignado')}
      expression={done?dollars(total):applied.map(([,amount])=>dollars(amount)).join(' + ')||'$0'}
      scale={total} parts={slices}/>
    <Bar label={done?(college?t('Borrowed','Préstamo'):t('Saved','Ahorro')):
      (college?t('Bill left','Saldo pendiente'):t('Unassigned','Sin asignar'))}
      expression={[total,...applied.map(([,amount])=>amount)].map(dollars).join(' − ')}
      scale={total} parts={[[rest,done?(college?'red':'green'):'blue']]}/>
  </Experiment>;
}

function PaymentRecords({locale}:Example) {
  const t=words(locale);
  const [shares,setShares]=useState(false);
  return <Experiment title={t('Compare on-time payments','Compara pagos puntuales')}
    controls={<div className={styles.buttons}>
      <button type="button" aria-pressed={!shares} onClick={()=>setShares(false)}>{t('Counts','Cantidades')}</button>
      <button type="button" aria-pressed={shares} onClick={()=>setShares(true)}>{t('Shares','Proporciones')}</button>
    </div>}
    note={shares?t('Now each full bar means all payments due in that row. Which share is larger?',
      'Ahora cada barra completa representa los pagos requeridos en esa fila. ¿Qué proporción es mayor?'):
      t('Each block is one on-time payment. Which record has more?',
        'Cada bloque representa un pago puntual. ¿Qué registro tiene más?')}>
    {[[9,10],[16,20]].map(([paid,due],k)=>
      <Bar key={k} label={t('Record','Registro')+' '+(k?'B':'A')}
        expression={paid+(shares?' / '+due:'')+' '+t('on time','puntuales')}
        scale={shares?due:20} parts={[...groups(paid,1,'blue'),...groups(shares?due-paid:0,1,'gold')]}/>)}
  </Experiment>;
}

function Earnings({locale}:Example) {
  const t=words(locale);
  const [years,setYears]=useState(25);
  const roles:Entry[]=[[t('Mechanic','Mecánica'),38000],[t('Lab technician','Técnico de laboratorio'),44000],
    [t('Planner','Planificadora'),52000]];
  return <Experiment title={t('Compare fictional salaries','Compara sueldos ficticios')}
    controls={<>
      <Slider label={t('Years worked','Años trabajados')} min={1} max={25} value={years} change={setYears}/>
      <div className={styles.buttons}><button type="button" disabled={years===25} onClick={()=>setYears(25)}>
        {t('Back to 25 years','Volver a 25 años')}</button></div>
    </>}
    note={t('Use 25 years for the table. Then change the years and compare the gap at the same annual salaries.',
      'Usa 25 años para la tabla. Después cambia los años y compara la diferencia sin cambiar los sueldos anuales.')}>
    {roles.map(([job,salary],k)=><Bar key={k} label={job} expression={years+' × '+dollars(salary)}
      scale={25*52000} parts={groups(years,salary,'blue')}/>)}
  </Experiment>;
}

function PercentChange({locale}:Example) {
  const t=words(locale);
  const [rate,setRate]=useState(20);
  // Whole cents keep the changes exact for rates in ten-point increments.
  const start=5000,increase=start*rate/100,raised=start+increase,decrease=raised*rate/100;
  const multiplier=(sign:number)=>(1+sign*rate/100).toFixed(2);
  return <Experiment title={t('Raise, then reduce','Aumenta y luego rebaja')}
    controls={<>
      <Slider label={t('Same rate both times','Mismo porcentaje ambas veces')} display={rate+'%'}
        value={rate} change={setRate} max={50} step={10}/>
      <div className={styles.buttons}><button type="button" disabled={rate===20} onClick={()=>setRate(20)}>
        {t('Back to 20%','Volver al 20%')}</button></div>
    </>}
    note={t('Use 20% for the table. Then try a different rate. Which price is the base for the cut?',
      'Usa el 20% para la tabla. Luego prueba otro porcentaje. ¿Qué precio sirve de base para la rebaja?')}>
    <Bar label={t('Original','Original')} expression="$50" scale={7500} parts={[[start,'blue']]}/>
    <Bar label={t('After','Tras')+' +'+rate+'%'} expression={'$50 × '+multiplier(1)} scale={7500}
      parts={[[start,'blue'],[increase,'green']]}/>
    <Bar label={t('After','Tras')+' −'+rate+'%'} expression={'$50 × '+multiplier(1)+' × '+multiplier(-1)} scale={7500}
      parts={[[raised-decrease,'blue'],[decrease,'removed']]}/>
    <div className={styles.legend}>
      <span><i className={styles.blue}/>{t('Price kept','Precio que queda')}</span>
      <span><i className={styles.green}/>{t('Added','Aumento')}</span>
      <span><i className={styles.red}/>{t('Removed','Rebaja')}</span>
    </div>
  </Experiment>;
}

const examples:Record<string,(props:Example)=>ReactNode>={
  '4.10A':Club, '4.10B':Club, '4.10C':Savings, '4.10E':SeparateAmounts,
  '5.10A':TaxCards, '5.10B':SeparateAmounts, '5.10C':Purchase, '5.10D':Ledger,
  '5.10E':Balance, '5.10F':Allocation, '6.14B':Purchase, '6.14C':Ledger,
  '6.14D':PaymentRecords, '6.14G':Allocation, '6.14H':Earnings, '7.4D':PercentChange,
};

export const moneyExamples:string[]=Object.keys(examples);

export function MoneyFigure({code,locale}:Example) {
  if(!Object.hasOwn(examples,code))return null;
  const Current=examples[code];
  return <section className={styles.money} lang={locale}
    aria-label={locale==='es'?'Explora las cantidades':'Explore the amounts'}>
    <Current key={code} code={code} locale={locale}/>
  </section>;
}

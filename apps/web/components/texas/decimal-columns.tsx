'use client';

import {useId,useState} from 'react';
import {regroup32,validDecimalColumns} from '@/lib/texas-decimal-columns';
import css from './decimals.module.css';

type Locale='en'|'es';
type Props={code:string;locale:Locale};
const money=(n:number)=>n.toFixed(2);
const names=(es:boolean)=>es?['Decenas','Unidades','Décimos','Centésimos']:['Tens','Ones','Tenths','Hundredths'];
const rules=(es:boolean)=>es?
  ['Alinear solo las últimas cifras y escribir 0.32.','Alinear los puntos decimales y escribir 32.00.','Mover el punto un lugar y escribir 3.20.']:
  ['Line up the last digits and write 0.32.','Line up the decimal points and write 32.00.','Move the point one place and write 3.20.'];
const sub=[0,7,6,8],diff=[2,4,3,2];

type Digit=number|string|null;
function Row({values,operator='',kind,highlight,es}:{
  values:readonly Digit[];operator?:string;kind:string;highlight?:number;es:boolean;
}){
  const regroup=kind==='exchange'||kind==='carry';
  return <div className={css.row} data-column-row={kind}
    aria-label={regroup?(kind==='carry'?(es?'Llevadas':'Carries'):(es?'Después de reagrupar':'After regrouping')):undefined}>
    <span>{operator}</span>
    {values.map((v,i)=><span key={i} data-column={i} data-active={highlight===i} data-digit={v??'blank'}>{kind==='names'?<>
        <span className={css.longName}>{v}</span>
        <span className={css.placeValue} aria-label={String(v)}>{['10','1','0.1','0.01'][i]}</span>
      </>:v??'·'}</span>)}
    {!regroup&&kind!=='names'&&<b aria-hidden="true">.</b>}
  </div>;
}

function Computation({es,adding,trades,answers,active}:{
  es:boolean;adding:boolean;trades:number[];answers:readonly number[];active?:number;
}){
  const changed=regroup32(trades)!;
  const t=(en:string,spanish:string)=>es?spanish:en;
  const carries=[0,1,2,3].map(i=>i!==3&&answers.length>=3-i&&answers[2-i]>=10?1:'');
  const result=[0,1,2,3].map(i=>answers.length>3-i?answers[3-i]%10:null);
  return <div className={css.math} data-column-board={adding?'sum':'difference'}>
    <div className={css.caption}>{adding?t('Check by adding','Comprueba con la suma'):t('Subtract','Resta')}</div>
    <Row kind="names" values={names(es)} es={es}/>
    {(adding||trades.length>0)&&<Row kind={adding?'carry':'exchange'} es={es}
      values={adding?carries:changed} highlight={active}/>}
    <Row kind={trades.length&&!adding?'original':'top'} values={adding?diff:[3,2,0,0]} es={es} highlight={active}/>
    <Row kind="bottom" values={['',...sub.slice(1)]} operator={adding?'+':'−'} es={es} highlight={active}/>
    <Row kind="result" values={result} es={es} highlight={active}/>
  </div>;
}

function Steps({trades,es}:{trades:number[];es:boolean}){
  const pairs=es?['1 decena → 10 unidades','1 unidad → 10 décimos','1 décimo → 10 centésimos']:
    ['1 ten → 10 ones','1 one → 10 tenths','1 tenth → 10 hundredths'];
  return <ol className={css.steps} data-trade-order={trades.join(',')}>
    {trades.map((n,k)=><li key={n}><b>{k+1}</b>{pairs[n]}</li>)}
  </ol>;
}

export function DecimalColumns({locale,beat,onSolve}:Props & {
  beat:number;onSolve:(message:string,drawing:number[])=>void;
}){
  const es=locale==='es',t=(en:string,spanish:string)=>es?spanish:en;
  const [first,setFirst]=useState<number>();
  const [aligned,setAligned]=useState(false);
  const [trades,setTrades]=useState<number[]>([]);
  const [difference,setDifference]=useState<number[]>([]);
  const [sums,setSums]=useState<number[]>([]);
  const [value,setValue]=useState('');
  const [hint,setHint]=useState('');
  const uid=useId();
  const adding=difference.length===4;
  const answers=adding?sums:difference;
  const column=3-answers.length;
  const top=regroup32(trades)!;
  const free=beat===2, calculating=trades.length===3;
  const carry=adding&&sums.length&&sums[sums.length-1]>=10?1:0;
  const result=adding?diff[column]+sub[column]+carry:top[column]-sub[column];
  const text=rules(es);
  function choose(index:number){
    setFirst(first??index);
    if(index!==1){
      setHint(t('Keep 3 tens and 2 ones. Put zeros to the right of the point.','Conserva 3 decenas y 2 unidades. Coloca ceros a la derecha del punto.'));return;
    }
    setHint('');setAligned(true);
  }
  function trade(n:number){
    if(trades.includes(n)||!top[n]){
      setHint(t('There is nothing in that column to trade yet. Start one place farther left.',
        'Aún no hay nada que cambiar en esa columna. Empieza un lugar más a la izquierda.'));return;
    }
    setHint('');setTrades([...trades,n]);
  }
  function check(){
    if(!/^\d{1,2}$/.test(value.trim())||Number(value)!==result){
      setHint(adding?
        t('Add both digits and any carry. Enter the whole sum for this column.','Suma las dos cifras y lo que llevas. Escribe la suma completa de esta columna.'):
        t('Use the regrouped count above the crossed-out digit. Subtract in the highlighted column.','Usa la cantidad reagrupada sobre la cifra tachada. Resta en la columna resaltada.'));
      return;
    }
    setValue('');setHint('');
    if(!adding){setDifference([...difference,result]);return;}
    const next=[...sums,result];
    if(column>0){setSums(next);return;}
    const cents=Number([...difference].reverse().join(''));
    const restored=Number(next.map(n=>n%10).reverse().join(''));
    onSolve(t('Your sum brings you back to 32.00. The decimal points stay lined up.',
      'Tu suma te lleva de vuelta a 32.00. Los puntos decimales siguen alineados.'),
      [3200,...trades,cents,...next,restored,first!,1]);
  }
  return <div className={css.columns} data-columns-phase={!free?'listen':!aligned?'align':!calculating?'trade':adding?'sum':'difference'}>
    {beat===0?<div className={css.problem}>32 − 7.68 = ?</div>:
      free&&!aligned?<div className={css.problem}>32 − 7.68 <span>{es?'Escribe 32 con centésimos.':'Write 32 in hundredths.'}</span></div>:
      <Computation es={es} trades={trades} adding={adding} answers={answers} active={calculating?column:undefined}/>}
    {beat===1&&<p className={css.tip}>{t('One whole can become 10 tenths. One tenth can become 10 hundredths.',
      'Una unidad puede convertirse en 10 décimos. Un décimo puede convertirse en 10 centésimos.')}</p>}
    {free&&(!aligned?<div className={css.task}>
      <strong>{t('How can you write 32 to subtract 7.68?','¿Cómo puedes escribir 32 para restar 7.68?')}</strong>
      <div className={css.buttons}>{[0,1,2].map(i=><button key={i} type="button" data-c3-action={'align-'+i} onClick={()=>choose(i)}>{text[i]}</button>)}</div>
    </div>:!calculating?<div className={css.task}>
      <strong>{t('Trade one unit for ten of the next smaller place. Make every column ready to subtract.',
        'Cambia una unidad por diez de la posición siguiente a la derecha. Prepara cada columna para restar.')}</strong>
      <div className={css.buttons}>{[0,1,2].map(i=>
        <button type="button" data-c3-action={'trade-'+i} key={i} disabled={trades.includes(i)} onClick={()=>trade(i)}>
          {names(es)[i]} → {names(es)[i+1].toLowerCase()}
        </button>)}</div>
      {trades.length>0&&<><Steps trades={trades} es={es}/><button type="button" data-c3-action="undo" onClick={()=>{setTrades(trades.slice(0,-1));setHint('');}}>
        {t('Undo last trade','Deshacer el último cambio')}</button></>}
    </div>:<form className={css.task} onSubmit={event=>{event.preventDefault();check();}}>
      <label htmlFor={uid} className={css.label}>
        {names(es)[column]} · {adding?t('Add','Suma'):t('Subtract','Resta')}
        <b>{adding?diff[column]:top[column]} {adding?'+':'−'} {sub[column]}{carry?' + 1':''} = ?</b>
      </label>
      {adding&&<p className={css.tip}>{t('Include the carry. For 10 or more, type the entire sum.','Incluye lo que llevas. Si sumas 10 o más, escribe la suma completa.')}</p>}
      <div className={css.buttons}><input id={uid} inputMode="numeric" autoComplete="off" maxLength={2} data-c3-input={adding?'sum':'difference'}
        aria-invalid={Boolean(hint)} aria-describedby={hint?uid+'-hint':undefined} value={value}
        onChange={event=>{setValue(event.target.value);setHint('');}}/>
        <button type="submit" data-c3-action="check-column" disabled={!value.trim()}>{t('Check column','Comprobar columna')}</button>
      </div>
      {!adding&&<button type="button" data-c3-action="redo-trades" onClick={()=>{setDifference([]);setTrades([]);setValue('');setHint('');}}>
        {t('Regroup again','Volver a reagrupar')}</button>}
    </form>)}
    {hint&&<p id={uid+'-hint'} className={css.hint} data-c3-feedback="hint" role="status">{hint}</p>}
  </div>;
}

export function DecimalColumnsSketch({locale,drawing,code}:Props & {drawing:number[]}){
  if(!validDecimalColumns(drawing))return null;
  const es=locale==='es',order=drawing.slice(1,4),first=drawing[10],rulesFor=rules(es);
  return <div className={css.columns} data-c3-sketch={code}>
    <Steps trades={order} es={es}/>
    <div className={css.pair}>
      <Computation es={es} trades={order} adding={false} answers={[2,3,4,2]}/>
      <Computation es={es} trades={order} adding answers={drawing.slice(5,9)}/>
    </div>
    <p className={css.identity}>32.00 − 7.68 = 24.32 <span>24.32 + 7.68 = 32.00</span></p>
    <div className={css.explanation}>
      <div data-first-explanation={first}><b>{es?'Primera elección':'First choice'}</b> {rulesFor[first]}</div>
      <div data-final-explanation="1"><b>{es?'Razón final':'Final reasoning'}</b> {rulesFor[1]} {es?'Así se restan unidades del mismo valor.':'That keeps units of the same value together.'}</div>
    </div>
  </div>;
}

// Use exactly the learner’s entered first balance in the second calculation.
export function DecimalColumnsRetest({values,locale}:Props & {values:readonly (number|undefined)[]}){
  const es=locale==='es';
  const balance=(i:number)=>values[i]===undefined?'□.□□':money(values[i]);
  return <div className={css.money} data-ledger>
    {['−','+'].map((op,i)=><div key={op}>
      <b>{i?(es?'Después del depósito':'After the deposit'):(es?'Después de la compra':'After the purchase')}</b>
      <div className={css.written} data-balance={i}>
        <span>{i?balance(0):'23.00'}</span><span>{op} {i?'4.86':'8.57'}</span><strong>{balance(i)}</strong>
      </div>
    </div>)}
  </div>;
}

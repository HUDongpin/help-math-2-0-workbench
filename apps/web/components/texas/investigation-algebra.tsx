'use client';

import {useState} from 'react';
import styles from './investigation-algebra.module.css';

type Props = {code:string; locale:'en'|'es'};
const range = (n:number) => Array.from({length:n}, (_,i)=>i);
const signed = (n:number) => String(n).replace(/^-/, '−');

// These activities operate only on the objects moved by the learner. They
// neither read the table key nor write to the learner's submitted work.
function ZeroPairs({es}:{es:boolean}) {
  const [step,setStep] = useState(0);
  const pairs = Math.min(step,3);
  const removed = step - pairs;
  const move = step<3 ? (es?'Agregar un par de cero':'Add a zero pair') :
    step<6 ? (es?'Quitar una ficha +1':'Remove one +1') : (es?'Reiniciar':'Start over');
  return <div className={styles.tool} role="group" aria-label={es?'Fichas con signo':'Signed counters'}>
    <div className={styles.counters} aria-hidden="true">
      {range(7).map(i=><div key={i} className={i>=4 && i<4+pairs-removed ? styles.pair : undefined}>
        {i>=4 && i<4+pairs-removed && <span>+1</span>}
        {i<4+pairs && <span className={styles.negative}>−1</span>}
      </div>)}
    </div>
    <div className={styles.controls}>
      <strong role="status" aria-atomic="true">
        {es?'Positivas':'Positive'} {pairs-removed} · {es?'Negativas':'Negative'} {4+pairs}
      </strong>
      <button type="button" onClick={()=>setStep((step+1)%7)}>{move}</button>
      <button type="button" disabled={!step} onClick={()=>setStep(step-1)}>{es?'Deshacer':'Undo'}</button>
    </div>
  </div>;
}

function Bags({es}:{es:boolean}) {
  const [count,setCount] = useState(1);
  const [collect,setCollect] = useState(false);
  const variables = (n:number) => range(2*n).map(i=><span key={i} className={styles.variable}>x</span>);
  const units = (n:number) => range(3*n).map(i=><span key={i}>1</span>);
  return <div className={styles.tool} role="group" aria-label={es?'Fichas de álgebra':'Algebra tiles'}>
    <div className={styles.bags} aria-hidden="true">
      {collect ? <><div>{variables(count)}</div><div>{units(count)}</div></> :
        range(count).map(i=><div key={i}>{variables(1)}{units(1)}</div>)}
    </div>
    <div className={styles.controls}>
      <label>{es?'Bolsas':'Bags'} · {count}
        <input type="range" min={1} max={4} value={count} onChange={e=>setCount(Number(e.target.value))}/>
      </label>
      <button type="button" aria-pressed={collect} onClick={()=>setCollect(!collect)}>
        {es?'Agrupar fichas semejantes':'Collect like tiles'}
      </button>
      <strong role="status" aria-atomic="true">
        {count} × (2x + 3){collect && ' = '+(count*2)+'x + '+(count*3)}
      </strong>
    </div>
  </div>;
}

type Ray = {side:'left'|'right'; end:number};

// All labels use the same linear scale as the marks. A jump has a start
// and a destination. A student's solution ray extends past the scale.
function Axis({min,max,divisions,at,from,ray,closed}:{
  min:number;max:number;divisions:number;at:number;from?:number;ray?:Ray;closed?:boolean;
}) {
  const position = (n:number) => 100*(n-min)/(max-min);
  const other = ray ? (ray.side==='left'? -9:109) : position(from??at);
  const point = position(ray?.end??at);
  const leftward = ray ? ray.side==='left' : other>point;
  return <div className={styles.axis} aria-hidden="true">
    {range((max-min)*divisions+1).map(i=>{
      const n=min+i/divisions;
      return <div key={i} className={Number.isInteger(n)?styles.major:styles.minor}
        style={{left:position(n)+'%'}}>
        {Number.isInteger(n) && <span>{signed(n)}</span>}
      </div>;
    })}
    {other!==point && <div className={[styles.travel,leftward?styles.left:'',ray?styles.ray:''].join(' ')}
      style={{left:Math.min(point,other)+'%',width:Math.abs(other-point)+'%'}}/>}
    {from!==undefined && <div className={styles.origin} style={{left:other+'%'}}/>}
    <div className={ray&&!closed?styles.open:styles.dot} style={{left:point+'%'}}/>
    {ray && <div className={styles.probe} style={{left:position(at)+'%'}}/>}
  </div>;
}

function Jumps({code,locale}:Props) {
  const es=locale==='es', sensor=code==='7.3B', robot=code==='7.11B';
  const [path,setPath] = useState([sensor?-3.5:robot?9:-2.25]);
  const step=path.length-1, here=path[step];
  // Follow the same signed operations as the lab, one move at a time.
  const last=sensor?3:4;
  const next=robot ? {label:es?'Mover 2 a la izquierda':'Move 2 left',value:here-2} :
    sensor ? (step<2 ? {label:es?'Subir 0.75 m':'Rise 0.75 m',value:here+0.75} :
                       {label:es?'Bajar 0.5 m':'Drop 0.5 m',value:here-0.5}) : [
      {label:es?'Sumar 3/4':'Add 3/4',value:here+3/4},
      {label:es?'Multiplicar por −2':'Multiply by −2',value:here*(-2)},
      {label:es?'Dividir entre 3/2':'Divide by 3/2',value:here/(3/2)},
      {label:es?'Restar −0.5':'Subtract −0.5',value:here-(-0.5)},
    ][step];
  const label=sensor?'Sensor':robot?'Robot':(es?'Operaciones':'Operations');
  return <div className={styles.tool} role="group" aria-label={label}>
    <Axis min={sensor?-4:robot?0:-3} max={sensor?0:robot?10:4} divisions={robot?1:4}
      at={here} from={path[step-1]}/>
    <div className={styles.controls}>
      <strong role="status" aria-atomic="true">
        {label} · {step} / {last} · {step>0 && signed(path[step-1])+' → '}{signed(here)}{sensor?' m':''}
      </strong>
      <button type="button" onClick={()=>setPath(step===last?path.slice(0,1):[...path,next.value])}>
        {step===last ? (es?'Reiniciar':'Start over') : next.label}
      </button>
      <button type="button" disabled={!step} onClick={()=>setPath(path.slice(0,-1))}>{es?'Deshacer':'Undo'}</button>
    </div>
  </div>;
}

function Inequality({es}:{es:boolean}) {
  const [x,setX] = useState(0);
  const [ray,setRay] = useState<Ray>();
  const [closed,setClosed] = useState(false);
  const result=8-3*x;
  // The probe can move without shifting the student's proposed endpoint.
  const symbol=ray?.side==='left'?(closed?'≤':'<'):(closed?'≥':'>');
  const included=ray && (x===ray.end ? closed : ray.side==='left' ? x<ray.end : x>ray.end);
  const yes=es?'Sí':'Yes';
  return <div className={styles.tool} role="group" aria-label={es?'Prueba y grafica':'Test and graph'}>
    <div className={styles.controls}>
      <label>{es?'Prueba':'Test'} x = {signed(x)}
        <input type="range" min={-1} max={5} step={0.5} value={x} onChange={e=>setX(Number(e.target.value))}/>
      </label>
      <strong role="status" aria-atomic="true">
        8 − 3({signed(x)}) = {signed(result)} · {es?'¿Menor que 2?':'Less than 2?'} {result<2?yes:'No'}
      </strong>
    </div>
    <Axis min={-1} max={5} divisions={2} at={x} ray={ray} closed={closed}/>
    <div className={styles.controls}>
      <strong role="status" aria-atomic="true">{ray ?
        (es?'Tu gráfica':'Your graph')+' · x '+symbol+' '+signed(ray.end)+' · '+
          (es?'¿Incluye ':'Includes ')+signed(x)+'? '+(included?yes:'No') :
        (es?'Sombrea desde el punto':'Shade from the point')}</strong>
      <button type="button" onClick={()=>setRay({side:'left',end:x})}>
        {es?'Izquierda desde ':'Left from '}{signed(x)}
      </button>
      <button type="button" onClick={()=>setRay({side:'right',end:x})}>
        {es?'Derecha desde ':'Right from '}{signed(x)}
      </button>
      <button type="button" disabled={!ray} aria-pressed={closed} onClick={()=>setClosed(!closed)}>
        {es?'Incluir extremo':'Include endpoint'}
      </button>
    </div>
  </div>;
}

export const algebraExamples:string[]=['6.3C','6.7C','7.3A','7.3B','7.10B','7.11B'];

export function AlgebraFigure({code,locale}:Props) {
  const es=locale==='es';
  switch (code) {
    case '6.3C':return <ZeroPairs es={es}/>;
    case '6.7C':return <Bags es={es}/>;
    case '7.3A':case '7.3B':case '7.11B':return <Jumps key={code} code={code} locale={locale}/>;
    case '7.10B':return <Inequality es={es}/>;
    default:return null;
  }
}

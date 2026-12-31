'use client';

import {useState} from 'react';
import styles from './investigation.module.css';

export const groupExamples=['4.8A','4.8B','4.8C','5.4A','5.4E','5.4F','6.7A'];
const range=(n:number)=>Array.from({length:n},(_,j)=>j);

export function GroupFigure({code,locale}:{code:string;locale:'en'|'es'}){
  const [count,setCount]=useState(2);
  const [mark,setMark]=useState(0);
  const es=locale==='es';
  const t=(en:string,sp:string)=>es?sp:en;
  if(code==='5.4A'){
    const n=[16,13,1][mark],width=Math.min(n,count),remainder=n%width;
    return <div className={styles.arrange}>
      <div className={styles.choices}>
        {[16,13,1].map((v,k)=><button type="button" key={v} aria-pressed={k===mark} onClick={()=>{setMark(k);setCount(1);}}>
          {v} {v===1?t('tile','ficha'):t('tiles','fichas')}
        </button>)}
      </div>
      <div className={styles.tileGrid} style={{gridTemplateColumns:'repeat('+width+',1fr)'}}>
        {range(n).map(j=><b key={j} data-left={j>=n-remainder}/>)}
      </div>
      <label>{t('Tiles per row','Fichas por fila')} · {width}
        <input type="range" disabled={n===1} min={1} max={n} value={width} onChange={e=>setCount(Number(e.target.value))}/></label>
      <p aria-live="polite">{n===1?t('Only one width works. How many different factors does 1 have?',
        'Solo hay un ancho posible. ¿Cuántos factores distintos tiene el 1?'):
        remainder===0?t('All rows are full. Try another width.','Todas las filas están completas. Prueba otro ancho.'):
        t('The last row is incomplete.','La última fila está incompleta.')}</p>
    </div>;
  }
  if(code.startsWith('4.8')){
    const time=code==='4.8C',total=time?4:code==='4.8A'?2:9;
    return <div className={styles.arrange}>
      <label>{time?t('Laps','Vueltas'):t('Feet','Pies')} · {count}
        <input type="range" min={1} max={total} value={count} onChange={e=>setCount(Number(e.target.value))}/></label>
      <div className={styles.tape}>{range(count).map((k)=><b key={k}>{time?t('5 min','5 min'):t('12 in','12 pulg.')}</b>)}
        {time&&mark===1&&<b className={styles.rest}>10 min</b>}
      </div>
      {time?<button type="button" aria-pressed={mark===1} onClick={()=>setMark(1-mark)}>
        {mark?t('Remove break','Quitar descanso'):t('Include break','Incluir descanso')}</button>:
        <p>{t('Each section shows one foot. Count the equal groups of twelve.','Cada tramo mide un pie. Cuenta los grupos iguales de doce.')}</p>}
    </div>;
  }
  const pencils=code==='5.4E',powers=code==='6.7A';
  const layers=pencils?['(4 + 2)','[14 − (4 + 2)]','3 × [14 − (4 + 2)]']:
    powers?['2³','(2³ + 4)','108 ÷ (2³ + 4)']:['(8 − 5)','[3 + (8 − 5)]','72 ÷ [3 + (8 − 5)]','72 ÷ [3 + (8 − 5)] × 2'];
  const expression=layers.at(-1)!,part=layers[mark],start=expression.indexOf(part);
  return <div className={styles.arrange}>
    <div className={styles.choices}>{layers.map((s,k)=><button type="button" key={s} aria-pressed={k===mark} onClick={()=>setMark(k)}>{t('Group','Grupo')} {k+1}</button>)}</div>
    <strong className={styles.expression}>{expression.slice(0,start)}<mark>{part}</mark>{expression.slice(start+part.length)}</strong>
    {pencils&&<div className={styles.pencils}>{range(3).map(k=><span key={k} data-muted={mark<2&&k>0}>
      {range(14).map(j=><b key={j} data-tone={j<4?'red':j<6?'blue':'gold'} data-out={j<6&&mark>0}/>)}
    </span>)}</div>}
    <p>{t('What does the highlighted part represent?','¿Qué representa la parte resaltada?')}</p>
  </div>;
}

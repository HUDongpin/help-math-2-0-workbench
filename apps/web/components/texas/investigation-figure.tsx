'use client';

import {useState} from 'react';
import type {PilotStep} from '@/lib/texas-pilot';
import {hasPlot,InvestigationPlot} from './investigation-plot';
import {InvestigationGeometry,geometryExamples} from './investigation-geometry';
import {AlgebraFigure,algebraExamples} from './investigation-algebra';
import {GroupFigure,groupExamples} from './investigation-groups';
import {MoneyFigure,moneyExamples} from './investigation-money';
import styles from './investigation.module.css';
import models from './investigation-models.module.css';
import primary from './investigation-grade45.module.css';

type Value=number|undefined;
type FigureProps={step:PilotStep;values:Value[];locale:'en'|'es';beat:number;solved?:boolean;setField?:(i:number,s:string)=>void};
const range=(n:number)=>Array.from({length:n},(_,i)=>i);
const ink='#193c69',blue='#2358ba',teal='#087b78',gold='#e49323';

function Strips({rows,columns,actions}:{
  rows:[string,Value,number,number?][];
  columns:number;
  actions?:FigureProps['setField'];
}) {
  return <div className={styles.strips}>
    {rows.map(([label,count,parts,index],i)=>{
      const n=parts*columns;
      const filled=count!==undefined && Number.isInteger(count) && count>=0 && count<=n?count:0;
      return <div className={styles.stripRow} key={i}>
        <span>{label}</span>
        <div className={styles.stripsGroup} style={{gridTemplateColumns:'repeat('+columns+',minmax(0,1fr))'}}>
          {range(columns).map(k=><div className={styles.parts} key={k}>
            {range(parts).map(j=>{
              const at=k*parts+j+1;
              return index!==undefined&&actions?<button type="button" key={at} aria-label={label+' · '+at+' / '+parts}
                aria-pressed={at<=filled} onClick={()=>actions(index,String(at===filled?0:at))}/>:
                <span key={at} data-fill={at<=filled}/>;
            })}
          </div>)}
        </div>
      </div>;
    })}
  </div>;
}

function SplitTenths({values,locale}:Pick<FigureProps,'values'|'locale'>){
  const es=locale==='es';
  const rows=[[1,8],[3,values[0]],[values[1],2]];
  const valid=(n:Value):n is number=>n!==undefined&&Number.isInteger(n)&&n>=0&&n<=9;
  return <div className={styles.strips+' '+primary.tenths}>{rows.map(([a,b],j)=>{
    const missing=a===undefined||b===undefined;
    const bad=!missing&&(!valid(a)||!valid(b));
    const overlap=!missing&&!bad&&a+b>9;
    const label=(es?'Tira ':'Strip ')+(j+1);
    return <div key={j}>
      <div className={styles.stripRow}><span>{label}</span>
        <div className={styles.parts} role="img" aria-label={label+' · '+(a??'?')+(es?' azules, ':' blue, ')+(b??'?')+(es?' amarillos':' gold')}>
          {range(10).map(k=>{
            const left=valid(a)&&k<a,right=valid(b)&&k>=9-b&&k<9;
            return <span key={k} data-overlap={left&&right||undefined}
              style={{background:left&&right?undefined:left?blue:right?gold:undefined}}/>;
          })}
        </div>
      </div>
      <div role="status" className={primary.warning}>{bad?
        (es?'Usa un número entero de 0 a 9.':'Use a whole number from 0 to 9.'):
        overlap&&<>{a} + {b} = {a+b}. {es?'Los colores se superponen en la parte rayada. Ajusta las cantidades para cubrir 9 décimos.':
          'The colors overlap in the striped part. Adjust the counts to cover 9 tenths.'}</>}</div>
    </div>;
  })}</div>;
}

function DivideStrips({es}:{es:boolean}){
  return <div className={styles.strips}>
    <div className={styles.stripRow}>
      <span>¼ ÷ 2</span>
      <div className={primary.share}>
        <div role="img" aria-label={es?'Un entero con ocho partes iguales. El primer cuarto abarca dos partes, una por persona.':
          'One whole with eight equal parts. The first quarter spans two parts, one for each person.'}>
          <div className={primary.quarter}>¼</div>
          <div className={styles.parts}>{range(8).map(k=>
            <span key={k} style={{background:k===0?blue:k===1?gold:undefined}}/>)}</div>
        </div>
      </div>
    </div>
    <div className={styles.stripRow}>
      <span>2 ÷ ¼</span>
      <div className={primary.share} role="img" aria-label={es?'Dos enteros divididos en cuartos.':'Two wholes divided into fourths.'}>
        {range(2).map(i=><div className={styles.parts} key={i}>{range(4).map(k=><span key={k} data-fill/>)}</div>)}
      </div>
    </div>
    <small>{es?'Arriba, cada color muestra lo que recibe una persona. Abajo, cuenta los cuartos de los dos enteros.':
      'Above, each color shows one person’s share. Below, count the fourths in both wholes.'}</small>
  </div>;
}

// Measure in thousandths so 4.649 stays just to the left of 4.650 on the
// first scale. Separate the length marker above from the midpoint below.
function RoundingLines({es,checked}:{es:boolean;checked:boolean}){
  return <div className={primary.rounding}>{[[4600,4700],[4640,4650]].map(([lo,hi],j)=>{
    const left=lo/1000,right=hi/1000,mid=(lo+hi)/2000;
    const x=28+304*(4649-lo)/(hi-lo);
    const title=j?(es?'Redondea a los centésimos':'Round to the nearest hundredth'):
      (es?'Redondea a los décimos':'Round to the nearest tenth');
    const middle=es?'Punto medio':'Midpoint';
    return <figure key={lo}>
      <figcaption>{title}</figcaption>
      <svg viewBox="0 0 360 80" role="img" aria-label={left+(es?' a ':' to ')+right+
        (es?' en diez intervalos iguales. Medida marcada, 4.649 m.':' in ten equal intervals. Marked length, 4.649 m.')+
        (checked?' '+middle+' '+mid:'')} fill={ink} textAnchor="middle" fontSize={18}>
        <path d="M28 42H332" stroke={ink} strokeWidth={2}/>
        {range(11).map(k=><path key={k} d={'M'+(28+30.4*k)+(k%5?' 37v10':' 33v18')} stroke={ink} strokeWidth={1.5}/>)}
        <g fill={blue}>
          <text x={x} y="16">4.649 m</text><circle cx={x} cy={25} r={4}/>
          <path d={'M'+x+' 25V42'} stroke={blue} strokeWidth={2}/>
        </g>
        <text x={28} y="71">{left}</text><text x={332} y="71">{right}</text>
        <path d="M180 41l5 6-5 6-5-6Z" fill="#a34e0b"/>
        <text x={180} y="71" fill="#8a4208">{checked?mid:middle}</text>
      </svg>
    </figure>;
  })}</div>;
}

function Line({min,max,intervals,marks,scale=1}:{min:number;max:number;intervals:number;marks:Value[];scale?:number}){
  const x=(v:number)=>28+444*(v-min*scale)/((max-min)*scale);
  return <svg className={styles.line} aria-hidden="true" viewBox="0 0 500 75">
    <path d="M18 41h464" stroke={ink} strokeWidth="2"/>
    {range(intervals+1).map(k=>{
      const n=min+(max-min)*k/intervals;
      const long=k===0||k===intervals||n===0||k===intervals/2;
      return <g key={k} transform={'translate('+x(n*scale)+' 41)'}>
        <path d={long?'M0 -10v20':'M0 -6v12'} stroke={ink} strokeWidth={long?2:1}/>
        {long&&<text y="29" textAnchor="middle" fontSize="15" fill={ink}>{+n.toFixed(5)}</text>}
      </g>;
    })}
    {marks.map((v,j)=>v!==undefined&&v>=min*scale&&v<=max*scale?<g key={j} transform={'translate('+x(v)+' 41)'}>
      <circle r="6.5" stroke="white" strokeWidth="2" fill={[blue,teal,'#9b4692'][j%3]}/>
      <path d="M0 -7v-8" stroke={ink}/><text y="-19" fontSize="14" fill={ink} textAnchor="middle">{'ABCDEF'[j]}</text>
    </g>:null)}
  </svg>;
}

// The explanation asks which way the last ray points. Until that is answered,
// show each learner-entered boundary with a neutral tick, never a solution dot.
function SolutionLines({step,values,locale,solved}:Pick<FigureProps,'step'|'values'|'locale'|'solved'>){
  const es=locale==='es';
  const x=(n:number)=>170+24*n;
  const label=(n:number)=>String(n).replace('-', '−');
  return <div className={models.lines}>
    <strong>{solved?(es?'Conjuntos solución':'Solution sets'):
      (es?'Solo límites. Prueba cada valor en el enunciado original.':'Boundaries only. Test each value in the original statement.')}</strong>
    {step.board!.rows.slice(1).map((row,j)=>{
      const statement=row[0]![es?1:0], value=values[j];
      const left=statement.includes('<'),right=statement.includes('≥');
      const within=value!==undefined&&value>=-6&&value<=6;
      const description=solved?
        (left?(es?'Círculo abierto con rayo a la izquierda':'Open circle with a ray to the left'):
          right?(es?'Punto cerrado con rayo a la derecha':'Closed point with a ray to the right'):
            (es?'Un solo punto cerrado':'One closed point')):
        (es?'Límite marcado':'Marked boundary');
      return <div key={statement}>
        <b>{statement}{solved&&within&&<span>x {left?'<':right?'≥':'='} {label(value)}</span>}</b>
        <svg viewBox="0 0 340 48" role="img" aria-label={statement+'. '+(within?
          description+' · '+label(value):(es?'Recta de −6 a 6':'Number line from −6 to 6'))}>
          <path d="M9 16H331" stroke={ink} strokeWidth="1.5"/>
          {range(13).map(k=><g key={k} transform={'translate('+x(k-6)+' 16)'}>
            <path d="M0 -6V6" stroke={ink} strokeWidth="1.5"/>
            <text y="27" textAnchor="middle" fontSize="16" fill={ink}>{label(k-6)}</text>
          </g>)}
          {within&&(solved?<g>
            {(left||right)&&<>
              <path d={'M'+x(value)+' 16H'+(left?10:330)} stroke={teal} strokeWidth="5"/>
              <path d={left?'M2 16L16 7V25Z':'M338 16L324 7V25Z'} fill={teal}/>
            </>}
            <circle cx={x(value)} cy="16" r="6.5" stroke={teal} strokeWidth="3.5" fill={left?'white':teal}/>
          </g>:<path d={'M'+x(value)+' 4V27'} stroke="#a05107" strokeWidth="3.5"/>)}
        </svg>
      </div>;
    })}
  </div>;
}

function Grid({width,height,count}:{width?:number;height?:number;count?:number}){
  return <svg viewBox="0 0 100 100" aria-hidden="true">
    {range(100).map(n=>{
      const x=n%10, y=9-Math.floor(n/10);
      const col=x<(width??0),row=9-y<(height??0);
      const color=count!==undefined?(n<count?teal:'#e8eff7'):
        col&&row?teal:col?'#87bcf4':row?'#ffce7c':'#e8eff7';
      return <rect key={n} x={x*10} y={y*10} width="9.5" height="9.5" rx="1.4" fill={color}/>;
    })}
  </svg>;
}

function DotPlot({samples,low,high,unit}:{samples:number[];low:number;high:number;unit:string}){
  const depth=Math.max(...samples.map(n=>samples.filter(k=>k===n).length));
  const axis=depth*21+12;
  return <svg className={styles.line} role="img" aria-label={samples.join(', ')+' '+unit} viewBox={'0 0 490 '+(axis+34)}>
    <path d={'M17 '+axis+'h456'} stroke={ink} strokeWidth="2"/>
    {range(high-low+1).map(k=><g key={k} transform={'translate('+(25+k*440/(high-low))+' '+axis+')'}>
      <path d="M0 0v5" stroke={ink}/><text y="23" textAnchor="middle" fontSize="14" fill={ink}>{k+low}</text>
      {samples.filter(n=>n===k+low).map((_,i)=><circle key={i} r="8" cy={-13-21*i} fill={i?blue:teal}/>)}
    </g>)}
  </svg>;
}

// Digital trials are intentionally separate from the fixed record to analyze.
// A fresh trial never overwrites the graded responses or produces stars.
export function TrialTool({code,locale,triples=false}:{code:string;locale:'en'|'es';triples?:boolean}){
  const es=locale==='es',coins=code==='7.6B';
  const [size,setSize]=useState(coins?(triples?3:2):8);
  const [runs,setRuns]=useState<boolean[][]>([]);
  const limit=coins?(size===2?12:8):4;
  function draw(n:number) {
    const additions=range(n).map(()=>range(size).map(()=>Math.random()<0.5));
    setRuns(previous=>[...previous,...additions].slice(0,limit));
  }
  const wins=runs.filter(r=>r.every(Boolean)).length;
  const marks=coins?(es?'CS':'HT'):(es?'RA':'RB');
  return <section className={styles.trials} data-trials={code}>
    <h3>{coins?(es?'Monedas digitales':'Digital coins'):(es?'Bolsa de fichas':'Tile bag')}</h3>
    <p>{coins?(es?'Ganas con puras caras. C indica cara y S indica sello.':'All heads wins. H means heads and T means tails.'):
      (es?'Cinco rojas y cinco azules. Devuelve cada ficha antes de sacar otra.':'Five red and five blue. Replace each tile before drawing again.')}</p>
    {coins&&<label>{es?'Lanzamientos por intento':'Flips per trial'} <select value={size}
      onChange={e=>{setSize(Number(e.target.value));setRuns([]);}}><option>2</option><option>3</option></select></label>}
    <div className={styles.actions}>
      <button type="button" data-trial-one disabled={runs.length===limit} onClick={()=>draw(1)}>
        {coins?(es?'Lanzar':'Flip coins'):(es?'Sacar 8':'Draw 8')}</button>
      <button type="button" data-trial-all disabled={runs.length===limit} onClick={()=>draw(limit-runs.length)}>
        {es?'Completar la serie':'Finish the set'}</button>
      <button type="button" data-trial-clear onClick={()=>setRuns([])}>{es?'Reiniciar':'Reset'}</button>
    </div>
    <div role="status" data-trial-count={runs.length}>
      {runs.length} / {limit}{coins?' · '+(es?'Victorias':'Wins')+' '+wins:''}
    </div>
    <div className={styles.trialLog}>{runs.map((row,index)=><div key={index} data-trial-result={row.map(n=>marks[n?0:1]).join('')}>
      {row.map((n,j)=><span data-red={!coins&&n} key={j}>{marks[n?0:1]}</span>)}
      {coins?(row.every(Boolean)?'✓':''):<b>{row.filter(Boolean).length}/8 {es?'rojas':'red'}</b>}</div>)}</div>
  </section>;
}

export function InvestigationFigure({step,values:v,locale,beat,solved,setField}:FigureProps) {
  const es=locale==='es',code=step.codes[0],i=es?1:0;
  const t=(en:string,sp:string)=>es?sp:en;
  const labels=step.board!.fields.map(f=>f.label[i]);
  const picture=()=>{
    if(algebraExamples.includes(code))return <AlgebraFigure code={code} locale={locale}/>;
    if(groupExamples.includes(code))return <GroupFigure code={code} locale={locale}/>;
    if(moneyExamples.includes(code))return <MoneyFigure code={code} locale={locale}/>;
    if(geometryExamples.includes(code))return <InvestigationGeometry code={code} locale={locale} solved={solved}/>;
    if(hasPlot(code))return <InvestigationPlot step={step} values={v} locale={locale} tableChecked={!setField}/>;
    switch(code) {
      case '3.9A':return <Strips columns={1} actions={setField} rows={[[t('Ironing','Planchado'),v[0],12,0],[t('Total pay','Pago total'),v[1],12,1]]}/>;
      case '3.9B':return <Strips columns={1} rows={[[t('Families','Familias'),10,12],[t('Before','Antes'),12,12],[t('After','Después'),beat===0?undefined:6,12]]}/>;
      case '3.9C':return <Strips columns={1} actions={setField} rows={[[t('Puzzle','Rompecabezas'),10,10],[t('Left','Queda'),v[0],10,0],[t('Gap','Falta'),v[1],10,1]]}/>;
      case '3.9D':return <Strips columns={3} rows={[[t('Clay','Arcilla'),18,6],[t('Cash','Efectivo'),12,6],[t('Loan','Préstamo'),v[0],6],[t('Payment','Pago'),v[1],6]]}/>;
      case '3.9E':return <Strips columns={1} actions={setField} rows={[[t('Book','Libro'),v[0],12,0],[t('College','Universidad'),v[1],12,1]]}/>;
      case '3.9F':return <Strips columns={1} actions={setField} rows={[[t('Pay','Pago'),12,12],[t('After lunch','Tras comer'),v[0],12,0],[t('Savings','Ahorro'),v[1],12,1]]}/>;
      case '4.3A':return <Strips columns={3} rows={[[t('6 sixths','6 sextos'),6,6],[t('8 sixths','8 sextos'),8,6],[t('14 sixths','14 sextos'),14,6]]}/>;
      case '4.3B':return <SplitTenths values={v} locale={locale}/>;
      case '4.3C':return <Strips columns={1} actions={setField} rows={[['2/3',2,3],['?/6',v[0],6,0],['?/12',v[1],12,1]]}/>;
      case '4.3D':return <Strips columns={1} actions={setField} rows={[[t('Maya','Maya'),v[1],12,1],['Luis',v[3],12,3]]}/>;
      case '4.3E':return <Line min={0} max={2} intervals={12} scale={6} marks={[4,v[0],v[1]]}/>;
      case '4.3F':return <Line min={0} max={1} intervals={16} scale={16} marks={v}/>;
      case '4.9A':return <DotPlot samples={[12,14,14,19,20,20,23]} low={12} high={23} unit="cm"/>;
      case '4.9B':return <Strips columns={1} rows={[['½',2,4],['¾',3,4]]}/>;
      case '4.10D':return <Strips columns={3} rows={[[t('Spend','Gastar'),6,5],[t('Save','Ahorrar'),v[1],5],[t('Give','Donar'),v[2],5]]}/>;
      case '5.2B':return <Line min={8.6} max={8.63} intervals={30} marks={[8.62,8.602]}/>;
      case '5.2C':return <RoundingLines es={es} checked={!setField}/>;
      case '5.3D':return <>
        <div className={primary.pair+' '+primary.products}>{[[6,2],[5,7]].map(([x,y])=><figure key={x}>
          <Grid width={x} height={beat?y:0}/>
          <figcaption><span>{x} {t('columns','columnas')}</span> <span>× {y} {t('rows','filas')}</span>
            <b>{x/10} × {y/10}</b></figcaption>
        </figure>)}</div>
        <div className={primary.key}>
          <span><i style={{background:'#87bcf4'}}/>{t('Columns','Columnas')}</span>
          <span><i style={{background:'#ffce7c'}}/>{t('Rows','Filas')}</span>
          <span><i style={{background:teal}}/>{t('Shared cells','Cuadros comunes')}</span>
        </div>
      </>;
      case '5.3H':return <Strips columns={2} rows={[['5/6',v[0],12],['1/4',v[1],12],['+',v[2],12],['−',v[3],12]]}/>;
      case '5.3I':return <Strips columns={4} rows={[['1',2,3],['2',v[0],3],['4',v[3],3]]}/>;
      case '5.3J':return <DivideStrips es={es}/>;
      case '5.3L':return <Strips columns={3} rows={[['3 ÷ ⅛',24,8]]}/>;
      case '6.2E':return <Strips columns={2} rows={[['3 ÷ 4',3,4],['5 ÷ 4',v[0],4],['8 ÷ 4',v[2],4]]}/>;
      case '6.2B':return <Line min={-5} max={5} intervals={20} marks={[-3,2.5,-4.5,0]}/>;
      case '6.2C':return <Line min={-1} max={1} intervals={16} marks={[-.5,...v]}/>;
      case '6.4E':return <Strips columns={2} rows={[['5 / 20',5,10],['12 / 20',12,10],['17 / 20',17,10]]}/>;
      case '6.4F':return <div className={styles.grids}>{[1,10,25,75].map((n,j)=><figure key={n}><Grid count={n}/>
        <figcaption>{['1/100','1/10','1/4','3/4'][j]}</figcaption></figure>)}</div>;
      case '6.12B':return <DotPlot samples={[2,3,3,4,4,4,4,4,5,5,6]} low={2} high={6} unit={t('visitors','visitantes')}/>;
      case '6.12A':return <DotPlot samples={[8,10,10,12,14,14,16,18]} low={8} high={18} unit={t('points','puntos')}/>;
      case '5.9C':return <DotPlot samples={[1,1,1,1,2,2,2,4,4]} low={1} high={4} unit={t('laps','vueltas')}/>;
      case '6.9B':return <SolutionLines step={step} values={v} locale={locale} solved={solved}/>;
      case '7.6B':case '8.11C':return <TrialTool code={code} locale={locale}/>;
      case '7.6E':return <Strips columns={2} rows={[[t('Striped','Con rayas'),5,10],[t('Other','Otros'),v[1],10]]}/>;
      case '8.2D':return <Line min={-2.26} max={-2.18} intervals={8} marks={v}/>;
      default:return null;
    }
  };
  const figure=picture();
  if(!figure)return null;
  return <div className={styles.figure} data-visual={code}>
    {figure}
    {['4.3E','4.3F','6.2C','8.2D'].includes(code)&&<small>
      {(code==='4.3E'?[t('Start','Inicio'),...labels]:code==='6.2C'?['−0.5',...labels]:labels).map((l,k)=>'ABCDEF'[k]+' · '+l).join('   /   ')}
    </small>}
  </div>;
}

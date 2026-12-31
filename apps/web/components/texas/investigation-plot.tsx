'use client';

import {useState} from 'react';
import {investigationNumber,type PilotStep} from '@/lib/texas-pilot';
import styles from './investigation.module.css';

type Value=number|undefined;
type Plot={pairs:[number,number][];x:number;y:number;signed?:boolean;connect?:'line'|'shape'|'checked'|'prediction';tick?:number};
const two:[number,number][]=[[0,1],[0,2]],single:[number,number][]=[[0,1]];
const triangle:[number,number][]=[[1,2],[3,4]];
// Column numbers refer to the activity's table. Plot only the supplied numbers
// and the learner's own entries. Nothing is filled from the answer key.
const plots:Record<string,Plot>={
  '5.8A':{pairs:single,x:6,y:6,connect:'line'},'5.8B':{pairs:single,x:8,y:8},
  '5.8C':{pairs:single,x:6,y:16}, '5.4C':{pairs:two,x:5,y:9},
  '5.4D':{pairs:two,x:6,y:16},'5.9B':{pairs:single,x:7,y:5},
  '6.11':{pairs:[[3,4]],x:3,y:3,signed:true,tick:.5},
  '6.6A':{pairs:[[0,2]],x:8,y:60},'6.6B':{pairs:single,x:16,y:4},
  '6.4A':{pairs:two,x:3,y:7,tick:.5,connect:'checked'},'6.6C':{pairs:single,x:5,y:11,connect:'checked'},
  '6.5A':{pairs:[[1,2]],x:11,y:22},'7.7':{pairs:single,x:7,y:13,connect:'line'},
  '7.4A':{pairs:single,x:16,y:25},'7.4C':{pairs:single,x:9,y:40},
  '7.4E':{pairs:single,x:6,y:14},'6.14A':{pairs:two,x:9,y:8},
  '7.10A':{pairs:two,x:8,y:20},'7.10C':{pairs:two,x:8,y:34},
  '7.5A':{pairs:[[1,2]],x:16,y:24},
  '8.3B':{pairs:triangle,x:7,y:7,signed:true,connect:'shape'},
  '8.3C':{pairs:triangle,x:13,y:13,signed:true},
  '8.10A':{pairs:triangle,x:6,y:6,signed:true,connect:'shape'},
  '8.10C':{pairs:[[1,2]],x:4,y:4,signed:true},
  '8.4B':{pairs:single,x:60,y:20,connect:'line'},'8.5A':{pairs:single,x:5,y:11},
  '8.5E':{pairs:single,x:9,y:13},'8.4C':{pairs:single,x:9,y:35,connect:'line'},
  '8.5B':{pairs:single,x:5,y:24,connect:'line'},'8.5F':{pairs:two,x:6,y:16,connect:'line'},
  '8.5G':{pairs:single,x:5,y:6},'8.5H':{pairs:two,x:5,y:13},'8.5I':{pairs:single,x:9,y:18,connect:'line'},
  '8.8A':{pairs:two,x:7,y:20,connect:'line'},'8.8B':{pairs:two,x:7,y:30,connect:'line'},
  '8.9':{pairs:two,x:5,y:12,connect:'line'},'8.11A':{pairs:single,x:30,y:10},
  '8.5C':{pairs:two,x:5,y:11},'8.5D':{pairs:two,x:6,y:28,connect:'prediction'}
};
export function InvestigationPlot({step,values,locale,tableChecked=false}:{
  step:PilotStep;values:Value[];locale:'en'|'es';tableChecked?:boolean;
}){
  const [hide,setHide]=useState<number|null>(null);
  const [showHalf,setShowHalf]=useState(false);
  const [firstTen,setFirstTen]=useState(false);
  const code=step.codes[0],config=plots[code];
  if(!config)return null;
  const {pairs,signed,connect,tick}=config;
  const es=locale==='es',i=es?1:0;
  const [head,...table]=step.board!.rows;
  // On the full hour scale, the one-minute point nearly touches the origin.
  const zoomed=code==='8.4B'&&tableChecked&&firstTen;
  const rows=zoomed?table.slice(0,3):table;
  const xMax=zoomed?10:config.x,yMax=zoomed?3:config.y;
  const numbers=rows.map((r,k)=>r.map((text,j)=>text?investigationNumber(text[0]):
    values[rows.slice(0,k).flat().concat(r.slice(0,j)).filter(t=>t===null).length]));
  const xMin=signed?-xMax:0,yMin=signed?-yMax:0;
  const largeTicks=['6.4A','6.6C','8.4B','8.5C','8.5D','8.5G','8.9'].includes(code);
  const size=(signed||xMax===yMax)?248:largeTicks?276:394;
  const tickSize=largeTicks?15:13;
  const x=(v:number)=>36+(v-xMin)*size/(xMax-xMin), y=(v:number)=>268-(v-yMin)*248/(yMax-yMin);
  const axis=(min:number,max:number)=>{
    const delta=tick??(max<=10?1:max<=20?2:max<45?5:10);
    const result:number[]=[];
    for(let v=Math.ceil(min/delta)*delta;v<=max;v+=delta)result.push(v);
    return result;
  };
  const series=pairs.map(([a,b])=>numbers.map(r=>[r[a],r[b]]).filter((p):p is [number,number]=>p[0]!==undefined&&p[1]!==undefined));
  const within=([u,v]:number[])=>u>=xMin&&u<=xMax&&v>=yMin&&v<=yMax;
  const colors=['#134eb9','#b14416'];
  // Keep observations as dots. Only the second series in 8.5D is a model.
  const drawLine=(k:number)=>connect==='line'||connect==='shape'||
    (tableChecked&&(connect==='checked'||(connect==='prediction'&&k===1)));
  const pump=code==='6.6C'&&tableChecked;
  return <figure className={styles.plot} data-plot-board={step.codes[0]}>
    <svg viewBox={'0 0 '+(size+70)+' 304'} aria-hidden="true">
      {axis(xMin,xMax).map(n=><g key={n}>
        <path d={'M'+x(n)+' 20v248'} stroke={n===0?'#42617e':'#cddced'} strokeWidth={n===0?2:1}/>
        {(xMax<=10||!signed||n%4===0)&&<text fill="#244264" x={x(n)} y={287} fontSize={tickSize} textAnchor="middle">{n}</text>}
      </g>)}
      {axis(yMin,yMax).map(n=><g key={n}>
        <path d={'M36 '+y(n)+'h'+size} stroke={n===0?'#42617e':'#cddced'} strokeWidth={n===0?2:1}/>
        {(yMax<=10||!signed||n%4===0)&&<text fill="#244264" x={29} y={y(n)+4} fontSize={tickSize} textAnchor="end">{n}</text>}
      </g>)}
      <g fontWeight="bold" fill="#153967" fontSize={14}>
        <text x={x(0)} y="14" textAnchor="middle">y</text>
        <text x={x(xMax)+8} y={y(0)+4}>x</text></g>
      {series.map((points,k)=>hide!==k&&<g key={k} stroke={colors[k]} fill={colors[k]}>
        {drawLine(k)&&points.length===rows.length&&points.every(within)&&
          <path data-plot-line={k} d={points.map(([xx,yy],j)=>(j===0?'M':'L')+x(xx)+' '+y(yy)).join(' ')+(connect==='shape'?'Z':'')}
            strokeWidth="2.25" fillOpacity={connect==='shape'?.09:0} strokeDasharray={k?'7 4':undefined}/>}
        {points.filter(within).map(([xx,yy],j)=><circle key={j} data-investigation-point={xx+','+yy}
          cx={x(xx)} cy={y(yy)} r={code==='8.4B'&&!zoomed&&xx<=1?2.5:k?4:6.5} stroke="white" strokeWidth={1.4}/>)}
      </g>)}
      {pump&&showHalf&&<g stroke="#075b50" strokeWidth={2}>
        <path d={`M${x(0)} ${y(1.25)} H${x(.5)} V${y(0)}`} strokeDasharray="4 3" fill="none"/>
        <circle cx={x(.5)} cy={y(1.25)} r="7" fill="#ffda73"/>
      </g>}
    </svg>
    <figcaption>
      <strong>{es?'Puntos de tu tabla':'Points from your table'}</strong>
      {pairs.map(([a,b],k)=><div key={k}>
        {pairs.length>1?<button type="button" aria-pressed={hide!==k} style={{color:colors[k]}}
          onClick={()=>setHide(hide===k?null:k)}>{head[a]![i]} · {head[b]![i]}
          {code==='6.4A'&&tableChecked&&(k?(es?' · discontinua':' · dashed'):(es?' · continua':' · solid'))}</button>:
          <b>{head[a]![i]} · {head[b]![i]}</b>}
        <span>{series[k].map(p=>'('+p.join(', ')+')').join('  ')||'—'}</span>
      </div>)}
      {pump&&<div>
        <span>{es?'Predice cuántos litros hay al medio minuto.':'Predict the volume after half a minute.'}</span>
        <button type="button" data-half-minute="" aria-expanded={showHalf} onClick={()=>setShowHalf(!showHalf)}>
          {showHalf?(es?'Ocultar el punto':'Hide the point'):(es?'Ver el punto en 0.5 min':'Show the point at 0.5 min')}</button>
        {showHalf&&<b role="status">0.5 min · 1.25 L</b>}
      </div>}
      {code==='8.4B'&&<div>
        <span>{es?'En la gráfica de 60 minutos, cada intervalo horizontal representa 10 min.':
          'On the full 60-minute graph, each horizontal interval represents 10 min.'}</span>
        {zoomed&&<strong>{es?'En esta ampliación, cada intervalo representa 1 min.':
          'In this close-up, each interval represents 1 min.'}</strong>}
        {tableChecked&&<button type="button" data-first-ten="" onClick={()=>setFirstTen(!firstTen)}>
          {zoomed?(es?'Ver los 60 minutos':'Show all 60 minutes'):
            (es?'Ampliar los primeros 10 minutos':'Zoom in on the first 10 minutes')}</button>}
      </div>}
      {code==='8.5D'&&<span>{tableChecked?
        (es?'La línea discontinua une las predicciones. Los puntos azules son las observaciones.':
          'The dashed line joins the predictions. Blue dots show the observations.'):
        (es?'Traza y = 3x + 10 en papel. Comprueba la tabla para ver la recta en la gráfica.':
          'Draw y = 3x + 10 on paper. Check the table to see the line on the graph.')}</span>}
      {series.flat().some(p=>!within(p))&&<p role="status">{es?'Hay puntos fuera de la cuadrícula. Revisa los valores.':'Some points fall outside the grid. Check the values.'}</p>}
    </figcaption>
  </figure>;
}

export const hasPlot=(code:string)=>Object.hasOwn(plots,code);

'use client';

import {ClockFace,GraduatedTools} from './time-data-figures';
import css from './time-data.module.css';

type Values=readonly (number|undefined)[];
type Choose=(index:number,value:string)=>void;
type Props={code:string;locale:'en'|'es';values:Values;choose?:Choose};
const colors=['#bd4739','#265eaa','#138064'];
const fruits=['apple','pear','orange'];
const ballots=[0,1,2,1,0,0,2,0,1,0,0,1];

function TimeCheck({values,es}:{values:Values;es:boolean}){
  const labels=es?['Salida','Inicio de la parada','Fin de la parada']:['Departure','Stop begins','Stop ends'];
  return <div className={css.times} data-independent-clocks>
    {labels.map((name,i)=>{
      const h=i===0?8:values[2*i-2],m=i===0?50:values[2*i-1];
      const shown=h!==undefined&&m!==undefined?h+':'+String(m).padStart(2,'0'):'—';
      return <div key={name}>
        <b>{name}</b>
        <ClockFace hour={h} minute={m} label={name+' · '+(shown==='—'?(es?'Sin marcar':'Blank'):shown)}/>
        <span data-readback={i}>{shown}</span>
      </div>;
    })}
  </div>;
}

function Cooler({es}:{es:boolean}){
  return <div className={css.cooler} role="img" data-cooler
    aria-label={es?'Capacidad de ocho litros. Ahora contiene tres. Cuando está lleno pesa diecinueve libras.':
      'Capacity of eight liters. Three liters inside now. Weight when full is nineteen pounds.'}>
    {['current','full'].map((id,i)=><div key={id}>
      <svg viewBox="0 0 175 172" aria-hidden="true">
        <path d="M23 28Q23 17 35 17H103Q115 17 115 28V133H23Z" fill="#e4f2ff" stroke="#193e69" strokeWidth="2.4"/>
        <rect x="25" y={i?32:92} width="88" height={i?96:36} fill="#71d2eb"/>
        <path d="M37 92H115M37 32H115" stroke="#1c6595" strokeWidth="2" strokeDasharray="5 4"/>
        <rect x={17} y={8} width={104} height={16} rx={6} fill="#275c92"/>
        <path d="M114 117h19v12" fill="none" stroke="#275c92" strokeWidth="8" strokeLinecap="round"/>
        <rect x="17" y="131" width="104" height="10" rx="4" fill="#193e69"/>
        <g fill="#173758" fontSize="17" fontWeight="700">
          <text x="124" y="38">8 L</text>
          {i?<text x="69" y="164" textAnchor="middle">19 lb</text>:<text x="124" y="98">3 L</text>}
        </g>
      </svg>
      <strong>{i?(es?'Lleno':'When full'):(es?'Ahora':'Now')}</strong>
    </div>)}
  </div>;
}

// The bars retain the student's counts, even if a typed count falls between
// scale ticks or outside the chart. Do not round, prefill or correct a response.
function FruitCheck({es,values,choose}:{es:boolean;values:Values;choose?:Choose}){
  const names=es?['Manzana','Pera','Naranja']:['Apple','Pear','Orange'];
  const unit=es?'votos':'votes';
  const instructions=es?'Arrastra las barras o escribe los votos abajo. Dibuja la pictografía en papel.':
    'Drag the bars or enter the votes below. Draw the picture graph on paper.';
  const max=12;
  return <>
    <div className={css.ballots} aria-label={es?'Votos en orden':'Votes in order'} role="list" data-fruit-votes>
      {ballots.map((k,i)=><div role="listitem" key={i} data-fruit={fruits[k]}>
        <svg aria-hidden="true" viewBox="0 0 30 32">
          {k===0?<path d="M15 8C-3-2-1 31 11 29L15 28L19 29C31 31 33-2 15 8" fill="#c34936"/>:
            k===1?<path d="M11 10C11 4 19 4 19 10C20 16 27 18 26 24C24 34 6 33 4 24C3 18 10 16 11 10" fill="#60862f"/>:
              <circle cx="15" cy="18" r="12" fill="#e68622"/>}
          <path d="M15 9Q11 1 24 1Q23 8 15 7" fill="#12674f"/>
          <path d="M8 17L10 14" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" opacity=".85"/>
        </svg><span>{names[k]}</span>
      </div>)}
    </div>
    {(choose||values.length>0)&&<div className={css.fruitChart} data-independent-bars>
      <div className={css.barTitle}>{choose?instructions:(es?'Votos registrados':'Recorded votes')}</div>
      {fruits.map((id,i)=>{
        const value=values[i],inside=value!==undefined&&value<=max;
        const label=names[i]+(es?' · votos':' · votes');
        const caption=value===undefined?(es?'Sin marcar':'Blank'):value+' '+unit;
        return <div key={id} className={css.barRow}>
          <span>{names[i]}</span>
          <div className={css.track} data-answer-bar={id} data-votes={value??'blank'}>
            <div className={css.fill} style={{width:inside?100*value/max+'%':'0%',backgroundColor:colors[i]}}/>
            {choose&&<input id={'retake-'+id} type="range" aria-label={label} aria-valuetext={caption}
              data-retest-bar={id} min={0} max={max} step={1} value={inside?value:0}
              onChange={event=>choose(i,event.currentTarget.value)} onKeyDown={event=>{
                // Native arrows should change only the selected bar. Zero
                // must be an explicit choice even when starting at the origin.
                if(['ArrowLeft','ArrowRight','Home','End','ArrowUp','ArrowDown'].includes(event.key)){
                  event.stopPropagation();event.preventDefault();
                  const forward=event.key==='ArrowRight'||event.key==='ArrowUp';
                  const n=inside?value:0;
                  const target=event.key==='Home'?0:event.key==='End'?max:forward?
                    Math.min(max,2*Math.floor(n/2)+2):Math.max(0,2*Math.ceil(n/2)-2);
                  choose(i,String(target));
                }
              }}/>}
          </div>
          <strong>{value??'—'}</strong>
        </div>;
      })}
      <div className={css.barRow} aria-hidden="true">
        <span>{unit}</span>
        <div className={css.labels}>{Array.from({length:7},(_,n)=>
          <span key={n} style={{left:n*100/6+'%'}}>{n*2}</span>)}</div>
      </div>
    </div>}
  </>;
}

function ShellChart({es}:{es:boolean}){
  const names=es?['Rojo','Azul','Verde']:['Red','Blue','Green'];
  return <svg className={css.shellChart} viewBox="0 0 480 237" role="img" data-shell-graph
    aria-label={es?'Conchas. Cada intervalo representa tres. Rojo tiene cuatro intervalos, Azul tres y Verde dos.':
      'Shells. Each interval means three shells. Red has four intervals, Blue three and Green two.'}>
    <g fill="#173560" fontWeight="690" fontSize="19">
      <text x="270" y="24" textAnchor="middle">{es?'Conchas por equipo':'Shells by team'}</text>
      {[0,1,2,3,4,5].map(n=><g key={n}>
        <path d={'M'+(105+66*n)+' 38V194'} stroke={n?'#b7cce4':'#214b83'} strokeWidth={n?1.6:2.5}/>
        <text textAnchor="middle" x={105+66*n} y={222}>{n*3}</text>
      </g>)}
      {[4,3,2].map((v,i)=><g key={i}>
        <text x="90" y={70+i*51} textAnchor="end">{names[i]}</text>
        <rect x={105} y={47+i*51} width={66*v} height={33} rx="3"
          fill={colors[i]} data-shell-bar={i}/>
      </g>)}
      <path d="M105 194H435" stroke="#214b83" strokeWidth="2.5"/>
    </g>
  </svg>;
}

export function TimeDataRetest({code,locale,values,choose}:Props){
  const es=locale==='es';
  return <div className={css.retest} lang={locale} data-time-data-retest={code}>
    {code==='3.7C'?<TimeCheck es={es} values={values}/>:
      code==='3.7D'?<Cooler es={es}/>:
      code==='3.7E'?<GraduatedTools es={es} mode="independent"/>:
      code==='3.8A'?<FruitCheck es={es} values={values} choose={choose}/>:<ShellChart es={es}/>}
  </div>;
}

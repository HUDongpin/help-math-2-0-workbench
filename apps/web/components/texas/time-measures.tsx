'use client';

import {useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode} from 'react';
import {Lightbulb} from 'lucide-react';
import {validTimeMeasures} from '@/lib/texas-time-measures';
import styles from './time-measures.module.css';

type Locale='en'|'es';
type Translate=(en:string,es:string)=>string;
type LabProps={
  code:string;
  beat:number;
  locale:Locale;
  onSolve:(localizedMessage:string,drawing:number[])=>void;
};
type Scene=Pick<LabProps,'beat'|'onSolve'> & {t:Translate;hint:(text:string)=>void};
type SketchProps={code:string;drawing:number[];locale:Locale};
const translator=(locale:Locale):Translate=>(en,es)=>locale==='es'?es:en;
const indices=(n:number)=>Array.from({length:n},(_,i)=>i);

function Action({id,children,pick,disabled,selected}:{
  id:string;children:ReactNode;pick:()=>void;disabled?:boolean;selected?:boolean;
}){
  return <button type="button" className={styles.action} data-c2-action={id} aria-pressed={selected}
    disabled={disabled} onClick={pick}>{children}</button>;
}

function Task({prompt,children}:{prompt:string;children:ReactNode}){
  return <div className={styles.task} role="group" aria-label={prompt}>
    <strong aria-live="polite">{prompt}</strong>
    <div className={styles.choices}>{children}</div>
  </div>;
}

const startTime=9*60+45;
const paintEnd=startTime+25;
const cleanEnd=paintEnd+15;
const minTime=9*60, maxTime=11*60;
const constrain=(value:number)=>Math.max(minTime,Math.min(maxTime,value));
const time=(minutes:number)=>Math.floor(minutes/60)+':'+String(minutes%60).padStart(2,'0');
const timeAM=(minutes:number,t:Translate)=>time(minutes)+t(' a.m.',' a. m.');
const degrees=(a:number)=>Math.PI*a/180;
function dialPoint(angle:number,radius:number):[number,number]{
  return [160+radius*Math.sin(degrees(angle)),160-radius*Math.cos(degrees(angle))];
}

// Unwrap the pointer's angular motion at twelve. Counting crossed minute
// marks preserves the hour on both forward and backward turns.
function Clock({t,minute,move}:{t:Translate;minute:number;move?:(n:number)=>void}){
  const drag=useRef<{id:number;previous:number;value:number}|null>(null);
  const minuteDegrees=(minute%60)*6;
  const hourDegrees=(minute%720)/2;
  const [mx,my]=dialPoint(minuteDegrees,109),[hx,hy]=dialPoint(hourDegrees,68);
  function position(event:PointerEvent<SVGGElement>){
    const matrix=event.currentTarget.ownerSVGElement?.getScreenCTM();
    if(!matrix)return;
    const p=new DOMPoint(event.clientX,event.clientY).matrixTransform(matrix.inverse());
    if(Math.hypot(p.x-160,p.y-160)<32)return;
    return (Math.atan2(p.x-160,160-p.y)*30/Math.PI+60)%60;
  }
  function down(event:PointerEvent<SVGGElement>){
    if(!move||!event.isPrimary||event.button!==0)return;
    const previous=position(event);
    if(previous===undefined)return;
    event.currentTarget.setPointerCapture(event.pointerId);
    event.currentTarget.focus({preventScroll:true});
    drag.current={id:event.pointerId,previous,value:minute};
  }
  function follow(event:PointerEvent<SVGGElement>){
    const state=drag.current;
    if(!state||!move||state.id!==event.pointerId)return;
    const next=position(event);
    if(next===undefined)return;
    const delta=(next-state.previous+90)%60-30;
    state.value=constrain(state.value+delta);
    state.previous=next;
    move(Math.round(state.value));
  }
  function key(event:KeyboardEvent<SVGGElement>){
    const keys:Record<string,number>={
      ArrowLeft:minute-1,ArrowRight:minute+1,ArrowDown:minute-1,ArrowUp:minute+1,
      PageDown:minute-5,PageUp:minute+5,Home:minTime,End:maxTime,
    };
    if(!move||!Object.hasOwn(keys,event.key))return;
    event.preventDefault();event.stopPropagation();move(constrain(keys[event.key]));
  }
  return <svg className={styles.clock} viewBox="-31 -31 382 382" data-time-clock data-clock-minutes={minute}
    role={move?'group':'img'} aria-label={t('Analog clock, ','Reloj de manecillas, ')+timeAM(minute,t)}>
    <circle cx="160" cy="160" r="187" fill="#dceafb" stroke="#a6c5ed" strokeWidth="2"/>
    <circle cx="160" cy="160" r="177" fill="white" stroke="#284d82" strokeWidth="5"/>
    {indices(60).map(i=>{
      const [x,y]=dialPoint(6*i,169),[u,v]=dialPoint(6*i,i%5?163:155);
      return <line key={i} data-clock-tick={i} x1={x} y1={y} x2={u} y2={v}
        stroke={i%5?'#839bb7':'#244979'} strokeWidth={i%5?1.7:3.5} strokeLinecap="round"/>;
    })}
    {indices(12).map(i=>{
      const [x,y]=dialPoint(30*i,138);
      return <text key={i} x={x} y={y+8} textAnchor="middle" fontSize="24" fontWeight="720" fill="#183d73">{i||12}</text>;
    })}
    <line x1="160" y1="160" x2={hx} y2={hy} data-hour-hand={hourDegrees} stroke="#193a65" strokeWidth="11" strokeLinecap="round"/>
    <line x1="160" y1="160" x2={mx} y2={my} data-minute-hand={minuteDegrees} stroke="#007265" strokeWidth="6" strokeLinecap="round"/>
    <circle cx="160" cy="160" r="8" stroke="white" strokeWidth="2.5" fill="#193a65"/>
    {move&&<g role="slider" data-minute-handle tabIndex={0} transform={'translate('+mx+' '+my+')'} className={styles.handle}
      aria-label={t('Minute hand. Arrow keys move one minute. Page Up and Page Down move five.',
        'Minutero. Usa las flechas para un minuto y Re Pág o Av Pág para cinco.')}
      aria-valuenow={minute} aria-valuetext={timeAM(minute,t)} aria-valuemin={minTime} aria-valuemax={maxTime}
      onPointerDown={down} onPointerMove={follow} onPointerUp={event=>{follow(event);drag.current=null;}}
      onPointerCancel={()=>{drag.current=null;}} onLostPointerCapture={()=>{drag.current=null;}} onKeyDown={key}>
      <circle r="31" fill="transparent"/>
      <circle r="13" stroke="#0c615b" strokeWidth="2.5" fill="white"/>
      <circle r="8" fill="#ffca4f" stroke="#865000" strokeWidth="1.6"/>
    </g>}
  </svg>;
}

function Timeline({t,count,back,preview=false}:{t:Translate;count:number;back?:number;preview?:boolean}){
  const end=10*60+25;
  const x=(minute:number)=>45+(minute-startTime)*11;
  const jump=(from:number,to:number,color:string)=>{
    const left=x(from),right=x(to);
    return <g key={to} data-time-jump={to-from}>
      <path d={'M'+left+' 60Q'+((left+right)/2)+' 3 '+right+' 60l-13-1m13 1-7-12'}
        stroke={color} strokeWidth="3.4" strokeLinecap="round" fill="none" className={styles.arc}/>
      <text x={(left+right)/2} y="23" textAnchor="middle" fontSize="21" fontWeight="700" fill={color}>+{to-from} min</text>
    </g>;
  };
  const labels=[startTime,paintEnd,cleanEnd];
  return <svg className={styles.timeline} viewBox={'0 0 530 '+(back?165:113)} role="img"
    data-time-line data-jump-count={count} aria-label={t('Time line: ','Línea de tiempo: ')+labels.slice(0,count+1).map(time).join(' → ')+
      (back?t('. Check backward to ','. Comprueba hacia atrás hasta ')+time(back):'')}>
    {count>0&&jump(startTime,paintEnd,'#1e549f')}
    {(count>1||preview)&&jump(paintEnd,cleanEnd,'#007367')}
    <line x1={x(startTime)} x2={x(end)} y1="68" y2="68" stroke="#446184" strokeWidth="3"/>
    {indices(9).map(k=><line key={k} x1={x(startTime+5*k)} x2={x(startTime+5*k)} y1="61" y2="76" stroke="#446184" strokeWidth="2.5"/>)}
    <text x={x(600)} y="100" textAnchor="middle" fontSize="19" fill="#526983">10:00</text>
    {labels.map((n,k)=><g key={n} data-time-pin={n}>
      <circle cx={x(n)} cy="68" r="7" stroke="white" strokeWidth="2" fill={k<=count?'#154785':'#9aaeca'}/>
      <text x={x(n)} y="101" textAnchor="middle" fontSize="22" fontWeight="720" fill="#143c6b">{k<=count?time(n):'?'}</text>
    </g>)}
    {back&&<g data-time-reverse={end-back}>
      <path d={'M485 111Q'+((485+x(back))/2)+' 151 '+x(back)+' 111l7 10m-7-10 13-1'}
        stroke="#90500c" strokeWidth="3" strokeLinecap="round" fill="none"/>
      <text x={(485+x(back))/2} y="157" textAnchor="middle" fontSize="21" fill="#854400" fontWeight="700">−{end-back} min</text>
    </g>}
  </svg>;
}

function reasonText(t:Translate,id:number){
  return id===1?t('The minute hand passed 12, so the hour changed.',
    'El minutero pasó por el 12, así que cambió la hora.')
    :t('The hour stays at 9 until 60 minutes of art have passed.',
      'Siguen siendo las 9 hasta que pasen 60 minutos de clase.');
}

function Elapsed({t,beat,hint,onSolve}:Scene){
  const [minute,setMinute]=useState(startTime);
  const [marks,setMarks]=useState<number[]>([startTime]);
  const [all,setAll]=useState(false);
  const [first,setFirst]=useState<number>();
  const phase=marks.length-1;
  const moving=beat===2&&phase<3;
  const target=[paintEnd,cleanEnd,all?startTime:paintEnd][phase];
  function move(to:number){hint('');setMinute(constrain(to));}
  function confirm(){
    if(minute!==target){
      if(phase===0)hint(t('It takes 15 minutes to reach 10:00. How much of the 25 minutes remains?',
        'Faltan 15 minutos para las 10:00. ¿Cuántos de los 25 minutos quedan?'));
      else if(phase===1)hint(t('Start at 10:10 and count forward three groups of five minutes.',
        'Empieza a las 10:10 y avanza tres grupos de cinco minutos.'));
      else hint(all?t('Go back from 10:25. Undo 15 minutes, then 25 more.',
        'Retrocede desde las 10:25. Resta 15 minutos y luego 25 más.')
        :t('Turn back from 10:25 by 15 minutes.', 'Retrocede 15 minutos desde las 10:25.'));
      return;
    }
    hint('');setMarks([...marks,minute]);
  }
  return <>
    <div className={styles.clockWork}>
      <Clock t={t} minute={beat===1?paintEnd:minute} move={moving?move:undefined}/>
      <div className={styles.readings}>
        <output data-clock-time aria-live="polite">{timeAM(beat===1?paintEnd:minute,t)}</output>
        <div className={styles.events}>
          <span>{t('Art begins','Inicio de arte')} <b>9:45</b></span>
          {beat>0&&<span>{t('Painting','Pintura')} <b>+25 min</b></span>}
          {beat>0&&<span>{t('Cleanup','Limpieza')} <b>+15 min</b></span>}
        </div>
        {moving&&<>
          <div className={styles.nudges}>
            {[-5,-1,1,5].map(n=><Action key={n} id={(n>0?'plus':'minus')+Math.abs(n)}
              disabled={minute+n<minTime||minute+n>maxTime} pick={()=>move(minute+n)}>
              {(n>0?'+':'−')+Math.abs(n)}
            </Action>)}
          </div>
          <small>{t('Drag the gold dot or use the buttons to move by minutes.',
            'Arrastra el punto dorado o usa los botones para avanzar o retroceder minutos.')}</small>
        </>}
      </div>
    </div>
    <Timeline t={t} count={beat===1?1:Math.min(2,phase)} back={marks[3]} preview={beat===1}/>
    {moving&&<>
      {phase===2&&<div className={styles.choices}>
        <Action id="reverse-clean" selected={!all} pick={()=>{setAll(false);move(cleanEnd);}}>
          {t('Undo cleanup','Deshacer la limpieza')} · −15 min
        </Action>
        <Action id="reverse-all" selected={all} pick={()=>{setAll(true);move(cleanEnd);}}>
          {t('Undo both','Deshacer ambas')} · −40 min
        </Action>
      </div>}
      <Task prompt={phase===0?t('Move ahead 25 minutes to the end of painting.',
        'Avanza 25 minutos hasta el final de la pintura.'):phase===1?
        t('Add 15 minutes for cleanup.', 'Añade 15 minutos para la limpieza.'):
        all?t('Go back 40 minutes. When did art begin?', 'Retrocede 40 minutos. ¿Cuándo empezó la clase?'):
          t('Go back 15 minutes. When did painting end?', 'Retrocede 15 minutos. ¿Cuándo terminó la pintura?')}>
        <Action id={['paint','clean','reverse'][phase]} pick={confirm}>
          {phase===2?t('Check subtraction','Comprobar la resta'):t('Mark time','Marcar hora')}
        </Action>
      </Task>
    </>}
    {beat===2&&phase===3&&<Task prompt={t('Why did the hour change while you painted?',
      '¿Por qué cambió la hora mientras pintabas?')}>
      <Action id="same-hour" pick={()=>{
        setFirst(0);hint(t('The hour was already 45 minutes along when art began.',
          'Al empezar la clase ya habían pasado 45 minutos de esa hora.'));
      }}>{reasonText(t,0)}</Action>
      <Action id="hour-turn" pick={()=>onSolve(t('Cleanup ends at 10:25 a.m. Painting and cleanup take 40 minutes in all.',
        'La limpieza termina a las 10:25 a. m. En total, pintar y limpiar toma 40 minutos.'),[...marks,first??1,1])}>
        {reasonText(t,1)}
      </Action>
    </Task>}
  </>;
}

function attribute(t:Translate,id:number){
  return id===1?t('Capacity','Capacidad'):t('Weight','Peso');
}

function Jug({t,full,onScale}:{t:Translate;full:boolean;onScale:boolean}){
  const state=full?t('Full jug','Jarra llena'):t('Empty jug','Jarra vacía');
  const comparison=full?t('Heavier','Más pesada'):t('Lighter','Más ligera');
  const gauge=full?30:-30;
  const pointer=[160+36*Math.sin(degrees(gauge)),245-36*Math.cos(degrees(gauge))];
  return <svg className={styles.jug} viewBox={onScale?'0 0 320 304':'0 0 320 204'} role="img"
    aria-label={state+(onScale?' · '+comparison:'')} data-jug={full?'full':'empty'}>
    {onScale&&<>
      <path d="M60 196H260L278 276Q280 287 264 287H56Q40 287 42 276Z" fill="#33567b"/>
      <rect x="36" y="180" width="248" height="18" rx="6" fill="#6386aa" stroke="#1c416d" strokeWidth="3"/>
      <path d="M101 252A59 53 0 0 1 219 252Z" fill="#fff8e9"/>
      {indices(13).map(k=>{
        const angle=degrees(k*10-60);
        return <line key={k} x1={160+40*Math.sin(angle)} y1={245-40*Math.cos(angle)}
          x2={160+33*Math.sin(angle)} y2={245-33*Math.cos(angle)} stroke="#526c87" strokeWidth="2"/>;
      })}
      <line x1="160" y1="245" x2={pointer[0]} y2={pointer[1]} stroke="#ad4911" strokeWidth="5"
        strokeLinecap="round" data-jug-needle={gauge}/>
      <circle cx="160" cy="245" r="5.5" fill="#1e456f"/>
      <text x="160" y="276" textAnchor="middle" fontWeight="720" fontSize="19" fill="white">{comparison}</text>
    </>}
    <path d="M224 53C305 35 299 133 220 133" fill="none" stroke="#28577c" strokeWidth="20"/>
    <path d="M224 53C305 35 299 133 220 133" fill="none" stroke="#c0e6fe" strokeWidth="13"/>
    <path d="M58 24H236L230 155Q229 179 209 179H107Q87 179 86 155L81 53Z"
      data-jug-outline fill="#e4f4ff" stroke="#29567c" strokeWidth="4" strokeLinejoin="round"/>
    {full&&<path d="M86 54Q104 49 122 54T158 54T194 54T231 54L226 153Q226 175 207 175H109Q91 175 90 153Z"
      fill="#46adce" className={styles.fill} data-jug-water/>}
    <path d="M87 54H230" stroke="#155c79" strokeDasharray="7 5" strokeWidth="2.6"/>
    <path d="M104 68L108 144Q109 157 116 157" stroke="#fff" opacity=".7" strokeWidth="8" fill="none" strokeLinecap="round"/>
    <rect x="120" y="85" width="86" height="42" rx="11" fill="#fff" opacity=".96"/>
    <text x="163" y="113" textAnchor="middle" fontWeight="730" fill="#1c506b" fontSize="21">
      {full?t('Full','Llena'):t('Empty','Vacía')}
    </text>
  </svg>;
}

function Attributes({beat,t,hint,onSolve}:Scene){
  const [step,setStep]=useState(0);
  const [record,setRecord]=useState<number[]>([]);
  const [first,setFirst]=useState<number>();
  const full=beat===1||step>=1&&step<5;
  const weighed=beat===1||step>=3;
  const prompt=[
    t('Fill the jug to its full mark.', 'Llena la jarra hasta la marca de llenado.'),
    t('Which property tells how much water fits?', '¿Qué propiedad indica cuánta agua cabe?'),
    t('How could you tell how heavy the full jug is?', '¿Cómo puedes saber cuánto pesa la jarra llena?'),
    t('Which property tells how heavy the full jug is?', '¿Qué propiedad indica cuánto pesa la jarra llena?'),
    t('Empty the same jug. Watch the pointer.', 'Vacía la misma jarra. Observa la aguja.'),
    t('The jug is lighter now. Which property stayed the same?', 'La jarra ahora pesa menos. ¿Qué propiedad sigue igual?'),
  ][step];
  function advance(){hint('');setStep(step+1);}
  function choose(n:number){
    const correct=step===3?2:1;
    if(n!==correct){
      setFirst(n);
      hint(step===1?t('The question asks what fits inside. Think about filling the jug.',
        'La pregunta es cuánto cabe dentro. Piensa en llenar la jarra.')
        :step===3?t('The scale tells how heavy the jug and water are together.',
          'La báscula indica cuánto pesan juntos la jarra y el agua.')
        :t('The pointer moved, but the jug did not change size. It can hold as much as before.',
          'La aguja se movió, pero el tamaño de la jarra no cambió. Sigue cabiendo la misma cantidad.'));
      return;
    }
    const next=[...record,first??n,n];
    if(step===5)onSolve(t('Removing water reduces the weight. The empty jug still has the same capacity.',
      'Al quitar el agua disminuye el peso. La jarra vacía conserva la misma capacidad.'),next);
    else{setRecord(next);setFirst(undefined);advance();}
  }
  return <>
    <div className={styles.jugBoard}>
      {step===5?<div className={styles.comparison}>
        <div><Jug t={t} full onScale/><b>{t('Before','Antes')}</b></div>
        <div><Jug t={t} full={false} onScale/><b>{t('After emptying','Después de vaciarla')}</b></div>
      </div>:<Jug t={t} full={full} onScale={weighed}/>}
    </div>
    {beat===2&&<Task prompt={prompt}>
      {step===0?<Action id="fill" pick={advance}>{t('Fill the jug','Llenar la jarra')}</Action>
        :step===2?<Action id="weigh" pick={advance}>{t('Put it on the scale','Ponerla en la báscula')}</Action>
        :step===4?<Action id="empty" pick={advance}>{t('Empty the jug','Vaciar la jarra')}</Action>
        :[1,2].map(n=><Action key={n} id={(step===5?'stays-':'')+(n===1?'capacity':'weight')} pick={()=>choose(n)}>
          {attribute(t,n)}
        </Action>)}
    </Task>}
  </>;
}

function Cup({level,t}:{level:number;t:Translate}){
  const base=229,increment=35;
  const surface=base-level*increment;
  return <svg className={styles.instrument} data-measuring-cup={level} viewBox="0 0 320 270" role="img"
    aria-label={t('Measuring cup. Each interval is 100 milliliters. Water at mark ',
      'Taza medidora. Cada intervalo mide 100 mililitros. Agua en la marca ')+level}>
    <path d="M216 76Q286 60 279 111L273 154Q270 190 215 190" fill="none" stroke="#255479" strokeWidth="19"/>
    <path d="M216 76Q286 60 279 111L273 154Q270 190 215 190" fill="none" stroke="#c5eafb" strokeWidth="11"/>
    <path d="M41 28H219V239H67V51Z" fill="#e6f6fe" stroke="#204e72" strokeWidth="4" strokeLinejoin="round"/>
    {level>0&&<>
      <rect x="70" y={surface} width="146" height={level*increment+7} fill="#78cee4" data-water-level={level*100}/>
      <path d={'M70 '+surface+'H216'} stroke="#046974" strokeWidth="4" data-water-surface={surface}/>
    </>}
    {indices(6).map(k=>{
      const y=base-increment*k;
      return <g key={k} data-cup-mark={k}>
        <line x1="70" y1={y} x2="126" y2={y} stroke="#163c63" strokeWidth="2.6"/>
        <text x="56" y={y+7} textAnchor="end" fontSize="20" fontWeight="700" fill="#123d68">{k*100}</text>
      </g>;
    })}
    <text x="143" y="264" textAnchor="middle" fontWeight="720" fontSize="21" fill="#18426b">mL</text>
  </svg>;
}

function Bag({x,y}:{x:number;y:number}){
  return <g transform={'translate('+x+' '+y+')'} data-c2-bag>
    <path d="M-42 0L-47 -50L-33 -68H33L47 -50L42 0Z" fill="#f4be69" stroke="#7d4b1c" strokeWidth="3"/>
    <path d="M-44 -50H44M-28 -68L-22 -56H25L31 -68" fill="none" stroke="#af7734" strokeWidth="3"/>
    <path d="M-42 -49L-28 -38L-34 -5M43 -49L31 -38L36 -5" fill="none" stroke="#ffe3a7" strokeWidth="3"/>
    <circle cx="0" cy="-25" r="17" fill="#fff7e9"/>
    <path d="M-2 -13V-31M-2 -26Q-14 -24 -13 -34Q-4 -34 -2 -26M-2 -20Q12 -18 11-29Q3-29-2-20"
      stroke="#14604f" fill="#65ac80" strokeWidth="2" strokeLinejoin="round"/>
  </g>;
}
function Scale({t,loaded}:{t:Translate;loaded:boolean}){
  const mark=loaded?4:0;
  const point=(n:number,r:number)=>[160+r*Math.sin(degrees(-90+n*30)),245-r*Math.cos(degrees(-90+n*30))];
  const [px,py]=point(mark,68);
  return <svg className={styles.instrument} role="img" viewBox="0 0 320 298" data-weighed-bag={loaded}
    aria-label={loaded?t('Bag on scale. The pointer is four one-pound steps above zero.',
      'Bolsa en la báscula. La aguja indica cuatro divisiones de una libra desde cero.')
      :t('Empty scale. Each step is one pound.', 'Báscula vacía. Cada división es una libra.')}>
    {loaded&&<Bag x={160} y={88}/>}
    <rect x="40" y="90" width="240" height="15" rx="6" fill="#789dbf" stroke="#1c486f" strokeWidth="3"/>
    <path d="M62 105H258L281 273H39Z" fill="#2f5c85" stroke="#164266" strokeWidth="3"/>
    <path d="M54 257A106 113 0 0 1 266 257Z" fill="#fff9e8"/>
    {indices(7).map(n=>{
      const [x,y]=point(n,94),[a,b]=point(n,67),[c,d]=point(n,76);
      return <g data-scale-mark={n} key={n}>
        <line x1={a} y1={b} x2={c} y2={d} stroke="#34577a" strokeWidth="2.8"/>
        <text x={x} y={y+6} textAnchor="middle" fontSize="18" fontWeight="710" fill="#1d4165">{n}</text>
      </g>;
    })}
    <line x1="160" y1="245" x2={px} y2={py} stroke="#b3470c" strokeWidth="5"
      strokeLinecap="round" data-scale-pointer={mark}/>
    <circle cx="160" cy="245" r="7" fill="#254773"/>
    <text x="160" y="224" textAnchor="middle" fill="#284c71" fontWeight="730" fontSize="18">lb</text>
  </svg>;
}

function measureName(t:Translate,which:'tool'|'unit',n:number){
  if(which==='tool')return n===1?t('Measuring cup','Taza medidora'):t('Scale','Báscula');
  return n===1?'mL':'lb';
}

function Measure({t,beat,hint,onSolve}:Scene){
  const [stage,setStage]=useState(0);
  const [first,setFirst]=useState<number>();
  const [record,setRecord]=useState<number[]>([]);
  const [level,setLevel]=useState(0);
  const [loaded,setLoaded]=useState(false);
  const [entry,setEntry]=useState('');
  const [invalid,setInvalid]=useState(false);
  const water=stage<3;
  const step=stage%3;
  const id=water?'water':'bag';
  const unit=water?'mL':'lb';
  function choose(n:number){
    if(n!==(water?1:2)){
      setFirst(n);
      hint(step===0 ? water
        ? t('Choose a tool with marks for the amount of water.', 'Elige un instrumento con marcas para la cantidad de agua.')
        : t('Look for a platform that can support the bag.', 'Busca una plataforma donde colocar la bolsa.')
        :water?t('Pounds tell how heavy something is. Look for a liquid measure.', 'Las libras indican peso. Busca una unidad para líquidos.')
          :t('Milliliters measure liquid volume. Look for a unit of weight.', 'Los mililitros miden volumen. Busca una unidad de peso.'));
      return;
    }
    setRecord([...record,first??n,n]);
    setFirst(undefined);hint('');setStage(stage+1);
  }
  function pour(value:number){
    setLevel(value);
    setEntry('');hint('');setInvalid(false);
  }
  function check(){
    if(!entry)return;
    if(!/^\d{1,4}$/.test(entry)){
      setInvalid(true);hint(t('Enter a whole number using digits.', 'Escribe un número entero usando cifras.'));
      return;
    }
    if(water&&level!==3){
      setInvalid(true);hint(level<3?t('The water is below the third mark. Add more water.',
        'El agua no llega a la tercera marca. Añade más agua.')
        :t('The water is above the third mark. Pour some out.',
          'El agua está por encima de la tercera marca. Quita un poco.'));
      return;
    }
    const value=Number(entry);
    if(value!==(water?100*level:4)){
      setInvalid(true);hint(water?t('Three equal steps of 100 mL. Add 100 three times.',
        'Tres intervalos de 100 mL. Suma 100 tres veces.'):
        t('Start at zero. Each step to the pointer is one pound.',
          'Empieza en cero. Cada intervalo hasta la aguja es una libra.'));
      return;
    }
    if(water){
      setRecord([...record,value]);setStage(stage+1);hint('');setEntry('');setInvalid(false);
    }else if(loaded){
      onSolve(t('Three 100 mL steps give 300 mL. The bag weighs 4 lb.',
        'Tres intervalos de 100 mL dan 300 mL. La bolsa pesa 4 lb.'),[...record,value]);
    }
  }
  const whole=beat===0||beat===2&&step===0;
  return <>
    {whole?<div className={styles.objects}>
      {(beat===0||water)&&<div>
        <svg viewBox="0 0 152 126" role="img" aria-label={t('Water','Agua')}>
          <path d="M76 8C58 38 34 54 34 77A42 42 0 0 0 118 77C118 54 94 38 76 8Z"
            fill="#66c9e2" stroke="#14507c" strokeWidth="3"/>
          <path d="M56 61Q38 87 62 100" stroke="#ddf9ff" strokeWidth="8" fill="none" strokeLinecap="round"/>
        </svg>
        <strong>{t('Water','Agua')}</strong>
      </div>}
      {(beat===0||!water)&&<div>
        <svg viewBox="0 0 152 126" role="img" aria-label={t('Bag','Bolsa')}><Bag x={76} y={106}/></svg>
        <strong>{t('Bag','Bolsa')}</strong>
      </div>}
    </div> : beat===1?<div className={styles.comparison}>
      <div><Cup t={t} level={1}/><b>100 mL</b></div>
      <div><Scale t={t} loaded={false}/><b>{t('1 lb per step','1 lb por división')}</b></div>
    </div>:water?<Cup t={t} level={level}/>:<Scale t={t} loaded={loaded}/>}
    {beat===2&&(step===0||step===1 ? <Task prompt={step===0
      ? water?t('Which tool measures liquid volume?', '¿Qué instrumento mide el volumen del líquido?')
        :t('Which tool measures the weight of the bag?', '¿Qué instrumento mide el peso de la bolsa?')
      :water?t('Which unit measures this volume?', '¿Qué unidad mide este volumen?')
        :t('Which unit measures this weight?', '¿Qué unidad mide este peso?')}>
      {[1,2].map(n=><Action key={n} id={step===0?n===1?'cup':'scale':n===1?'ml':'lb'} pick={()=>choose(n)}>
        {measureName(t,step===0?'tool':'unit',n)}
      </Action>)}
    </Task> : <>
      {water ? <Task prompt={t('Fill the cup to the third mark above zero.', 'Llena la taza hasta la tercera marca por encima de cero.')}>
        <Action id="remove" disabled={!level} pick={()=>pour(level-1)}>{t('Pour out','Quitar')} 100 mL</Action>
        <Action id="pour" disabled={level===5} pick={()=>pour(level+1)}>{t('Add','Añadir')} 100 mL</Action>
      </Task> : !loaded && <Task prompt={t('The pointer starts at zero. Weigh the bag.', 'La aguja empieza en cero. Pesa la bolsa.')}>
        <Action id="weigh" pick={()=>setLoaded(true)}>{t('Place the bag','Colocar la bolsa')}</Action>
      </Task>}
      {(water?level>0:loaded)&&<form className={styles.choices} onSubmit={e=>{e.preventDefault();check();}}>
        <label>{water?t('Volume','Volumen'):t('Weight','Peso')}
          <input data-c2-input={id} value={entry} inputMode="numeric" required aria-invalid={invalid}
            autoComplete="off" maxLength={5} onChange={e=>{setEntry(e.target.value);hint('');setInvalid(false);}}/> {unit}
        </label>
        <button className={styles.action} type="submit" data-c2-action={'check-'+id} disabled={!entry}>
          {t('Check reading','Comprobar medida')}
        </button>
      </form>}
    </>)}
  </>;
}

function ChoicesReview({t,first,final,describe}:{
  t:Translate;first:number[];final:number[];describe:(answers:number[])=>string;
}){
  return <div className={styles.review}>
    <div data-first-explanation={first.join(',')}>
      <b>{t('First choice','Primera elección')}</b>
      <span>{describe(first)}</span>
    </div>
    <div data-final-explanation={final.join(',')}>
      <b>{t('Final explanation','Explicación final')}</b>
      <span>{describe(final)}</span>
    </div>
  </div>;
}

function SavedTime({t,values}:{t:Translate;values:number[]}){
  const [start,paint,clean,back,first,final]=values;
  return <>
    <div className={styles.threeClocks}>
      {[start,paint,clean].map((value,i)=><div key={value}>
        <strong>{t(['Start','Painting ends','Cleanup ends'][i],['Inicio','Fin de pintura','Fin de limpieza'][i])}</strong>
        <Clock t={t} minute={value}/>
        <b>{timeAM(value,t)}</b>
      </div>)}
    </div>
    <Timeline t={t} count={2} back={back}/>
    <div className={styles.result} data-c2-result>
      <span>25 min + 15 min = {clean-start} min</span>
      <span>{time(clean)} − {clean-back} min = {time(back)}</span>
    </div>
    <ChoicesReview t={t} first={[first]} final={[final]} describe={a=>reasonText(t,a[0])}/>
  </>;
}

function SavedJug({t,values}:{t:Translate;values:number[]}){
  const describe=(answers:number[])=>[
    t('How much it holds','Cuánto cabe')+' → '+attribute(t,answers[0]),
    t('How heavy it is','Cuánto pesa')+' → '+attribute(t,answers[1]),
    t('What stayed the same','Qué se mantuvo igual')+' → '+attribute(t,answers[2]),
  ].join('\n');
  return <>
    <div className={styles.comparison}>
      <div><Jug t={t} full onScale/><strong>{t('Full jug','Jarra llena')}</strong></div>
      <div><Jug t={t} full={false} onScale/><strong>{t('Same jug, empty','La misma jarra vacía')}</strong></div>
    </div>
    <div className={styles.result} data-c2-result>
      {t('The capacity stays the same. The weight changes.',
        'La capacidad se mantiene igual. El peso cambia.')}
    </div>
    <ChoicesReview t={t} first={[values[0],values[2],values[4]]} final={[values[1],values[3],values[5]]} describe={describe}/>
  </>;
}

function SavedReadings({t,values}:{t:Translate;values:number[]}){
  const describe=(answers:number[])=>[
    t('Water','Agua')+' → '+measureName(t,'tool',answers[0])+' · '+measureName(t,'unit',answers[1]),
    t('Bag','Bolsa')+' → '+measureName(t,'tool',answers[2])+' · '+measureName(t,'unit',answers[3]),
  ].join('\n');
  return <>
    <div className={styles.comparison}>
      <div><Cup t={t} level={values[4]/100}/><strong>{t('Water','Agua')}</strong></div>
      <div><Scale t={t} loaded/><strong>{t('Bag','Bolsa')}</strong></div>
    </div>
    <div className={styles.result} data-c2-result>
      <span>3 × 100 mL = {values[4]} mL</span>
      <span>4 × 1 lb = {values[9]} lb</span>
    </div>
    <ChoicesReview t={t} first={[values[0],values[2],values[5],values[7]]} final={[values[1],values[3],values[6],values[8]]} describe={describe}/>
  </>;
}

const scenes:Record<string,(props:Scene)=>ReactNode>={'3.7C':Elapsed,'3.7D':Attributes,'3.7E':Measure};
export function TimeMeasures({code,beat,locale,onSolve}:LabProps){
  const [hint,setHint]=useState('');
  const Activity=scenes[code];
  if(!Activity)throw new Error('Unknown time and measurement model '+code);
  function solve(message:string,drawing:number[]){
    if(beat!==2)return;
    if(!validTimeMeasures(code,drawing))throw new Error('Invalid measurement record '+code);
    setHint('');
    onSolve(message,drawing);
  }
  return <div className={styles.lab} lang={locale} data-c2-model={code}>
    <Activity key={code} beat={beat} t={translator(locale)} hint={setHint} onSolve={solve}/>
    <div className={styles.feedback} role="status" data-c2-feedback={hint?'hint':undefined}>
      {hint&&<Lightbulb aria-hidden="true" size={18}/>}{hint}
    </div>
  </div>;
}

export function TimeMeasuresSketch({code,drawing,locale}:SketchProps){
  if(!validTimeMeasures(code,drawing))return null;
  const Model=code==='3.7C'?SavedTime:code==='3.7D'?SavedJug:SavedReadings;
  return <div className={styles.sketch} data-c2-sketch={code} lang={locale}>
    <Model t={translator(locale)} values={drawing}/>
  </div>;
}

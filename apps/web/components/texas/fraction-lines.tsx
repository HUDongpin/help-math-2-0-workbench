'use client';

import {useState, type KeyboardEvent, type PointerEvent, type ReactNode} from 'react';
import {ArrowLeft, ArrowRight, Check, Lightbulb} from 'lucide-react';
import {validFractionLines} from '@/lib/texas-fraction-lines';
import styles from './fraction-lines.module.css';

type Locale = 'en' | 'es';
type Props = {
  code: string; locale: Locale; beat: number;
  onSolve: (localizedMessage: string, drawing: number[]) => void;
};
type SketchProps = {code: string; locale: Locale; drawing: number[]};
type Tr = (english: string, spanish: string) => string;
type Mark = {label: string; position: number};
type Spec = {parts: number; targets: Mark[]};
const specs: Record<string,Spec> = {
  '3.3A': {parts: 6, targets: [{label: '5/6', position: 5}]},
  '3.7A': {parts: 8, targets: [{label:'1/8',position:1},{label:'1/4',position:2},{label:'1/2',position:4}]},
  '3.3B': {parts: 8, targets: [{label: 'P', position: 5}]},
  '3.3F': {parts: 6, targets: [{label:'2/3',position:4},{label:'4/6',position:4}]},
  '3.3G': {parts: 8, targets: [{label:'1/2',position:4},{label:'4/8',position:4}]},
};
const indexes = (n: number) => Array.from({length:n}, (_, i) => i);
const countBits = (mask: number) => mask.toString(2).replaceAll('0','').length;
const translate = (locale: Locale): Tr => (en,es) => locale === 'es' ? es : en;
const point = (n: number, parts: number) => 56 + 528*n/parts;

function answers(code: string,t: Tr) {
  return code === '3.3F' ? [
    t('The first strip has a longer shaded part.', 'La parte sombreada de la primera tira es más larga.'),
    t('The shaded lengths are equal. Both end at the same point.',
      'Las longitudes sombreadas son iguales. Ambas terminan en el mismo punto.'),
    t('The second strip has a longer shaded part.', 'La parte sombreada de la segunda tira es más larga.'),
  ] : [
    t('4/8 is farther from 0 because 4 is greater than 1.', '4/8 está más lejos de 0 porque 4 es mayor que 1.'),
    t('Both points are halfway from 0 to 1, so the fractions name the same number.',
      'Los dos puntos están a la mitad entre 0 y 1, así que las fracciones representan el mismo número.'),
    t('Different denominators always mean different numbers.', 'Los denominadores distintos siempre indican números distintos.'),
  ];
}

function Choice({id,pick,disabled,children,label}: {
  id: string; pick: () => void; disabled?: boolean; children: ReactNode; label?: string;
}) {
  return <button type="button" className={styles.button} data-fraction-action={id} disabled={disabled}
    aria-label={label} onClick={pick}>{children}</button>;
}

function Strip({id,parts,mask,t,toggle}: {
  id: string; parts: number; mask: number; t: Tr; toggle?: (i: number) => void;
}) {
  const label = id==='top' ? t('First strip','Primera tira') :
    id==='bottom' ? t('Second strip','Segunda tira') : t('Fraction strip','Tira de fracciones');
  const info = label + ' · ' + countBits(mask) + t(' of ', ' de ') + parts + t(' parts shaded', ' partes sombreadas');
  return <div className={styles.strip} data-fraction-strip={id} data-mask={mask}
    role={toggle?'group':'img'} aria-label={info}
    style={{gridTemplateColumns:'repeat('+parts+',minmax(0,1fr))'}}>
    {indexes(parts).map(i=>{
      const selected = Boolean(mask & (1<<i));
      const content = parts===1 ? '1' : '1/'+parts;
      return toggle ? <button type="button" key={i} className={styles.piece}
        data-fraction-piece={i+1} data-shaded={selected} data-fraction-action={id+'-'+(i+1)}
        aria-label={label+t(', part ', ', parte ')+(i+1)+t(' of ',' de ')+parts}
        aria-pressed={selected} onClick={()=>toggle(i)}>
        {selected && <Check size={15} strokeWidth={3} aria-hidden="true"/>}{content}
      </button> : <span key={i} className={styles.piece} data-fraction-piece={i+1} data-shaded={selected}>
        {selected && <Check size={15} strokeWidth={3} aria-hidden="true"/>}{content}
      </span>;
    })}
  </div>;
}

// Strip edges coincide with the axis endpoints at 56 and 584. All positions
// are integer distances from zero in the current line's unit fraction.
function NumberLine({parts,marks,position,t,move,showSteps=true}: {
  parts: number; marks: Mark[]; position: number; t: Tr; move?: (n:number) => void; showSteps?: boolean;
}) {
  const x = (n:number) => point(n,parts);
  const clamp = (n:number) => Math.max(0,Math.min(parts,n));
  const overlapping = marks.length===2 && marks[0].position===marks[1].position;
  const value = t('Steps from 0', 'Pasos desde 0') + ' · ' + position + t(' of ',' de ') + parts;
  const label = t('Number line from 0 to 1', 'Recta numérica de 0 a 1') +
    ' · ' + parts + t(' equal intervals', ' intervalos iguales') +
    marks.map(m=>' · '+m.label+t(' at step ', ' en el paso ')+m.position).join('');
  function locate(event: PointerEvent<SVGSVGElement>) {
    const svg=event.currentTarget;
    if (!move || !svg.hasPointerCapture(event.pointerId)) return;
    const transform=svg.getScreenCTM();
    if (!transform) return;
    const local=new DOMPoint(event.clientX,event.clientY).matrixTransform(transform.inverse());
    move(clamp(Math.round((local.x-56)*parts/528)));
  }
  function keyboard(event: KeyboardEvent<SVGGElement>) {
    const keys: Record<string,number>={
      ArrowLeft:position-1, ArrowRight:position+1, ArrowDown:position-1, ArrowUp:position+1,
      Home:0, End:parts,
    };
    if (!move || !Object.hasOwn(keys,event.key)) return;
    event.preventDefault();
    event.stopPropagation();
    move(clamp(keys[event.key]));
  }
  return <svg className={styles.line} viewBox="0 0 640 184" data-fraction-line
    role={move?'group':'img'} aria-label={label} data-denominator={parts} data-position={position}
    onPointerDown={move ? event=>{
      if (!event.isPrimary || event.button!==0) return;
      const svg=event.currentTarget;
      svg.setPointerCapture(event.pointerId);
      svg.querySelector<SVGGElement>('[data-fraction-handle]')?.focus({preventScroll:true});
      locate(event);
    } : undefined}
    onPointerMove={move ? locate : undefined} onPointerUp={move ? locate : undefined}>
    <rect width="640" height="184" fill="transparent"/>
    <path d="M56 94H584" stroke="#355e8a" strokeWidth="5" strokeLinecap="round"/>
    {position>0 && <path data-fraction-distance d={'M56 94H'+x(position)} stroke="#06786b" strokeWidth="8"/>}
    {indexes(parts+1).map(i=><line key={i} data-fraction-tick={i}
      x1={x(i)} x2={x(i)} y1={i===0||i===parts?70:79} y2={i===0||i===parts?118:109}
      stroke="#23466f" strokeWidth={i===0||i===parts?5:3.5}/>)}
    <g className={styles.endpoints}><text x="56" y="53">0</text><text x="584" y="53">1</text></g>
    {showSteps && !overlapping && indexes(parts).map(i=>{
      const counted=i<position;
      return <g key={i} data-fraction-step={i+1} data-counted={counted}>
        <path d={'M'+(x(i)+4)+' 119Q'+x(i+.5)+' 144 '+(x(i+1)-4)+' 119'} fill="none"
          stroke={counted?'#007165':'#9db4cf'} strokeWidth={counted?4:2}
          strokeDasharray={counted?undefined:'5 4'} strokeLinecap="round"/>
        {counted && <text className={styles.stepNumber} x={x(i+.5)} y="165">{i+1}</text>}
      </g>;
    })}
    {marks.map(({label,position:n},i)=>{
      const below=overlapping && i===1;
      const color=i===1?'#7147a5':i===2?'#164fb7':'#006f61';
      return <g key={label} data-fraction-fixed={label} data-position={n}>
        <path d={'M'+x(n)+' 94V'+(below?133:54)} stroke={color} strokeWidth="4"/>
        <circle data-fraction-anchor={label} cx={x(n)} cy="94" r={below?10:20}
          fill={color} stroke="white" strokeWidth="3"/>
        <rect x={x(n)-30} y={below?130:8} width="60" height="46" rx="12" fill={color}/>
        <text className={styles.fractionName} x={x(n)} y={below?163:41}>{label}</text>
      </g>;
    })}
    {move && <g className={styles.handle} data-fraction-handle="marker" role="slider" tabIndex={0}
      aria-label={t('Move the marker on the line', 'Mover el marcador en la recta')}
      aria-valuemin={0} aria-valuemax={parts} aria-valuenow={position} aria-valuetext={value}
      aria-orientation="horizontal" onKeyDown={keyboard} transform={'translate('+x(position)+' 94)'}>
      <circle r="44" fill="transparent"/>
      <circle r="18" fill="#ffcc57" stroke="#74410b" strokeWidth="4"/>
      <path d="M-10 0H10M-5-5L-10 0L-5 5M5-5L10 0L5 5" fill="none" stroke="#633805" strokeWidth="3"
        strokeLinejoin="round" strokeLinecap="round"/>
    </g>}
  </svg>;
}

function Figure({code,t,beat,masks,marks,position,move,toggle}: {
  code:string; t:Tr; beat:number; masks:number[]; marks:Mark[]; position:number;
  move?:(n:number)=>void; toggle?:(row:number,i:number)=>void;
}) {
  const single=code==='3.3A', double=code==='3.3F';
  const parts=single && beat===0 ? 1 : specs[code].parts;
  return <div className={styles.board}>
    {(single || double) && <div className={styles.strips}>
      <Strip id={single?'strip':'top'} parts={single?parts:3} mask={masks[0]} t={t}
        toggle={toggle ? i=>toggle(0,i) : undefined}/>
      {double && <Strip id="bottom" parts={6} mask={masks[1]} t={t}
        toggle={toggle ? i=>toggle(1,i) : undefined}/>}
    </div>}
    <NumberLine parts={parts} t={t} position={position} marks={marks} move={move} showSteps={beat>0}/>
  </div>;
}

export function FractionLinesSketch({code,locale,drawing}: SketchProps) {
  if (!validFractionLines(code,drawing)) return null;
  const t=translate(locale);
  const single=code==='3.3A', double=code==='3.3F';
  const counts=code==='3.7A';
  const positions=single ? [drawing[2]] : counts ? drawing.slice(1,4)
    : double ? drawing.slice(4,6) : code==='3.3G' ? drawing.slice(1,3) : [drawing[1]];
  const marks=specs[code].targets.map(({label},i)=>({label,position:positions[i]}));
  const first=double ? drawing[6] : code==='3.3G' ? drawing[3] : undefined;
  const final=drawing[drawing.length-1];
  const reasons=answers(code,t);
  return <div className={styles.frame} lang={locale} data-lines-sketch={code}>
    <Figure code={code} t={t} beat={2} masks={[drawing[1],drawing[3]]} marks={marks} position={positions[positions.length-1]}/>
    <div className={styles.summary} data-lines-result>
      {single ? '5 × 1/6 = 5/6' : counts ?
        marks.map(({label},i)=><span key={label}>{label} = {drawing[4+i]} × 1/8</span>) :
        double ? '2/3 = 4/6' : code==='3.3B' ? 'P = '+drawing[2]+'/'+drawing[3] : '1/2 = 4/8'}
    </div>
    {first!==undefined && <div className={styles.explanations}>
      <div data-first-explanation={first} data-final-explanation={first===final ? final : undefined}>
        <b>{first===final ? t('Explanation','Explicación') : t('First answer','Primera respuesta')}</b>
        <span>{reasons[first]}</span>
      </div>
      {first!==final && <div data-final-explanation={final}>
        <b>{t('Corrected answer','Respuesta corregida')}</b>
        <span>{reasons[final]}</span>
      </div>}
    </div>}
  </div>;
}

function Preview({code,beat,t}: {code:string;beat:number;t:Tr}) {
  const {targets}=specs[code];
  const second=beat===1;
  const isPair=code==='3.3G';
  const distance=code==='3.7A';
  const read=code==='3.3B';
  const marks=isPair ? targets.slice(0,second?2:1) : read && second ? targets : [];
  const position=isPair ? 4 : second && distance ? 1 : second && read ? 5 : 0;
  return <>
    <Figure code={code} t={t} beat={beat} masks={second && code==='3.3F' ? [3,15] : [0,0]}
      marks={marks} position={position}/>
    <div className={styles.caption}>
      {distance ? (second ? t('One step from 0 is 1/8.', 'Un paso desde 0 mide 1/8.') : t('8 equal intervals', '8 intervalos iguales'))
        : read ? (second ? t('9 marks · 8 spaces', '9 marcas · 8 espacios') : t('8 equal steps from 0 to 1', '8 pasos iguales de 0 a 1'))
        : isPair ? (second ? t('Four steps of 1/8', 'Cuatro pasos de 1/8') : t('Halfway from 0 to 1', 'A la mitad entre 0 y 1'))
        : code==='3.3F' ? (second ? '2/3   ·   4/6' : t('Same starting point · Same length', 'Mismo inicio · Misma longitud'))
        : second ? t('6 equal parts · 6 equal steps', '6 partes iguales · 6 pasos iguales') : t('One whole', 'Un entero')}
    </div>
  </>;
}

function Task({prompt,children}: {prompt:string;children:ReactNode}) {
  return <div className={styles.task} role="group" aria-label={prompt}>
    <strong aria-live="polite">{prompt}</strong>
    <div className={styles.controls}>{children}</div>
  </div>;
}

export function FractionLines({code,beat,locale,onSolve}: Props) {
  const t=translate(locale);
  const [masks,setMasks]=useState([0,0]);
  const [shaded,setShaded]=useState(false);
  const [placed,setPlaced]=useState<number[]>([]);
  const [counts,setCounts]=useState<number[]>([]);
  const [position,setPosition]=useState(0);
  const [entry,setEntry]=useState('');
  const [bottom,setBottom]=useState('');
  const [first,setFirst]=useState<number>();
  const [hint,setHint]=useState('');
  const spec=specs[code];
  if (!spec) throw new Error('Unknown fraction line '+code);
  if (beat!==2) return <div className={styles.frame} lang={locale}><Preview code={code} t={t} beat={beat}/></div>;
  const {parts,targets}=spec;
  const single=code==='3.3A', double=code==='3.3F', read=code==='3.3B', distance=code==='3.7A';
  const shading=(single || double) && !shaded;
  const current=targets[placed.length];
  const placing=Boolean(current) && !shading;
  const marks=read ? targets : targets.slice(0,placed.length);
  const pin=placing ? position : placed[placed.length-1] ?? 0;
  function toggle(row:number,i:number) {
    setHint('');
    setMasks(prev=>prev.map((mask,k)=>k===row ? mask^(1<<i) : mask));
  }
  function checkShading() {
    if (single && countBits(masks[0])!==5) {
      setHint(t('Leave exactly one of the six parts unshaded.', 'Deja sin sombrear exactamente una de las seis partes.'));
    } else if (double && (masks[0]!==3 || masks[1]!==15)) {
      setHint(t('Start at the left edge. Shade two thirds above and four sixths below without gaps.',
        'Empieza en el borde izquierdo. Sombrea dos tercios arriba y cuatro sextos abajo sin dejar espacios.'));
    } else {
      setShaded(true);
      setHint('');
    }
  }
  function move(n:number) {
    setPosition(n);
    setHint('');
  }
  function checkPoint() {
    if (!placing) return;
    if (position!==current.position) {
      setHint(position<current.position ?
        t('Move farther to the right. Count the spaces starting at 0.',
          'Avanza más a la derecha. Cuenta los espacios desde 0.') :
        t('You went too far. Move left and count the intervals again.',
          'Te pasaste. Vuelve hacia la izquierda y cuenta otra vez los intervalos.'));
      return;
    }
    if (distance && (!/^\d$/.test(entry) || Number(entry)!==position)) {
      setHint(t('Your point is in the right place. Count each jump once. The starting point counts as zero.',
        'El punto está bien ubicado. Cuenta cada salto una vez. El punto inicial cuenta como cero.'));
      return;
    }
    const next=[...placed,position];
    const newCounts=[...counts,Number(entry)];
    if (single) {
      onSolve(t('Five sixths of the strip match five steps of 1/6 from 0.',
        'Cinco sextos de la tira equivalen a cinco pasos de 1/6 desde 0.'),[parts,masks[0],position]);
    } else if (distance && next.length===targets.length) {
      onSolve(t('The three distances are 1, 2 and 4 eighths from 0.',
        'Las tres distancias desde 0 son de 1, 2 y 4 octavos.'),[parts,...next,...newCounts]);
    } else {
      setPlaced(next);
      if (distance) setCounts(newCounts);
      setEntry('');
      setPosition(0);
      setHint('');
    }
  }
  function namePoint() {
    if (bottom!=='8') {
      setHint(t('Count all equal spaces from 0 to 1 for the denominator.',
        'Para hallar el denominador, cuenta todos los espacios iguales de 0 a 1.'));
    } else if (entry!=='5') {
      setHint(t('The numerator counts the steps from 0 to P.',
        'El numerador indica cuántos pasos hay de 0 a P.'));
    } else onSolve(t('P lies five eighths of a unit to the right of 0.',
      'P está cinco octavos de unidad a la derecha de 0.'),[parts,placed[0],Number(entry),Number(bottom)]);
  }
  function explain(n:number) {
    if (first===undefined) setFirst(n);
    if (n!==1) {
      setHint(double ? t('Compare where each shaded part ends on the common line.',
        'Compara dónde termina cada parte sombreada en la misma recta.') :
        t('Check how far both marks are from zero. Do the distances differ?',
          'Observa la distancia de cada punto al cero. ¿Son diferentes las distancias?'));
    } else {
      const choices=[first??n,n];
      onSolve(t('Two names for one point on the same number line.', 'Dos nombres para un punto de la misma recta numérica.'),
        double ? [3,masks[0],6,masks[1],...placed,...choices] : [parts,...placed,...choices]);
    }
  }
  const numeric = (id:string,label:string,value:string,update:(s:string)=>void) =>
    <label>{label}<input type="text" inputMode="numeric" autoComplete="off" value={value}
      data-fraction-input={id} maxLength={8} onChange={event=>{update(event.target.value.trim());setHint('');}}/></label>;
  return <div className={styles.frame} data-lines-task={code} lang={locale}>
    {shading && <strong>{single ? t('Shade 5 of the 6 parts.', 'Sombrea 5 de las 6 partes.')
      : t('Start on the left. Show 2/3 above and 4/6 below.', 'Empieza a la izquierda. Representa 2/3 arriba y 4/6 abajo.')}</strong>}
    <Figure code={code} t={t} beat={beat} masks={masks} marks={marks} position={pin}
      move={placing?move:undefined} toggle={shading?toggle:undefined}/>
    {shading ? <div className={styles.controls}>
      <output data-fraction-shaded>{single ? countBits(masks[0])+'/6' : countBits(masks[0])+'/3 · '+countBits(masks[1])+'/6'}</output>
      <Choice id={double?'check-strips':'check-strip'} pick={checkShading}>
        {t('Check shading', 'Comprobar sombreado')}
      </Choice>
    </div> : placing ? <>
      <Task prompt={t('Mark ', 'Marca ')+current.label+t(' · Drag the gold marker or use the arrows.',
        ' · Arrastra el marcador dorado o usa las flechas.')}>
        <Choice id="left" label={t('Move one step left','Mover un paso a la izquierda')}
          disabled={position===0} pick={()=>move(position-1)}><ArrowLeft aria-hidden="true" size={19}/>−1</Choice>
        <output className={styles.distance} data-steps-from-zero={position}>
          {t('Steps from 0','Pasos desde 0')} <b>{position}</b>
        </output>
        <Choice id="right" label={t('Move one step right','Mover un paso a la derecha')}
          disabled={position===parts} pick={()=>move(position+1)}>+1<ArrowRight aria-hidden="true" size={19}/></Choice>
      </Task>
      <form className={styles.controls} onSubmit={event=>{event.preventDefault();checkPoint();}}>
        {distance && numeric('count',t('How many eighths?', '¿Cuántos octavos?'),entry,setEntry)}
        <button className={styles.button} type="submit" data-fraction-action="check-point" disabled={distance && !entry}>
          {t('Check point','Comprobar punto')}
        </button>
      </form>
    </> : read ? <form className={styles.task} onSubmit={event=>{event.preventDefault();namePoint();}}>
      <strong>{t('What fraction names point P?', '¿Qué fracción representa el punto P?')}</strong>
      <div className={styles.controls}>
        <div className={styles.inputs}>
          {numeric('numerator',t('Numerator','Numerador'),entry,setEntry)}
          {numeric('denominator',t('Denominator','Denominador'),bottom,setBottom)}
        </div>
        <button className={styles.button} type="submit" data-fraction-action="check-fraction" disabled={!entry || !bottom}>
          {t('Check fraction', 'Comprobar fracción')}
        </button>
      </div>
    </form> : <div className={styles.reasons}>
      <strong>{double ? t('Compare the two shaded lengths.', 'Compara las dos longitudes sombreadas.')
        : t('What do the points tell you?', '¿Qué indican los puntos?')}</strong>
      {answers(code,t).map((label,i)=><Choice key={i} id={(double?'compare-':'reason-')+i}
        pick={()=>explain(i)}>{label}</Choice>)}
    </div>}
    <div role="status" data-fraction-feedback={hint?'hint':'idle'} className={styles.hint}>
      {hint && <Lightbulb size={18} aria-hidden="true"/>}{hint}
    </div>
  </div>;
}

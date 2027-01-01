'use client';

import {useState, type KeyboardEvent, type PointerEvent, type ReactNode} from 'react';
import {ArrowLeft, ArrowRight, Lightbulb} from 'lucide-react';
import {validDecimalLines} from '@/lib/texas-decimal-lines';
import styles from './decimal-lines.module.css';

type Locale='en'|'es';
type ModelProps={code:string; locale:Locale; beat:number; onSolve:(message:string,drawing:number[])=>void};
type SketchProps={code:string; locale:Locale; drawing:number[]};
type RetestProps={
  code:string; locale:Locale; values:readonly (number|undefined)[];
  choose?:(index:number,value:string)=>void;
};
type Tr=(en:string,es:string)=>string;
type Mark={value:number;name:string};
const translate=(locale:Locale):Tr=>(en,es)=>locale==='es'?es:en;
const ticks=(count:number)=>Array.from({length:count},(_,i)=>i);
const decimal=(value:number)=>Math.floor(value/100)+'.'+String(value%100).padStart(2,'0');
function stepsFrom(t:Tr,start:number,value:number){
  const count=Math.abs(value-start);
  return count+(count===1?t(' step from ',' paso desde '):t(' steps from ',' pasos desde '))+decimal(start);
}
const whole=(value:string)=>/^\d{1,3}$/.test(value.trim())?Number(value.trim()):undefined;

// Read the two decimal places as digits rather than multiplying a float by 100.
// Support a decimal comma on Spanish keyboards as well as the worksheet point.
function hundredths(input:string) {
  const text=input.trim().replace(',','.');
  if(!/^(?:\d{1,10}(?:\.\d{1,2}0*)?|\.\d{1,2}0*)$/.test(text))return;
  const [units,part='']=text.split('.');
  return Number(units)*100+Number(part.slice(0,2).padEnd(2,'0'));
}

function Choice({id,pick,disabled,label,children}: {
  id:string; pick:()=>void; disabled?:boolean; label?:string; children:ReactNode;
}){
  return <button type="button" data-c3-action={id} className={styles.button}
    disabled={disabled} aria-label={label} onClick={pick}>{children}</button>;
}

function explanations(distance:boolean,t:Tr) {
  return distance ? [
    t('6/10 is just 6 hundredths from 0.', '6/10 está a solo 6 centésimos de 0.'),
    t('6/10 is 60 hundredths. The point at 0.65 is 5 hundredths farther from 0.',
      '6/10 equivale a 60 centésimos. El punto en 0.65 está 5 centésimos más lejos de 0.'),
    t('The two points are 5 tenths apart.', 'Los dos puntos están separados por 5 décimos.'),
  ] : [
    t('Each small step is one tenth.', 'Cada paso pequeño mide un décimo.'),
    t('Ten equal steps make one tenth. Seven steps add 7 hundredths to 1.20.',
      'Diez pasos iguales forman un décimo. Siete pasos suman 7 centésimos a 1.20.'),
    t('Count the starting mark at 1.2 as the first step.', 'Cuenta la marca inicial en 1.2 como el primer paso.'),
  ];
}

type AxisProps={
  t:Tr; low:number; high:number; name:string; value?:number;
  marks?:Mark[]; zoom?:number; move?:(value:number)=>void; retest?:string; countSteps?:boolean; start?:number;
};

// All interactive coordinates share the same view box. The large interval
// spans 100 hundredths and the magnified interval spans exactly ten.
function Axis({t,low,high,name,value,marks=[],zoom,move,retest,countSteps,start=low}:AxisProps) {
  const span=high-low, wide=span===100, x=(n:number)=>60+520*(n-low)/span;
  const clamp=(n:number)=>Math.max(low,Math.min(high,n));
  const current=value??start;
  const label=name+' · '+decimal(low)+t(' to ',' a ')+decimal(high)+
    t(' · Equal intervals: ',' · Intervalos iguales: ')+span+
    marks.map(mark=>' · '+mark.name+' = '+decimal(mark.value)).join('');
  const reading=value===undefined?(countSteps?t('Start at ','Empieza en ')+decimal(start):t('Unmarked','Sin marcar')):
    countSteps || (!retest && low===120) ? stepsFrom(t,start,value) : decimal(value);
  function locate(event:PointerEvent<SVGSVGElement>){
    const svg=event.currentTarget;
    if(!move || !svg.hasPointerCapture(event.pointerId))return;
    const transform=svg.getScreenCTM();
    if(!transform)return;
    const p=new DOMPoint(event.clientX,event.clientY).matrixTransform(transform.inverse());
    move(clamp(low+Math.round((p.x-60)*span/520)));
  }
  function key(event:KeyboardEvent<SVGGElement>){
    const actions:Record<string,number>={
      ArrowRight:current+1,ArrowUp:current+1,ArrowLeft:current-1,ArrowDown:current-1,
      PageUp:current+10,PageDown:current-10,Home:low,End:high,
    };
    if(!move || !Object.hasOwn(actions,event.key))return;
    event.stopPropagation();event.preventDefault();
    move(clamp(actions[event.key]));
  }
  return <svg className={styles.axis} role={move?'group':'img'} aria-label={label}
    viewBox="0 0 640 180" data-decimal-line={!retest||undefined} data-retest-decimal={retest}
    data-scale={wide?'whole':'zoom'} data-start={low} data-end={high}
    onPointerDown={move?event=>{
      if(!event.isPrimary || event.button!==0)return;
      event.currentTarget.setPointerCapture(event.pointerId);
      event.currentTarget.querySelector<SVGGElement>('[role=slider]')?.focus({preventScroll:true});
      locate(event);
    }:undefined} onPointerMove={move?locate:undefined} onPointerUp={move?locate:undefined}>
    <rect width="640" height="180" rx="17" fill="#f1f7ff"/>
    {zoom!==undefined&&<rect data-zoom-band={zoom} x={x(zoom)} y="50" width={x(zoom+10)-x(zoom)}
      height="73" rx="6" fill="#ffe29a" stroke="#9d6815" strokeWidth="2"/>}
    <path d="M60 90H580" stroke="#25466d" strokeWidth="4" strokeLinecap="round"/>
    {value!==undefined && value!==start && <path data-decimal-distance d={'M'+x(start)+' 90H'+x(value)}
      stroke="#007568" strokeWidth="8" strokeLinecap="round"/>}
    {ticks(span+1).map(i=>{
      const big=!wide || i%10===0;
      const height=i===0||i===span ? 25 : big ? 18 : 10;
      return <line key={i} data-decimal-tick={low+i} x1={x(low+i)} x2={x(low+i)} y1={90-height} y2={90+height}
        stroke={big?'#244871':'#6b87ab'} strokeWidth={big?3:1.65}/>;
    })}
    {[low,high].map(n=><text key={n} className={styles.number} x={x(n)} y="158">
      {wide?String(n/100):decimal(n)}
    </text>)}
    {wide && !retest && <text x="320" y="158" className={styles.midpoint}>{decimal(low+50)}</text>}
    {!wide && !retest && value!==undefined && <g aria-hidden="true">
      {ticks(Math.min(10,value-low)).map(i=><path key={i} data-decimal-jump={i+1}
        d={'M'+(x(low+i)+3)+' 68Q'+x(low+i+.5)+' 45 '+(x(low+i+1)-3)+' 68'}
        fill="none" stroke="#08756a" strokeWidth="3" strokeLinecap="round"/>)}
    </g>}
    {marks.map(({value:n,name:title},i)=>{
      // Separate the labels of two nearby points on the full scale.
      const actual=x(n);
      const target=Math.max(66,Math.min(574,actual+(wide&&marks.length===2?(i===0?-66:66):0)));
      const color=i===0?'#096a60':'#70429e';
      return <g key={title}>
        <path d={'M'+target+' 48L'+actual+' 77'} fill="none" stroke={color} strokeWidth="3"/>
        <circle data-decimal-anchor={title} data-hundredths={n} cx={actual} cy="90" r="12"
          fill={color} stroke="white" strokeWidth="3"/>
        <rect x={target-59} y="4" width="118" height="47" rx="12" fill={color}/>
        <text x={target} y="38" className={styles.markLabel}>{title}</text>
      </g>;
    })}
    {move && <g role="slider" tabIndex={0} className={styles.handle} aria-orientation="horizontal"
      data-decimal-handle={retest?undefined:'marker'} data-retest-handle={retest} data-blank={value===undefined}
      aria-label={name+(countSteps?t(' · Use the arrow keys to move one step.',
        ' · Usa las flechas para moverte un paso.'):t(' · Use arrow keys to move by one hundredth.',
        ' · Usa las flechas para avanzar o retroceder un centésimo.'))}
      aria-valuetext={reading} aria-valuenow={countSteps?current-low:current}
      aria-valuemin={countSteps?0:low} aria-valuemax={countSteps?span:high}
      transform={'translate('+x(current)+' 90)'} onKeyDown={key}>
      <circle r="47" fill="transparent"/>
      <circle r="24" fill={value===undefined?'white':'#ffce63'} stroke={value===undefined?'#426086':'#764804'}
        strokeDasharray={value===undefined?'6 4':undefined} strokeWidth="4"/>
      <path d="M-14 0H14M-8-6L-14 0L-8 6M8-6L14 0L8 6" stroke="#334665" strokeWidth="3"
        fill="none" strokeLinejoin="round" strokeLinecap="round"/>
    </g>}
  </svg>;
}

function View({distance,t,beat,phase,position,move,record}:{
  distance:boolean; t:Tr; beat:number; phase:number; position:number;
  move?:(n:number)=>void;record?:number[];
}) {
  const preview=beat<2;
  const first=distance ? record?.[0]??60 : 120;
  const second=distance ? record?.[1]??65 : record?.[2]??127;
  const zoom=distance?60:120;
  const wholeStart=distance?0:100;
  const wideEdit=distance && phase===0 && !preview;
  const showZoom=(beat>0||!distance)&&!wideEdit;
  const onZoom=!preview && (distance?phase===1:phase===0);
  const showSecond=!preview && phase>=(distance?2:1);
  const marks: Mark[]=[];
  if(distance && phase>=1 && !preview)marks.push({name:'6/10',value:first});
  if(showSecond)marks.push({name:!distance&&phase===1?'P':decimal(second),value:second});
  const whole=t('Whole number line','Recta completa');
  const close=t('Enlarged interval','Intervalo ampliado');
  return <div className={styles.view}>
    <strong>{whole}</strong>
    <Axis t={t} low={wholeStart} high={wholeStart+100} marks={marks}
      value={wideEdit?position:showSecond?second:undefined}
      name={whole} zoom={showZoom?zoom:undefined} move={wideEdit?move:undefined}/>
    {showZoom && <>
      <div className={styles.zoomTitle}>
        <span aria-hidden="true"/><strong>{close} · {decimal(zoom)} – {decimal(zoom+10)}</strong><span aria-hidden="true"/>
      </div>
      <Axis t={t} low={zoom} high={zoom+10} value={onZoom?position:showSecond?second:undefined}
        marks={onZoom?[]:marks} name={close} move={onZoom?move:undefined}/>
    </>}
  </div>;
}

function Nudge({t,low,high,position,move}:{
  t:Tr;low:number;high:number;position:number;move:(n:number)=>void;
}){
  const big=high-low===100;
  return <div className={styles.controls}>
    {big && <Choice id="minus10" disabled={position<low+10} pick={()=>move(position-10)}>−0.10</Choice>}
    <Choice id="left" label={t('Move left one hundredth','Retroceder un centésimo')}
      disabled={position===low} pick={()=>move(position-1)}><ArrowLeft aria-hidden="true" size={17}/>−0.01</Choice>
    <output data-decimal-position={position}>{low===120
      ? (position-low)+(position-low===1?t(' step',' paso'):t(' steps',' pasos')) : decimal(position)}</output>
    <Choice id="right" label={t('Move right one hundredth','Avanzar un centésimo')}
      disabled={position===high} pick={()=>move(position+1)}>+0.01<ArrowRight aria-hidden="true" size={17}/></Choice>
    {big && <Choice id="plus10" disabled={position>high-10} pick={()=>move(position+10)}>+0.10</Choice>}
  </div>;
}

export function DecimalLines({code,locale,beat,onSolve}:ModelProps){
  const t=translate(locale),distance=code==='4.3G';
  const [phase,setPhase]=useState(0);
  const [position,setPosition]=useState(distance?0:120);
  const [marks,setMarks]=useState<number[]>([]);
  const [counts,setCounts]=useState<number[]>([]);
  const [entry,setEntry]=useState('');
  const [reading,setReading]=useState('');
  const [first,setFirst]=useState<number>();
  const [hint,setHint]=useState('');
  if(!distance && code!=='4.2H')throw new Error('Unsupported decimal line '+code);
  const placing=phase<(distance?2:1);
  const computing=phase===(distance?2:1);
  const low=distance?(phase===0?0:60):120;
  const high=low+(low===0?100:10);
  const goal=distance?(phase===0?60:65):127;
  const name=phase===0?'6/10':'0.65';
  const prompt=distance ? t('Mark ','Marca ')+name+t(' and give its distance from 0 in hundredths.',
    ' y expresa en centésimos su distancia desde 0.') :
    t('Mark the point 7 steps to the right of 1.20.','Marca el punto 7 pasos a la derecha de 1.20.');
  function advance(){
    setPhase(phase+1);setHint('');setEntry('');setReading('');
  }
  function move(n:number){setPosition(n);setHint('');}
  function checkPoint(){
    if(position!==goal){
      if(!distance)setHint(t('Start at 1.20. Count seven spaces, not the starting mark.',
        'Comienza en 1.20. Cuenta siete espacios sin contar la marca de inicio.'));
      else if(phase===0)setHint(t('Each tenth is ten hundredths. Count six jumps of ten from zero.',
        'Cada décimo equivale a diez centésimos. Cuenta seis saltos de diez desde cero.'));
      else setHint(t('The close-up starts at 0.60. Move five hundredths to the right.',
        'El intervalo ampliado comienza en 0.60. Avanza cinco centésimos a la derecha.'));
      return;
    }
    if(distance && whole(entry)!==goal){
      setHint(t('Your point is in place. Count hundredths all the way from zero, including the first six tenths.',
        'Tu punto está bien ubicado. Cuenta los centésimos desde cero, incluidos los primeros seis décimos.'));
      return;
    }
    setMarks([...marks,position]);
    if(distance)setCounts([...counts,whole(entry)!]);
    advance();
  }
  function checkValue(){
    if(distance){
      const gap=whole(entry);
      if(gap!==marks[1]-marks[0]){
        setHint(t('Count the spaces from 0.60 to 0.65, one hundredth per space.',
          'Cuenta los espacios entre 0.60 y 0.65. Cada espacio mide un centésimo.'));
        return;
      }
      setCounts([...counts,gap]);
    }else{
      const unit=hundredths(entry),value=hundredths(reading);
      if(unit!==1){
        setHint(t('The whole interval is one tenth. Divide it into ten equal spaces.',
          'El intervalo completo mide un décimo. Divídelo en diez espacios iguales.'));
        return;
      }
      if(value!==marks[0]){
        setHint(t('Add seven hundredths to 1.20. Keep the tenths digit in its place.',
          'Suma siete centésimos a 1.20. Conserva la cifra de los décimos en su posición.'));
        return;
      }
      setCounts([unit,value]);
    }
    advance();
  }
  function explain(n:number){
    if(first===undefined)setFirst(n);
    if(n!==1){
      setHint(distance?t('Compare 60 and 65 hundredths on the same scale.',
        'Compara 60 y 65 centésimos en la misma escala.') :
        t('A step is the space between two neighboring marks. Ten steps cover 0.10.',
          'Un paso es el espacio entre dos marcas consecutivas. Diez pasos cubren 0.10.'));
      return;
    }
    const drawing=distance ? [...marks,...counts,first??n,n] : [120,130,...marks,...counts,first??n,n];
    if(!validDecimalLines(code,drawing))throw new Error('Incomplete decimal construction');
    onSolve(distance?t('The two distances are 60 and 65 hundredths from zero.',
      'Las dos distancias desde cero son 60 y 65 centésimos.'):
      t('Seven equal steps of 0.01 take you from 1.20 to 1.27.',
        'Siete pasos iguales de 0.01 te llevan de 1.20 a 1.27.'),drawing);
  }
  return <div className={styles.frame} lang={locale} data-decimal-model={code}>
    {beat===2 && placing && <strong aria-live="polite">{prompt}</strong>}
    <View distance={distance} t={t} beat={beat} phase={phase} position={position} move={placing?move:undefined}/>
    {beat<2 ? <div className={styles.caption}>{beat===0 ?
      (distance?t('Measure each distance from zero.','Mide cada distancia desde cero.'):
        t('Find the interval from 1.2 to 1.3.', 'Busca el intervalo de 1.2 a 1.3.')) :
      t('One tenth contains ten hundredths.', 'Un décimo contiene diez centésimos.')}</div> :
      placing ? <>
        <Nudge t={t} low={low} high={high} position={position} move={move}/>
        <form className={styles.controls} onSubmit={event=>{event.preventDefault();checkPoint();}}>
          {distance && <label>{t('Hundredths from 0','Centésimos desde 0')}
            <input type="text" inputMode="numeric" autoComplete="off" maxLength={8}
              data-c3-input="distance" value={entry} onChange={e=>{setEntry(e.currentTarget.value);setHint('');}}/>
          </label>}
          <button className={styles.button} type="submit" data-c3-action="check-point" disabled={distance&&!entry.trim()}>
            {t('Check point','Comprobar punto')}
          </button>
        </form>
      </> : computing ?
        <form className={styles.task} onSubmit={event=>{event.preventDefault();checkValue();}}>
          <strong>{distance?t('How many hundredths separate the two points?', '¿Cuántos centésimos separan los dos puntos?')
            :t('Read one step and the marked point as decimals.', 'Escribe como decimales un paso y el punto marcado.')}</strong>
          <div className={styles.controls}>
            <label>{distance?t('Gap','Distancia'):t('One step','Un paso')}
              <input type="text" inputMode={distance?'numeric':'decimal'} autoComplete="off" maxLength={8}
                data-c3-input={distance?'gap':'unit'} value={entry} onChange={e=>{setEntry(e.currentTarget.value);setHint('');}}/>
            </label>
            {!distance && <label>{t('Point','Punto')}
              <input type="text" inputMode="decimal" autoComplete="off" maxLength={8}
                data-c3-input="decimal" value={reading} onChange={e=>{setReading(e.currentTarget.value);setHint('');}}/>
            </label>}
            <button className={styles.button} type="submit" data-c3-action={distance?'check-gap':'check-value'}
              disabled={!entry.trim()||(!distance&&!reading.trim())}>{t('Check','Comprobar')}</button>
          </div>
        </form> : <div className={styles.task}>
          <strong>{distance?t('How do the two distances compare?','¿Cómo se comparan las dos distancias?')
            :t('Why does the point show 1.27?','¿Por qué el punto representa 1.27?')}</strong>
          {explanations(distance,t).map((text,i)=><Choice key={i} id={'reason-'+i} pick={()=>explain(i)}>{text}</Choice>)}
        </div>}
    <div role="status" className={styles.hint} data-c3-feedback={hint?'hint':'idle'}>
      {hint && <Lightbulb size={18} aria-hidden="true"/>}{hint}
    </div>
  </div>;
}

export function DecimalLinesSketch({code,locale,drawing}:SketchProps){
  if(!validDecimalLines(code,drawing))return null;
  const distance=code==='4.3G',t=translate(locale);
  const first=drawing[5],final=drawing[6],choices=explanations(distance,t);
  const initial=first===final?t('First and final explanation','Explicación inicial y final'):
    t('First explanation','Primera explicación');
  const correction=t('Corrected explanation','Explicación corregida');
  return <div className={styles.frame} data-c3-sketch={code} lang={locale}>
    <View distance={distance} t={t} beat={2} phase={3} position={distance?drawing[1]:drawing[2]} record={drawing}/>
    <div className={styles.result} data-c3-result>
      {distance ? <>
        <span>6/10 = {drawing[2]}/100</span><span>0.65 = {drawing[3]}/100</span>
        <span>{drawing[3]}/100 − {drawing[2]}/100 = {drawing[4]}/100</span>
      </> : <span>{decimal(drawing[0])} + 7 × {decimal(drawing[3])} = {decimal(drawing[4])}</span>}
    </div>
    <div className={styles.explanation} role="group" aria-label={initial}
      data-first-explanation={first} data-final-explanation={first===final?final:undefined}>
      <b>{initial}</b><span>{choices[first]}</span>
    </div>
    {first!==final && <div className={styles.explanation} role="group" aria-label={correction}
      data-final-explanation={final}>
      <b>{correction}</b><span>{choices[final]}</span>
    </div>}
  </div>;
}

// In 4.2H the step size is itself a question. Moving a circle only counts
// steps. Review plots the submitted decimals, never the scratch positions.
export function DecimalLinesRetest({code,locale,values,choose}:RetestProps) {
  const [positions,setPositions]=useState<Partial<Record<string,number>>>({});
  if(code!=='4.3G'&&code!=='4.2H')return null;
  const t=translate(locale),trail=code==='4.3G';
  const countSteps=!trail && Boolean(choose);
  const names=trail?['A','B']:['P','Q'];
  const low=trail?0:250,high=trail?100:260;
  return <div className={styles.frame} data-independent-decimal-lines={code} lang={locale}>
    {choose && <div className={styles.caption}>{countSteps
      ? t('Move the circles to count steps. Type all three decimals below. Only the numbers you type will be submitted.',
        'Mueve los círculos para contar pasos. Escribe los tres decimales abajo. Solo se enviarán los números que escribas.')
      : t('Move each circle or enter a decimal below. The dashed circles are unmarked.',
        'Mueve cada círculo o escribe un decimal abajo. Los círculos de línea discontinua aún no tienen respuesta.')}</div>}
    <div className={styles.retestAxes}>
      {names.map((id,i)=>{
        const field=trail?i:i+1;
        // The question measures P from the left and Q from the right.
        const start=id==='Q'?high:low;
        const raw=countSteps?undefined:values[field];
        const converted=countSteps?positions[id]:raw===undefined?undefined:hundredths(String(raw));
        const value=converted!==undefined&&converted>=low&&converted<=high?converted:undefined;
        const caption=t('Point ','Punto ')+id;
        const status=value!==undefined ? (countSteps?stepsFrom(t,start,value):decimal(value)) :
          countSteps?t('Start at ','Empieza en ')+decimal(start):
          raw===undefined?t('Unmarked','Sin marcar'):String(raw)+t(' · Outside this scale',' · Fuera de esta escala');
        const move=choose?(n:number)=>{
          if(countSteps)setPositions(previous=>({...previous,[id]:n}));
          else choose(field,decimal(n));
        }:undefined;
        const marks=!choose&&value!==undefined?[{value,name:id}]:[];
        return <section key={id} className={styles.retestPoint} data-decimal-retest-point={id}
          data-marker={converted??(raw===undefined?'blank':'outside')} data-recorded-decimal={raw} aria-label={caption}>
          <strong>{caption} · <span aria-live="polite">{status}</span></strong>
          <Axis t={t} low={low} high={high} start={start} name={caption} marks={marks} value={value} move={move} retest={id} countSteps={countSteps}/>
          {move && <div className={styles.controls}>
            {[-1,1].map(change=>{
              const left=change===-1;
              const direction=left?t('One step left','Un paso a la izquierda'):t('One step right','Un paso a la derecha');
              const label=countSteps?direction:left?t('minus one hundredth','menos un centésimo'):t('plus one hundredth','más un centésimo');
              return <Choice id={id+(left?'-minus':'-plus')} key={change}
                disabled={(value??(countSteps?start:undefined))===(left?low:high)} label={caption+' · '+label}
                pick={()=>move(Math.max(low,Math.min(high,(value??start)+change)))}>
                {countSteps?direction:left?'−0.01':'+0.01'}
              </Choice>;
            })}
          </div>}
        </section>;
      })}
    </div>
  </div>;
}

'use client';

import {useState, type KeyboardEvent, type PointerEvent, type ReactNode} from 'react';
import {ArrowLeft, ArrowRight, Check, Lightbulb, Undo2} from 'lucide-react';
import {patternPositions,validPatternTable} from '@/lib/texas-pattern-table';
import styles from './pattern-table.module.css';

type Base={code:string;locale:'en'|'es'};
type Tr=(en:string,es:string)=>string;
const translate=(locale:Base['locale']):Tr=>(en,es)=>locale==='es'?es:en;
const sequence=(n:number)=>Array.from({length:n},(_,i)=>i+1);
const token=(value:number)=>value===0?'n':String(value);
const expression=(rule:number[],n?:number)=>{
  const value=(i:number)=>rule[i]===undefined?'□':rule[i]===0 && n!==undefined?String(n):token(rule[i]);
  return value(0)+' × '+value(1)+' + '+value(2);
};

function Action({id,pick,label,disabled,children}:{
  id:string;pick:()=>void;label?:string;disabled?:boolean;children:ReactNode;
}){
  return <button type="button" data-pattern-action={id} className={styles.button}
    onClick={pick} aria-label={label} disabled={disabled}>{children}</button>;
}

function Tiles({n,t}:{n:number;t:Tr}){
  const grouped=n===1?t('1 group of 3','1 grupo de 3'):n+t(' groups of 3',' grupos de 3');
  const fixed=t('2 fixed','2 fijas');
  return <div data-pattern-position={n} className={styles.model}>
    <strong>{t('Position','Posición')} <i>n</i> = {n}</strong>
    <div className={styles.tileRow} role="img" aria-label={grouped+
      t(' teal tiles and 2 fixed gold tiles.', ' fichas de color verde azulado y 2 fichas doradas fijas.')}>
      <div className={styles.groups} style={{gridTemplateColumns:'repeat('+n+', minmax(0,1fr))',maxWidth:n*39}}>
        {sequence(n).map(id=><span className={styles.stack} key={id} data-tile-group={id}>
          {sequence(3).map(k=><i key={k} data-teal-tile/>)}
        </span>)}
      </div>
      <b aria-hidden="true">+</b>
      <div className={styles.gold}>
        <i data-gold-tile/><i data-gold-tile/>
      </div>
    </div>
    <div className={styles.legend}><span>{grouped}</span><span>{fixed}</span></div>
  </div>;
}

function Explorer({n,t,move}:{n:number;t:Tr;move:(n:number)=>void}){
  const clamp=(value:number)=>Math.max(1,Math.min(10,value));
  const x=(k:number)=>50+(k-1)*60;
  function position(event:PointerEvent<SVGSVGElement>){
    const svg=event.currentTarget;
    if(!svg.hasPointerCapture(event.pointerId))return;
    const matrix=svg.getScreenCTM();
    if(!matrix)return;
    const point=new DOMPoint(event.clientX,event.clientY).matrixTransform(matrix.inverse());
    move(clamp(1+Math.round((point.x-50)/60)));
  }
  function key(event:KeyboardEvent<SVGGElement>){
    const targets:Record<string,number>={ArrowRight:n+1,ArrowLeft:n-1,ArrowUp:n+1,ArrowDown:n-1,Home:1,End:10};
    if(!Object.hasOwn(targets,event.key))return;
    event.stopPropagation();
    event.preventDefault();
    move(clamp(targets[event.key]));
  }
  return <div className={styles.explorer}>
    <Tiles n={n} t={t}/>
    <svg className={styles.slider} role="group" viewBox="0 0 640 132" data-pattern-board
      aria-label={t('Choose a position from 1 to 10','Elige una posición del 1 al 10')}
      onPointerDown={event=>{
        if(!event.isPrimary || event.button!==0)return;
        event.currentTarget.setPointerCapture(event.pointerId);
        event.currentTarget.querySelector<SVGGElement>('[data-pattern-handle]')?.focus({preventScroll:true});
        position(event);
      }} onPointerMove={position} onPointerUp={position}>
      <rect width="640" height="132" fill="transparent"/>
      <path d="M50 62H590" stroke="#93add0" strokeWidth="7" strokeLinecap="round"/>
      <path d={'M50 62H'+x(n)} stroke="#1d5bbc" strokeWidth="7" strokeLinecap="round"/>
      {sequence(10).map(k=><g key={k} data-pattern-tick={k}>
        <path d={'M'+x(k)+' 44V80'} stroke="#254f82" strokeWidth="3.5"/>
        <text x={x(k)} y="121" textAnchor="middle" fontWeight="730" fontSize="32" fill="#183b68">{k}</text>
      </g>)}
      <g className={styles.handle} data-pattern-handle role="slider" tabIndex={0} aria-orientation="horizontal"
        aria-label={t('Position n. Use the arrow keys, Home or End.','Posición n. Usa las flechas, Inicio o Fin.')}
        aria-valuemin={1} aria-valuemax={10} aria-valuenow={n} aria-valuetext={t('Position ','Posición ')+n}
        transform={'translate('+x(n)+' 62)'} onKeyDown={key}>
        <circle r="44" fill="transparent"/>
        <circle r="24" fill="#ffce60" stroke="#784508" strokeWidth="4"/>
        <path d="M-14 0H14M-8-6L-14 0L-8 6M8-6L14 0L8 6" fill="none"
          stroke="#673804" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round"/>
      </g>
      {/* The transparent hit strip starts and ends at the tick centers. */}
      <rect x="50" y="26" width="540" height="72" fill="transparent" data-pattern-track/>
    </svg>
    <div className={styles.move}>
      <Action id="previous" label={t('Previous position','Posición anterior')} disabled={n===1} pick={()=>move(n-1)}>
        <ArrowLeft aria-hidden="true" size={19}/>
      </Action>
      <output data-position-readout={n}>{t('Input','Entrada')} · {n}</output>
      <Action id="next" label={t('Next position','Posición siguiente')} disabled={n===10} pick={()=>move(n+1)}>
        <ArrowRight aria-hidden="true" size={19}/>
      </Action>
    </div>
  </div>;
}

function reasons(t:Tr){
  return [
    t('The input is the number of tiles, so position 10 has 10 tiles.',
      'La entrada es la cantidad de fichas, así que la posición 10 tiene 10 fichas.'),
    t('The input counts groups of three. Add the two gold tiles just once to get the output.',
      'La entrada indica cuántos grupos de tres hay. Suma las dos fichas doradas una sola vez para obtener la salida.'),
    t('Add two gold tiles to every group of three.',
      'Suma dos fichas doradas a cada grupo de tres.'),
  ];
}

function WorkTable({t,rule,values,order,active,move,edit,check,invalid}:{
  t:Tr;rule:number[];values:readonly string[];order:number[];active?:number;
  move?:(n:number)=>void;edit?:(index:number,value:string)=>void;check?:(index:number)=>void;invalid?:boolean;
}){
  return <table className={styles.work} data-pattern-table>
    <caption>{t('Input-output table','Tabla de entradas y salidas')}</caption>
    <thead><tr>
      <th scope="col">{t('Input','Entrada')} <i>n</i></th>
      <th scope="col">{t('Expression','Expresión')}</th>
      <th scope="col">{t('Output','Salida')}</th>
    </tr></thead>
    <tbody>{patternPositions.map((n,i)=>{
      const done=order.includes(n),selected=active===n;
      const label=t('Position ','Posición ')+n;
      return <tr key={n} data-pattern-row={n} data-current={selected} data-confirmed={done}>
        <th scope="row">
          {move?<Action id={'position-'+n} label={label} pick={()=>move(n)}>{n}</Action>:n}
        </th>
        <td data-pattern-expression={n}>{expression(rule,n)}</td>
        <td>{done ? <span data-pattern-value={n} className={styles.value}>
          <Check size={16} aria-hidden="true"/>{values[i]}
        </span> : <>
          <input type="text" inputMode="numeric" maxLength={8} autoComplete="off" data-pattern-input={'value-'+n}
            value={values[i]} aria-label={label+t(' · Output',' · Salida')}
            disabled={!selected} aria-invalid={selected && invalid}
            onChange={event=>edit?.(i,event.currentTarget.value)}
            onKeyDown={event=>{
              if(event.key==='Enter'){
                event.preventDefault();
                if(values[i].trim()!=='')check?.(i);
              }
            }}/>
        </>}</td>
      </tr>;
    })}</tbody>
  </table>;
}

function RuleBuilder({t,rule,choose,undo}:{
  t:Tr;rule:number[];choose:(value:number)=>void;undo:()=>void;
}){
  const prompt=[
    t('Choose the first factor for the teal groups.', 'Elige el primer factor para los grupos de color verde azulado.'),
    t('Choose the other factor.', 'Elige el otro factor.'),
    t('Which number stays fixed as the position changes?', '¿Qué número se mantiene fijo al cambiar de posición?'),
  ][rule.length];
  return <div className={styles.stackPanel}>
    <Tiles n={2} t={t}/>
    <div className={styles.formula} data-pattern-rule aria-live="polite">{expression(rule)}</div>
    <strong aria-live="polite">{prompt}</strong>
    <div className={styles.actions} role="group" aria-label={prompt}>
      {[3,0,2].map(value=><Action key={value} id={'token-'+token(value)} pick={()=>choose(value)}>
        {value===0?<i>n</i>:value}
      </Action>)}
      <Action id="undo" disabled={rule.length===0} pick={undo}>
        <Undo2 size={17} aria-hidden="true"/>{t('Undo','Deshacer')}
      </Action>
    </div>
  </div>;
}

export function PatternTable({code,locale,beat,onSolve}:Base & {
  beat:number;onSolve:(message:string,drawing:number[])=>void;
}){
  const t=translate(locale);
  const [rule,setRule]=useState<number[]>([]);
  const [n,setPosition]=useState(1);
  const [rows,setRows]=useState(()=>patternPositions.map(()=>''));
  const [order,setOrder]=useState<number[]>([]);
  const [hint,setHint]=useState('');
  const [first,setFirst]=useState<number>();
  if(code!=='4.5B')throw new Error('Unknown term-position activity '+code);
  const index=patternPositions.findIndex(position=>position===n);
  const complete=order.length===patternPositions.length;
  const done=order.includes(n);
  const move=(position:number)=>{setPosition(position);setHint('');};

  function choose(value:number){
    if(rule.length<2 && (value===2 || rule.includes(value))){
      setHint(value===2?t('The two gold tiles stay outside the groups.',
        'Las dos fichas doradas quedan fuera de los grupos.') :
        t('Use the number of groups and the number of tiles in each group, once each.',
          'Usa una vez la cantidad de grupos y una vez la cantidad de fichas de cada grupo.'));
      return;
    }
    if(rule.length===2 && value!==2){
      setHint(t('Count only the gold tiles for the last box.', 'Cuenta solo las fichas doradas para la última casilla.'));
      return;
    }
    setRule([...rule,value]);setHint('');
  }
  function edit(i:number,value:string){
    setRows(prev=>prev.map((old,k)=>i===k?value:old));
    setHint('');
  }
  function check(i:number){
    if(i<0||patternPositions[i]!==n||done)return;
    const entry=rows[i].trim();
    if(!/^\d{1,3}$/.test(entry)){
      setHint(t('Use digits to enter one whole number.', 'Usa cifras para escribir un número entero.'));
      return;
    }
    const value=Number(entry);
    if(value!==3*n+2){
      if(value===n)setHint(t('That is the input. Count all the tiles for the output.',
        'Esa es la entrada. Cuenta todas las fichas para obtener la salida.'));
      else if(value===3*n)setHint(t('The teal groups are correct. Include the two fixed tiles.',
        'Los grupos de color verde azulado están bien. Incluye las dos fichas fijas.'));
      else setHint(t('Multiply the position by three. Add the two gold tiles once.',
        'Multiplica la posición por tres. Suma las dos fichas doradas una vez.'));
      return;
    }
    edit(i,String(value));
    setOrder([...order,n]);
  }
  function explain(value:number){
    if(first===undefined)setFirst(value);
    if(value!==1){
      setHint(value===0?t('Position 10 means ten groups. Count the tiles in those groups and the fixed pair.',
        'La posición 10 indica diez grupos. Cuenta las fichas de esos grupos y el par fijo.'):
        t('Compare positions 1 and 10. Both have exactly two gold tiles.',
          'Compara las posiciones 1 y 10. Las dos tienen exactamente dos fichas doradas.'));
      return;
    }
    const drawing=[...rule,...order,...rows.map(Number),first??value,value];
    if(!validPatternTable(drawing))throw new Error('Incomplete input-output table');
    onSolve(t('At position 10, ten groups of three and two more tiles give 32 tiles.',
      'En la posición 10, diez grupos de tres y dos fichas más dan 32 fichas.'),drawing);
  }
  return <div className={styles.frame} data-pattern-model={code} lang={locale}>
    {beat===0?<div className={styles.preview}>
      <Tiles n={1} t={t}/><ArrowRight size={22} aria-hidden="true"/><Tiles n={2} t={t}/>
    </div>:beat===1?<div className={styles.previewRule}>
      <Tiles n={2} t={t}/>
      <div className={styles.stackPanel}>
        <strong>{t('Input · Position','Entrada · Posición')}</strong>
        <div className={styles.formula}><i>n</i> = 2</div>
        <strong>{t('Output · Number of tiles','Salida · Cantidad de fichas')}</strong>
        <div className={styles.formula}>3 × <i>n</i> + 2</div>
      </div>
    </div>:beat===2 && (rule.length<3?
      <RuleBuilder t={t} rule={rule} choose={choose} undo={()=>{setRule(rule.slice(0,-1));setHint('');}}/>
      : <>
        <div className={styles.formula} data-pattern-rule>{expression(rule)}</div>
        <div className={styles.layout}>
          <div className={styles.stackPanel}>
            {complete?<Tiles n={10} t={t}/>:<>
              <Explorer n={n} t={t} move={move}/>
              <strong data-pattern-substitution={n}>{expression(rule,n)} = {done?rows[index]:'?'}</strong>
              <span className={styles.instruction}>{t('Drag the gold circle or select an input in the table.',
                'Arrastra el círculo dorado o elige una entrada de la tabla.')}</span>
            </>}
          </div>
          <WorkTable t={t} rule={rule} values={rows} order={order}
            active={complete?undefined:n} move={complete?undefined:move} edit={edit} check={check}
            invalid={Boolean(hint) && !complete}/>
        </div>
        {!complete?<div className={styles.actions} aria-live="polite">
          <strong>{order.length} / 5 {t('rows checked','filas comprobadas')}</strong>
          {index<0 || done ? <span>{t('Choose another input in the table.', 'Elige otra entrada de la tabla.')}</span> :
            <Action id={'check-'+n} disabled={!rows[index].trim()} pick={()=>check(index)}>
              {t('Check position ','Comprobar posición ')}{n}
            </Action>}
        </div> : <div className={styles.stackPanel}>
          <strong>{t('Why does position 10 give 32 tiles?', '¿Por qué la posición 10 tiene 32 fichas?')}</strong>
          {reasons(t).map((reason,i)=><Action key={i} id={'reason-'+i} pick={()=>explain(i)}>{reason}</Action>)}
        </div>}
      </>)}
    <div className={styles.hint} role="status" data-c4-feedback={hint?'hint':'idle'}>
      {hint && <Lightbulb size={19} aria-hidden="true"/>}{hint}
    </div>
  </div>;
}

export function PatternTableSketch({code,locale,drawing}:Base & {drawing:number[]}){
  if(code!=='4.5B'||!validPatternTable(drawing))return null;
  const t=translate(locale),rule=drawing.slice(0,3),order=drawing.slice(3,8),values=drawing.slice(8,13).map(String);
  const [first,final]=drawing.slice(-2),choices=reasons(t);
  return <div className={styles.frame} data-c4-sketch={code} data-pattern-sketch={code} lang={locale}>
    <div className={styles.formula} data-pattern-rule>{expression(rule)}</div>
    <div className={styles.layout}>
      <div className={styles.stackPanel}>
        <Tiles n={10} t={t}/>
        <strong data-c4-result>{expression(rule,10)} = {values[4]}</strong>
      </div>
      <WorkTable t={t} rule={rule} order={order} values={values}/>
    </div>
    <div className={styles.instruction} data-pattern-order={order.join(',')}>
      {t('Order checked','Orden de comprobación')} · {order.join(' → ')}
    </div>
    <div className={styles.explanations}>
      {first!==final&&<div data-first-explanation={first}>
        <b>{t('First explanation','Primera explicación')}</b><span>{choices[first]}</span>
      </div>}
      <div data-final-explanation={final} data-first-explanation={first===final?first:undefined}>
        <b>{first===final?t('First explanation · Correct','Primera explicación · Correcta'):t('Final explanation','Explicación final')}</b>
        <span>{choices[final]}</span>
      </div>
    </div>
  </div>;
}

// The independent example uses beads. Read back only the five entries
// provided by the host, preserving a blank, an explicit zero and an error.
export function PatternTableRetest({code,locale,values,choose}:Base & {
  values:readonly (number|undefined)[];choose?:(index:number,value:string)=>void;
}){
  if(code!=='4.5B')return null;
  const t=translate(locale);
  return <div className={styles.frame} data-pattern-retest data-c4-retest-table={code} lang={locale}>
    <div className={styles.beads} role="img" aria-label={t(
      'One group of four teal beads and a single fixed gold bead.',
      'Un grupo de cuatro cuentas de color verde azulado y una cuenta dorada fija.')}>
      <div>
        <span>{sequence(4).map(i=><i key={i} data-teal-bead/>)}</span>
        {t('One group','Un grupo')}
      </div>
      <div>
        <span><i data-gold-bead/></span>
        {t('Fixed bead','Cuenta fija')}
      </div>
    </div>
    <table className={styles.retest}>
      <caption>{choose?t('Your table','Tu tabla'):t('Recorded table','Tabla registrada')}</caption>
      <thead><tr><th scope="col">{t('Position','Posición')}</th><th scope="col">{t('Number of beads','Cantidad de cuentas')}</th></tr></thead>
      <tbody>{[1,2,3,5,12].map((n,i)=><tr key={n}>
        <th scope="row">{n}</th>
        <td data-pattern-response={n} data-value={values[i]??'blank'} aria-live={choose?'polite':undefined}>
          {values[i]===undefined?<span aria-label={t('Blank','En blanco')}>—</span>:String(values[i])}
        </td>
      </tr>)}</tbody>
    </table>
  </div>;
}

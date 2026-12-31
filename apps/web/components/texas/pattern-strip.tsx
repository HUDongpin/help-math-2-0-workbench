'use client';

import {ArrowLeftRight, Lightbulb, Minus, Plus, Undo2} from 'lucide-react';
import {useState, type KeyboardEvent, type PointerEvent, type ReactNode} from 'react';
import {stripEquations,validPatternStrip} from '@/lib/texas-pattern-strip';
import styles from './pattern-strip.module.css';

type Locale='en'|'es';
type Props={code:string;locale:Locale};
type Tr=(en:string,es:string)=>string;
const translate=(locale:Locale):Tr=>(en,es)=>locale==='es'?es:en;
const indices=(n:number)=>Array.from({length:n},(_,i)=>i);
const full=120, size=8, maxGroups=full/size;
const reasonLabels=[
  ['r counts the cards the groups received.', 'La r indica cuántas tarjetas recibieron los grupos.'],
  ['r counts the cards the teacher kept. Together with the 72 given out, they make 120.',
    'La r indica cuántas tarjetas le quedan a la maestra. Junto con las 72 repartidas, suman 120.'],
  ['r counts the groups.', 'La r indica cuántos grupos hay.'],
] as const;
const tokens=[
  ['120','120'],['9','9'],['8','8'],['r','r'],['times','×'],['plus','+'],['minus','−'],['equals','='],
] as const;
const tokenNames:Record<string,readonly [string,string]>={
  times:['Times','Por'],plus:['Plus','Más'],minus:['Minus','Menos'],equals:['Equals','Igual a'],
};

function Action({id,label,children,pick,disabled}:{
  id:string;label?:string;children:ReactNode;pick:()=>void;disabled?:boolean;
}){
  return <button type="button" className={styles.action} data-c4-action={id} aria-label={label}
    onClick={pick} disabled={disabled}>{children}</button>;
}

function Task({prompt,children}:{prompt:string;children:ReactNode}){
  return <div className={styles.task} role="group" aria-label={prompt}>
    <strong aria-live="polite">{prompt}</strong>
    <div className={styles.actions}>{children}</div>
  </div>;
}

// Each packet consumes 40 of the 600 drawing units. The leftover segment
// has exactly the width of the cards remaining, including zero at 15 packets.
function CardStrip({t,groups,left=false,letter=false,shared,remaining,change,preview=false}:{
  t:Tr;groups:number;left?:boolean;letter?:boolean;shared?:number;remaining?:number;
  change?:(groups:number)=>void;preview?:boolean;
}){
  const unused=600-40*groups;
  const restX=left?0:40*groups;
  const groupX=left?unused:0;
  const part=letter?t('The part labeled r','La parte marcada con r'):
    t('The part marked with a question mark','La parte con el signo de interrogación');
  const description=groups===0?t('One strip for 120 cards','Una tira de 120 tarjetas'):
    (groups===1?t('1 group of 8 cards','1 grupo de 8 tarjetas'):groups+t(' groups of 8 cards',' grupos de 8 tarjetas'))+
    (unused>0?'. '+part+(left?t(' is on the left',' está a la izquierda'):t(' is on the right',' está a la derecha')):'');
  return <div className={styles.strip} data-strip-model data-group-count={groups}
    data-letter-side={letter?(left?'left':'right'):undefined}>
    <div className={styles.bracket}><b>{t('120 cards','120 tarjetas')}</b></div>
    <svg viewBox="0 0 600 98" role="img" aria-label={description} className={styles.diagram}>
      <rect width="600" height="98" fill="#e6eef9"/>
      {indices(groups).map(k=><g key={k} data-strip-group={k+1} transform={'translate('+(groupX+40*k)+' 0)'}>
        <rect width="40" height="98" fill={k%2===0?'#106e63':'#145b96'}/>
        <text x="20" y="35" textAnchor="middle" fontWeight="760" fontSize="29" fill="#fff">8</text>
        {indices(8).map(j=><rect key={j} x={6+15*(j%2)} y={45+12*Math.floor(j/2)}
          width="13" height="9" rx="1.5" fill="#f3fcff" data-strip-card/>)}
        {k>0&&<line x1="0" y1="0" x2="0" y2="98" stroke="white" strokeWidth="2"/>}
      </g>)}
      <rect x={restX} y="0" width={unused} height="98" fill={letter?'#ffe29a':'#e6eef9'} data-strip-remainder/>
      {groups===0&&!change&&<g>
        {indices(6).map(k=><g key={k} transform={'translate('+(20+k*25)+' 23)'}>
          <rect width="35" height="51" x="2" y="3" rx="5" fill="#a1bddb"/>
          <rect width="35" height="51" rx="5" fill="white" stroke="#3265a1" strokeWidth="2"/>
          <path d="M8 14H27M8 24H23M8 34H24" stroke="#428277" strokeWidth="2.6" strokeLinecap="round"/>
        </g>)}
        <text x="356" y="59" textAnchor="middle" fill="#184785" fontSize="31" fontWeight="700">
          {t('All 120 cards','Las 120 tarjetas')}
        </text>
      </g>}
      {groups>0&&unused>0&&<>
        <line x1={left?unused:restX} y1="0" x2={left?unused:restX} y2="98"
          stroke={letter?'#975900':'#44658b'} strokeWidth="3" strokeDasharray={letter?'none':'7 5'}/>
        <text x={restX+unused/2} y="60" textAnchor="middle" fontSize="34" fontWeight="730"
          fontStyle={letter?'italic':'normal'} fill={letter?'#794307':'#44658b'}>{letter?'r':'?'}</text>
      </>}
      {change&&indices(maxGroups-1).map(k=><path key={k} d={'M'+40*(k+1)+' 0v10'}
        stroke={k<groups?'#d8f7f2':'#597aa6'} strokeWidth="2"/>)}
      <rect x="1" y="1" width="598" height="96" fill="none" stroke="#234e7b" strokeWidth="2"/>
    </svg>
    {change&&<GroupSlider t={t} groups={groups} change={change}/>}
    {letter&&<div className={styles.labels} data-left={left}>
      <div>
        <span>{t('Given out','Repartidas')}</span>
        <b data-strip-shared={shared??'blank'}>{shared??'9 × 8'}</b>
      </div>
      <div>
        <span>{t('Left','Quedan')}</span>
        <b data-strip-left={remaining??'blank'}>{remaining===undefined?'r':'r = '+remaining}</b>
      </div>
    </div>}
    {preview&&groups>0&&<span className={styles.tip}>
      {t('Each blue or green part holds 8 cards.', 'Cada parte azul o verde contiene 8 tarjetas.')}
    </span>}
  </div>;
}

function GroupSlider({groups,t,change}:{groups:number;t:Tr;change:(n:number)=>void}){
  function locate(event:PointerEvent<HTMLDivElement>){
    const node=event.currentTarget;
    if(!node.hasPointerCapture(event.pointerId))return;
    const rect=node.getBoundingClientRect();
    const n=Math.round(maxGroups*(event.clientX-rect.left)/rect.width);
    change(Math.max(0,Math.min(maxGroups,n)));
  }
  function key(event:KeyboardEvent<HTMLDivElement>){
    const keys:Record<string,number>={
      ArrowLeft:groups-1,ArrowRight:groups+1,ArrowDown:groups-1,ArrowUp:groups+1,
      PageDown:groups-5,PageUp:groups+5,Home:0,End:maxGroups,
    };
    if(!Object.hasOwn(keys,event.key))return;
    event.preventDefault();event.stopPropagation();
    change(Math.max(0,Math.min(maxGroups,keys[event.key])));
  }
  return <>
    <div className={styles.track} role="slider" tabIndex={0} aria-valuemin={0} aria-valuemax={maxGroups}
      aria-valuenow={groups} aria-valuetext={groups===1?t('1 group of eight','1 grupo de ocho'):groups+t(' groups of eight',' grupos de ocho')}
      aria-orientation="horizontal" aria-label={t('Number of groups. Use arrow keys or drag.',
        'Número de grupos. Usa las flechas o arrastra.')} data-strip-track
      onKeyDown={key} onPointerDown={event=>{
        if(!event.isPrimary||event.button!==0)return;
        event.currentTarget.setPointerCapture(event.pointerId);
        event.currentTarget.focus({preventScroll:true});
        locate(event);
      }} onPointerMove={locate} onPointerUp={locate}>
      <span className={styles.rail}/>
      <span className={styles.fill} style={{width:groups*100/maxGroups+'%'}}/>
      {indices(maxGroups+1).map(i=><span key={i} data-strip-tick={i} className={styles.tick}
        style={{left:i*100/maxGroups+'%'}}>{i%5===0&&<b>{i}</b>}</span>)}
      <span className={styles.handle} data-strip-handle style={{left:groups*100/maxGroups+'%'}}/>
    </div>
    <div className={styles.adjust}>
      <Action id="group-minus" label={t('Remove one group','Quitar un grupo')} pick={()=>change(groups-1)} disabled={groups===0}>
        <Minus aria-hidden="true" size={18}/>
      </Action>
      <output data-strip-count>{groups} {groups===1?t('group','grupo'):t('groups','grupos')}</output>
      <Action id="group-plus" label={t('Add one group','Añadir un grupo')} pick={()=>change(groups+1)} disabled={groups===maxGroups}>
        <Plus aria-hidden="true" size={18}/>
      </Action>
    </div>
  </>;
}

function Equation({tokens:chosen,strategy,t}:{tokens?:string[];strategy?:number;t:Tr}){
  const value=strategy!==undefined?stripEquations[strategy]:[...(chosen??[]),'□'].join(' ');
  return <div className={styles.equation} data-strip-equation={strategy??'building'} aria-live="polite">
    <span>{t('Equation','Ecuación')}</span><strong>{value}</strong>
  </div>;
}

function CountField({id,t,onCheck}:{id:'shared'|'left';t:Tr;onCheck:(n:number|undefined)=>boolean}){
  const [entry,setEntry]=useState('');
  const [error,setError]=useState(false);
  const prompt=id==='shared'?t('How many cards did the nine groups receive in all?',
    '¿Cuántas tarjetas recibieron en total los nueve grupos?'):t('How many cards are left with the teacher?',
    '¿Cuántas tarjetas le quedan a la maestra?');
  return <form className={styles.task} onSubmit={event=>{
    event.preventDefault();
    const n=/^\d{1,3}$/.test(entry.trim())?Number(entry.trim()):undefined;
    if(!onCheck(n))setError(true);
  }}>
    <strong>{prompt}</strong>
    <div className={styles.actions}>
      <label>{id==='shared'?'9 × 8 =':'r ='}
        <input type="text" inputMode="numeric" autoComplete="off" data-c4-input={id} aria-label={prompt}
          required maxLength={5} value={entry} aria-invalid={error} onChange={event=>{
            setEntry(event.target.value);setError(false);
          }}/></label>
      <button type="submit" className={styles.action} data-c4-action={'check-'+id} disabled={!entry.trim()}>
        {t('Check','Comprobar')}
      </button>
    </div>
  </form>;
}

export function PatternStrip({code,locale,beat,onSolve}:Props & {
  beat:number;onSolve:(message:string,drawing:number[])=>void;
}){
  const t=translate(locale);
  const [phase,setPhase]=useState<'size'|'groups'|'letter'|'equation'|'shared'|'left'|'reason'>('size');
  const [groups,setGroups]=useState(0);
  const [flipped,setFlipped]=useState(false);
  const [written,setWritten]=useState<string[]>([]);
  const [strategy,setStrategy]=useState<number>();
  const [shared,setShared]=useState<number>();
  const [remaining,setRemaining]=useState<number>();
  const [first,setFirst]=useState<number>();
  const [hint,setHint]=useState('');
  if(code!=='4.5A')return null;
  const active=beat===2;
  const letter=active&& !['size','groups','letter'].includes(phase);
  function advance(next:typeof phase){setHint('');setPhase(next);}
  function token(symbol:string){
    const next=[...written,symbol];
    const joined=next.join(' ');
    const match=stripEquations.indexOf(joined);
    if(match>=0){setStrategy(match);advance('shared');return;}
    if(!stripEquations.some(eq=>eq.startsWith(joined+' '))){
      setHint(t('Use multiplication for the equal groups. The amount given out plus r equals the starting amount.',
        'Multiplica para contar los grupos iguales. La cantidad repartida más r da la cantidad inicial.'));
      return;
    }
    setWritten(next);setHint('');
  }
  function check(n:number|undefined){
    if(n===undefined){
      setHint(t('Enter a whole number of cards using digits.', 'Escribe la cantidad de tarjetas con cifras enteras.'));
      return false;
    }
    if(phase==='shared'){
      if(n!==groups*size){
        setHint(t('There are nine groups of eight. Count by eights or multiply.',
          'Son nueve grupos de ocho. Cuenta de ocho en ocho o multiplica.'));
        return false;
      }
      setShared(n);advance('left');return true;
    }
    if(shared===undefined||n+shared!==full){
      setHint(t('Add your answer to the cards given out. The sum must be 120.',
        'Suma tu respuesta a las tarjetas repartidas. La suma debe ser 120.'));
      return false;
    }
    setRemaining(n);advance('reason');return true;
  }
  function explain(n:number){
    if(n!==1){
      setFirst(first??n);
      setHint(n===0?t('The colored groups show 72 cards. Which part does r label?',
        'Los grupos de colores representan 72 tarjetas. ¿Qué parte lleva la letra r?'):
        t('There are nine groups. The letter stands for a number of cards.',
          'Hay nueve grupos. La letra representa una cantidad de tarjetas.'));
      return;
    }
    onSolve(t('The groups received 72 cards. The remaining 48 bring the total back to 120.',
      'Los grupos recibieron 72 tarjetas. Con las 48 restantes se completan las 120.'),
      [size,groups,Number(flipped),strategy!,shared!,remaining!,first??n,n]);
  }
  return <div className={styles.lab} data-pattern-strip={code} lang={locale} data-strip-phase={active?phase:'listen'}>
    <CardStrip t={t} groups={active?groups:beat===1?3:0} left={flipped} letter={letter}
      preview={!active} shared={shared} remaining={remaining}
      change={active&&phase==='groups'?n=>{setGroups(n);setHint('');}:undefined}/>
    {active&&phase==='size'&&<Task prompt={t('There are 9 groups. How many cards go in each group?',
      'Hay 9 grupos. ¿Cuántas tarjetas recibe cada grupo?')}>
      {[8,9,120].map(n=><Action key={n} id={'size-'+n} pick={()=>{
        if(n===size)advance('groups');
        else setHint(n===9?t('Nine counts the groups. How many cards does each get?',
          'Nueve indica cuántos grupos hay. ¿Cuántas tarjetas recibe cada uno?'):
          t('120 is the whole supply. Find the size of just one group.',
            '120 es la cantidad inicial. Busca la cantidad de un solo grupo.'));
      }}>{n}</Action>)}
    </Task>}
    {active&&phase==='groups'&&<Task prompt={t('Drag the gold marker or use + and − to show all 9 groups.',
      'Arrastra el punto dorado o usa + y − para mostrar los 9 grupos.')}>
      <Action id="check-groups" disabled={groups===0} pick={()=>{
        if(groups===9)advance('letter');
        else setHint(groups<9?t('Add more groups. Each part stands for 8 cards.',
          'Añade más grupos. Cada parte representa 8 tarjetas.'):
          t('Remove some groups. Stop after the ninth group.',
            'Quita algunos grupos. Detente en el noveno grupo.'));
      }}>{t('Check groups','Comprobar grupos')}</Action>
    </Task>}
    {active&&phase==='letter'&&<Task prompt={t('Where does r go if it represents the cards left?',
      '¿Dónde va la r que representa las tarjetas que quedan?')}>
      <Action id="label-groups" pick={()=>setHint(t('Those cards have already been given out.',
        'Esas tarjetas ya se repartieron.'))}>{t('On the groups','En los grupos')}</Action>
      <Action id="place-r" pick={()=>advance('equation')}>{t('On the part marked ?','En la parte con ?')}</Action>
    </Task>}
    {letter&&<Equation t={t} tokens={written} strategy={strategy}/>}
    {active&&phase==='equation'&&<>
      <Task prompt={t('Build an equation. Use 9, 8, r and 120 once each.',
        'Forma una ecuación. Usa 9, 8, r y 120 una vez cada uno.')}>
        <div className={styles.tokens}>
          {tokens.map(([id,symbol])=><Action key={id} id={'token-'+id} pick={()=>token(symbol)}
            label={tokenNames[id]?t(...tokenNames[id]):undefined}>{symbol}</Action>)}
        </div>
      </Task>
      <div className={styles.actions}>
        <Action id="token-undo" disabled={!written.length} pick={()=>{setWritten(written.slice(0,-1));setHint('');}}>
          <Undo2 size={16} aria-hidden="true"/>{t('Undo','Deshacer')}
        </Action>
        <Action id="flip" pick={()=>{setFlipped(!flipped);setHint('');}}>
          <ArrowLeftRight size={16} aria-hidden="true"/>{t('Swap parts','Intercambiar partes')}
        </Action>
      </div>
    </>}
    {active&&(phase==='shared'||phase==='left')&&
      <CountField key={phase} id={phase} t={t} onCheck={check}/>}
    {active&&phase==='reason'&&<Task prompt={t('What does r = 48 tell us?', '¿Qué significa r = 48?')}>
      {reasonLabels.map(([en,es],i)=><Action id={'reason-'+i} key={i} pick={()=>explain(i)}>{t(en,es)}</Action>)}
    </Task>}
    <div role="status" className={styles.feedback} data-c4-feedback={hint?'hint':undefined}>
      {hint&&<Lightbulb size={18} aria-hidden="true"/>}{hint}
    </div>
  </div>;
}

export function PatternStripSketch({code,locale,drawing}:Props & {drawing:number[]}){
  if(code!=='4.5A'||!validPatternStrip(drawing))return null;
  const t=translate(locale);
  const [,groups,side,strategy,shared,remaining,first,final]=drawing;
  return <div className={styles.sketch} data-c4-sketch={code} lang={locale}>
    <CardStrip t={t} groups={groups} left={side===1} letter shared={shared} remaining={remaining}/>
    <Equation t={t} strategy={strategy}/>
    <div className={styles.check} data-c4-result>9 × 8 = {shared}　·　{shared} + {remaining} = 120</div>
    <div className={styles.review}>
      {first!==final&&<div data-first-explanation={first}><b>{t('First explanation','Primera explicación')}</b>
        {t(reasonLabels[first][0],reasonLabels[first][1])}</div>}
      <div data-final-explanation={final} data-first-explanation={first===final?first:undefined}>
        <b>{first===final?t('First explanation · Correct','Primera explicación · Correcta'):t('Final explanation','Explicación final')}</b>
        {t(reasonLabels[final][0],reasonLabels[final][1])}</div>
    </div>
  </div>;
}

// The only input controls live in the parent's response form. Preserve
// each independent entry verbatim as a count. In particular, never obtain
// b, the shared total or a new partition by solving the child's equation.
export function PatternStripRetest({code,locale,values,choose}:Props & {
  values:readonly (number|undefined)[];choose?:(index:number,value:string)=>void;
}){
  if(code!=='4.5A')return null;
  const [aside,bags,shared,perBag]=values;
  const t=translate(locale);
  const entry=(n:number|undefined)=>n===undefined?'□':String(n);
  const shown=(i:number)=>entry(values[i]);
  const repeat=bags!==undefined&&Number.isSafeInteger(bags)&&bags>0&&bags<=10?bags:0;
  // Size the student's parts from the two counts they entered. Even an
  // incorrect model uses those counts. Never derive a missing answer from 96.
  const total=(aside??0)+repeat*(perBag??0);
  const scaled=repeat>0 && aside!==undefined && perBag!==undefined && total>0 &&
    aside<=99 && aside/total>=.1 && perBag/total>=.07;
  const titles=[t('Set aside','Apartadas'),t('Bags','Bolsas'),t('Shared beads','Cuentas repartidas'),
    t('Beads per bag','Cuentas por bolsa')];
  function field(i:number){
    const label=titles[i]+', '+(values[i]??t('blank','en blanco'))+t('. Go to the answer field.','. Ir a la casilla de respuesta.');
    return choose?<button type="button" className={styles.link} data-bead-field={i} aria-label={label}
      onClick={event=>{
        const form=event.currentTarget.closest('form');
        const input=form?.querySelector<HTMLInputElement>('[data-retest-field="'+i+'"]');
        if(input){input.focus({preventScroll:true});input.scrollIntoView({block:'center',behavior:'instant'});}
      }}>{shown(i)}</button>:<strong className={styles.value} data-bead-value={i}>{shown(i)}</strong>;
  }
  return <div className={styles.retest} data-c4-retest-strip={code} data-bead-strip lang={locale}
    data-aside={aside??'blank'} data-bags={bags??'blank'} data-shared={shared??'blank'} data-per-bag={perBag??'blank'}>
    <div className={styles.beadHeading}>
      <b>{t('96 beads','96 cuentas')}</b>
      <span>{scaled?t('Your quantities','Tus cantidades'):t('Sketch, not to scale','Esquema sin escala')}</span>
    </div>
    <div className={styles.beadEquation} data-bead-equation>
      {field(0)} <span>+</span> {field(1)} <span>× <i>b</i></span> <span>= 96</span>
    </div>
    <div className={styles.beadKey}>
      <span>{titles[0]} · {entry(aside)}</span>
      <span>{titles[1]} · {entry(bags)}</span>
    </div>
    <div className={styles.beadDiagram} data-scaled={scaled}
      style={scaled?{gridTemplateColumns:aside+'fr '+(repeat*perBag)+'fr'}:undefined}>
      <div className={styles.reserved}><b>{entry(aside)}</b></div>
      <div className={styles.bags}>
        {repeat>0?<div className={styles.bagRow} data-bag-row={repeat}>
          {indices(repeat).map(i=><i data-bead-bag={i+1} key={i}>b</i>)}
        </div>:<b data-bead-compact>{entry(bags)} × <i>b</i></b>}
      </div>
    </div>
    <div className={styles.beadTotals}>
      <div><span>{titles[2]}</span>{field(2)}</div>
      <div><span>{titles[3]} · <i>b</i></span>{field(3)}</div>
    </div>
    {choose&&<span className={styles.tip}>
      {t('Select a box to go to its answer field below.', 'Toca una casilla para ir al campo de respuesta de abajo.')}
    </span>}
  </div>;
}

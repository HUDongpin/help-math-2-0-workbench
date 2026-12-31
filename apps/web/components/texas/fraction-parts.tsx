'use client';

import {useId, useState, type ReactNode} from 'react';
import {Lightbulb, Undo2} from 'lucide-react';

import {validFractionParts} from '@/lib/texas-fraction-parts';
import css from './fraction-parts.module.css';

type Locale = 'en' | 'es';
type Translate = (en: string, es: string) => string;
type LabProps = {
  code: string;
  locale: Locale;
  beat: number;
  onSolve: (localizedMessage: string, drawing: number[]) => void;
};
type Scene = Pick<LabProps,'beat'|'onSolve'> & {
  t: Translate;
  hint: (message: string) => void;
};
type Model = {t: Translate; saved?: boolean};
const ids = (n: number) => Array.from({length:n}, (_,i)=>i+1);
const toggle = (items: number[], id: number) => items.includes(id)
  ? items.filter(n=>n!==id) : [...items,id];

function Action({id,children,pick,selected,disabled,label}: {
  id:string; children:ReactNode; pick:()=>void; selected?:boolean; disabled?:boolean; label?:string;
}){
  return <button className={css.action} type="button" data-fraction-action={id}
    aria-label={label} aria-pressed={selected} disabled={disabled} onClick={pick}>{children}</button>;
}

function Task({prompt,children}: {prompt:string;children:ReactNode}){
  return <div className={css.task} role="group" aria-label={prompt}>
    <strong aria-live="polite">{prompt}</strong>
    <div className={css.actions}>{children}</div>
  </div>;
}

function Fraction({n,d}:{n:number;d:number}){
  return <span className={css.fraction} role="math" aria-label={n+'/'+d} data-part-fraction={n+'/'+d}>
    <span>{n}</span><span>{d}</span>
  </span>;
}

function Ribbon({t,cuts,piece=0,saved,whole=false}: Model & {cuts:number[];piece?:number;whole?:boolean}){
  const weave=useId();
  const label=whole?t('One whole ribbon from 0 to 12 on the ruler','Una cinta entera del 0 al 12 en la regla'):
    t('Ribbon marked from 0 to 12. Cuts at ','Cinta marcada del 0 al 12. Cortes en ')+
    (cuts.join(', ')||t('none','ninguna marca'))+(piece?t('. Shaded piece ','. Parte sombreada ')+piece:'');
  return <div className={css.ribbon}>
    <svg viewBox="0 0 600 168" role="img" aria-label={label} data-ribbon-cuts={cuts.join(',')} data-ribbon-piece={piece}>
      <defs>
        <pattern id={weave} width="10" height="10" patternUnits="userSpaceOnUse">
          <path d="M0 0L10 10M-5 5L5 15M5-5L15 5" stroke="#3977bb" strokeWidth="1.7" opacity=".2"/>
        </pattern>
      </defs>
      <rect x="24" y="19" width="552" height="70" fill="#add4f8" stroke="#31578e" strokeWidth="2" data-ribbon-whole/>
      <rect x="24" y="19" width="552" height="70" fill={'url(#'+weave+')'}/>
      {piece>0&&<rect className={css.shade} x={24+(piece-1)*92} y="19" width="92" height="70" fill="#007562" data-ribbon-shade/>}
      <path d="M25 28H575M25 80H575" stroke="#fff" strokeWidth="2.5" strokeDasharray="8 6"/>
      {cuts.map((mark,k)=><g key={mark} transform={'translate('+(24+46*mark)+' 0)'} data-cut={mark}>
        <path d="M0 17V91" stroke="white" strokeWidth="7"/>
        <path d="M0 17V91" stroke="#1a4478" className={css.cut} style={{animationDelay:saved?'0ms':k*28+'ms'}}/>
      </g>)}
      {whole && <text x="300" y="64" textAnchor="middle" fontSize="30" fontWeight="740" fill="#173b72">
        {t('One whole ribbon','Una cinta entera')}
      </text>}
      <>
        {piece>0&&<text x={70+(piece-1)*92} y="64" textAnchor="middle" fontSize="29" fontWeight="740" fill="white">
          {saved?'1/6':piece}
        </text>}
        <path d="M24 107H576" stroke="#355579" strokeWidth="2"/>
        {Array.from({length:13},(_,i)=><g key={i} transform={'translate('+(24+46*i)+' 0)'}>
          <path d="M0 102V120" stroke={cuts.includes(i)?'#006657':'#3c5985'} strokeWidth={cuts.includes(i)?5:2}/>
          <text y="149" textAnchor="middle" fontSize="25" fill="#183d69" fontWeight="680">{i}</text>
        </g>)}
      </>
    </svg>
    {saved&&<div className={css.result} data-parts-result>
      {t('Piece ','Parte ')}{piece} · <Fraction n={1} d={6}/>
    </div>}
  </div>;
}

function RibbonLesson({t,beat,hint,onSolve}: Scene){
  const [cuts,setCuts]=useState<number[]>([]);
  const [verified,setVerified]=useState(false);
  const [piece,setPiece]=useState(0);
  const [named,setNamed]=useState(false);
  const example=[2,4,6,8,10];
  function verify(){
    if(!example.every(n=>cuts.includes(n))){
      hint(t('Compare the spaces between cuts. Each piece must span two ruler intervals.',
        'Compara los espacios entre los cortes. Cada parte debe abarcar dos intervalos de la regla.'));
      return;
    }
    setVerified(true);hint('');
  }
  return <>
    <Ribbon t={t} cuts={beat===1?example:cuts} piece={piece} whole={beat===0}/>
    {beat===2 && (!verified ? <>
      <strong aria-live="polite">{t('Choose five marks for six equal lengths. Tap a mark again to undo it.',
        'Elige cinco marcas para obtener seis partes iguales. Toca otra vez una marca para quitarla.')}</strong>
      <div className={css.marks}>
        {ids(11).map(n=><Action key={n} id={'cut-'+n} selected={cuts.includes(n)}
          disabled={cuts.length===5&&!cuts.includes(n)} label={t('Cut at ','Cortar en ')+n}
          pick={()=>{setCuts(toggle(cuts,n));hint('');}}>{n}</Action>)}
      </div>
      <div className={css.actions}>
        <span aria-live="polite">{cuts.length}/5 {t('cuts','cortes')}</span>
        <Action id="check-cuts" disabled={cuts.length!==5} pick={verify}>{t('Check cuts','Comprobar cortes')}</Action>
      </div>
    </> : !piece ? <Task prompt={t('Select any one of the six pieces.', 'Elige una de las seis partes.')}>
      {ids(6).map(n=><Action key={n} id={'piece-'+n} pick={()=>setPiece(n)}>{n}</Action>)}
    </Task> : !named ? <Task prompt={t('What fraction of the whole is your piece?', '¿Qué fracción de la cinta es tu parte?')}>
      {[3,6,4].map(d=><Action key={d} id={d===6?'sixth':'one-'+d} pick={()=>{
        if(d===6){setNamed(true);hint('');}
        else hint(d===3?t('Three pieces reach only mark 6. The whole ribbon reaches mark 12.',
          'Tres partes solo llegan a la marca 6. La cinta entera llega a la marca 12.')
          :t('Four pieces reach mark 8. How many more pieces reach mark 12?',
            'Cuatro partes llegan a la marca 8. ¿Cuántas partes más faltan para llegar a la marca 12?'));
      }}><Fraction n={1} d={d}/></Action>)}
    </Task> : <Task prompt={t('Why is every piece one sixth?', '¿Por qué cada parte es un sexto?')}>
      <Action id="any-cuts" pick={()=>hint(t('Five cuts could also make unequal lengths. Look at the ruler.',
        'Cinco cortes también pueden producir partes desiguales. Observa la regla.'))}>
        {t('Any five cuts work','Sirven cinco cortes cualesquiera')}
      </Action>
      <Action id="equal-length" pick={()=>onSolve(t('Six equal lengths make the whole ribbon. Each piece is one sixth.',
        'Seis partes de igual longitud forman la cinta entera. Cada una es un sexto.'),[...cuts,piece])}>
        {t('All six lengths are equal','Las seis partes miden lo mismo')}
      </Action>
    </Task>)}
  </>;
}

const friendColors=['#1f56b1','#8d438c','#006954','#974800'];
const portions=(owners:number[],friend:number)=>owners.filter(n=>n===friend).length;
function Sandwiches({t,owners,divided,saved}: Model & {owners:number[];divided:boolean}){
  return <>
    <div className={css.sandwiches}>
      {ids(3).map(n=>{
        const group=owners.slice(4*(n-1),4*n);
        const label=t('Sandwich ','Sándwich ')+n+(group.length
          ? t('. Quarters given to friends ','. Cuartos para los amigos ')+group.join(', '):'');
        return <svg key={n} role="img" aria-label={label} viewBox="0 0 124 124" data-sandwich={n}>
          <rect x="6" y="6" width="112" height="112" rx="16" fill="#d89539" stroke="#85501a" strokeWidth="2"/>
          <rect x="10" y="10" width="104" height="104" rx="12" fill="#ffedbc" stroke="#f3c66b" strokeWidth="2"/>
          {[0,1,2,3].map(k=>{
            const x=6+(k%2)*56,y=6+Math.floor(k/2)*56;
            const friend=group[k];
            const next=divided && !saved && 4*(n-1)+k===owners.length;
            return <g key={k} transform={'translate('+x+' '+y+')'} data-sandwich-part={divided?k+1:undefined} data-owner={friend}>
              <path d="M13 28L28 13M18 40L40 18M30 43L43 30" fill="none" stroke="#db9f4b" strokeWidth="3" strokeLinecap="round"/>
              {friend&&<g className={css.shade}>
                <circle cx="28" cy="28" r="21" fill={friendColors[friend-1]}/>
                <text x="28" y="37" fontSize="25" fill="#fff" textAnchor="middle" fontWeight="730">{friend}</text>
              </g>}
              {next&&<rect x="4" y="4" width="48" height="48" rx="8" stroke="#1b5199" fill="none" strokeWidth="3" strokeDasharray="5 3" data-next-piece/>}
            </g>;
          })}
          {divided&&<g stroke="#663b15" strokeWidth="2.2">
            <path className={css.cut} d="M6 62H118"/><path className={css.cut} d="M62 6V118"/>
          </g>}
        </svg>;
      })}
    </div>
    {saved&&<>
      <div className={css.friends}>
        {ids(4).map(id=><div key={id} className={css.friend} data-friend={id}>
          <b style={{backgroundColor:friendColors[id-1]}}>{id}</b>
          <span>{t('Friend ','Amigo ')}{id}</span>
          <Fraction n={portions(owners,id)} d={4}/>
        </div>)}
      </div>
      <div className={css.result} data-parts-result>
        <Fraction n={1} d={4}/> + <Fraction n={1} d={4}/> + <Fraction n={1} d={4}/> = <Fraction n={3} d={4}/>
      </div>
    </>}
  </>;
}

function ShareLesson({t,beat,hint,onSolve}:Scene){
  const [divided,setDivided]=useState(false);
  const [owners,setOwners]=useState<number[]>([]);
  const [shared,setShared]=useState(false);
  function give(next:number[]){setOwners(next);hint('');}
  function check(){
    if(!validFractionParts('3.3E',owners)){
      const most=ids(4).find(n=>portions(owners,n)>3);
      hint(t('Friend ','El amigo ')+most+t(' has more than a fair share. Undo a turn or start sharing again.',
        ' tiene más de lo que le corresponde. Deshaz un turno o vuelve a repartir.'));
      return;
    }
    setShared(true);hint('');
  }
  return <>
    <Sandwiches t={t} owners={owners} divided={beat===1||divided}/>
    {beat===2&&(!divided ? <Task prompt={t('To make one piece per friend from a sandwich, how many equal parts do you need?',
      'Para dar una parte de un sándwich a cada amigo, ¿cuántas partes iguales necesitas?')}>
      {[2,3,4].map(n=><Action id={n===4?'fourths':'cut-into-'+n} key={n} pick={()=>{
        if(n===4){hint('');setDivided(true);}
        else hint(t('There are four friends. Each needs a piece.', 'Hay cuatro amigos. Cada uno necesita una parte.'));
      }}>{n}</Action>)}
    </Task> : !shared ? <>
      <strong aria-live="polite">{owners.length===12?t('Did everyone get the same amount?', '¿Todos recibieron la misma cantidad?')
        :t('Who gets the outlined quarter? ', '¿Quién recibe el cuarto marcado? ')+ (owners.length+1)+' / 12'}</strong>
      <div className={css.friends}>
        {ids(4).map(n=>{
          const count=portions(owners,n);
          return <button key={n} type="button" className={css.friend} data-fraction-action={'share-'+n}
            data-friend-count={count} disabled={owners.length===12} onClick={()=>give([...owners,n])}>
            <b style={{backgroundColor:friendColors[n-1]}}>{n}</b>
            <span>{t('Friend ','Amigo ')}{n}</span>
            <small>{count} {count===1?t('quarter','cuarto'):t('quarters','cuartos')}</small>
          </button>;
        })}
      </div>
      <div className={css.actions}>
        <Action id="undo-share" disabled={!owners.length} pick={()=>give(owners.slice(0,-1))}>
          <Undo2 size={16} aria-hidden="true"/>{t('Undo','Deshacer')}
        </Action>
        <Action id="reset-share" disabled={!owners.length} pick={()=>give([])}>{t('Start over','Empezar de nuevo')}</Action>
        <Action id="check-shares" disabled={owners.length!==12} pick={check}>{t('Check shares','Comprobar reparto')}</Action>
      </div>
    </> : <Task prompt={t('What fraction of one sandwich did each friend get?', '¿Qué fracción de un sándwich recibió cada amigo?')}>
      <Action id="one-fourth" pick={()=>hint(t('Count all the quarters one friend received.', 'Cuenta todos los cuartos que recibió un amigo.'))}>
        <Fraction n={1} d={4}/>
      </Action>
      <Action id="three-fourths" pick={()=>onSolve(t('Each friend gets three quarters of one sandwich.',
        'Cada amigo recibe tres cuartos de un sándwich.'),owners)}><Fraction n={3} d={4}/></Action>
      <Action id="three-eighths" pick={()=>hint(t('One sandwich has four equal pieces. Eight pieces would make two sandwiches.',
        'Un sándwich tiene cuatro partes iguales. Ocho partes formarían dos sándwiches.'))}><Fraction n={3} d={8}/></Action>
    </Task>)}
  </>;
}

function EighthSum({count}:{count:number}){
  return <span className={css.sum} data-unit-count={count}>
    {ids(count).map(n=><span key={n}>{n>1&&'+'}<Fraction n={1} d={8}/></span>)}
  </span>;
}

function Eighths({t,order,saved,pick,finishing=false}:Model & {
  order:number[];pick?:(n:number)=>void;finishing?:boolean;
}){
  return <>
    <div className={css.eighths} data-eighth-order={order.join(',')}>
      <span className={css.wrapNote}>{t('The same strip continues below ↓','La misma tira continúa abajo ↓')}</span>
      {ids(8).map(n=>{
        const k=order.indexOf(n),kind=k<0?'empty':k<5?'first':'last';
        const face=<><Fraction n={1} d={8}/>{k>=0&&<small>{k+1}</small>}</>;
        return pick
          ? <button type="button" className={css.eighth} key={n} data-eighth={kind}
              data-fraction-action={'eighth-'+n} aria-pressed={k>=0}
              aria-label={t('One eighth, cell ','Un octavo, casilla ')+n}
              disabled={finishing&&k>=0} onClick={()=>pick(n)}>{face}</button>
          : <div className={css.eighth} key={n} data-eighth={kind}>{face}</div>;
      })}
    </div>
    {saved&&<>
      <div className={css.result} data-parts-result>
        <Fraction n={5} d={8}/> = <EighthSum count={5}/>
      </div>
      <div className={css.total}>
        <Fraction n={5} d={8}/> + <Fraction n={3} d={8}/> = <Fraction n={8} d={8}/> = 1
      </div>
    </>}
  </>;
}

function ComposeLesson({t,beat,hint,onSolve}:Scene){
  const [order,setOrder]=useState<number[]>([]);
  const [phase,setPhase]=useState<'shade'|'sum'|'number'|'finish'>('shade');
  const [more,setMore]=useState('');
  const [invalid,setInvalid]=useState(false);
  const finish=phase==='finish';
  const editing=beat===2&&(phase==='shade'||finish);
  function choose(n:number){
    const next=toggle(order,n);
    hint('');
    setOrder(next);
    if(finish&&next.length===8)onSolve(t('Five eighths and three more eighths fill the whole.',
      'Cinco octavos y tres octavos más completan el entero.'),next);
  }
  return <>
    <Eighths t={t} order={beat===1?[1,2,3,4,5]:order} pick={editing?choose:undefined} finishing={finish}/>
    {beat===0&&<div className={css.total}>{t('Build','Forma')} <Fraction n={5} d={8}/></div>}
    {beat===1&&<div className={css.result}><EighthSum count={5}/> = <Fraction n={5} d={8}/></div>}
    {beat===2&&(phase==='shade' ? <Task prompt={t('Shade five of the eight parts. Tap again to remove a part.',
      'Colorea cinco de las ocho partes. Toca de nuevo para quitar una parte.')}>
      <span aria-live="polite"><Fraction n={order.length} d={8}/></span>
      <Action id="check-five" disabled={order.length===0} pick={()=>{
        if(order.length===5){setPhase('sum');hint('');}
        else hint(order.length>5?t('Too many parts. Remove some until five are shaded.',
          'Hay demasiadas partes. Quita algunas hasta que queden cinco coloreadas.')
          :t('Each colored part adds one eighth. Keep shading.', 'Cada parte coloreada agrega un octavo. Sigue coloreando.'));
      }}>{t('Check model','Comprobar modelo')}</Action>
    </Task> : phase==='sum' ? <Task prompt={t('Which sum matches five eighths?', '¿Qué suma representa cinco octavos?')}>
      <Action id="sum-four" pick={()=>hint(t('Match each term with one shaded part. Is there a term for every part?',
        'Relaciona cada sumando con una parte coloreada. ¿Hay un sumando por cada parte?'))}><EighthSum count={4}/></Action>
      <Action id="sum-five" pick={()=>{setPhase('number');hint('');}}><EighthSum count={5}/></Action>
    </Task> : phase==='number' ? <form className={css.task} onSubmit={event=>{
      event.preventDefault();
      if(more!=='3'){
        setInvalid(true);
        hint(t('Count the unshaded parts. Enter the number of parts as one digit.',
          'Cuenta las partes sin colorear. Escribe la cantidad de partes con una cifra.'));
      }else{hint('');setPhase('finish');}
    }}>
      <strong>{t('How many more eighths will complete the whole?', '¿Cuántos octavos más faltan para completar el entero?')}</strong>
      <div className={css.actions}>
        <label>{t('More eighths','Octavos que faltan')}
          <input required inputMode="numeric" maxLength={4} data-fraction-input="more" aria-invalid={invalid}
            value={more} onChange={event=>{setMore(event.currentTarget.value);setInvalid(false);hint('');}}/>
        </label>
        <button type="submit" data-fraction-action="check-more" className={css.action} disabled={!more}>{t('Check','Comprobar')}</button>
      </div>
    </form> : <div className={css.total} aria-live="polite">
      <strong>{t('Fill the remaining parts.', 'Colorea las partes restantes.')}</strong>
      <Fraction n={5} d={8}/> + <Fraction n={order.length-5} d={8}/> = <Fraction n={order.length} d={8}/>
    </div>)}
  </>;
}

function Halves({t,vertical,diagonal,rect,triangle,saved}: Model & {
  vertical:boolean;diagonal:number;rect:number;triangle:number;
}){
  const down=diagonal===1;
  // For the ascending diagonal the top triangle is to the left and the
  // bottom triangle is to the right of the line.
  const upper=down?'12,12 188,12 188,188':'12,12 188,12 12,188';
  const lower=down?'12,12 188,188 12,188':'12,188 188,12 188,188';
  return <>
    <div className={css.squares}>
      <div>
        <b>{rect?t('Rectangle','Rectángulo'):t('Square A','Cuadrado A')}</b>
        <svg viewBox="0 0 200 200" role="img" aria-label={rect?
          t(rect===1?'Left rectangle shaded':'Right rectangle shaded',rect===1?'Rectángulo izquierdo coloreado':'Rectángulo derecho coloreado')
          :t('First square','Primer cuadrado')}>
          <rect x="12" y="12" width="176" height="176" fill="#e5f0ff" data-part-square="A"/>
          {rect>0&&<rect x={rect===1?12:100} y="12" width="88" height="176" fill="#1764b4" className={css.shade} data-rectangle-half={rect}/>}
          <rect x="12" y="12" width="176" height="176" fill="none" stroke="#153c6a" strokeWidth="3"/>
          {vertical&&<path d="M100 12V188" stroke="#153c6a" className={css.cut} data-square-line="vertical"/>}
          {saved&&<text x={rect===1?56:144} y="110" textAnchor="middle" fontSize="30" fontWeight="700" fill="white">1/2</text>}
        </svg>
      </div>
      <div>
        <b>{triangle?t('Triangle','Triángulo'):t('Square B','Cuadrado B')}</b>
        <svg viewBox="0 0 200 200" role="img" aria-label={triangle?
          t(triangle===1?'Top triangle shaded':'Bottom triangle shaded',triangle===1?'Triángulo superior coloreado':'Triángulo inferior coloreado')
          :t('Same size as the first square','Del mismo tamaño que el primer cuadrado')}>
          <rect x="12" y="12" width="176" height="176" fill="#e4f6f0" data-part-square="B"/>
          {triangle>0&&<polygon points={triangle===1?upper:lower} fill="#007563" data-triangle-half={triangle} className={css.shade}/>}
          <rect x="12" y="12" width="176" height="176" fill="none" stroke="#153c6a" strokeWidth="3"/>
          {diagonal>0&&<path d={down?'M12 12L188 188':'M12 188L188 12'} stroke="#153c6a" className={css.cut}
            data-square-line={down?'down':'up'}/>}
          {saved&&<text x={(triangle===1)===down?137:63} y={triangle===1?73:149} textAnchor="middle" fontSize="30" fontWeight="700" fill="white">1/2</text>}
        </svg>
      </div>
    </div>
    {saved&&<div className={css.result} data-parts-result>{t('Same area, different shapes','Misma área, formas diferentes')}</div>}
  </>;
}

function CutIcon({kind}:{kind:'center'|'off'|'down'|'up'|'edge'}){
  const path={center:'M20 3V37',off:'M12 3V37',down:'M3 3L37 37',up:'M3 37L37 3',edge:'M3 3L37 20'};
  return <svg className={css.cutIcon} viewBox="0 0 40 40" aria-hidden="true">
    <rect x="3" y="3" width="34" height="34" fill="#e4eefc" stroke="currentColor" strokeWidth="2"/>
    <path d={path[kind]} stroke="currentColor" strokeWidth="3"/>
  </svg>;
}

function ShapesLesson({t,beat,hint,onSolve}:Scene){
  const [vertical,setVertical]=useState(false);
  const [diag,setDiag]=useState(0);
  const [rect,setRect]=useState(0);
  const [tri,setTri]=useState(0);
  const [named,setNamed]=useState(false);
  return <>
    <Halves t={t} vertical={beat===1||vertical} diagonal={beat===1?1:diag}
      rect={beat===1?1:rect} triangle={beat===1?1:tri}/>
    {beat===2&&(!vertical ? <Task prompt={t('Cut square A into two equal rectangles.', 'Divide el cuadrado A en dos rectángulos iguales.')}>
      <Action id="off-center" pick={()=>hint(t('That cut makes a narrow piece and a wide piece. Try the middle.',
        'Ese corte deja una parte estrecha y otra ancha. Prueba por el centro.'))}>
        <CutIcon kind="off"/>{t('Near the edge','Cerca del borde')}
      </Action>
      <Action id="center" pick={()=>{hint('');setVertical(true);}}>
        <CutIcon kind="center"/>{t('In the middle','Por el centro')}
      </Action>
    </Task> : !diag ? <Task prompt={t('Draw a diagonal on square B.', 'Traza una diagonal en el cuadrado B.')}>
      <Action id="diag-down" label={t('Top left to bottom right','De arriba a la izquierda a abajo a la derecha')}
        pick={()=>{hint('');setDiag(1);}}><CutIcon kind="down"/></Action>
      <Action id="diag-edge" label={t('Corner to the middle of an edge','De una esquina al centro de un lado')}
        pick={()=>hint(t('A diagonal joins opposite corners.', 'Una diagonal une dos vértices opuestos.'))}><CutIcon kind="edge"/></Action>
      <Action id="diag-up" label={t('Bottom left to top right','De abajo a la izquierda a arriba a la derecha')}
        pick={()=>{hint('');setDiag(2);}}><CutIcon kind="up"/></Action>
    </Task> : !rect ? <Task prompt={t('Shade one rectangle in A.', 'Colorea un rectángulo de A.')}>
      <Action id="rect-left" pick={()=>setRect(1)}>{t('Left','Izquierdo')}</Action>
      <Action id="rect-right" pick={()=>setRect(2)}>{t('Right','Derecho')}</Action>
    </Task> : !tri ? <Task prompt={t('Shade one triangle in B.', 'Colorea un triángulo de B.')}>
      <Action id="tri-top" pick={()=>setTri(1)}>{t('Top','Superior')}</Action>
      <Action id="tri-bottom" pick={()=>setTri(2)}>{t('Bottom','Inferior')}</Action>
    </Task> : !named ? <Task prompt={t('What fraction of its own square is each shaded piece?',
      '¿Qué fracción de su propio cuadrado es cada parte coloreada?')}>
      <Action id="quarter" pick={()=>hint(t('Use one square as the whole. Count its two equal parts.',
        'Usa un solo cuadrado como entero. Cuenta sus dos partes iguales.'))}><Fraction n={1} d={4}/></Action>
      <Action id="half" pick={()=>{hint('');setNamed(true);}}><Fraction n={1} d={2}/></Action>
    </Task> : <Task prompt={t('How do the two shaded halves compare?', '¿Cómo se comparan las dos mitades coloreadas?')}>
      <Action id="same-area" pick={()=>onSolve(t('A rectangle and a triangle can have the same area. Each covers half of an equal-sized square.',
        'Un rectángulo y un triángulo pueden tener la misma área. Cada uno cubre la mitad de un cuadrado del mismo tamaño.'),[diag,rect,tri])}>
        {t('Same area, different shapes','Misma área, formas diferentes')}
      </Action>
      <Action id="same-shape" pick={()=>hint(t('Count the sides of each shaded piece.', 'Cuenta los lados de cada parte coloreada.'))}>
        {t('Same shape','Misma forma')}
      </Action>
    </Task>)}
  </>;
}

type BarKind='fourth'|'small'|'extra';
function Bar({t,kind,selected,pick}: {
  t:Translate;kind:BarKind;selected:number[];pick?:(n:number)=>void;
}){
  const denominator=kind==='fourth'?4:8;
  const name=kind==='fourth'?t('Fourths','Cuartos'):kind==='small'?t('Eighths','Octavos'):t('Two more eighths','Dos octavos más');
  return <div className={css.bar} data-fraction-bar={kind} data-bar-order={selected.join(',')}>
    <div className={css.barTitle}><strong>{name}</strong>
      <span aria-live="polite"><Fraction n={selected.length} d={denominator}/></span>
    </div>
    <div className={css.parts} data-denominator={denominator}>
      {ids(denominator).map(n=>{
        const pos=selected.indexOf(n),added=kind==='extra'&&pos>=3;
        const fill=pos<0?'open':added?'added':'original';
        return pick ? <button key={n} className={css.barCell} type="button" data-fill={fill}
          aria-label={name+', '+t('piece ','parte ')+n} data-fraction-action={kind+'-'+n}
          aria-pressed={pos>=0} disabled={kind==='extra'&&pos>=0} onClick={()=>pick(n)}>
          <span>{n}</span>
        </button> : <span className={css.barCell} key={n} data-fill={fill}>{n}</span>;
      })}
    </div>
    <div className={css.aligned} aria-hidden="true">
      <div style={{width:(100*selected.length/denominator)+'%'}}/>
    </div>
  </div>;
}

function Comparison({t,fourths,small,extra,saved,initial,pickExtra}:Model & {
  fourths:number[];small:number[];extra:number[];
  initial?:(which:'fourth'|'small',n:number)=>void;pickExtra?:(n:number)=>void;
}){
  return <>
    <div className={css.compare}>
      {(saved||(!pickExtra&&extra.length===0))&&<Bar t={t} kind="fourth" selected={fourths}
        pick={initial?n=>initial('fourth',n):undefined}/>}
      <Bar t={t} kind="small" selected={small} pick={initial?n=>initial('small',n):undefined}/>
      {(pickExtra||extra.length>0)&&<Bar t={t} kind="extra" selected={[...small,...extra]} pick={pickExtra}/>}
    </div>
    {saved&&<div className={css.result} data-parts-result>
      <span><Fraction n={3} d={4}/> &gt; <Fraction n={3} d={8}/></span>
      <span><Fraction n={3} d={8}/> &lt; <Fraction n={5} d={8}/></span>
    </div>}
  </>;
}

function CompareLesson({beat,t,hint,onSolve}:Scene){
  const [fourths,setFourths]=useState<number[]>([]);
  const [small,setSmall]=useState<number[]>([]);
  const [extra,setExtra]=useState<number[]>([]);
  const [phase,setPhase]=useState<'shade'|'compare'|'why'|'extend'|'second'|'explain'>('shade');
  const preview=beat===1?[1,2,3]:[];
  const initial=phase==='shade'&&beat===2;
  function change(which:'fourth'|'small',n:number){
    if(which==='fourth')setFourths(toggle(fourths,n));
    else setSmall(toggle(small,n));
    hint('');
  }
  function extend(n:number){
    if(small.includes(n) || extra.includes(n))return;
    const added=[...extra,n];
    hint('');
    setExtra(added);
    if(added.length===2)setPhase('second');
  }
  return <>
    <Comparison t={t} fourths={beat===2?fourths:preview} small={beat===2?small:preview} extra={extra}
      initial={initial?change:undefined} pickExtra={phase==='extend'?extend:undefined}/>
    {initial&&<Task prompt={t('Shade three parts in each bar. The thin strips show the shaded lengths lined up.',
      'Colorea tres partes en cada barra. Las tiras delgadas muestran las longitudes coloreadas juntas.')}>
      <Action id="check-bars" disabled={fourths.length===0||small.length===0} pick={()=>{
        if(fourths.length!==3||small.length!==3){
          hint(fourths.length!==3?t('Check the fourths. Shade exactly three of the four parts.',
            'Revisa los cuartos. Colorea exactamente tres de las cuatro partes.')
            :t('Check the eighths. Shade exactly three of the eight parts.',
              'Revisa los octavos. Colorea exactamente tres de las ocho partes.'));
        }else{hint('');setPhase('compare');}
      }}>{t('Check shading','Comprobar partes')}</Action>
    </Task>}
    {beat===2&&(phase==='compare'||phase==='second')&&<>
      <div className={css.total}>
        <Fraction n={3} d={phase==='compare'?4:8}/> ? <Fraction n={phase==='compare'?3:5} d={8}/>
      </div>
      <Task prompt={t('Choose the sign that goes between the fractions.', 'Elige el signo que va entre las fracciones.')}>
        {['less','equal','greater'].map((id,k)=><Action key={id} id={id}
          label={t(['Less than','Equal to','Greater than'][k],['Menor que','Igual a','Mayor que'][k])}
          pick={()=>{
            if(phase==='compare'&&id==='greater'){hint('');setPhase('why');}
            else if(phase==='second'&&id==='less'){hint('');setPhase('explain');}
            else hint(phase==='compare'?t('Look at one fourth and one eighth. Which piece is longer?',
              'Compara un cuarto y un octavo. ¿Qué parte es más larga?')
              :t('Both bars are split into eighths. Count how many are shaded.',
                'Las dos barras están divididas en octavos. Cuenta cuántos están coloreados.'));
          }}>{['<','=','>'][k]}</Action>)}
      </Task>
    </>}
    {beat===2&&phase==='why'&&<Task prompt={t('Why is three fourths greater than three eighths?',
      '¿Por qué tres cuartos es mayor que tres octavos?')}>
      <Action id="more-fourths" pick={()=>hint(t('Both numerators are 3. Compare the sizes of the parts.',
        'Ambos numeradores son 3. Compara el tamaño de las partes.'))}>
        {t('More parts are shaded','Hay más partes coloreadas')}
      </Action>
      <Action id="larger-piece" pick={()=>{hint('');setPhase('extend');}}>
        {t('Each fourth is larger','Cada cuarto es más grande')}
      </Action>
    </Task>}
    {beat===2&&phase==='extend'&&<strong aria-live="polite">
      {t('The bottom bar starts with the same three eighths. Shade two more eighths.',
        'La barra de abajo empieza con los mismos tres octavos. Colorea dos octavos más.')} {extra.length}/2
    </strong>}
    {beat===2&&phase==='explain'&&<Task prompt={t('Why is five eighths greater than three eighths?',
      '¿Por qué cinco octavos es mayor que tres octavos?')}>
      <Action id="bigger-eighth" pick={()=>hint(t('One eighth has the same length on both bars.',
        'Un octavo tiene la misma longitud en las dos barras.'))}>
        {t('Each eighth is larger','Cada octavo es más grande')}
      </Action>
      <Action id="more-pieces" pick={()=>onSolve(t('Same-sized wholes. With three parts each, fourths are larger. With eighths, five parts cover more than three.',
        'Los enteros son iguales. Con tres partes, los cuartos cubren más. Con octavos, cinco partes cubren más que tres.'),
        [...fourths,...small,...extra])}>
        {t('More eighths are shaded','Hay más octavos coloreados')}
      </Action>
    </Task>}
  </>;
}

const lessons:Record<string,(props:Scene)=>ReactNode>={
  '3.3C':RibbonLesson,'3.3E':ShareLesson,'3.3D':ComposeLesson,'3.6E':ShapesLesson,'3.3H':CompareLesson,
};

export function FractionParts({code,beat,locale,onSolve}:LabProps){
  const [hint,setHint]=useState('');
  const Activity=lessons[code];
  if(!Activity)throw new Error('Unknown fraction model '+code);
  function solve(message:string,drawing:number[]){
    if(beat!==2)return;
    if(!validFractionParts(code,drawing))throw new Error('Invalid fraction model '+code);
    setHint('');
    onSolve(message,drawing);
  }
  return <div className={css.lab} lang={locale} data-parts-model={code}>
    <Activity key={code} beat={beat} t={(en,es)=>locale==='es'?es:en} hint={setHint} onSolve={solve}/>
    <div role="status" className={css.feedback} data-fraction-feedback={hint?'hint':undefined}>
      {hint&&<Lightbulb aria-hidden="true" size={18}/>}{hint}
    </div>
  </div>;
}

export function FractionPartsSketch({code,drawing,locale}:{code:string;drawing:number[];locale:Locale}){
  if(!validFractionParts(code,drawing))return null;
  const t:Translate=(en,es)=>locale==='es'?es:en;
  let model:ReactNode;
  switch(code){
    case '3.3C':
      model=<Ribbon t={t} cuts={drawing.slice(0,5)} piece={drawing[5]} saved/>;break;
    case '3.3E':
      model=<Sandwiches t={t} owners={drawing} divided saved/>;break;
    case '3.3D':
      model=<Eighths t={t} order={drawing} saved/>;break;
    case '3.6E':
      model=<Halves t={t} vertical diagonal={drawing[0]} rect={drawing[1]} triangle={drawing[2]} saved/>;break;
    case '3.3H':
      model=<Comparison t={t} fourths={drawing.slice(0,3)} small={drawing.slice(3,6)} extra={drawing.slice(6)} saved/>;break;
    default:return null;
  }
  return <div className={css.sketch} lang={locale} data-parts-sketch={code}>{model}</div>;
}

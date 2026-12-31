'use client';

import {Check, Lightbulb, Undo2} from 'lucide-react';
import {useId, useState, type ReactNode} from 'react';
import {validQuadrilateral} from '@/lib/texas-pilot-quadrilateral';
import css from './measurement-lab.module.css';

type Locale = 'en' | 'es';
type LabProps = {
  code: string;
  locale: Locale;
  beat: number;
  savedPegs?: string[];
  onExplore: (pegs?: string[]) => void;
};
type Scene = Pick<LabProps, 'locale'|'beat'|'savedPegs'> & {
  t: (en: string, es: string) => string;
  complete: boolean;
  hint: (message: string) => void;
  solve: (message: string, pegs?: string[]) => void;
};

function Choice({id, children, pick, disabled, selected}: {
  id: string; children: ReactNode; pick: () => void; disabled?: boolean; selected?: boolean;
}) {
  return <button type="button" data-measure-action={id} className={css.choice} aria-pressed={selected}
    disabled={disabled} onClick={pick}>{children}</button>;
}

function Task({prompt, children}: {prompt: string; children: ReactNode}) {
  return <div className={css.task} role="group" aria-label={prompt}>
    <strong aria-live="polite">{prompt}</strong><div className={css.actions}>{children}</div>
  </div>;
}

function Result({children}: {children: ReactNode}) {
  return <div className={css.result} data-measure-result aria-live="polite">{children}</div>;
}

type Field = {id: string; label: string; unit?: string};
function Answer({t, hint, name, fields, prompt, check}: Pick<Scene,'t'|'hint'> & {
  name: string; fields: Field[]; prompt: string; check: (values: number[]) => void;
}) {
  const [values, setValues] = useState<Record<string,string>>({});
  const ready = fields.every(f=>values[f.id]);
  return <form className={css.task} aria-label={prompt} onSubmit={event=>{
    event.preventDefault();
    if (!ready) return;
    if (fields.some(f=>!/^\d{1,4}$/.test(values[f.id]))) {
      hint(t('Use digits to enter a whole number.', 'Usa cifras para escribir un número entero.'));
      return;
    }
    check(fields.map(f=>Number(values[f.id])));
  }}>
    <strong aria-live="polite">{prompt}</strong>
    <div className={css.actions}>
      {fields.map(f=><label key={f.id}>{f.label}
        <input data-measure-input={f.id} type="text" inputMode="numeric" required maxLength={5}
          autoComplete="off" value={values[f.id]??''} onChange={event=>{
            setValues({...values,[f.id]:event.currentTarget.value});
            hint('');
          }}/>{f.unit}
      </label>)}
      <button className={css.choice} data-measure-action={'check-'+name} type="submit" disabled={!ready}>
        {t('Check', 'Comprobar')}
      </button>
    </div>
  </form>;
}

const solids = [
  {id:'cube',en:'Cube',es:'Cubo',curved:false},
  {id:'sphere',en:'Sphere',es:'Esfera',curved:true},
  {id:'cylinder',en:'Cylinder',es:'Cilindro',curved:true},
  {id:'cone',en:'Cone',es:'Cono',curved:true},
  {id:'triangle',en:'Triangular prism',es:'Prisma triangular',curved:false},
  {id:'box',en:'Rectangular prism',es:'Prisma rectangular',curved:false},
] as const;

function Solid({id, model}: {id: string; model: boolean}) {
  const uid=useId();
  const paint='url(#'+uid+')';
  return <svg aria-hidden="true" viewBox="0 0 120 120">
    <defs>
      {id==='sphere' ? <radialGradient id={uid} cx=".3" cy=".25" r=".76">
        <stop stopColor="#e3f4ff"/><stop offset=".6" stopColor="#6faeea"/><stop offset="1" stopColor="#184778"/>
      </radialGradient> : <linearGradient id={uid}>
        <stop stopColor="#3974ba"/><stop offset=".32" stopColor="#cce8ff"/><stop offset=".67" stopColor="#76b2ee"/>
        <stop offset="1" stopColor="#2765a7"/>
      </linearGradient>}
    </defs>
    <g stroke="#174875" strokeWidth="2" strokeLinejoin="round">
      {id==='cube' && <>
        <path fill="#79b5ec" d="M13 33L60 60V114L13 87Z"/>
        <path fill="#3779ba" d="M60 60L107 33V87L60 114Z"/>
        <path fill={model?'#ffe09a':'#d4e9ff'} d="M13 33L60 6L107 33L60 60Z"/>
      </>}
      {id==='sphere' && <>
        <circle cx="60" cy="60" r="46" fill={paint}/>
        {model && <path d="M16 54C29 79 92 79 104 54" stroke="#fff4cd" fill="none" strokeWidth="4" strokeLinecap="round"/>}
      </>}
      {id==='cylinder' && <>
        <path d="M19 26V94C19 115 101 115 101 94V26Z" fill={paint}/>
        <ellipse cx="60" cy="26" rx="41" ry="15" fill={model?'#ffe09a':'#d4e9ff'}/>
        {model && <path d="M23 61C31 78 89 78 97 61" stroke="#fff4cd" fill="none" strokeWidth="4" strokeLinecap="round"/>}
      </>}
      {id==='cone' && <>
        <path d="M60 8L15 94C15 117 105 117 105 94Z" fill={paint}/>
        <path d="M15 94C15 73 105 73 105 94" fill="none" strokeDasharray="4 4"/>
        {model && <path d="M35 65C42 75 78 75 85 65" stroke="#fff4cd" fill="none" strokeWidth="4" strokeLinecap="round"/>}
      </>}
      {id==='triangle' && <>
        <path fill="#488aca" d="M39 31L76 10L109 75L72 96Z"/>
        <path fill={model?'#ffe09a':'#9ac9f4'} d="M9 96L39 31L72 96Z"/>
      </>}
      {id==='box' && <>
        <path fill="#79b5ec" d="M9 43L77 81V110L9 72Z"/>
        <path fill="#3779ba" d="M77 81L111 61V90L77 110Z"/>
        <path fill={model?'#ffe09a':'#d4e9ff'} d="M9 43L43 23L111 61L77 81Z"/>
      </>}
    </g>
  </svg>;
}

function SortSolids({t,locale,beat,complete,hint,solve}: Scene) {
  const [index,setIndex]=useState(0);
  const current=solids[index];
  const heading=(curved:boolean)=>curved ? t('Has a curved surface','Tiene superficie curva')
    : t('Only flat faces','Solo caras planas');
  function choose(curved: boolean) {
    if(curved!==current.curved){
      hint(current.id==='sphere'
        ? t('Trace the outside of the ball. Is any part flat?', 'Recorre la superficie de la esfera. ¿Hay alguna parte plana?')
        : current.curved ? t('Look at the side as well as the flat base. The side bends.',
          'Observa el costado además de la base plana. El costado se curva.')
        : t('Each face is a flat polygon. A slanted face is still flat.',
          'Cada cara es un polígono plano. Una cara inclinada sigue siendo plana.'));
      return;
    }
    if(index===solids.length-1){
      solve(t('One group has only flat faces. Every solid in the other group has a curved surface.',
        'Un grupo solo tiene caras planas. Cada cuerpo del otro grupo tiene alguna superficie curva.'));
    }else{
      hint('');
      setIndex(index+1);
    }
  }
  const card=(solid: typeof solids[number],i: number)=>
    <div key={solid.id} className={css.solid} data-solid={solid.id} data-current={!complete&&beat===2&&i===index}>
      <Solid id={solid.id} model={beat===1}/><b>{solid[locale]}</b>
      {!complete && beat===2 && i<index && <span data-sorted={solid.curved?'curved':'flat'}>
        <Check aria-hidden="true" size={14}/>{solid.curved?t('Curved','Curva'):t('Flat','Planas')}
      </span>}
    </div>;
  if(complete)return <div className={css.sorted} data-measure-result>
    {[false,true].map(curved=><div key={String(curved)} data-solid-group={curved?'curved':'flat'}>
      <strong>{heading(curved)}</strong>
      <div className={css.solids}>{solids.filter(s=>s.curved===curved).map(card)}</div>
    </div>)}
  </div>;
  return <>
    <div className={css.solids}>{solids.map(card)}</div>
    {beat===2 && <Task prompt={(index+1)+' / 6 · '+ t('Where does this solid belong? ','¿En qué grupo va este cuerpo? ')+current[locale]}>
      <Choice id="flat" pick={()=>choose(false)}>{heading(false)}</Choice>
      <Choice id="curved" pick={()=>choose(true)}>{heading(true)}</Choice>
    </Task>}
  </>;
}

const examples = [
  ['Rectangle','Rectángulo','12,15 98,15 98,63 12,63'],
  ['Rhombus','Rombo','55,7 103,39 55,71 7,39'],
  ['Square','Cuadrado','24,8 86,8 86,70 24,70'],
  ['Parallelogram','Paralelogramo','32,14 102,14 78,64 8,64'],
  ['Trapezoid','Trapecio','32,12 78,12 103,66 7,66'],
];
const pegIds=Array.from({length:20},(_,i)=>'ABCDE'[i%5]+(1+Math.floor(i/5)));
function pegPosition(id:string) {
  return [50+(id.charCodeAt(0)-65)*100, 50+(Number(id[1])-1)*100];
}
function PegPath({pegs}: {pegs: string[]}) {
  const points=pegs.map(id=>pegPosition(id).join(',')).join(' ');
  return pegs.length===4
    ? <polygon data-measure-polygon points={points} strokeLinejoin="round" stroke="#1459b8" fill="#c7e6ff" strokeWidth="7"/>
    : <polyline points={points} strokeLinejoin="round" fill="none" stroke="#1459b8" strokeWidth="7"/>;
}

export function QuadrilateralSketch({pegs,locale}: {pegs:string[];locale:Locale}) {
  if(!validQuadrilateral(pegs))return null;
  const title=locale==='es'?'Cuadrilátero dibujado':'Drawn quadrilateral';
  return <figure className={css.sketch} data-measure-sketch={pegs.join(',')} lang={locale}>
    <svg viewBox="0 0 500 400" role="img" aria-label={title+' · '+pegs.join(', ')}>
      <PegPath pegs={pegs}/>
      {pegIds.map(id=>{
        const [x,y]=pegPosition(id),chosen=pegs.includes(id);
        return <g key={id}>
          <circle cx={x} cy={y} r={chosen?30:7} fill={chosen?'#17488b':'#9db7d6'}/>
          {chosen&&<text x={x} y={y+9} textAnchor="middle" fontSize="27" fontWeight="720" fill="white">{id}</text>}
        </g>;
      })}
    </svg>
    <figcaption>{[...pegs,pegs[0]].join(' → ')}</figcaption>
  </figure>;
}

function Quadrilaterals({locale,t,beat,complete,savedPegs,hint,solve}: Scene) {
  const [identified,setIdentified]=useState(false);
  const [pegs,setPegs]=useState<string[]>(savedPegs??[]);
  function update(points:string[]){
    hint('');
    setPegs(points);
  }
  function check(){
    if(!validQuadrilateral(pegs)){
      hint(t('Use four corners. Check for crossed lines, three pegs in a straight line or opposite sides that run parallel.',
        'Usa cuatro vértices. Revisa si se cruzan los lados, si hay tres puntos en línea recta o si hay lados opuestos paralelos.'));
      return;
    }
    solve(t('Your drawing has four straight sides, no crossings and no parallel sides.',
      'Tu figura tiene cuatro lados rectos. No se cruzan ni hay lados paralelos.'),pegs);
  }
  return <>
    <div className={css.families} data-comparing={beat===0&&!complete}>
      {examples.slice(0,beat===0&&!complete ? 2 : 5).map(([en,es,points])=>
        <div key={en} data-family={en}>
          <svg viewBox="0 0 110 78" aria-hidden="true">
            <polygon points={points} fill="#d4ecff" stroke="#185eb3" strokeLinejoin="round" strokeWidth="3"/>
            {(beat>0||complete)&&points.split(' ').map(pair=>{
              const [x,y]=pair.split(',');
              return <circle key={pair} cx={x} cy={y} r="4" fill="#035d56"/>;
            })}
          </svg>
          <strong>{t(en,es)}</strong>
        </div>)}
    </div>
    {complete ? <div data-measure-result><QuadrilateralSketch pegs={pegs} locale={locale}/></div>
      : beat===2 && (!identified
        ? <Task prompt={t('How many straight sides does each of these figures have?',
          '¿Cuántos lados rectos tiene cada una de estas figuras?')}>
          <Choice id="sides-3" pick={()=>hint(t('Three sides form a triangle. Trace one more side to return to your starting corner.',
            'Tres lados forman un triángulo. Recorre otro lado para volver al vértice inicial.'))}>{t('3 straight sides','3 lados rectos')}</Choice>
          <Choice id="sides-4" pick={()=>{setIdentified(true);hint('');}}>{t('4 straight sides','4 lados rectos')}</Choice>
          <Choice id="sides-5" pick={()=>hint(t('Count each side once. Stop when you reach your starting corner.',
            'Cuenta cada lado una vez. Detente al volver al vértice inicial.'))}>{t('5 straight sides','5 lados rectos')}</Choice>
        </Task> : <div className={css.draw}>
          <div className={css.board} role="group" aria-label={t('Pegboard, columns A to E and rows 1 to 4',
            'Tablero, columnas A a E y filas 1 a 4')}>
            <svg viewBox="0 0 500 400" aria-hidden="true"><PegPath pegs={pegs}/></svg>
            {pegIds.map(id=><button key={id} type="button" data-measure-action={'peg-'+id}
              aria-pressed={pegs.includes(id)} disabled={pegs.includes(id)||pegs.length===4}
              onClick={()=>update([...pegs,id])}><span>{id}</span></button>)}
          </div>
          <div className={css.task}>
            <strong>{t('Choose four corners in order. Make a quadrilateral with no parallel sides.',
              'Elige cuatro vértices en orden. Dibuja un cuadrilátero sin lados paralelos.')}</strong>
            <span aria-live="polite">{pegs.length}/4　{pegs.join(' → ')}</span>
            <div className={css.actions}>
              <Choice id="undo" disabled={!pegs.length} pick={()=>update(pegs.slice(0,-1))}>
                <Undo2 size={17} aria-hidden="true"/>{t('Undo','Deshacer')}
              </Choice>
              <Choice id="clear" disabled={!pegs.length} pick={()=>update([])}>{t('Clear','Borrar')}</Choice>
            </div>
            <Choice id="check-shape" disabled={pegs.length!==4} pick={check}>{t('Check drawing','Comprobar dibujo')}</Choice>
          </div>
        </div>)}
  </>;
}

// The bottom and top runs are 7 and 6 cm. The two sloping sides, 5 and 4,
// meet at the exterior intersection of their length circles. Scale: 26 px/cm.
const shift=Math.sqrt(396);
const vertex=[
  [80,46],[80,202],[262,202],[80+26*(6+(14+6*shift)/37),46+26*(84-shift)/37],[236,46],
];
const sideLabels=[[41,124],[171,229],[335,165],[303,39],[158,21]];
const sides=[6,7,5,4];

function Perimeter({t,beat,complete,hint,solve}: Scene) {
  const [selected,setSelected]=useState<number[]>([]);
  const [added,setAdded]=useState(false);
  const labeled=beat>0;
  const ordered=sides.filter(n=>selected.includes(n));
  const status=complete?'28 cm − 22 cm = 6 cm':added?'28 cm − 22 cm = ? cm':
    ordered.length ? ordered.join(' + ')+' = ? cm' : 'P = 28 cm';
  return <>
    <svg className={css.pentagon} viewBox="0 0 393 252" role="img" aria-label={complete
      ? t('Pentagon with sides 6, 7, 5, 4 and 6 centimeters.', 'Pentágono con lados de 6, 7, 5, 4 y 6 centímetros.')
      : t('Perimeter 28 centimeters. The top side is unknown.', 'Perímetro de 28 centímetros. Falta la longitud del lado superior.')}>
      <polygon points={vertex.map(p=>p.join(',')).join(' ')} fill="#e3efff"/>
      {vertex.map(([x1,y1],i)=>{
        const [x2,y2]=vertex[(i+1)%vertex.length];
        const [x,y]=sideLabels[i];
        const known=i<4,active=selected.includes(sides[i]);
        const color=known ? active?'#067462':'#1e5599' : '#a05105';
        return <g key={i}>
          <line x1={x1} y1={y1} x2={x2} y2={y2} data-measure-edge={i} data-selected={active}
            stroke={color} strokeWidth={active?7:5} strokeLinecap="round" strokeDasharray={known||complete?'none':'8 8'}/>
          {(labeled||!known)&&<text x={x} y={y+7} textAnchor="middle" fill={color} fontWeight="700" fontSize="21">
            {known?sides[i]:complete?6:'?'} cm
          </text>}
        </g>;
      })}
      <text x="185" y="133" textAnchor="middle" fontSize="24" fill="#173b73" fontWeight="720">P = 28 cm</text>
    </svg>
    {beat===2 && <Result>{status}</Result>}
    {beat===2 && !complete && (selected.length<4
      ? <Task prompt={t('Select the four known lengths. Count each side once.',
        'Selecciona las cuatro longitudes conocidas. Cuenta cada lado una vez.')}>
          {sides.map(n=><Choice id={'side-'+n} key={n} selected={selected.includes(n)} disabled={selected.includes(n)}
            pick={()=>{setSelected([...selected,n]);hint('');}}>
            {selected.includes(n)&&<Check aria-hidden="true" size={16}/>}{n} cm
          </Choice>)}
          <Choice id="unknown" pick={()=>hint(t('The top length is missing. Start with sides that have numbers.',
            'Falta la longitud del lado superior. Empieza con los lados que tienen números.'))}>? cm</Choice>
        </Task>
      : !added ? <Answer t={t} hint={hint} key="subtotal" name="subtotal" fields={[{id:'subtotal',label:t('Sum','Suma'),unit:'cm'}]}
          prompt={t('What is the sum of the four known lengths?', '¿Cuánto suman las cuatro longitudes conocidas?')}
          check={([sum])=>{
            if(sum!==22)hint(t('Add 6 and 7, then add 5 and 4. Combine the two sums.', 'Suma 6 y 7, luego 5 y 4. Junta ambas sumas.'));
            else{setAdded(true);hint('');}
          }}/>
      : <Answer t={t} hint={hint} key="missing" name="missing" fields={[{id:'missing',label:t('Missing side','Lado faltante'),unit:'cm'}]}
          prompt={t('How much of the perimeter is left?', '¿Cuánto falta para completar el perímetro?')}
          check={([n])=>n===6
            ? solve(t('Check all five sides. Their lengths add up to 28 cm.', 'Comprueba los cinco lados. Sus longitudes suman 28 cm.'))
            : hint(t('Subtract the known 22 cm from the full perimeter of 28 cm.', 'Resta los 22 cm conocidos del perímetro de 28 cm.'))}/>)}
  </>;
}

function AreaUnits({t,centimeters,choose}: Pick<Scene,'t'> & {centimeters?:boolean;choose:(square:boolean)=>void}) {
  return <Task prompt={t('Which units measure this area?', '¿Qué unidades miden esta área?')}>
    <Choice id={centimeters?'cm':'units'} pick={()=>choose(false)}>{centimeters?'cm':t('Units','Unidades')}</Choice>
    <Choice id={centimeters?'cm2':'square-units'} pick={()=>choose(true)}>
      {centimeters?'cm²':t('Square units','Unidades cuadradas')}
    </Choice>
  </Task>;
}

function Rows({t,beat,complete,hint,solve}: Scene) {
  const [rows,setRows]=useState(0);
  const [multiplied,setMultiplied]=useState(false);
  const [counted,setCounted]=useState(false);
  const unit=t('square units','unidades cuadradas');
  return <>
    <svg className={css.grid} viewBox="0 0 332 198" role="img"
      aria-label={t('Five rows of seven unit squares. Rows filled: ', 'Cinco filas de siete cuadrados unitarios. Filas completas: ')+rows}>
      {Array.from({length:5},(_,row)=>{
        const active=rows>row,model=beat===1&&row===0;
        const y=9+row*36;
        return <g key={row} data-measure-row={row+1}>
          <text x="22" y={y+7+18} fontWeight="640" fontSize="18" fill="#324e76" textAnchor="middle">{row+1}</text>
          {Array.from({length:7},(_,col)=><rect key={col} x={40+36*col} y={y} width="36" height="36"
            fill={active?(row%2?'#4381c3':'#128577'):model?'#ffdb8b':'#f1f7ff'}
            stroke={active?'white':'#7a9abe'} strokeWidth="1.4" data-measure-filled={active}
            style={{animationDelay:col*35+'ms'}}/>)}
          {(active||model)&&<text x="311" y={y+25} fontWeight="680" fontSize="19" fill="#006856" textAnchor="middle">7</text>}
        </g>;
      })}
      <rect x="40" y="9" width="252" height="180" stroke="#184678" fill="none" strokeWidth="2.5"/>
    </svg>
    <Result>{complete ? '5 × 7 = 35 '+unit : counted ? '5 × 7 = 35 …' : multiplied ? '5 × 7 = ?' :
      t('Rows drawn','Filas dibujadas')+' · '+rows+' / 5'}</Result>
    {beat===2 && !complete && (rows<5
      ? <Task prompt={t('Build five equal rows of unit squares.', 'Forma cinco filas iguales de cuadrados unitarios.')}>
          <Choice id="fill-row" pick={()=>setRows(rows+1)}>{t('Draw a row of 7', 'Dibujar una fila de 7')}</Choice>
        </Task>
      : !multiplied ? <Task prompt={t('Which expression counts all five groups of seven?', '¿Qué expresión cuenta los cinco grupos de siete?')}>
          <Choice id="add" pick={()=>hint(t('5 + 7 adds two side lengths. Count seven squares for every row.',
            '5 + 7 suma dos longitudes. Cuenta siete cuadrados por cada fila.'))}>5 + 7</Choice>
          <Choice id="multiply" pick={()=>{setMultiplied(true);hint('');}}>5 × 7</Choice>
        </Task>
      : !counted ? <Answer t={t} hint={hint} name="area" fields={[{id:'area',label:'5 × 7 ='}]}
          prompt={t('How many unit squares cover this rectangle?', '¿Cuántos cuadrados unitarios cubren el rectángulo?')}
          check={([n])=>{
            if(n===35){setCounted(true);hint('');}
            else hint(t('Count by sevens. After 7, 14, 21 and 28, add one more row.',
              'Cuenta de siete en siete. Después de 7, 14, 21 y 28, añade otra fila.'));
          }}/>
      : <AreaUnits t={t} choose={square=>square
          ? solve(t('Five rows of seven cover the rectangle with no gaps.', 'Cinco filas de siete cubren el rectángulo sin dejar huecos.'))
          : hint(t('A unit measures length. For area, count the squares covering the rectangle.',
            'Una unidad mide longitud. Para el área, cuenta los cuadrados que cubren el rectángulo.'))}/>)}
  </>;
}

type Split = 'v'|'h';
function Composite({t,beat,complete,hint,solve}: Scene) {
  const [cut,setCut]=useState(false);
  const [split,setSplit]=useState<Split>();
  const [added,setAdded]=useState(false);
  const [total,setTotal]=useState(false);
  const vertical=split==='v';
  const a=vertical?20:8,b=vertical?9:21;
  const pieces=vertical ? [[132,129,'4 × 5'],[258,165,'3 × 3']] as const
    : [[132,75,'4 × 2'],[186,165,'7 × 3']] as const;
  function change(next: Split) {
    setSplit(next);
    setAdded(false);
    setTotal(false);
    hint('');
  }
  return <>
    <svg className={css.grid} viewBox="0 0 372 257" role="img" data-measure-cut={cut} data-measure-split={split??'none'}
      aria-label={cut ? t('L shape. A 3 by 2 centimeter corner is missing from the top right of a 7 by 5 centimeter rectangle.',
        'Figura en L. Falta una esquina de 3 por 2 centímetros arriba a la derecha de un rectángulo de 7 por 5 centímetros.')
        : t('A rectangle 7 centimeters wide and 5 centimeters tall.', 'Un rectángulo de 7 centímetros de ancho y 5 de alto.')}>
      {Array.from({length:35},(_,i)=>{
        const col=i%7,row=Math.floor(i/7);
        const corner=col>=4&&row<2;
        if(corner&&cut)return null;
        const part=split?(vertical?col<4:row<2)?'A':'B':'whole';
        const fill=corner&&beat>0?'#ffdb90':part==='A'?'#a6e6d9':part==='B'?'#a9d0ff':'#e3f0ff';
        return <rect key={i} x={60+col*36} y={39+row*36} width="36" height="36" fill={fill}
          stroke="#7c9ab8" strokeWidth="1" data-measure-cell={part} data-corner={corner}/>;
      })}
      <path d={cut?'M60 39H204V111H312V219H60Z':'M60 39H312V219H60Z'} fill="none" stroke="#173e77" strokeWidth="3"/>
      {beat>0&&<>
        <rect x="204" y="39" width="108" height="72" fill="none" stroke="#95540e" strokeWidth="2.5"
          strokeDasharray="6 4" data-measure-corner/>
        <text x="258" y="25" fill="#85500f">3 cm</text>
        <text x="343" y="81" fill="#85500f">2 cm</text>
      </>}
      {split&&<>
        <path data-split-line d={vertical?'M204 111V219':'M60 111H204'} stroke="#185480" strokeWidth="5"/>
        {pieces.map(([x,y,dimensions],k)=><g key={k}>
          <rect x={x-42} y={y-27} width="84" height="54" rx="10" fill="#fff" fillOpacity=".94"/>
          <text x={x} y={y-6} fill={k?'#175192':'#056352'}>{k?'B':'A'}</text>
          <text x={x} y={y+16} fill="#143965">{dimensions}</text>
        </g>)}
      </>}
      <text x="186" y="246" fill="#173e77">7 cm</text>
      <text x="29" y="136" fill="#173e77">5 cm</text>
    </svg>
    {beat===2&&!cut && <Task prompt={t('Remove the corner at the top right.', 'Quita la esquina superior derecha.')}>
      <Choice id="cut" pick={()=>setCut(true)}>{t('Cut out 3 cm × 2 cm', 'Recortar 3 cm × 2 cm')}</Choice>
    </Task>}
    {cut&&!complete && <Task prompt={t('Split from the inside corner to form two rectangles.', 'Divide desde la esquina interior para formar dos rectángulos.')}>
      <Choice id="split-v" selected={vertical} disabled={vertical} pick={()=>change('v')}>{t('Vertical','Vertical')}</Choice>
      <Choice id="split-h" selected={split==='h'} disabled={split==='h'} pick={()=>change('h')}>{t('Horizontal','Horizontal')}</Choice>
      {!split && <Choice id="split-d" pick={()=>hint(t('A diagonal makes a slanted side. Try a line along the grid.',
        'Una diagonal crea un lado inclinado. Prueba una línea de la cuadrícula.'))}>{t('Diagonal','Diagonal')}</Choice>}
    </Task>}
    {split && <>
      <Result>{complete ? a+' cm² + '+b+' cm² = 29 cm²' : added ? a+' + '+b+' = '+(total?'29 …':'?') :
        pieces[0][2]+' + '+pieces[1][2]+' = ?'}</Result>
      {!complete && (!added
        ? <Answer key={split} t={t} hint={hint} name="parts" fields={[{id:'part-a',label:'A',unit:'cm²'},{id:'part-b',label:'B',unit:'cm²'}]}
            prompt={t('Find the area of each rectangle.', 'Halla el área de cada rectángulo.')}
            check={([first,second])=>{
              if(first===a&&second===b){setAdded(true);hint('');}
              else hint(t('Check rectangle ','Revisa el rectángulo ')+(first!==a?'A':'B')+
                t('. Multiply its width by its height.', '. Multiplica el ancho por la altura.'));
            }}/>
        : !total ? <Answer key="total" t={t} hint={hint} name="total" fields={[{id:'total',label:'A + B ='}]}
            prompt={t('Add the two areas. How many squares remain?', 'Suma las dos áreas. ¿Cuántos cuadrados quedan?')}
            check={([n])=>{
              if(n===a+b){setTotal(true);hint('');}
              else hint(t('Count each square once. Leave out the six squares you cut away.',
                'Cuenta cada cuadrado una vez. No incluyas los seis cuadrados que recortaste.'));
            }}/>
        : <AreaUnits t={t} centimeters choose={square=>square
            ? solve(t('Both splits cover the same L. The whole rectangle minus the corner also gives 35 − 6 = 29 cm².',
              'Ambas divisiones cubren la misma L. Al restar la esquina del rectángulo también resulta 35 − 6 = 29 cm².'))
            : hint(t('Each square is 1 cm wide and 1 cm tall. Its area is 1 cm².',
              'Cada cuadrado mide 1 cm de ancho y 1 cm de alto. Su área es 1 cm².'))}/>)}
    </>}
  </>;
}

const scenes: Record<string,(props:Scene)=>ReactNode> = {
  '3.6A':SortSolids,'3.6B':Quadrilaterals,'3.7B':Perimeter,'3.6C':Rows,'3.6D':Composite,
};

export function MeasurementLab({code,locale,beat,onExplore,savedPegs}: LabProps) {
  const saved=code==='3.6B'&&validQuadrilateral(savedPegs)?savedPegs:undefined;
  const [complete,setComplete]=useState(Boolean(saved));
  const [feedback,setFeedback]=useState('');
  const Activity=scenes[code];
  if(!Activity)throw new Error('Unknown measurement activity '+code);
  function solve(message:string,pegs?:string[]){
    if(complete||beat!==2)return;
    setComplete(true);
    setFeedback(message);
    if(pegs)onExplore(pegs);
    else onExplore();
  }
  return <div className={css.lab} lang={locale} data-measurement-lab={code}
    data-lab-beat={beat} data-lab-complete={complete}>
    <Activity t={(en,es)=>locale==='es'?es:en} beat={beat} locale={locale} savedPegs={saved}
      complete={complete} solve={solve} hint={setFeedback}/>
    <div role="status" className={css.feedback} data-measure-feedback={complete?'success':feedback?'hint':'idle'}>
      {feedback && (complete?<Check aria-hidden="true" size={19}/>:<Lightbulb aria-hidden="true" size={19}/>)}
      {feedback}
    </div>
  </div>;
}

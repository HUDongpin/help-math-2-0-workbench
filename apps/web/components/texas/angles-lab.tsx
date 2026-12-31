'use client';

import {Check, Lightbulb} from 'lucide-react';
import {useState, type ReactNode} from 'react';

import {needsConstruction, validConstruction} from '@/lib/texas-pilot-constructions';
import {ProtractorLab, SavedProtractor} from './angles-protractor';
import styles from './angles-lab.module.css';

type Locale = 'en'|'es';
type LabProps = {
  code:string;
  locale:Locale;
  beat:number;
  savedDrawing?:number[];
  onExplore:(drawing?:number[])=>void;
};
type Tr = (english:string,spanish:string)=>string;
type Scene = {
  code:string;
  beat:number;
  t:Tr;
  complete:boolean;
  hint:(message:string)=>void;
  solve:(message:string,drawing?:number[])=>void;
};
type XY = [number,number];
const radians=(degrees:number)=>degrees*Math.PI/180;
const polar=(angle:number,r:number):XY=>[Math.cos(radians(angle))*r,-Math.sin(radians(angle))*r];
const point=(angle:number,r:number)=>polar(angle,r).join(' ');
const arc=(start:number,end:number,r:number)=>
  'M'+point(start,r)+' A'+r+' '+r+' 0 '+(end-start>180?1:0)+' 0 '+point(end,r);

function Choice({id,pick,selected,disabled,children}:{
  id:string; pick:()=>void; selected?:boolean; disabled?:boolean; children:ReactNode;
}) {
  return <button type="button" data-angle-action={id} className={styles.choice}
    aria-pressed={selected} disabled={disabled} onClick={pick}>{children}</button>;
}

function Task({prompt,children}:{prompt:string;children:ReactNode}){
  return <div className={styles.task} role="group" aria-label={prompt}>
    <strong aria-live="polite">{prompt}</strong><div className={styles.actions}>{children}</div>
  </div>;
}

function Degrees({id,t,prompt,check,hint}:Pick<Scene,'t'|'hint'> & {
  id:string; prompt:string; check:(n:number)=>void;
}){
  const [value,setValue]=useState('');
  return <form className={styles.task} onSubmit={event=>{
    event.preventDefault();
    if(!/^\d{1,3}$/.test(value))hint(t('Enter whole degrees using digits.', 'Usa cifras para escribir grados enteros.'));
    else check(Number(value));
  }}>
    <strong>{prompt}</strong>
    <div className={styles.actions}>
      <label>{t('Angle','Ángulo')}<input data-angle-input={id} value={value} onChange={event=>{
        setValue(event.currentTarget.value);hint('');
      }} required inputMode="numeric" maxLength={4}/>°</label>
      <button data-angle-action={'check-'+id} type="submit" className={styles.choice} disabled={!value}>
        {t('Check','Comprobar')}
      </button>
    </div>
  </form>;
}

const gridX=(col:number)=>45+90*col;
const gridY=(row:number)=>80*row;
function LinesBoard({t,rows,column,mark,ray,square,intro=false}:{
  t:Tr; rows:number[]; column?:number; mark:boolean; ray?:number; square:boolean; intro?:boolean;
}){
  const x=gridX(column??2),a=gridY(rows[0]),b=gridY(rows[1]);
  const right=ray===5?1:-1,dy=rows[1]>rows[0]?1:-1;
  return <svg viewBox="0 0 540 400" role="img"
    aria-label={t('Line grid. Horizontal rows: ','Cuadrícula. Filas horizontales: ')+(rows.join(', ')||'–')+
      (column?t('. Crossing column ','. Columna perpendicular ')+column:'')}>
    {[1,2,3,4].map(k=><g key={k} stroke="#c7d9ef" strokeWidth="2" strokeDasharray="6 7">
      <path d={'M45 '+gridY(k)+'H495'}/><path d={'M'+gridX(k)+' 40V360'}/>
    </g>)}
    {rows.map(row=><path key={row} data-angle-row={row} transform={'translate(0 '+gridY(row)+')'}
      d="M50 0H490M64 -10L50 0L64 10M476 -10L490 0L476 10" className={styles.pen}/>)}
    {intro&&<>
      <circle cx="270" cy="80" r="9" fill="#a84c04"/>
      <text x="270" y="54" textAnchor="middle" className={styles.pointName}>{t('Point','Punto')}</text>
      <text x="270" y="123" textAnchor="middle" className={styles.pointName}>{t('Line','Recta')}</text>
      <path d="M135 240H405" stroke="#0a7869" strokeWidth="7"/>
      {[135,405].map(cx=><circle key={cx} cx={cx} cy="240" r="9" fill="#12487c"/>)}
      <text x="270" y="282" textAnchor="middle" className={styles.pointName}>{t('Segment','Segmento')}</text>
    </>}
    {column!==undefined && <>
      <path data-angle-column={column} d={'M'+x+' 26V374m-10-14 10 14 10-14M'+(x-10)+' 40l10-14 10 14'} className={styles.pen}/>
      {mark&&<line data-angle-segment x1={x} y1={a} x2={x} y2={b} stroke="#c26c08" strokeWidth="10"/>}
      {ray!==undefined&&<path data-angle-ray transform={'translate('+x+' '+a+') scale('+right+' 1)'}
        d={'M0 0H'+(Math.abs(gridX(ray)-x)-4)+'l-16 -11m16 11-16 11'}
        stroke="#007769" fill="none" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round"/>}
      {square&&<path data-right-angle d="M0 29H29V0" transform={'translate('+x+' '+a+') scale('+right+' '+dy+')'}
        fill="none" stroke="#713e8f" strokeWidth="5"/>}
      {[a,b].map((y,k)=><g key={k}>
        <circle cx={x} cy={y} r="9" fill="#143863" stroke="white" strokeWidth="3"/>
        <text x={k===0 && right<0?x+14:x-30} y={y-17} className={styles.pointName}>{k===0?'A':'B'}</text>
      </g>)}
    </>}
  </svg>;
}

function Lines({t,beat,hint,solve}:Scene){
  const [rows,setRows]=useState<number[]>([]);
  const [column,setColumn]=useState<number>();
  const [mark,setMark]=useState(false);
  const [ray,setRay]=useState<number>();
  const choosingRows=rows.length<2;
  const preview=beat<2;
  const ready=column!==undefined;
  const prompt=choosingRows?t('Choose two different rows to draw parallel lines.',
    'Elige dos filas distintas para trazar rectas paralelas.'):
    t('Choose a column for the perpendicular line.', 'Elige una columna para la recta perpendicular.');
  function add(k:number){
    if(choosingRows&&rows.includes(k)){
      hint(t('Choose a second row so the lines stay apart.', 'Elige otra fila para que las rectas queden separadas.'));
      return;
    }
    hint('');
    if(choosingRows)setRows([...rows,k]);
    else setColumn(k);
  }
  return <>
    <div className={styles.lineBoard}>
      <LinesBoard t={t} rows={preview?beat===0?[1]:[1,3]:rows} column={preview?beat===1?2:undefined:column}
        mark={mark} ray={ray} square={beat===1} intro={beat===0}/>
      {!preview&&!ready&&<div className={choosingRows?styles.rows:styles.columns} role="group" aria-label={prompt}>
        {[1,2,3,4].map(k=><button type="button" key={k}
          data-angle-action={(choosingRows?'row-':'col-')+k} aria-pressed={choosingRows&&rows.includes(k)}
          aria-label={t(choosingRows?'Row ':'Column ',choosingRows?'Fila ':'Columna ')+k}
          style={choosingRows?{top:k*20+'%'}:{left:gridX(k)/5.4+'%'}} onClick={()=>add(k)}>
          <span>{k}</span>
        </button>)}
      </div>}
    </div>
    {!preview && (!ready ? <strong aria-live="polite">{prompt}</strong> : !mark
      ? <Task prompt={t('What should you mark as segment AB?', '¿Qué parte debes marcar como segmento AB?')}>
          <Choice id="whole" pick={()=>hint(t('A segment stops at both endpoints.', 'Un segmento termina en sus dos extremos.'))}>
            {t('The whole line','La recta completa')}
          </Choice>
          <Choice id="mark-ab" pick={()=>{hint('');setMark(true);}}>{t('From A to B','De A a B')}</Choice>
        </Task>
      : ray===undefined
      ? <Task prompt={t('Draw a horizontal ray starting at A.', 'Traza una semirrecta horizontal desde A.')}>
          <Choice id="ray-left" pick={()=>{hint('');setRay(0);}}>{t('A to the left','A hacia la izquierda')}</Choice>
          <Choice id="ray-b" pick={()=>hint(t('The ray must start at A.', 'La semirrecta debe empezar en A.'))}>
            {t('Start at B','Desde B')}
          </Choice>
          <Choice id="ray-right" pick={()=>{hint('');setRay(5);}}>{t('A to the right','A hacia la derecha')}</Choice>
        </Task>
      : <Task prompt={t('Mark the angle between the green ray and segment AB.', 'Marca el ángulo entre la semirrecta verde y el segmento AB.')}>
          <Choice id="straight" pick={()=>hint(t('A straight angle follows just one line. Look for the square corner.',
            'Un ángulo llano sigue una sola recta. Busca la esquina cuadrada.'))}>180°</Choice>
          <Choice id="right-angle" pick={()=>solve(t('AB has two endpoints. The ray starts at A and meets AB at 90°.',
            'AB tiene dos extremos. La semirrecta comienza en A y forma 90° con AB.'),
            [column,rows[0],column,rows[1],ray,rows[0]])}>90°</Choice>
        </Task>)}
  </>;
}

function Ray({angle,length,color}:{angle:number;length:number;color:string}){
  return <path data-ray-at={angle} transform={'rotate('+(-angle)+')'} stroke={color}
    strokeWidth="4.5" strokeLinejoin="round" strokeLinecap="round" fill="none"
    d={'M0 0H'+length+'m-12-8 12 8-12 8'}/>;
}

function CircleBoard({t,circle,base,angle,slices,marked=false}:{
  t:Tr; circle:boolean; base:boolean; angle?:number; slices?:number; marked?:boolean;
}){
  const divided=slices!==undefined;
  return <svg className={styles.circle} viewBox="0 0 400 364" role="img"
    aria-label={divided?t('Equal slices selected out of 360: ','Partes seleccionadas de 360: ')+slices
      :t('Circle with center O', 'Círculo con centro O')+(angle?' · '+angle+'°':'')}>
    <g transform="translate(200 182)">
      <circle r="144" fill="white" stroke={circle?'#215a9a':'#adc3df'} strokeWidth="3" strokeDasharray={circle?'none':'6 6'}/>
      {angle!==undefined&&angle>0&&<path d={arc(0,angle,144)+'L0 0Z'} fill="#ffe5a8"/>}
      {divided&&<g data-angle-slices={slices}>
        {Array.from({length:360},(_,d)=>{
          const [x,y]=polar(d,144);
          return <line key={d} x2={x} y2={y} data-slice={d} stroke={d<slices?'#a44c00':'#7298c4'}
            strokeWidth={d%10===0?1.15:.52}/>;
        })}
      </g>}
      {base&&<Ray angle={0} length={174} color="#174d92"/>}
      {angle!==undefined&&angle>0&&<Ray angle={angle} length={174} color="#087464"/>}
      {marked&&<>
        <path d={arc(0,angle!,144)} stroke="#ad5104" fill="none" strokeWidth="9" data-angle-arc={angle}/>
        {!divided&&<path d="M0-27H27V0" stroke="#704293" fill="none" strokeWidth="4"/>}
      </>}
      <circle r="7" fill="#14385e" stroke="white" strokeWidth="2"/>
      <text className={styles.pointName} x="-29" y="29">O</text>
    </g>
  </svg>;
}

function Quarter({t,beat,hint,solve}:Scene){
  const [stage,setStage]=useState(0);
  const next=()=>{hint('');setStage(stage+1);};
  return <>
    <CircleBoard t={t} circle={beat<2||stage>0} base={beat===1||stage>=2}
      angle={beat===1||stage===3?90:undefined} marked={beat===1}/>
    {beat===2 && (stage===0
      ? <Task prompt={t('Trace a circle with center O.', 'Traza un círculo con centro O.')}>
          <Choice id="circle" pick={next}>{t('Draw circle','Dibujar círculo')}</Choice>
        </Task>
      : stage===1
      ? <Task prompt={t('Start a ray at the center.', 'Traza una semirrecta desde el centro.')}>
          <Choice id="base" pick={next}>{t('Draw to the right','Trazar a la derecha')}</Choice>
        </Task>
      : stage===2
      ? <Task prompt={t('Turn the second ray one quarter of a circle.', 'Gira la segunda semirrecta un cuarto de vuelta.')}>
          {[45,90,180].map(n=><Choice key={n} id={'ray-'+n} pick={()=>n===90?next():hint(t(
            'Four equal turns must make 360°.', 'Cuatro giros iguales deben sumar 360°.'))}>{n}°</Choice>)}
        </Task>
      : <Task prompt={t('Which arc belongs to the smaller angle?', '¿Qué arco corresponde al ángulo menor?')}>
          <Choice id="arc-large" pick={()=>hint(t('The long way around takes three quarter turns.',
            'El recorrido largo ocupa tres cuartos de vuelta.'))}>{t('Long arc','Arco largo')}</Choice>
          <Choice id="arc-small" pick={()=>solve(t('The 90° angle at O cuts off one quarter of the circle.',
            'El ángulo de 90° en O delimita un cuarto de la circunferencia.'),[0,90])}>{t('Short arc','Arco corto')}</Choice>
        </Task>)}
  </>;
}

function Slices({t,beat,complete,hint,solve}:Scene){
  const [count,setCount]=useState(0);
  const display=beat===1?1:count;
  return <>
    <CircleBoard t={t} circle base={display>0} slices={display} angle={display} marked={complete}/>
    {beat===2&&count>0&&<div className={styles.result} data-angle-result aria-live="polite">
      {complete?'47 × 1° = 47°':count+' / 360 '+t('slices','partes')}
    </div>}
    {beat===2&&!complete && (!count
      ? <Task prompt={t('How many degrees are in one of the 360 equal slices?', '¿Cuántos grados mide una de las 360 partes iguales?')}>
          {[1,10,360].map(n=><Choice key={n} id={'slice-'+n} pick={()=>{
            if(n===1){setCount(1);hint('');}
            else hint(t('One full turn is 360°. Divide it into 360 equal angles.', 'Una vuelta mide 360°. Divídela en 360 ángulos iguales.'));
          }}>{n}°</Choice>)}
        </Task>
      : count!==47
      ? <Task prompt={t('Shade 47 neighboring slices.', 'Colorea 47 partes consecutivas.')}>
          {[-10,-1,1,10].map(n=><Choice key={n} id={(n>0?'add':'remove')+Math.abs(n)} disabled={count+n<1||count+n>90}
            pick={()=>setCount(count+n)}>{n>0?'+':'−'}{Math.abs(n)}</Choice>)}
        </Task>
      : <Degrees t={t} hint={hint} id="total" prompt={t('What angle do the shaded slices form?', '¿Qué ángulo forman las partes coloreadas?')}
          check={n=>n===count?solve(t('Each slice adds one degree.', 'Cada parte añade un grado.')):
            hint(t('Each slice adds 1°. Count just the shaded slices.', 'Cada parte añade 1°. Cuenta solo las partes coloreadas.'))}/>)}
  </>;
}

function AdjacentBoard({t,end,split,answer}: {t:Tr;end?:number;split?:number;answer?:number}){
  return <svg className={styles.adjacent} viewBox="0 0 480 278" role="img"
    aria-label={t('Adjacent angles with vertex O','Ángulos contiguos con vértice O')+(answer?' · 49° + '+answer+'°':'')}>
    <g transform="translate(198 226)">
      {end!==undefined&&<>
        <path d={arc(0,end,132)+'L0 0Z'} fill="#c8e5ff"/>
        <path d={arc(0,end,183)} fill="none" stroke="#46799c" strokeWidth="2.5"/>
        <Ray angle={end} length={198} color="#1d518f"/>
        <text x="89" y="-184" className={styles.pointName}>128°</text>
      </>}
      <Ray angle={0} length={210} color="#1d518f"/>
      {split!==undefined&&<>
        <path d={arc(0,split,132)+'L0 0Z'} fill="#ffdf96"/>
        <Ray angle={split} length={190} color="#0b7165"/>
        <text x="66" y="-30" className={styles.pointName}>49°</text>
        <text x="0" y="-71" textAnchor="middle" className={styles.pointName}>{answer===undefined?'?':answer+'°'}</text>
      </>}
      <circle r="7" fill="#14385e"/><text x="-24" y="31" className={styles.pointName}>O</text>
    </g>
  </svg>;
}

function Adjacent({t,beat,hint,solve}:Scene){
  const [end,setEnd]=useState(0);
  const [split,setSplit]=useState(0);
  return <>
    <AdjacentBoard t={t} end={beat<2?128:end||undefined} split={beat<2?49:split||undefined}/>
    {beat===2&&(!end
      ? <Task prompt={t('Draw the whole 128° angle first.', 'Primero traza el ángulo completo de 128°.')}>
          {[49,128].map(n=><Choice key={n} id={'open-'+n} pick={()=>{
            if(n===128){hint('');setEnd(n);}
            else hint(t('49° is just one part of the whole.', '49° es solo una parte del ángulo completo.'));
          }}>{n}°</Choice>)}
        </Task>
      : !split
      ? <Task prompt={t('Place a shared ray 49° above the starting ray.', 'Coloca la semirrecta común a 49° de la inicial.')}>
          {[49,147].map(n=><Choice key={n} id={'split-'+n} pick={()=>{
            if(n===49){hint('');setSplit(n);}
            else hint(t('That ray is outside the 128° angle.', 'Esa semirrecta queda fuera del ángulo de 128°.'));
          }}>{n}°</Choice>)}
        </Task>
      : <Degrees id="missing" t={t} hint={hint} prompt={t('How many degrees are left?', '¿Cuántos grados faltan?')}
          check={n=>n+split===end?solve(t('The parts meet along one ray. Their measures add to 128°.',
            'Las partes comparten una semirrecta. Sus medidas suman 128°.'),[0,split,end]):
            hint(t('Subtract the orange angle from the whole.', 'Resta el ángulo naranja del ángulo completo.'))}/>)}
  </>;
}

const triangles=[75,90,112];
const triangleNames=[['Acute','Acutángulo'],['Right','Rectángulo'],['Obtuse','Obtusángulo']] as const;
function Triangles({t,beat,complete,hint,solve}:Scene){
  const [index,setIndex]=useState(0);
  const angle=triangles[index];
  const name=(k:number)=>t(triangleNames[k][0],triangleNames[k][1]);
  function choose(k:number){
    if(k!==index){
      hint(index===0?t('Even the largest angle is smaller than 90°.', 'Hasta el ángulo mayor mide menos de 90°.')
        :index===1?t('The square corner marks exactly 90°.','La esquina cuadrada indica exactamente 90°.')
        :t('This angle opens wider than a right angle.', 'Este ángulo se abre más que uno recto.'));
      return;
    }
    if(index===2)solve(t('Compare each largest angle with 90° to name the triangle.',
      'Compara cada ángulo mayor con 90° para clasificar el triángulo.'));
    else{hint('');setIndex(index+1);}
  }
  return <>
    <div className={styles.triangles} data-angle-result={complete||undefined}>
      {triangles.map((a,k)=>{
        // Equal legs put the specified angle at the apex. Both base angles
        // are (180° − a) / 2, strictly smaller than a in all three examples.
        const half=radians(a/2),h=Math.min(116,93/Math.tan(half)),w=h*Math.tan(half);
        const y=156-h;
        const legX=27*Math.sin(half),legY=27*Math.cos(half);
        return <div key={a} data-current={beat===2&&!complete&&k===index}>
          <strong>{a}°</strong>
          <svg viewBox="0 0 220 172" role="img" aria-label={t('Largest angle ','Ángulo mayor ')+a+'°'}>
            <polygon points={'110,'+y+' '+(110-w)+',156 '+(110+w)+',156'} data-angle-triangle={a}
              fill="#c1e2fa" stroke="#184d89" strokeWidth="3.5" strokeLinejoin="round"/>
            {beat>0&&(a===90
              ? <path d={'M'+(110-legX)+' '+(y+legY)+'L110 '+(y+2*legY)+'L'+(110+legX)+' '+(y+legY)}
                  fill="none" stroke="#834a09" strokeWidth="4"/>
              : <path d={'M110 '+y+'l'+(-legX)+' '+legY+'a27 27 0 0 0 '+(legX*2)+' 0Z'}
                  fill="#ffd273" stroke="#995409" strokeWidth="2.5"/>)}
          </svg>
          {(complete||k<index)&&<b data-triangle-kind>{name(k)}</b>}
        </div>;
      })}
    </div>
    {beat===2&&!complete&&<Task prompt={t('Classify the triangle whose largest angle is ',
      'Clasifica el triángulo cuyo ángulo mayor mide ')+angle+'°.'}>
      {['acute','right','obtuse'].map((id,k)=><Choice key={id} id={id} pick={()=>choose(k)}>{name(k)}</Choice>)}
    </Task>}
  </>;
}

const shapes=[
  {id:'square',en:'Square',es:'Cuadrado',x:33,y:13,w:84,h:84},
  {id:'rectangle',en:'Rectangle',es:'Rectángulo',x:10,y:24,w:130,h:62},
  {id:'rhombus',en:'Rhombus',es:'Rombo',x:0,y:0,w:0,h:0},
  {id:'triangle',en:'Triangle',es:'Triángulo',x:0,y:0,w:0,h:0},
] as const;
function ShapeSort({t,beat,complete,hint,solve}:Scene){
  const [chosen,setChosen]=useState<string[]>([]);
  function check(){
    if(chosen.includes('triangle'))hint(t('A triangle has no pair of parallel sides.', 'Un triángulo no tiene lados paralelos.'));
    else if(chosen.includes('rhombus'))hint(t('This rhombus has parallel sides but no square corners.',
      'Este rombo tiene lados paralelos, pero ningún ángulo recto.'));
    else if(chosen.length<2)hint(t('One more shape has four square corners.', 'Otra figura también tiene cuatro ángulos rectos.'));
    else solve(t('Both shapes have two pairs of parallel sides and four right angles.',
      'Ambas figuras tienen dos pares de lados paralelos y cuatro ángulos rectos.'));
  }
  return <>
    <div className={styles.shapes}>
      {shapes.map(({id,en,es,x,y,w,h})=><button key={id} type="button" className={styles.shape}
        data-angle-action={id} disabled={complete||beat!==2} aria-pressed={chosen.includes(id)}
        onClick={()=>{
          hint('');
          setChosen(chosen.includes(id)?chosen.filter(c=>c!==id):[...chosen,id]);
        }}>
        <svg viewBox="0 0 150 110" aria-hidden="true">
          {w>0 ? <>
            <rect x={x} y={y} width={w} height={h} stroke="#20598e" fill="#d8ecff" strokeWidth="3"/>
            {beat>0&&[[x,y,1,1],[x+w,y,-1,1],[x,y+h,1,-1],[x+w,y+h,-1,-1]].map(([cx,cy,sx,sy],i)=>
              <path key={i} d="M0 12H12V0" data-square-corner transform={'translate('+cx+' '+cy+') scale('+sx+' '+sy+')'}
                stroke="#075f55" strokeWidth="3" fill="none"/>)}
          </> : <polygon points={id==='rhombus'?'7,55 75,13 143,55 75,97':'12,94 66,9 138,94'}
            stroke="#20598e" fill="#d8ecff" strokeWidth="3" strokeLinejoin="round"/>}
        </svg>
        <span>{chosen.includes(id)&&<Check size={17} aria-hidden="true"/>}{t(en,es)}</span>
      </button>)}
    </div>
    {beat===2&&(complete?<div className={styles.result} data-angle-result>{t('Square and rectangle','Cuadrado y rectángulo')}</div>
      : <Task prompt={t('Choose every shape with two parallel pairs and four right angles.',
        'Elige todas las figuras con dos pares de lados paralelos y cuatro ángulos rectos.')}>
        <Choice id="check-shapes" disabled={!chosen.length} pick={check}>{t('Check shapes','Comprobar figuras')}</Choice>
      </Task>)}
  </>;
}

const anchors=[
  {id:'tl',p:[0,0],en:'Top left corner',es:'Esquina superior izquierda'},
  {id:'top',p:[3,0],en:'Top midpoint',es:'Punto medio superior'},
  {id:'tr',p:[6,0],en:'Top right corner',es:'Esquina superior derecha'},
  {id:'left',p:[0,2],en:'Left midpoint',es:'Punto medio izquierdo'},
  {id:'right',p:[6,2],en:'Right midpoint',es:'Punto medio derecho'},
  {id:'bl',p:[0,4],en:'Bottom left corner',es:'Esquina inferior izquierda'},
  {id:'bottom',p:[3,4],en:'Bottom midpoint',es:'Punto medio inferior'},
  {id:'br',p:[6,4],en:'Bottom right corner',es:'Esquina inferior derecha'},
] as const;
const sx=(x:number)=>90+x*70;
const sy=(y:number)=>75+y*70;
function MirrorBoard({t,drawing,fold,children}:{
  t:Tr; drawing:number[]; fold:boolean; children?:ReactNode;
}){
  // Reflect the upper-right corner across the diagonal from (0,0) to (6,4).
  // It lands at (30/13,72/13), outside the opposite side of the rectangle.
  const reflected=[sx(30/13),sy(72/13)];
  const n=drawing.length/4;
  return <div className={styles.mirror}>
    <svg viewBox={fold?'0 0 600 515':'0 0 600 430'} role="img" data-angle-mirror={n}
      aria-label={t('6 cm by 4 cm rectangle. Symmetry lines drawn: ', 'Rectángulo de 6 cm por 4 cm. Ejes trazados: ')+n}>
      <rect x="90" y="75" width="420" height="280" fill="#dcefff" stroke="#205485" data-mirror-rect strokeWidth="4"/>
      {[1,2,3,4,5].map(x=><path key={x} d={'M'+sx(x)+' 75V355'} stroke="#a4c4dc" strokeWidth="2"/>)}
      {[1,2,3].map(y=><path key={y} d={'M90 '+sy(y)+'H510'} stroke="#a4c4dc" strokeWidth="2"/>)}
      <text x="195" y="45" textAnchor="middle" className={styles.pointName}>6 cm</text>
      <text x="44" y="151" textAnchor="middle" className={styles.pointName}>4 cm</text>
      {fold&&<>
        <path d={'M90 75L'+reflected.join(' ')+'L510 355Z'} fill="#ffb461" fillOpacity=".36"
          stroke="#9b5105" strokeWidth="4" strokeDasharray="10 8"/>
        <circle cx={reflected[0]} cy={reflected[1]} data-reflected-corner r="8" fill="#974300"/>
        <text x="390" y="482" textAnchor="middle" fontWeight="700" fill="#814004" fontSize="22">
          {t('No match','No coincide')}
        </text>
      </>}
      {Array.from({length:n},(_,j)=>{
        const [x,y,u,v]=drawing.slice(4*j,4*j+4);
        return <line key={j} data-mirror-axis={x===u?'v':'h'} x1={sx(x)} y1={sy(y)} x2={sx(u)} y2={sy(v)}
          stroke="#007869" strokeWidth="7" strokeLinecap="round"/>;
      })}
    </svg>
    {children}
  </div>;
}

function Mirror({t,beat,hint,solve}:Scene){
  const [first,setFirst]=useState<typeof anchors[number]>();
  const [drawing,setDrawing]=useState<number[]>([]);
  const drawn=drawing.length===8;
  function choose(anchor:typeof anchors[number]){
    if(!first){setFirst(anchor);hint('');return;}
    if(first===anchor){setFirst(undefined);hint('');return;}
    const [x,y]=first.p,[u,v]=anchor.p;
    const vertical=x===3&&u===3;
    const horizontal=y===2&&v===2;
    setFirst(undefined);
    if(!vertical&&!horizontal){
      hint(t('Try joining the midpoints of two opposite sides. A corner fold will not match the long and short sides.',
        'Une los puntos medios de dos lados opuestos. Al doblar por las esquinas no coinciden los lados largos y cortos.'));
    }else if(drawing.length && (drawing[0]===drawing[2])===vertical){
      hint(t('That line is already drawn. Try the other pair of midpoints.',
        'Ya trazaste ese eje. Prueba con el otro par de puntos medios.'));
    }else{
      hint('');setDrawing([...drawing,x,y,u,v]);
    }
  }
  return <>
    <MirrorBoard t={t} drawing={beat===1?[3,0,3,4]:drawing} fold={drawn}>
      {beat===2&&!drawn&&anchors.map(anchor=>
        <button type="button" key={anchor.id} data-angle-action={anchor.id}
          aria-label={t(anchor.en,anchor.es)} aria-pressed={anchor===first}
          style={{left:sx(anchor.p[0])/6+'%',top:sy(anchor.p[1])/4.3+'%'}}
          onClick={()=>choose(anchor)}><span/></button>)}
    </MirrorBoard>
    {beat===2 && (!drawn ? <strong aria-live="polite">
      {first?t('Choose the other endpoint.','Elige el otro extremo.'):
        drawing.length?t('Connect two more points for a different line of symmetry.','Une otros dos puntos para trazar un eje distinto.')
          :t('Connect two points to draw a line of symmetry.','Une dos puntos para trazar un eje de simetría.')}
    </strong> : <Task prompt={t('Would folding along a diagonal also make both halves match?',
      '¿Coinciden también las dos mitades al doblar por una diagonal?')}>
      <Choice id="diagonal-yes" pick={()=>hint(t('Look where the orange corner lands. It goes outside the rectangle.',
        'Observa dónde cae la esquina naranja. Queda fuera del rectángulo.'))}>{t('Yes','Sí')}</Choice>
      <Choice id="diagonal-no" pick={()=>solve(t('Only the two midpoint lines work. A diagonal cannot match sides of 6 cm and 4 cm.',
        'Solo sirven los dos ejes por los puntos medios. La diagonal no hace coincidir los lados de 6 cm y 4 cm.'),drawing)}>
        {t('No','No')}
      </Choice>
    </Task>)}
  </>;
}

export function ConstructionSketch({code,drawing,locale}:{code:string;drawing:number[];locale:Locale}){
  if(!validConstruction(code,drawing))return null;
  const t:Tr=(en,es)=>locale==='es'?es:en;
  let art:ReactNode,caption:string;
  switch(code){
    case '4.6A':
      art=<div className={styles.lineBoard}>
        <LinesBoard t={t} rows={[drawing[1],drawing[3]]} column={drawing[0]} mark ray={drawing[4]} square/>
      </div>;
      caption=t('Segment AB, a ray from A and a right angle','Segmento AB, una semirrecta desde A y un ángulo recto');
      break;
    case '4.7A':
      art=<CircleBoard t={t} circle base angle={drawing[1]} marked/>;
      caption=t('One quarter turn = 90°','Un cuarto de vuelta = 90°');break;
    case '4.7C':case '4.7D':
      art=<SavedProtractor code={code} drawing={drawing} t={t}/>;
      caption=code==='4.7C'?'P (4, 3) · ∠O ≈ 37°':'∠O = 125°';
      break;
    case '4.7E':
      art=<AdjacentBoard t={t} end={drawing[2]} split={drawing[1]} answer={drawing[2]-drawing[1]}/>;
      caption='49° + 79° = 128°';break;
    case '4.6B':
      art=<MirrorBoard t={t} drawing={drawing} fold/>;
      caption=t('2 lines of symmetry','2 ejes de simetría');break;
    default:return null;
  }
  return <figure className={styles.sketch} lang={locale} data-construction-sketch={code} data-drawing={drawing.join(',')}>
    {art}<figcaption className={styles.result} data-angle-result>{caption}</figcaption>
  </figure>;
}

const scenes:Record<string,(props:Scene)=>ReactNode>={
  '4.6A':Lines,'4.7A':Quarter,'4.7B':Slices,'4.7C':ProtractorLab,'4.7D':ProtractorLab,
  '4.7E':Adjacent,'4.6C':Triangles,'4.6D':ShapeSort,'4.6B':Mirror,
};

export function AnglesLab({code,beat,locale,onExplore,savedDrawing}:LabProps){
  const stored=validConstruction(code,savedDrawing)?savedDrawing:undefined;
  const [drawing,setDrawing]=useState(stored);
  const [complete,setComplete]=useState(Boolean(stored));
  const [feedback,setFeedback]=useState('');
  const Activity=scenes[code];
  if(!Activity)throw new Error('Unknown angle activity '+code);
  function solve(message:string,record?:number[]){
    if(complete||beat!==2)return;
    if(needsConstruction(code)&&!validConstruction(code,record))throw new Error('Invalid construction '+code);
    setDrawing(record);
    setFeedback(message);
    setComplete(true);
    if(record)onExplore(record);else onExplore();
  }
  return <div className={styles.lab} lang={locale} data-angles-lab={code}
    data-lab-beat={beat} data-lab-complete={complete}>
    {complete&&drawing ? <ConstructionSketch code={code} locale={locale} drawing={drawing}/> :
      <Activity code={code} beat={beat} t={(en,es)=>locale==='es'?es:en}
        complete={complete} hint={setFeedback} solve={solve}/>}
    <div className={styles.feedback} data-angle-feedback={complete?'success':feedback?'hint':'idle'} role="status">
      {feedback&&(complete?<Check size={18} aria-hidden="true"/>:<Lightbulb size={18} aria-hidden="true"/>)}
      {feedback}
    </div>
  </div>;
}

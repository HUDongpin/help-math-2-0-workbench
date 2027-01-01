'use client';

import {useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode} from 'react';
import {Lightbulb, Minus, Plus, RotateCcw} from 'lucide-react';
import {
  countDecimalSquares, packDecimalGrid, unpackDecimalGrid, validDecimalGrids,
} from '@/lib/texas-decimal-grids';
import css from './decimal-grids.module.css';

type Locale='en'|'es';
type Tr=(en:string,es:string)=>string;
type Props={
  code:string;beat:number;locale:Locale;
  onSolve:(localizedMessage:string,drawing:number[])=>void;
};
type Scene=Pick<Props,'beat'|'code'|'onSolve'> & {t:Tr;hint:(message:string)=>void};
type Grid=number[];
const tr=(locale:Locale):Tr=>(en,es)=>locale==='es'?es:en;
const range=(n:number)=>Array.from({length:n},(_,k)=>k);
const empty=()=>Array<number>(10).fill(0);
const solidRow=1023;
const fullRows=(mask:number)=>range(10).map(row=>mask&(1<<row)?solidRow:0);
const leading=(count:number)=>range(10).map(row=>(1<<Math.max(0,Math.min(10,count-10*row)))-1);
const money=(cents:number)=>'$'+Math.floor(cents/100)+'.'+String(cents%100).padStart(2,'0');
const labels=['0.4','0.37','0.43'];
const amounts=[40,37,43];

function Button({id,children,pick,label,selected,disabled}:{
  id:string;children:ReactNode;pick:()=>void;label?:string;selected?:boolean;disabled?:boolean;
}){
  return <button className={css.button} data-c3-action={id} type="button" onClick={pick}
    aria-label={label} aria-pressed={selected} disabled={disabled}>{children}</button>;
}

function Task({prompt,children}:{prompt:string;children:ReactNode}){
  return <div className={css.task} role="group" aria-label={prompt}>
    <strong aria-live="polite">{prompt}</strong><div className={css.actions}>{children}</div>
  </div>;
}

function GridImage({rows,t,split=true,name,blank=false}:{
  rows:readonly number[];t:Tr;split?:boolean;name?:string;blank?:boolean;
}){
  const count=countDecimalSquares(rows);
  const description=blank?t('No count entered','Sin cantidad indicada'):split
    ? count+t(' of 100 squares shaded',' de 100 cuadros sombreados')
    : count/10+t(' of 10 strips shaded',' de 10 tiras sombreadas');
  return <svg className={css.gridImage} viewBox="0 0 300 300" role="img"
    data-hundred-grid={split?'squares':'rows'} data-shaded-count={count}
    aria-label={name?name+' · '+description:description}>
    {rows.map((mask,row)=><g key={row} data-grid-row={row+1} data-row-mask={mask}>
      {range(split?10:1).map(col=><rect key={col} data-grid-square={split?row*10+col+1:undefined}
        data-filled={Boolean(mask&(1<<col))} x={30*col} y={30*row} width={split?30:300} height="30"/>)}
    </g>)}
    <rect x="1" y="1" width="298" height="298" fill="none" stroke="#285486" strokeWidth="2"/>
  </svg>;
}

// A single tab stop per grid keeps keyboard users out of a 100-stop loop.
// Arrows move focus and Space toggles the chosen square. Pointer strokes
// paint or erase all cells along the path, including skipped pointer samples.
type Stroke={id:number;last:number;add:boolean;rows:Grid};
function PaintGrid({t,rows,change,byRow=false}:{
  t:Tr;rows:Grid;change:(rows:Grid)=>void;byRow?:boolean;
}){
  const [focus,setFocus]=useState(0);
  const stroke=useRef<Stroke|null>(null);
  const suppressClick=useRef(false);
  const keys=range(byRow?10:100);
  function rowToggle(row:number){
    const next=rows.slice();
    next[row]=rows[row]===solidRow?0:solidRow;
    change(next);
  }
  function toggle(k:number){
    if(byRow){rowToggle(k);return;}
    const next=rows.slice();
    next[Math.floor(k/10)]^=1<<(k%10);
    change(next);
  }
  function keyboard(event:KeyboardEvent<HTMLButtonElement>,k:number){
    const width=byRow?1:10;
    const direction:Record<string,number>={
      ArrowRight:k+1,ArrowLeft:k-1,ArrowUp:k-width,ArrowDown:k+width,
      Home:0,End:keys.length-1,
    };
    if(!Object.hasOwn(direction,event.key))return;
    event.preventDefault();
    event.stopPropagation();
    const target=Math.max(0,Math.min(keys.length-1,direction[event.key]));
    setFocus(target);
    event.currentTarget.parentElement?.querySelector<HTMLButtonElement>('[data-brush="'+target+'"]')?.focus();
  }
  function begin(event:PointerEvent<HTMLButtonElement>,k:number){
    if(!event.isPrimary||event.button!==0)return;
    suppressClick.current=false;
    setFocus(k);
    if(byRow)return;
    event.currentTarget.setPointerCapture(event.pointerId);
    stroke.current={id:event.pointerId,last:k,rows:rows.slice(),
      add:!(rows[Math.floor(k/10)]&(1<<(k%10)))};
  }
  function move(event:PointerEvent<HTMLButtonElement>){
    const track=stroke.current;
    const node=event.currentTarget.parentElement;
    if(!node||!track||event.pointerId!==track.id)return;
    const r=node.getBoundingClientRect();
    const x=Math.max(0,Math.min(9,Math.floor(10*(event.clientX-r.left)/r.width)));
    const y=Math.max(0,Math.min(9,Math.floor(10*(event.clientY-r.top)/r.height)));
    const to=y*10+x;
    if(to===track.last)return;
    const ax=track.last%10,ay=Math.floor(track.last/10);
    const n=Math.max(Math.abs(x-ax),Math.abs(y-ay));
    for(let i=0;i<=n;i++){
      const row=Math.round(ay+(y-ay)*i/n);
      const col=Math.round(ax+(x-ax)*i/n);
      if(track.add)track.rows[row]|=1<<col;
      else track.rows[row]&=~(1<<col);
    }
    track.last=to;suppressClick.current=true;
    setFocus(to);change(track.rows.slice());
  }
  return <div className={css.paintArea} data-grid-edit={byRow?'rows':'cells'}>
    <div className={css.paint}>
      <GridImage t={t} rows={rows} split={!byRow}/>
      <div className={css.brush} role="group" data-grid-brush={byRow?'rows':'cells'}
        aria-label={byRow?t('Select tenths','Elige décimos'):t('Shade squares. Use the arrow keys and Space.',
          'Sombrea cuadros. Usa las flechas y la barra espaciadora.')}>
        {keys.map(k=>{
          const row=byRow?k:Math.floor(k/10),col=k%10;
          const selected=byRow?rows[row]===solidRow:Boolean(rows[row]&(1<<col));
          return <button key={k} type="button" data-c3-action={(byRow?'row-':'cell-')+(k+1)} data-brush={k}
            tabIndex={k===focus?0:-1} aria-pressed={selected}
            aria-label={t('Row ','Fila ')+(row+1)+(byRow?'':t(', column ', ', columna ')+(col+1))}
            onKeyDown={event=>keyboard(event,k)} onFocus={()=>setFocus(k)}
            onPointerDown={event=>begin(event,k)} onPointerMove={move}
            onPointerUp={event=>{move(event);stroke.current=null;}}
            onPointerCancel={()=>{stroke.current=null;}} onLostPointerCapture={()=>{stroke.current=null;}}
            onClick={event=>{
              if(!event.detail||!suppressClick.current)toggle(k);
              suppressClick.current=false;
            }}>
            {byRow&&<span>{row+1}</span>}
          </button>;
        })}
      </div>
    </div>
    {!byRow&&<div className={css.rowControls} role="group" aria-label={t('Shade or clear a full row','Sombrea o borra una fila completa')}>
      {range(10).map(row=><Button key={row} id={'row-'+(row+1)} pick={()=>rowToggle(row)}
        selected={rows[row]===solidRow} label={t('Whole row ','Fila completa ')+(row+1)}>
        {row+1}
      </Button>)}
    </div>}
  </div>;
}

const reasons:Record<string,readonly [string,string][]>={
  '4.2E':[
    ['Each square is a dime.','Cada cuadro vale 10 centavos.'],
    ['100 squares make a dollar. Each square is one cent.','Los 100 cuadros valen un dólar. Cada cuadro vale un centavo.'],
  ],
  '4.2G':[
    ['Each tenth is just one hundredth.','Cada décimo equivale a un centésimo.'],
    ['Each tenth has ten hundredths. The shaded area stays the same.','Cada décimo tiene diez centésimos. El área sombreada sigue igual.'],
  ],
  '4.2F':[
    ['0.4 is smallest because 4 is less than 37.','0.4 es el menor porque 4 es menor que 37.'],
    ['Four tenths are 40 hundredths, between 37 and 43 hundredths.','Cuatro décimos son 40 centésimos, entre 37 y 43 centésimos.'],
  ],
};
function Reason({code,t,hint,onSolve,drawing}:Scene & {drawing:number[]}){
  const [first,setFirst]=useState<number>();
  const prompt=code==='4.2E'?t('Why does the grid match your coins?', '¿Por qué la cuadrícula representa el valor de tus monedas?'):
    code==='4.2G'?t('Why are the fractions equivalent?', '¿Por qué son equivalentes las fracciones?'):
      t('Why does 0.4 belong in the middle?', '¿Por qué 0.4 va en medio?');
  function choose(n:number){
    if(n===0){
      setFirst(0);
      hint(code==='4.2E'?t('A dime covers a full row of ten squares. What is one square worth?',
        'Una moneda de 10 centavos cubre una fila de diez cuadros. ¿Cuánto vale uno?'):
        code==='4.2G'?t('Look across one full row. Count the squares in that row.',
          'Observa una fila completa. Cuenta los cuadros de esa fila.'):
        t('Write all three numbers in hundredths before comparing.',
          'Expresa los tres números en centésimos antes de compararlos.'));
      return;
    }
    onSolve(t(...reasons[code][n]),[...drawing,first??n,n]);
  }
  return <Task prompt={prompt}>
    {reasons[code].map((pair,n)=><Button key={n} id={'reason-'+n} pick={()=>choose(n)}>{t(...pair)}</Button>)}
  </Task>;
}

function CoinBank({t,dimes,pennies,edit}:{
  t:Tr;dimes:number;pennies:number;edit?:(d:number,p:number)=>void;
}){
  const total=dimes*10+pennies;
  return <div className={css.bank} data-coin-value={total}>
    {[10,1].map(value=>{
      const dime=value===10,count=dime?dimes:pennies;
      const name=dime?t('Dimes','Monedas de 10 ¢'):t('Pennies','Monedas de 1 ¢');
      const prefix=dime?'dime':'penny';
      return <div key={value} className={css.coin} data-coin={value} data-coin-count={count}>
        <span className={css.token} data-dime={dime} aria-hidden="true">{value}¢</span>
        <strong>{name}</strong>
        <div className={css.counter}>
          {edit&&<Button id={prefix+'-minus'} disabled={count===0} label={t('Remove one ','Quitar una moneda de ')+value+'¢'}
            pick={()=>edit(dimes-(dime?1:0),pennies-(dime?0:1))}><Minus size={18} aria-hidden="true"/></Button>}
          <output aria-label={name}>{count}</output>
          {edit&&<Button id={prefix+'-plus'} disabled={total+value>100} label={t('Add one ','Añadir una moneda de ')+value+'¢'}
            pick={()=>edit(dimes+(dime?1:0),pennies+(dime?0:1))}><Plus size={18} aria-hidden="true"/></Button>}
        </div>
        <span className={css.coinTotal}>{count} × {value}¢ = {count*value}¢</span>
      </div>;
    })}
    {edit&&<div className={css.bankActions}>
      <Button id="trade-dime" disabled={!dimes} pick={()=>edit(dimes-1,pennies+10)}>
        {t('Trade 1 dime for 10 pennies','Cambiar 1 moneda de 10 ¢ por 10 de 1 ¢')}
      </Button>
      <Button id="pennies-10" disabled={total>90} pick={()=>edit(dimes,pennies+10)}>
        {t('+10 pennies','+10 monedas de 1 ¢')}
      </Button>
      <Button id="reset-coins" disabled={!total} pick={()=>edit(0,0)}>
        <RotateCcw aria-hidden="true" size={16}/>{t('Reset','Reiniciar')}
      </Button>
    </div>}
    <div className={css.sum} aria-live="polite">{total}¢ = {money(total)}</div>
  </div>;
}

function MoneyLesson(scene:Scene){
  const {t,beat,hint}=scene;
  const [phase,setPhase]=useState<'coins'|'grid'|'reason'>('coins');
  const [dimes,setDimes]=useState(0);
  const [pennies,setPennies]=useState(0);
  const [rows,setRows]=useState<Grid>(empty);
  const total=dimes*10+pennies;
  const squares=countDecimalSquares(rows);
  function change(d:number,p:number){
    hint('');setDimes(d);setPennies(p);
  }
  if(beat<2)return <div className={css.twoModels}>
    <CoinBank t={t} dimes={beat===0?10:1} pennies={beat===0?0:1}/>
    <div className={css.model}>
      <GridImage t={t} rows={leading(beat===0?100:11)}/>
      <b>{beat===0?'100¢ = $1.00':'10¢ + 1¢ = 11¢'}</b>
    </div>
  </div>;
  if(phase==='coins')return <>
    <CoinBank t={t} dimes={dimes} pennies={pennies} edit={change}/>
    <Task prompt={t('Build $0.36. You may trade a dime for ten pennies.',
      'Forma $0.36. Puedes cambiar una moneda de 10 centavos por diez de 1 centavo.')}>
      <Button id="check-coins" disabled={!total} pick={()=>{
        if(total!==36)hint(total<36?t('You need more cents. A dime adds ten.', 'Faltan centavos. Una moneda de 10 añade diez.')
          :t('The total is too high. If needed, trade a dime for ten pennies. The trade keeps the total the same. Remove the extra cents.',
            'El total es demasiado alto. Si hace falta, cambia una moneda de diez centavos por diez de un centavo. El cambio conserva el total. Quita los centavos que sobran.'));
        else{setPhase('grid');hint('');}
      }}>{t('Check coins','Comprobar monedas')}</Button>
    </Task>
  </>;
  return <>
    <div className={css.sum}>{dimes} × 10¢ + {pennies} × 1¢ = {money(total)}</div>
    {phase==='grid'?<>
      <strong>{t('Shade the same amount. Tap or drag across squares. The numbered buttons fill whole rows.',
        'Sombrea la misma cantidad. Toca o arrastra sobre los cuadros. Los botones numerados llenan filas.')}</strong>
      <PaintGrid rows={rows} t={t} change={next=>{setRows(next);hint('');}}/>
      <div className={css.actions}>
        <output aria-live="polite" data-c3-count={squares}>{squares} / 100</output>
        <Button id="check-grid" disabled={!squares} pick={()=>{
          if(squares!==total)hint(t('One cent covers one square. Match the number of squares to the cents.',
            'Un centavo cubre un cuadro. Iguala la cantidad de cuadros y la de centavos.'));
          else{hint('');setPhase('reason');}
        }}>{t('Check grid','Comprobar cuadrícula')}</Button>
      </div>
    </>:<>
      <GridImage t={t} rows={rows}/>
      <Reason {...scene} drawing={[dimes,pennies,...packDecimalGrid(rows)]}/>
    </>}
  </>;
}

function FractionLinks(scene:Scene){
  const {t,hint,beat}=scene;
  const [mask,setMask]=useState(0);
  const [phase,setPhase]=useState<'rows'|'split'|'hundredths'|'reason'>('rows');
  const [tenths,setTenths]=useState('');
  const [hundredths,setHundredths]=useState('');
  const count=countDecimalSquares([mask]);
  const split=phase==='hundredths'||phase==='reason';
  if(beat<2)return <div className={css.model}>
    <GridImage t={t} rows={fullRows(beat===0?0:1)} split={beat===1}/>
    <b>{beat===0?t('1 whole · 10 equal strips','1 entero · 10 tiras iguales'):'1/10 = 10/100'}</b>
  </div>;
  if(phase==='rows')return <>
    <strong>{t('Shade seven tenths. Each row is one tenth.',
      'Sombrea siete décimos. Cada fila representa un décimo.')}</strong>
    <PaintGrid t={t} rows={fullRows(mask)} byRow change={rows=>{
      setMask(rows.reduce((n,row,k)=>row?n|(1<<k):n,0));hint('');
    }}/>
    <div className={css.actions}>
      <output aria-live="polite" data-c3-count={count}>{count} / 10</output>
      <Button id="check-rows" disabled={!count} pick={()=>{
        if(count===7){hint('');setPhase('split');}
        else hint(t('Count the shaded strips. You need seven out of ten.',
          'Cuenta las tiras sombreadas. Necesitas siete de las diez.'));
      }}>{t('Check rows','Comprobar filas')}</Button>
    </div>
  </>;
  const id=split?'hundredths':'tenths';
  const answer=split?hundredths:tenths;
  return <>
    <div className={split?css.twoModels:css.model}>
      <GridImage t={t} rows={fullRows(mask)} split={false}/>
      {split&&<GridImage t={t} rows={fullRows(mask)}/>}
    </div>
    {phase==='reason'?<>
      <div className={css.sum}>0.7 = 7/10 = 70/100</div>
      <Reason {...scene} drawing={[mask,Number(tenths),Number(hundredths)]}/>
    </>:<form className={css.task} onSubmit={event=>{
      event.preventDefault();
      if(!/^\d{1,3}$/.test(answer)||Number(answer)!==(split?70:7)){
        hint(split?t('Count ten small squares in every shaded strip.',
          'Cuenta diez cuadros pequeños por cada tira sombreada.'):
          t('Count the shaded strips. Put that count above 10.', 'Cuenta las tiras sombreadas. Pon esa cantidad sobre 10.'));
        return;
      }
      setPhase(split?'reason':'hundredths');hint('');
    }}>
      <strong>{split?t('How many hundredths cover the same area?', '¿Cuántos centésimos cubren la misma área?')
        :t('Write the number of tenths, then divide each strip into ten parts.',
          'Escribe la cantidad de décimos. Luego divide cada tira en diez partes.')}</strong>
      <div className={css.actions}>
        <label className={css.equation}>
          {split?'0.7 = 7/10 =':'0.7 ='}
          <input key={id} aria-label={split?t('Numerator for hundredths','Numerador de los centésimos'):
            t('Numerator for tenths','Numerador de los décimos')}
            data-c3-input={id} required inputMode="numeric" autoComplete="off" maxLength={4} value={answer}
            onChange={event=>{(split?setHundredths:setTenths)(event.target.value);hint('');}}/>
          / {split?100:10}
        </label>
        <button type="submit" data-c3-action={split?'check-hundredths':'split'} disabled={!answer} className={css.button}>
          {split?t('Check','Comprobar'):t('Split the strips','Dividir las tiras')}
        </button>
      </div>
    </form>}
  </>;
}

function Triple({t,grids,done}:{t:Tr;grids:Grid[];done:boolean}){
  return <div className={css.triple}>
    {grids.map((rows,i)=><div className={css.model} key={i} data-number-grid={labels[i]}>
      <strong>{labels[i]}</strong>
      <GridImage t={t} rows={rows} name={labels[i]}/>
      {done&&<b>{countDecimalSquares(rows)} / 100</b>}
    </div>)}
  </div>;
}

function CompareLesson(scene:Scene){
  const {beat,t,hint}=scene;
  const [grids,setGrids]=useState<Grid[]>([]);
  const [rows,setRows]=useState<Grid>(empty);
  const [order,setOrder]=useState<number[]>([]);
  const i=grids.length;
  const count=countDecimalSquares(rows);
  const ordered=[37,40,43];
  if(beat<2)return <>
    <Triple t={t} grids={amounts.map(n=>leading(beat===0?0:n))} done={beat===1}/>
    <div className={css.sum}>{beat===0?t('Three equal wholes','Tres enteros iguales'):
      t('Four tenths cover forty hundredths.', 'Cuatro décimos cubren cuarenta centésimos.')}</div>
  </>;
  if(i<3)return <>
    <div className={css.progress} aria-live="polite">
      {labels.map((n,k)=><span key={n} data-current={i===k} data-finished={k<i}>{n}
        {k<i&&<span> · {countDecimalSquares(grids[k])}/100</span>}
      </span>)}
    </div>
    <strong>{t('Shade ', 'Sombrea ')}{labels[i]}{t('. Tap a row number or shade individual squares.',
      '. Toca un número de fila o sombrea cuadros individuales.')}</strong>
    <PaintGrid key={i} t={t} rows={rows} change={next=>{setRows(next);hint('');}}/>
    <div className={css.actions}>
      <output aria-live="polite" data-c3-count={count}>{count} / 100</output>
      <Button id="check-grid" disabled={!count} pick={()=>{
        if(count!==amounts[i]){
          hint(i===0?t('Each tenth is a row of ten squares. How many squares are in four rows?',
            'Cada décimo es una fila de diez cuadros. ¿Cuántos cuadros hay en cuatro filas?')
            :t('Count the full tens first. Then count the extra hundredths.',
              'Cuenta las decenas completas y después los centésimos adicionales.'));
          return;
        }
        setGrids([...grids,rows]);setRows(empty());hint('');
      }}>{t('Check grid','Comprobar cuadrícula')}</Button>
    </div>
  </>;
  return <>
    <Triple t={t} grids={grids} done/>
    <div className={css.sum} data-c3-order={order.join(',')} aria-live="polite">
      {ordered.map((_,k)=>order[k]?labels[amounts.indexOf(order[k])]:'?').join(' < ')}
    </div>
    {order.length<3?<Task prompt={t('Choose the numbers from least to greatest.', 'Elige los números de menor a mayor.')}>
      {amounts.map((n,k)=><Button key={n} id={'order-'+n} disabled={order.includes(n)} selected={order.includes(n)}
        pick={()=>{
          if(n!==ordered[order.length]){
            hint(t('Look at the square counts. Choose the smallest remaining count.',
              'Mira cuántos cuadros hay. Elige la menor cantidad que quede.'));return;
          }
          hint('');setOrder([...order,n]);
        }}>{labels[k]}</Button>)}
    </Task>:<Reason {...scene} drawing={grids.flatMap(packDecimalGrid)}/>}
  </>;
}

const scenes:Record<string,(scene:Scene)=>ReactNode>={
  '4.2E':MoneyLesson,'4.2G':FractionLinks,'4.2F':CompareLesson,
};
export function DecimalGrids({code,beat,locale,onSolve}:Props){
  const [hint,setHint]=useState('');
  const Activity=scenes[code];
  if(!Activity)throw new Error('Unknown decimal grid '+code);
  function solve(message:string,drawing:number[]){
    if(beat!==2)return;
    if(!validDecimalGrids(code,drawing))throw new Error('Invalid decimal grid '+code);
    setHint('');onSolve(message,drawing);
  }
  return <div className={css.lab} data-decimal-model={code} lang={locale}>
    <Activity key={code} code={code} beat={beat} t={tr(locale)} hint={setHint} onSolve={solve}/>
    <div role="status" className={css.feedback} data-c3-feedback={hint?'hint':undefined}>
      {hint&&<Lightbulb size={18} aria-hidden="true"/>}{hint}
    </div>
  </div>;
}

export function DecimalGridsSketch({code,locale,drawing}:{code:string;locale:Locale;drawing:number[]}){
  if(!validDecimalGrids(code,drawing))return null;
  const t=tr(locale),first=drawing[drawing.length-2],final=drawing[drawing.length-1];
  return <div className={css.sketch} lang={locale} data-c3-sketch={code}>
    {code==='4.2E'?<div className={css.twoModels}>
      <CoinBank t={t} dimes={drawing[0]} pennies={drawing[1]}/>
      <GridImage t={t} rows={unpackDecimalGrid(drawing.slice(2,6))}/>
    </div>:code==='4.2G'?<div className={css.twoModels}>
      <GridImage t={t} rows={fullRows(drawing[0])} split={false}/>
      <GridImage t={t} rows={fullRows(drawing[0])}/>
    </div>:<Triple t={t} grids={[0,4,8].map(start=>unpackDecimalGrid(drawing.slice(start,start+4)))} done/>}
    <div className={css.sum} data-c3-result>
      {code==='4.2E'?'36/100 × $1 = $0.36':code==='4.2G'?'0.7 = 7/10 = 70/100':'0.37 < 0.4 < 0.43'}
    </div>
    <div className={css.review}>
      <div data-first-explanation={first}><b>{t('First explanation','Primera explicación')}</b>{t(...reasons[code][first])}</div>
      <div data-final-explanation={final}><b>{t('Final explanation','Explicación final')}</b>{t(...reasons[code][final])}</div>
    </div>
  </div>;
}

type RetestProps={code:string;locale:Locale;values:readonly (number|undefined)[];choose?:(index:number,value:string)=>void};
function CountGrid({index,name,t,value,choose}:{
  index:number;name:string;t:Tr;value:number|undefined;choose?:RetestProps['choose'];
}){
  const valid=value!==undefined&&Number.isInteger(value)&&value>=0&&value<=100;
  const count=valid?value:0;
  const [focus,setFocus]=useState(0);
  const cells=range(100);
  const label=t('Shaded squares','Cuadros sombreados');
  function change(n:number){
    choose?.(index,String(Math.min(100,Math.max(0,n))));
  }
  function key(event:KeyboardEvent<HTMLButtonElement>,k:number){
    const commands:Record<string,number>={ArrowRight:k+1,ArrowLeft:k-1,ArrowUp:k-10,ArrowDown:k+10,Home:0,End:99};
    if(!Object.hasOwn(commands,event.key))return;
    event.preventDefault();event.stopPropagation();
    const target=Math.min(99,Math.max(0,commands[event.key]));
    setFocus(target);
    event.currentTarget.parentElement?.querySelector<HTMLButtonElement>('[data-retest-cell="'+index+'-'+(target+1)+'"]')?.focus();
  }
  const caption=value===undefined?t('Blank','En blanco'):String(value);
  return <div className={css.retPanel} data-retest-grid={index} data-count={value??'blank'}>
    <strong>{name}</strong>
    <div className={css.paint}>
      <GridImage t={t} name={name} rows={leading(count)} blank={value===undefined}/>
      {choose&&<div className={css.brush} role="group" data-grid-brush="count" aria-label={name+' · '+label}>
        {cells.map(k=><button key={k} type="button" tabIndex={k===focus?0:-1}
          data-retest-cell={index+'-'+(k+1)} aria-pressed={valid&&k<count}
          aria-label={name+' · '+label+' '+(k+1)}
          onKeyDown={event=>key(event,k)} onFocus={()=>setFocus(k)}
          onClick={()=>change(k+1)}/>)}
      </div>}
    </div>
    <div className={css.retStatus} aria-live="polite">{label} · <b>{caption}</b></div>
    {value!==undefined&&!valid&&<span className={css.note}>
      {t('This count cannot be shown on a hundred grid.', 'Esta cantidad no cabe en una cuadrícula de cien.')}
    </span>}
    {choose&&<>
      <div className={css.adjust} role="group" aria-label={name+' · '+label}>
        {[-10,-1,1,10].map((delta,k)=><button type="button" key={delta} className={css.button}
          data-grid-adjust={index+'-'+['down','minus','plus','up'][k]}
          aria-label={name+' · '+(delta>0?'+':'−')+Math.abs(delta)}
          disabled={valid&&(count+delta<0||count+delta>100)}
          onClick={()=>change(count+delta)}>{delta>0?'+':'−'}{Math.abs(delta)}</button>)}
      </div>
      <div className={css.adjust}>
        <button type="button" className={css.button} data-grid-adjust={index+'-zero'} onClick={()=>change(0)}>0</button>
        <button type="button" className={css.button} data-grid-adjust={index+'-clear'}
          disabled={value===undefined} onClick={()=>choose(index,'')}>{t('Clear','Borrar')}</button>
      </div>
    </>}
  </div>;
}

export function DecimalGridsRetest({code,locale,values,choose}:RetestProps){
  if(!Object.hasOwn(scenes,code))return null;
  const t=tr(locale);
  const names=code==='4.2F'?['A · 0.62','B · 0.59','C · 0.6']:[code==='4.2E'?
    t('One dollar','Un dólar'):t('One whole','Un entero')];
  return <div className={css.retest} lang={locale} data-retest-grids={code}>
    {choose&&<div className={css.note}>
      {t('Tap the last square to fill from the top left, use the buttons or type a count below. Enter each decimal separately.',
        'Toca el último cuadro para llenar desde arriba a la izquierda, usa los botones o escribe la cantidad abajo. Escribe cada decimal por separado.')}
    </div>}
    <div className={css.retPanels} data-grid-count={names.length} data-editable={Boolean(choose)}>
      {names.map((name,i)=><CountGrid key={i} index={i} name={name} t={t} choose={choose} value={values[i]}/>)}
    </div>
  </div>;
}

'use client';

import {useState, type KeyboardEvent, type PointerEvent, type ReactNode} from 'react';
import {Cat, Check, Dog, Fish, Lightbulb, Minus, PawPrint, Plus} from 'lucide-react';
import {validCategoryGraphs} from '@/lib/texas-category-graphs';
import styles from './category-graphs.module.css';

type Locale = 'en'|'es';
type Props = {
  code:string; beat:number; locale:Locale;
  onSolve:(localizedMessage:string,drawing:number[])=>void;
};
type SketchProps = {code:string; drawing:number[]; locale:Locale};
type Tr = (en:string,es:string)=>string;
type Series = {pets:boolean; t:Tr};
const translate=(locale:Locale):Tr=>(en,es)=>locale==='es'?es:en;
const petIds=['cat','dog','fish'];
const bookIds=['fiction','science','art'];
const ballot=[0,1,2,0,1,1,2,1];
const bookSymbols=[4,3,2];
const petIcons=[Cat,Dog,Fish];
const indices=(n:number)=>Array.from({length:n},(_,i)=>i);
const names=({pets,t}:Series)=>pets?[t('Cat','Gato'),t('Dog','Perro'),t('Fish','Pez')]:
  [t('Fiction','Ficción'),t('Science','Ciencias'),t('Art','Arte')];
const tally=(order:number[])=>petIds.map((_,pet)=>order.filter(id=>ballot[id-1]===pet).length);

function Choice({id,label,disabled,pick,children}: {
  id:string; label?:string; disabled?:boolean; pick:()=>void; children:ReactNode;
}) {
  return <button type="button" data-c2-action={id} aria-label={label}
    className={styles.button} disabled={disabled} onClick={pick}>{children}</button>;
}

function Task({prompt,children}: {prompt:string;children:ReactNode}) {
  return <div className={styles.task} role="group" aria-label={prompt}>
    <strong aria-live="polite">{prompt}</strong>
    <div className={styles.controls}>{children}</div>
  </div>;
}

function Ballots({t,order,selected,choose}: {
  t:Tr; order:number[]; selected?:number; choose?:(id:number)=>void;
}) {
  const labels=names({pets:true,t});
  return <div className={styles.ballots} role="group" aria-label={t('Eight pet votes','Ocho votos por mascotas')}>
    {ballot.map((pet,i)=>{
      const id=i+1, position=order.indexOf(id);
      const Icon=petIcons[pet];
      const label=t('Vote ','Voto ')+id+' · '+labels[pet];
      const face=<>
        <span>{id}</span><Icon aria-hidden="true" size={30}/><b>{labels[pet]}</b>
        {position>=0 && <Check size={16} strokeWidth={3} aria-hidden="true"/>}
      </>;
      return choose ? <button key={id} type="button" className={styles.card} data-c2-action={'vote-'+id}
        data-recorded={position>=0} disabled={position>=0} aria-pressed={selected===id}
        aria-label={label} onClick={()=>choose(id)}>{face}</button> :
        <div key={id} className={styles.card} data-recorded={position>=0} aria-label={label} role="img">{face}</div>;
    })}
  </div>;
}

function Frequency({pets,t,values,entries,update,invalid}: Series & {
  values:number[]; entries?:string[]; update?:(index:number,value:string)=>void; invalid?:number;
}) {
  const ids=pets?petIds:bookIds;
  const unit=pets?t('Votes','Votos'):t('Books','Libros');
  return <table className={styles.table} data-category-table={pets?'votes':'books'}>
    <caption>{t('Frequency table','Tabla de frecuencias')}</caption>
    <thead><tr>
      <th scope="col">{pets?t('Pet','Mascota'):t('Topic','Tema')}</th>
      {pets && <th scope="col">{t('Tally','Marcas')}</th>}
      <th scope="col">{unit}</th>
    </tr></thead>
    <tbody>{names({pets,t}).map((name,i)=><tr key={name} data-category-row={ids[i]}>
      <th scope="row">{name}</th>
      {pets && <td>
        <span className={styles.tallies} role="img" aria-label={values[i]+t(' tally marks',' marcas de conteo')}>
          {values[i] ? indices(values[i]).map(n=><i key={n} data-tally-mark/>) : '–'}
        </span>
      </td>}
      <td>{update && entries ? <input type="text" inputMode="numeric" maxLength={5} autoComplete="off"
        data-c2-input={ids[i]} value={entries[i]} aria-invalid={invalid===i} aria-label={name+' · '+unit}
        onChange={event=>update(i,event.currentTarget.value)}/> : <b data-category-count={ids[i]}>{values[i]}</b>}</td>
    </tr>)}</tbody>
    {!update && <tfoot><tr>
      <th scope="row" colSpan={pets?2:1}>Total</th>
      <td data-category-total>{values.reduce((sum,n)=>sum+n,0)}</td>
    </tr></tfoot>}
  </table>;
}

function DotPlot({t,values}: {t:Tr;values:number[]}) {
  const labels=names({t,pets:true});
  return <div className={styles.plot}>
    <b>{t('Dot plot','Diagrama de puntos')}</b>
    <div className={styles.key}><i className={styles.dot} aria-hidden="true"/> = {t('1 vote','1 voto')}</div>
    <div className={styles.dotPlot}>
      {labels.map((name,i)=><div key={name}>
        <div className={styles.column} role="img" aria-label={name+' · '+values[i]+t(' votes',' votos')}>
          {indices(values[i]).map(k=><i aria-hidden="true" className={styles.dot} key={k} data-vote-dot={petIds[i]}/>)}
        </div>
        <span>{name}</span>
      </div>)}
    </div>
  </div>;
}

function Pictures({t,pets,counts,showKey=true}: Series & {counts:number[];showKey?:boolean}) {
  const labels=names({pets,t});
  const key=pets?t('1 paw = 2 votes','1 huella = 2 votos'):t('1 symbol = 2 books','1 símbolo = 2 libros');
  const symbol=pets?<PawPrint size={23} strokeWidth={2.5} aria-hidden="true"/>:<i className={styles.dot} aria-hidden="true"/>;
  return <div className={styles.plot}>
    <b>{t('Pictograph','Pictografía')}</b>
    {showKey && <div className={styles.key} data-category-key="2">{symbol}{key}</div>}
    <div className={styles.pictures}>
      {labels.map((name,i)=><div key={name} data-picture-row={(pets?petIds:bookIds)[i]}>
        <span>{name}</span>
        <div className={styles.symbols} role="img" aria-label={name+' · '+counts[i]+
          (pets ? (counts[i]===1?t(' paw',' huella'):t(' paws',' huellas')) : t(' symbols',' símbolos'))}>
          {indices(counts[i]).map(k=><span key={k} data-category-symbol>{symbol}</span>)}
        </div>
      </div>)}
    </div>
  </div>;
}

const barX=(votes:number)=>152+50*votes;
const barY=(row:number)=>98+88*row;
const clamp=(value:number)=>Math.max(0,Math.min(8,value));
const colors=['#2463bd','#077668','#8845a0'];

function BarChart({pets,t,values,change}: Series & {
  values:number[]; change?:(row:number,value:number)=>void;
}) {
  const [drag,setDrag]=useState<number>();
  const labels=names({pets,t});
  const ids=pets?petIds:bookIds;
  const axis=pets?t('Votes','Votos'):t('Books','Libros');
  const scale=pets?t('One interval = 2 votes','Un intervalo = 2 votos'):t('One interval = 2 books','Un intervalo = 2 libros');
  const aria=scale+'. '+labels.map((name,i)=>name+' '+values[i]).join(', ');
  function keyboard(event:KeyboardEvent<SVGGElement>,i:number) {
    const n=values[i];
    const keys:Record<string,number>={Home:0,End:8,ArrowRight:n+2,ArrowUp:n+2,ArrowLeft:n-2,ArrowDown:n-2};
    if(!change || !Object.hasOwn(keys,event.key))return;
    event.preventDefault();event.stopPropagation();
    change(i,clamp(keys[event.key]));
  }
  function pointer(event:PointerEvent<SVGSVGElement>,start=false) {
    if(!change || !event.isPrimary || (start && event.button!==0))return;
    const svg=event.currentTarget, transform=svg.getScreenCTM();
    if(!transform)return;
    const p=new DOMPoint(event.clientX,event.clientY).matrixTransform(transform.inverse());
    const i=start?Math.round((p.y-98)/88):drag;
    if(i===undefined || i<0 || i>2)return;
    if(start){
      if(p.x<108 || p.x>600 || Math.abs(barY(i)-p.y)>43)return;
      svg.setPointerCapture(event.pointerId);
      svg.querySelector<SVGGElement>('[data-category-handle="'+ids[i]+'"]')?.focus({preventScroll:true});
      setDrag(i);
    }else if(!svg.hasPointerCapture(event.pointerId))return;
    change(i,clamp(2*Math.round((p.x-152)/100)));
  }
  return <div className={styles.barPanel}>
    <strong>{t('Bar graph','Gráfica de barras')} · {axis}</strong>
    <div className={styles.key} data-bar-key="2">{scale}</div>
    <svg className={styles.chart} viewBox="0 0 620 330" data-category-board
      role={change?'group':'img'} aria-label={aria}
      onPointerDown={change?e=>pointer(e,true):undefined}
      onPointerMove={change?e=>pointer(e):undefined}
      onPointerUp={change?e=>{pointer(e);setDrag(undefined);}:undefined}
      onPointerCancel={change?()=>setDrag(undefined):undefined}>
      <rect width="620" height="330" fill="transparent"/>
      {indices(5).map(k=><g key={k}>
        <text x={barX(2*k)} y="36" textAnchor="middle">{2*k}</text>
        <line data-bar-tick={2*k} x1={barX(2*k)} x2={barX(2*k)} y1="53" y2="315"
          stroke={k?'#9fb6d5':'#355786'} strokeWidth={k?2:4} strokeDasharray={k?'6 5':undefined}/>
      </g>)}
      {ids.map((id,i)=>{
        const n=values[i],y=barY(i);
        return <g key={id}>
          <text className={styles.barLabel} x={change?102:135} y={y+10} textAnchor="end">{labels[i]}</text>
          <rect x="152" y={y-24} width={n*50} height="48" fill={colors[i]} data-category-bar={id}/>
          {n>2 && indices(n/2-1).map(j=><path key={j} d={'M'+barX((j+1)*2)+' '+(y-24)+'v48'}
            stroke="white" strokeWidth="2" opacity=".75"/>)}
          {change ? <g data-category-handle={id} className={styles.handle} transform={'translate('+barX(n)+' '+y+')'}
            role="slider" tabIndex={0} aria-orientation="horizontal" aria-label={labels[i]+' · '+axis}
            aria-valuemin={0} aria-valuemax={8} aria-valuenow={n} aria-valuetext={n+' '+axis}
            onKeyDown={event=>keyboard(event,i)}>
            <circle r="43" fill="transparent"/>
            <circle r="24" fill="#ffcf63" stroke="#754604" strokeWidth="4"/>
            <path d="M-14 0H14M-8-6L-14 0L-8 6M8-6L14 0L8 6" fill="none" stroke="#5d3705"
              strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round"/>
          </g> : <text x={barX(n)+18} y={y+11} data-bar-label={id}>{n}</text>}
        </g>;
      })}
    </svg>
    {change && <div className={styles.nudges}>
      {ids.map((id,i)=><div key={id}>
        <span>{labels[i]}</span>
        <div>
          <Choice id={'minus-'+id} disabled={values[i]===0} label={labels[i]+t(' · Remove two votes',' · Quitar dos votos')}
            pick={()=>change(i,values[i]-2)}><Minus size={18} aria-hidden="true"/></Choice>
          <output data-bar-value={id}>{values[i]}</output>
          <Choice id={'plus-'+id} disabled={values[i]===8} label={labels[i]+t(' · Add two votes',' · Añadir dos votos')}
            pick={()=>change(i,values[i]+2)}><Plus size={18} aria-hidden="true"/></Choice>
        </div>
      </div>)}
    </div>}
  </div>;
}

function explanations({pets,t}:Series) {
  return pets ? [
    t('Two paws mean two dog votes.', 'Dos huellas representan dos votos por el perro.'),
    t('Two paws and two bar intervals each show four dog votes.',
      'Dos huellas y dos intervalos de la barra representan, en cada gráfica, cuatro votos por el perro.'),
    t('Four dots mean eight dog votes.', 'Cuatro puntos representan ocho votos por el perro.'),
  ] : [
    t('Compare only fiction with art.', 'Compara solo ficción con arte.'),
    t('Add fiction and science. Subtract art to find how many more books there are.',
      'Suma ficción y ciencias. Resta los libros de arte para hallar cuántos libros más hay.'),
    t('Add all three groups to find the difference.', 'Suma los tres grupos para hallar la diferencia.'),
  ];
}

function Reason({pets,t,hint,finish}:Series & {hint:(s:string)=>void;finish:(first:number,final:number)=>void}) {
  const [first,setFirst]=useState<number>();
  function pick(n:number) {
    setFirst(first??n);
    if(n===1)finish(first??n,n);
    else hint(pets?t('A dot is one vote. A paw and a bar interval each represent two votes.',
      'Un punto es un voto. Una huella y un intervalo de la barra representan dos votos cada uno.')
      : t('Compare the combined count with art. The question asks for a difference.',
        'Compara la cantidad combinada con la de arte. La pregunta pide una diferencia.'));
  }
  return <Task prompt={pets?t('How do the displays agree on the dog votes?',
    '¿Cómo coinciden las gráficas en los votos por el perro?')
    :t('Why does your calculation answer “how many more”?',
      '¿Por qué tu cálculo responde a la pregunta «cuántos más»?')}>
    {explanations({pets,t}).map((label,i)=><Choice key={i} id={'reason-'+i} pick={()=>pick(i)}>{label}</Choice>)}
  </Task>;
}

function TableEntry({pets,t,values,hint,finish}:Series & {
  values:number[];hint:(s:string)=>void;finish:(counts:number[])=>void;
}) {
  const [entries,setEntries]=useState(['','','']);
  const [invalid,setInvalid]=useState(-1);
  return <form className={styles.task} onSubmit={event=>{
    event.preventDefault();
    if(entries.some(s=>!s.trim()))return;
    const counts=entries.map(s=>/^\d{1,2}$/.test(s.trim())?Number(s.trim()):-1);
    const error=counts.findIndex((n,i)=>n!==values[i]);
    setInvalid(error);
    if(error<0){hint('');finish(counts);}
    else hint(names({pets,t})[error]+' · '+(pets
      ? t('Count the tally marks in this row.', 'Cuenta las marcas de esta fila.')
      : t('Count by twos for each symbol in this row.', 'Cuenta de dos en dos por cada símbolo de esta fila.')));
  }}>
    <strong>{pets?t('Enter the number of votes for each pet.', 'Escribe la cantidad de votos por cada mascota.')
      :t('Use the key to enter the number of books in each row.', 'Usa la clave para anotar cuántos libros hay en cada fila.')}</strong>
    <Frequency pets={pets} t={t} values={values} entries={entries} invalid={invalid}
      update={(i,value)=>{setEntries(entries.map((s,k)=>k===i?value:s));setInvalid(-1);hint('');}}/>
    <div className={styles.controls}><button type="submit" className={styles.button} data-c2-action="check-table"
      disabled={entries.some(s=>!s.trim())}>{t('Check table','Comprobar tabla')}</button></div>
  </form>;
}

function PetVotes({t,beat,hint,onSolve}: Pick<Props,'beat'|'onSolve'> & {t:Tr;hint:(s:string)=>void}) {
  const [order,setOrder]=useState<number[]>([]);
  const [selected,setSelected]=useState<number>();
  const [table,setTable]=useState<number[]>();
  const [bars,setBars]=useState([0,0,0]);
  const [matched,setMatched]=useState(false);
  const labels=names({pets:true,t});
  const list=beat===1?[1,2,3,4,5,6,7,8]:order;
  const counts=tally(list);
  const sorting=beat===2 && order.length<8;
  function record(i:number) {
    if (!selected) return;
    if (ballot[selected-1]!==i) {
      hint(t('Look again at vote ', 'Vuelve a mirar el voto ')+selected+t('. Match the animal to its row.', '. Busca la fila de esa mascota.'));
      return;
    }
    setOrder([...order,selected]);setSelected(undefined);hint('');
  }
  const pictures=<div className={styles.grid}>
    <DotPlot t={t} values={counts}/>
    <Pictures t={t} pets counts={counts.map(n=>n/2)}/>
  </div>;
  if(beat===0)return <>
    <strong>{t('Pet poll · 8 votes','Encuesta de mascotas · 8 votos')}</strong>
    <Ballots t={t} order={[]}/>
  </>;
  if(beat===1)return <>
    {pictures}<div className={styles.key}>{t('One bar interval = 2 votes','Un intervalo de la barra = 2 votos')}</div>
  </>;
  if(sorting)return <>
    <Ballots t={t} order={order} selected={selected} choose={n=>{setSelected(n);hint('');}}/>
    <Task prompt={selected ? t('Which row gets vote ','¿En qué fila va el voto ')+selected+'?' :
      t('Choose a vote, then its pet. ', 'Elige un voto y luego su mascota. ')+order.length+' / 8'}>
      {petIds.map((id,i)=><Choice key={id} id={'pet-'+id} disabled={!selected} pick={()=>record(i)}>{labels[i]}</Choice>)}
    </Task>
    <Frequency t={t} pets values={counts}/>
  </>;
  if(!table)return <TableEntry t={t} pets values={counts} hint={hint} finish={setTable}/>;
  return <>
    {!matched && <strong>{t('Match the table. Drag each gold handle or use the buttons to change a bar by 2.',
      'Iguala las barras a la tabla. Arrastra cada marcador dorado o usa los botones para cambiar una barra de 2 en 2.')}</strong>}
    <div className={styles.grid}>
      <Frequency t={t} pets values={table}/>
      <BarChart t={t} pets values={bars} change={matched?undefined:(row,value)=>{
        setBars(prev=>prev.map((n,i)=>row===i?value:n));hint('');
      }}/>
    </div>
    {!matched ? <div className={styles.controls}>
      <Choice id="check-bars" pick={()=>{
        const index=bars.findIndex((n,i)=>n!==table[i]);
        if(index===-1){setMatched(true);hint('');}
        else hint(labels[index]+' · '+(bars[index]<table[index]
          ? t('This bar is too short. Move its end to the right.', 'Esta barra es demasiado corta. Mueve su extremo a la derecha.')
          : t('This bar is too long. Move its end to the left.', 'Esta barra es demasiado larga. Mueve su extremo a la izquierda.')));
      }}>{t('Check bars','Comprobar barras')}</Choice>
    </div> : <>
      {pictures}
      <Reason t={t} pets hint={hint} finish={(first,final)=>onSolve(
        t('All four displays describe the same eight pet votes.', 'Las cuatro representaciones muestran los mismos ocho votos.'),
        [...order,...table,...bars,first,final])}/>
    </>}
  </>;
}

function Books({t,beat,hint,onSolve}: Pick<Props,'beat'|'onSolve'> & {t:Tr;hint:(s:string)=>void}) {
  const [key,setKey]=useState(0);
  const [counts,setCounts]=useState<number[]>();
  const [sum,setSum]=useState(0);
  const [difference,setDifference]=useState(0);
  const [entry,setEntry]=useState('');
  const name=sum?'difference':'together';
  const pictures=<Pictures t={t} pets={false} counts={bookSymbols} showKey={beat===1 || key===2}/>;
  if(beat<2)return <>
    <strong>{t('Library books by topic','Libros de la biblioteca por tema')}</strong>
    {pictures}
    {beat===1 && <div className={styles.caption}>{t('Read the key before counting books.', 'Lee la clave antes de contar los libros.')}</div>}
  </>;
  if(!key)return <>
    {pictures}
    <Task prompt={t('The key says one symbol stands for two books. What is one symbol worth?',
      'La clave indica que un símbolo representa dos libros. ¿Cuánto vale un símbolo?')}>
      {[1,2,4].map(n=><Choice key={n} id={'key-'+n} pick={()=>{
        if(n===2){setKey(n);hint('');}
        else hint(t('The symbol represents a pair of books.', 'El símbolo representa un par de libros.'));
      }}>{n}</Choice>)}
    </Task>
  </>;
  if(!counts)return <div className={styles.grid}>
    {pictures}<TableEntry pets={false} t={t} values={bookSymbols.map(n=>n*key)} hint={hint} finish={setCounts}/>
  </div>;
  function check(){
    if(!counts)return;
    const answer=/^\d{1,2}$/.test(entry.trim())?Number(entry.trim()):-1;
    if(!sum && answer!==counts[0]+counts[1]){
      hint(t('Use the ends of the fiction and science bars. Combine those two counts.',
        'Lee los extremos de las barras de ficción y ciencias. Junta esas dos cantidades.'));
    }else if(sum && answer!==sum-counts[2]){
      hint(t('Look up art in the table. Subtract that count from the combined count.',
        'Busca arte en la tabla. Resta esa cantidad de la suma anterior.'));
    }else{
      if(sum)setDifference(answer);else setSum(answer);
      setEntry('');hint('');
    }
  }
  return <>
    <div className={styles.grid}>
      <Frequency t={t} pets={false} values={counts}/>
      <BarChart t={t} pets={false} values={counts}/>
    </div>
    {sum>0 && <div className={styles.equation} data-book-sum>8 + 6 = {sum}</div>}
    {!difference ? <form className={styles.task} onSubmit={event=>{event.preventDefault();check();}}>
      <strong aria-live="polite">{!sum ? t('Read the bars. How many fiction and science books are there together?',
        'Lee las barras. ¿Cuántos libros de ficción y ciencias hay en total?') :
        t('Use the art row. How many more fiction and science books are there together than art books?',
          'Usa la fila de arte. ¿Cuántos libros más hay de ficción y ciencias juntos que de arte?')}</strong>
      <div className={styles.controls}>
        <label>{sum?t('Difference','Diferencia'):t('Combined count','Cantidad combinada')}
          <input data-c2-input={name} type="text" inputMode="numeric" autoComplete="off" maxLength={5} value={entry}
            onChange={e=>{setEntry(e.currentTarget.value);hint('');}}/>
        </label>
        <button type="submit" className={styles.button} disabled={!entry.trim()}
          data-c2-action={'check-'+name}>{t('Check','Comprobar')}</button>
      </div>
    </form> : <>
      <div className={styles.equation} data-book-difference>{sum} − 4 = {difference}</div>
      <Reason pets={false} t={t} hint={hint} finish={(first,final)=>onSolve(
        t('There are 10 more fiction and science books together than art books.',
          'Hay 10 libros más de ficción y ciencias juntos que de arte.'),
        [key,...counts,sum,difference,first,final])}/>
    </>}
  </>;
}

export function CategoryGraphs({code,beat,locale,onSolve}:Props){
  const [message,setMessage]=useState('');
  const t=translate(locale);
  const Activity=code==='3.8A'?PetVotes:code==='3.8B'?Books:null;
  if(!Activity)throw new Error('Unsupported category graphs activity '+code);
  return <div className={styles.frame} data-category-task={code} lang={locale}>
    <Activity t={t} beat={beat} hint={setMessage} onSolve={onSolve}/>
    <div className={styles.hint} data-c2-feedback={message?'hint':'idle'} role="status">
      {message && <Lightbulb size={18} aria-hidden="true"/>}{message}
    </div>
  </div>;
}

export function CategoryGraphsSketch({code,drawing,locale}:SketchProps){
  if(!validCategoryGraphs(code,drawing))return null;
  const pets=code==='3.8A',t=translate(locale);
  const counts=pets?drawing.slice(8,11):drawing.slice(1,4);
  const bars=pets?drawing.slice(11,14):counts;
  const reasons=explanations({pets,t});
  const [first,final]=drawing.slice(-2);
  const heading=first===final?t('First and final explanation','Explicación inicial y final'):t('First explanation','Primera explicación');
  const correction=t('Corrected explanation','Explicación corregida');
  const key=pets?2:drawing[0];
  const animals=names({pets:true,t});
  return <div className={styles.frame} data-c2-sketch={code} data-category-sketch={code} lang={locale}>
    {pets && <div data-vote-order={drawing.slice(0,8).join(',')} className={styles.caption}>
      <b>{t('Votes sorted in this order', 'Orden de clasificación de los votos')}</b>
      <div>{drawing.slice(0,8).map(n=>n+' '+animals[ballot[n-1]]).join(' → ')}</div>
    </div>}
    <div className={styles.grid}>
      <Frequency t={t} pets={pets} values={counts}/>
      {pets && <DotPlot t={t} values={counts}/>}
      <Pictures t={t} pets={pets} counts={counts.map(n=>n/key)}/>
      <BarChart t={t} pets={pets} values={bars}/>
    </div>
    {!pets && <div className={styles.equation} data-category-result>
      <span>{counts[0]} + {counts[1]} = {drawing[4]}</span><span>{drawing[4]} − {counts[2]} = {drawing[5]}</span>
    </div>}
    <div className={styles.explanations}>
      <div role="group" aria-label={heading} data-first-explanation={first}
        data-final-explanation={first===final?final:undefined}>
        <b>{heading}</b><span>{reasons[first]}</span>
      </div>
      {first!==final && <div role="group" aria-label={correction} data-final-explanation={final}>
        <b>{correction}</b><span>{reasons[final]}</span>
      </div>}
    </div>
  </div>;
}

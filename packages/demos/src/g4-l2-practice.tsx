'use client';

import React, {useState, type CSSProperties} from 'react';
import {practiceStart, type FractionTask} from './g4-l2-readings';

// The original demonstration runs until the question. Use the reviewed
// choices and grid exercises from the same revision as the narration.
const pane: CSSProperties = {
  background:'#f7fcff', font:'max(12px, 2.5cqw)/1.28 Arial, sans-serif', width:'93%', boxSizing:'border-box',
  borderRadius:'2cqw', padding:'2.25cqw', boxShadow:'0 3px 10px #23537530',
};
const row: CSSProperties = {display:'flex', justifyContent:'center', alignItems:'center', gap:'1.2cqw', flexWrap:'wrap'};
const button: CSSProperties = {
  border:'1px solid #26709b', borderRadius:'.9cqw', color:'#11375b', background:'white',
  minHeight:'max(32px, 5.3cqw)', padding:'.75cqw 1.1cqw', cursor:'pointer', font:'bold max(12px, 2.4cqw)/1.25 Arial, sans-serif',
};
const active = {...button, background:'#07568b', color:'white'};
const field = {...button, cursor:'text', width:'17cqw', textAlign:'center' as const, fontSize:'3.2cqw'};
const status: CSSProperties = {minHeight:'3.7cqw', marginTop:'1.1cqw', fontWeight:600, color:'#0c456b'};
type Outcome = 'retry' | 'correct';
function message(es: boolean, outcome?: Outcome) {
  if (outcome === 'correct') return es ? '¡Correcto!' : 'Correct!';
  if (outcome === 'retry') return es ? 'Inténtalo de nuevo.' : 'Try again.';
  return '';
}
const paper: CSSProperties = {
  position:'absolute', inset:0, pointerEvents:'auto', background:'#b8d8f7', containerType:'inline-size',
  color:'#123657', textAlign:'center', display:'grid', alignContent:'safe center', justifyItems:'center', overflow:'auto',
};

type Picture = 'shadedThirds' | 'quarterCircle' | 'equalThirdBar' | 'shadedTenths' | 'shadedHundredths';
function questions(es: boolean) {
  const t = (en: string, sp: string) => es ? sp : en;
  const pick = (prompt: string, choices: string[], answer: number, explanation: string,
    picture: Picture, help: string) => ({prompt, choices, answer, explanation, picture, help});
  return {
    g4ShadedThirds: pick(t('What fraction of the circle is shaded?', '¿Qué fracción del círculo está sombreada?'),
      ['1/4','1/2','2/3','3/2'], 2,
      t('Two of three equal parts are shaded, so the fraction is 2/3.',
        'Dos de tres partes iguales están sombreadas. La fracción es 2/3.'), 'shadedThirds',
      t('Count the shaded parts for the numerator and all equal parts for the denominator.',
        'Cuenta las partes sombreadas para el numerador y todas las partes iguales para el denominador.')),
    g4QuarterCircle: pick(t('Which circle has one fourth shaded?', '¿Qué círculo tiene un cuarto sombreado?'),
      ['A','B','C','D'], 0,
      t('One of four equal parts is shaded, so the fraction is 1/4.',
        'Una de cuatro partes iguales está sombreada. La fracción es 1/4.'), 'quarterCircle',
      t('In 1/4, the denominator tells how many equal parts make up the whole.',
        'En 1/4, el denominador indica en cuántas partes iguales se divide el entero.')),
    g4EqualThirdBar: pick(t('Which bar below shows the same fraction shaded?',
      '¿Qué barra de abajo tiene la misma fracción sombreada?'),
      ['A','B','C','D'], 1,
      t('Dividing each third into three equal parts gives 3/9 = 1/3.',
        'Al dividir cada tercio en tres partes iguales, obtenemos 3/9 = 1/3.'), 'equalThirdBar',
      t('Compare the shaded lengths. All the bars have the same total length.',
        'Compara las longitudes sombreadas. Todas las barras tienen la misma longitud total.')),
    g4ShadedTenths: pick(t('Which decimal represents the shaded part?',
      '¿Qué número decimal representa la parte sombreada?'),
      ['0.03','0.2','0.3','0.4'], 2,
      t('Three of ten equal parts are shaded. 3/10 = 0.3.',
        'Hay tres de diez partes iguales sombreadas. 3/10 = 0.3.'), 'shadedTenths',
      t('Each strip is one tenth of the square.', 'Cada franja representa un décimo del cuadrado.')),
    g4ShadedHundredths: pick(t('Which decimal represents the shaded part?',
      '¿Qué número decimal representa la parte sombreada?'),
      ['0.38','0.40','0.44','0.48'], 3,
      t('Four full columns and eight more squares give 48/100 = 0.48.',
        'Cuatro columnas completas y ocho cuadritos más dan 48/100 = 0.48.'), 'shadedHundredths',
      t('Each full column is one tenth. Each small square is one hundredth.',
        'Cada columna completa es un décimo. Cada cuadrito es un centésimo.')),
  };
}

const ink = '#174268';
function FractionDisc({parts,shaded,es}:{parts:number;shaded:number;es:boolean}){
  const angle=2*Math.PI/parts;
  return <svg viewBox="0 0 100 100" role="img" width="100%"
    aria-label={es?shaded+' de '+parts+' partes iguales sombreadas':shaded+' of '+parts+' equal parts shaded'}>
    {Array.from({length:parts},(_,i)=><path key={i} data-shaded={i<shaded}
      d={'M50 50V5A45 45 0 0 1 '+(50+45*Math.sin(angle))+' '+(50-45*Math.cos(angle))+'Z'}
      transform={'rotate('+(i*360/parts)+' 50 50)'} stroke={ink} strokeWidth="1.4"
      fill={i<shaded?'#9b89ed':'white'}/>)}
  </svg>;
}
function ShadedGrid({columns, rows=1, shaded, es, color}:{columns:number;rows?:number;shaded:number;es:boolean;color:string}) {
  const total=columns*rows;
  const height=columns===10?180:45;
  return <svg viewBox={'-3 -3 186 '+(height+6)} role="img" width="100%"
    aria-label={es?shaded+' de '+total+' partes iguales sombreadas':shaded+' of '+total+' equal parts shaded'}>
    {Array.from({length:total},(_,i)=><rect key={i} data-shaded={i<shaded}
      x={Math.floor(i/rows)*180/columns} y={i%rows*height/rows} width={180/columns} height={height/rows}
      fill={i<shaded?color:'white'} stroke={ink} strokeWidth="1" vectorEffect="non-scaling-stroke"/>)}
  </svg>;
}

function SelectionFigure({picture,index,es}:{picture?:Picture;index:number;es:boolean}) {
  if(picture==='quarterCircle') {
    const [shaded,parts]=[[1,4],[1,3],[1,2],[2,3]][index];
    return <FractionDisc parts={parts} shaded={shaded} es={es}/>;
  }
  if(picture==='equalThirdBar') {
    const [shaded,columns]=[[1,4],[3,9],[1,2],[4,6]][index];
    return <ShadedGrid columns={columns} shaded={shaded} es={es} color="#69b73e"/>;
  }
  return null;
}
function SelectionModel({picture,es}:{picture?:Picture;es:boolean}){
  if(picture==='equalThirdBar')return <div style={{width:'22%',boxSizing:'border-box',margin:'auto',
    border:'1px solid transparent',padding:'0 1.1cqw'}}>
    <ShadedGrid columns={3} shaded={1} es={es} color="#69b73e"/>
  </div>;
  if(picture==='shadedThirds'||picture==='shadedTenths'||picture==='shadedHundredths') {
    const grid=picture==='shadedTenths';
    return <div style={{width:'27cqw',margin:'auto'}}>
      {picture==='shadedThirds'?<FractionDisc parts={3} shaded={2} es={es}/>:
        <ShadedGrid columns={10} rows={grid?1:10} shaded={grid?3:48} es={es} color={grid?'#399aff':'#ef4e50'}/>}
    </div>;
  }
  return null;
}

function Selection({task, es}: {task: Exclude<FractionTask, 'readGrid'>; es: boolean}) {
  const [picked, choose] = useState<number>();
  const [help, show] = useState(false);
  const item = questions(es)[task];
  const graphic = item.picture === 'quarterCircle' || item.picture === 'equalThirdBar';
  const right = picked === item.answer;
  return <section style={pane}>
    <strong>{item.prompt}</strong>
    <div style={{margin:'1cqw auto'}}><SelectionModel picture={item.picture} es={es}/></div>
    <div style={{...row,alignItems:'stretch'}}>
      {item.choices.map((value, i) => <button type="button" data-g4-option={i} key={i}
        style={{...(picked === i ? active : button), width:graphic?'22%':undefined, fontSize:'3.8cqw',
          background:picked === i ? (right?'#146142':'#97421c') : '#fff'}}
        aria-pressed={picked === i} onClick={() => choose(i)}>
        <SelectionFigure picture={item.picture} index={i} es={es}/>{value}
      </button>)}
    </div>
    <div role="status" style={status}>{picked === undefined ? '' : right
      ? message(es,'correct')+' '+item.explanation : message(es,'retry')}</div>
    <button type="button" style={button} aria-expanded={help} onClick={()=>show(!help)}>
      {es?'Más ayuda':'Need More Help'}
    </button>
    {help && <div style={{margin:'1cqw 0'}}>{item.help}</div>}
  </section>;
}

// Compare a free response as decimal digits, without floating-point rounding
// or a length limit that could discard a nonzero final digit before checking.
// These exercises do not accept grouped thousands, units or exponents.
function quantityDigits(raw:string, allowComma:boolean) {
  const m=/^\+?(\d*)(?:([.,])(\d+))?$/u.exec(raw.trim());
  if(!m||(!m[1]&&!m[3]))return;
  const whole=m[1].replace(/^0+/u,'')||'0';
  const fraction=m[3]??'';
  // Avoid reading e.g. 38,000 as 38. Retain 0,800 as eight tenths.
  if(m[2]===','&&(!allowComma||(whole!=='0'&&fraction.length===3)))return;
  const tail=fraction.replace(/0+$/u,'');
  return tail?whole+'.'+tail:whole;
}


const gridHundredths = [80, 37, 98];
function ReadGrid({es}: {es: boolean}) {
  const [index, next] = useState(0);
  const [entry, change] = useState('');
  const [outcome, report] = useState<Outcome>();
  const cells = gridHundredths[index];
  const target = '0.' + cells;
  const set = (text: string) => {change(text); report(undefined);};
  return <form style={pane} onSubmit={event => {
    event.preventDefault();
    report(quantityDigits(entry, true) === quantityDigits(target, true) ? 'correct' : 'retry');
  }}>
    <strong>{es?'¿Qué decimal representa la parte sombreada?':'What decimal is shaded?'}</strong>
    <div style={row}>
      <div style={{width:'31%',margin:'1.3cqw'}}>
        <ShadedGrid columns={10} rows={10} shaded={cells} es={es} color="#135fc2"/>
      </div>
    </div>
    <input type="text" inputMode="decimal" aria-label={es?'Número decimal':'Decimal number'}
      autoComplete="off" style={{...field,width:'25cqw'}} value={entry} onChange={e=>set(e.target.value)}/>
    <div style={{...row,marginTop:'1cqw'}}>
      <button type="button" style={button} onClick={()=>set('')}>{es?'Borrar':'Reset'}</button>
      <button type="submit" style={active}>{es?'Comprobar':'Check Answer'}</button>
      <button type="button" style={button} onClick={()=>{next((index+1)%gridHundredths.length); set('');}}>
        {es?'Otro número':'New Number'}
      </button>
    </div>
    <div role="status" style={status}>{message(es,outcome)} {outcome==='correct' && target}</div>
  </form>;
}

export function FractionPractice({task, es, frame}: {task: FractionTask; es: boolean; frame: number}) {
  if (frame < practiceStart[task]) return null;
  return <div data-fraction-task={task} style={paper} lang={es?'es':'en'}>
    {task === 'readGrid' ? <ReadGrid es={es}/> : <Selection task={task} es={es}/>}
  </div>;
}

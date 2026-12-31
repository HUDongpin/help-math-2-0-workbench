'use client';

import {useState} from 'react';
import {ArrowRight,Check,CheckCircle2,Lightbulb,RotateCcw} from 'lucide-react';
import {investigationNumber,type InvestigationWork,type PilotStep} from '@/lib/texas-pilot';
import {InvestigationFigure} from './investigation-figure';
import {DistributionGraphs} from './distribution-graphs';
import styles from './investigation.module.css';

type Props={step:PilotStep;locale:'en'|'es'};
type LabProps=Props & {beat:number;saved?:InvestigationWork;onExplore:(result:InvestigationWork)=>void};
const numberText=(value:number)=>String(value).replace(/^-/, '−');

function DataTable({step,locale,entries,invalid=[],change,solved=false}:Props & {
  entries:string[]; invalid?:boolean[];change?:(i:number,value:string)=>void;solved?:boolean;
}) {
  const lang=locale==='es'?1:0;
  const board=step.board!;
  // Compact coordinate pairs can stay side by side. Wider tables switch to
  // labeled records when a numeric response would no longer fit its column.
  const label=(index:number)=><span className={styles.columnName} aria-hidden="true">{board.rows[0][index]![lang]}</span>;
  const dense=board.rows[0].length>2||board.rows.flat().some(c=>c?.some(v=>/\S{12}/.test(v)));
  // Each null cell maps to exactly one field, in row-major order.
  const offsets=board.rows.map((_,i)=>board.rows.slice(0,i).flat().filter(v=>v===null).length);
  // For 5.9A the two distributions have independent rows. Keep the original
  // field indices so the first attempt and the teacher review still agree.
  const fieldIndex=(row:number,column:number)=>offsets[row]+board.rows[row].slice(0,column).filter(v=>v===null).length;
  const separate=step.codes[0]==='5.9A';
  const table=(columns:number[],caption?:string)=>{
    const counts=caption?board.rows.slice(1).map((_,i)=>investigationNumber(entries[fieldIndex(i+1,columns[1])])):[];
    const total=counts.every((v):v is number=>v!==undefined&&Number.isInteger(v)&&v>=0)?
      counts.reduce((sum,v)=>sum+v,0):'—';
    return <div className={styles.matrix}>
      <table aria-label={caption?undefined:step.short![lang]} data-columns={columns.length} data-dense={!separate&&dense}>
        {caption&&<caption>{caption}</caption>}
        <thead><tr>{columns.map(j=><th key={j} scope="col">{board.rows[0][j]![lang]}</th>)}</tr></thead>
        <tbody>{board.rows.slice(1).map((row,i)=><tr key={i}>{columns.map(j=>{
          const cell=row[j];
          if(cell)return <td key={j}>{label(j)}<span>{cell[lang]}</span></td>;
          const k=fieldIndex(i+1,j);
          return <td key={j} data-cell={k} data-state={invalid[k]?'retry':solved?'solved':'open'}>
            {label(j)}
            {change?<input type="text" inputMode={step.grade<=4?'decimal':'text'} aria-label={board.fields[k].label[lang]}
              maxLength={24} spellCheck={false} autoComplete="off" data-build-field={k} aria-invalid={invalid[k]??false}
              value={entries[k]} onChange={e=>change(k,e.target.value)} placeholder="?"/>:
              <strong>{entries[k]}</strong>}
          </td>;
        })}</tr>)}</tbody>
        {caption&&<tfoot><tr><th scope="row">Total</th><td>{total}</td></tr></tfoot>}
      </table>
    </div>;
  };
  return <div data-investigation-table={step.codes[0]}>
    {separate?<div className={styles.frequencies}>
      <p>{lang?'Cuenta los mismos seis cuadernos de dos maneras. Las filas de las dos tablas no se corresponden.':
        'Count the same six notebooks two ways. The rows in the two tables do not match individual notebooks.'}</p>
      {table([0,1],lang?'Cuadernos por color de tapa':'Notebooks by cover color')}
      {table([2,3],lang?'Cuadernos por número de páginas':'Notebooks by page count')}
    </div>:table(board.rows[0].map((_,j)=>j))}
  </div>;
}

export function InvestigationLab({step,locale,beat,saved,onExplore}:LabProps) {
  const board=step.board!, es=locale==='es',i=es?1:0,reason=board.reason;
  const [entries,setEntries]=useState(()=>saved?saved.values.map(numberText):board.fields.map(()=>''));
  const [first,setFirst]=useState<number[]|undefined>(saved?.first);
  const [checked,setChecked]=useState(Boolean(saved));
  const [tries,setTries]=useState<number[]>(()=>saved?[saved.reason]:[]);
  const [hint,setHint]=useState(false);
  const values=entries.map(investigationNumber);
  const full=values.every((v):v is number=>v!==undefined);
  const invalid=values.map((v,j)=>(Boolean(entries[j]?.trim())&&v===undefined)||
    (checked&&v!==board.fields[j]!.answer));
  const good=checked && !invalid.some(Boolean);
  const solved=tries.at(-1)===reason.answer;
  const change=(j:number,value:string)=>{
    setEntries(entries.map((s,k)=>j===k?value:s));
    setChecked(false);
  };
  const wrong=invalid.findIndex(Boolean);
  return <section className={styles.lab} data-investigation={step.codes[0]} data-lab-complete={solved}>
    <div className={styles.heading}>
      <h2>{step.short![i]}</h2>
      <span>{solved?<CheckCircle2 size={18} aria-hidden="true"/>:null}
        {solved?(es?'Completado':'Complete'):good?(es?'2 de 2 · Explica':'2 of 2 · Explain'):(es?'1 de 2 · Completa':'1 of 2 · Build')}</span>
    </div>
    <div className={styles.context}>
      {step.cues.slice(0,beat).map((line,k)=><p key={k}>{line[i]}</p>)}
    </div>
    <InvestigationFigure step={step} values={values} locale={locale} beat={beat} solved={solved} setField={good?undefined:change}/>
    {step.codes[0]==='6.13A'&&<DistributionGraphs locale={locale} variant="lab"/>}
    <form onSubmit={e=>{
      e.preventDefault();
      if(!full||good)return;
      setFirst(first??values);
      setChecked(true);
    }}>
      <DataTable step={step} locale={locale} entries={entries} change={good?undefined:change} invalid={invalid} solved={good}/>
      {!good && <div className={styles.actions}>
        <span>{step.grade<5?(es?'Escribe un número en cada casilla.':'Enter a number in each box.'):
          (es?'Sin separar los millares. Puedes usar −4, 0.6 o 3/5.':'No thousands separators. Try −4, 0.6 or 3/5.')}</span>
        <button type="submit" data-check-board disabled={!full}><Check size={18} aria-hidden="true"/>{es?'Comprobar':step.codes[0]==='5.9A'?'Check tables':'Check table'}</button>
      </div>}
      <div role="status">{wrong>=0&&<p className={styles.retry} data-build-retry={wrong}>
        <RotateCcw size={16} aria-hidden="true"/>{values[wrong]===undefined?
          (es?'Escribe un número válido para':'Enter a valid number for'):(es?'Revisa el cálculo de':'Check your calculation for')}
        {' '}<strong>{board.fields[wrong]!.label[i]}</strong>
      </p>}</div>
    </form>
    {good && <fieldset className={styles.reason}>
      <legend>{reason.prompt[i]}</legend>
      {reason.choices.map((choice,k)=>{
        const tried=tries.includes(k),correct=k===reason.answer;
        return <button key={k} type="button" data-explain={k} disabled={solved||tried}
          data-result={tried?(correct?'correct':'retry'):undefined}
          onClick={()=>{
            if(solved||tried||!full)return;
            setTries([...tries,k]);
            if(correct)onExplore({values,first:first??values,firstReason:tries[0]??k,reason:k});
          }}><b>{tried?(correct?'✓':'×'):'ABC'[k]}</b><span>{choice[i]}</span></button>;
      })}
      {!solved&&!tries.length&&!hint&&<button type="button" className={styles.hint} onClick={()=>setHint(true)}>
        <Lightbulb aria-hidden="true" size={18}/>{es?'Pista':'Hint'}</button>}
      <div role="status">{(hint||tries.length>0)&&<p className={solved?styles.success:styles.retry} data-explanation-result={solved?'correct':'hint'}>
        <ArrowRight size={17} aria-hidden="true"/>{solved?reason.why[i]:reason.hint[i]}</p>}</div>
    </fieldset>}
  </section>;
}

export function InvestigationReview({step,locale,work}:Props & {work?:InvestigationWork}) {
  const b=step.board!,es=locale==='es',i=es?1:0;
  const changed=work?.first.some((n,j)=>n!==work.values[j]);
  const final=work?.values??b.fields.map(f=>f.answer);
  const plural=step.codes[0]==='5.9A';
  return <section className={styles.review} data-board-review={step.codes[0]}
    data-first-build={work?.first.join(',')} data-final-build={work?.values.join(',')}>
    {step.codes[0]==='6.13A'&&<DistributionGraphs locale={locale} variant="lab"/>}
    {work && changed && <>
      <h4>{es?'Primer intento':'First attempt'}</h4>
      <DataTable step={step} locale={locale} entries={work.first.map(numberText)}/>
    </>}
    <h4>{!work?(es?'Modelo resuelto':'Worked model'):
      plural?(changed?(es?'Tablas corregidas':'Revised tables'):(es?'Tablas del estudiante':'Student tables')):
        changed?(es?'Tabla corregida':'Revised table'):(es?'Tabla del estudiante':'Student table')}</h4>
    <DataTable step={step} locale={locale} entries={final.map(numberText)} solved/>
    {['6.9B','7.2','8.2A'].includes(step.codes[0])&&
      <InvestigationFigure step={step} values={final} locale={locale} beat={2} solved/>}
    <p>{b.reason.prompt[i]}</p>
    {work&&<p data-first-choice={work.firstReason}><b>{es?'Primera explicación':'First explanation'}</b> · {b.reason.choices[work.firstReason]![i]}</p>}
    {(!work||work.firstReason!==work.reason)&&<p data-final-choice={b.reason.answer}>
      <b>{work?(es?'Explicación corregida':'Revised explanation'):(es?'Respuesta':'Answer')}</b> · {b.reason.choices[b.reason.answer]![i]}</p>}
    <p>{b.reason.why[i]}</p>
    {Boolean(step.references?.length)&&<p>{es?'Preguntas opcionales del banco':'Optional item bank references'} · {step.references!.map(r=>r.label).join(' · ')}</p>}
  </section>;
}

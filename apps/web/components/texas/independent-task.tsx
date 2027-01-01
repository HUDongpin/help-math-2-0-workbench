'use client';

import {useState} from 'react';
import {CheckCircle2, PencilLine, Send} from 'lucide-react';
import {denominatorField, isDecimalField, responseField, retestMatches, type PilotStep} from '@/lib/texas-pilot';
import {TrialTool} from './investigation-figure';
import {DistributionGraphs} from './distribution-graphs';
import {PatternRetest} from './patterns-lab';
import {DecimalRetest} from './decimals-lab';
import {TimeDataRetest} from './time-data-retest';
import {FractionRetest} from './fraction-retest';
import styles from './texas-lesson.module.css';

const format = new Intl.NumberFormat('en-US', {maximumFractionDigits: 6});

// Drafts store numbers. Reconstruct a fraction only when the original input
// parser accepts it and returns exactly the saved number (e.g. 1/3).
function draftText(step:PilotStep,index:number,value:number|null|undefined) {
  if(value==null)return '';
  const text=String(value);
  if(responseField(step,index,text)===value)return text;
  let x=Math.abs(value), p0=0, p1=1, q0=1, q1=0;
  while(Number.isFinite(x)){
    const a=Math.floor(x), p=a*p1+p0, q=a*q1+q0;
    if(p>9_999_999_999||q>9_999_999_999)break;
    const fraction=(value<0?'-':'')+p+'/'+q;
    if(responseField(step,index,fraction)===value)return fraction;
    [p0,p1]=[p1,p];
    [q0,q1]=[q1,q];
    x=1/(x-a);
  }
  return text;
}

// Only numbers are submitted. Oral reasoning and work on paper stay with
// the learner and teacher. Replaying the narration never resubmits answers.
export function IndependentTask({step,locale,response,draft,onDraft,onSubmit,checked,busy=false}:{
  checked?:boolean; busy?:boolean; step:PilotStep; locale:'en'|'es'; response?:number[]; draft?:(number|null)[];
  onDraft:(values:(number|null)[])=>void; onSubmit:(values:number[])=>void;
}) {
  const task=step.retest!;
  const code=step.codes[0]!;
  const es=locale==='es', i=es?1:0;
  const t=(en:string,spanish:string)=>es?spanish:en;
  const [entries,setEntries]=useState(()=>task.fields.map((_,k)=>draftText(step,k,draft?.[k])));
  const setField=(at:number,value:string)=>{
    if(busy||response)return;
    const next=entries.map((s,k)=>k===at?value:s);
    setEntries(next);
    onDraft(next.map((s,k)=>responseField(step,k,s)??null));
  };
  const answers=entries.map((value,k)=>responseField(step,k,value));
  const digitChart=code==='3.2A';
  const order=code==='3.2D'||code==='4.2C';
  const flexible=code==='4.4G';
  const match=checked ?? (response && retestMatches(step,response));
  const valid=(v:number|undefined):v is number=>v!==undefined;
  const ready=answers.every(valid);
  const marker=response?.[2]??answers[2];
  return <form className={styles.independent} data-independent={code} aria-busy={busy} onSubmit={e=>{
    e.preventDefault();
    if (!busy && !response && answers.every(valid)) onSubmit(answers);
  }}>
    <fieldset disabled={busy} style={{margin:0,padding:0,border:0,minWidth:0}}>
    <p className={styles.stem}>{task.prompt[i]}</p>
    {code==='6.13A'&&<DistributionGraphs locale={locale} variant="retest"/>}
    <p className={styles.reminder}><PencilLine size={17} aria-hidden="true"/>
      {response?t('Your first submission is saved.', 'Se guardó tu primera respuesta.'):
        t('Work on your own. Show your reasoning on paper or explain it to your teacher before submitting. You get one try.',
          'Trabaja por tu cuenta. Muestra tu razonamiento en papel o explícaselo a tu docente antes de enviar. Tienes un intento.')}</p>
    {code==='7.6B'&&!response&&<TrialTool code={code} locale={locale} triples/>}
    {step.board && !response && <p className={styles.reminder}>
      {t('Use numbers without thousands separators. You may enter a minus sign, a decimal or a fraction such as 3/4.',
        'Escribe los números sin separar los millares. Puedes usar el signo menos, decimales o una fracción como 3/4.')}
    </p>}
    {step.unit==='4-04'&&<PatternRetest code={code} locale={locale} values={response??answers}
      choose={response?undefined:setField}/>}
    {step.unit==='4-02'&&<DecimalRetest code={code} locale={locale} values={response??answers}
      choose={response?undefined:setField}/>}
    {(step.unit==='3-07'||step.unit==='3-08')&&<TimeDataRetest code={code} locale={locale}
      values={response??answers} choose={response?undefined:setField}/>}
    {step.unit==='3-05'&&<FractionRetest step={step} locale={locale} values={response??answers}
      choose={response?undefined:setField}/>}
    {code==='3.2C' && <div className={styles.plot}>
      <label>{t('Mark your point','Marca tu punto')}
        <span data-retest-point>{marker===undefined?'—':format.format(marker)}</span>
        <input type="range" min={5000} max={8000} step={50} data-retest-line
          aria-valuetext={format.format(marker??6500)} disabled={Boolean(response)} value={marker??6500} onChange={e=>setField(2,e.target.value)} />
      </label>
      <div aria-hidden="true"><span>5,000</span><span>6,000</span><span>7,000</span><span>8,000</span></div>
    </div>}
    {(digitChart?[0,5]:[0]).map(start=><div key={start}>
      {digitChart && <h2>{start===0?t('Place-value chart','Tabla de valor de posición'):t('Expanded form','Notación desarrollada')}</h2>}
      <div className={styles.responses} data-order={order} data-chart={digitChart && !start} data-sum={digitChart && start===5}>
      {task.fields.slice(start,digitChart && start===0?5:undefined).map((field,k)=>{
        const index=start+k;
        const invalid=Boolean(entries[index]?.length) && !valid(answers[index]);
        const fraction=code==='4.2A' && index===2;
        const decimal=isDecimalField(step,index)||(code==='4.2B' && index===3);
        return <label key={index}>
          <span>{field.label[i]}</span>
          <input type="text" inputMode={fraction||step.board?'text':decimal?'decimal':'numeric'}
            maxLength={24} autoComplete="off" spellCheck={false}
            readOnly={Boolean(response)} data-retest-field={index}
            value={response?(step.board?String(response[index]):isDecimalField(step,index)?response[index]!.toFixed(2):format.format(response[index]!)):entries[index]}
            onChange={e=>setField(index,e.target.value)}
            aria-invalid={invalid} aria-describedby={invalid?'format-'+index:undefined}/>
          {invalid && <small id={'format-'+index}>{digitChart && index<5?t('Use a single digit.', 'Escribe una cifra.'):
            step.board?t('Enter a number, such as −2, 1.5 or 3/4.','Escribe un número, por ejemplo, −2, 1.5 o 3/4.'):
            code==='3.2C' && index===2?t('Use the slider above.', 'Usa el control de arriba.'):
            code==='3.4C' && index===1?t('Enter 0 to 99 extra cents.', 'Escribe de 0 a 99 centavos adicionales.'):
            code==='3.7C'&&index<4?(index%2===0?t('Enter an hour from 1 to 12.', 'Escribe una hora del 1 al 12.'):
              t('Enter minutes from 0 to 59.', 'Escribe los minutos del 0 al 59.')):
            denominatorField(step,index)?t('Use a whole number greater than zero.', 'Usa un número entero mayor que cero.'):
            fraction?t('Enter a fraction or decimal.', 'Escribe una fracción o un decimal.'):
            step.unit==='4-02'?(decimal?t('Use a number with up to two decimal places.','Escribe un número con hasta dos cifras decimales.'):
              t('Enter a whole number from 0 to 100.','Escribe un número entero de 0 a 100.')):
            decimal?t('Enter a number.', 'Escribe un número.'):t('Enter a whole number.', 'Escribe un número entero.')}</small>}
        </label>;
      })}
      </div>
    </div>)}
    {response ? <div role="status" data-retest-result={flexible?'teacher':match?'match':'review'} className={styles.advice}>
      <strong><CheckCircle2 size={18} aria-hidden="true"/>{flexible?
        t('Discuss your estimate with your teacher.','Comenta tu estimación con tu docente.'):
        match?t('Your numbers match. Explain your thinking.','Tus números coinciden. Explica tu razonamiento.'):
          t('Compare your work with this example.','Compara tu respuesta con este ejemplo.')}</strong>
      {task.why[i]}
    </div> : <button type="submit" data-submit-retest disabled={busy||!ready} className={styles.send}>
      <Send size={17} aria-hidden="true"/>{t('Submit my work','Enviar mi respuesta')}
    </button>}
    </fieldset>
  </form>;
}

'use client';

import type {PilotStep} from '@/lib/texas-pilot';
import css from './fraction-retest.module.css';

// These tasks ask for a count of eighth-sized jumps. A tick and the input
// below it edit the same draft field. There is no inferred answer or hint.
export function FractionRetest({step,locale,values,choose}:{
  step:PilotStep;locale:'en'|'es';values:readonly (number|undefined)[];
  choose?:(index:number,value:string)=>void;
}){
  const code=step.codes[0];
  if(code!=='3.7A'&&code!=='3.3G')return null;
  const es=locale==='es';
  return <div className={css.lines} data-independent-lines={code}>
    {choose&&<p>{es?'Marca cada posición o escribe el número de saltos abajo.':
      'Mark each position or type the number of jumps below.'}</p>}
    {step.retest!.fields.slice(0,code==='3.7A'?3:2).map((f,index)=>{
      const value=values[index];
      const label=f.label[es?1:0];
      const name=(n:number)=>es?n+' de 8 saltos desde 0':n+' of 8 jumps from 0';
      const current=value!==undefined&&value<=8?value:undefined;
      return <div key={index} className={css.entry} data-line-index={index} data-marker={current??'none'}>
        <strong>{label}</strong>
        <div className={css.axis} role={choose?'group':'img'}
          aria-label={label+(choose?'':current===undefined?' · '+(es?'Fuera de la recta':'Outside this line'):' · '+name(current))}>
          {Array.from({length:9},(_,n)=>{
            const tick=<span className={css.tick} data-selected={current===n} aria-hidden="true"/>;
            return choose ? <button key={n} type="button" aria-pressed={current===n}
              data-mark-eighth={n} aria-label={name(n)} tabIndex={n===(current??0)?0:-1}
              onClick={()=>choose(index,String(n))} onKeyDown={e=>{
                const to=({ArrowLeft:n-1,ArrowRight:n+1,Home:0,End:8} as Record<string,number>)[e.key];
                if(to===undefined)return;
                e.preventDefault();e.stopPropagation();
                if(to<0||to>8)return;
                (e.currentTarget.parentElement?.children[to] as HTMLButtonElement).focus();
                choose(index,String(to));
              }}>{tick}</button> : <span key={n} className={css.mark}>{tick}</span>;
          })}
        </div>
        <div className={css.ends} aria-hidden="true"><span>0</span><span>1</span></div>
      </div>;
    })}
  </div>;
}

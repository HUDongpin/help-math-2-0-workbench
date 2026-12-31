'use client';

import {useState} from 'react';
import {Check} from 'lucide-react';
import {isPatternModel,validConstruction} from '@/lib/texas-pilot-constructions';
import {PatternStrip,PatternStripRetest,PatternStripSketch} from './pattern-strip';
import {PatternTable,PatternTableRetest,PatternTableSketch} from './pattern-table';
import css from './patterns.module.css';

type ActivityProps = {code:string;locale:'en'|'es'};

export function PatternSketch({code,locale,drawing}:ActivityProps & {drawing:number[]}){
  if(!isPatternModel(code)||!validConstruction(code,drawing))return null;
  const Sketch=code==='4.5A'?PatternStripSketch:PatternTableSketch;
  return <figure className={css.sketch} lang={locale} data-construction-sketch={code} data-drawing={drawing.join(',')}>
    <Sketch code={code} locale={locale} drawing={drawing}/>
  </figure>;
}

export function PatternRetest({code,locale,values,choose}:ActivityProps & {
  values:readonly (number|undefined)[];
  choose?:(index:number,value:string)=>void;
}){
  if(!isPatternModel(code))return null;
  const Response=code==='4.5A'?PatternStripRetest:PatternTableRetest;
  return <div className={css.response} lang={locale} data-patterns-retest={code}>
    <Response code={code} locale={locale} values={values} choose={choose}/>
  </div>;
}

export function PatternsLab({code,locale,beat,savedDrawing,onExplore}:ActivityProps & {
  beat:number; savedDrawing?:number[]; onExplore:(drawing:number[])=>void;
}){
  const [drawing,setDrawing]=useState(()=>validConstruction(code,savedDrawing)?savedDrawing:undefined);
  const [message,setMessage]=useState('');
  const Model=code==='4.5A'?PatternStrip:PatternTable;
  function solve(feedback:string,work:number[]){
    if(beat!==2||drawing)return;
    if(!validConstruction(code,work))throw new Error('Invalid algebra model for '+code);
    setDrawing([...work]);
    setMessage(feedback);
    onExplore(work);
  }
  return <div className={css.lab} lang={locale} data-lab-beat={beat} data-lab-complete={Boolean(drawing)} data-patterns-lab={code}>
    {drawing?<PatternSketch code={code} locale={locale} drawing={drawing}/>:
      <Model code={code} locale={locale} beat={beat} onSolve={solve}/>}
    {drawing&&message&&<p role="status" data-c4-feedback="success" className={css.success}>
      <Check size={18} aria-hidden="true"/>{message}
    </p>}
  </div>;
}

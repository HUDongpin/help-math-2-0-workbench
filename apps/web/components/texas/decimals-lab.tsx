'use client';

import {Check} from 'lucide-react';
import {useState} from 'react';
import {isDecimalGrid,isDecimalLine,isDecimalModel,validConstruction} from '@/lib/texas-pilot-constructions';
import {DecimalGrids,DecimalGridsRetest,DecimalGridsSketch} from './decimal-grids';
import {DecimalLines,DecimalLinesRetest,DecimalLinesSketch} from './decimal-lines';
import {DecimalColumns,DecimalColumnsRetest,DecimalColumnsSketch} from './decimal-columns';
import css from './decimals.module.css';

type Props={code:string;locale:'en'|'es'};

export function DecimalSketch({code,locale,drawing}:Props & {drawing:number[]}){
  if(!isDecimalModel(code)||!validConstruction(code,drawing))return null;
  const Work=isDecimalGrid(code)?DecimalGridsSketch:isDecimalLine(code)?DecimalLinesSketch:DecimalColumnsSketch;
  return <figure className={css.sketch} lang={locale} data-construction-sketch={code} data-drawing={drawing.join(',')}>
    <Work code={code} locale={locale} drawing={drawing}/>
  </figure>;
}

export function DecimalRetest({code,locale,values,choose}:Props & {
  values:readonly (number|undefined)[];
  choose?:(index:number,value:string)=>void;
}){
  if(!isDecimalModel(code))return null;
  const Display=isDecimalGrid(code)?DecimalGridsRetest:isDecimalLine(code)?DecimalLinesRetest:DecimalColumnsRetest;
  return <div className={css.retest} data-decimal-retest={code} lang={locale}>
    <Display code={code} locale={locale} values={values} choose={choose}/>
  </div>;
}

export function DecimalsLab({code,locale,beat,savedDrawing,onExplore}:Props & {
  beat:number;savedDrawing?:number[];onExplore:(drawing:number[])=>void;
}){
  const [drawing,setDrawing]=useState(()=>validConstruction(code,savedDrawing)?savedDrawing:undefined);
  const [message,setMessage]=useState('');
  const Activity=isDecimalGrid(code)?DecimalGrids:isDecimalLine(code)?DecimalLines:DecimalColumns;
  function solve(feedback:string,work:number[]){
    if(beat!==2||drawing)return;
    if(!validConstruction(code,work))throw new Error('Invalid decimal work for '+code);
    setDrawing([...work]);setMessage(feedback);onExplore(work);
  }
  return <div className={css.lab} lang={locale} data-lab-beat={beat} data-lab-complete={Boolean(drawing)}
    data-decimals-lab={code}>
    {drawing?<DecimalSketch code={code} locale={locale} drawing={drawing}/>:
      <Activity code={code} locale={locale} beat={beat} onSolve={solve}/>}
    {drawing&&message&&<p className={css.done} role="status" data-c3-feedback="success">
      <Check size={18} aria-hidden="true"/>{message}
    </p>}
  </div>;
}

'use client';

import {Check} from 'lucide-react';
import {useState} from 'react';
import {isChartModel, isTimeModel, validConstruction} from '@/lib/texas-pilot-constructions';
import {TimeMeasures,TimeMeasuresSketch} from './time-measures';
import {CategoryGraphs,CategoryGraphsSketch} from './category-graphs';
import css from './time-data.module.css';

type Props = {code:string;locale:'en'|'es'};

export function TimeDataSketch({code,locale,drawing}:Props & {drawing:number[]}){
  if((!isTimeModel(code)&&!isChartModel(code))||!validConstruction(code,drawing))return null;
  const Example=isTimeModel(code)?TimeMeasuresSketch:CategoryGraphsSketch;
  return <figure className={css.sketch} lang={locale} data-construction-sketch={code} data-drawing={drawing.join(',')}>
    <Example code={code} drawing={drawing} locale={locale}/>
  </figure>;
}

export function TimeDataLab({code,locale,beat,savedDrawing,onExplore}:Props & {
  beat:number; savedDrawing?:number[]; onExplore:(drawing:number[])=>void;
}){
  const [drawing,setDrawing]=useState(()=>validConstruction(code,savedDrawing)?savedDrawing:undefined);
  const [feedback,setFeedback]=useState('');
  const time=isTimeModel(code);
  const Activity=time?TimeMeasures:CategoryGraphs;
  function solve(message:string,values:number[]){
    if(beat!==2||drawing)return;
    if(!validConstruction(code,values))throw new Error('Unexpected observation for '+code);
    setDrawing([...values]);setFeedback(message);onExplore(values);
  }
  return <div className={css.lab} lang={locale} data-lab-beat={beat} data-lab-complete={Boolean(drawing)}
    data-time-measures-lab={time?code:undefined} data-category-graphs-lab={time?undefined:code}>
    {drawing?<TimeDataSketch code={code} locale={locale} drawing={drawing}/>:
      <Activity code={code} beat={beat} locale={locale} onSolve={solve}/>}
    {drawing&&feedback&&<p className={css.correct} role="status" data-c2-feedback="success">
      <Check size={20} aria-hidden="true"/>{feedback}
    </p>}
  </div>;
}

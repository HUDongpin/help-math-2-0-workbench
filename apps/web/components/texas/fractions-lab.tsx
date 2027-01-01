'use client';

import {Check} from 'lucide-react';
import {useState} from 'react';
import {isFractionLine, isFractionModel, validConstruction} from '@/lib/texas-pilot-constructions';
import {FractionLines, FractionLinesSketch} from './fraction-lines';
import {FractionParts, FractionPartsSketch} from './fraction-parts';
import css from './fractions-lab.module.css';

type FractionProps = { code: string; locale: 'en' | 'es' };

export function FractionSketch({code,locale,drawing}: FractionProps & {drawing:number[]}) {
  if(!isFractionModel(code)||!validConstruction(code,drawing))return null;
  const Sketch=isFractionLine(code)?FractionLinesSketch:FractionPartsSketch;
  return <figure className={css.sketch} lang={locale} data-construction-sketch={code} data-drawing={drawing.join(',')}>
    <Sketch code={code} drawing={drawing} locale={locale}/>
  </figure>;
}

export function FractionsLab({code,locale,beat,savedDrawing,onExplore}: FractionProps & {
  beat: number;
  savedDrawing?: number[];
  onExplore:(drawing:number[])=>void;
}){
  const [drawing,setDrawing]=useState(()=>validConstruction(code,savedDrawing)?savedDrawing:undefined);
  const [feedback,setFeedback]=useState('');
  const Activity=isFractionLine(code)?FractionLines:FractionParts;
  function solve(message:string,record:number[]){
    if(drawing||beat!==2)return;
    if(!validConstruction(code,record))throw new Error('Unexpected student model for '+code);
    setDrawing([...record]);
    setFeedback(message);
    onExplore(record);
  }
  return <div className={css.lab} lang={locale} data-fractions-lab={code} data-lab-beat={beat}
    data-lab-complete={Boolean(drawing)}>
    {drawing ? <FractionSketch code={code} locale={locale} drawing={drawing}/> :
      <Activity code={code} locale={locale} beat={beat} onSolve={solve}/>}
    {drawing && feedback && <p className={css.correct} role="status" data-fraction-feedback="success">
      <Check size={20} aria-hidden="true"/>{feedback}
    </p>}
  </div>;
}

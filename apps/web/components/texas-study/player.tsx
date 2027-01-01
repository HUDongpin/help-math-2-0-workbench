'use client';

import {useEffect, useRef, useState, useSyncExternalStore} from 'react';
import {recordPilot, restorePilot, stepDone, type Localized, type PilotAction, type PilotData,
  type PilotProgress, type PilotQuestion, type PilotStep, type PilotTopic} from '@/lib/texas-pilot';
import {studyKey, type StudyFeedback, type StudyLesson} from '@/lib/texas-study';
import {LessonSession} from '../texas/texas-lesson';

type Feedback = Record<string,StudyFeedback & {choice?:number}>;
type Saved = {progress:PilotProgress; feedback:Feedback; done:boolean};

const subscribe=()=>()=>{};
const empty: Localized=['',''];

// The shared renderer compares a choice with the answer it has learned.
// Until a successful check there is no matching choice. Retest scoring
// always uses the server result, never this device's saved exercise data.
function renderData(lesson:StudyLesson,feedback:Feedback){
  const {step,card,lab,tracks}=lesson;
  const questions=step.questions.map((q):PilotQuestion=>{
    const result=feedback[q.id];
    const common={...q,answer:result?.correct?result.choice??-1:-1,why:result?.why??empty};
    return q.kind==='practice'
      ? {...common,kind:q.kind,source:q.id,sourceHash:'',fit:'target'}
      : {...common,kind:q.kind};
  });
  const task=step.retest;
  const current:PilotStep={...step,questions,pages:[],model:null,prerequisites:[],process:[],
    retest:{...task,fields:task.fields.map(f=>({...f,answer:NaN})),
      rubric:empty,why:feedback[task.id]?.why??empty}};
  const topic:PilotTopic={id:card.unit,title:card.unitTitle,short:card.unitTitle,lab,steps:[current]};
  const pilot:PilotData={revision:card.revision,version:'study',topics:[topic],tracks};
  return {pilot,topic,current};
}

function restore(lesson:StudyLesson,raw:string|null):Saved {
  const fallback={progress:{assigned:null,work:{}},feedback:{},done:false};
  if(!raw)return fallback;
  try{
    const saved=JSON.parse(raw);
    const feedback:Feedback={};
    for(const q of [...lesson.step.questions,lesson.step.retest]){
      const f=saved?.feedback?.[q.id];
      if(f&&typeof f.correct==='boolean'&&Array.isArray(f.why)&&f.why.length===2&&
         f.why.every((v:unknown)=>typeof v==='string')&&
         (!('choices' in q)||Number.isInteger(f.choice)&&f.choice>=0&&f.choice<q.choices.length)){
        feedback[q.id]=f;
      }
    }
    const {pilot,current}=renderData(lesson,feedback);
    const progress=restorePilot(pilot,JSON.stringify(saved.progress));
    const work=progress.work[current.id];
    if(work?.retest && !feedback[lesson.step.retest.id]){
      work.draft=work.retest;
      delete work.retest;
    }
    return {progress,feedback,done:stepDone(current,progress)};
  }catch{return fallback;}
}

function read(key:string){
  try{return localStorage.getItem(key);}catch{return null;}
}

export function StudyPlayer({lesson,locale,requestedPage}:{
  lesson:StudyLesson;locale:'en'|'es';requestedPage?:number;
}){
  const ready=useSyncExternalStore(subscribe,()=>true,()=>false);
  if(!ready)return <main aria-busy="true" id="main-content">{lesson.card.title[locale==='es'?1:0]}</main>;
  return <Practice lesson={lesson} locale={locale} requestedPage={requestedPage}/>;
}

function Practice({lesson,locale,requestedPage}:{
  lesson:StudyLesson;locale:'en'|'es';requestedPage?:number;
}){
  const key=studyKey(lesson.card);
  const [saved,setSaved]=useState(()=>restore(lesson,read(key)));
  const latest=useRef(saved);
  const [temporary,setTemporary]=useState(false);
  const [state,setState]=useState<'ready'|'checking'|'retry'>('ready');
  const pending=useRef<AbortController|null>(null);
  useEffect(()=>{
    const cancelPending=()=>{
      const controller=pending.current;
      pending.current=null;
      controller?.abort();
    };
    const refresh=(e:StorageEvent)=>{
      if(e.key===null||e.key===key){
        cancelPending();
        latest.current=restore(lesson,read(key));
        setSaved(latest.current);
        setState('ready');
      }
    };
    window.addEventListener('storage',refresh);
    return ()=>{window.removeEventListener('storage',refresh);cancelPending();};
  },[lesson,key]);
  const {pilot,topic}=renderData(lesson,saved.feedback);
  async function record(action:PilotAction){
    let feedback=latest.current.feedback;
    if(action.type==='answer'||action.type==='submit'){
      if(pending.current)return;
      const controller=new AbortController();
      pending.current=controller;
      setState('checking');
      const timeout=setTimeout(()=>{
        if(pending.current!==controller)return;
        pending.current=null;
        controller.abort();
        setState('retry');
      },15000);
      try{
        const data=await fetch('/api/texas/check',{method:'POST',headers:{'Content-Type':'application/json'},
          signal:controller.signal,body:JSON.stringify({step:lesson.card.id,revision:lesson.card.revision,
            question:action.question,response:action.type==='submit'?action.values:action.choice})});
        if(!data.ok)throw new Error('Practice feedback unavailable');
        const result:StudyFeedback=await data.json();
        // A storage refresh can replace this request while its body is being read.
        if(pending.current!==controller || controller.signal.aborted)return;
        if(typeof result.correct!=='boolean'||((result.correct||action.type==='submit')&&
          (!Array.isArray(result.why)||result.why.length!==2||!result.why.every(x=>typeof x==='string'))))throw new Error('Missing feedback');
        if(result.correct||action.type==='submit'){
          feedback={...feedback,[action.question]:{...result,choice:action.type==='answer'?action.choice:undefined}};
        }
        setState('ready');
      }catch(error){
        if(pending.current!==controller)return;
        const aborted=controller.signal.aborted || (error instanceof Error && error.name==='AbortError');
        setState(aborted?'ready':'retry');
        return;
      }finally{
        clearTimeout(timeout);
        if(pending.current===controller)pending.current=null;
      }
    }
    const {pilot:source,current}=renderData(lesson,feedback);
    const progress=recordPilot(source,latest.current.progress,action);
    if(progress===latest.current.progress)return;
    const next={progress,feedback,done:stepDone(current,progress)};
    latest.current=next;
    setSaved(next);
    try{localStorage.setItem(key,JSON.stringify(next));}catch{setTemporary(true);}
  }
  const es=locale==='es';
  const study={...lesson,busy:state==='checking',result:saved.feedback[lesson.step.retest.id]?.correct,
    status:state==='checking'?(es?'Comprobando…':'Checking…'):state==='retry'?
      (es?'No se pudo comprobar. Vuelve a enviar tu respuesta.':'Could not check your work. Submit your answer again.'):'',
    completed:lesson.siblings.filter(c=>{try{return JSON.parse(read(studyKey(c))??'null')?.done===true;}catch{return false;}}).map(c=>c.id)};
  return <LessonSession pilot={pilot} topic={topic} locale={locale} study={study}
    progress={saved.progress} record={record} temporary={temporary} requestedCode={lesson.card.codes[0]}
    requestedPage={requestedPage}/>;
}

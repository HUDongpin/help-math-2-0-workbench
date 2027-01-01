import React,{useLayoutEffect,useState} from 'react';
import {createRoot} from 'react-dom/client';
import candidate from '../../../../packages/demos/src/modules/course-g03-l02-rw-002';
type Config={frame:number;lang:'en'|'es';host:boolean;capture:boolean;frameDomain:string};
const root=createRoot(document.getElementById('review-glossary')!);
const requests:{request:unknown;triggerOwnsButton:boolean}[]=[];
let configure:(value:Partial<Config>)=>void=()=>{};
function Fixture(){
 const [config,setConfig]=useState<Config>({frame:732,lang:'en',host:true,capture:false,frameDomain:'sprite-284'});
 useLayoutEffect(()=>{configure=value=>setConfig(old=>({...old,...value}));return()=>{configure=()=>{};};},[]);
 const Renderer=candidate.Renderer;
 return <><div id="review-stage" data-page-interaction-stage-host="true" style={{position:'relative',width:800,height:600}}/><div id="review-companion" data-page-interaction-companion-host="true"/>
 <Renderer frame={config.frame} frameDomain={config.frameDomain} lang={config.lang} scenario="source-static-frame" seed={0}
  entryStateSha256={config.capture?'a'.repeat(64):undefined}
  pageInteractionStageTargetId="review-stage" pageInteractionCompanionTargetId="review-companion"
  onLessonHostRequest={config.host?(request,context)=>{requests.push({request,triggerOwnsButton:Boolean(context?.trigger?.isConnected&&context.trigger.matches('button[data-source-key-attribute="Number"]'))});}:undefined}/></>;
}
Object.assign(window,{reviewGlossary:{mount(){requests.length=0;root.render(<Fixture/>);},configure(value:Partial<Config>){configure(value);},requests,unmount(){root.render(null);}}});

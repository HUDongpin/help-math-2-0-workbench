import React,{useState,useCallback,useLayoutEffect} from 'react';
import {createRoot} from 'react-dom/client';
import gallon from '../../../../packages/demos/src/modules/conversion-1-2';
import liter from '../../../../packages/demos/src/modules/conversion-1-4';
import compute from '../../../../packages/demos/src/modules/keyterm-elementary-computeghgh';
const modules={gallon,liter,compute};type Kind=keyof typeof modules;
const root=createRoot(document.getElementById('review-formula')!);let epoch=0;
const commits:{scenario:string;state:string|null}[]=[];
let configure:(frame:number,scenario:string,langs:('en'|'es')[])=>void=()=>{};
function Fixture({kind,frame,langs,instance}:{kind:Kind;frame:number;langs:('en'|'es')[];instance:number}){
 const [config,setConfig]=useState({frame,scenario:'default',langs});const [replays,setReplays]=useState(0);
 const replay=useCallback(()=>{setReplays(n=>n+1);setConfig(v=>({...v,frame:1}));},[]);
 useLayoutEffect(()=>{configure=(frame,scenario,langs)=>setConfig({frame,scenario,langs});return()=>{configure=()=>{};};},[]);
 const animationModule=modules[kind];const Renderer=animationModule.Renderer;
 useLayoutEffect(()=>{if(kind==='compute')commits.push({scenario:config.scenario,state:document.querySelector('[data-keyterm="computeghgh"] .faithful-stage-wrap')?.getAttribute('data-replay-state')??null});},[kind,config]);
 return <><output data-mount-instance={instance} data-replay-count={replays}/>{config.langs.map((lang,i)=><section key={i} data-language={lang}><Renderer frame={config.frame} lang={lang} scenario={config.scenario} seed={0} state={animationModule.getFrameState(config.frame,{frame:config.frame,lang,scenario:config.scenario,seed:0})} onReplay={replay}/></section>)}</>;
}
Object.assign(window,{reviewFormula:{mount(kind:Kind,frame:number,langs:('en'|'es')[]){const instance=++epoch;root.render(<Fixture key={instance} instance={instance} kind={kind} frame={frame} langs={langs}/>);return instance;},configure(frame:number,scenario:string,langs:('en'|'es')[]){configure(frame,scenario,langs);},commits,unmount(){root.render(null);}}});

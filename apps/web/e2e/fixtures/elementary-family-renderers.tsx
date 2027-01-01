import React,{useState} from 'react';
import {createRoot} from 'react-dom/client';
import acute from '../../../../packages/demos/src/modules/keyterm-elementary-acute-angle';
import compute from '../../../../packages/demos/src/modules/keyterm-elementary-computeghgh';
import cup from '../../../../packages/demos/src/modules/conversion-1-1';
import quart from '../../../../packages/demos/src/modules/conversion-1-3';
const modules={acute,compute,cup,quart};type Kind=keyof typeof modules;
const root=createRoot(document.getElementById('review-elementary')!);let epoch=0;
function Fixture({kind,frame,langs,instance}:{kind:Kind;frame:number;instance:number;langs:('en'|'es')[]}){
 const [current,setCurrent]=useState(frame);const [replays,setReplays]=useState(0);const animationModule=modules[kind];const Renderer=animationModule.Renderer;
 return <><output data-mount-instance={instance} data-replay-count={replays}/>{langs.map((lang,i)=><section key={i} data-language={lang}><Renderer frame={current} lang={lang} scenario="default" seed={0} state={animationModule.getFrameState(current,{frame:current,lang,scenario:'default',seed:0})} onReplay={()=>{setReplays(n=>n+1);setCurrent(1);}}/></section>)}</>;
}
Object.assign(window,{reviewElementary:{mount(kind:Kind,frame:number,langs:('en'|'es')[]){const instance=++epoch;root.render(<Fixture key={instance} instance={instance} kind={kind} frame={frame} langs={langs}/>);return instance;},unmount(){root.render(null);}}});

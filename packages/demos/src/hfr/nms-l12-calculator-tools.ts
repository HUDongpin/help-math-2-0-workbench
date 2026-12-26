import {createContext} from "react";
import type {LessonHostDecision, LessonHostRequest} from "../lesson-host-contract";
import type {ButtonObj, DisplayObject} from "./display";
import type {installIndexMICalculatorReceiver} from "./nms-l12-calculator-receiver";

const sourceHashes:Readonly<Record<string,string>>=Object.freeze({
  "shared-nms002-l12-p007":"e2924e461985daed7bab7b21e318144b41cb39f78d07b0b16177eef7a5485577",
  "shared-nms002-l12-p012":"3de1bba6eeb9ea47a92ffe0d5fe6e8f7d0c708a6972db3043dc2145ad485539e",
  "shared-nms002-l12-p016":"e3b2fb0eb19821bf18a46d34b77592b207274d375466c1cefaeadcd34129845c",
});
export function isIndexMICalculatorSite(animationId:string,sourceSha256:string){
  return Object.hasOwn(sourceHashes,animationId)&&sourceHashes[animationId]===sourceSha256;
}
type Intent="open"|"close"|"cancel";
type ToolResult="handled"|"inactive"|"blocked";
type ToolGesture=Readonly<{event:Event;trigger:HTMLElement}>;
export type IndexMICalculatorTools=Readonly<{
  animationId:string;
  sourceSha256:string;
  submit:(intent:Intent,gesture?:ToolGesture)=>ToolResult;
}>;
export const IndexMICalculatorToolsContext=createContext<
  ((tools:IndexMICalculatorTools)=>()=>void)|null
>(null);

type Receiver=NonNullable<ReturnType<typeof installIndexMICalculatorReceiver>>;
type Options=Readonly<{receiver:Receiver;animationId:string;sourceSha256:string;isCurrent:()=>boolean;
  hostWasPaused:()=>boolean;pause:()=>void;redraw:()=>void;
  request:(request:LessonHostRequest, context?:Readonly<{trigger?:HTMLElement}>)=>LessonHostDecision|void;
  runPanelRelease:(actor:ButtonObj,release:()=>void)=>boolean;
}>;
export function connectIndexMICalculatorTools(options:Options){
  const {receiver,animationId,sourceSha256,isCurrent}=options;
  let sequence=0;
  const acceptedEvents=new WeakSet<Event>();
  const active=()=>isCurrent()&&isIndexMICalculatorSite(animationId,sourceSha256);
  const accept=(tool: "open-calculator"|"close-calculator",trigger?:HTMLElement)=>{
    if(!active())return false;
    const acknowledged=options.request({type:tool},trigger?{trigger}:undefined);
    return acknowledged?.status==="allowed"&&acknowledged.state.currentAnimationId===animationId&&
      acknowledged.state.calculatorOpen===(tool==="open-calculator")&&active();
  };
  const useGesture=(input?:ToolGesture)=>{
    if(!input?.event.isTrusted||!input.trigger.isConnected||acceptedEvents.has(input.event))return null;
    acceptedEvents.add(input.event);
    return {id:++sequence,trusted:true};
  };
  function submit(intent:Intent,gesture?:ToolGesture):ToolResult{
    const state=active()?receiver.read():null;
    if(!state)return "blocked";
    if(intent==="open"){
      if(state.visible)return "blocked";
      if(!receiver.available())return "inactive";
      const input=useGesture(gesture);
      if(!input||!receiver.open(input,options.hostWasPaused()))return "blocked";
      let opened=false;
      try {opened=accept("open-calculator",gesture?.trigger);}
      finally {if(!opened)receiver.cancel();}
      if(!opened)return "blocked";
      options.pause();options.redraw();
      return "handled";
    }
    if(!state.visible)return "inactive";
    if(intent==="cancel"){
      if(!accept("close-calculator")||!receiver.cancel())return "blocked";
      options.redraw();
      return "handled";
    }
    const input=useGesture(gesture);
    if(!input||!receiver.closeFromPanel(input,options.runPanelRelease,()=>accept("close-calculator",gesture?.trigger)))
      return "blocked";
    options.redraw();
    return "handled";
  }
  function closeFromCanvas(actor:DisplayObject,point:readonly[number,number],
    run: (actor:ButtonObj,release:()=>void)=>boolean,release:()=>void){
    if(!active()||!receiver.closeFromPage(actor,point,run,release,()=>accept("close-calculator")))return false;
    options.redraw();
    return true;
  }
  const tools:IndexMICalculatorTools=Object.freeze({animationId,sourceSha256,submit});
  return {tools,closeFromCanvas};
}

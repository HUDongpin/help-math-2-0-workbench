import type {ASObject} from "./avm";
import {ButtonObj, MovieClip, TextFieldObj, type DisplayObject, type Runtime} from "./display";
import {nmsL12CalculatorSourceFor} from "./nms-l12-calculator-source-actions";
import {sourceActionTrace, sourceLogicalPath, sourceObjectFacts} from "./source-observation";

const positions=Object.freeze({
  "shared-nms002-l12-p012": {character:48, depth:53, script:"button48_release"},
  "shared-nms002-l12-p016": {character:52, depth:58, script:"button52_release"},
});
// P007 uses its page-authored display writes. Only the original #56 Close
// resolves through this exact IndexMI receiver, at either source placement.
const p007Close=Object.freeze({animationId:"shared-nms002-l12-p007",sourceSha256:"e2924e461985daed7bab7b21e318144b41cb39f78d07b0b16177eef7a5485577",
  dataSha256:"b2c6b8366276880753e419f50dfe9b596a87a3df163c2486cd326c0e4d08ce9e",character:56,script:"button56_release"});
const panelDepth=375;
const closedGlobals={Play:true,Pause:false,CompClick:""} as const;
const openGlobals={Play:false,Pause:true,CompClick:"Calculator"} as const;
const transport=["Play","Pause","CompClick","CurPlayFrame"] as const;
const clipDefinition={kind:"sprite",frameCount:1,frames:[[]]};

export const INDEXMI_CALCULATOR_CLOSE_SHA256="0d12c6116c73dc30940b9c5a787039bb5a7cbee4f9c87f63280a09dea4b7ac1a";
export type IndexMICalculatorGesture=Readonly<{id:number;trusted:boolean}>;
type Binding=Readonly<{runtime:Runtime;validatedDataSha256:string;isCurrent:()=>boolean}>;
type Slot=ASObject["props"] extends Map<string,infer Value> ? Value:never;
type CallRelease=(actor:ButtonObj,release:()=>void)=>boolean;

function findSlot(object:ASObject,name:string) {
  const key=object.k(name),seen=new Set<ASObject>();
  for(let owner:ASObject|null=object;owner;owner=owner.proto){
    if(seen.has(owner)||seen.size===100)return {safe:false,entry:undefined};
    seen.add(owner);
    const entry=owner.props.get(key);
    if(entry)return {safe:owner===object&&!entry.getter&&!entry.setter&&!entry.ro,entry};
  }
  return {safe:true,entry:undefined};
}

function takeTransport(runtime:Runtime):Map<string,Slot|undefined>|null {
  const object=runtime.Global,snapshot=new Map<string,Slot|undefined>();
  for(const name of transport){
    const key=object.k(name),{safe,entry}=findSlot(object,name);
    if(!safe||object.watchers?.has(key))return null;
    snapshot.set(key,entry?{...entry}:undefined);
  }
  return snapshot;
}

function restoreTransport(runtime:Runtime,snapshot:Map<string,Slot|undefined>){
  for(const [key,entry] of snapshot){
    if(entry)runtime.Global.props.set(key,entry);
    else runtime.Global.props.delete(key);
  }
}

function newClip(runtime:Runtime,parent:MovieClip,depth:number,name:string,character:number){
  const clip=new MovieClip(runtime,runtime.MovieClipProto,clipDefinition,parent,depth,name,character);
  clip.frame=1;clip.playing=false;clip.stream=null;
  parent.children.set(depth,clip);
  return clip;
}

/** The P041 title writes to the hidden IndexMI calculator, separate from its embedded calculator. */
export function installIndexMIP041TitleReceiver(runtime:Runtime,validatedDataSha256:string):(()=>void)|null {
  const {page,shell}=runtime;
  if(page.placement.animationId!=="shared-nms002-l06-p041" || page.source.sha256!=="0e8d9bed5b90c47334bbc3032c22b9b7f854c17f88117573228f7db4db325270" ||
      validatedDataSha256!=="2220a8ef6289ebea319a4c49c38563575f7da44b8fa8a309c1cafd527ab8e019")return null;
  const slot=findSlot(shell,"calculator");
  if(shell.children.has(panelDepth)||shell.childByName("calculator")||slot.entry||!slot.safe)return null;

  // Both original IndexMI shells mount #1431/d375 and #1429/d22 before loading L6GS02.
  const panel=newClip(runtime,shell,panelDepth,"calculator",1431);
  panel.visible=false;
  const calc=newClip(runtime,panel,22,"calc",1429);
  calc.set("memory",0);
  calc.set("sp","0");
  calc.set("display","0");
  return () => {
    if(shell.children.get(panelDepth)===panel)shell.removeAtDepth(panelDepth);
  };
}

function matchesRelease(actor:ButtonObj,script:string){
  const conditions=actor.def.conds;
  return Array.isArray(conditions)&&conditions.length===1&&conditions[0].b0===8&&conditions[0].b1===0&&conditions[0].script===script;
}

/** This adapter owns only exact authored calculator paths. Product buttons supply
 * the trusted intent and use the existing host pause/focus and renderer redraw. */
export function installIndexMICalculatorReceiver({runtime,validatedDataSha256,isCurrent}:Binding){
  const {animationId}=runtime.page.placement;
  const sourceHash=runtime.page.source.sha256;
  const profile=nmsL12CalculatorSourceFor(animationId,sourceHash);
  const isP007=animationId===p007Close.animationId&&sourceHash===p007Close.sourceSha256;
  const legacyCloseSite=positions[animationId as keyof typeof positions];
  const closeSite=isP007?p007Close:legacyCloseSite;
  if((!isP007&&!profile)||!closeSite||validatedDataSha256!==(isP007?p007Close.dataSha256:profile?.dataSha256)||!isCurrent())return null;
  const {shell,scripts,page}=runtime,closeScript=scripts?.[closeSite.script],nameSlot=findSlot(shell,"calculator");
  if(typeof closeScript!=="function"||shell.children.has(panelDepth)||shell.childByName("calculator")||
      nameSlot.entry||!nameSlot.safe)return null;

  const panel=newClip(runtime,shell,panelDepth,"calculator",1431);
  panel.visible=false;
  const title=newClip(runtime,panel,1,"calc_title",1374);
  // The source proof compares all 124 release bytes for #1364 and these
  // page Close buttons. Their authored body only addresses _global and _root.
  const back=new ButtonObj(runtime,runtime.ButtonProto,
    {kind:"button",records:[],conds:[{b0:8,b1:0,script:closeSite.script}]},title,8,"back",1364);
  back.asVisible=true;
  title.children.set(8,back);

  type P007Site=Readonly<{actor:ButtonObj;field:TextFieldObj;direct:boolean}>;
  type Site=Readonly<{primary:MovieClip;actor:ButtonObj;p007?:P007Site}>;
  type Held=Readonly<{primary:MovieClip;frame:number;tick:number;playing:boolean;hostWasPaused:boolean;
    snapshot:Map<string,Slot|undefined>;p007?:P007Site}>;
  let held:Held|null=null,lastGesture=0,disposed=false;
  let lastRelease:Readonly<{actor:number;logicalPath:string|null;sourceActionSha256:string;resume:boolean}>|null=null;
  function current(){
    const slot=findSlot(shell,"calculator");
    return !disposed&&isCurrent()&&runtime.shell===shell&&runtime.page===page&&runtime.page.placement.animationId===animationId&&
      runtime.page.source.sha256===sourceHash&&runtime.scripts===scripts&&scripts?.[closeSite.script]===closeScript&&
      shell.children.get(panelDepth)===panel&&panel.parentClip===shell&&!panel.removed&&
      shell.childByName("calculator")===panel&&slot.safe&&!slot.entry&&
      panel.children.get(1)===title&&title.parentClip===panel&&!title.removed&&
      title.children.get(8)===back&&back.parentClip===title&&!back.removed;
  }
  function p007SourceSite():Site|null{
    const primary=runtime.page_?.children.get(4);
    if(!(primary instanceof MovieClip)||primary.charId!==268||primary.depth!==4||primary.name!=="animation"||
      primary.parentClip!==runtime.page_||primary.def!==runtime.page.dictionary[268]||primary.removed||!primary.ancestorsVisible()||
      primary.frame<163||primary.frame>=418)return null;
    const direct=primary.frame<287;
    const parent=direct?primary:primary.children.get(2);
    if(!(parent instanceof MovieClip)||(!direct&&(parent.charId!==96||parent.depth!==2||parent.parentClip!==primary||
      parent.def!==runtime.page.dictionary[96]||parent.removed||!parent.ancestorsVisible())))return null;
    const fieldDepth=direct?8:7,closeDepth=direct?33:32;
    const field=parent.children.get(fieldDepth),actor=parent.children.get(closeDepth);
    if(!(field instanceof TextFieldObj)||field.charId!==29||field.depth!==fieldDepth||field.parentClip!==parent||
      field.removed||!field.ancestorsVisible()||field.def!==runtime.page.dictionary[29]||field.def.variable!=="display"||
      !(actor instanceof ButtonObj)||actor.charId!==56||actor.depth!==closeDepth||actor.parentClip!==parent||
      actor.removed||actor.def!==runtime.page.dictionary[56]||!runtime.isClickable(actor)||!matchesRelease(actor,p007Close.script))return null;
    return {primary,actor,p007:{actor,field,direct}};
  }
  function sourceSite():Site|null{
    if(!current())return null;
    if(isP007)return p007SourceSite();
    const exact=profile;
    if(!exact||!legacyCloseSite)return null;
    const primary=runtime.page_?.children.get(3);
    if(!(primary instanceof MovieClip)||primary.charId!==exact.parentId||primary.depth!==3||primary.parentClip!==runtime.page_||
      primary.def!==runtime.page.dictionary[exact.parentId]||primary.removed||!primary.ancestorsVisible()||
      primary.frame<exact.firstFrame||primary.frame>=exact.endExclusive)return null;
    const field=primary.children.get(exact.fieldDepth),actor=primary.children.get(legacyCloseSite.depth);
    if(!(field instanceof TextFieldObj)||field.charId!==exact.fieldId||field.depth!==exact.fieldDepth||field.parentClip!==primary||field.removed||
      field.def.variable!=="display"||field.def!==runtime.page.dictionary[exact.fieldId]||
      !(actor instanceof ButtonObj)||actor.charId!==legacyCloseSite.character||actor.depth!==legacyCloseSite.depth||actor.parentClip!==primary||actor.removed||
      actor.def!==runtime.page.dictionary[closeSite.character]||!matchesRelease(actor,closeSite.script))return null;
    return {primary,actor};
  }
  const nextGesture=(gesture:IndexMICalculatorGesture)=>gesture.trusted&&Number.isSafeInteger(gesture.id)&&gesture.id>lastGesture;
  function write(values:typeof openGlobals|typeof closedGlobals){
    for(const name of ["Play","Pause","CompClick"] as const)runtime.Global.set(name,values[name]);
  }
  function sameHold(){
    const site=sourceSite();
    return held&&site&&panel.visible&&site.primary===held.primary&&site.primary.frame===held.frame&&
      runtime.tickCount===held.tick&&site.primary.playing===false&&
      (!held.p007||(site.p007?.actor===held.p007.actor&&site.p007.field===held.p007.field&&site.p007.direct===held.p007.direct))?site:null;
  }
  function open(gesture:IndexMICalculatorGesture,hostWasPaused:boolean):boolean {
    const site=sourceSite();
    const snapshot=site&&!held&&!panel.visible&&nextGesture(gesture)?takeTransport(runtime):null;
    if(!site||!snapshot)return false;
    const {primary}=site;
    lastGesture=gesture.id;
    lastRelease=null;
    held={primary,frame:primary.frame,tick:runtime.tickCount,playing:primary.playing,hostWasPaused,snapshot,p007:site.p007};
    write(openGlobals);
    runtime.Global.set("CurPlayFrame",held.frame);
    panel.set("_visible",true);
    primary.stopCmd();
    return true;
  }
  function ownsPageClose(actor:DisplayObject,point:readonly[number,number]|null):boolean {
    const site=sameHold();
    return Boolean(site&&site.actor===actor&&point&&point.every(Number.isFinite)&&runtime.topClickableAt(...point)===actor);
  }
  function finishClose(release:()=>boolean,actor:ButtonObj,acknowledge:()=>boolean) {
    const before=held;
    const beforeSlots=takeTransport(runtime);
    if(!before||!beforeSlots||!current())return null;
    const errorCount=runtime.errors.length;
    let ran:boolean,accepted=false;
    try {
      ran=release();
      if(!current())return null;
      const observed=takeTransport(runtime);
      const closed=observed&&Object.entries(closedGlobals).every(([name,value])=>observed.get(runtime.Global.k(name))?.v===value);
      if(!ran||!closed||panel.visible||runtime.errors.length!==errorCount)
        throw Error("HFR_INDEXMI_CALCULATOR_RELEASE_EFFECT_MISSING");
      accepted=acknowledge();
    } catch(error){
      if(current()){
        restoreTransport(runtime,beforeSlots);
        panel.set("_visible",true);
      }
      throw error;
    }
    if(!current())return null;
    if(!accepted){
      restoreTransport(runtime,beforeSlots);
      panel.set("_visible",true);
      return null;
    }
    held=null;
    // f35 resumes only the current untouched nonterminal source frame, with
    // quizSection false. An independently paused host remains paused.
    const quiz=findSlot(runtime.Global,"quizSection");
    // P007 introduces quizSection at f287. Its earlier direct calculator
    // may restore an otherwise untouched playing frame with no quiz slot.
    const permitsResume=quiz.safe&&(quiz.entry?.v===false||(before.p007?.direct===true&&!quiz.entry));
    const resume=before.playing&&!before.hostWasPaused&&before.primary.frame<before.primary.totalFrames&&
      before.primary.frame===before.frame&&runtime.tickCount===before.tick&&
      findSlot(runtime.Global,"CurPlayFrame").entry?.v===before.frame&&permitsResume;
    if(resume)before.primary.playCmd();
    lastRelease=Object.freeze({actor:actor.charId,logicalPath:sourceLogicalPath(actor),sourceActionSha256:INDEXMI_CALCULATOR_CLOSE_SHA256,resume});
    return lastRelease;
  }
  function closeFromPage(actor:DisplayObject,point:readonly[number,number],run:CallRelease,release:()=>void,acknowledge=()=>true){
    if(!(actor instanceof ButtonObj)||!ownsPageClose(actor,point)||runtime.pressed!==actor)return null;
    return finishClose(()=>run(actor,release),actor,acknowledge);
  }
  function closeFromPanel(gesture:IndexMICalculatorGesture,run:CallRelease,acknowledge=()=>true){
    if(!sameHold()||!nextGesture(gesture)||!back.ancestorsVisible()||!matchesRelease(back,closeSite.script))return null;
    lastGesture=gesture.id;
    return finishClose(()=>{
      const trace=sourceActionTrace();
      const admitted=run(back,()=>runtime.buttonConds(back,8,trace));
      return admitted&&trace.count===1&&trace.overflow===0&&trace.scripts.length===1&&trace.scripts[0]===closeSite.script;
    },back,acknowledge);
  }
  function cancel(){
    if(!held||!current())return false;
    const before=held;
    const slots=takeTransport(runtime);
    const ownsTransport=slots&&Object.entries(openGlobals).every(([name,value])=>slots.get(runtime.Global.k(name))?.v===value)&&
      slots.get(runtime.Global.k("CurPlayFrame"))?.v===before.frame;
    if(ownsTransport)restoreTransport(runtime,before.snapshot);
    panel.set("_visible",false);
    const site=sourceSite();
    const sameP007=!before.p007||(site?.p007?.actor===before.p007.actor&&site.p007.field===before.p007.field);
    if(ownsTransport&&site?.primary===before.primary&&sameP007&&before.primary.frame===before.frame&&runtime.tickCount===before.tick&&before.playing)
      before.primary.playCmd();
    held=null;
    return true;
  }
  function dispose(){
    if(disposed)return;
    cancel();
    disposed=true;
    held=null;
    if(shell.children.get(panelDepth)===panel)shell.removeAtDepth(panelDepth);
  }
  function read(){
    if(!current())return null;
    const slots=takeTransport(runtime);
    if(!slots)return null;
    return {receiver:sourceObjectFacts(panel),close:sourceObjectFacts(back),visible:panel.visible,
      sourceSha256:sourceHash,animationId,globals:Object.fromEntries(transport.map(name=>[name,slots.get(runtime.Global.k(name))?.v])),
      frame:held?.frame??null,tick:runtime.tickCount,lastRelease};
  }
  return {open,available:()=>Boolean(sourceSite()),ownsPageClose,closeFromPage,closeFromPanel,isPanelClose:(actor:DisplayObject)=>Boolean(sameHold()&&actor===back),
    cancel,dispose,read};
}

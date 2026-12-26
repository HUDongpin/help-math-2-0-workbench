/** Bounded plain-data source observations. Snapshot/readPaths never invokes an ActionScript getter,
 * hit test, script, source control or renderer. Call snapshot only after a real
 * successful render; object presence/visibility is not pixel/content proof. */
import type {Runtime, DisplayObject} from './display';
import {ASFunction} from './avm';
import {technicalObjectId, type TechnicalOwner} from '../technical-observation-v1';

export const HFR_SOURCE_POINTER_LIMIT=32;
const OBJECT_LIMIT=64, VISIT_LIMIT=2048, SCRIPT_LIMIT=16, MISSING_LIMIT=128;
const HOST_LOG_LIMIT=5000, HOST_KIND_LIMIT=64, HOST_ARGS_LIMIT=16, HOST_LATEST_LIMIT=16;
type Primitive=string|number|boolean|null;
type PrimitiveRead={readonly status:string;readonly value:Primitive;readonly holderId?:string;readonly codeUnitLength?:number;readonly segmentSize?:512;readonly segments?:readonly string[]};
export interface SourceActionTrace {count:number;scripts:string[];overflow:number}
export type P041AbsentReceiverMethod = 'substring'|'split'|'indexOf';
export interface P041AbsentReceiverCall {
 readonly method:P041AbsentReceiverMethod;readonly receiver:'undefined';readonly returned:'undefined';
}
export interface P041AbsentReceiverRelease {
 readonly script:string;readonly sourceFrame:number;readonly selectedRgb:number;readonly calls:readonly P041AbsentReceiverCall[];
}
export interface P031AuthoredAbsentCall {
 readonly actorCharacterId:69|48;readonly actorDepth:20|24;readonly sourceFrame:20;
 readonly sourceActionSha256:string;readonly script:string;
 readonly operation:'CallFunction'|'CallMethod';readonly name:'doGetRndQuest'|'swapDepths';
 readonly resolvedValue:'undefined';readonly returned:'undefined';
}
export interface DatL03P027AuthoredAbsentCall {
 readonly actorCharacterId:41|49|50|51;readonly actorDepth:39|44|45|48|51;readonly sourceFrame:number;
 readonly actorObjectId:string;readonly parentObjectId:string;readonly sourceActionSha256:string;readonly script:string;
 readonly operation:"CallFunction";readonly name:"Disable_drag";readonly resolvedValue:"undefined";readonly returned:"undefined";
}
export interface GeoL01P049AuthoredAbsentCall {
 readonly actorCharacterId:188;readonly actorDepth:2;readonly sourceFrame:968;
 readonly popupObjectId:string;readonly receiverObjectId:string;readonly sourceActionSha256:string;
 readonly script:"button188_release";readonly operation:"CallMethod";readonly name:"disableButton";
 readonly resolvedValue:"undefined";readonly returned:"undefined";
}
export interface SourcePointerOutcome {
 readonly phase:'press'|'release'|'cancel';readonly animationId:string;readonly sourceSha256:string;
 readonly tickBefore:number;readonly tickAfter:number;readonly point:readonly number[];
 readonly target:Readonly<Record<string,unknown>>|null;readonly inside:boolean|null;readonly hitTestPerformed:boolean;
 readonly releaseBranchExecuted:boolean;readonly releaseOutsideBranchExecuted:boolean;
 readonly sourceActionAttempts:number;readonly sourceActionScripts:readonly string[];readonly scriptOverflow:number;
 readonly eventHandlerAttempted:boolean;readonly errorsBefore:number;readonly errorsAfter:number;
 readonly p041AbsentReceiverRelease?:P041AbsentReceiverRelease;
 readonly p031AuthoredAbsentCall?:P031AuthoredAbsentCall;
 readonly datL03P027AuthoredAbsentCall?:DatL03P027AuthoredAbsentCall;
 readonly geoL01P049AuthoredAbsentCall?:GeoL01P049AuthoredAbsentCall;
}
export interface OwnedSourcePointer extends SourcePointerOutcome {
 readonly owner:TechnicalOwner;readonly observedAtMs:number;readonly dom:Readonly<Record<string,unknown>>;
}
/** Explicit existing-observer opt-in for this exact page/source. Default off. */
export function sourceObservationRequested(identity:TechnicalOwner|null):boolean {
 if(!identity||typeof window==='undefined')return false;
 const observer=(window as unknown as {__g678TechnicalObserver?:{sourceStateProfile?:string;boundPage?:{animationId?:string;sourceSha256?:string}}}).__g678TechnicalObserver;
 return observer?.sourceStateProfile==='controls-v1'&&observer.boundPage?.animationId===identity.animationId&&observer.boundPage.sourceSha256===identity.sourceSha256;
}
const relevantName=/^(?:NMH(?:Btn)?|AnsBtn[0-9]*|Mc_Popup|Mc_Ani|Mc_(?:Wrong|Right)_Feed[0-9]+|Mc_Feed_Popup|BtnClose|Src_[0-9]+|Tar_[0-9]+|HitField_mc|Mc_txt1|Coach_audio_[12]|Mc_Play|Mc_Inter|Mc_Feed2|Mc_Rect|txtFeed)$/i;
const popupName=/^(?:Mc_Popup|Mc_(?:Wrong|Right)_Feed[0-9]+|Mc_Feed_Popup)$/i;
function freeze<T>(value:T):T {
 if(value&&typeof value==='object'&&!Object.isFrozen(value)){for(const child of Object.values(value))freeze(child);Object.freeze(value);}return value;
}
function string(value:unknown,max=128):string|null {return typeof value==='string'&&value.length<=max?value:null;}
const dataValue=(value:unknown,key:string):unknown=>{if(!value||typeof value!=='object')return undefined;const d=Object.getOwnPropertyDescriptor(value,key);return d&&Object.hasOwn(d,'value')?d.value:undefined;};
const finiteValue=(value:unknown):number|null=>typeof value==='number'&&Number.isFinite(value)?value:null;
function localTransform(object:DisplayObject) {
 const matrix=dataValue(object,'m'),values=['a','b','c','d','tx','ty'].map(k=>finiteValue(dataValue(matrix,k))),moved=dataValue(object,'scriptMoved');
 return{values,complete:values.every(v=>v!==null)&&typeof moved==='boolean',order:'a,b,c,d,tx,ty',translationUnits:'twips; divide tx/ty by20 for source _x/_y',scriptMoved:typeof moved==='boolean'?moved:null};
}
function storedOpacity(object:DisplayObject):number|null {
 const seen=new Set<object>();let value=1,current:DisplayObject|null=object;
 for(let depth=0;current&&depth<128;depth++,current=current.parentClip){if(seen.has(current))return null;seen.add(current);const alpha=finiteValue(dataValue(dataValue(current,'cx'),'3'));if(alpha===null)return null;value*=alpha/256;if(!Number.isFinite(value))return null;}
 return current?null:value;
}
function sourceInteraction(runtime:Runtime) {
 const ref=(value:unknown)=>value===null?null:value&&typeof value==='object'&&dataValue(value,'isDisplay')===true?technicalObjectId(value,'source-object'):undefined;
 const mouse=dataValue(runtime,'mouse'),drag=dataValue(runtime,'drag'),pressed=ref(dataValue(runtime,'pressed')),hover=ref(dataValue(runtime,'hover')),dragObject=drag===null?null:ref(dataValue(drag,'clip'));
 const point=[finiteValue(dataValue(mouse,'x')),finiteValue(dataValue(mouse,'y'))],down=dataValue(mouse,'down'),dropTarget=string(dataValue(runtime,'dropTarget'),512);
 return{point,pointUnits:'source stage pixels',down:typeof down==='boolean'?down:null,pressedObjectId:pressed??null,hoverObjectId:hover??null,dragObjectId:dragObject??null,dropTarget,
  complete:point.every(v=>v!==null)&&typeof down==='boolean'&&pressed!==undefined&&hover!==undefined&&dragObject!==undefined&&dropTarget!==null,
  scope:'stored Runtime mouse/pressed/hover/drag/dropTarget only; no additional hit test or drop-target lookup'};
}
/** Existing Runtime.hostLog only. Data descriptors avoid invoking stored JS
 * accessors; AS values are never traversed or coerced. Counts cover retained
 * valid rows. At the Runtime cap, a complete total is unknowable. */
function hostCalls(runtime:Runtime) {
 const own=(value:object,key:string)=>{const d=Object.getOwnPropertyDescriptor(value,key);return d&&Object.hasOwn(d,'value')?d:null;};
 const log=own(runtime,'hostLog')?.value,available=Array.isArray(log),length=available?own(log,'length')?.value:null;
 const readable=available&&Number.isSafeInteger(length)&&length>=0,visited=readable?Math.min(length,HOST_LOG_LIMIT):0;
 const counts=new Map<string,number>(),latest:{index:number;tick:number;kind:string;args:Primitive[]}[]=[];let unknownRows=0,kindOverflowRows=0,countedRows=0,previousTick=-1;
 for(let index=0;index<visited;index++) {
  const row=own(log,String(index))?.value,rowLength=Array.isArray(row)?own(row,'length')?.value:null;
  if(!Number.isSafeInteger(rowLength)||rowLength<2||rowLength>HOST_ARGS_LIMIT+2){unknownRows++;continue;}
  const tick=own(row,'0')?.value,kind=string(own(row,'1')?.value),args:Primitive[]=[];let valid=Number.isSafeInteger(tick)&&tick>=previousTick&&tick>=0&&tick<=runtime.tickCount&&kind!==null&&kind.length>0;
  for(let i=2;valid&&i<rowLength;i++){const item=own(row,String(i)),v=item?.value;valid=!!item&&(v===undefined||v===null||typeof v==='boolean'||typeof v==='number'&&Number.isFinite(v)||typeof v==='string'&&v.length<=512);if(valid)args.push(v===undefined?null:v as Primitive);}
  if(!valid||kind===null){unknownRows++;continue;}previousTick=tick;
  if(!counts.has(kind)&&counts.size===HOST_KIND_LIMIT){kindOverflowRows++;continue;}
  counts.set(kind,(counts.get(kind)??0)+1);countedRows++;latest.push({index,tick,kind,args});if(latest.length>HOST_LATEST_LIMIT)latest.shift();
 }
 const capReached=readable&&length>=HOST_LOG_LIMIT,unreadRows=readable?Math.max(0,length-visited):null;
 const inventoryComplete=readable&&!capReached&&unknownRows===0&&kindOverflowRows===0&&unreadRows===0;
 return {observedFrom:'runtime-host-log',status:!readable?'unavailable':inventoryComplete?'observed':'incomplete',inventoryComplete,totalCalls:inventoryComplete?length:null,
  retainedRows:readable?length:null,visitedRows:visited,countedRows,unknownRows,kindOverflowRows,unreadRows,capReached,
  logLimit:HOST_LOG_LIMIT,kindLimit:HOST_KIND_LIMIT,argumentLimit:HOST_ARGS_LIMIT,latestLimit:HOST_LATEST_LIMIT,
  counts:[...counts].map(([kind,count])=>({kind,count})),latest,
  scope:'existing Runtime.hostLog through this source tick, which may include entry history before the current lease; incomplete counts are lower bounds; latest rows are valid counted rows only; arguments are retained only as bounded primitive values; no per-action attribution or host callback/source effect replayed'};
}
/** Read stored AS data slots only. Calling ASObject.get would execute getters. */
function primitive(object:DisplayObject|Runtime['Global'],name:string,requestedGlobalString=false):PrimitiveRead {
 const key=object.rt.ci?name.toLowerCase():name;let current:typeof object|null=object;const seen=new Set<object>();
 for(let depth=0;current&&depth<100;depth++,current=current.proto as typeof object|null){
  if(seen.has(current))return {status:'prototype-cycle',value:null};seen.add(current);
  const entry=current.props.get(key);if(!entry)continue;
  if(entry.getter)return {status:'accessor-not-invoked',value:null};
  const value=entry.v;if(value===undefined)return {status:'stored-undefined',value:null};
  if(value===null||typeof value==='boolean'||typeof value==='number'&&Number.isFinite(value)||typeof value==='string'&&value.length<=512)
   return {status:'stored-primitive',value,holderId:technicalObjectId(current,'source-object')};
  // The legacy primitive/local-variable profile remains capped at512. Only an
  // explicitly queried global may carry a complete, separately bounded string.
  if(requestedGlobalString&&typeof value==='string'){
   if(value.length>1024)return {status:'global-string-segment-bound-exceeded',value:null};
   return {status:'stored-string-segments-v1',value:null,codeUnitLength:value.length,segmentSize:512,
    segments:[value.slice(0,512),value.slice(512)],holderId:technicalObjectId(current,'source-object')};
  }
  return {status:'nonprimitive-or-unbounded',value:null};
 }
 return {status:current?'prototype-limit':'absent',value:null};
}
/** Same stored-slot traversal as the browser query; never execute an AS getter. */
export function readHfrRequestedGlobal(object:Runtime['Global'],name:string):PrimitiveRead {
 return freeze(primitive(object,name,true));
}
function ancestorVisibility(object:DisplayObject):boolean|null {
 const seen=new Set<object>();let current:DisplayObject|null=object;
 for(let depth=0;current&&depth<128;depth++,current=current.parentClip){if(seen.has(current))return null;seen.add(current);if(!current.visible||current.removed)return false;}
 return current?null:true;
}
/** Captured at the already computed target, before its source release runs. */
export function sourceObjectFacts(object:DisplayObject|null):Readonly<Record<string,unknown>>|null {
 if(!object)return null;
 return freeze({objectId:technicalObjectId(object,'source-object'),targetPath:storedTargetPath(object),logicalPath:sourceLogicalPath(object),sourceNameExplicit:dataValue(object,'sourceNameExplicit'),sourceNameOrigin:dataValue(object,'sourceNameOrigin'),name:string(object.name),nameComplete:typeof object.name==='string'&&object.name.length<=128,
  characterId:object.charId,depth:object.depth,parentId:object.parentClip?technicalObjectId(object.parentClip,'source-object'):null,
  kind:object.isClip?'movieclip':object.isButton?'button':object.isText?'text':'display',
  frame:object.isClip?(object as unknown as {frame:number}).frame:null,playing:object.isClip?(object as unknown as {playing:boolean}).playing:null,
  visible:object.visible,removed:object.removed,ancestorsVisible:ancestorVisibility(object),storedOpacity:storedOpacity(object),enabled:primitive(object,'enabled'),localTransform:localTransform(object),
  textValue:object.isText?string(dataValue(object,'textValue'),512):null,textValueComplete:!object.isText||string(dataValue(object,'textValue'),512)!==null,
  localVariables:Object.fromEntries(['oX','oY','tempMcName','tempMcName1','tempMcName2','tempInt','tempLabel','tempCount','splTemp','Mc_Wrong_Feed4'].map(name=>[name,primitive(object,name)]))});
}
export function sourceActionTrace():SourceActionTrace {return{count:0,scripts:[],overflow:0};}
export function recordSourceAction(trace:SourceActionTrace|undefined,script:string):void {
 if(!trace)return;trace.count++;if(trace.scripts.length<SCRIPT_LIMIT&&typeof script==='string'&&script.length<=128)trace.scripts.push(script);else trace.overflow++;
}
export function sourcePointerOutcome(runtime:Runtime,phase:SourcePointerOutcome['phase'],target:Readonly<Record<string,unknown>>|null,
 tickBefore:number,errorsBefore:number,inside:boolean|null,trace:SourceActionTrace,eventHandlerAttempted:boolean,
 point:readonly number[]=[runtime.mouse.x,runtime.mouse.y],hitTestPerformed=false,
 p041AbsentReceiverRelease?:P041AbsentReceiverRelease):SourcePointerOutcome {
 return freeze({phase,animationId:runtime.page.placement.animationId,sourceSha256:runtime.page.source.sha256,tickBefore,tickAfter:runtime.tickCount,
  point:[...point],target,inside,hitTestPerformed,releaseBranchExecuted:phase==='release'&&inside===true,
  releaseOutsideBranchExecuted:phase==='release'&&inside===false,sourceActionAttempts:trace.count,sourceActionScripts:[...trace.scripts],scriptOverflow:trace.overflow,
  eventHandlerAttempted,errorsBefore,errorsAfter:runtime.errors.length,
  ...(p041AbsentReceiverRelease?{p041AbsentReceiverRelease}:{})});
}
export function ownSourcePointer(identity:TechnicalOwner,event:PointerEvent,outcome:SourcePointerOutcome):OwnedSourcePointer|null {
 if(identity.ownerKind!=='source-vm'||identity.animationId!==outcome.animationId||identity.sourceSha256!==outcome.sourceSha256)return null;
 return freeze({...outcome,owner:{...identity},observedAtMs:performance.now(),dom:{type:event.type,trusted:event.isTrusted,pointerId:event.pointerId,
  timeStamp:event.timeStamp,clientX:event.clientX,clientY:event.clientY,sourceHitRecomputed:false,sourceActionsReplayed:false}});
}

/** Stable source placement address. Explicit names come from observed creation/
 * name assignments, never from an instance-number regular expression. */
export function sourceLogicalPath(object:DisplayObject):string|null {
 const chain:unknown[]=[],seen=new Set<DisplayObject>();let current:DisplayObject|null=object;
 for(let n=0;current&&n<128;n++){
  if(seen.has(current))return null;seen.add(current);
  const explicit=dataValue(current,'sourceNameExplicit'),name=string(current.name,128),kind=current.isClip?'movieclip':current.isButton?'button':current.isText?'text':'display';
  if(typeof explicit!=='boolean'||name===null||!Number.isSafeInteger(current.charId)||!Number.isSafeInteger(current.depth))return null;
  const owner=dataValue(current,'buttonOwner') as DisplayObject|undefined;
  if(owner&&owner.isButton&&owner.parentClip===current.parentClip){const children=dataValue(owner,'stateChildren');const index=Array.isArray(children)?Array.prototype.indexOf.call(children,current):-1;if(index<0)return null;chain.unshift([current.charId,current.depth,explicit?name:null,kind,'button-state-child',index]);current=owner;}
  else {chain.unshift([current.charId,current.depth,explicit?name:null,kind]);current=current.parentClip;}
 }
 const value=JSON.stringify(chain);return current||value.length>8192?null:value;
}

/** Build source paths from stored fields; never reads an ActionScript property. */
function storedTargetPath(object:DisplayObject):string|null {
 const names:string[]=[],seen=new Set<DisplayObject>();let current:DisplayObject|null=object;
 for(let n=0;current&&n<128;n++,current=current.parentClip){if(seen.has(current))return null;seen.add(current);const name=string(current.name,128);if(name===null)return null;if(current.parentClip)names.unshift(name);}
 const value='_level0'+(names.length?'.'+names.join('.'):'');return current||value.length>512?null:value;
}
function storedSlot(object:DisplayObject,name:string):{known:boolean;value:unknown} {
 const key=object.rt.ci?name.toLowerCase():name,seen=new Set<object>();let current:typeof object|null=object;
 for(let n=0;current&&n<100;n++,current=current.proto as typeof object|null){
  if(seen.has(current))return{known:false,value:null};seen.add(current);
  const item=current.props.get(key);if(item)return item.getter?{known:false,value:null}:{known:true,value:item.v};
  // getLocal resolves an AS-visible named child before the prototype. Never
  // let an inherited slot hide that virtual lookup; leave it unobserved.
  if(dataValue(current,'isClip')===true){
   const children=dataValue(current,'children');if(!(children instanceof Map))return{known:false,value:null};
   for(const child of Map.prototype.values.call(children)){
    const childName=dataValue(child,'name');
    if(!dataValue(child,'removed')&&dataValue(child,'asVisible')&&typeof childName==='string'&&(object.rt.ci?childName.toLowerCase():childName)===key)return{known:false,value:null};
   }
  }
 }return{known:current===null,value:undefined};
}
function storedClickable(object:DisplayObject):boolean|null {
 if(object.removed||ancestorVisibility(object)!==true)return false;
 const enabled=storedSlot(object,'enabled');if(!enabled.known)return null;if(enabled.value===false)return false;
 const handlers=['onRelease','onPress','onRollOver'].map(name=>storedSlot(object,name));if(handlers.some(x=>!x.known))return null;
 const hasHandler=handlers.some(x=>x.value instanceof ASFunction);
 if(object.isButton)return Boolean((dataValue(object.def,'conds') as unknown[]|undefined)?.length||hasHandler);
 if(object.isClip){const actions=dataValue(object,'clipActions');return Boolean(Array.isArray(actions)&&actions.some(a=>typeof a.flags==='number'&&(a.flags&(0x400|0x800|0x2000)))||hasHandler);}
 return false;
}
export function readHfrSourcePaths(runtime:Runtime,identity:TechnicalOwner,paths:readonly string[],globalNames:readonly string[]=[],logicalPaths:Readonly<Record<string,string>>={}):Readonly<Record<string,unknown>> {
 if(!Array.isArray(paths)||!Array.isArray(globalNames)||globalNames.length>64||globalNames.some(n=>typeof n!=='string'||n.length>128)||paths.length>64||paths.some(p=>typeof p!=='string'||p.length>512)||runtime.page.placement.animationId!==identity.animationId||runtime.page.source.sha256!==identity.sourceSha256)return freeze({status:'unsupported',reason:'source-query-boundary'});
 const objects=runtime.allObjects(runtime.page_);if(objects.length>4096)return freeze({status:'unsupported',reason:'source-object-bound'});
 const globalRows=globalNames.map(name=>[name,readHfrRequestedGlobal(runtime.Global,name)] as const);
 if(globalRows.some(([,value])=>value.status==='global-string-segment-bound-exceeded'))return freeze({status:'unsupported',reason:'global-string-value-bound'});
 const stringSegments=globalRows.reduce((n,[,value])=>n+(value.segments?.length??(typeof value.value==='string'?1:0)),0);
 if(stringSegments>64)return freeze({status:'unsupported',reason:'global-string-query-segment-bound'});
 return freeze({status:'observed',identity:{...identity},sourceTick:runtime.tickCount,globals:Object.fromEntries(globalRows),objects:paths.map(path=>{const logical=dataValue(logicalPaths,path);if(logical!==undefined&&(typeof logical!=='string'||logical.length>8192))return {path,status:'unsupported'};const found=objects.filter(o=>logical===undefined?storedTargetPath(o)===path:sourceLogicalPath(o)===logical);return found.length===0?{path,status:'absent'}:found.length===1?{path,status:'observed',actualPath:storedTargetPath(found[0]),logicalPath:sourceLogicalPath(found[0]),object:sourceObjectFacts(found[0])}:{path,status:'ambiguous'};})});
}
/** Bounded geometry search confirmed by the existing renderer hit test. Bounds
 * supply search candidates only. No AS getters, handlers, clicks or ticks run. */
export function locateHfrSourceControl(runtime:Runtime,identity:TechnicalOwner,targetPath:string,hitTest:(object:DisplayObject,x:number,y:number)=>boolean,expectedLogicalPath?:string):Readonly<Record<string,unknown>> {
 const refused=(reason:string)=>freeze({status:'unsupported',reason,identity:{...identity}});
 if(typeof targetPath!=='string'||targetPath.length>512||!(targetPath==='_level0.animation_mc'||targetPath.startsWith('_level0.animation_mc.'))||runtime.page.placement.animationId!==identity.animationId||runtime.page.source.sha256!==identity.sourceSha256)return refused('source-query-boundary');
 const all=runtime.allObjects();if(all.length>4096)return refused('source-object-bound');if(expectedLogicalPath!==undefined&&(typeof expectedLogicalPath!=='string'||expectedLogicalPath.length>8192))return refused('source-logical-query-invalid');const targets=all.filter(o=>expectedLogicalPath===undefined?storedTargetPath(o)===targetPath:sourceLogicalPath(o)===expectedLogicalPath);if(targets.length!==1)return refused('source-target-absent-or-ambiguous');
 const target=targets[0];if(storedClickable(target)!==true)return refused('source-target-not-known-enabled');const bounds=target.localBounds();if(!bounds)return refused('source-hit-bounds-unavailable');const m=target.worldMatrix();
 const corners=[[bounds.xmin,bounds.ymin],[bounds.xmax,bounds.ymin],[bounds.xmin,bounds.ymax],[bounds.xmax,bounds.ymax]].map(([x,y])=>[(m.a*x+m.c*y+m.tx)/20,(m.b*x+m.d*y+m.ty)/20]);
 if(corners.some(p=>p.some(v=>!Number.isFinite(v))))return refused('source-hit-bounds-invalid');
 const left=Math.max(0,Math.min(...corners.map(p=>p[0]))),right=Math.min(runtime.page.stage.width,Math.max(...corners.map(p=>p[0]))),top=Math.max(0,Math.min(...corners.map(p=>p[1]))),bottom=Math.min(runtime.page.stage.height,Math.max(...corners.map(p=>p[1])));if(right<=left||bottom<=top)return refused('source-target-outside-stage');
 const candidates=all.filter(object=>object!==runtime.shell).map(object=>({object,clickable:storedClickable(object)})).filter(row=>row.clickable!==false),fractions=[.5,.25,.75,.125,.375,.625,.875,.0625,.9375];let tested=0;
 // These two overlapping hit shapes expose only a narrow strip. Use its verified
 // interior instead of the obstructed center. Keep the same 81-probe limit and
 // require both the live hit test and the independent top-object check below.
 let interior:readonly [number,number]|undefined;
 if(identity.animationId==="shared-nms002-l09-p026" && identity.sourceSha256==="19a02b8054c3a4c9b047dbf09d5079aabcc6f8bb5e4c7ee67a46b7403ed8ee3f" &&
    expectedLogicalPath==='[[-1,0,null,"movieclip"],[0,1,"animation_mc","movieclip"],[53,2,"animation","movieclip"],[24,34,null,"button"]]') interior=[195.642942,163.088351];
 if(identity.animationId==="shared-geo001-l07-p003" && identity.sourceSha256==="d0e3c429a5cf15de8f89c0e627a51d990b2bfed8d532af3a84f559531b9a4deb" &&
    expectedLogicalPath==='[[-1,0,null,"movieclip"],[0,1,"animation_mc","movieclip"],[140,4,"animation","movieclip"],[134,66,null,"button"]]') interior=[514,238];
 for(const fy of fractions)for(const fx of fractions){
  const useInterior=interior !== undefined && tested===0 && interior[0]>left && interior[0]<right && interior[1]>top && interior[1]<bottom ? interior : undefined;
  const x=useInterior ? useInterior[0] : left+(right-left)*fx, y=useInterior ? useInterior[1] : top+(bottom-top)*fy;
  tested++;if(!hitTest(target,x,y))continue;let topObject:DisplayObject|null=null,unknown=false;for(let i=candidates.length-1;i>=0;i--){const row=candidates[i];if(hitTest(row.object,x,y)){if(row.clickable===null)unknown=true;else topObject=row.object;break;}}
  if(!unknown&&topObject===target)return freeze({status:'located',identity:{...identity},sourceTick:runtime.tickCount,target:sourceObjectFacts(target),point:[x,y],stage:{width:runtime.page.stage.width,height:runtime.page.stage.height},hitTested:true,unoccluded:true,candidatesTested:tested,sourceGettersInvoked:false,sourceActionsInvoked:false});}
 return refused('no-confirmed-unoccluded-source-hit');
}

/** No mutable Runtime/DisplayObject/AS value is returned. Limits remain explicit. */
export function snapshotHfrSource(runtime:Runtime,identity:TechnicalOwner,pointers:readonly OwnedSourcePointer[],pointerOverflow:number):Readonly<Record<string,unknown>> {
 if(identity.ownerKind!=='source-vm'||runtime.page.placement.animationId!==identity.animationId||runtime.page.source.sha256!==identity.sourceSha256)
  return freeze({kind:'hfr-committed-source-observation-v1',status:'owner-source-mismatch',objects:[],pointerEvents:[],inventoryComplete:false});
 const targetIds=new Set(pointers.filter(p=>p.owner.playerId===identity.playerId&&p.owner.leaseToken===identity.leaseToken).map(p=>p.target?.objectId));
 const pending:{object:DisplayObject;popup:boolean}[]=[{object:runtime.page_,popup:false}],seen=new Set<DisplayObject>(),objects:Readonly<Record<string,unknown>>[]=[];let visits=0,objectOverflow=0,queueOverflow=0;
 while(pending.length&&visits<VISIT_LIMIT){const next=pending.pop()!,object=next.object,inPopup=next.popup||popupName.test(object.name);if(seen.has(object))continue;seen.add(object);visits++;
  if((object.isClip||object.isButton||relevantName.test(object.name))&&(object===runtime.page_||object.parentClip===runtime.page_&&object.isClip||object.isButton||relevantName.test(object.name)||inPopup||targetIds.has(technicalObjectId(object,'source-object')))){if(objects.length<OBJECT_LIMIT)objects.push(sourceObjectFacts(object)!);else objectOverflow++;}
  const room=VISIT_LIMIT-visits-pending.length;
  if(object.isClip){const children=(object as unknown as {children:Map<number,DisplayObject>}).children,ordered:DisplayObject[]=[];for(const child of children.values()){if(ordered.length===room)break;ordered.push(child);}queueOverflow+=children.size-ordered.length;ordered.sort((a,b)=>a.depth-b.depth);for(let i=ordered.length-1;i>=0;i--)pending.push({object:ordered[i],popup:inPopup});}
  else if(object.isButton){const children=(object as unknown as {stateChildren:DisplayObject[]}).stateChildren,count=Math.min(room,children.length);queueOverflow+=children.length-count;for(let i=count-1;i>=0;i--)pending.push({object:children[i],popup:inPopup});}
 }
 const missingCounts:{kind:string;key:string|null;count:number|null}[]=[];let missingOverflow=0,missingUnknownCount=0;
 for(const [kind,items]of Object.entries(runtime.missing)){let read=0;for(const [key,count]of items){if(missingCounts.length===MISSING_LIMIT){missingOverflow+=items.size-read;break;}const observedKey=string(key,256),observedCount=Number.isSafeInteger(count)&&count>=0?count:null;if(observedKey===null||observedCount===null)missingUnknownCount++;missingCounts.push({kind,key:observedKey,count:observedCount});read++;}}
 const owned=pointers.filter(p=>p.owner.playerId===identity.playerId&&p.owner.leaseToken===identity.leaseToken&&p.owner.replay===identity.replay&&p.animationId===identity.animationId&&p.sourceSha256===identity.sourceSha256),observedHostCalls=hostCalls(runtime),interaction=sourceInteraction(runtime);
 const currentStateComplete=observedHostCalls.inventoryComplete&&interaction.complete&&objectOverflow===0&&pending.length===0&&queueOverflow===0&&missingOverflow===0&&missingUnknownCount===0&&objects.every(o=>o.nameComplete===true&&o.storedOpacity!==null&&o.textValueComplete===true&&(o.localTransform as {complete:boolean}).complete);
 const droppedPointers=pointerOverflow+Math.max(0,owned.length-HFR_SOURCE_POINTER_LIMIT),pointerWindowComplete=Number.isSafeInteger(pointerOverflow)&&pointerOverflow>=0&&owned.length<=HFR_SOURCE_POINTER_LIMIT&&owned.every(p=>p.scriptOverflow===0);
 const pointerHistoryComplete=pointerWindowComplete&&droppedPointers===0;
 const p019 = runtime.readGeoL11P019Initialization();
 const p004 = runtime.readDatL05P004Caption();
 return freeze({kind:'hfr-committed-source-observation-v1',status:'observed',identity:{...identity},sourceTick:runtime.tickCount,rootFrame:runtime.page_.frame,pageRootObjectId:technicalObjectId(runtime.page_,'source-object'),
  objects,objectScope:'page root/main, actual buttons, source-named NMH/answer/popup/feedback/drag-target/coach controls, popup descendants and actual pointer targets; stored local transforms/slots, not whole object graph, rendered display-list or text content',
  objectLimit:OBJECT_LIMIT,visited:visits,visitLimit:VISIT_LIMIT,objectOverflow,queueOverflow,traversalIncomplete:pending.length>0||queueOverflow>0,
  globals:Object.fromEntries(['WrongFeed','quizTryCount','quizSection','quizDragCount','drag','KeyAttribute'].map(name=>[name,primitive(runtime.Global,name)])),
  hostCalls:observedHostCalls,interaction,
  ...(p004?{datL05P004Caption:p004}:{}),
  ...(p019?{geoL11P019Initialization:{script:"sprite113_frame1",
    sourceActionSha256:"2a1c1ffcfc3686a761da408a705d271e75abb6f9f458640aa7c952ed465e6c7e",
    tick:p019.tick,rootFrame:6,mainFrame:262,panelFrame:1,
    panelObjectId:technicalObjectId(p019.panel,'source-object'),receiverObjectId:technicalObjectId(p019.main,'source-object'),
    calls:p019.calls.map(name=>({name,operation:"CallMethod",resolvedValue:"undefined",returned:"undefined"}))}}:{}),
  missingCounts,missingOverflow,missingUnknownCount,missingReceiverPaths:null,pointerEvents:owned.slice(-HFR_SOURCE_POINTER_LIMIT),pointerOverflow:pointerOverflow+Math.max(0,owned.length-HFR_SOURCE_POINTER_LIMIT),
  pointerSupport:'owned HfrPlayer Canvas pointer handlers only; keyboard source adapters and semantic buttons are not inferred',
  inventoryComplete:currentStateComplete&&pointerHistoryComplete,
  stateInventoryComplete:currentStateComplete,pointerWindowComplete,pointerHistoryComplete,
  pointerWindow:{capacity:HFR_SOURCE_POINTER_LIMIT,retained:Math.min(owned.length,HFR_SOURCE_POINTER_LIMIT),dropped:droppedPointers,total:owned.length+pointerOverflow,scope:'current bounded window only; older discarded actions require their own retained action evidence'},
  sourceActionsInvoked:false,sourceGettersInvoked:false,hitTestsInvoked:false,pixelsProven:false});
}

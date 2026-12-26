import {ASFunction, ASObject} from "./avm";
import {ButtonObj, MovieClip, TextFieldObj, type DisplayObject, type Runtime} from "./display";
import {readNmsTypedFields} from "./nms-l04-p019-typed-fields";
import type {Helpers} from "./types";

type Method = "AddDigit" | "DoOperator";
type Actor = Readonly<{
  characterId: number;
  depth: number;
  script: string;
  method: Method;
  args: readonly string[];
}>;

type CalculatorProfile = Readonly<{
  animationId: string;
  sourceSha256: string;
  dataSha256: string;
  parentId: number;
  fieldId: number;
  fieldDepth: number;
  firstFrame: number;
  endExclusive: number;
  actors: readonly Actor[];
}>;

const profiles: readonly CalculatorProfile[] = [
  // Exact page and actor profiles from the original SWFs and their bound page data.
  {
    animationId:"shared-nms002-l12-p012",
    sourceSha256:"3de1bba6eeb9ea47a92ffe0d5fe6e8f7d0c708a6972db3043dc2145ad485539e",
    dataSha256:"1cbead74d8e3d0c76fef6de7c749c859ed28700d3d40ba3eb58b40a6d5c7b882",
    parentId:101,
    fieldId:21,
    fieldDepth:28,
    firstFrame:122,
    endExclusive:534,
    actors:[
      {characterId:25,depth:29,script:"button25_release",method:"AddDigit",args:["1"]},
      {characterId:27,depth:32,script:"button27_release",method:"AddDigit",args:["2"]},
      {characterId:29,depth:35,script:"button29_release",method:"AddDigit",args:["3"]},
      {characterId:31,depth:38,script:"button31_release",method:"AddDigit",args:["4"]},
      {characterId:33,depth:41,script:"button33_release",method:"AddDigit",args:["5"]},
      {characterId:35,depth:44,script:"button35_release",method:"AddDigit",args:["6"]},
      {characterId:37,depth:47,script:"button37_release",method:"AddDigit",args:["7"]},
      {characterId:39,depth:50,script:"button39_release",method:"AddDigit",args:["8"]},
      {characterId:51,depth:61,script:"button51_release",method:"AddDigit",args:["9"]},
      {characterId:53,depth:64,script:"button53_release",method:"AddDigit",args:["0"]},
      {characterId:63,depth:73,script:"button63_release",method:"AddDigit",args:["."]},
      {characterId:65,depth:76,script:"button65_release",method:"DoOperator",args:[]},
      {characterId:67,depth:79,script:"button67_release",method:"DoOperator",args:["/"]},
      {characterId:69,depth:82,script:"button69_release",method:"DoOperator",args:["*"]},
      {characterId:71,depth:85,script:"button71_release",method:"DoOperator",args:["-"]},
      {characterId:73,depth:88,script:"button73_release",method:"DoOperator",args:["+"]},
    ],
  },
  {
    animationId:"shared-nms002-l12-p016",
    sourceSha256:"e3b2fb0eb19821bf18a46d34b77592b207274d375466c1cefaeadcd34129845c",
    dataSha256:"73656c0acc0bdc6374f70fedc6f8a89f25bc5e4edb05815b3038e97608072a7f",
    parentId:111,
    fieldId:25,
    fieldDepth:33,
    firstFrame:866,
    endExclusive:1199,
    actors:[
      {characterId:29,depth:34,script:"button29_release",method:"AddDigit",args:["1"]},
      {characterId:31,depth:37,script:"button31_release",method:"AddDigit",args:["2"]},
      {characterId:33,depth:40,script:"button33_release",method:"AddDigit",args:["3"]},
      {characterId:35,depth:43,script:"button35_release",method:"AddDigit",args:["4"]},
      {characterId:37,depth:46,script:"button37_release",method:"AddDigit",args:["5"]},
      {characterId:39,depth:49,script:"button39_release",method:"AddDigit",args:["6"]},
      {characterId:41,depth:52,script:"button41_release",method:"AddDigit",args:["7"]},
      {characterId:43,depth:55,script:"button43_release",method:"AddDigit",args:["8"]},
      {characterId:55,depth:66,script:"button55_release",method:"AddDigit",args:["9"]},
      {characterId:57,depth:69,script:"button57_release",method:"AddDigit",args:["0"]},
      {characterId:67,depth:78,script:"button67_release",method:"AddDigit",args:["."]},
      {characterId:69,depth:81,script:"button69_release",method:"DoOperator",args:[]},
      {characterId:71,depth:84,script:"button71_release",method:"DoOperator",args:["/"]},
      {characterId:73,depth:87,script:"button73_release",method:"DoOperator",args:["*"]},
      {characterId:75,depth:90,script:"button75_release",method:"DoOperator",args:["-"]},
      {characterId:77,depth:93,script:"button77_release",method:"DoOperator",args:["+"]},
    ],
  },
];

export function nmsL12CalculatorSourceFor(animationId: string, sourceSha256: string): CalculatorProfile | null {
  return profiles.find(profile=>profile.animationId===animationId&&profile.sourceSha256===sourceSha256)??null;
}

export type NmsL12CalculatorInput = Readonly<{
  profile: CalculatorProfile;
  runtime: Runtime;
  button: DisplayObject;
  point: readonly [number, number] | null;
  validatedDataSha256: string | null;
  isCurrent: () => boolean;
}>;

function findActor(input: NmsL12CalculatorInput): Actor | undefined {
  return input.profile.actors.find(actor=>actor.characterId===input.button.charId);
}

function currentSource(input: NmsL12CalculatorInput, actor: Actor) {
  const {profile,runtime,button,point,validatedDataSha256,isCurrent}=input;
  if(!isCurrent()||runtime.page.placement.animationId!==profile.animationId||
    runtime.page.source.sha256!==profile.sourceSha256||validatedDataSha256!==profile.dataSha256||
    !point||!point.every(Number.isFinite))return null;
  const parent=runtime.page_?.children.get(3);
  if(!(parent instanceof MovieClip)||parent.charId!==profile.parentId||parent.name!=="animation"||parent.removed||
    parent.depth!==3||parent.parentClip!==runtime.page_||parent.def!==runtime.page.dictionary[profile.parentId]||
    parent.frame<profile.firstFrame||parent.frame>=profile.endExclusive)return null;
  const field=parent.children.get(profile.fieldDepth);
  if(!(field instanceof TextFieldObj)||field.charId!==profile.fieldId||field.parentClip!==parent||field.removed||
    field.def.variable!=="display"||!readNmsTypedFields(runtime).some(value=>value.object===field&&value.editable))return null;
  if(!(button instanceof ButtonObj)||button.rt!==runtime||button.parentClip!==parent||
    button.def!==runtime.page.dictionary[actor.characterId]||
    button.depth!==actor.depth||parent.children.get(actor.depth)!==button||runtime.topClickableAt(...point)!==button)return null;
  const releases=button.def.conds.filter((condition: {b0:number})=>condition.b0&0x08);
  if(releases.length!==1||releases[0].b0!==0x08||releases[0].b1!==0||releases[0].script!==actor.script)return null;
  return {parent,field};
}

export function nmsL12CalculatorButtonInput(input: NmsL12CalculatorInput): "allowed" | "blocked" | "unhandled" {
  const actor=findActor(input);
  if(!actor)return "unhandled";
  return currentSource(input,actor)?"allowed":"blocked";
}

function fail(reason: string): never {
  throw new Error("HFR_NMS_L12_CALCULATOR_"+reason);
}

export function runNmsL12CalculatorRelease(input: NmsL12CalculatorInput, release: () => void): void {
  const actor=findActor(input), {runtime,button,isCurrent}=input;
  const binding=actor&&currentSource(input,actor);
  if(!actor||!binding||runtime.pressed!==button)return;
  const {parent,field}=binding;
  const scripts=runtime.scripts;
  const original=scripts?.[actor.script];
  if(!scripts||typeof original!=="function")fail("RELEASE_UNBOUND");
  const context=runtime.timelineCtx(parent);
  if(runtime.findScopeVar(context,actor.method)[0])fail("METHOD_ALREADY_BOUND");
  for(const name of ["display","clear","decimal","operator","operand1"]){
    if(!parent.hasOwn(name)&&runtime.Global.getWithHolder(name)[1]!==null)fail("FOREIGN_VARIABLE");
  }

  const beforeErrors=runtime.errors.length;
  const beforeMissing=new Map(runtime.missing.content);
  let scriptRuns=0, calls=0;
  scripts[actor.script]=(scope,target)=>{
    const current=currentSource(input,actor);
    if(!current||current.parent!==parent||current.field!==field||target!==runtime.helpers.wrap(parent)||++scriptRuns!==1)
      fail("RELEASE_OWNER_CHANGED");

    const duplicateDecimal=actor.args[0]==="."&&runtime.toBool(parent.get("decimal"));
    const declarations=new ASObject(runtime,null);
    declareIndexMICalculatorMethods(runtime.helpers,runtime.helpers.scope(context),runtime.helpers.wrap(declarations));
    const implementation=declarations.get(actor.method);
    if(!(implementation instanceof ASFunction))fail("METHOD_UNBOUND");
    const method=runtime.nat((receiver,args)=>{
      if(!isCurrent()||receiver!==parent||++calls!==1||args.length!==actor.args.length||
        args.some((arg,index)=>arg!==actor.args[index]))fail("INVOCATION_MISMATCH");
      if(!runtime.findScopeVar(context,"display")[0]){
        if(field.textValue!=="")fail("DISPLAY_MISMATCH");
        parent.set("display","0");
      }
      return runtime.callFn(implementation,parent,args);
    });

    // The original release does the lookup in this parent. The method exists
    // for that one body only, including when the source decimal guard skips it.
    parent.define(actor.method,method,{dontEnum:true});
    try {
      original(scope,target);
    } finally {
      if(parent.get(actor.method)!==method||!parent.delete(actor.method))fail("METHOD_NOT_RETIRED");
    }
    if(calls!==(duplicateDecimal?0:1))fail("CALL_NOT_OBSERVED");
  };

  try {
    release();
  } finally {
    scripts[actor.script]=original;
  }
  if(runtime.errors.length!==beforeErrors||runtime.missing.content.size!==beforeMissing.size||
    [...beforeMissing].some(([name,count])=>runtime.missing.content.get(name)!==count))fail("SOURCE_FAILURE");
  if(scriptRuns!==1||runtime.findScopeVar(context,actor.method)[0])fail("RELEASE_NOT_OBSERVED");
}

// Extracted declaration bodies from the hash-bound indexMI #1429 frame-1 prefix.
// The legacy calculator initializer, its transport and its global clips stay out.
function declareIndexMICalculatorMethods(
  h: Helpers,
  $: unknown,
  $$: {AddDigit?: unknown;DoOperator?: unknown},
): void {
  const {getVar,truthy,eq,add,fn,num,sub,mul,div}=h;
  $$.AddDigit = fn($, "AddDigit", ["digit"], ($, $$) => {
    let r1: any;
    const t0 = getVar($, "digit");
    r1 = t0;
    const t1 = r1;
    const t2 = getVar($, "clear");
    const t3 = !truthy(t2);
    if (!truthy(t3)) {
      $.clear = false;
      $.decimal = false;
      $.display = "0";
    }
    const t4 = getVar($, "display");
    const t5 = eq(t4, "0");
    const t6 = r1;
    const t7 = eq(t6, ".");
    const t8 = !truthy(t7);
    const t9 = (truthy(t5) && truthy(t8));
    const t10 = !truthy(t9);
    if (!truthy(t10)) {
      const t11 = r1;
      $.display = t11;
    } else {
      const t12 = getVar($, "display");
      const t13 = r1;
      const t14 = add(t12, t13);
      $.display = t14;
    }
  });
  $$.DoOperator = fn($, "DoOperator", ["newOper"], ($, $$) => {
    const t0 = getVar($, "operator");
    const t1 = eq(t0, "+");
    const t2 = !truthy(t1);
    if (!truthy(t2)) {
      const t3 = getVar($, "operand1");
      const t4 = num(t3);
      const t5 = getVar($, "display");
      const t6 = num(t5);
      const t7 = add(t4, t6);
      $.display = t7;
    }
    const t8 = getVar($, "operator");
    const t9 = eq(t8, "-");
    const t10 = !truthy(t9);
    if (!truthy(t10)) {
      const t11 = getVar($, "operand1");
      const t12 = getVar($, "display");
      const t13 = sub(t11, t12);
      $.display = t13;
    }
    const t14 = getVar($, "operator");
    const t15 = eq(t14, "*");
    const t16 = !truthy(t15);
    if (!truthy(t16)) {
      const t17 = getVar($, "operand1");
      const t18 = getVar($, "display");
      const t19 = mul(t17, t18);
      $.display = t19;
    }
    const t20 = getVar($, "operator");
    const t21 = eq(t20, "/");
    const t22 = !truthy(t21);
    if (!truthy(t22)) {
      const t23 = getVar($, "operand1");
      const t24 = getVar($, "display");
      const t25 = div(t23, t24);
      $.display = t25;
    }
    $.operator = "=";
    $.clear = true;
    $.decimal = false;
    const t26 = getVar($, "newOper");
    const t27 = eq(t26, null);
    const t28 = !truthy(t27);
    const t29 = !truthy(t28);
    if (!truthy(t29)) {
      const t30 = getVar($, "newOper");
      $.operator = t30;
      const t31 = getVar($, "display");
      $.operand1 = t31;
    }
  });
}

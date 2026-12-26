import {ButtonObj, MovieClip, type DisplayObject, type Runtime} from './display';
import type {HostCall} from './types';
import type {LessonHostRequest} from '../lesson-host-contract';
import {selectHostFeedback} from '../g678-advanced-manual/host-feedback-selector';

type Placement = Readonly<{id:number; depth:number; name:string; matrix:readonly number[]}>;
type Answer = Placement & Readonly<{ratio:number}>;
type Cue = Placement & Readonly<{tail:number}>;
type WrongAnswer = Placement & Readonly<{script:string; payload:readonly [string,string]}>;
type WrongCue = Cue & Readonly<{hold:number; popup:Placement; close:Placement; closeScript:string}>;
type Question = Readonly<{
  id:string; source:string; data:string; bytes:number; main:number; mainDepth:number; frames:number; held:number;
  blockContinueDuringFeedback?:true;
  selectedDepth:number; answers:readonly Answer[]; cues:readonly Cue[];
  wrongAnswers:readonly WrongAnswer[]; wrongCues:readonly WrongCue[];
}>;
type WrongAttempt = {role:WrongAnswer; tries:0|1};
type Pending = {main:MovieClip; actor:ButtonObj; tick:number; index:number; disableSeen:boolean; wrong?:WrongAttempt};
type Active = {main:MovieClip; clip:MovieClip; cue:Cue};
type ActiveWrong = {main:MovieClip; clip:MovieClip; cue:WrongCue; tries:0|1; closing:boolean};

const DISABLE='shell.disableQuizButton', RIGHT='shell.showRightFeed', WRONG='shell.showWrongFeed', ENABLE='shell.enableQuizButton';
const MAIN_MATRIX=[1,0,0,1,8248,5666];
const DAT_L04_P027_ANSWERS = [
  {name:'AnsBtn1',id:64,depth:81,ratio:60,matrix:[6.90431,0,0,1.19473,359,-2291]},
  {name:'AnsBtn2',id:65,depth:83,ratio:60,matrix:[8.26614,0,0,1.22063,346,-1367]},
  {name:'AnsBtn3',id:66,depth:85,ratio:60,matrix:[6.90431,0,0,1.19473,310,-304]},
  {name:'AnsBtn4',id:67,depth:87,ratio:60,matrix:[7.51797,0,0,1.19473,382,849]},
] as const;
const DAT_L04_P027_WRONG_TEXT = [
  'The sample is a random group of girls and boys. Try again.',
  'The sample is a random group of girls and boys.',
] as const;

const PROFILES:readonly Question[]=[
  {
    id:'shared-geo001-l01-p042',
    source:'8f81b9d33a6f0e2cdda4537604644e74c86fcd0c5aa1788e645c1c01bfc6f9a9',
    data:'6bd4e75e82a6e6038f4efc25718c1dd440ad87c3be76368dc9db3762abf86789',
    bytes:612157,main:378,mainDepth:3,frames:559,held:251,selectedDepth:113,
    answers:[
      {name:'AnsBtn1',id:373,depth:107,ratio:250,matrix:[5.22859,0,0,1.17758,-6849,2195]},
      {name:'AnsBtn2',id:374,depth:113,ratio:250,matrix:[5.19661,0,0,1.17758,-6849,3155]},
      {name:'AnsBtn3',id:373,depth:111,ratio:250,matrix:[5.29253,0,0,1.17758,-649,2275]},
      // The original named lookup resolves #337 despite the later duplicate
      // placements. It remains the same structural child while paint-hidden.
      {name:'AnsBtn4',id:337,depth:11,ratio:5,matrix:[2.75026,0,0,0.55557,-4087,-3867]},
    ],
    wrongAnswers:[
      {id:373,depth:107,name:"AnsBtn1",matrix:[5.22859,0,0,1.17758,-6849,2195],script:"button373_release",payload:["Place the cross mark or hole located in the center of the straight edge of the protractor at the vertex of the angle. Now align the protractor so that the zero mark on either end of the protractor lines up with one of the sides of the angle.","B is correct: the angle measures 60 degrees."]},
      {id:373,depth:111,name:"AnsBtn3",matrix:[5.29253,0,0,1.17758,-649,2275],script:"button373_release",payload:["Place the cross mark or hole located in the center of the straight edge of the protractor at the vertex of the angle. Now align the protractor so that the zero mark on either end of the protractor lines up with one of the sides of the angle.","B is correct: the angle measures 60 degrees."]},
      {id:373,depth:109,name:"AnsBtn4",matrix:[5.54837,0,0,1.17758,-649,3195],script:"button373_release",payload:["Place the cross mark or hole located in the center of the straight edge of the protractor at the vertex of the angle. Now align the protractor so that the zero mark on either end of the protractor lines up with one of the sides of the angle.","B is correct: the angle measures 60 degrees."]},
    ],
    wrongCues:[
      {id:236,depth:276,name:"Mc_Wrong_Feed1",matrix:[1,0,0,1,-204,-422],hold:20,tail:28,
        popup:{id:233,depth:9,name:"Mc_Feed_Popup",matrix:[1,0,0,1,66,-1195]},
        close:{id:231,depth:1,name:"BtnClose",matrix:[1,0,0,1,6166,-936]},closeScript:"button231_release"},
      {id:223,depth:263,name:"Mc_Wrong_Feed2",matrix:[1.0441,0,0,1.0441,-209,-674],hold:23,tail:29,
        popup:{id:220,depth:12,name:"Mc_Feed_Popup",matrix:[1,0,0,1,-10,-1387]},
        close:{id:218,depth:1,name:"BtnClose",matrix:[1,0,0,1,6268,-982]},closeScript:"button218_release"},
      {id:209,depth:251,name:"Mc_Wrong_Feed3",matrix:[1,0,0,1,-204,-1490],hold:22,tail:31,
        popup:{id:205,depth:11,name:"Mc_Feed_Popup",matrix:[1,0,0,1,-32,-237]},
        close:{id:202,depth:1,name:"BtnClose",matrix:[1,0,0,1,6286,-936]},closeScript:"button202_release"},
    ],
    cues:[
      {name:'Mc_Right_Feed1',id:327,depth:309,tail:27,matrix:[1,0,0,1,-204,307]},
      {name:'Mc_Right_Feed2',id:262,depth:286,tail:31,matrix:[1,0,0,1,-214,107]},
      {name:'Mc_Right_Feed3',id:335,depth:318,tail:27,matrix:[1,0,0,1,-212,-533]},
      {name:'Mc_Right_Feed4',id:294,depth:297,tail:25,matrix:[1,0,0,1,-204,-1684]},
    ],
  },
  {
    id:'shared-geo001-l01-p044',
    source:'d3366da58ddbd2833bfeeb5ecb75293cd3ef49987c31248d6806cc774f7f3aef',
    data:'602af6a38355e981f5ff209c33e56e5819c05e77e68d96669d42c5bec40ae1d3',
    bytes:301103,main:368,mainDepth:3,frames:284,held:56,selectedDepth:167,
    answers:[
      {name:'AnsBtn1',id:352,depth:163,ratio:55,matrix:[5.01279,0,0,1.17758,-6849,2195]},
      {name:'AnsBtn2',id:355,depth:169,ratio:55,matrix:[5.19661,0,0,1.17758,-6849,3155]},
      {name:'AnsBtn3',id:354,depth:167,ratio:55,matrix:[5.63696,0,0,1.17758,-649,2275]},
      {name:'AnsBtn4',id:353,depth:165,ratio:55,matrix:[5.90945,0,0,1.17758,-649,3195]},
    ],
    wrongAnswers:[
      {id:352,depth:163,name:"AnsBtn1",matrix:[5.01279,0,0,1.17758,-6849,2195],script:"button352_release",payload:["Right angles make square corners and measure 90 degrees.","C is correct: this is an obtuse angle."]},
      {id:355,depth:169,name:"AnsBtn2",matrix:[5.19661,0,0,1.17758,-6849,3155],script:"button355_release",payload:["Acute angles are less than right angles and measure between 0 and 90 degrees.","C is correct: this is an obtuse angle."]},
      {id:353,depth:165,name:"AnsBtn4",matrix:[5.90945,0,0,1.17758,-649,3195],script:"button353_release",payload:["Straight angles measure 180 degrees and are the same as straight lines.","C is correct: this is an obtuse angle."]},
    ],
    wrongCues:[
      {id:205,depth:241,name:"Mc_Wrong_Feed1",matrix:[1,0,0,1,-241,-446],hold:20,tail:28,
        popup:{id:202,depth:9,name:"Mc_Feed_Popup",matrix:[1,0,0,1,66,-1195]},
        close:{id:200,depth:1,name:"BtnClose",matrix:[1,0,0,1,5086,-996]},closeScript:"button200_release"},
      {id:192,depth:228,name:"Mc_Wrong_Feed2",matrix:[1.0441,0,0,1.0441,-246,-698],hold:23,tail:29,
        popup:{id:189,depth:12,name:"Mc_Feed_Popup",matrix:[1,0,0,1,-10,-1387]},
        close:{id:187,depth:1,name:"BtnClose",matrix:[1,0,0,1,5086,-982]},closeScript:"button187_release"},
      {id:178,depth:216,name:"Mc_Wrong_Feed3",matrix:[1,0,0,1,-241,-1514],hold:22,tail:31,
        popup:{id:174,depth:11,name:"Mc_Feed_Popup",matrix:[1,0,0,1,-32,-237]},
        close:{id:171,depth:1,name:"BtnClose",matrix:[1,0,0,1,5086,-996]},closeScript:"button171_release"},
    ],
    cues:[
      {name:'Mc_Right_Feed1',id:286,depth:314,tail:27,matrix:[1,0,0,1,-241,314]},
      {name:'Mc_Right_Feed2',id:252,depth:308,tail:28,matrix:[1,0,0,1,-251,174]},
      {name:'Mc_Right_Feed3',id:219,depth:251,tail:32,matrix:[1,0,0,1,-241,-477]},
      {name:'Mc_Right_Feed4',id:239,depth:290,tail:33,matrix:[1,0,0,1,-242,-817]},
    ],
  },
  {
    id:'shared-dat001-l04-p027',
    source:'b505674bd52143bfb5b424b58a18523d4b21358bb886e4968941e48ade19efe5',
    data:'2e14ed7d6971de780d92c689ee4d50077ad54f016daeed05c059690c3174a95d',
    bytes:440798,main:255,mainDepth:2,frames:243,held:61,selectedDepth:87,
    blockContinueDuringFeedback:true,
    answers:DAT_L04_P027_ANSWERS,
    wrongAnswers:[
      {...DAT_L04_P027_ANSWERS[0],script:'button64_release',payload:DAT_L04_P027_WRONG_TEXT},
      {...DAT_L04_P027_ANSWERS[1],script:'button65_release',payload:DAT_L04_P027_WRONG_TEXT},
      {...DAT_L04_P027_ANSWERS[2],script:'button66_release',payload:DAT_L04_P027_WRONG_TEXT},
    ],
    wrongCues:[
      {id:118,depth:119,name:'Mc_Wrong_Feed1',matrix:[1,0,0,1,-221,-76],hold:21,tail:28,
        popup:{id:114,depth:10,name:'Mc_Feed_Popup',matrix:[1,0,0,1,26,-2315]},
        close:{id:112,depth:1,name:'BtnClose',matrix:[1,0,0,1,5086,-996]},closeScript:'button112_release'},
      {id:103,depth:113,name:'Mc_Wrong_Feed2',matrix:[1,0,0,1,-221,-262],hold:20,tail:29,
        popup:{id:102,depth:4,name:'Mc_Feed_Popup',matrix:[1,0,0,1,-34,-2115]},
        close:{id:99,depth:1,name:'BtnClose',matrix:[1,0,0,1,5086,-996]},closeScript:'button99_release'},
      {id:149,depth:130,name:'Mc_Wrong_Feed3',matrix:[1,0,0,1,-209,-454],hold:22,tail:28,
        popup:{id:140,depth:9,name:'Mc_Feed_Popup',matrix:[0.96771,0,0,0.96771,17,-2279]},
        close:{id:138,depth:1,name:'BtnClose',matrix:[1,0,0,1,5086,-990]},closeScript:'button138_release'},
    ],
    cues:[
      {name:'Mc_Right_Feed1',id:240,depth:163,tail:27,matrix:[1,0,0,1,-221,324]},
      {name:'Mc_Right_Feed2',id:175,depth:140,tail:31,matrix:[1,0,0,1,-231,124]},
      {name:'Mc_Right_Feed3',id:248,depth:172,tail:27,matrix:[1,0,0,1,-229,-516]},
      {name:'Mc_Right_Feed4',id:207,depth:151,tail:25,matrix:[1,0,0,1,-221,-1667]},
    ],
  },
];

function matchesMatrix(object:DisplayObject,[a,b,c,d,tx,ty]:readonly number[],moved=false):boolean {
  const m=object.m;
  return m.a===a&&m.b===b&&m.c===c&&m.d===d&&m.ty===ty&&(m.tx===tx||(moved&&m.tx===100));
}

function exactPlacement(main:MovieClip,spec:Placement):DisplayObject|undefined {
  const object=main.children.get(spec.depth);
  return object&&!object.removed&&object.rt===main.rt&&object.parentClip===main&&object.charId===spec.id&&
    object.name===spec.name&&object.def===main.rtx.page.dictionary[spec.id]?object:undefined;
}

function exactChild(main:MovieClip,spec:Placement):DisplayObject|undefined {
  const object=exactPlacement(main,spec);
  return object&&main.childByName(spec.name)===object?object:undefined;
}

function exactRelease(button:ButtonObj,script:string):boolean {
  const conditions=button.def.conds;
  return conditions?.length===1&&conditions[0].b0===8&&conditions[0].b1===0&&conditions[0].script===script;
}

function answers(main:MovieClip,profile:Question):ButtonObj[]|null {
  const result:ButtonObj[]=[];
  for(const spec of profile.answers){
    const button=exactChild(main,spec);
    if(!(button instanceof ButtonObj)||button.ratio!==spec.ratio||!matchesMatrix(button,spec.matrix))return null;
    result.push(button);
  }
  return result;
}

function namedCue(main:MovieClip,spec:Cue,moved=false):MovieClip|null {
  const cue=exactChild(main,spec);
  return cue instanceof MovieClip&&cue.totalFrames===spec.tail&&matchesMatrix(cue,spec.matrix,moved)?cue:null;
}

function disable(buttons:readonly ButtonObj[]):void {
  for(const button of buttons){
    button.set('enabled',false);
    button.set('_visible',false);
  }
}

export function createTiQuizFeedback(id:string,sourceSha:string) {
  const profile=PROFILES.find(spec=>spec.id===id&&spec.source===sourceSha);
  if(!profile)return null;
  const exact:Question=profile;
  let runtime:Runtime|null=null;
  let pending:Pending|null=null;
  let active:Active|null=null;
  let activeWrong:ActiveWrong|null=null;
  const movedWrong=new Set<MovieClip>();

  function dispose():void {
    runtime=null;
    pending=null;
    active=null;
    activeWrong=null;
    movedWrong.clear();
  }

  function bind(candidate:Runtime,dataSha:string):boolean {
    dispose();
    const page=candidate.page;
    if(dataSha!==exact.data||page.placement.animationId!==exact.id||page.source.sha256!==exact.source||
      page.source.bytes!==exact.bytes||page.source.swfVersion!==6||page.root.frameCount!==10||page.root.labels.begin!==6||
      page.stage.width!==800||page.stage.height!==600||page.stage.fps!==12)return false;
    runtime=candidate;
    return true;
  }

  function board(candidate:Runtime):MovieClip|null {
    if(candidate!==runtime)return null;
    const root=candidate.page_,main=root?.children.get(exact.mainDepth);
    if(!root||root.removed||root.rt!==candidate||root.parentClip!==candidate.shell||candidate.shell.children.get(1)!==root||
       root.def!==candidate.page.root||root.frame!==6||root.playing)return null;
    return main instanceof MovieClip&&!main.removed&&main.ancestorsVisible()&&main.rt===candidate&&main.parentClip===root&&
      main.charId===exact.main&&main.name==='animation'&&main.def===candidate.page.dictionary[exact.main]&&
      main.ratio===5&&main.totalFrames===exact.frames&&matchesMatrix(main,MAIN_MATRIX)?main:null;
  }

  function question(candidate:Runtime):MovieClip|null {
    const main=board(candidate);
    const quiz=candidate.Global.props.get(candidate.Global.k('quizSection'));
    return main?.frame===exact.held&&!main.playing&&quiz&&!quiz.getter&&quiz.v===true?main:null;
  }

  function tryCount(candidate:Runtime):0|1|null {
    const slot=candidate.Global.props.get(candidate.Global.k('quizTryCount'));
    return slot&&!slot.getter&&(slot.v===0||slot.v===1)?slot.v:null;
  }

  function wrongAnswer(candidate:Runtime,main:MovieClip,actor:ButtonObj):WrongAttempt|null {
    const tries=tryCount(candidate);
    if(tries===null)return null;
    // In P042 the fourth authored answer and one glossary control share
    // AnsBtn4. Eligibility is the button's exact placement; locking still
    // uses the first name lookup exactly as in the original IndexMI.
    const role=exact.wrongAnswers.find(spec=>exactPlacement(main,spec)===actor);
    return role&&matchesMatrix(actor,role.matrix)&&exactRelease(actor,role.script)?{role,tries}:null;
  }

  function wrongCue(main:MovieClip,cue:WrongCue):MovieClip|null {
    const clip=namedCue(main,cue,true);
    return clip&&(matchesMatrix(clip,cue.matrix)||movedWrong.has(clip))?clip:null;
  }

  function closeButton(candidate:Runtime,main:MovieClip):ButtonObj|null {
    const state=activeWrong;
    if(!state||state.closing||state.main!==main||state.tries!==tryCount(candidate)||
      namedCue(main,state.cue,true)!==state.clip||state.clip.frame!==state.cue.hold||state.clip.playing)return null;
    const popup=exactChild(state.clip,state.cue.popup);
    if(!(popup instanceof MovieClip)||!matchesMatrix(popup,state.cue.popup.matrix)||!popup.ancestorsVisible())return null;
    const close=exactChild(popup,state.cue.close);
    return close instanceof ButtonObj&&matchesMatrix(close,state.cue.close.matrix)&&
      exactRelease(close,state.cue.closeScript)?close:null;
  }

  function ownsAnswer(candidate:Runtime,actor:DisplayObject,point:readonly[number,number]):boolean {
    const main=question(candidate);
    if(!(actor instanceof ButtonObj)||!main||active||
      !candidate.isClickable(actor)||candidate.topClickableAt(...point)!==actor)return false;
    if(activeWrong)return closeButton(candidate,main)===actor;
    const current=answers(main,exact);
    return !!current&&((actor.depth===exact.selectedDepth&&current.includes(actor))||!!wrongAnswer(candidate,main,actor));
  }

  function releaseAnswer(candidate:Runtime,actor:DisplayObject,point:readonly[number,number],invoke:()=>void):boolean {
    if(pending||!(actor instanceof ButtonObj)||!candidate.mouse.down||candidate.pressed!==actor||candidate.focus!==actor||
      !ownsAnswer(candidate,actor,point))return false;
    const main=question(candidate);
    if(!main)return false;
    if(activeWrong){
      const state=activeWrong;
      if(closeButton(candidate,main)!==actor)return false;
      invoke();
      if(activeWrong===state&&namedCue(main,state.cue,true)===state.clip&&
        state.clip.frame===state.cue.hold+1&&state.clip.playing)state.closing=true;
      return true;
    }
    const wrong=wrongAnswer(candidate,main,actor);
    const wrongReady=wrong&&exact.wrongCues.every(spec=>{
      const cue=wrongCue(main,spec);
      return cue?.frame===1&&!cue.playing;
    });
    const rightReady=!wrong&&exact.cues.every(spec=>{
      const cue=namedCue(main,spec);
      return cue?.frame===1&&!cue.playing;
    });
    if(!answers(main,exact)||(!wrongReady&&!rightReady))return false;
    pending={main,actor,tick:candidate.tickCount,index:candidate.hostLog.length,disableSeen:false,...(wrong&&{wrong})};
    try{invoke();}
    finally{pending=null;}
    return true;
  }

  function handle(candidate:Runtime,call:HostCall):LessonHostRequest|null|undefined {
    if(candidate!==runtime||call.args.length||call.tick!==candidate.tickCount)return undefined;
    if(call.kind!==DISABLE&&call.kind!==RIGHT&&call.kind!==WRONG&&call.kind!==ENABLE)return undefined;
    const main=question(candidate);
    if(!main)return undefined;
    if(active&&call.kind===DISABLE&&active.main===main&&namedCue(main,active.cue,true)===active.clip&&
      active.clip.frame===active.cue.tail&&!active.clip.playing){
      const current=answers(main,exact);
      if(current)disable(current);
      return null;
    }
    if(activeWrong&&call.kind===ENABLE&&activeWrong.closing&&activeWrong.main===main&&
      namedCue(main,activeWrong.cue,true)===activeWrong.clip&&activeWrong.clip.frame===activeWrong.cue.tail&&
      !activeWrong.clip.playing&&tryCount(candidate)===activeWrong.tries){
      const current=answers(main,exact);
      if(!current)return undefined;
      for(const button of current){
        button.set('enabled',true);
        button.set('_visible',true);
      }
      return null;
    }
    if(active||activeWrong||!pending||pending.main!==main||pending.tick!==call.tick||candidate.mouse.down||
      candidate.pressed!==null||candidate.focus!==pending.actor)return undefined;
    if(call.kind===DISABLE){
      pending.disableSeen=candidate.hostLog.length===pending.index+1;
      return pending.disableSeen?null:undefined;
    }
    const wrong=pending.wrong;
    if(call.kind!==(wrong?WRONG:RIGHT)||!pending.disableSeen||candidate.hostLog.length!==pending.index+2)return undefined;
    if(wrong){
      const text=candidate.Global.props.get(candidate.Global.k('WrongFeed'));
      if(!text||text.getter||tryCount(candidate)!==wrong.tries||text.v!==wrong.role.payload[wrong.tries])return undefined;
    }
    const current=answers(main,exact),volume=candidate.Global.props.get(candidate.Global.k('VolLevel'));
    const sound=candidate.Global.props.get(candidate.Global.k('gSound'));
    if(!current||!volume||volume.getter||typeof volume.v!=='number'||!Number.isFinite(volume.v)||
      !sound||sound.getter||!sound.v)return undefined;
    if(wrong){
      const choice=selectHostFeedback('wrong',Math.floor(candidate.random()*3));
      const cue=exact.wrongCues[choice.branchIndex-1],clip=cue&&wrongCue(main,cue);
      if(!clip||cue.name!==choice.instanceName||clip.frame!==1||clip.playing)return undefined;
      disable(current);
      activeWrong={main,clip,cue,tries:wrong.tries,closing:false};
      candidate.shell.set('intMc_Name',choice.branchIndex);
      clip.set('_visible',true);
      clip.gotoCmd(2,true);
      clip.set('_x',5);
      movedWrong.add(clip);
      candidate.callMethod(sound.v,'setVolume',[volume.v],null);
      return {type:'record-practice-feedback',interactionId:exact.id,outcome:'incorrect',
        branchIndex:choice.branchIndex,branchCount:choice.cardinality};
    }
    const choice=selectHostFeedback('right',Math.floor(candidate.random()*4));
    const spec=exact.cues[choice.branchIndex-1],clip=spec&&namedCue(main,spec);
    if(!clip||spec.name!==choice.instanceName||clip.frame!==1||clip.playing)return undefined;
    disable(current);
    active={main,clip,cue:spec};
    candidate.shell.set('intMc_Name',choice.branchIndex);
    clip.set('_visible',true);
    clip.gotoCmd(2,true);
    clip.set('_x',5);
    candidate.callMethod(sound.v,'setVolume',[volume.v],null);
    return {type:'record-practice-feedback',interactionId:exact.id,outcome:'correct',
      branchIndex:choice.branchIndex,branchCount:choice.cardinality};
  }

  function afterSourceUpdate(candidate:Runtime):void {
    if(candidate!==runtime)return;
    if(activeWrong){
      const {main,clip,cue}=activeWrong;
      if(board(candidate)!==main||namedCue(main,cue,true)!==clip||(clip.frame===1&&!clip.playing))activeWrong=null;
    }
    if(!active)return;
    const {main,clip,cue}=active;
    if(board(candidate)!==main||namedCue(main,cue,true)!==clip||(clip.frame===1&&!clip.playing))active=null;
  }

  // The authored feedback owns the hold until its Close or terminal action.
  function blocksShellContinue():boolean {
    return exact.blockContinueDuringFeedback===true && Boolean(active||activeWrong);
  }

  return {bind,ownsAnswer,releaseAnswer,handle,afterSourceUpdate,blocksShellContinue,dispose};
}

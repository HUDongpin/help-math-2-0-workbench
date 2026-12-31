// Two separate learners follow different 4-04 links. All six examples on
// each source path play in full, with no learner state or playback edits.
// The dedicated full walks cover narration of questions and retests.
import assert from 'node:assert/strict';
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {parseArgs} from 'node:util';
import {openRun,pilot,key,digest} from './browser-observe.mjs';
import {exploreDecimalGrids} from './browser-decimal-grids.mjs';
import {exploreDecimalLines} from './browser-decimal-lines.mjs';
import {exploreDecimalColumns} from './browser-decimal-columns.mjs';
import {exploreProducts} from './browser-products.mjs';

const {values:{origin,lang,out}}=parseArgs({options:{
  origin:{type:'string'},lang:{type:'string'},out:{type:'string'},
}});
assert(origin && out && ['en','es'].includes(lang));
const L=lang==='es'?1:0;
const stamp=()=>new Date().toISOString();
const script=digest(readFileSync(import.meta.filename));
const selectors={decimals4:'[data-continue-404]',products4:'[data-galaxy-to-404]'};
const expected={
  decimals4:['4.2E','4.2G','4.3G','4.2H','4.2F','4.4A'],
  products4:['4.4B','4.4C','4.4D','4.4E','4.4F','4.4H'],
};
const decimalFields={'4.2E':[1],'4.2G':[1],'4.3G':[0,1],'4.2H':[0,1,2],'4.2F':[3,4,5],'4.4A':[0,1]};
const topic=id=>pilot.topics.find(t=>t.id===id);
const target=topic('patterns4');
const targetCodes=['4.5A','4.5B'];
assert.deepEqual(target.steps.map(s=>s.codes[0]),targetCodes);
const report={origin,lang,revision:pilot.revision,script,started:stamp(),paths:[],issues:[],passed:false};

async function walk(result,run){
  const {page,get,click,visible,next,note,view,sound,snap,studio}=run;
  const {id,route}=result;
  const source=topic(id),codes=expected[id];
  const decimals=id==='decimals4';
  const galaxy='[data-texas-galaxy="'+id+'"]', patterns='[data-texas-galaxy=patterns4]';
  const finish='[data-texas-finished="'+id+'"]';
  const stats=path=>'[data-teacher-stats="'+path+'"]';
  const earned=()=>get('[data-planet][data-status=earned]').evaluateAll(els=>els.map(el=>el.dataset.planet));
  const pass=message=>{
    note('launch-404',{id,message});
    result.checks.push(message);
    console.log(lang,id,message);
  };
  async function capture(name,selector){
    await view(name);
    const node=get(selector);
    await node.evaluate(async element=>{
      await document.fonts.ready;
      element.scrollIntoView({block:'center',behavior:'instant'});
    });
    await page.waitForTimeout(200);
    const geometry=await node.evaluate(element=>{
      const r=element.getBoundingClientRect();
      const exposed=[.03,.2,.5,.8,.96].every(y=>[.1,.5,.9].every(x=>
        element.contains(document.elementFromPoint(r.left+x*r.width,r.top+y*r.height))));
      return {exposed,rect:r.toJSON(),height:innerHeight,width:innerWidth};
    });
    assert(geometry.exposed && geometry.rect.top>=-1 && geometry.rect.bottom<=geometry.height+1,
      name+' obstructed '+JSON.stringify(geometry));
    result.images[name]=await snap(name,selector);
    note('capture-bounds',{name,...geometry});
  }
  async function at(path,step,kind,entry=step){
    await visible('[data-texas-lesson="'+path+'"] [data-texas-stage="'+step.codes[0]+
      '"][data-activity="'+kind+'"][data-texas-id="'+entry.id+'"]');
    assert.equal(await get('[data-pilot-revision]').getAttribute('data-pilot-revision'),pilot.revision);
    assert.equal(await get('html').getAttribute('lang'),lang);
    assert.equal(await get('[data-texas-audio]').getAttribute('data-texas-audio'),pilot.tracks[entry.clip[L]].sha256);
    assert(await get(next).isDisabled());
  }
  async function emptyTeacher(path){
    const steps=topic(path).steps;
    await visible(stats(path));
    await visible('[data-assignment="'+id+'"]');
    assert.equal(await get('[data-stat=steps]').innerText(),'0/'+steps.length);
    assert.equal(await get('[data-stat=solved]').innerText(),'0/'+steps.reduce((n,s)=>n+s.questions.length,0));
    assert.equal(await get('[data-retest-submitted]').innerText(),'0/'+steps.length);
    assert.equal(await get('[data-construction-sketch],[data-learner-answers],[data-learner-hint],[data-first-reason]').count(),0);
  }
  async function checkTarget(){
    await visible(patterns);
    assert.deepEqual(await earned(),[]);
    await visible('[data-galaxy-topic="'+id+'"][data-assigned=true]');
    await visible('[data-planet="4.5A"][data-status=current]');
    await visible('[data-planet="4.5B"][data-status=next]');
    assert.equal(await get('[data-planet]').count(),2);
    await visible('[data-galaxy-detail="4.5A"] [data-galaxy-retest=open]');
  }
  async function checkLocked(){
    await at(target.id,target.steps[0],'lab');
    await visible('[data-patterns-lab="4.5A"][data-lab-beat="0"][data-lab-complete=false]');
    await visible('[data-texas-stage="4.5A"][data-texas-complete=false]');
    await visible('[data-strip-model][data-group-count="0"]');
    assert.equal(await get('[data-texas-cue]').innerText(),target.steps[0].cues[0][L]);
    assert.equal(await get('[data-construction-sketch],[data-submit-retest],[data-choice]').count(),0);
    const audio=await get('[data-texas-audio]').evaluate(el=>({paused:el.paused,time:el.currentTime}));
    assert(audio.paused && audio.time===0);
    return {code:'4.5A',entry:target.steps[0].id,uncredited:true,nextDisabled:true,...audio};
  }

  assert.deepEqual(source.steps.map(s=>s.codes[0]),codes);
  await page.goto(studio+'&pilot='+id);
  await visible('[data-assignment=none]');
  await click('[data-assign="'+id+'"]');await visible('[data-assignment="'+id+'"]');
  await click('[data-student-path]');await visible(galaxy);
  assert.deepEqual(await earned(),[]);
  assert.equal(await get('[data-galaxy-to-404]').count(),0);
  await visible('[data-planet="'+codes[0]+'"][data-status=current]');
  await click('[data-galaxy-start]');
  for(const step of source.steps){
    const code=step.codes[0],answers=key[code].practice+key[code].check;
    assert.equal(answers.length,4);assert.equal(step.questions.length,4);
    await at(id,step,'lab');
    const slug=id+'-'+code+'-model',seconds=await sound(step,{slug});
    assert(await get(next).isDisabled(),'Audio alone completed '+code);
    const clip=step.clip[L],track=pilot.tracks[clip];
    result.audio.push({slug,code,clip,seconds,track:track.sha256});
    const explore=!decimals?exploreProducts:code==='4.4A'?exploreDecimalColumns:
      ['4.3G','4.2H'].includes(code)?exploreDecimalLines:exploreDecimalGrids;
    const used=await explore(page,code,lang);
    assert(used.length>0);
    await visible('[data-texas-complete=true]');await visible(next+':enabled');
    let drawing=null;
    if(decimals){
      const model=get('[data-construction-sketch="'+code+'"]');
      drawing=await model.getAttribute('data-drawing');
      assert(drawing);
      assert.equal(await model.locator('button,input,[role=slider]').count(),0);
    }else if(code==='4.4H'){
      await visible('[data-product-first-reason="0"]');await visible('[data-product-correct-reason="1"]');
      result.remainder={firstReason:0,finalReason:1};
    }
    await click(next);
    for(const [i,q]of step.questions.entries()){
      await at(id,step,q.kind,q);
      const pick='ABC'.indexOf(answers[i]);assert(pick>=0);
      assert.equal(await get('[data-question-kind] legend').innerText(),q.prompt[L]);
      await click('[data-choice="'+pick+'"]');await visible('[data-feedback=correct]');
      assert.equal(await get('[data-choice][data-result=wrong]').count(),0);
      result.items.push([q.id,pick]);await click(next);
    }
    await at(id,step,'retest',step.retest);
    const values=key[code].retest,typed=[];
    assert.equal(await get('[data-retest-field]').count(),values.length);
    assert.equal(await get('[data-texas-hint],[data-review-prior]').count(),0);
    for(const [i,n]of values.entries()){
      const field=get('[data-retest-field="'+i+'"]');
      assert.equal(await field.inputValue(),'');assert(await get('[data-submit-retest]').isDisabled());
      const isDecimal=decimalFields[code]?.includes(i);
      const text=isDecimal?n.toFixed(2).replace('.',L?',':'.'):String(n);
      await field.fill(text);typed.push(text);
      assert.equal(await field.getAttribute('aria-invalid'),'false');
    }
    assert(await get('[data-submit-retest]').isEnabled() && await get(next).isDisabled());
    await click('[data-submit-retest]');await visible('[data-retest-result=match]');
    const stored=await get('[data-retest-field][readonly]').evaluateAll(fields=>fields.map(f=>Number(f.value.replaceAll(',',''))));
    assert.deepEqual(stored,values);
    if(decimals){
      assert.deepEqual(await get('[data-retest-field][readonly]').evaluateAll(fields=>fields.map(f=>f.value)),
        values.map((n,i)=>decimalFields[code].includes(i)?n.toFixed(2):String(n)));
      assert.equal(await get('[data-decimal-retest] :is(input,button,[role=slider])').count(),0);
    }
    const record={code,used,answers,values,typed,drawing,status:'match'};
    note('launch-step',record);result.steps.push(record);result.transfers.push([code,stored]);
    await click(next);
  }

  await visible(finish);
  for(const [attr,value]of [['steps','6/6'],['solved','24/24'],['first-try','24'],['retried','0']]){
    assert.equal(await get('[data-'+attr+']').innerText(),value);
  }
  await visible('[data-submissions="6"]');
  pass('All six models, 24 guided responses and six independent submissions completed');
  if(!decimals){
    await click('[data-back-galaxy]');await visible(galaxy);
    assert.deepEqual(await earned(),codes);
  }
  await visible(route+'[href*="pilot=patterns4"]');
  await capture('source-link',decimals?finish:galaxy);
  result.href=await get(route).getAttribute('href');
  await click(route);await checkTarget();
  result.patternStars=await earned();
  await capture('404-fresh',patterns);
  await click('[data-planet="4.5B"]');await visible('[data-galaxy-current]');
  assert.equal(await get('[data-galaxy-start]').count(),0);
  await click('[data-galaxy-current]');await checkTarget();
  await click('[data-galaxy-start]');result.entry=await checkLocked();
  await capture('4.5A-locked','[data-texas-stage]');
  await page.reload();await checkLocked();
  await click('[data-lesson-galaxy]');await checkTarget();
  pass('The live link opened 4-04 at zero stars, 4.5A had no credit and 4.5B stayed locked');
  await click('[data-galaxy-topic="'+id+'"]');await visible(galaxy);
  await page.reload();await visible(galaxy);
  result.sourceStars=await earned();assert.deepEqual(result.sourceStars,codes);
  await capture('source-retained',galaxy);
  pass('The original six stars survived the visit to 4-04 and a reload');

  await page.goto(studio+'&pilot=patterns4');await emptyTeacher(target.id);
  await capture('404-zero','[data-active-texas-topic=patterns4]');
  // Neither the other source path nor 4-01 (which owns 4.2A) is played.
  for(const untouched of [decimals?'products4':'decimals4','place4']){
    await click('[data-teacher-topic="'+untouched+'"]');await emptyTeacher(untouched);
    result.untouched.push(untouched);
  }
  await click('[data-teacher-topic="'+id+'"]');await visible(stats(id));
  await visible('[data-assignment="'+id+'"]');
  for(const [attr,value]of [['steps','6/6'],['solved','24/24'],['first','24'],['retry','0'],['hints','0']]){
    assert.equal(await get('[data-stat="'+attr+'"]').innerText(),value);
  }
  assert.equal(await get('[data-retest-submitted]').innerText(),'6/6');
  assert.equal(await get('[data-retest-pending]').innerText(),'6');
  for(const {code,values,drawing}of result.steps){
    const row='[data-teacher-step="'+code+'"]';
    await click(row+' summary');
    await visible(row+' [data-retest-response="'+values.join(',')+'"]');
    await visible(row+' [data-retest-match=true]');
    assert.deepEqual(await get(row+' [data-learner-value]').evaluateAll(cells=>cells.map(cell=>Number(cell.dataset.learnerValue))),values);
    if(drawing)await visible(row+' [data-construction-sketch="'+code+'"][data-drawing="'+drawing+'"]');
    if(code==='4.4H')await visible(row+' [data-first-reason="0"] [data-final-reason="1"]');
    if(code===codes.at(-1))await capture('last-retained',row);
    await click(row+' summary');
  }
  assert.equal(result.audio.length,6);assert.equal(result.items.length,24);assert.equal(result.transfers.length,6);
  assert.equal(new Set(result.items.map(([q])=>q)).size,24);
  assert.equal(Object.keys(result.images).length,6);
  pass('Teacher records retained the source work, with no progress assigned to the other paths');
  note('launch-404',{from:id,to:target.id,route,sourceStars:result.sourceStars,patternStars:result.patternStars});
}

mkdirSync(out,{recursive:true});
for(const [id,route]of Object.entries(selectors)){
  const folder=join(out,id);
  const result={id,from:id,to:'patterns4',route,lang,origin,revision:pilot.revision,script,started:stamp(),
    steps:[],items:[],transfers:[],audio:[],checks:[],images:{},untouched:[],issues:[],passed:false};
  report.paths.push(result);
  let run;
  try{
    run=await openRun({origin,lang,out:folder,width:1440,height:3100});
    result.issues=run.issues;
    await walk(result,run);assert.deepEqual(result.issues,[]);result.passed=true;
  }catch(error){
    result.error=String(error.stack??error);
    console.error(id,result.error);process.exitCode=1;
    if(run)await run.snap('failure').catch(()=>{});
  }finally{
    if(run)await run.browser.close();
    result.ended=stamp();report.issues.push(...result.issues);
    if(run)writeFileSync(join(folder,'summary.json'),JSON.stringify(result,null,2)+'\n',{flag:'wx'});
  }
}
report.passed=report.paths.length===2&&report.paths.every(result=>result.passed)&&report.issues.length===0;
report.ended=stamp();
writeFileSync(join(out,'summary.json'),JSON.stringify(report,null,2)+'\n',{flag:'wx'});

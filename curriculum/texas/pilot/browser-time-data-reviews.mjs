// Complete the five C2 steps and follow each of the eight review links
// from an unresolved check. No storage seeding, audio seeks or deep links
// to locked work. A single fresh profile follows the real 3-07 → 3-08 link.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {parseArgs} from 'node:util';
import {openRun,pilot,key,digest} from './browser-observe.mjs';
import {exploreAddition} from './browser-addition.mjs';
import {exploreMultiplication} from './browser-multiplication.mjs';
import {exploreTimeMeasures} from './browser-time-measures.mjs';
import {exploreCategoryGraphs} from './browser-category-graphs.mjs';

const {values:{origin,lang,out}}=parseArgs({options:{origin:{type:'string'},lang:{type:'string'},out:{type:'string'}}});
assert(['en','es'].includes(lang)&&origin&&out);
const run=await openRun({origin,lang,out,width:1366,height:1180});
const {page,get,click,visible,next,issues,note,snap,studio,browser,sound}=run;
const index=lang==='es'?1:0, other=index?'en':'es';
const report={origin,lang,revision:pilot.revision,script:digest(readFileSync(import.meta.filename)),started:new Date().toISOString(),
  steps:[],reviews:[],teacher:[],untouched:[],audio:[],transition:null,issues,passed:false};
const topics=['time3','charts3'].map(id=>pilot.topics.find(t=>t.id===id));
const expected=[
  ['3.7C','3.4A'],['3.7C','3.5A'],['3.7E','3.7D'],['3.7E','3.4E'],
  ['3.8A','3.4D'],['3.8B','3.8A'],['3.8B','3.4A'],['3.8B','3.4E'],
];
const alternatives={'3.7C':[9,25,9,30,40],'3.8A':[5,4,3,12,3]};
const all=pilot.topics.flatMap(t=>t.steps);
const source=code=>all.find(s=>s.codes.includes(code));
const links=s=>[...s.prerequisites,...(s.reviewLinks??[])];
const adapters={'3.4A':exploreAddition,'3.5A':exploreAddition,'3.4D':exploreMultiplication,'3.4E':exploreMultiplication,
  '3.7C':exploreTimeMeasures,'3.7D':exploreTimeMeasures,'3.7E':exploreTimeMeasures,
  '3.8A':exploreCategoryGraphs,'3.8B':exploreCategoryGraphs};
const stage='[data-texas-stage]',galaxy='[data-texas-galaxy]',submit='[data-submit-retest]';
const original={};
const earned=()=>get('[data-planet][data-status=earned]').evaluateAll(els=>els.map(el=>el.dataset.planet));
const inspect=async(topic,id,locale=lang)=>{
  await visible('html[lang="'+locale+'"] [data-texas-id="'+id+'"]');
  assert.equal(await get('[data-texas-lesson]').getAttribute('data-texas-lesson'),topic.id);
  assert.equal(await get('[data-pilot-revision]').getAttribute('data-pilot-revision'),pilot.revision);
};
async function listen(item,slug){
  assert(await get(next).isDisabled());
  const seconds=await sound(item,{slug});
  assert(await get(next).isDisabled(),'Audio alone completed '+slug);
  const track=pilot.tracks[item.clip[index]];
  report.audio.push({slug,seconds,track:track.sha256});
  return seconds;
}

// Repeat the two in-unit examples with distinct, correct-first constructions.
// The saved teacher model must retain the original first answer and order.
async function repeat(code){
  const ids=code==='3.7D'
    ? ['fill','capacity','weigh','weight','empty','stays-capacity']
    : ['vote-8','pet-dog','vote-7','pet-fish','vote-6','pet-dog','vote-5','pet-dog',
       'vote-4','pet-cat','vote-3','pet-fish','vote-2','pet-dog','vote-1','pet-cat',
       'cat=2','dog=4','fish=2','check-table','plus-cat','plus-dog','plus-dog','plus-fish','check-bars','reason-1'];
  for(const command of ids){
    assert(await get(next).isDisabled());
    const [id,value]=command.split('=');
    if(value===undefined)await click('[data-c2-action="'+id+'"]');
    else await get('[data-c2-input="'+id+'"]').fill(value);
  }
  const answer=code==='3.7D'?'1,1,2,2,1,1':'8,7,6,5,4,3,2,1,2,4,2,2,4,2,1,1';
  await visible('[data-construction-sketch="'+code+'"][data-drawing="'+answer+'"]');
  assert.notEqual(answer,original[code],code+' practice must differ from the original');
  return ids;
}
async function model(s,slug,same=false){
  const code=s.codes[0];
  const seconds=await listen(s,slug);
  const used=same?await repeat(code):await adapters[code](page,code,lang);
  await visible('[data-lab-complete=true]');await visible(next+':enabled');
  assert(used.length>0&&seconds>0);
  const shape=get('[data-construction-sketch="'+code+'"]');
  const drawing=await shape.count()?await shape.getAttribute('data-drawing'):null;
  note('solved-model',{code,slug,used,seconds,drawing});
  return {seconds,drawing};
}
async function hold(topic,q,wrong,locale=lang){
  await inspect(topic,q.id,locale);
  await visible('[data-choice="'+wrong+'"][data-result=wrong]:disabled');
  assert.equal(await get('[data-choice][data-result]').count(),1);
  const k=locale==='es'?1:0;
  assert((await get('[data-feedback=retry]').innerText()).includes(q.hint[k]));
  assert((await get(stage).innerText()).includes(q.prompt[k]));
  assert(await get(next).isDisabled());
  assert.equal(await get('[data-review-from]').count(),0);
}
async function review(topic,s,i,q,wrong,letters,prior){
  const code=s.codes[0],earlier=source(prior);assert(earlier);
  const same=earlier.unit===s.unit;
  const before=topic.steps.slice(0,i).map(x=>x.codes[0]);
  await hold(topic,q,wrong);
  await click('[data-review-prior="'+prior+'"]');
  await inspect(topic,earlier.id);
  await visible('[data-review-from="'+code+'"]');
  await visible('[data-activity=review]');
  assert(await get(next).isDisabled());
  await click('[data-texas-language]');await inspect(topic,earlier.id,other);
  await page.reload();await inspect(topic,earlier.id,other);
  await visible('[data-review-from="'+code+'"]');
  assert.equal(await get('[data-texas-cue]').innerText(),earlier.cues[0][1-index]);
  await click('[data-texas-language]');await inspect(topic,earlier.id);
  await visible('[data-review-from="'+code+'"]');
  const evidence=await model(earlier,code+'-revisit-'+prior,same);
  await snap(code+'-completed-'+prior,stage);
  await click(next);await hold(topic,q,wrong);
  await page.reload();await hold(topic,q,wrong);
  await snap(code+'-after-'+prior,stage);
  await click('[data-lesson-galaxy]');
  await visible('[data-texas-galaxy="'+topic.id+'"]');
  await visible('[data-planet="'+code+'"][data-status=current]');
  assert.deepEqual(await earned(),before);
  if(!same)await visible('[data-galaxy-support="'+prior+'"] [aria-label="'+(index?'Repasado':'Reviewed')+'"]');
  if(i+1<topic.steps.length){
    await click('[data-planet="'+topic.steps[i+1].codes[0]+'"]');
    await visible('[data-galaxy-current]');assert.equal(await get('[data-galaxy-start]').count(),0);
    await click('[data-galaxy-current]');await visible('[data-galaxy-detail="'+code+'"]');
  }
  await click('[data-galaxy-start]');await hold(topic,q,wrong);
  report.reviews.push({from:code,to:prior,unit:earlier.unit,question:q.id,letters,sameUnit:same,
    earned:before,languageRoundTrip:true,...evidence});
}

async function saved(parent,code,values){
  if(code==='3.7C'){
    const times=await get(parent+' [data-independent-clocks] [data-readback]').allTextContents();
    assert.deepEqual(times,['8:50','9:25','9:30']);
  }else if(code==='3.8A'){
    const bars=get(parent+' [data-independent-bars]');
    assert.equal(await bars.locator('input,button,[role=slider]').count(),0);
    assert.deepEqual(await bars.locator('[data-answer-bar]').evaluateAll(nodes=>nodes.map(n=>Number(n.dataset.votes))),values.slice(0,3));
    for(const [i,id]of ['apple','pear','orange'].entries()){
      const fraction=await bars.locator('[data-answer-bar="'+id+'"]').evaluate(el=>
        el.firstElementChild.getBoundingClientRect().width/el.getBoundingClientRect().width);
      assert(Math.abs(fraction-values[i]/12)<.02,'Bar did not preserve the submitted count for '+id);
    }
  }
}
async function independent(topic,s,letters){
  const code=s.codes[0],task=s.retest,values=alternatives[code]??key[code].retest;
  const status=Object.hasOwn(alternatives,code)?'review':'match';
  await inspect(topic,task.id);
  assert.equal(await get('[data-review-prior],[data-texas-hint],[data-retest-result]').count(),0);
  assert.equal(await get('[data-retest-field]').count(),values.length);
  assert(await get(submit).isDisabled());
  await listen(task,'independent-'+code);
  for(const [i,n]of values.entries()){
    const field=get('[data-retest-field="'+i+'"]');
    assert.equal(await field.inputValue(),'');
    assert(await get(submit).isDisabled());
    await field.fill(String(n));
  }
  assert(await get(next).isDisabled() && await get(submit).isEnabled());
  await click(submit);
  const verify=async(locale=lang)=>{
    await inspect(topic,task.id,locale);
    await visible('[data-retest-result="'+status+'"]');
    assert.equal(await get('[data-retest-field]:not([readonly]),[data-submit-retest],[data-retest-bar]').count(),0);
    assert.deepEqual(await get('[data-retest-field][readonly]').evaluateAll(fs=>fs.map(e=>Number(e.value))),values);
    await saved(stage,code,values);
  };
  await verify();
  if(status==='review'){
    assert.notDeepEqual(values,key[code].retest);
    await click('[data-texas-language]');await verify(other);
    await page.reload();await verify(other);
    await click('[data-texas-language]');await verify();
    await snap(code+'-saved-incorrect',stage);
  }
  report.steps.push({code,letters,values,status});
  console.log(lang,code,report.reviews.length,status);
  await click(next);
}
async function walk(topic){
  assert.deepEqual(await earned(),[]);
  await click('[data-galaxy-start]');
  for(const [i,s]of topic.steps.entries()){
    const code=s.codes[0],a=key[code];
    await inspect(topic,s.id);
    original[code]=(await model(s,'initial-'+code)).drawing;assert(original[code]);
    await click(next);
    let letters='';
    assert.equal(s.questions.length,4);
    for(const [j,q]of s.questions.entries()){
      await inspect(topic,q.id);
      await listen(q,code+'-question-'+(j+1));
      const correct='ABC'.indexOf((a.practice+a.check)[j]);assert(correct>=0);
      if(j===2){
        assert.equal(q.kind,'check');
        const wrong=(correct+1)%3;letters='ABC'[wrong]+'ABC'[correct];
        await click('[data-choice="'+wrong+'"]');await visible('[data-feedback=retry]');
        await click('[data-texas-hint]');await hold(topic,q,wrong);
        assert.deepEqual(await get('[data-review-prior]').evaluateAll(nodes=>nodes.map(el=>el.dataset.reviewPrior)),links(s));
        for(const prior of links(s))await review(topic,s,i,q,wrong,letters,prior);
        await hold(topic,q,wrong);
      }
      await click('[data-choice="'+correct+'"]');await visible('[data-feedback=correct]');await click(next);
    }
    await independent(topic,s,letters);
  }
  const count=topic.steps.length;
  await visible('[data-texas-finished="'+topic.id+'"]');
  assert.equal(await get('[data-solved]').innerText(),(4*count)+'/'+(4*count));
  assert.equal(await get('[data-retried]').innerText(),String(count));
  assert.equal(await get('[data-first-try]').innerText(),String(3*count));
  await click('[data-back-galaxy]');await visible('[data-texas-galaxy="'+topic.id+'"]');
  assert.deepEqual(await earned(),topic.steps.map(s=>s.codes[0]));
}

async function teacher(topic){
  const id=topic.id,stats='[data-teacher-stats="'+id+'"]',count=topic.steps.length;
  await page.goto(studio+'&pilot='+id);await visible(stats);
  await visible('[data-assignment="time3"]');
  for(const [field,expected]of Object.entries({steps:count+'/'+count,solved:(count*4)+'/'+(count*4),
    first:String(count*3),retry:String(count),hints:String(count)})){
    assert.equal(await get('[data-stat="'+field+'"]').innerText(),expected);
  }
  for(const s of topic.steps){
    const code=s.codes[0],row='[data-teacher-step="'+code+'"]',rec=report.steps.find(r=>r.code===code);
    await click(row+' summary');
    if(links(s).length)await visible(row+' [data-reviewed-priors="'+links(s).join(',')+'"]');
    else assert.equal(await get(row+' [data-reviewed-priors]').count(),0);
    const sketch=row+' [data-construction-sketch="'+code+'"][data-drawing="'+original[code]+'"]';
    await visible(sketch);
    assert.equal(await get(sketch+' :is(input,button,[role=slider])').count(),0);
    const otherModel=report.reviews.find(r=>r.sameUnit&&r.to===code);
    if(otherModel)assert.notEqual(otherModel.drawing,original[code]);
    const q=row+' [data-teacher-question="'+s.questions[2].id+'"]';
    assert.equal(await get(q+' [data-learner-answers]').getAttribute('data-learner-answers'),rec.letters);
    await visible(q+' [data-learner-hint][data-hint-at="1"]');
    const compare=rec.status==='review',decision=compare?'explain':'advance';
    await visible(row+' [data-retest-match="'+(!compare)+'"]');
    await visible(row+' [data-retest-response="'+rec.values.join(',')+'"]');
    await saved(row,code,rec.values);
    await visible(row+' [data-teacher-judgment=pending]');
    await click(row+' [data-judge="'+decision+'"]');await visible(row+' [data-teacher-judgment="'+decision+'"]');
    if(compare)await snap(code+'-teacher-incorrect',row);
    report.teacher.push({code,decision,links:links(s),original:original[code]});
    await click(row+' summary');
  }
  await page.reload();await visible(stats);
  assert.equal(await get('[data-teacher-judgment=advance]').count(),count-1);
  assert.equal(await get('[data-teacher-judgment=explain]').count(),1);
  assert.equal(await get('[data-retest-reviewed]').innerText(),String(count));
  for(const s of topic.steps){
    const code=s.codes[0],row='[data-teacher-step="'+code+'"]';
    assert.equal(await get(row+' [data-construction-sketch]').getAttribute('data-drawing'),original[code]);
  }
}

try{
  assert.deepEqual(topics.flatMap(t=>t.steps.flatMap(s=>links(s).map(prior=>[s.codes[0],prior]))),expected);
  await page.goto(studio+'&pilot=time3');
  await click('[data-assign=time3]');await visible('[data-assignment=time3]');
  await click('[data-student-path]');await visible('[data-texas-galaxy=time3]');
  await walk(topics[0]);
  const timeStars=await earned();
  await visible('[data-galaxy-to-308]');await snap('307-complete',galaxy);
  await click('[data-galaxy-to-308]');await visible('[data-texas-galaxy=charts3]');
  await visible('[data-planet="3.8A"][data-status=current]');
  await visible('[data-galaxy-topic=time3][data-assigned=true]');
  const before=await earned();assert.deepEqual(before,[]);
  await snap('308-fresh',galaxy);
  await walk(topics[1]);
  const chartsStars=await earned();
  await click('[data-galaxy-topic=time3]');await visible('[data-texas-galaxy=time3]');
  assert.deepEqual(await earned(),timeStars);
  report.transition={from:'time3',to:'charts3',timeStars,chartsBefore:before,chartsStars,assignment:'time3'};
  note('linked-units',report.transition);
  for(const topic of topics)await teacher(topic);
  for(const id of ['sums3','groups3']){
    const topic=pilot.topics.find(t=>t.id===id);
    await click('[data-teacher-topic="'+id+'"]');await visible('[data-teacher-stats="'+id+'"]');
    assert.equal(await get('[data-stat=steps]').innerText(),'0/'+topic.steps.length);
    assert.equal(await get('[data-stat=solved]').innerText(),'0/'+topic.steps.reduce((n,s)=>n+s.questions.length,0));
    assert.equal(await get('[data-retest-submitted]').innerText(),'0/'+topic.steps.length);
    assert.equal(await get('[data-learner-answers],[data-learner-hint],[data-reviewed-priors]').count(),0);
    report.untouched.push(id);
  }
  assert.deepEqual(report.reviews.map(r=>[r.from,r.to]),expected);
  assert.equal(report.reviews.filter(r=>r.sameUnit).length,2);
  assert.equal(report.reviews.filter(r=>!r.sameUnit).length,6);
  assert.equal(report.steps.length,5);assert.equal(report.teacher.length,5);
  assert.equal(report.audio.length,38);assert.deepEqual(issues,[]);
  report.passed=true;
}catch(e){report.error=e.stack;process.exitCode=1;console.error(e.stack);await snap('failure').catch(()=>{});}
finally{
  report.ended=new Date().toISOString();await browser.close();
  writeFileSync(join(out,'summary.json'),JSON.stringify(report,null,2)+'\n');
}

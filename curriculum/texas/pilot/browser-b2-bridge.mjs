// B2 uses the B1 review checks and plays each preceding step in the same profile.
// Exercise each cross-unit review in a new browser. Never seed learner data
// or use the learner application's answer key to choose a response.
import assert from 'node:assert/strict';
import {mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {parseArgs} from 'node:util';
import {openRun, pilot, key, digest} from './browser-observe.mjs';
import {exploreDivision} from './browser-division.mjs';
import {exploreMeasurement} from './browser-measurement.mjs';
import {exploreAddition} from './browser-addition.mjs';
import {exploreMultiplication} from './browser-multiplication.mjs';

const {values:{origin,lang,out}}=parseArgs({options:{
  origin:{type:'string'},lang:{type:'string'},out:{type:'string'},
}});
assert(origin && out && ['en','es'].includes(lang));
const L=lang==='es'?1:0, other=L?'en':'es';
const report={revision:pilot.revision,origin,lang,script:digest(readFileSync(import.meta.filename)),
  started:new Date().toISOString(),passed:false,issues:[],checks:[],paths:[]};
const cases=[
  {id:'divide3',code:'3.4H',priorTopic:'groups3',priorCode:'3.4D',prefix:[],wrongSubmission:[5],expected:[8]},
  {id:'measure3',code:'3.7B',priorTopic:'sums3',priorCode:'3.4A',prefix:['3.6A','3.6B'],wrongSubmission:[32,12],expected:[32,8]},
];
const explore={division:exploreDivision,measurement:exploreMeasurement,addition:exploreAddition,multiplication:exploreMultiplication};
const sketch='A1,D1,E3,B4', points='50,50 350,50 450,250 150,350';
const stage='[data-texas-stage]', galaxy='[data-texas-galaxy]', submit='[data-submit-retest]';
const stamp=()=>new Date().toISOString();
const topicFor=id=>pilot.topics.find(t=>t.id===id);
const total=t=>t.steps.reduce((n,s)=>n+s.questions.length,0);

async function exercise(result,run){
  const {id,code,priorTopic,priorCode,wrongSubmission}=result;
  const {page,get,click,visible,studio,snap,sound,note,next}=run;
  const topic=topicFor(id), source=topicFor(priorTopic);
  const before=result.prefix.length, prefix=topic.steps.slice(0,before);
  assert.deepEqual(prefix.map(s=>s.codes[0]),result.prefix);
  const main=topic.steps[before], prior=source.steps.find(s=>s.codes.includes(priorCode));
  const start=studio+'&pilot='+id, row='[data-teacher-step="'+code+'"]';
  const support='[data-galaxy-support="'+priorCode+'"]';
  const targetPlanet='[data-planet="'+code+'"]';
  const pass=message=>{result.checks.push(message);note('bridge',{code,priorCode,message});console.log(code,message);};
  const capture=async(name,selector=stage)=>{
    await run.view(name);
    result.images[name]=await snap(name,selector);
  };
  const at=async(step,kind,item=step,locale=lang)=>{
    await visible('html[lang="'+locale+'"] [data-texas-stage="'+step.codes[0]+'"][data-activity="'+kind+'"][data-texas-id="'+item.id+'"]');
    assert.equal(await get('[data-pilot-revision]').getAttribute('data-pilot-revision'),pilot.revision);
    assert.equal(await get('[data-texas-lesson]').getAttribute('data-texas-lesson'),id);
    if(kind==='review')await visible('[data-review-from="'+code+'"]');
  };
  const model=async(path,step,slug)=>{
    assert(await get(next).isDisabled());
    const seconds=await sound(step,{slug,exercise:true});
    assert(await get(next).isDisabled(),'Listening alone completed the activity');
    const used=await explore[path.lab](page,step.codes[0],lang);
    await visible('[data-texas-complete=true]');
    await get(next+':enabled').waitFor({state:'visible'});
    note('bridge-model',{slug,seconds,used,code:step.codes[0]});
  };
  const flagged=()=>visible(support+' [aria-label="'+(L?'Repasado':'Reviewed')+'"]');
  const choose=n=>click('[data-choice="'+n+'"]');
  const answer=key[code].practice+key[code].check;
  const interrupted=main.questions.findIndex(q=>q.kind==='check');
  const right='ABC'.indexOf(answer[interrupted]), wrong=(right+1)%3;
  const item=main.questions[interrupted];
  assert.equal(main.codes[0],code);
  assert.equal(answer.length,main.questions.length);
  assert(right>=0 && prior && main.retest && [...main.prerequisites,...(main.reviewLinks??[])].includes(priorCode));
  assert.deepEqual(key[code].retest,result.expected);
  assert.notDeepEqual(wrongSubmission,key[code].retest);
  assert.equal(wrongSubmission.length,main.retest.fields.length);
  const checkDrawing=async parent=>{
    const shape=parent+' [data-measure-sketch="'+sketch+'"]';
    await visible(shape);
    const polygon=shape+' polygon[data-measure-polygon]';
    await visible(polygon);
    assert.equal(await get(polygon).getAttribute('points'),points);
    assert.equal(await get(shape+' :is(button,input)').count(),0);
    note('saved-shape',{parent,sketch,points});
  };
  const stillOpen=async()=>{
    await at(main,'check',item);
    await visible('[data-choice="'+wrong+'"][data-result=wrong]:disabled');
    assert((await get('[data-feedback=retry]').innerText()).includes(item.hint[L]));
    assert(await get(next).isDisabled());
    assert.equal(await get('[data-choice][data-result]').count(),1);
  };

  await page.goto(start);
  await click('[data-assign="'+id+'"]');await visible('[data-assignment="'+id+'"]');
  await click('[data-student-path]');await visible('[data-texas-galaxy="'+id+'"]');
  assert.equal(await get('[data-planet][data-status=earned]').count(),0);
  if(before){
    await click('[data-galaxy-start]');
    for(const step of prefix){
      const c=step.codes[0], answers=key[c].practice+key[c].check, task=step.retest;
      assert.equal(answers.length,4);assert.equal(step.questions.length,4);
      await at(step,'lab');
      await model(topic,step,'prefix-'+c);
      if(c==='3.6B')await checkDrawing('[data-measurement-lab="3.6B"]');
      await click(next);
      for(const [i,q] of step.questions.entries()){
        await at(step,q.kind,q);assert(await get(next).isDisabled());
        await sound(q,{exercise:true,slug:'prefix-'+c+'-question-'+i});
        const n='ABC'.indexOf(answers[i]);
        assert(n>=0);
        await choose(n);await visible('[data-feedback=correct]');await click(next);
      }
      await at(step,'retest',task);
      assert(await get(submit).isDisabled() && await get(next).isDisabled());
      assert.equal(await get('[data-retest-field]').count(),key[c].retest.length);
      await sound(task,{exercise:true,slug:'prefix-'+c+'-independent'});
      for(const [i,n] of key[c].retest.entries()){
        const input=get('[data-retest-field="'+i+'"]');
        assert.equal(await input.inputValue(),'');
        await input.fill(String(n));
      }
      await click(submit);await visible('[data-retest-result=match]');
      assert.equal(await get('[data-retest-field][readonly]').count(),key[c].retest.length);
      note('earned-prefix',{code:c,answerCount:answers.length,values:key[c].retest});
      await click(next);
    }
    await at(main,'lab');
    await click('[data-lesson-galaxy]');await visible('[data-texas-galaxy="'+id+'"]');
    pass('Completed 3.6A and 3.6B in order with both independent checks and a four-vertex drawing');
  }
  const earned=()=>get('[data-planet][data-status=earned]').evaluateAll(stars=>stars.map(star=>star.dataset.planet));
  await visible(targetPlanet+'[data-status=current]');await visible(support);
  assert.deepEqual(await earned(),result.prefix);
  assert.equal(await get(support+' [aria-label]').count(),0);
  await click('[data-galaxy-start]');await at(main,'lab');
  await model(topic,main,'main');
  await click(next);
  for(const [j,q] of main.questions.entries()){
    await at(main,q.kind,q);
    assert(await get(next).isDisabled());
    if(j===interrupted){
      await choose(wrong);await visible('[data-feedback=retry]');
      await click('[data-texas-hint]');await stillOpen();await capture('interrupted-item');
      await click('[data-review-prior="'+priorCode+'"]');await at(prior,'review');
      await click('[data-texas-language]');await at(prior,'review',prior,other);
      await page.reload();await at(prior,'review',prior,other);
      assert.equal(await get('[data-texas-cue]').innerText(),prior.cues[0][1-L]);
      await click('[data-texas-language]');await at(prior,'review');
      await model(source,prior,'support');await capture('prior-complete');
      await click(next);await stillOpen();
      await page.reload();await stillOpen();await capture('returned-to-question');
      pass('Completed the other unit’s model and returned to the same unresolved question with its hint and wrong choice');

      await click('[data-lesson-galaxy]');await visible(targetPlanet+'[data-status=current]');await flagged();
      assert.deepEqual(await earned(),result.prefix);
      await capture('galaxy-reviewed',galaxy);
      await click('[data-planet="'+topic.steps[before+1].codes[0]+'"]');
      await visible('[data-galaxy-current]');assert.equal(await get('[data-galaxy-start]').count(),0);
      await click('[data-galaxy-topic="'+priorTopic+'"]');await visible('[data-texas-galaxy="'+priorTopic+'"]');
      assert.equal(await get('[data-planet][data-status=earned]').count(),0);
      await visible('[data-planet="'+source.steps[0].codes[0]+'"][data-status=current]');
      await click('[data-galaxy-topic="'+id+'"]');await flagged();
      await click('[data-galaxy-start]');await stillOpen();
      pass('Review left the '+before+' earned stars unchanged, kept the next step locked and gave no credit to the other unit');
    }
    await choose('ABC'.indexOf(answer[j]));await visible('[data-feedback=correct]');await click(next);
  }

  const field=i=>get('[data-retest-field="'+i+'"]');
  const read=()=>get('[data-retest-field]').evaluateAll(els=>els.map(el=>el.value));
  const independent=async(locale=lang)=>{
    await at(main,'retest',main.retest,locale);
    assert.equal(await get('[data-texas-hint],[data-review-prior]').count(),0);
  };
  await independent();
  assert.deepEqual(await read(),wrongSubmission.map(()=>''));
  assert(await get(submit).isDisabled() && await get(next).isDisabled());
  await field(0).fill(String(wrongSubmission[0]));
  const draftReady=wrongSubmission.length===1;
  assert.equal(await get(submit).isEnabled(),draftReady);
  assert(await get(next).isDisabled());
  await click('[data-lesson-galaxy]');await flagged();await click(support);await at(prior,'review');
  await click('[data-return-task]');await independent();
  await page.reload();await independent();
  assert.deepEqual(await read(),wrongSubmission.map((n,i)=>i?'':String(n)));
  assert.equal(await get(submit).isEnabled(),draftReady);
  assert(await get(next).isDisabled());
  assert.equal(await get('[data-retest-result],[data-retest-field][readonly]').count(),0);
  await capture('draft-restored');
  pass('The check began empty and the '+(draftReady?'complete':'partial')+' draft returned unsubmitted after review and reload');
  for(let j=1;j<wrongSubmission.length;j++)await field(j).fill(String(wrongSubmission[j]));
  await click(submit);
  const saved=async()=>{
    await visible('[data-retest-result=review]');
    assert.equal(await get('[data-retest-field]:not([readonly]),'+submit).count(),0);
    assert.deepEqual(await read(),wrongSubmission.map(String));
  };
  await saved();await capture('incorrect-independent');
  await sound(main.retest,{slug:'independent-replay',exercise:true});await saved();
  await click('[data-texas-language]');await independent(other);await page.reload();await independent(other);await saved();
  await click('[data-texas-language]');await independent();await saved();
  pass('One wrong submission remained readable and uneditable through Replay, language change and refresh');

  await page.goto(start);await visible('[data-teacher-stats="'+id+'"]');
  await click('[data-teacher-topic="'+priorTopic+'"]');await visible('[data-teacher-stats="'+priorTopic+'"]');
  assert.equal(await get('[data-stat=steps]').innerText(),'0/'+source.steps.length);
  assert.equal(await get('[data-stat=solved]').innerText(),'0/'+total(source));
  await click('[data-teacher-topic="'+id+'"]');await visible('[data-teacher-stats="'+id+'"]');
  await visible('[data-assignment="'+id+'"]');
  const solved=total({steps:[...prefix,main]});
  assert.equal(await get('[data-stat=steps]').innerText(),(before+1)+'/'+topic.steps.length);
  assert.equal(await get('[data-stat=solved]').innerText(),solved+'/'+total(topic));
  assert.equal(await get('[data-stat=first]').innerText(),String(solved-1));
  assert.equal(await get('[data-retest-submitted]').innerText(),(before+1)+'/'+topic.steps.length);
  if(before){
    await page.reload();await visible('[data-teacher-stats="'+id+'"]');
    for(const c of result.prefix){
      const selector='[data-teacher-step="'+c+'"][data-complete=true]';
      await click(selector+' summary');
      await visible(selector+' [data-retest-response="'+key[c].retest.join(',')+'"]');
      await visible(selector+' [data-retest-match=true]');
      if(c==='3.6B')await checkDrawing(selector);
      await click(selector+' summary');
    }
    result.sketch={code:'3.6B',pegs:sketch.split(','),points};
    pass('After reload the teacher saw both earlier results and the same read-only 3.6B quadrilateral');
  }
  assert.equal(await get('[data-stat=retry]').innerText(),'1');
  assert.equal(await get('[data-stat=hints]').innerText(),'1');
  const question=row+' [data-teacher-question="'+item.id+'"]';
  for(const decision of ['explain','reteach']){
    if(decision==='reteach')await page.goto(start);
    await click(row+' summary');
    await visible(row+' [data-reviewed-priors="'+priorCode+'"]');
    await visible(question+' [data-hint-at="1"]');
    await visible(question+' [data-learner-answers="'+'ABC'[wrong]+'ABC'[right]+'"]');
    await visible(row+' [data-retest-response="'+wrongSubmission.join(',')+'"]');
    await visible(row+' [data-retest-match=false]');
    await visible(row+' [data-teacher-judgment='+(decision==='explain'?'pending':'explain')+']');
    await click(row+' [data-judge='+decision+']');await visible(row+' [data-teacher-judgment='+decision+']');
    await capture('teacher-'+decision,row);
    await click('[data-student-path]');await visible('[data-texas-galaxy="'+id+'"]');
    assert.deepEqual(await earned(),[...result.prefix,code]);
    await click('[data-galaxy-follow-up="'+code+'"]');
    await visible('[data-galaxy-judgment='+decision+']');await flagged();
  }
  await capture('galaxy-reteach',galaxy);
  await click('[data-galaxy-review="'+code+'"]');await at(main,'lab');
  await capture('reopened-example');
  pass('Teacher saw the original attempts, requested an explanation, then reopened the correct example for reteaching');
}

mkdirSync(out,{recursive:true});
for(const scenario of cases){
  const result={...scenario,started:stamp(),images:{},checks:[],issues:[],passed:false};
  report.paths.push(result);
  let run;
  try{
    run=await openRun({origin,lang,out:join(out,result.id),width:1440,height:1360});
    result.issues=run.issues;
    await exercise(result,run);
    assert.deepEqual(result.issues,[]);
    assert.equal(Object.keys(result.images).length,10);
    result.passed=true;
  }catch(error){
    result.error=String(error.stack??error);
    console.error(result.id,result.error);
    if(run)await run.snap('failure').catch(()=>{});
    process.exitCode=1;
  }finally{
    if(run)await run.browser.close();
    result.ended=stamp();
    report.issues.push(...result.issues);
    report.checks.push(...result.checks.map(check=>result.id+' · '+check));
  }
}
report.passed=report.paths.every(result=>result.passed)&&report.issues.length===0;
report.ended=stamp();
writeFileSync(join(out,'summary.json'),JSON.stringify(report,null,2)+'\n',{flag:'wx'});

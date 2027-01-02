// B3 starts on the first step of each of the two new Grade 4 paths.
// Exercise each cross-unit review in a new browser. Never seed learner data
// or use the learner application's answer key to choose a response.
import assert from 'node:assert/strict';
import {mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {parseArgs} from 'node:util';
import {openRun, pilot, key, digest} from './browser-observe.mjs';
import {exploreProducts} from './browser-products.mjs';
import {exploreAngles} from './browser-angles.mjs';
import {explorePlaceValue} from './browser-place-value.mjs';
import {exploreMeasurement} from './browser-measurement.mjs';

const {values:{origin,lang,out}}=parseArgs({options:{
  origin:{type:'string'},lang:{type:'string'},out:{type:'string'},
}});
assert(origin && out && ['en','es'].includes(lang));
const L=lang==='es'?1:0, other=L?'en':'es';
const report={revision:pilot.revision,origin,lang,script:digest(readFileSync(import.meta.filename)),
  started:new Date().toISOString(),passed:false,issues:[],checks:[],paths:[]};
const cases=[
  {id:'products4',code:'4.4B',priorTopic:'place4',priorCode:'4.2A',prefix:[],
    wrongSubmission:[2070,20700,2000],expected:[2070,20700,20000]},
  {id:'angles4',code:'4.6A',priorTopic:'measure3',priorCode:'3.6A',prefix:[],
    wrongSubmission:[2,4,1],expected:[2,8,1]},
];
const explore={products:exploreProducts,angles:exploreAngles,'place-value':explorePlaceValue,measurement:exploreMeasurement};
const drawing=[2,1,2,3,5,1];
const display=new Intl.NumberFormat('en-US',{maximumFractionDigits:6});
const stage='[data-texas-stage]', galaxy='[data-texas-galaxy]', submit='[data-submit-retest]';
const stamp=()=>new Date().toISOString();
const topicFor=id=>pilot.topics.find(t=>t.id===id);
const total=t=>t.steps.reduce((n,s)=>n+s.questions.length,0);

async function exercise(result,run){
  const {id,code,priorTopic,priorCode,wrongSubmission}=result;
  const {page,get,click,visible,studio,snap,sound,note,next}=run;
  const topic=topicFor(id), source=topicFor(priorTopic);
  const main=topic.steps[0], prior=source.steps[0];
  assert.equal(main.codes[0],code);assert.equal(prior.codes[0],priorCode);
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
  assert.equal(interrupted,2);assert.equal(answer.length,4);assert.equal(main.questions.length,4);
  assert(right>=0 && main.retest && main.prerequisites.includes(priorCode));
  assert.deepEqual(key[code].retest,result.expected);
  assert.notDeepEqual(wrongSubmission,key[code].retest);
  assert.equal(wrongSubmission.length,main.retest.fields.length);
  const checkDrawing=async parent=>{
    const shape=parent+' [data-construction-sketch="4.6A"][data-drawing="'+drawing.join(',')+'"]';
    await visible(shape+' svg');
    assert.equal(await get(shape+' :is(button,input,select,textarea)').count(),0);
    assert.deepEqual(await get(shape+' [data-angle-row]').evaluateAll(rows=>rows.map(r=>r.dataset.angleRow)),['1','3']);
    assert.equal(await get(shape+' [data-angle-column="2"]').count(),1);
    const segment=get(shape+' [data-angle-segment]');
    assert.deepEqual(await segment.evaluate(line=>['x1','y1','x2','y2'].map(a=>Number(line.getAttribute(a)))),[225,80,225,240]);
    assert.equal(await get(shape+' [data-angle-ray]').count(),1);
    assert.equal(await get(shape+' [data-right-angle]').count(),1);
    note('saved-construction',{parent,code,drawing});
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
  const earned=()=>get('[data-planet][data-status=earned]').evaluateAll(stars=>stars.map(star=>star.dataset.planet));
  await visible(targetPlanet+'[data-status=current]');await visible(support);
  assert.deepEqual(await earned(),result.prefix);
  assert.equal(await get(support+' [aria-label]').count(),0);
  await click('[data-galaxy-start]');await at(main,'lab');
  await model(topic,main,'main');
  if(code==='4.6A')await checkDrawing('[data-angles-lab="4.6A"]');
  await click(next);
  for(const [j,q] of main.questions.entries()){
    await at(main,q.kind,q);
    assert(await get(next).isDisabled());
    await sound(q,{slug:'question-'+j,exercise:true});
    assert(await get(next).isDisabled(),'Listening alone completed a question');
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
      await click('[data-planet="'+topic.steps[1].codes[0]+'"]');
      await visible('[data-galaxy-current]');assert.equal(await get('[data-galaxy-start]').count(),0);
      await click('[data-galaxy-topic="'+priorTopic+'"]');await visible('[data-texas-galaxy="'+priorTopic+'"]');
      assert.equal(await get('[data-planet][data-status=earned]').count(),0);
      await visible('[data-planet="'+source.steps[0].codes[0]+'"][data-status=current]');
      await click('[data-galaxy-topic="'+id+'"]');await flagged();
      await click('[data-galaxy-start]');await stillOpen();
      pass('Review kept the next step locked and gave no completion credit to either unit');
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
  assert(await get(submit).isDisabled());
  assert(await get(next).isDisabled());
  await click('[data-lesson-galaxy]');await flagged();await click(support);await at(prior,'review');
  await click('[data-return-task]');await independent();
  await page.reload();await independent();
  assert.deepEqual(await read(),wrongSubmission.map((n,i)=>i?'':String(n)));
  assert(await get(submit).isDisabled());
  assert(await get(next).isDisabled());
  assert.equal(await get('[data-retest-result],[data-retest-field][readonly]').count(),0);
  await capture('draft-restored');
  pass('The check began empty and the partial draft returned unsubmitted after review and reload');
  for(let j=1;j<wrongSubmission.length;j++)await field(j).fill(String(wrongSubmission[j]));
  assert(await get(submit).isEnabled() && await get(next).isDisabled());
  await click(submit);
  const saved=async()=>{
    await visible('[data-retest-result=review]');
    assert.equal(await get('[data-retest-field]:not([readonly]),'+submit).count(),0);
    assert.deepEqual(await read(),wrongSubmission.map(n=>display.format(n)));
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
  const solved=main.questions.length;
  assert.equal(await get('[data-stat=steps]').innerText(),'1/'+topic.steps.length);
  assert.equal(await get('[data-stat=solved]').innerText(),solved+'/'+total(topic));
  assert.equal(await get('[data-stat=first]').innerText(),String(solved-1));
  assert.equal(await get('[data-retest-submitted]').innerText(),'1/'+topic.steps.length);
  if(code==='4.6A'){
    await page.reload();await visible('[data-teacher-stats="'+id+'"]');
    await click(row+' summary');
    await checkDrawing(row);
    await visible(row+' [data-retest-response="'+wrongSubmission.join(',')+'"]');
    await click(row+' summary');
    result.sketch={code,drawing};
    pass('After reload the teacher saw the same read-only parallel lines, segment, ray and right angle from 4.6A');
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
    if(code==='4.6A')await checkDrawing(row);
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
    run=await openRun({origin,lang,out:join(out,result.id),width:1440,height:1550});
    result.issues=run.issues;
    await exercise(result,run);
    assert.deepEqual(result.issues,[]);
    assert.equal(Object.keys(result.images).length,10);
    assert.equal(result.checks.length,result.code==='4.6A'?6:5);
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

// One isolated 4.2E → 3.4C intervention with the original ten evidence
// frames. A second, independent learner completes 4-01 and follows the
// actual 4-02 link. Neither profile is seeded or shares learner work.
import assert from 'node:assert/strict';
import {mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {parseArgs} from 'node:util';
import {openRun, pilot, key, digest} from './browser-observe.mjs';
import {explorePlaceValue} from './browser-place-value.mjs';
import {exploreDecimalGrids} from './browser-decimal-grids.mjs';
import {exploreAddition} from './browser-addition.mjs';

const {values:{origin,lang,out}}=parseArgs({options:{
  origin:{type:'string'},lang:{type:'string'},out:{type:'string'},
}});
assert(origin && out && ['en','es'].includes(lang));
const L=lang==='es'?1:0, other=L?'en':'es';
const report={revision:pilot.revision,origin,lang,script:digest(readFileSync(import.meta.filename)),
  started:new Date().toISOString(),passed:false,issues:[],checks:[],paths:[],transition:null};
const cases=[
  {id:'decimals4',code:'4.2E',priorTopic:'sums3',priorCode:'3.4C',prefix:[],
    wrongSubmission:[58,0.85],expected:[58,0.58]},
];
const explore={decimals:exploreDecimalGrids,addition:exploreAddition};
const drawings={'4.2E':[3,6,1073741823,63,0,0,0,1]};
const stage='[data-texas-stage]', galaxy='[data-texas-galaxy]', submit='[data-submit-retest]';
const stamp=()=>new Date().toISOString();
const topicFor=id=>pilot.topics.find(t=>t.id===id);
const total=t=>t.steps.reduce((n,s)=>n+s.questions.length,0);

async function exercise(result,run){
  const {id,code,priorTopic,priorCode,wrongSubmission}=result;
  const {page,get,click,visible,studio,snap,sound,note,next}=run;
  const topic=topicFor(id), source=topicFor(priorTopic);
  const main=topic.steps[0], prior=source.steps.find(s=>s.codes.includes(priorCode));
  const drawing=drawings[code], lab='[data-'+topic.lab+'-lab="'+code+'"]';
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
  assert(right>=0 && main.retest);
  assert.deepEqual(main.prerequisites,['4.2A','3.4C']);
  assert(main.prerequisites.includes(priorCode));
  assert.deepEqual(key[code].retest,result.expected);
  assert.notDeepEqual(wrongSubmission,key[code].retest);
  assert.equal(wrongSubmission.length,main.retest.fields.length);
  const verifyGrid=async(parent,count)=>{
    const svg=get(parent+' svg[data-hundred-grid=squares]');
    assert.equal(await svg.count(),1);
    const cells=await svg.locator('[data-grid-square]').evaluateAll(nodes=>nodes.map(cell=>[
      Number(cell.dataset.gridSquare),cell.x.baseVal.value,cell.y.baseVal.value,
      cell.width.baseVal.value,cell.height.baseVal.value,cell.dataset.filled==='true',
    ]));
    assert.equal(cells.length,100);
    for(const [i,cell]of cells.entries()){
      assert.deepEqual(cell,[i+1,30*(i%10),30*Math.floor(i/10),30,30,i<count],parent+' grid cell '+i);
    }
  };
  const retestGrid=async(parent,readOnly)=>{
    const grid=parent+' [data-retest-grid="0"][data-count="58"]';
    await visible(grid);await verifyGrid(grid,58);
    assert.equal(await get(grid+' [data-retest-cell]').count(),readOnly?0:100);
    if(readOnly)assert.equal(await get(grid+' :is(input,button,[role=slider])').count(),0);
  };
  const checkDrawing=async parent=>{
    const shape=parent+' [data-construction-sketch="'+code+'"][data-drawing="'+drawing.join(',')+'"]';
    const sketch=shape+' [data-c3-sketch="'+code+'"]';
    await visible(sketch);
    assert.equal(await get(shape+' :is(button,input,select,textarea,[role="slider"])').count(),0);
    await visible(sketch+' [data-first-explanation="0"]');
    await visible(sketch+' [data-final-explanation="1"]');
    assert.deepEqual(await get(sketch+' [data-coin-count]').evaluateAll(
      nodes=>nodes.map(node=>Number(node.dataset.coinCount))),[3,6]);
    assert.equal(await get(sketch+' [data-coin-value]').getAttribute('data-coin-value'),'36');
    await verifyGrid(sketch,36);
    note('saved-construction',{parent,code,drawing});
  };
  const stillOpen=async()=>{
    await at(main,'check',item);
    assert.equal(await get('[data-question-kind] legend').innerText(),item.prompt[L]);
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
  await checkDrawing(lab);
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
  await visible('[data-retest-grid="0"][data-count=blank]');
  await click('[data-retest-cell="0-58"]');
  assert.equal(await field(0).inputValue(),'58');
  await retestGrid(stage,false);
  assert(await get(submit).isDisabled());
  assert(await get(next).isDisabled());
  await click('[data-lesson-galaxy]');await flagged();await click(support);await at(prior,'review');
  await click('[data-return-task]');await independent();
  const draft=wrongSubmission.map((n,i)=>i?'':String(n));
  await click('[data-texas-language]');await independent(other);
  await page.reload();await independent(other);
  assert.deepEqual(await read(),draft);
  assert.equal(await get('[data-retest-field]').first().locator('..').locator('span').first().innerText(),
    main.retest.fields[0].label[1-L]);
  assert(await get(submit).isDisabled() && await get(next).isDisabled());
  await click('[data-texas-language]');await independent();
  await page.reload();await independent();
  assert.deepEqual(await read(),draft);
  assert(await get(submit).isDisabled());
  assert(await get(next).isDisabled());
  assert.equal(await get('[data-retest-result],[data-retest-field][readonly]').count(),0);
  await retestGrid(stage,false);
  await capture('draft-restored');
  pass('The partial independent draft survived review, translation and reload without being submitted');
  const amount=L?'0,85':'0.85';
  await field(1).fill(amount);
  assert.equal(await field(1).getAttribute('aria-invalid'),'false');
  assert.deepEqual(await read(),['58',amount]);
  assert(await get(submit).isEnabled() && await get(next).isDisabled());
  await click(submit);
  const saved=async()=>{
    await visible('[data-retest-result=review]');
    assert.equal(await get('[data-retest-field]:not([readonly]),'+submit).count(),0);
    assert.deepEqual(await read(),wrongSubmission.map(String));
    await retestGrid(stage,true);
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
  assert.equal(await get('[data-retest-submitted]').innerText(),'0/'+source.steps.length);
  assert.equal(await get('[data-learner-answers],[data-reviewed-priors],[data-learner-hint]').count(),0);
  await click('[data-teacher-topic="'+id+'"]');await visible('[data-teacher-stats="'+id+'"]');
  await visible('[data-assignment="'+id+'"]');
  const solved=main.questions.length;
  assert.equal(await get('[data-stat=steps]').innerText(),'1/'+topic.steps.length);
  assert.equal(await get('[data-stat=solved]').innerText(),solved+'/'+total(topic));
  assert.equal(await get('[data-stat=first]').innerText(),String(solved-1));
  assert.equal(await get('[data-retest-submitted]').innerText(),'1/'+topic.steps.length);
  {
    await page.reload();await visible('[data-teacher-stats="'+id+'"]');
    await click(row+' summary');
    await checkDrawing(row);
    await retestGrid(row,true);
    await visible(row+' [data-retest-response="'+wrongSubmission.join(',')+'"]');
    await click(row+' summary');
    result.sketch={code,drawing};
    pass('After reload the teacher saw the original read-only model and both the first and corrected explanations');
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
    await checkDrawing(row);
    await retestGrid(row,true);
    assert.deepEqual(await get(row+' [data-learner-value]').allInnerTexts(),['58','0.85']);
    assert((await get(row+' [data-retest-rubric]').innerText()).includes(main.retest.rubric[L]));
    await visible(row+' [data-teacher-judgment='+(decision==='explain'?'pending':'explain')+']');
    await click(row+' [data-judge='+decision+']');await visible(row+' [data-teacher-judgment='+decision+']');
    await get(row).evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
    await page.waitForTimeout(150);
    const exposed=await get(row).evaluate(el=>{
      const r=el.getBoundingClientRect();
      return r.top>=0&&r.bottom<=innerHeight+1&&[.03,.14,.5,.94].every(v=>
        [.04,.4,.9].every(u=>el.contains(document.elementFromPoint(r.left+r.width*u,r.top+r.height*v))));
    });
    assert(exposed,'A teacher control covers the saved work');
    await capture('teacher-'+decision,row);
    await click('[data-student-path]');await visible('[data-texas-galaxy="'+id+'"]');
    assert.deepEqual(await earned(),[...result.prefix,code]);
    await click('[data-galaxy-follow-up="'+code+'"]');
    await visible('[data-galaxy-judgment='+decision+']');await flagged();
  }
  await capture('galaxy-reteach',galaxy);
  await click('[data-galaxy-review="'+code+'"]');await at(main,'lab');
  await checkDrawing(lab);await capture('reopened-example');
  await page.reload();await at(main,'lab');await checkDrawing(lab);
  await click('[data-lesson-galaxy]');await visible('[data-texas-galaxy="'+id+'"]');
  assert.deepEqual(await earned(),[code]);
  await visible('[data-planet="'+topic.steps[1].codes[0]+'"][data-status=current]');
  await click('[data-galaxy-topic=sums3]');await visible('[data-texas-galaxy=sums3]');
  assert.deepEqual(await earned(),[]);
  await visible('[data-planet="3.4B"][data-status=current]');
  await page.goto(start);await visible('[data-teacher-stats="'+id+'"]');
  assert.equal(await get('[data-retest-reviewed]').innerText(),'1');
  assert.equal(await get('[data-stat=steps]').innerText(),'1/'+topic.steps.length);
  assert.equal(await get('[data-stat=solved]').innerText(),'4/'+total(topic));
  await click(row+' summary');await checkDrawing(row);
  await visible(row+' [data-teacher-judgment=reteach]');
  await visible(row+' [data-retest-response="'+wrongSubmission.join(',')+'"]');
  await visible(row+' [data-retest-match=false]');
  await click('[data-teacher-topic="'+priorTopic+'"]');await visible('[data-teacher-stats="'+priorTopic+'"]');
  assert.equal(await get('[data-stat=steps]').innerText(),'0/'+source.steps.length);
  assert.equal(await get('[data-stat=solved]').innerText(),'0/'+total(source));
  assert.equal(await get('[data-retest-submitted]').innerText(),'0/'+source.steps.length);
  pass('The teacher requested explanation and reteaching. The correct original model reopened without crediting the review.');
}

async function launch402(result,run){
  const {page,get,click,visible,next,studio,sound,note}=run;
  const source=topicFor('place4'),target=topicFor('decimals4');
  const codes=['4.2A','4.2B','4.2C','4.2D','4.4G'];
  assert.deepEqual(source.steps.map(s=>s.codes[0]),codes);
  const earned=()=>get('[data-planet][data-status=earned]').evaluateAll(nodes=>nodes.map(n=>n.dataset.planet));
  const inspect=async id=>{
    await visible('[data-texas-lesson="place4"] [data-texas-id="'+id+'"]');
    assert.equal(await get('[data-pilot-revision]').getAttribute('data-pilot-revision'),pilot.revision);
    assert.equal(await get('html').getAttribute('lang'),lang);
    assert(await get(next).isDisabled());
  };
  const play=async(item,slug)=>{
    await inspect(item.id);
    const seconds=await sound(item,{slug});
    assert(await get(next).isDisabled(),'Listening alone completed '+slug);
    result.audio.push({slug,seconds,track:pilot.tracks[item.clip[L]].sha256});
  };
  await page.goto(studio+'&pilot=place4');
  await visible('[data-assignment=none]');
  await click('[data-assign=place4]');await visible('[data-assignment=place4]');
  await click('[data-student-path]');await visible('[data-texas-galaxy=place4]');
  assert.deepEqual(await earned(),[]);
  await visible('[data-planet="4.2A"][data-status=current]');
  await click('[data-galaxy-start]');
  for(const step of source.steps){
    const code=step.codes[0],answers=key[code].practice+key[code].check;
    assert.equal(answers.length,4);assert.equal(step.questions.length,4);
    await play(step,code+'-model');
    const used=await explorePlaceValue(page,code,lang);
    assert(used.length>0);
    await visible('[data-texas-complete=true]');await visible(next+':enabled');
    await click(next);
    for(const [i,q]of step.questions.entries()){
      await play(q,code+'-question-'+(i+1));
      const pick='ABC'.indexOf(answers[i]);assert(pick>=0);
      await click('[data-choice="'+pick+'"]');await visible('[data-feedback=correct]');
      assert.equal(await get('[data-choice][data-result=wrong]').count(),0);
      await click(next);
    }
    await play(step.retest,code+'-independent');
    const values=key[code].retest;
    assert.equal(await get('[data-retest-field]').count(),values.length);
    assert.equal(await get('[data-texas-hint],[data-review-prior]').count(),0);
    for(const [i,n]of values.entries()){
      const field=get('[data-retest-field="'+i+'"]');
      assert.equal(await field.inputValue(),'');assert(await get(submit).isDisabled());
      await field.fill(code==='4.2A'&&i===2?'1/10':L&&code==='4.2B'&&i===3?'0,08':String(n));
    }
    assert(await get(submit).isEnabled() && await get(next).isDisabled());
    await click(submit);
    const status=code==='4.4G'?'teacher':'match';
    await visible('[data-retest-result="'+status+'"]');
    const stored=await get('[data-retest-field][readonly]').evaluateAll(
      fields=>fields.map(f=>Number(f.value.replaceAll(',',''))));
    assert.deepEqual(stored,values);
    const item={code,used,answers,values,status};
    note('launch-step',item);result.steps.push(item);
    await click(next);
  }
  await visible('[data-texas-finished=place4]');
  assert.equal(await get('[data-steps]').innerText(),'5/5');
  assert.equal(await get('[data-solved]').innerText(),'20/20');
  assert.equal(await get('[data-first-try]').innerText(),'20');
  assert.equal(await get('[data-retried]').innerText(),'0');
  await visible('[data-submissions="5"]');
  await click('[data-continue-402]');await visible('[data-texas-galaxy=decimals4]');
  await visible('[data-galaxy-topic=place4][data-assigned=true]');
  await visible('[data-planet="4.2E"][data-status=current]');
  assert.equal(await get('[data-planet]').count(),target.steps.length);
  result.decimalStars=await earned();assert.deepEqual(result.decimalStars,[]);
  await page.reload();await visible('[data-texas-galaxy=decimals4]');
  await visible('[data-planet="4.2E"][data-status=current]');
  assert.deepEqual(await earned(),[]);
  await click('[data-galaxy-topic=place4]');await visible('[data-texas-galaxy=place4]');
  result.placeStars=await earned();assert.deepEqual(result.placeStars,codes);
  await visible('[data-galaxy-to-402]');
  await page.goto(studio+'&pilot=decimals4');await visible('[data-teacher-stats=decimals4]');
  await visible('[data-assignment=place4]');
  assert.equal(await get('[data-stat=steps]').innerText(),'0/6');
  assert.equal(await get('[data-stat=solved]').innerText(),'0/24');
  assert.equal(await get('[data-retest-submitted]').innerText(),'0/6');
  await click('[data-teacher-topic=place4]');await visible('[data-teacher-stats=place4]');
  assert.equal(await get('[data-stat=steps]').innerText(),'5/5');
  assert.equal(await get('[data-stat=solved]').innerText(),'20/20');
  assert.equal(await get('[data-retest-submitted]').innerText(),'5/5');
  for(const {code,values}of result.steps){
    const row='[data-teacher-step="'+code+'"]';
    await click(row+' summary');
    await visible(row+' [data-retest-response="'+values.join(',')+'"]');
    await visible(row+' [data-retest-match=true]');
    await click(row+' summary');
  }
  assert.equal(result.audio.length,30);
  note('launch-402',{from:source.id,to:target.id,placeStars:result.placeStars,decimalStars:result.decimalStars});
}

mkdirSync(out,{recursive:true});
for(const scenario of cases){
  const result={...scenario,started:stamp(),images:{},checks:[],issues:[],passed:false};
  report.paths.push(result);
  let run;
  try{
    run=await openRun({origin,lang,out:join(out,result.id),width:1440,height:3100});
    result.issues=run.issues;
    await exercise(result,run);
    assert.deepEqual(result.issues,[]);
    assert.equal(Object.keys(result.images).length,10);
    assert.equal(result.checks.length,6);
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
// This independent context deliberately produces no image files. All ten
// screenshots belong to the intervention above, in the decimals4 folder.
const transition=report.transition={id:'launch402',from:'place4',to:'decimals4',assignment:'place4',
  lang,origin,revision:pilot.revision,started:stamp(),steps:[],audio:[],issues:[],passed:false};
const launchDir=join(out,transition.id);
let launch;
try{
  launch=await openRun({origin,lang,out:launchDir,width:1440,height:1550});
  transition.issues=launch.issues;
  await launch402(transition,launch);
  assert.deepEqual(transition.issues,[]);
  transition.passed=true;
}catch(error){
  transition.error=String(error.stack??error);process.exitCode=1;
  console.error('launch402',transition.error);
}finally{
  if(launch)await launch.browser.close();
  transition.ended=stamp();
  report.issues.push(...transition.issues);
  if(launch)writeFileSync(join(launchDir,'summary.json'),JSON.stringify(transition,null,2)+'\n',{flag:'wx'});
}
report.passed=report.paths.length===1&&report.paths.every(result=>result.passed)&&
  transition.passed&&report.issues.length===0;
report.ended=stamp();
writeFileSync(join(out,'summary.json'),JSON.stringify(report,null,2)+'\n',{flag:'wx'});

// Optional G3 practice during G4. No seeding, no playback-rate changes.
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {parseArgs} from 'node:util';
import {openRun,pilot,key} from './browser-observe.mjs';
import {explorePlaceValue} from './browser-place-value.mjs';

const {values:{origin,lang,out}}=parseArgs({options:{origin:{type:'string'},lang:{type:'string'},out:{type:'string'}}});
const run=await openRun({origin,lang,out,width:1280,height:900});
const {page,browser,get,click,visible,button,next,note,snap,sound,issues}=run;
const L=lang==='en'?0:1,other=L?'en':'es';
const topic=pilot.topics.find(t=>t.id==='place4');
const prior=pilot.topics.find(t=>t.id==='place3').steps[0], main=topic.steps[0];
const row='[data-teacher-step="4.2A"]',stage='[data-texas-stage]';
const report={revision:pilot.revision,origin,lang,started:new Date().toISOString(),issues,checks:[]};
const pass=(message)=>{report.checks.push(message);note('bridge',{message});console.log(message);};
const at=async(code,activity,locale=lang)=>{
  await visible('html[lang="'+locale+'"] [data-texas-stage="'+code+'"][data-activity="'+activity+'"]');
  assert.equal(await get('[data-pilot-revision]').getAttribute('data-pilot-revision'),pilot.revision);
};
const start=origin+(L?'/es':'/')+'?role=teacher&screen=texas&pilot=place4';
const choice=n=>click('[data-choice="'+n+'"]');
try{
  await page.goto(start);
  await click('[data-assign=place4]');await visible('[data-assignment=place4]');
  await click('[data-student-path]');await visible('[data-galaxy-support="3.2B"]');
  await click('[data-galaxy-support="3.2B"]');await at('3.2B','review');
  await visible('[data-review-from="4.2A"]');
  await click('[data-return-task]');await at('4.2A','lab');
  assert(await get(next).isDisabled());
  pass('Opening a review from Galaxy did not unlock the G4 example');
  await sound(main,{slug:'main',exercise:true});
  await explorePlaceValue(page,'4.2A',lang);
  await click(next);await at('4.2A','practice');
  const answer=key['4.2A'].practice+key['4.2A'].check;
  for(const [j,q]of main.questions.entries()){
    const right='ABC'.indexOf(answer[j]);
    await visible('[data-texas-id="'+q.id+'"]');
    if(j===2){
      // The middle digit was mistaken for one tenth of the units digit.
      assert.equal(right,1);
      await choice(2);await visible('[data-feedback=retry]');
      await click('[data-texas-hint]');
      await snap('factor-reversed',stage);
      await click('[data-review-prior="3.2B"]');await at('3.2B','review');
      await click('[data-texas-language]');await at('3.2B','review',other);
      await click('[data-texas-language]');await at('3.2B','review');
      await sound(prior,{slug:'support',exercise:true});
      await explorePlaceValue(page,'3.2B',lang);
      await visible('[data-texas-complete=true]');await snap('exchange',stage);
      await click(next);await at('4.2A','check');
      await visible('[data-texas-id="'+q.id+'"]');await visible('[data-feedback=retry]');
      assert((await get('[data-feedback]').innerText()).includes(q.hint[L]));
      assert(await get('[data-choice="2"]').isDisabled());
      assert(await get(next).isDisabled());
      await page.reload();await at('4.2A','check');
      await visible('[data-choice="2"][data-result=wrong]');
      await snap('returned-to-question',stage);
      pass('G3 exchange and language switch returned to the original unsolved G4 item with its wrong attempt and hint');
    }
    await choice(right);await visible('[data-feedback=correct]');await click(next);
  }
  await at('4.2A','retest');
  assert.equal(await get('[data-texas-hint],[data-review-prior]').count(),0);
  await page.setViewportSize({width:390,height:844});
  const values=['70','10','10'];
  for(const [j,v]of values.entries())await get('[data-retest-field="'+j+'"]').fill(v);
  await click('[data-submit-retest]');
  await visible('[data-retest-result=review]');
  await snap('incorrect-independent',stage);
  await click(button('replay'));
  await page.waitForFunction(()=>document.querySelector('audio[data-texas-audio]')?.ended);
  assert.equal(await get('[data-submit-retest]').count(),0);
  await click('[data-texas-language]');await at('4.2A','retest',other);
  await page.reload();await at('4.2A','retest',other);
  assert.deepEqual(await get('[data-retest-field][readonly]').evaluateAll(els=>els.map(e=>e.value)),values);
  pass('A wrong independent answer survived Replay, translation and refresh without becoming a guided retry');
  await page.goto(start);await visible('[data-teacher-stats=place4]');
  await click(row+' summary');
  await visible(row+' [data-reviewed-priors="3.2B"]');
  await visible(row+' [data-learner-hint][data-hint-at="1"]');
  await visible(row+' [data-learner-answers="CB"]');
  await visible(row+' [data-retest-response="70,10,10"]');
  await visible(row+' [data-retest-match="false"]');
  await click(row+' [data-judge=explain]');await visible(row+' [data-teacher-judgment=explain]');
  await click(row+' [data-judge=reteach]');await visible(row+' [data-teacher-judgment=reteach]');
  await run.view('teacher-narrow');await snap('reteach-review',row);
  await page.setViewportSize({width:1280,height:900});
  await click('[data-teacher-topic=place3]');await visible('[data-teacher-stats=place3]');
  assert.equal(await get('[data-stat=steps]').innerText(),'0/4');
  assert.equal(await get('[data-stat=solved]').innerText(),'0/16');
  await click('[data-teacher-topic=place4]');await visible('[data-teacher-stats=place4]');
  await visible('[data-assignment=place4]');
  assert.equal(await get('[data-stat=solved]').innerText(),'4/20');
  assert.equal(await get('[data-stat=first]').innerText(),'3');
  assert.equal(await get('[data-stat=retry]').innerText(),'1');
  await click('[data-student-path]');await click('[data-planet="4.2A"]');
  await visible('[data-galaxy-judgment=reteach]');await snap('galaxy-reteach');
  await click('[data-galaxy-review="4.2A"]');await at('4.2A','lab');
  pass('Teacher separated corrected practice and independent error, updated the judgment and reopened G4 without awarding G3');
  assert.deepEqual(issues,[]);report.passed=true;
}catch(e){
  report.passed=false;report.error=String(e.stack??e);
  await snap('failure').catch(()=>{});
  console.error(report.error);process.exitCode=1;
}finally{
  report.ended=new Date().toISOString();
  writeFileSync(join(out,'summary.json'),JSON.stringify(report,null,2)+'\n');
  await browser.close();
}

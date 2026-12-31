// Use both languages in the same real learner session. Repeat with a fresh
// learner in the opposite direction. No storage manipulation or time skips.
import assert from 'node:assert/strict';
import {parseArgs} from 'node:util';
import {writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {openRun,pilot,key} from './browser-observe.mjs';

const {values:{origin,out,lang}}=parseArgs({options:{origin:{type:'string'},out:{type:'string'},lang:{type:'string'}}});
const run=await openRun({origin,out,lang,width:1280,height:900});
const {page,studio,browser,get,click,visible,button,next,note,snap,sound,issues}=run;
const L=lang==='es'?1:0, other=L?'en':'es';
const step=pilot.topics[0].steps[0], [q1,q2,q3]=step.questions;
const right='ABC'.indexOf(key['4.5C'].practice[0]), wrong=(right+1)%3;
const stage='[data-texas-stage]';
const report={revision:pilot.revision,lang,other,started:new Date().toISOString(),checks:[],issues};
const passed=(message,details={})=>{
  report.checks.push(message);console.log(message);note('continuity',{message,...details});
};
const select=async choice=>click('[data-choice="'+choice+'"]');
async function at(activity,locale){
  await visible('html[lang="'+locale+'"] [data-texas-id="'+activity.id+'"]');
  const clip=pilot.tracks[activity.clip[locale==='en'?0:1]];
  assert.equal(await get('[data-texas-audio]').getAttribute('src'),'/api/texas-pilot/audio/'+clip.name);
  assert.equal(await get('[data-texas-lesson]').getAttribute('data-pilot-revision'),pilot.revision);
}
async function replay(){
  await click(button('replay'));
  await page.waitForFunction(()=>document.querySelector('audio[data-texas-audio]')?.ended===true);
  const data=await get('[data-texas-audio]').evaluate(el=>window.__pilotObservation.get(el));
  assert(data.audible>10 && data.events.some(e=>e.name==='ended'));
  note('replay-observed',{signal:data});
}
const role=name=>page.getByRole('button',{name,exact:true}).click();
try{
  await page.goto(studio);
  await click('[data-assign=geometry]');await visible('[data-assignment=geometry]');
  await role(L?'Estudiante':'Student');
  await visible('[data-texas-entry=student] [data-planet="4.5C"]');
  await click('[data-texas-nav=lesson]');
  await at(step,lang);
  await sound(step,{slug:'example',exercise:true});
  await click('[data-lab-action="smaller"]');
  await visible('[data-texas-complete=true]');
  await page.waitForFunction(()=>!document.querySelector('button[data-lesson-nav=action-next]').disabled);
  await click('[data-texas-language]');await at(step,other);
  assert(!await get(next).isDisabled());
  await page.reload();await at(step,other);assert(!await get(next).isDisabled());
  await snap('example-translated',stage);
  passed('completed example survived language switch and reload');
  await click(next);
  await at(q1,other);
  await click(button('previous'));await at(step,other);
  assert(!await get(next).isDisabled());
  await click(next);await at(q1,other);
  await select(wrong);await visible('[data-feedback=retry]');
  assert(!(await get('[data-feedback]').innerText()).includes(q1.hint[1-L]));
  assert(await get(next).isDisabled());
  await click('[data-texas-hint]');
  assert((await get('[data-feedback]').innerText()).includes(q1.hint[1-L]));
  await click('[data-texas-language]');await at(q1,lang);
  await visible('[data-feedback=retry]');
  assert((await get('[data-feedback]').innerText()).includes(q1.hint[L]));
  await replay();
  assert.equal(await get('[data-choice][data-result=wrong]').count(),1);
  assert(await get('[data-choice="'+wrong+'"]').isDisabled());
  assert(await get(next).isDisabled());
  assert((await get('[data-feedback]').innerText()).includes(q1.hint[L]));
  await snap('retry-retained',stage);
  passed('wrong answer and requested hint survived language switch and replay');
  await select(right);await visible('[data-feedback=correct]');
  await replay();
  assert.equal(await get('[data-choice]:enabled').count(),3);
  await select(right);await visible('[data-feedback=correct]');
  await click(next);await at(q2,lang);
  await select('ABC'.indexOf(key['4.5C'].practice[1]));
  await visible('[data-feedback=correct]');await click(next);await at(q3,lang);
  await page.setViewportSize({width:390,height:844});
  await snap('third-item-mobile');
  await click(button('key-terms'));
  await visible('[data-texas-words="4.5C"]');
  await snap('terms-mobile');
  await role(L?'Cerrar herramienta':'Close tool');
  await click(button('help'));
  await visible('.lesson-shell2__side-panel--tool:not([aria-hidden])');
  await role(L?'Cerrar herramienta':'Close tool');
  await click(button('exit'));
  await visible('[data-exit-choice="stay"]');await snap('stay-or-exit');
  await click('[data-exit-choice="stay"]');
  await at(q3,lang);
  await click(button('exit'));await click('[data-exit-choice="exit"]');
  await visible('[data-workspace-screen="today"] [data-texas-entry="student"], [data-workspace-screen="today"][data-texas-entry="student"]');
  await click('[data-all-texas-paths]');await visible('[data-texas-galaxy=geometry]');
  await visible('[data-galaxy-detail="4.5C"]');
  assert.match(await get('[data-galaxy-detail]').innerText(),/2\/5/);
  await click('[data-galaxy-start]');await at(q3,lang);
  await click('[data-texas-language]');await at(q3,other);
  await page.setViewportSize({width:1280,height:900});
  await click('[data-lesson-galaxy]');await visible('[data-texas-galaxy=geometry]');
  passed('mobile exit and galaxy continue resumed the third item in both languages');
  await role(L?'Teacher':'Docente');
  await click('[data-texas-nav=studio]');await visible('[data-teacher-stats=geometry]');
  for(const [name,value] of Object.entries({steps:'0/2',solved:'2/10',retry:'1',first:'1',hints:'1'})){
    assert.equal(await get('[data-stat="'+name+'"]').innerText(),value);
  }
  const row='[data-teacher-step="4.5C"]';
  await click(row+' summary');
  await visible(row+' [data-learner-answers="CB"]');
  assert.equal(await get(row+' [data-learner-hint]').count(),1);
  await snap('translated-teacher',row);
  await click('[data-unassign]');await visible('[data-assignment=none]');
  await page.reload();await visible('[data-assignment=none]');
  assert.equal(await get('[data-stat=solved]').innerText(),'2/10');
  await click('[data-assign=geometry]');await visible('[data-assignment=geometry]');
  await role(L?'Student':'Estudiante');
  await click('[data-texas-nav=lesson]');await at(q3,other);
  passed('review did not change teacher results, reassign preserved progress');
  assert.deepEqual(issues,[]);
  report.passed=true;
}catch(e){
  report.passed=false;report.error=String(e.stack??e);
  console.error(report.error);process.exitCode=1;
  await snap('failure').catch(()=>{});
}finally{
  report.ended=new Date().toISOString();
  writeFileSync(join(out,'summary.json'),JSON.stringify(report,null,2)+'\n');
  await browser.close();
}

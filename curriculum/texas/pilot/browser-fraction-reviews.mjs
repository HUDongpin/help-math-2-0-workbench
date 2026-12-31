// Exercise all 19 links from the learner's unresolved check. Completing a
// refresher must not replace the first construction, unlock a step, or
// award credit in the source unit. Uses visible controls in a fresh profile.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {parseArgs} from 'node:util';
import {openRun,pilot,key,digest} from './browser-observe.mjs';
import {exploreDivision} from './browser-division.mjs';
import {exploreMeasurement} from './browser-measurement.mjs';
import {explorePlaceValue} from './browser-place-value.mjs';
import {exploreMultiplication} from './browser-multiplication.mjs';
import {exploreAddition} from './browser-addition.mjs';
import {exploreFractionLines} from './browser-fraction-lines.mjs';
import {exploreFractionParts} from './browser-fraction-parts.mjs';

const {values:{origin,lang,out}}=parseArgs({options:{origin:{type:'string'},lang:{type:'string'},out:{type:'string'}}});
assert(['en','es'].includes(lang)&&origin&&out);
const run=await openRun({origin,lang,out,width:1366,height:1180});
const {page,get,click,visible,next,issues,note,snap,studio,browser,sound}=run;
const topic=pilot.topics.find(t=>t.id==='fractions3');
const index=lang==='es'?1:0;
const report={origin,lang,revision:pilot.revision,script:digest(readFileSync(import.meta.filename)),started:new Date().toISOString(),
  steps:[],reviews:[],teacher:[],untouched:[],issues,passed:false};
const expected=[["3.3C","3.4H"],["3.3E","3.4H"],["3.3D","3.5B"],["3.3A","3.4E"],["3.7A","3.5A"],["3.3B","3.2C"],["3.6E","3.6C"]];
const all=pilot.topics.flatMap(t=>t.steps);
const source=code=>all.find(s=>s.codes.includes(code));
const applicable=code=>['3.3A','3.7A','3.3B','3.3F','3.3G'].includes(code)?exploreFractionLines:exploreFractionParts;
const adapters={'3.4H':exploreDivision,'3.5B':exploreDivision,'3.4E':exploreMultiplication,
  '3.5A':exploreAddition,'3.2C':explorePlaceValue,'3.6C':exploreMeasurement};
const alternatives={'3.7A':[3,6,7],'3.3G':[6,5,2]};
const links=s=>[...s.prerequisites,...(s.reviewLinks??[])];
const session={};
const inspect=async id=>{
  await visible('[data-texas-id="'+id+'"]');
  assert.equal(await get('[data-texas-lesson]').getAttribute('data-texas-lesson'),topic.id);
  assert.equal(await get('[data-pilot-revision]').getAttribute('data-pilot-revision'),pilot.revision);
  assert.equal(await get('html').getAttribute('lang'),lang);
};
async function model(s,slug){
 const code=s.codes[0];
 assert(await get(next).isDisabled());
 const seconds=await sound(s,{slug});
 const action=adapters[code]??applicable(code);
 const used=await action(page,code,lang);
 await visible('[data-lab-complete=true]');await visible(next+':enabled');
 assert(used.length>0&&seconds>0);note('solved-model',{code,slug,used,seconds});
}
async function hold(q,wrong){
 await inspect(q.id);
 await visible('[data-choice="'+wrong+'"][data-result=wrong]:disabled');
 assert.equal(await get('[data-choice][data-result]').count(),1);
 assert((await get('[data-feedback=retry]').innerText()).includes(q.hint[index]));
 assert(await get(next).isDisabled());
}
async function teacher(){
 for(const s of topic.steps){
  const code=s.codes[0],row='[data-teacher-step="'+code+'"]',rec=report.steps.find(r=>r.code===code);
  await click(row+' summary');
  await visible(row+' [data-reviewed-priors="'+links(s).join(',')+'"]');
  await visible(row+' [data-construction-sketch="'+code+'"][data-drawing="'+session[code]+'"]');
  const q=row+' [data-teacher-question="'+s.questions[2].id+'"]';
  assert.equal(await get(q+' [data-learner-answers]').getAttribute('data-learner-answers'),rec.letters);
  await visible(q+' [data-learner-hint][data-hint-at="1"]');
  const compare=Object.hasOwn(alternatives,code),decision=compare?'explain':'advance';
  await visible(row+' [data-retest-match="'+(!compare)+'"]');
  await visible(row+' [data-retest-response="'+rec.values.join(',')+'"]');
  if(compare){
   const positions=await get(row+' [data-line-index]').evaluateAll(xs=>xs.map(n=>Number(n.dataset.marker)));
   assert.deepEqual(positions,rec.values.slice(0,code==='3.7A'?3:2));assert.equal(await get(row+' [data-mark-eighth]').count(),0);
  }
  await click(row+' [data-judge="'+decision+'"]');await visible(row+' [data-teacher-judgment="'+decision+'"]');
  if(compare)await snap(code+'-teacher-incorrect',row);
  report.teacher.push({code,decision,links:links(s),original:session[code]});await click(row+' summary');
 }
 await page.reload();await visible('[data-teacher-stats=fractions3]');
 assert.equal(await get('[data-teacher-judgment=advance]').count(),8);
 assert.equal(await get('[data-teacher-judgment=explain]').count(),2);
 for(const [id,n]of [['place3',4],['groups3',6],['sums3',4],['divide3',6],['measure3',5]]){
  await click('[data-teacher-topic="'+id+'"]');await visible('[data-teacher-stats="'+id+'"]');
  assert.equal(await get('[data-stat=steps]').innerText(),'0/'+n);
  assert.equal(await get('[data-stat=solved]').innerText(),'0/'+(n*4));
  report.untouched.push(id);
 }
}
try{
 await page.goto(studio+'&pilot='+topic.id);
 await click('[data-assign=fractions3]');await visible('[data-assignment=fractions3]');
 await click('[data-student-path]');await click('[data-galaxy-start]');
 for(const [i,s]of topic.steps.entries()){
  const code=s.codes[0],a=key[code];
  await inspect(s.id);await model(s,'initial-'+code);
  session[code]=await get('[data-construction-sketch]').getAttribute('data-drawing');
  await click(next);
  let letters='';
  for(const [j,q]of s.questions.entries()){
   await inspect(q.id);assert(await get(next).isDisabled());
   const correct='ABC'.indexOf((a.practice+a.check)[j]);
   if(j===2){
    const wrong=(correct+1)%3;letters='ABC'[wrong]+'ABC'[correct];
    await click('[data-choice="'+wrong+'"]');await visible('[data-feedback=retry]');await click('[data-texas-hint]');
    await hold(q,wrong);
    assert.deepEqual(await get('[data-review-prior]').evaluateAll(nodes=>nodes.map(el=>el.dataset.reviewPrior)),links(s));
    for(const prior of links(s)){
     const earlier=source(prior);assert(earlier);
     await click('[data-review-prior="'+prior+'"]');await inspect(earlier.id);
     await visible('[data-review-from="'+code+'"]');
     await model(earlier,code+'-revisit-'+prior);
     await click(next);await hold(q,wrong);await page.reload();await hold(q,wrong);
     report.reviews.push({from:code,to:prior,unit:earlier.unit,question:q.id,letters});
     if(earlier.unit!==s.unit)await snap(code+'-after-'+prior,'[data-texas-stage]');
    }
    await click('[data-lesson-galaxy]');await visible('[data-texas-galaxy=fractions3]');
    await visible('[data-planet="'+code+'"][data-status=current]');
    assert.equal(await get('[data-planet][data-status=earned]').count(),i);
    await click('[data-galaxy-start]');await hold(q,wrong);
   }
   await click('[data-choice="'+correct+'"]');await visible('[data-feedback=correct]');await click(next);
  }
  await inspect(s.retest.id);assert.equal(await get('[data-review-prior],[data-texas-hint]').count(),0);
  const values=alternatives[code]??a.retest;
  for(const [k,v]of values.entries()){
   const tick=get('[data-line-index="'+k+'"] [data-mark-eighth="'+v+'"]');
   if(await tick.count())await tick.click();
   else await get('[data-retest-field="'+k+'"]').fill(String(v));
  }
  await click('[data-submit-retest]');
  const status=Object.hasOwn(alternatives,code)?'review':'match';
  await visible('[data-retest-result='+status+']');
  if(status==='review'){
    await page.reload();await inspect(s.retest.id);await visible('[data-retest-result=review]');
    assert.equal(await get('[data-mark-eighth],[data-submit-retest]').count(),0);
    const saved=await get('[data-retest-field][readonly]').evaluateAll(fs=>fs.map(e=>Number(e.value)));assert.deepEqual(saved,values);
    await snap(code+'-saved-incorrect','[data-texas-stage]');
  }
  report.steps.push({code,letters,values,status});
  console.log(lang,code,report.reviews.length,status);await click(next);
 }
 await visible('[data-texas-finished=fractions3]');assert.equal(await get('[data-solved]').innerText(),'40/40');
 await click('[data-back-galaxy]');await visible('[data-texas-galaxy=fractions3]');
 assert.equal(await get('[data-planet][data-status=earned]').count(),10);
 await page.getByRole('button',{name:index?'Docente':'Teacher',exact:true}).click();await click('[data-texas-nav="studio"]');
 await visible('[data-teacher-stats=fractions3]');await teacher();
 assert.deepEqual(report.reviews.filter(r=>r.unit!=='3-05').map(r=>[r.from,r.to]),expected);
 assert.equal(report.reviews.length,19);assert.deepEqual(issues,[]);report.passed=true;
}catch(e){report.error=e.stack;process.exitCode=1;console.error(e.stack);await snap('failure').catch(()=>{});}
finally{
 report.ended=new Date().toISOString();await browser.close();
 writeFileSync(join(out,'summary.json'),JSON.stringify(report,null,2)+'\n');
}

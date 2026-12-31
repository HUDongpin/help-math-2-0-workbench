// One clean learner, five visits from two unresolved checks. Navigate and
// enter responses through the UI only. Replaying an earlier model never
// supplies a response or a star to its source unit.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {parseArgs} from 'node:util';
import {openRun,pilot,key,digest} from './browser-observe.mjs';
import {exploreDecimalColumns} from './browser-decimal-columns.mjs';
import {exploreProducts} from './browser-products.mjs';
import {exploreDivision} from './browser-division.mjs';
import {exploreMultiplication} from './browser-multiplication.mjs';
import {explorePatternStrip} from './browser-pattern-strip.mjs';
import {explorePatternTable} from './browser-pattern-table.mjs';

const {values:{origin,lang,out}}=parseArgs({options:{
  origin:{type:'string'},lang:{type:'string'},out:{type:'string'},
}});
assert(origin && out && ['en','es'].includes(lang));
const run=await openRun({origin,lang,out,width:1366,height:3100});
const {page,get,click,visible,next,issues,note,snap,studio,browser,sound}=run;
const L=lang==='es'?1:0,other=L?'en':'es';
const report={origin,lang,revision:pilot.revision,script:digest(readFileSync(import.meta.filename)),
  started:new Date().toISOString(),steps:[],reviews:[],teacher:[],untouched:[],audio:[],transition:null,
  drafts:[],reopened:[],images:{},issues,passed:false};
const topic=pilot.topics.find(t=>t.id==='patterns4');
const sources=pilot.topics.flatMap(t=>t.steps);
const expected=[
  ['4.5A','4.4A'],['4.5A','4.4H'],['4.5A','3.5B'],['4.5B','3.5E'],['4.5B','4.5A'],
];
const drawings={'4.5A':[8,9,0,0,72,48,0,1],'4.5B':[3,0,2,1,2,3,4,10,5,8,11,14,32,0,1]};
const errors={'4.5A':[12,6,96,16],'4.5B':[5,9,13,17,21]};
const judgments={'4.5A':'explain','4.5B':'reteach'};
const adapters={'4.4A':exploreDecimalColumns,'4.4H':exploreProducts,'3.5B':exploreDivision,
  '3.5E':exploreMultiplication,'4.5A':explorePatternStrip,'4.5B':explorePatternTable};
const stage='[data-texas-stage]',galaxy='[data-texas-galaxy=patterns4]',submit='[data-submit-retest]';
const start=studio+'&pilot=patterns4';
const links=s=>[...s.prerequisites,...(s.reviewLinks??[])];
const earned=()=>get('[data-planet][data-status=earned]').evaluateAll(nodes=>nodes.map(el=>el.dataset.planet));
const field=i=>get('[data-retest-field="'+i+'"]');
const read=()=>get('[data-retest-field]').evaluateAll(fields=>fields.map(f=>f.value));
const inspect=async(id,locale=lang)=>{
  await visible('html[lang="'+locale+'"] [data-texas-lesson=patterns4] [data-texas-id="'+id+'"]');
  assert.equal(await get('[data-pilot-revision]').getAttribute('data-pilot-revision'),pilot.revision);
};
async function capture(name,selector=stage){
  await run.view(name);
  const element=get(selector);
  await element.evaluate(async node=>{
    await document.fonts.ready;
    await Promise.allSettled(node.getAnimations({subtree:true})
      .filter(animation=>animation.effect?.getTiming().iterations!==Infinity).map(animation=>animation.finished));
    node.scrollIntoView({block:'center',behavior:'instant'});
  });
  await page.waitForTimeout(150);
  const bounds=await element.evaluate(node=>{
    const r=node.getBoundingClientRect();
    const clear=[.03,.15,.35,.52,.72,.94].every(y=>[.04,.4,.9].every(x=>
      node.contains(document.elementFromPoint(r.left+r.width*x,r.top+r.height*y))));
    return {clear,top:r.top,bottom:r.bottom,height:innerHeight};
  });
  assert(bounds.clear && bounds.top>=0 && bounds.bottom<=bounds.height+1,
    name+' contains an obstruction or is out of view '+JSON.stringify(bounds));
  assert(!Object.hasOwn(report.images,name));
  report.images[name]=await snap(name,selector);
}
async function listen(item,slug){
  assert(await get(next).isDisabled());
  const seconds=await sound(item,{slug});
  assert(await get(next).isDisabled(),'Audio alone completed '+slug);
  report.audio.push({slug,seconds,track:pilot.tracks[item.clip[L]].sha256});
  return seconds;
}
async function original(parent,code){
  const shape=get(parent+' [data-construction-sketch="'+code+'"]');
  assert.equal(await shape.getAttribute('data-drawing'),drawings[code].join(','));
  assert.equal(await shape.locator('button,input,select,[role=slider]').count(),0);
  assert(await shape.locator('[data-first-explanation="0"]').isVisible());
  assert(await shape.locator('[data-final-explanation="1"]').isVisible());
  if(code==='4.5A'){
    assert.equal(await shape.locator('[data-strip-group]').count(),9);
    assert.equal(await shape.locator('[data-strip-card]').count(),72);
    assert.equal(await shape.locator('[data-strip-remainder]').getAttribute('x'),'360');
    assert.equal(await shape.locator('[data-strip-equation] strong').innerText(),'9 × 8 + r = 120');
    assert.equal(await shape.locator('[data-strip-left]').innerText(),'r = 48');
  }else{
    assert.equal(await shape.locator('[data-pattern-order]').getAttribute('data-pattern-order'),'1,2,3,4,10');
    assert.deepEqual(await shape.locator('[data-pattern-value]').allInnerTexts(),['5','8','11','14','32']);
    assert.equal(await shape.locator('[data-teal-tile]').count(),30);
    assert.equal(await shape.locator('[data-gold-tile]').count(),2);
  }
}
async function model(s,slug,same=false){
  const code=s.codes[0],seconds=await listen(s,slug);
  const used=same?await explorePatternStrip(page,code,lang,{mode:'alternate'}):await adapters[code](page,code,lang);
  await visible('[data-lab-complete=true]');await visible(next+':enabled');
  const sketch=get('[data-construction-sketch="'+code+'"]');
  const drawing=await sketch.count()?await sketch.getAttribute('data-drawing'):null;
  if(same){
    assert.equal(drawing,'8,9,1,1,72,48,1,1');
    assert.equal(await sketch.locator('[data-strip-remainder]').getAttribute('x'),'0');
    assert.notEqual(drawing,drawings[code].join(','));
  }else if(s.unit==='4-04')await original(stage,code);
  assert(used.length>0);
  note('solved-model',{code,slug,used,seconds,drawing});
  return {seconds,drawing};
}
async function hold(q,wrong,locale=lang){
  await inspect(q.id,locale);
  await visible('[data-activity=check] [data-choice="'+wrong+'"][data-result=wrong]:disabled');
  assert.equal(await get('[data-choice][data-result]').count(),1);
  assert.equal(await get('[data-question-kind] legend').innerText(),q.prompt[locale==='es'?1:0]);
  assert((await get('[data-feedback=retry]').innerText()).includes(q.hint[locale==='es'?1:0]));
  assert(await get(next).isDisabled());
}
async function review(s,i,q,wrong,letters,prior){
  const code=s.codes[0],earlier=sources.find(p=>p.codes.includes(prior));
  const same=earlier.unit===s.unit,optional=(s.reviewLinks??[]).includes(prior);
  const before=topic.steps.slice(0,i).map(p=>p.codes[0]);
  await hold(q,wrong);
  await click('[data-review-prior="'+prior+'"]');
  await inspect(earlier.id);await visible('[data-review-from="'+code+'"]');
  await click('[data-texas-language]');await inspect(earlier.id,other);
  await page.reload();await inspect(earlier.id,other);
  assert.equal(await get('[data-texas-cue]').innerText(),earlier.cues[0][1-L]);
  await click('[data-texas-language]');await inspect(earlier.id);
  await visible('[data-review-from="'+code+'"]');
  const evidence=await model(earlier,code+'-revisit-'+prior,same);
  await capture(code+'-completed-'+prior);
  await click(next);await hold(q,wrong);
  await page.reload();await hold(q,wrong);
  await capture(code+'-after-'+prior);
  await click('[data-lesson-galaxy]');await visible(galaxy);
  await visible('[data-planet="'+code+'"][data-status=current]');
  assert.deepEqual(await earned(),before);
  if(!same)await visible('[data-galaxy-support="'+prior+'"] [aria-label="'+(L?'Repasado':'Reviewed')+'"]');
  if(i===0){
    await click('[data-planet="4.5B"]');await visible('[data-galaxy-current]');
    assert.equal(await get('[data-galaxy-start]').count(),0);
    await click('[data-galaxy-current]');await visible('[data-galaxy-detail="4.5A"]');
  }
  await click('[data-galaxy-start]');await hold(q,wrong);
  report.reviews.push({from:code,to:prior,unit:earlier.unit,question:q.id,letters,sameUnit:same,
    sameGrade:s.grade===earlier.grade,optional,original:same?drawings[prior].join(','):null,
    earned:before,languageRoundTrip:true,...evidence});
}

// Check the model separately from the form fields. A bad answer must
// remain visible, not be silently replaced by the answer key.
async function responseModel(parent,code,entries,editable=false){
  const panel=get(parent+' [data-patterns-retest="'+code+'"]');
  assert(await panel.isVisible());
  if(!editable)assert.equal(await panel.locator('input,button,[role=slider]').count(),0);
  if(code==='4.5A'){
    const strip=panel.locator('[data-bead-strip]');
    const saved=await strip.evaluate(el=>['aside','bags','shared','perBag'].map(name=>el.dataset[name]));
    assert.deepEqual(saved,entries.map(n=>n||'blank'));
    const shown=await strip.locator(editable?'[data-bead-field]':'[data-bead-value]').allInnerTexts();
    assert.deepEqual(shown,entries.map(n=>n||'□'));
    assert.equal(await strip.locator('[data-bead-bag]').count(),Number(entries[1]));
  }else{
    const cells=panel.locator('[data-pattern-response]');
    assert.deepEqual(await cells.evaluateAll(els=>els.map(el=>Number(el.dataset.patternResponse))),[1,2,3,5,12]);
    assert.deepEqual(await cells.evaluateAll(els=>els.map(el=>el.dataset.value)),entries.map(n=>n||'blank'));
    assert.deepEqual(await cells.allInnerTexts(),entries.map(n=>n||'—'));
  }
}
async function saved(s,locale=lang){
  const code=s.codes[0],values=errors[code].map(String);
  await inspect(s.retest.id,locale);
  await visible('[data-retest-result=review]');
  assert.equal(await get('[data-retest-field]:not([readonly]),[data-submit-retest]').count(),0);
  assert.deepEqual(await read(),values);
  await responseModel(stage,code,values);
}
async function independent(s,letters){
  const code=s.codes[0],values=errors[code],typed=values.map(String);
  assert.notDeepEqual(values,key[code].retest);
  await inspect(s.retest.id);
  assert.equal(await get('[data-texas-hint],[data-review-prior],[data-retest-result]').count(),0);
  assert.deepEqual(await read(),typed.map(()=>''));
  await responseModel(stage,code,typed.map(()=>''),true);
  await listen(s.retest,'independent-'+code);
  const draft=typed.map((value,k)=>k<typed.length-1?value:'');
  for(let i=0;i<draft.length-1;i++){
    if(code==='4.5A'){
      await click('[data-bead-field="'+i+'"]');
      assert(await field(i).evaluate(el=>el===document.activeElement));
    }
    await field(i).fill(draft[i]);
    assert(await get(submit).isDisabled() && await get(next).isDisabled());
  }
  const verifyDraft=async locale=>{
    await inspect(s.retest.id,locale);
    assert.deepEqual(await read(),draft);
    assert(await get(submit).isDisabled() && await get(next).isDisabled());
    assert.equal(await get('[data-retest-result],[data-retest-field][readonly]').count(),0);
    await responseModel(stage,code,draft,true);
  };
  await click('[data-texas-language]');await verifyDraft(other);
  await page.reload();await verifyDraft(other);
  await click('[data-texas-language]');await verifyDraft(lang);
  await click(run.button('previous'));await inspect(s.questions.at(-1).id);
  await visible('[data-feedback=correct]');await click(next);await verifyDraft(lang);
  await capture(code+'-draft-restored');
  report.drafts.push({code,values:draft,languageRoundTrip:true,refreshed:true,unsubmitted:true});
  await field(typed.length-1).fill(typed.at(-1));
  await responseModel(stage,code,typed,true);
  assert(await get(submit).isEnabled() && await get(next).isDisabled());
  await click(submit);await saved(s);
  await click('[data-texas-language]');await saved(s,other);
  await page.reload();await saved(s,other);
  await click('[data-texas-language]');await saved(s);
  await capture(code+'-saved-incorrect');
  report.steps.push({code,letters,values,status:'review',typed});
  await click(next);
}
async function walk(){
  await page.goto(start);await click('[data-assign=patterns4]');await visible('[data-assignment=patterns4]');
  await click('[data-student-path]');await visible(galaxy);assert.deepEqual(await earned(),[]);
  await click('[data-galaxy-start]');
  for(const [i,s]of topic.steps.entries()){
    const code=s.codes[0],answers=key[code].practice+key[code].check;
    assert.equal(s.questions.length,4);assert.equal(answers.length,4);
    await inspect(s.id);await model(s,'initial-'+code);await click(next);
    let letters='';
    for(const [j,q]of s.questions.entries()){
      await inspect(q.id);
      await listen(q,code+'-question-'+(j+1));
      const correct='ABC'.indexOf(answers[j]);assert(correct>=0);
      if(j===2){
        assert.equal(q.kind,'check');
        const wrong=(correct+1)%3;letters='ABC'[wrong]+'ABC'[correct];
        await click('[data-choice="'+wrong+'"]');await visible('[data-feedback=retry]');
        await click('[data-texas-hint]');await hold(q,wrong);
        await capture(code+'-interrupted-item');
        assert.deepEqual(await get('[data-review-prior]').evaluateAll(nodes=>nodes.map(el=>el.dataset.reviewPrior)),links(s));
        for(const prior of links(s))await review(s,i,q,wrong,letters,prior);
      }
      await click('[data-choice="'+correct+'"]');await visible('[data-feedback=correct]');await click(next);
    }
    await independent(s,letters);
    console.log(lang,code,report.reviews.length,'reviews',report.audio.length,'audio checks');
  }
  await visible('[data-texas-finished=patterns4]');
  assert.equal(await get('[data-solved]').innerText(),'8/8');
  assert.equal(await get('[data-first-try]').innerText(),'6');
  assert.equal(await get('[data-retried]').innerText(),'2');
  await click('[data-back-galaxy]');await visible(galaxy);
  assert.deepEqual(await earned(),['4.5A','4.5B']);
}
async function teacher(){
  await page.goto(start);await visible('[data-assignment=patterns4]');
  for(const [id,value]of Object.entries({steps:'2/2',solved:'8/8',first:'6',retry:'2',hints:'2'})){
    assert.equal(await get('[data-stat="'+id+'"]').innerText(),value);
  }
  assert.equal(await get('[data-retest-pending]').innerText(),'2');
  for(const s of topic.steps){
    const code=s.codes[0],row='[data-teacher-step="'+code+'"]',decision=judgments[code];
    const rec=report.steps.find(r=>r.code===code);
    await click(row+' summary');
    await visible(row+' [data-reviewed-priors="'+links(s).join(',')+'"]');
    await original(row,code);
    const q=row+' [data-teacher-question="'+s.questions[2].id+'"]';
    await visible(q+' [data-learner-answers="'+rec.letters+'"]');
    await visible(q+' [data-learner-hint][data-hint-at="1"]');
    await visible(row+' [data-retest-match=false]');
    await visible(row+' [data-retest-response="'+rec.values.join(',')+'"]');
    assert.deepEqual(await get(row+' [data-learner-value]').allInnerTexts(),rec.typed);
    assert((await get(row+' [data-retest-rubric]').innerText()).includes(s.retest.rubric[L]));
    await responseModel(row,code,rec.typed);
    await visible(row+' [data-teacher-judgment=pending]');
    await click(row+' [data-judge='+decision+']');await visible(row+' [data-teacher-judgment='+decision+']');
    await capture(code+'-teacher-incorrect',row);
    report.teacher.push({code,decision,links:links(s),original:drawings[code].join(',')});
    await click(row+' summary');
  }
  await page.reload();await visible('[data-teacher-stats=patterns4]');
  assert.equal(await get('[data-retest-reviewed]').innerText(),'2');
  for(const {code,decision}of report.teacher){
    const row='[data-teacher-step="'+code+'"]';
    await click(row+' summary');await visible(row+' [data-teacher-judgment='+decision+']');
    await original(row,code);await responseModel(row,code,errors[code].map(String));await click(row+' summary');
  }
}
async function reopen(){
  await click('[data-student-path]');await visible(galaxy);
  for(const s of topic.steps){
    const code=s.codes[0],decision=judgments[code];
    await click('[data-planet="'+code+'"]');
    await visible('[data-galaxy-detail="'+code+'"] [data-galaxy-judgment="'+decision+'"]');
    await visible('[data-galaxy-retest=submitted]');
    await capture(code+'-teacher-request',galaxy);
    await click(decision==='reteach'?'[data-galaxy-review="'+code+'"]':'[data-galaxy-start]');
    await inspect(s.id);await original(stage,code);
    await page.reload();await inspect(s.id);await original(stage,code);
    await capture(code+'-reopened-example');
    for(const [i,q]of s.questions.entries()){
      await click(next);await inspect(q.id);await visible('[data-feedback=correct]');
      if(i===2)assert.equal(await get('[data-result=wrong]').count(),1);
    }
    await click(next);await saved(s);
    await page.reload();await saved(s);
    await capture(code+'-reopened-independent');
    report.reopened.push({code,decision,original:drawings[code],values:errors[code],readOnly:true});
    await click('[data-lesson-galaxy]');await visible(galaxy);
    assert.deepEqual(await earned(),['4.5A','4.5B']);
  }
}

try{
  assert.deepEqual(topic.steps.map(s=>s.codes[0]),['4.5A','4.5B']);
  assert.deepEqual(topic.steps.flatMap(s=>links(s).map(p=>[s.codes[0],p])),expected);
  await walk();await teacher();await reopen();
  await page.goto(start);await visible('[data-teacher-stats=patterns4]');
  for(const id of ['decimals4','products4','divide3','groups3']){
    const source=pilot.topics.find(t=>t.id===id);
    await click('[data-teacher-topic="'+id+'"]');await visible('[data-teacher-stats="'+id+'"]');
    assert.equal(await get('[data-stat=steps]').innerText(),'0/'+source.steps.length);
    assert.equal(await get('[data-stat=solved]').innerText(),'0/'+source.steps.reduce((sum,s)=>sum+s.questions.length,0));
    assert.equal(await get('[data-retest-submitted]').innerText(),'0/'+source.steps.length);
    assert.equal(await get('[data-learner-answers],[data-reviewed-priors],[data-learner-hint],[data-construction-sketch]').count(),0);
    report.untouched.push(id);
  }
  assert.deepEqual(report.reviews.map(r=>[r.from,r.to]),expected);
  assert.equal(report.reviews.filter(r=>r.sameUnit).length,1);
  assert.equal(report.reviews.filter(r=>r.optional).length,2);
  assert.equal(report.steps.length,2);assert.equal(report.teacher.length,2);
  assert.equal(report.drafts.length,2);assert.equal(report.reopened.length,2);
  assert.equal(report.audio.length,17);assert.equal(Object.keys(report.images).length,24);
  assert.deepEqual(issues,[]);report.passed=true;
}catch(error){
  report.error=error.stack;process.exitCode=1;console.error(error.stack);await snap('failure').catch(()=>{});
}finally{
  report.ended=new Date().toISOString();await browser.close();
  writeFileSync(join(out,'summary.json'),JSON.stringify(report,null,2)+'\n');
}

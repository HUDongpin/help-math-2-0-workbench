// Full C3 review walk from the learner's unsolved first check in each step.
// Exercise real models and the 4-02 → 4-03 link in a single fresh profile.
// Do not edit storage, seek media, or supply answers from the learner payload.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {parseArgs} from 'node:util';
import {openRun,pilot,key,digest} from './browser-observe.mjs';
import {exploreAddition} from './browser-addition.mjs';
import {explorePlaceValue} from './browser-place-value.mjs';
import {exploreFractionLines} from './browser-fraction-lines.mjs';
import {exploreDecimalGrids} from './browser-decimal-grids.mjs';
import {exploreDecimalLines} from './browser-decimal-lines.mjs';
import {exploreDecimalColumns} from './browser-decimal-columns.mjs';

const {values:{origin,lang,out}}=parseArgs({options:{origin:{type:'string'},lang:{type:'string'},out:{type:'string'}}});
assert(['en','es'].includes(lang)&&origin&&out);
const run=await openRun({origin,lang,out,width:1366,height:3100});
const {page,get,click,visible,next,issues,note,snap,studio,browser,sound}=run;
const index=lang==='es'?1:0, other=index?'en':'es';
const report={origin,lang,revision:pilot.revision,script:digest(readFileSync(import.meta.filename)),started:new Date().toISOString(),
  steps:[],reviews:[],teacher:[],untouched:[],audio:[],transition:null,issues,passed:false};
const lesson=pilot.topics.find(t=>t.id==='decimals4');
const expected=[
  ['4.2E','4.2A'],['4.2E','3.4C'],['4.2G','4.2E'],['4.2G','3.3A'],
  ['4.3G','4.2G'],['4.3G','3.7A'],['4.2H','4.3G'],['4.2F','4.2E'],
  ['4.2F','4.2H'],['4.4A','4.2B'],['4.4A','4.2G'],['4.4A','3.4A'],
];
// Swapped tenths and hundredths, three tenths mistaken for three hundredths,
// and a borrowing error carried forward consistently into the deposit.
const alternatives={'4.2E':[58,0.85],'4.3G':[0.03,0.43,40],'4.4A':[15.43,20.29]};
const all=pilot.topics.flatMap(t=>t.steps);
const source=code=>all.find(s=>s.codes.includes(code));
const links=s=>[...s.prerequisites,...(s.reviewLinks??[])];
const adapters={
  '4.2A':explorePlaceValue,'4.2B':explorePlaceValue,'3.4A':exploreAddition,'3.4C':exploreAddition,
  '3.3A':exploreFractionLines,'3.7A':exploreFractionLines,
  '4.2E':exploreDecimalGrids,'4.2G':exploreDecimalGrids,'4.2F':exploreDecimalGrids,
  '4.3G':exploreDecimalLines,'4.2H':exploreDecimalLines,'4.4A':exploreDecimalColumns,
};
const M=1073741823;
const initial={
  '4.2E':[3,6,M,63,0,0,0,1],'4.2G':[127,7,70,0,1],
  '4.3G':[60,65,60,65,5,0,1],'4.2H':[120,130,127,1,127,0,1],
  '4.2F':[M,1023,0,0,M,127,0,0,M,8191,0,0,0,1],
  '4.4A':[3200,1,2,0,2432,10,10,12,3,3200,0,1],
};
const decimalFields={'4.2E':[1],'4.2G':[1],'4.3G':[0,1],'4.2H':[0,1,2],'4.2F':[3,4,5],'4.4A':[0,1]};
const format=(code,i,n)=>decimalFields[code].includes(i)?n.toFixed(2):String(n);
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

// The four earlier examples can be reached through six same-unit links.
// Use different valid grids or first explanations and compare the teacher's
// original artifact after returning. The replay is deliberately ungraded.
const alternate={
  '4.2E':{drawing:[2,16,M,1008,0,0,1,1],actions:[
    'dime-plus','dime-plus','pennies-10',...Array(6).fill('penny-plus'),'check-coins',
    'row-1','row-2','row-3',...[35,36,37,38,39,40].map(n=>'cell-'+n),'check-grid','reason-1']},
  '4.2G':{drawing:[1016,7,70,1,1],actions:[
    ...[4,5,6,7,8,9,10].map(n=>'row-'+n),'check-rows','tenths=7','split','hundredths=70','check-hundredths','reason-1']},
  '4.3G':{drawing:[60,65,60,65,5,1,1],actions:[
    ...Array(6).fill('plus10'),'distance=60','check-point',...Array(5).fill('right'),
    'distance=65','check-point','gap=5','check-gap','reason-1']},
  '4.2H':{drawing:[120,130,127,1,127,1,1],actions:[
    ...Array(7).fill('right'),'check-point','unit=0,01','decimal=1,27','check-value','reason-1']},
};
async function repeat(code){
  const {drawing,actions}=alternate[code];
  const lab='[data-decimals-lab="'+code+'"]';
  await visible(lab+'[data-lab-beat="2"][data-lab-complete=false]');
  for(const command of actions){
    assert(await get(next).isDisabled(),code+' advanced before '+command);
    const [id,value]=command.split('=');
    if(value===undefined)await click(lab+' [data-c3-action="'+id+'"]');
    else await get(lab+' [data-c3-input="'+id+'"]').fill(value);
  }
  const sketch=lab+' [data-construction-sketch="'+code+'"][data-drawing="'+drawing.join(',')+'"]';
  await visible(sketch);
  await visible(sketch+' [data-first-explanation="1"]');
  await visible(sketch+' [data-final-explanation="1"]');
  assert.notEqual(drawing.join(','),original[code],code+' practice must differ from the original');
  return actions;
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
    sameGrade:s.grade===earlier.grade,original:same?original[prior]:null,
    earned:before,languageRoundTrip:true,...evidence});
}

async function saved(parent,code,values){
  const panel=get(parent+' [data-decimal-retest="'+code+'"]');
  assert.equal(await panel.count(),1);
  assert.equal(await panel.locator('input,button,[role=slider]').count(),0);
  if(['4.2E','4.2G','4.2F'].includes(code)){
    const counts=code==='4.2F'?values.slice(0,3):[values[0]];
    for(const [i,n]of counts.entries()){
      const grid=panel.locator('[data-retest-grid="'+i+'"]');
      assert.equal(await grid.getAttribute('data-count'),String(n));
      assert.equal(await grid.locator('[data-grid-square][data-filled=true]').count(),n);
    }
  }else if(code==='4.3G'||code==='4.2H'){
    const trail=code==='4.3G',ids=trail?['A','B']:['P','Q'];
    for(const [i,id]of ids.entries()){
      const n=Math.round(values[trail?i:i+1]*100);
      const line=panel.locator('[data-decimal-retest-point="'+id+'"]');
      assert.equal(await line.getAttribute('data-marker'),String(n));
      const point=line.locator('[data-decimal-anchor="'+id+'"]');
      assert.equal(await point.getAttribute('data-hundredths'),String(n));
      const x=60+520*(trail?n/100:(n-250)/10);
      assert(Math.abs(Number(await point.getAttribute('cx'))-x)<1e-6,code+' wrong saved point '+id);
    }
  }else{
    const rows=await panel.locator('[data-balance]').evaluateAll(els=>els.map(el=>Array.from(el.children,c=>c.textContent)));
    assert.deepEqual(rows,[['23.00','− 8.57',values[0].toFixed(2)],[values[0].toFixed(2),'+ 4.86',values[1].toFixed(2)]]);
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
  const typed=[];
  for(const [i,n]of values.entries()){
    const field=get('[data-retest-field="'+i+'"]');
    assert.equal(await field.inputValue(),'');
    assert(await get(submit).isDisabled());
    const canonical=format(code,i,n);
    let text=canonical;
    if(decimalFields[code].includes(i)){
      // Both editions accept either separator. Try both before committing
      // the intended entry, including a decimal comma in English.
      const comma=canonical.replace('.',',');
      text=(i+index)%2===0?comma:canonical;
      await field.fill('1,2.3');
      assert.equal(await field.getAttribute('aria-invalid'),'true');
      assert(await get(submit).isDisabled());
      await field.fill(text===canonical?comma:canonical);
      assert.equal(await field.getAttribute('aria-invalid'),'false');
    }
    await field.fill(text);
    assert.equal(await field.getAttribute('aria-invalid'),'false');
    typed.push(text);
  }
  assert(await get(next).isDisabled() && await get(submit).isEnabled());
  await click(submit);
  const verify=async(locale=lang)=>{
    await inspect(topic,task.id,locale);
    await visible('[data-retest-result="'+status+'"]');
    assert.equal(await get('[data-retest-field]:not([readonly]),[data-submit-retest]').count(),0);
    assert.deepEqual(await get('[data-retest-field][readonly]').evaluateAll(fs=>fs.map(e=>e.value)),
      values.map((n,i)=>format(code,i,n)));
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
  note('independent-response',{code,values,typed,status});
  report.steps.push({code,letters,values,status,typed});
  console.log(lang,code,report.reviews.length,status);
  await click(next);
}
async function walk(topic){
  assert.deepEqual(await earned(),[]);
  await click('[data-galaxy-start]');
  for(const [i,s]of topic.steps.entries()){
    const code=s.codes[0],a=key[code];
    await inspect(topic,s.id);
    original[code]=(await model(s,'initial-'+code)).drawing;
    assert.equal(original[code],initial[code].join(','),code+' unexpected original');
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
  await visible('[data-assignment="decimals4"]');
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
    await visible(sketch+' [data-first-explanation="0"]');
    await visible(sketch+' [data-final-explanation="1"]');
    for(const review of report.reviews.filter(r=>r.sameUnit&&r.to===code)){
      assert.notEqual(review.drawing,original[code],code+' teacher original was overwritten');
    }
    const q=row+' [data-teacher-question="'+s.questions[2].id+'"]';
    assert.equal(await get(q+' [data-learner-answers]').getAttribute('data-learner-answers'),rec.letters);
    await visible(q+' [data-learner-hint][data-hint-at="1"]');
    const compare=rec.status==='review',decision=compare?'explain':'advance';
    await visible(row+' [data-retest-match="'+(!compare)+'"]');
    await visible(row+' [data-retest-response="'+rec.values.join(',')+'"]');
    assert.deepEqual(await get(row+' [data-learner-value]').allInnerTexts(),rec.values.map((n,i)=>format(code,i,n)));
    assert((await get(row+' [data-retest-rubric]').innerText()).includes(s.retest.rubric[index]));
    await saved(row,code,rec.values);
    await visible(row+' [data-teacher-judgment=pending]');
    await click(row+' [data-judge="'+decision+'"]');await visible(row+' [data-teacher-judgment="'+decision+'"]');
    if(compare){
      await get(row).evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
      await page.waitForTimeout(150);
      const exposed=await get(row).evaluate(el=>{
        const r=el.getBoundingClientRect();
        return r.top>=0&&r.bottom<=innerHeight+1&&[.03,.14,.5,.94].every(v=>
          [.04,.4,.9].every(u=>el.contains(document.elementFromPoint(r.left+r.width*u,r.top+r.height*v))));
      });
      assert(exposed,'A teacher control covers the saved work');
      await snap(code+'-teacher-incorrect',row);
    }
    report.teacher.push({code,decision,links:links(s),original:original[code]});
    await click(row+' summary');
  }
  await page.reload();await visible(stats);
  assert.equal(await get('[data-teacher-judgment=advance]').count(),3);
  assert.equal(await get('[data-teacher-judgment=explain]').count(),3);
  assert.equal(await get('[data-retest-reviewed]').innerText(),String(count));
  for(const s of topic.steps){
    const code=s.codes[0],row='[data-teacher-step="'+code+'"]';
    assert.equal(await get(row+' [data-construction-sketch]').getAttribute('data-drawing'),original[code]);
  }
}

try{
  assert.deepEqual(lesson.steps.map(s=>s.codes[0]),Object.keys(initial));
  assert.deepEqual(lesson.steps.flatMap(s=>links(s).map(prior=>[s.codes[0],prior])),expected);
  await page.goto(studio+'&pilot=decimals4');
  await click('[data-assign=decimals4]');await visible('[data-assignment=decimals4]');
  await click('[data-student-path]');await visible('[data-texas-galaxy=decimals4]');
  await walk(lesson);
  const decimalStars=await earned();
  await visible('[data-galaxy-to-403]');await snap('402-complete',galaxy);
  await click('[data-galaxy-to-403]');await visible('[data-texas-galaxy=products4]');
  await visible('[data-planet="4.4B"][data-status=current]');
  await visible('[data-galaxy-topic=decimals4][data-assigned=true]');
  const productsBefore=await earned();assert.deepEqual(productsBefore,[]);
  await snap('403-fresh',galaxy);
  await click('[data-galaxy-topic=decimals4]');await visible('[data-texas-galaxy=decimals4]');
  assert.deepEqual(await earned(),decimalStars);
  report.transition={from:'decimals4',to:'products4',decimalStars,productsBefore,assignment:'decimals4'};
  note('linked-units',report.transition);
  await teacher(lesson);
  await click('[data-student-path]');await visible('[data-texas-galaxy=decimals4]');
  for(const {code,decision}of report.teacher){
    await click('[data-planet="'+code+'"]');
    await visible('[data-galaxy-detail="'+code+'"] [data-galaxy-judgment="'+decision+'"]');
    await visible('[data-galaxy-retest=submitted]');
    if(decision==='explain')await snap(code+'-teacher-request',galaxy);
  }
  assert.deepEqual(await earned(),decimalStars);
  await page.goto(studio+'&pilot=decimals4');await visible('[data-teacher-stats=decimals4]');
  for(const id of ['place4','sums3','fractions3','products4']){
    const topic=pilot.topics.find(t=>t.id===id);
    await click('[data-teacher-topic="'+id+'"]');await visible('[data-teacher-stats="'+id+'"]');
    assert.equal(await get('[data-stat=steps]').innerText(),'0/'+topic.steps.length);
    assert.equal(await get('[data-stat=solved]').innerText(),'0/'+topic.steps.reduce((n,s)=>n+s.questions.length,0));
    assert.equal(await get('[data-retest-submitted]').innerText(),'0/'+topic.steps.length);
    assert.equal(await get('[data-learner-answers],[data-learner-hint],[data-reviewed-priors]').count(),0);
    report.untouched.push(id);
  }
  assert.deepEqual(report.reviews.map(r=>[r.from,r.to]),expected);
  assert.equal(report.reviews.filter(r=>r.sameUnit).length,6);
  assert.equal(report.reviews.filter(r=>!r.sameUnit&&r.sameGrade).length,2);
  assert.equal(report.reviews.filter(r=>!r.sameGrade).length,4);
  assert.equal(report.steps.length,6);assert.equal(report.teacher.length,6);
  assert.equal(report.audio.length,48);assert.deepEqual(issues,[]);report.passed=true;
}catch(e){report.error=e.stack;process.exitCode=1;console.error(e.stack);await snap('failure').catch(()=>{});}
finally{
  report.ended=new Date().toISOString();await browser.close();
  writeFileSync(join(out,'summary.json'),JSON.stringify(report,null,2)+'\n');
}

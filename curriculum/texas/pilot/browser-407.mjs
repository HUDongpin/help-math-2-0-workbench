// Follow both Grade 4 links into 4-07 in a fresh student profile. Only
// visible controls create work. All expected responses come from the test
// key or from measuring the separate seven-by-three garden.
import assert from 'node:assert/strict';
import {mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {parseArgs} from 'node:util';
import {openRun, pilot, key, digest} from './browser-observe.mjs';
import {exploreProducts} from './browser-products.mjs';
import {exploreAngles} from './browser-angles.mjs';

const {values:{origin,lang,out}}=parseArgs({options:{
  origin:{type:'string'},lang:{type:'string'},out:{type:'string'},
}});
assert(origin && out && ['en','es'].includes(lang));
const es=lang==='es', L=es?1:0, other=es?'en':'es';
const topic=id=>pilot.topics.find(t=>t.id===id);
const geometry=topic('geometry');
const [formulas,garden]=geometry.steps;
const supports=['3.7B','3.6C','4.4C','4.6D'];
const reviewed=es?'4.6D':'4.4C';
const submitted=es?[21,20]:[20,21];
const expected=[2*(7+3),7*3];
const status=es?'review':'match';
const firstCheck=formulas.questions.findIndex(q=>q.kind==='check');
const answers=code=>key[code].practice+key[code].check;
const right='ABC'.indexOf(answers('4.5C')[firstCheck]), wrong=(right+1)%3;
const stamp=()=>new Date().toISOString();
const report={revision:pilot.revision,origin,lang,started:stamp(),passed:false,issues:[],checks:[],images:{},
  script:digest(readFileSync(import.meta.filename)),reviewed,opened:[],submitted,expected,status,audio:[]};
const stage='[data-texas-stage]', galaxy='[data-texas-galaxy=geometry]';
const finish='[data-texas-finished=geometry]', transfer='[data-garden-transfer]';
const gardenResult='[data-garden-values="'+submitted.join(',')+'"][data-garden-result="'+status+'"]';
const priorLink=code=>'[data-galaxy-support="'+code+'"]';
const teacherRow=code=>'[data-teacher-step="'+code+'"]';

async function exercise(run){
  const {page,get,click,visible,next,sound,snap,note,view,studio}=run;
  const capture=async(name,selector)=>{
    await view(name);
    report.images[name]=await snap(name,selector);
  };
  const pass=message=>{
    report.checks.push(message);
    note('geometry-407',{message});
    console.log(lang,message);
  };
  const listen=async(activity,slug)=>{
    const seconds=await sound(activity,{slug,exercise:true});
    report.audio.push({slug,clip:activity.clip[L],seconds});
  };
  const at=async(step,kind,activity=step,locale=lang)=>{
    await visible('html[lang="'+locale+'"] '+stage+'[data-texas-stage="'+step.codes[0]+'"]'+
      '[data-activity="'+kind+'"][data-texas-id="'+activity.id+'"]');
    assert.equal(await get('[data-texas-lesson]').getAttribute('data-texas-lesson'),'geometry');
    assert.equal(await get('[data-pilot-revision]').getAttribute('data-pilot-revision'),pilot.revision);
    assert.equal(await get('audio[data-texas-audio]').getAttribute('src'),
      '/api/texas-pilot/audio/'+pilot.tracks[activity.clip[locale==='es'?1:0]].name);
  };
  const prior=async(code,from)=>{
    const path=pilot.topics.find(t=>t.steps.some(s=>s.codes.includes(code)));
    const step=path.steps.find(s=>s.codes.includes(code));
    await at(step,'review');
    await visible('[data-review-from="'+from+'"]');
    await visible('[data-'+path.lab+'-lab="'+code+'"][data-lab-complete=false]');
    assert.equal(await get('[data-texas-cue]').innerText(),step.cues[0][L]);
    assert(await get(next).isDisabled());
    return step;
  };
  const emptyPath=async id=>{
    const path=topic(id);
    const total=path.steps.reduce((n,s)=>n+s.questions.length,0);
    await visible('[data-teacher-stats="'+id+'"]');
    assert.equal(await get('[data-stat=steps]').innerText(),'0/'+path.steps.length);
    assert.equal(await get('[data-stat=solved]').innerText(),'0/'+total);
    assert.equal(await get('[data-retest-submitted]').innerText(),'0/'+path.steps.length);
  };
  const stars=async n=>{
    await visible(galaxy);
    const earned=await get(galaxy+' [data-planet][data-status=earned]').evaluateAll(nodes=>nodes.map(el=>el.dataset.planet));
    assert.deepEqual(earned,['4.5C','4.5D'].slice(0,n));
    assert.equal(await get('[data-garden-reopen]').count(),n===2?1:0);
  };
  const locked=async()=>{
    assert(await get(next).isDisabled());
    assert.equal(await get('[data-lab-complete]').getAttribute('data-lab-complete'),'false');
  };
  const solvedModel=async()=>{
    await visible('[data-lab-complete=true]');
    await visible(stage+'[data-texas-complete=true]');
    await visible(next+':enabled');
  };
  const useSquare=async slug=>{
    await listen(formulas,slug);
    await locked();
    await click('[data-lab-action=larger]');await locked();
    assert((await get('[data-lab-complete]').innerText()).includes('4 × 4 = 16'));
    await click('[data-lab-action=smaller]');await locked();
    await click('[data-lab-action=smaller]');await solvedModel();
    const lengths=await get('[data-lab-complete] svg rect[stroke-width="6"]').evaluate(
      r=>[r.width.baseVal.value,r.height.baseVal.value]);
    assert.deepEqual(lengths,[84,84]);
    assert((await get('[data-lab-complete]').innerText()).includes('4 × 2 = 8'));
  };
  const useRulers=async()=>{
    await listen(garden,'measurement');
    await locked();
    const fill=(name,value)=>get('[data-lab-input="'+name+'"]').fill(String(value));
    await fill('perimeter',35);await fill('area',24);await click('[data-lab-action=check]');await locked();
    await fill('perimeter',24);await click('[data-lab-action=check]');await locked();
    await fill('area',35);await click('[data-lab-action=check]');await solvedModel();
    const text=await get('[data-lab-complete]').innerText();
    assert(text.includes('24 cm')&&text.includes('35 cm²'),text);
  };
  const verifyOpen=async q=>{
    await at(formulas,'check',q);
    assert.equal(await get('[data-question-kind] legend').innerText(),q.prompt[L]);
    assert((await get('[data-question-kind]').innerText()).includes(formulas.prompt[L]));
    await visible('[data-choice="'+wrong+'"][data-result=wrong]:disabled');
    assert((await get('[data-feedback=retry]').innerText()).includes(q.hint[L]));
    assert.equal(await get('[data-choice][data-result]').count(),1);
    assert(await get(next).isDisabled());
  };
  const solveQuestions=async step=>{
    const code=step.codes[0], sequence=answers(code);
    assert.equal(step.questions.length,5);assert.equal(sequence.length,5);
    for(const [j,q] of step.questions.entries()){
      await at(step,q.kind,q);
      assert(await get(next).isDisabled());
      await listen(q,code+'-question-'+j);
      const choice='ABC'.indexOf(sequence[j]);
      assert(choice>=0 && await get(next).isDisabled());
      if(code==='4.5C' && j===firstCheck){
        await click('[data-choice="'+wrong+'"]');await visible('[data-feedback=retry]');
        await click('[data-texas-hint]');await verifyOpen(q);
        await capture('interrupted-check',stage);
        await click('[data-review-prior="'+reviewed+'"]');
        const model=await prior(reviewed,code);
        await listen(model,'review-'+reviewed);await locked();
        const actions=await (es?exploreAngles:exploreProducts)(page,reviewed,lang);
        await solvedModel();
        note('review-completed',{reviewed,actions});
        await capture('review-complete',stage);
        await click(next);await verifyOpen(q);
        await page.reload();await verifyOpen(q);
        await capture('restored-check',stage);
        await click('[data-lesson-galaxy]');await stars(0);
        await visible(priorLink(reviewed)+' [aria-label="'+(es?'Repasado':'Reviewed')+'"]');
        await click('[data-galaxy-start]');await verifyOpen(q);
        pass('A completed '+reviewed+' review preserved the 4.5C prompt, first error and requested hint after reload.');
      }
      await click('[data-choice="'+choice+'"]');await visible('[data-feedback=correct]');
      assert((await get('[data-feedback=correct]').innerText()).includes(q.why[L]));
      await visible(next+':enabled');await click(next);
    }
    await at(step,'retest',step.retest);
    await listen(step.retest,code+'-retest');
    for(const [i,value] of key[code].retest.entries()) {
      await get('[data-retest-field="'+i+'"]').fill(String(value));
    }
    await click('[data-submit-retest]');
    await visible('[data-retest-result=match]');
    await click(next);
  };
  const endScores=async()=>{
    await visible(finish);
    for(const [name,value] of Object.entries({steps:'2/2',solved:'10/10','first-try':'9',retried:'1'})){
      assert.equal(await get(finish+' [data-'+name+']').innerText(),value);
    }
  };
  const savedGarden=async(parent,locale)=>{
    const block=parent+' '+transfer+'[lang="'+locale+'"]';
    await visible(block+' '+gardenResult);
    assert.deepEqual(await get(block+' '+gardenResult+' span strong').allTextContents(),submitted.map(String));
    assert.equal(await get(block+' :is(input,button)').count(),0);
    const text=await get(block).innerText();
    assert(text.includes('7 + 3 + 7 + 3 = 20 m') && text.includes('7 × 3 = 21 m²'),text);
  };
  const teacherScores=async locale=>{
    await visible('html[lang="'+locale+'"] [data-teacher-stats=geometry]');
    await visible('[data-assignment=geometry]');
    for(const [name,value] of Object.entries({steps:'2/2',solved:'10/10',first:'9',retry:'1',hints:'1'})){
      assert.equal(await get('[data-stat="'+name+'"]').innerText(),value);
    }
    assert.equal(await get('[data-teacher-step][data-complete=true]').count(),2);
    assert.equal(await get('[data-teacher-question]').count(),10);
  };
  const teacherGarden=async locale=>{
    const row=teacherRow('4.5D');
    await click(row+' summary');await savedGarden(row,locale);
    await visible(row+' [data-reviewed-priors="4.5C"]');
    assert.equal(await get(row+' [data-teacher-question]').count(),5);
  };

  assert.deepEqual(geometry.steps.map(s=>s.codes[0]),['4.5C','4.5D']);
  assert(geometry.steps.every(s=>s.unit==='4-07'&&s.retest));
  assert.equal(firstCheck,2);assert(right>=0);
  for(const id of ['products4','angles4']){
    await page.goto(studio+'&pilot='+id);await emptyPath(id);
    await visible('[data-teacher-to-407]');
    await capture('from-'+id,'[data-active-texas-topic="'+id+'"]');
    await click('[data-teacher-to-407]');await visible('[data-teacher-stats=geometry]');
    assert.equal(await get('[data-stat=steps]').innerText(),'0/2');
    assert.equal(await get('[data-stat=solved]').innerText(),'0/10');
  }
  pass('Both Grade 4 teacher links opened the original two-step, ten-question unit.');
  await click('[data-assign=geometry]');await visible('[data-assignment=geometry]');
  await click('[data-student-path]');await stars(0);
  await visible('[data-galaxy-detail="4.5C"]');
  assert.deepEqual(await get(galaxy+' [data-galaxy-support]').evaluateAll(nodes=>nodes.map(n=>n.dataset.galaxySupport)),supports);
  await capture('galaxy-supports',galaxy);
  for(const code of supports){
    await click(priorLink(code));await prior(code,'4.5C');
    await capture('open-'+code,stage);
    await click('[data-return-task]');await at(formulas,'lab');await locked();
    await click('[data-lesson-galaxy]');await stars(0);
    assert.equal(await get(priorLink(code)+' [aria-label]').count(),0);
    report.opened.push(code);
  }
  pass('Opened all four earlier examples from the Galaxy and returned without awarding stars.');
  await click('[data-galaxy-start]');await at(formulas,'lab');
  await useSquare('formulas');await capture('formulas-solved',stage);await click(next);
  await solveQuestions(formulas);
  await at(garden,'lab');await locked();
  await click('[data-review-prior="4.5C"]');await prior('4.5C','4.5D');
  await useSquare('review-formulas');await capture('formula-review',stage);
  await click(next);await at(garden,'lab');await locked();
  await click('[data-lesson-galaxy]');await stars(1);
  await click('[data-galaxy-start]');await at(garden,'lab');
  pass('The 4.5D refresher replayed the original 4.5C model and preserved exactly one earned star.');
  await useRulers();await capture('measurement-solved',stage);await click(next);
  await solveQuestions(garden);await endScores();
  assert.equal(report.audio.length,16);
  await visible(finish+' '+transfer);
  const field=name=>get('[data-garden-field="'+name+'"]');
  const submit='[data-garden-submit]';
  assert.equal(await field('perimeter').inputValue(),'');assert.equal(await field('area').inputValue(),'');
  assert(await get(submit).isDisabled());
  const plot=get(transfer+' svg');
  assert.deepEqual(await plot.locator('text').allTextContents(),['7 m','3 m']);
  assert.deepEqual(await plot.locator('rect').evaluate(r=>[r.width.baseVal.value,r.height.baseVal.value]),[224,96]);
  await capture('garden-task',finish);
  await field('perimeter').fill(String(submitted[0]));assert(await get(submit).isDisabled());
  await field('area').fill('3m');assert(await get(submit).isDisabled());
  await field('area').fill(String(submitted[1]));assert(await get(submit).isEnabled());
  await click(submit);await savedGarden(finish,lang);await endScores();
  await capture('garden-saved',finish);
  await page.reload();await endScores();await savedGarden(finish,lang);
  await click('[data-back-galaxy]');await stars(2);
  await click('[data-garden-reopen]');await endScores();await savedGarden(finish,lang);
  await capture('garden-reopened',finish);
  pass('The optional garden response stayed read-only after refresh and reopening, with two stars and ten guided answers unchanged.');

  // Switch languages through the actual lesson before checking the translated
  // teacher record. The end screen has no language selector of its own.
  await click('[data-back-galaxy]');await stars(2);
  await click('[data-planet="4.5D"]');await visible('[data-galaxy-detail="4.5D"]');
  await click('[data-galaxy-start]');await at(garden,'lab');
  await click('[data-texas-language]');await at(garden,'lab',garden,other);
  await click('[data-lesson-galaxy]');await stars(2);
  await click('[data-garden-reopen]');await endScores();await savedGarden(finish,other);
  await page.goto(origin+(other==='es'?'/es':'/')+'?role=teacher&screen=texas&pilot=geometry');
  await teacherScores(other);await teacherGarden(other);
  pass('The alternate language showed the same submitted values to the learner and the teacher.');
  await page.goto(studio+'&pilot=geometry');await teacherScores(lang);
  for(const id of ['products4','angles4','measure3']){
    await click('[data-teacher-topic="'+id+'"]');await emptyPath(id);
  }
  await click('[data-teacher-topic=geometry]');await teacherScores(lang);
  await capture('teacher-results','[data-active-texas-topic=geometry]');
  const first=teacherRow('4.5C');
  await click(first+' summary');
  await visible(first+' [data-reviewed-priors="'+reviewed+'"]');
  const interrupted=first+' [data-teacher-question="'+formulas.questions[firstCheck].id+'"]';
  await visible(interrupted+' [data-learner-answers="'+'ABC'[wrong]+'ABC'[right]+'"]');
  await visible(interrupted+' [data-hint-at="1"]');
  await click(first+' summary');
  await teacherGarden(lang);await capture('teacher-garden',teacherRow('4.5D'));
  await page.reload();await teacherScores(lang);await teacherGarden(lang);
  pass('The teacher retained both reviews, one corrected answer and one hint. All three earlier paths remained uncredited.');
  Object.assign(report,{steps:2,solved:10,first:9,retried:1,hints:1});
  assert.equal(Object.keys(report.images).length,18);
}

mkdirSync(out,{recursive:true});
let run;
try{
  run=await openRun({origin,lang,out,width:1440,height:1550});
  report.issues=run.issues;
  await exercise(run);
  assert.deepEqual(report.issues,[]);
  report.passed=true;
}catch(error){
  report.error=String(error.stack??error);
  console.error(report.error);
  if(run)await run.snap('failure').catch(()=>{});
  process.exitCode=1;
}finally{
  if(run)await run.browser.close();
  report.ended=stamp();
  writeFileSync(join(out,'summary.json'),JSON.stringify(report,null,2)+'\n',{flag:'wx'});
}

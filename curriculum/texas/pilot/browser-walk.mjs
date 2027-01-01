// A real My Lesson walk. This script never writes storage, adjusts playback
// speed, seeks an audio element, or overwrites the learner's answers.
import {readFileSync, writeFileSync, mkdirSync} from 'node:fs';
import {join,resolve} from 'node:path';
import assert from 'node:assert/strict';
import {parseArgs} from 'node:util';
import {openRun,pilot,digest,key} from './browser-observe.mjs';
import {exploreInvestigation} from './browser-investigation.mjs';
import {exploreAddition} from './browser-addition.mjs';
import {exploreMultiplication} from './browser-multiplication.mjs';
import {exploreDivision} from './browser-division.mjs';
import {exploreProducts} from './browser-products.mjs';
import {explorePatternStrip} from './browser-pattern-strip.mjs';
import {explorePatternTable} from './browser-pattern-table.mjs';
import {exploreDecimalGrids} from './browser-decimal-grids.mjs';
import {exploreDecimalLines,placeDecimalStepMarkers} from './browser-decimal-lines.mjs';
import {exploreDecimalColumns} from './browser-decimal-columns.mjs';
import {exploreTimeMeasures} from './browser-time-measures.mjs';
import {exploreCategoryGraphs} from './browser-category-graphs.mjs';
import {exploreFractionParts} from './browser-fraction-parts.mjs';
import {exploreFractionLines} from './browser-fraction-lines.mjs';
import {exploreAngles} from './browser-angles.mjs';
import {exploreMeasurement} from './browser-measurement.mjs';
import {explorePlaceValue} from './browser-place-value.mjs';

const {values:args}=parseArgs({options:{
  origin:{type:'string'},out:{type:'string'},lang:{type:'string'},topic:{type:'string'},
  scope:{type:'string'},probe:{type:'boolean'},width:{type:'string'},height:{type:'string'},
}});
assert(args.origin&&args.out&&args.lang);
const lang=args.lang, L=lang==='es'?1:0;
const out=resolve(args.out);
const scope=args.scope??'all';
const expanded=pilot.topics.filter(t=>t.lab==='investigation');
assert(expanded.some(t=>t.id===scope)||['all','batch-a','batch-b1','batch-b2','batch-b3','batch-c1','batch-c2','batch-c3','batch-c4','regression'].includes(scope));
const batch=t=>t.lab==='investigation'?t.id:t.lab==='place-value'?'batch-a':['addition','multiplication'].includes(t.lab)?'batch-b1':
  ['division','measurement'].includes(t.lab)?'batch-b2':
  ['products','angles'].includes(t.lab)?'batch-b3':t.lab==='fractions'?'batch-c1':
  ['time-measures','category-graphs'].includes(t.lab)?'batch-c2':t.lab==='decimals'?'batch-c3':t.lab==='patterns'?'batch-c4':'regression';
const selected=pilot.topics.filter(t=>(!args.topic||t.id===args.topic) &&
  (scope==='all'||scope===batch(t)));
assert(selected.length);
const run=await openRun({origin:args.origin,lang,out,width:Number(args.width||1440),height:Number(args.height||960)});
const {page,get,click,visible,snap,view,note,issues,next,sound}=run;
const summary={scope,
  investigationAdapter:digest(readFileSync(join(import.meta.dirname,'browser-investigation.mjs'))),
  patternAdapters:['strip','table'].map(which=>digest(readFileSync(join(import.meta.dirname,'browser-pattern-'+which+'.mjs')))),
  decimalAdapters:['grids','lines','columns'].map(which=>digest(readFileSync(join(import.meta.dirname,'browser-decimal-'+which+'.mjs')))),
  timeAdapter:digest(readFileSync(join(import.meta.dirname,'browser-time-measures.mjs'))),
  chartsAdapter:digest(readFileSync(join(import.meta.dirname,'browser-category-graphs.mjs'))),
  partsAdapter:digest(readFileSync(join(import.meta.dirname,'browser-fraction-parts.mjs'))),
  linesAdapter:digest(readFileSync(join(import.meta.dirname,'browser-fraction-lines.mjs'))),
  productsAdapter:digest(readFileSync(join(import.meta.dirname,'browser-products.mjs'))),
  anglesAdapter:digest(readFileSync(join(import.meta.dirname,'browser-angles.mjs'))),
  divisionAdapter:digest(readFileSync(join(import.meta.dirname,'browser-division.mjs'))),
  measurementAdapter:digest(readFileSync(join(import.meta.dirname,'browser-measurement.mjs'))),
  additionAdapter:digest(readFileSync(join(import.meta.dirname,'browser-addition.mjs'))),
  multiplicationAdapter:digest(readFileSync(join(import.meta.dirname,'browser-multiplication.mjs'))),
  placeAdapter:digest(readFileSync(join(import.meta.dirname,'browser-place-value.mjs'))),started:new Date().toISOString(),lang,revision:pilot.revision,origin:args.origin,
  script:digest(readFileSync(import.meta.filename)),observer:digest(readFileSync(join(import.meta.dirname,'browser-observe.mjs'))),
  expectedAnswers:digest(readFileSync(join(import.meta.dirname,'expected-answers.json'))),
  probe:Boolean(args.probe),results:[],issues};
const save=()=>writeFileSync(join(out,'summary.json'),JSON.stringify(summary,null,2)+'\n');
const inspect=(message,details={})=>{console.log(new Date().toISOString(),message);note('milestone',{message,...details});save();};
const attribute=(s,n)=>get(s).getAttribute(n);
const stage='[data-texas-stage]';
const waitStage=async id=>{
  await visible(`[data-texas-id="${id}"]`);
  assert.equal(await attribute('[data-texas-lesson]','data-pilot-revision'),pilot.revision);
  assert.equal(await get('main.whole-lesson-page.lesson-shell2[data-host-presentation="modern-wide"]').count(),1);
  assert.equal(await attribute('main','data-public-release'),'false');
  assert.equal(await attribute('main','data-current-animation-id'),id);
};
const dataChoices={'7.6G':'third','7.12A':'class-b','7.6F':'school','7.12C':'washington-15'};
const moneyChoices={
  '7.13A':['tax-25'],'7.13F':['offer-1'],'7.13E':['year-3'],'7.13B':['reserve-40'],'7.13D':['hours-120'],'7.13C':['repay-20'],
  '8.12E':['pay-2'],'8.12A':['rate-4','years-1'],'8.12B':['rate-2','months-2'],'8.12D':['year-5'],
  '8.12C':['deposits-3'],'8.12F':['buy-1'],'8.12G':['program-4','months-30'],
};
const targets={'7.13A':'$25','7.13F':'$145','7.13E':'$4.62','7.13B':'20%','7.13D':'$20',
  '7.13C':'$220','8.12E':L?'Crédito':'Credit','8.12A':'$30','8.12B':'$6','8.12D':'$3.81',
  '8.12C':'$630.50','8.12F':'$20','8.12G':'$70'};
// Check all of the additional settings before the target, so that an
// incorrect choice cannot silently award completion. Expected readouts
// are supplied separately from the production calculator.
const alternatives={
  '7.13A':{'tax-16':'?','tax-475':'?'},
  '7.13F':{'offer-0':'$148.75','offer-2':'$151'},
  '7.13E':{'year-1':'$33.75','year-2':'$1.52'},
  '7.13B':{'reserve-20':'10%','reserve-30':'15%','reserve-50':'25%'},
  '7.13D':{'hours-200':'$12','hours-160':'$15'},
  '7.13C':{'repay-0':'$220','repay-40':'$220','repay-60':'$220'},
  '8.12E':{'pay-0':L?'Efectivo':'Cash','pay-1':L?'Débito':'Debit'},
  '8.12A':{},'8.12B':{},
  '8.12D':{'year-1':'$10.50','year-2':'$0.37','year-3':'$1.12','year-4':'$2.26'},
  '8.12C':{'deposits-1':'$200','deposits-2':'$410','deposits-4':'$862.03'},
  '8.12F':{'buy-0':'−$5'},
  '8.12G':{},
};
for(const r of [5,6,4])for(const term of [3,2,1]){
  if(r!==4||term!==1)alternatives['8.12A']['years-'+term+' rate-'+r]='$'+Math.abs(5*r*term-50);
}
for(const r of [1,3,2])for(const term of [4,3,2]){
  if(r!==2||term!==2)alternatives['8.12B']['months-'+term+' rate-'+r]='$'+Math.abs(2*r*term+4-6);
}
for(const years of [2,4])for(const term of [20,24,30]){
  // Set the months first when moving off the 2-year plan so 4+30 is last.
  const amount=(years===2?1200:2100)/term;
  const display=Number.isInteger(amount)?String(amount):amount.toFixed(2);
  if(years!==4||term!==30)alternatives['8.12G']['months-'+term+' program-'+years]='$'+display;
}
// Check the same post-interaction state before moving on. Keep supplemental
// small-screen images separate from the ordered walk evidence.
async function responsive(slug){
  const original=page.viewportSize();
  const initial=await get(stage).evaluate(el=>[performance.timeOrigin,el.dataset.texasId,el.dataset.texasComplete]);
  const sizes=[[390,844],[768,1024]];
  for (const [width,height] of sizes) {
    await page.setViewportSize({width,height});
    await page.evaluate(()=>document.fonts.ready);
    await page.waitForTimeout(175);
    await view(slug+'-'+width);
    const state=await get(stage).evaluate(el=>{
      const bounds=el.getBoundingClientRect();
      const outside=[...el.querySelectorAll('button,input,h1,h2,legend,output,p,[data-pv-expression]')].filter(n=>{
        const r=n.getBoundingClientRect();
        return r.width>0 && (r.left<bounds.left-1||r.right>bounds.right+1);
      }).map(n=>[n.tagName,n.textContent?.slice(0,45)]);
      return {identity:[performance.timeOrigin,el.dataset.texasId,el.dataset.texasComplete],outside,
        width:el.clientWidth,scroll:el.scrollWidth};
    });
    const file=slug+'-'+width+'.png';
    const bytes=await get(stage).screenshot({path:join(out,file)});
    note('reflow',{slug,width,file,sha256:digest(bytes),...state});
    assert.deepEqual(state.identity,initial);
    assert.deepEqual(state.outside,[],slug+' '+width+' '+JSON.stringify(state.outside));
    assert(state.scroll<=state.width+2,slug+' '+JSON.stringify(state));
  }
  await page.setViewportSize(original);
  await page.waitForTimeout(180);
  await waitStage(initial[1]);
}
async function model(code,slug){
  const start=await snap(slug+'-task',stage);
  const used=[];
  const press=async sel=>{used.push(sel);await click(sel);};
  const locked=async()=>{assert(await get(next).isDisabled());assert.equal(await attribute('[data-lab-complete]','data-lab-complete'),'false');};
  if(await get('[data-investigation]').count()){
    const step=selected.flatMap(t=>t.steps).find(s=>s.codes[0]===code);
    used.push(...await exploreInvestigation(run,step,key[code],lang));
  }else if(await get('[data-patterns-lab]').count()){
    const explore=code==='4.5A'?explorePatternStrip:explorePatternTable;
    used.push(...await explore(page,code,lang));
  }else if(await get('[data-decimals-lab]').count()){
    const explore=code==='4.4A'?exploreDecimalColumns:['4.3G','4.2H'].includes(code)?exploreDecimalLines:exploreDecimalGrids;
    used.push(...await explore(page,code,lang));
  }else if(await get('[data-time-measures-lab]').count()){
    used.push(...await exploreTimeMeasures(page,code,lang));
  }else if(await get('[data-category-graphs-lab]').count()){
    used.push(...await exploreCategoryGraphs(page,code,lang));
  }else if(await get('[data-fractions-lab]').count()){
    const explore=['3.3A','3.7A','3.3B','3.3F','3.3G'].includes(code)?exploreFractionLines:exploreFractionParts;
    used.push(...await explore(page,code,lang));
  }else if(await get('[data-products-lab]').count()){
    used.push(...await exploreProducts(page,code,lang));
  }else if(await get('[data-angles-lab]').count()){
    used.push(...await exploreAngles(page,code,lang));
  }else if(await get('[data-division-lab]').count()){
    used.push(...await exploreDivision(page,code,lang));
  }else if(await get('[data-measurement-lab]').count()){
    used.push(...await exploreMeasurement(page,code,lang));
  }else if(await get('[data-addition-lab]').count()){
    used.push(...await exploreAddition(page,code,lang));
  }else if(await get('[data-multiplication-lab]').count()){
    used.push(...await exploreMultiplication(page,code,lang));
  }else if(await get('[data-place-lab]').count()) {
    used.push(...await explorePlaceValue(page,code,lang));
  } else if(code==='4.5C'){
    await press('[data-lab-action="larger"]');
    assert((await get('[data-lab-complete]').innerText()).includes('4 × 4 = 16'));await locked();
    await press('[data-lab-action="smaller"]');await locked();
    await press('[data-lab-action="smaller"]');
  }
  else if(code==='4.5D'){
    await get('[data-lab-input="perimeter"]').fill('35');
    await get('[data-lab-input="area"]').fill('24');
    await press('[data-lab-action="check"]');await locked();
    await get('[data-lab-input="perimeter"]').fill('24');
    await press('[data-lab-action="check"]');await locked();
    for(const [field,n] of [['perimeter','24'],['area','35']]){
      await get(`[data-lab-input="${field}"]`).fill(n);
      used.push(field+'='+n);
    }
    await press('[data-lab-action="check"]');
  } else if(dataChoices[code]){
    const choices=await get('[data-lab-choice]').evaluateAll(els=>els.map(el=>el.dataset.labChoice));
    assert.equal(choices.length,3);
    for(const other of choices.filter(v=>v!==dataChoices[code])){
      await press('[data-lab-choice="'+other+'"]');await locked();
    }
    await press('[data-lab-choice="'+dataChoices[code]+'"]');
  }else{
    const adjust=async names=>{for(const name of names)await press('[data-finance-action="'+name+'"]');};
    for(const [combo,expected]of Object.entries(alternatives[code])){
      await adjust(combo.split(' '));await locked();
      const value=await get('[data-finance-value]').innerText();
      assert.equal(value,expected,code+' '+combo+' '+value+' / '+expected);
      assert.equal(await attribute('[data-finance-feedback]','data-solved'),'false');
      if(combo==='deposits-4'){
        const figures=await get('[data-finance-lab]').innerText();
        assert(figures.includes('$800')&&figures.includes('$62.03')&&!figures.includes('$62.02'));
        await snap(slug+'-four-deposits',stage);
      }
      note('finance-alternative',{code,combo,value});
    }
    await adjust(moneyChoices[code]);
    assert.equal(await get('[data-finance-value]').innerText(),targets[code]);
  }
  await visible('[data-lab-complete="true"]');
  await visible('[data-texas-complete="true"]');
  await page.waitForFunction(()=>!document.querySelector('button[data-lesson-nav="action-next"]')?.disabled);
  // Let the new measurement and its animated drawing settle at the same state.
  await get(stage).evaluate(async element => {
    const changes=element.getAnimations({subtree:true}).filter(a=>a.effect?.getTiming().iterations!==Infinity);
    await Promise.allSettled(changes.map(a=>a.finished));
  });
  if(code==='4.5C') {
    const lengths=await get('[data-lab-complete] svg rect[stroke-width="6"]').evaluate(r=>[r.width.baseVal.value,r.height.baseVal.value]);
    assert.deepEqual(lengths,[84,84]);
  }
  const text=await get('[data-lab-complete]').innerText();
  if(targets[code])assert(text.includes(targets[code]),'Model outcome '+code+' '+text);
  if(code==='4.5C')assert(text.includes('4 × 2 = 8'),text);
  const finish=await snap(slug+'-lab',stage);
  assert.notEqual(start,finish,'No observable response to '+code);
  await responsive(slug+'-worked');
  note('lab',{code,used,text,start,finish});
}
async function plot(code){
  if(!['7.6G','7.12A'].includes(code))return;
  const series=code==='7.6G'?{books:[6,4,2]}:{A:[1,2,2,2,1,0,0,0],B:[3,2,1,1,0,0,0,1]};
  const first='[data-plot-dot="'+Object.keys(series)[0]+'-1"]';
  await click(first);
  assert.equal(await attribute(first,'data-count'),'1');
  await click('[data-plot-action="undo"]');
  assert.equal(await attribute(first,'data-count'),'0');
  await click(first);await click('[data-plot-action="clear"]');
  let total=0;
  for(const [group,counts]of Object.entries(series))for(const [j,n]of counts.entries()){
    const sel='[data-plot-dot="'+group+'-'+(j+1)+'"]';
    for(let k=0;k<n;k++)await click(sel);
    assert.equal(await attribute(sel,'data-count'),String(n));
    total+=n;
    if(code==='7.6G' && total===6){
      const gradient=await get('[data-plot-circle]').evaluate(el=>getComputedStyle(el).backgroundImage);
      assert.match(gradient,/rgb\(24, 100, 194\) (?:0% )?50%/);
      assert.match(gradient,/rgb\(224, 233, 246\)/);
      await snap('six-of-twelve-readers','[data-plot-total]');
      note('half-circle',{total,gradient});
    }
  }
  assert.equal(await attribute('[data-plot-total]','data-plot-total'),String(total));
  assert(await get(next).isDisabled());
  note('drawing',{code,series,total});
  await snap(code+'-drawing',stage);
}
async function question(step,q,slug,j,expected,wrongFirst){
  await waitStage(q.id);
  assert(await get(next).isDisabled(),'Next enabled before response '+q.id);
  const stem=await get(stage).innerText();
  assert(stem.includes(q.prompt[L]),'Incorrect language or prompt '+q.id);
  for(const text of q.choices) assert(stem.includes(text[L]),'Missing visible choice '+q.id+' '+text[L]);
  assert.equal(await attribute('[data-question-kind]','data-question-kind'),q.kind);
  if(q.kind==='practice')assert(stem.includes(q.source));
  if(q.kind==='warmup')assert(stem.includes(L?'Actividad inicial de Texas':'Texas warm-up'));
  if(q.id==='tx-7-net-surface-area-warmup-v1-2'){
    const net=get('[data-pyramid-net]');
    assert(await net.isVisible());
    assert.deepEqual(await net.locator('text').allTextContents(),['9','9','9','Base','9']);
    assert.match(await net.getAttribute('aria-label'),L?/triángulo central es la base/:/center triangle is the base/);
    assert.equal(await net.locator('path[stroke-dasharray]').count(),1);
    assert.equal(q.choices[q.answer][L],'27, 36');
  }
  const newDiagram=(['3-05','3-07','3-08','4-02','4-04'].includes(step.unit)&&q.kind!=='check')||(step.unit==='4-06'&&q.kind==='practice')||
    ['g04-l05-placement-052-q007','g04-l05-placement-052-q019','tx-4-powers-of-ten-products-warmup-v1-1'].includes(q.id);
  if(newDiagram||/^(g03-l09-placement-092-q0(05|07|20)|g04-l10-placement-045-q0(14|15|19|20|21)|g03-l03-placement-062-q01[34])$/.test(q.id)){
    const figure='[data-question-figure="'+q.id+'"] svg[role="img"]';
    await visible(figure);
    const stat=await get(figure).evaluate(el=>({width:el.getBoundingClientRect().width,rectangles:el.querySelectorAll('rect').length,
      shapes:el.querySelectorAll('path,rect,circle,ellipse,polygon,line').length,label:el.getAttribute('aria-label')}));
    assert(stat.width>210 && stat.shapes>0 && stat.label?.length>4,q.id);
    if(q.id==='g04-l10-placement-045-q021')assert.equal(stat.rectangles,32);
    if(newDiagram){
      if(step.unit==='4-04'){
        assert.equal(await attribute(figure,'data-pattern-figure'),q.id);
        if(step.codes[0]==='4.5A'){
          const parts=await get(figure+' [data-strip-part]').evaluateAll(rows=>rows.map(el=>[el.dataset.stripPart,Number(el.querySelector('rect').getAttribute('width'))]));
          assert.deepEqual(parts,q.id.endsWith('022')?[['$8',96],['$8',96],['r',168]]:Array(5).fill(['8',72]));
        }else{
          assert.equal(await get(figure+' [data-pattern-given]').textContent(),q.id.endsWith('007')?'9':'3');
          assert.equal(await get(figure+' [data-pattern-expression]').textContent(),q.id.endsWith('007')?'x + 3':'x × 8');
          assert.equal(await get(figure+' [data-pattern-missing]').textContent(),'?');
        }
      }
      if(step.unit==='4-02'){
        assert.equal(await attribute(figure,'data-decimal-figure'),q.id);
        const sums=await get(figure+' [data-coin-choice]').evaluateAll(xs=>xs.map(el=>
          Array.from(el.querySelectorAll('[data-face-value]')).reduce((n,x)=>n+Number(x.dataset.faceValue),0)));
        if(q.id.endsWith('055-q008'))assert.deepEqual(sums,[84,74,79]);
        if(q.id.endsWith('066-q011'))assert.equal(await get(figure+' [data-filled=true]').count(),5);
        if(q.id.endsWith('066-q022'))assert.equal(await get(figure+' [data-filled=true]').count(),7);
        const points=({'g05-l04-placement-053-q003':[390,480,485],'g05-l04-placement-053-q004':[40,60,140],
          'g04-l02-placement-066-q028':[120],'g04-l02-placement-066-q029':[590]})[q.id];
        if(points){
          const ticks=await get(figure+' [data-quiz-tick]').evaluateAll(xs=>xs.map(x=>[Number(x.dataset.quizTick),Number(x.getAttribute('x1'))]));
          assert.equal(ticks.length,q.id.endsWith('q003')?25:21);
          const actual=await get(figure+' [data-quiz-point] circle').evaluateAll(xs=>xs.map(x=>Number(x.getAttribute('cx'))));
          assert.deepEqual(actual,points.map(n=>ticks.find(([value])=>value===n)[1]));
        }
      }
      if(/^g03-l08-placement-060-q02[12]$/.test(q.id)){
        const [h,m]=q.id.endsWith('1')?[6,15]:[9,45];
        assert.equal(await attribute(figure+' [data-quiz-hour]','transform'),'rotate('+(h*30+m*.5)+')');
        assert.equal(await attribute(figure+' [data-quiz-minute]','transform'),'rotate('+m*6+')');
      }
      if(step.unit==='3-05'){
        assert.equal(await attribute(figure,'data-fraction-warmup'),q.id);
        if(await get(figure+' [data-fraction-index]').count()){
          const x=Number(await attribute(figure+' circle','cx'));
          const n=Number(await attribute(figure+' [data-fraction-index]','data-fraction-index'));
          assert.equal(x,35+40*n);assert.equal(await get(figure+' line').count(),9);
        }
      }
      if(/^g05-l13-placement-072-q00[456]$/.test(q.id)){
        assert.equal(await get(figure+' [data-angle-tick]').count(),181);
        assert.equal(await attribute(figure+' [data-scale-ray]','data-scale-ray'),({q004:'80',q005:'160',q006:'30'})[q.id.slice(-4)]);
      }
      if(q.id==='g04-l05-placement-052-q007')assert.equal(await get(figure+' [data-product-tile]').count(),121);
      if(q.id==='g04-l05-placement-052-q019')assert.equal(await get(figure+' [data-product-seat]').count(),1008);
    }
    note('bank-diagram',{id:q.id,...stat});
  }
  if(q.id==='shared-dat001-l04-p039-q015'){
    assert(stem.includes('80 < x < 90')&&stem.includes('70 < x < 80'));
  }
  await sound(q,{exercise:true,slug});
  if(q.kind==='check' && step.questions.find(x=>x.kind==='check').id===q.id) await plot(step.codes[0]);
  if(q.kind==='check' && ['7.6G','7.12A'].includes(step.codes[0])) {
    assert.equal(await attribute('[data-plot-total]','data-plot-total'),step.codes[0]==='7.6G'?'12':'16');
  }
  if(wrongFirst){
    await click('[data-texas-hint]');
    await visible('[data-feedback="hint"]');
    assert((await get('[data-feedback]').innerText()).includes(q.hint[L]));
    await click(`[data-choice="${(expected+1)%3}"]`);
    await visible('[data-feedback="retry"]');
    assert(await get(next).isDisabled());
    await snap(slug+'-retry',stage);
    if(selected.some(t=>t.steps[0].id===step.id)){
      await page.reload({waitUntil:'domcontentloaded'});
      await waitStage(q.id);await visible('[data-feedback="retry"]');
      assert(await get(next).isDisabled());
      note('resumed',{id:q.id});
    }
  }
  await click(`[data-choice="${expected}"]`);
  await visible('[data-feedback="correct"]');
  assert((await get('[data-feedback]').innerText()).includes(q.why[L]),q.id+' explanation');
  assert(!await get(next).isDisabled());
  assert.equal(await get('[data-choice][data-result="right"]').count(),1);
  await view(slug);
  await snap(slug+'-correct',stage);
  note('answer',{id:q.id,expected,wrongFirst,choice:q.choices[expected][L],questionKind:q.kind,index:j});
  await click(next);
}
async function independent(step,slug){
  const task=step.retest, code=step.codes[0];
  const entries=key[code].retest;
  await waitStage(task.id);
  const submit='[data-submit-retest]';
  assert(await get(next).isDisabled());
  assert(await get(submit).isDisabled());
  assert.equal(await get('[data-texas-hint],[data-retest-result],[data-review-prior]').count(),0);
  assert((await get(stage).innerText()).includes(task.prompt[L]));
  assert.equal(await get('[data-retest-field]').count(),entries.length);
  if(code==='3.7C'){
    assert.deepEqual(await get('[data-readback]').allTextContents(),['8:50','—','—']);
    assert.equal(await get('[data-independent-clocks] [data-quiz-hour]').count(),1);
  }
  if(code==='3.7D')assert.deepEqual(await get('[data-cooler] text').allTextContents(),['8 L','3 L','8 L','19 lb']);
  if(code==='3.7E'){
    await visible('[data-graduated=independent] [data-cup-steps="8"][data-level="5"]');
    assert.equal(await attribute('[data-water-top]','y'),'115');
    assert.equal(await get('[data-scale-tick]').count(),9);
    assert.equal(await attribute('[data-weight-hand]','transform'),'rotate(135)');
  }
  if(code==='3.8A'){
    assert.deepEqual(await get('[data-fruit]').evaluateAll(xs=>xs.map(x=>x.dataset.fruit)),
      ['apple','pear','orange','pear','apple','apple','orange','apple','pear','apple','apple','pear']);
    assert.equal(await get('[data-answer-bar][data-votes=blank]').count(),3);
  }
  if(code==='3.8B')assert.deepEqual(await get('[data-shell-bar]').evaluateAll(xs=>xs.map(x=>Number(x.getAttribute('width'))/66)),[4,3,2]);
  async function checkPattern(values){
    const shown=code==='4.5A'?await get('[data-bead-strip]').evaluate(el=>
        [el.dataset.aside,el.dataset.bags,el.dataset.shared,el.dataset.perBag]):
      await get('[data-pattern-response]').evaluateAll(rows=>rows.map(e=>e.dataset.value));
    assert.deepEqual(shown,values.map(v=>v===''?'blank':String(v)));
  }
  if(step.unit==='4-04')await checkPattern(entries.map(()=>''));
  const decimalFields={"4.2E":[1],"4.2G":[1],"4.3G":[0,1],"4.2H":[0,1,2],"4.2F":[3,4,5],"4.4A":[0,1]};
  if(step.unit==='4-02'){
    assert.equal(await get('[data-retest-field][inputmode=decimal]').count(),decimalFields[code].length);
    assert.equal(await get('[data-retest-grid]:not([data-count=blank]),[data-decimal-retest-point]:not([data-marker=blank])').count(),0);
  }
  await snap(slug+'-retest-question',stage);
  await sound(task,{exercise:true,slug:slug+'-retest'});
  if(code==='4.2H'){
    for(const placed of await placeDecimalStepMarkers(page,lang))note('decimal-marker',{code,...placed});
  }
  for(const [i,n]of entries.entries()){
    const field=get('[data-retest-field="'+i+'"]');
    assert((await field.locator('..').innerText()).includes(task.fields[i].label[L]));
    if(i===0) {
      await field.fill('12abc');
      assert(await get(submit).isDisabled());
      assert.equal(await field.getAttribute('aria-invalid'),'true');
      if(code==='3.2A')for (const invalid of ['05','10/2','5.00']){
        await field.fill(invalid);assert.equal(await field.getAttribute('aria-invalid'),'true');
      }
    }
    if(code==='3.7C'&&i<4)for(const bad of (i%2?['60','90']:['0','13'])){
      await field.fill(bad);
      assert.equal(await field.getAttribute('aria-invalid'),'true');
      assert(await get(submit).isDisabled());
    }
    if(code==='3.4C' && i===1){
      await field.fill('100');
      assert.equal(await field.getAttribute('aria-invalid'),'true');
      assert(await get(submit).isDisabled());
    }
    if(code==='3.3C'&&i===1){
      await field.fill('0');assert.equal(await field.getAttribute('aria-invalid'),'true');assert(await get(submit).isDisabled());
    }
    if(step.unit==='4-04'){
      for(const bad of ['-1','3.5','1e1','12/2']){
        await field.fill(bad);assert.equal(await field.getAttribute('aria-invalid'),'true');assert(await get(submit).isDisabled());
      }
      if(code==='4.5A'){
        await click('[data-bead-field="'+i+'"]');
        assert(await field.evaluate(n=>document.activeElement===n));
      }
      await field.fill(String(n));
      await checkPattern(entries.map((value,k)=>k<=i?value:''));
    }else if(step.unit==='4-02'){
      const decimal=decimalFields[code].includes(i);
      for(const raw of (decimal?['0.333','0,499','3/10','7.','1e1']:['101','2.1','-1'])){
        await field.fill(raw);assert.equal(await field.getAttribute('aria-invalid'),'true');assert(await get(submit).isDisabled());
      }
      const marker=code==='4.3G'?['A','B'][i]:null;
      if(marker){
        const line='[data-decimal-retest-point="'+marker+'"]';
        const knob=get('[data-retest-handle="'+marker+'"]');
        const goal=Math.round(n*100);let count=goal;
        while(count>=10){await knob.press('PageUp');count-=10;}
        for(let j=0;j<count;j++)await knob.press('ArrowRight');
        assert.equal(await attribute(line,'data-marker'),String(goal));
        assert.equal(Number(await field.inputValue()),n);
        note('decimal-marker',{code,marker,value:goal});
      }else if(!decimal&&code!=='4.3G'){
        const grid='[data-retest-grid="'+i+'"]';
        await click('[data-retest-cell="'+i+'-'+(n-1)+'"]');
        await get('[data-grid-adjust="'+i+'-plus"]').press('Enter');
        assert.equal(await attribute(grid,'data-count'),String(n));assert.equal(await field.inputValue(),String(n));
        assert.equal(await get(grid+' [data-retest-cell][aria-pressed=true]').count(),n);
        note('decimal-grid',{code,index:i,value:n});
      }else {
        await field.fill(decimal?n.toFixed(2).replace('.',L?',':'.'):String(n));
        assert.equal(await field.getAttribute('aria-invalid'),'false');
      }
    }else if(code==='3.8A'&&i<3){
      const category=['apple','pear','orange'][i];
      const bar=get('[data-retest-bar="'+category+'"]');
      for(let j=0;j<n;j+=2)await bar.press('ArrowRight');
      assert.equal(await field.inputValue(),String(n));
      assert.equal(await attribute('[data-answer-bar="'+category+'"]','data-votes'),String(n));
      note('independent-bar',{code,category,value:n});
    }else if(code==='3.7A'||(code==='3.3G'&&i<2)){
      const line='[data-independent-lines] [data-line-index="'+i+'"]';
      assert.equal(await attribute(line,'data-marker'),'none');
      await click(line+' [data-mark-eighth="'+(n-1)+'"]');
      await page.keyboard.press('ArrowRight');
      assert.equal(await attribute(line,'data-marker'),String(n));
      assert.equal(await field.inputValue(),String(n));
      note('independent-mark',{code,index:i,value:n});
    }else if(code==='3.2C' && i===2) {
      await get('[data-retest-line]').press('ArrowLeft');
      assert.equal(await field.inputValue(),'6450');
      assert.equal(await get('[data-retest-point]').innerText(),'6,450');
    } else if(step.board) {
      const sample=String(n).replace('.',L?',':'.');
      await field.fill(sample);
      assert.equal(await field.inputValue(),sample);
      assert.equal(await field.getAttribute('aria-invalid'),'false');
    } else await field.fill(code==='4.2A' && i===2?'1/10':n.toLocaleString('en-US'));
    if(i<entries.length-1)assert(await get(submit).isDisabled());
    if((step.guidedRevision && i===0)||(step.board&&i===0&&selected.some(t=>t.steps[0].id===step.id))||(code==='3.2A' && i===3)||(code==='3.4C' && i===0)||(code==='3.4I' && i===1)||
        (code==='3.5D' && i===1)||(code==='3.6B' && i===0)||
        (code==='4.4D' && i===0)||(code==='4.7C' && i===0)||
        (['3.3C','3.7C','3.8A','4.2E','4.3G','4.4A','4.5A','4.5B'].includes(code)&&i===0)||(code==='3.7A' && i===1)){
      const prefix=entries.map((n,k)=>k<=i?String(n):'');
      await click('[data-texas-language]');
      await visible('html[lang="'+(L?'en':'es')+'"] [data-independent="'+code+'"]');
      await page.reload();await waitStage(task.id);
      await click('[data-texas-language]');await visible('html[lang="'+lang+'"] [data-independent="'+code+'"]');
      await click(run.button('previous'));await waitStage(step.questions.at(-1).id);
      await click(next);await waitStage(task.id);
      const restored=await get('[data-retest-field]').evaluateAll(fields=>fields.map(f=>f.value));
      assert.deepEqual(restored,prefix);
      if(step.unit==='4-04')await checkPattern(restored);
      if(code==='4.2E')await visible('[data-retest-grid="0"][data-count="58"]');
      if(code==='4.3G'){
        await visible('[data-decimal-retest-point=A][data-marker="30"]');
        await visible('[data-decimal-retest-point=B][data-marker=blank]');
      }
      if(code==='4.4A')assert.equal(await get('[data-balance="1"] span').first().innerText(),'14.43');
      if(code==='3.8A')assert.deepEqual(await get('[data-answer-bar]').evaluateAll(xs=>xs.map(x=>x.dataset.votes)),['6','blank','blank']);
      if(code==='3.7C')assert.deepEqual(await get('[data-readback]').allTextContents(),['8:50','—','—']);
      if(code==='3.7A')assert.deepEqual(await get('[data-line-index]').evaluateAll(xs=>xs.map(x=>x.dataset.marker)),['4','6','none']);
      assert(await get(submit).isDisabled() && await get(next).isDisabled());
      note('draft-restored',{code,lang,restored});
    }
  }
  assert(await get(next).isDisabled());
  await click(submit);
  await visible('[data-retest-result="'+(code==='4.4G'?'teacher':'match')+'"]');
  assert((await get(stage).innerText()).includes(task.why[L]));
  assert.equal(await get('[data-retest-field]:not([readonly]),[data-submit-retest]').count(),0);
  assert(!await get(next).isDisabled());
  assert.equal(await get('[data-independent-lines] button').count(),0);
  const values=await get('[data-retest-field]').evaluateAll(els=>els.map(e=>Number(e.value.replaceAll(',',''))));
  assert.deepEqual(values,entries);
  if(code==='3.7C')assert.deepEqual(await get('[data-readback]').allTextContents(),['8:50','9:25','9:35']);
  if(code==='3.8A'){
    assert.equal(await get('[data-retest-bar]').count(),0);
    assert.deepEqual(await get('[data-answer-bar]').evaluateAll(xs=>xs.map(x=>x.dataset.votes)),['6','4','2']);
  }
  if(step.unit==='4-04'){
    await checkPattern(entries);
    assert.equal(await get('[data-patterns-retest] :is(input,button,[role=slider])').count(),0);
  }
  if(step.unit==='4-02'){
    const frozen=await get('[data-retest-field][readonly]').evaluateAll(fields=>fields.map(f=>f.value));
    assert.deepEqual(frozen,entries.map((n,i)=>decimalFields[code].includes(i)?n.toFixed(2):String(n)));
    assert.equal(await get('[data-decimal-retest] :is(input,button,[role=slider])').count(),0);
    if(code==='4.4A')assert.deepEqual(await get('[data-balance] strong').allTextContents(),['14.43','19.29']);
  }
  await view(slug+'-retest');
  await snap(slug+'-retest-saved',stage);
  await responsive(slug+'-independent');
  note('independent',{code,values,id:task.id});
  await click(next);
}
async function walk(topic){
  const started=Date.now();
  const result={topic:topic.id,steps:0,items:0,labSeconds:0,attempts:0,correct:0};
  summary.results.push(result);
  const start=topic.steps[0].codes[0];
  await page.goto(run.studio,{waitUntil:'domcontentloaded'});
  await visible('[data-texas-studio]');
  await click('[data-teacher-topic="'+topic.id+'"]');
  await visible('[data-active-texas-topic="'+topic.id+'"]');
  await view(topic.id+'-studio');
  assert.equal(await get('[data-teacher-step]').count(),topic.steps.length);
  await click('[data-assign="'+topic.id+'"]');
  await visible('[data-assignment="'+topic.id+'"]');
  await snap(topic.id+'-assigned');
  await click('[data-student-path]');
  await visible('[data-texas-galaxy="'+topic.id+'"]');
  await visible('[data-galaxy-topic="'+topic.id+'"][data-assigned="true"]');
  await view(topic.id+'-galaxy');
  await snap(topic.id+'-galaxy');
  await click(`[data-planet="${topic.steps.at(-1).codes[0]}"]`);
  await visible('[data-galaxy-current]');
  assert.equal(await get('[data-galaxy-start]').count(),0);
  await click('[data-galaxy-current]');
  await visible(`[data-galaxy-detail="${start}"]`);
  await click('[data-galaxy-start]');
  for(const [index,step] of topic.steps.entries()) {
    const code=step.codes[0],slug=topic.id+'-'+code;
    const t0=Date.now();
    await waitStage(step.id);
    assert.equal(await attribute(stage,'data-beat'),'0');
    assert(await get(next).isDisabled());
    await view(slug);
    await click('[data-texas-terms]');
    const panel='[data-texas-words="'+code+'"]';
    await visible(panel);
    for(const [term,description]of step.terms)for(const [k,locale]of ['en','es'].entries()){
      // The lesson language is a dt/dd pair; the other language is one dd
      // holding its label (small), word (b) and definition (span).
      const [word,meaning]=k===L?['dt[lang="'+locale+'"]','dd[lang="'+locale+'"]']:
        ['dd[lang="'+locale+'"] > b','dd[lang="'+locale+'"] > span'];
      assert((await get(panel+' '+word).allTextContents()).includes(term[k]));
      assert((await get(panel+' '+meaning).allTextContents()).includes(description[k]));
    }
    if(!index)await snap(slug+'-vocabulary');
    note('vocabulary',{code,terms:step.terms.map(([term])=>term[L])});
    await page.getByRole('button',{name:L?'Cerrar herramienta':'Close tool',exact:true}).click();
    await get(panel).waitFor({state:'hidden'});
    assert(await get(next).isDisabled());
    const image=await snap(slug+'-start',stage);
    const duration=await sound(step,{exercise:true,inspect:true,slug});
    result.labSeconds+=duration;
    assert(await get(next).isDisabled(),'Listening alone unlocked step');
    await model(code,slug);
    if(!index||code==='7.6F'||code==='7.13E'||code==='8.12D')await snap(slug+'-player');
    await click(next);
    const expected=key[code].practice+key[code].check;
    assert.equal(expected.length,step.questions.length);
    for (const [j,q] of step.questions.entries()){
      const choice='ABC'.indexOf(expected[j]);
      assert(choice>=0);
      await question(step,q,slug+'-'+(j+1),j,choice,j===0);
      result.items++;result.correct++;result.attempts+=j===0?2:1;
      if(args.probe){
        await waitStage(step.questions[j+1].id);
        assert.equal(issues.length,0,JSON.stringify(issues));
        result.status='probe-passed';
        inspect('Probe passed '+slug,{seconds:(Date.now()-t0)/1000,image});
        return;
      }
    }
    if(step.retest) {
      await independent(step,slug);
      result.independent=(result.independent??0)+1;
    }
    result.steps++;
    result.seconds=(Date.now()-started)/1000;
    inspect(`${lang} ${code} · ${result.steps}/${topic.steps.length} steps · ${result.items} items`,
      {code,duration:(Date.now()-t0)/1000});
  }
  await visible('[data-texas-finished="'+topic.id+'"]');
  assert.equal(await get('[data-solved]').innerText(),result.items+'/'+result.items);
  assert.equal(await get('[data-retried]').innerText(),String(result.steps));
  assert.equal(await get('[data-first-try]').innerText(),String(result.items-result.steps));
  if(['products4','angles4'].includes(topic.id)){
    await visible('[data-continue-407]');assert((await attribute('[data-continue-407]','href')).includes('pilot=geometry'));
  }
  if(['decimals4','products4'].includes(topic.id))await visible('[data-continue-404][href*="pilot=patterns4"]');
  if(topic.id==='place4')await visible('[data-continue-402][href*="pilot=decimals4"]');
  if(topic.id==='decimals4')await visible('[data-continue-403][href*="pilot=products4"]');
  if(topic.id==='time3')await visible('[data-continue-308][href*="pilot=charts3"]');
  await snap(topic.id+'-complete');await view(topic.id+'-complete');
  await click('[data-back-galaxy]');
  await visible('[data-texas-galaxy="'+topic.id+'"]');
  assert.equal(await get('[data-planet][data-status="earned"]').count(),topic.steps.length);
  if(['products4','angles4'].includes(topic.id)){
    await visible('[data-galaxy-to-407]');assert((await attribute('[data-galaxy-to-407]','href')).includes('pilot=geometry'));
  }
  if(['decimals4','products4'].includes(topic.id))await visible('[data-galaxy-to-404][href*="pilot=patterns4"]');
  if(topic.id==='place4')await visible('[data-galaxy-to-402][href*="pilot=decimals4"]');
  if(topic.id==='decimals4')await visible('[data-galaxy-to-403][href*="pilot=products4"]');
  if(topic.id==='time3')await visible('[data-galaxy-to-308][href*="pilot=charts3"]');
  await snap(topic.id+'-earned');
  await page.getByRole('button',{name:L?'Docente':'Teacher',exact:true}).click();
  await click('[data-texas-nav="studio"]');
  await visible('[data-teacher-stats="'+topic.id+'"]');
  for(const [name,expected]of Object.entries({steps:result.steps+'/'+result.steps,solved:result.items+'/'+result.items,
    first:String(result.items-result.steps),retry:String(result.steps),hints:String(result.steps)})){
    assert.equal(await get(`[data-stat="${name}"]`).innerText(),expected);
  }
  assert.equal(await get('[data-teacher-step][data-complete="true"]').count(),topic.steps.length);
  for (const step of topic.steps){
    for (const [j,q] of step.questions.entries()){
      const row='[data-teacher-question="'+q.id+'"]';
      const right=String.fromCharCode(65+q.answer),wrong=String.fromCharCode(65+(q.answer+1)%3);
      assert.equal(await attribute(row+' [data-learner-answers]','data-learner-answers'),(j===0?wrong:'')+right);
      assert.equal(await get(row+' [data-learner-hint]').count(),j===0?1:0);
    }
  }
  if(topic.steps.some(s=>s.retest)) {
    assert.equal(await get('[data-retest-submitted]').innerText(),result.steps+'/'+result.steps);
    assert.equal(await get('[data-retest-pending]').innerText(),String(result.steps));
    for(const step of topic.steps) {
      const code=step.codes[0], row='[data-teacher-step="'+code+'"]';
      await click(row+' summary');
      const field=row+' [data-retest-response]';
      await visible(field);
      assert.equal(await attribute(field,'data-retest-response'),key[code].retest.join(','));
      await visible(row+' [data-retest-match=true]');
      if(step.board) {
        const model=row+' [data-board-review="'+code+'"]';
        await visible(model);
        const first=key[code].build.slice(),final=key[code].build,reason=key[code].reason;
        first[0]=Number((first[0]+1).toFixed(6));
        assert.equal(await attribute(model,'data-first-build'),first.join(','));
        assert.equal(await attribute(model,'data-final-build'),final.join(','));
        assert.equal(await get(model+' [data-investigation-table]').count(),2);
        assert.equal(await get(model+' :is(button,input)').count(),0);
        await visible(model+' [data-first-choice="'+(reason+1)%3+'"]');
        await visible(model+' [data-final-choice="'+reason+'"]');
        const text=await get(model).innerText();
        assert(text.includes(step.board.reason.choices[reason][L]));
        assert(text.includes(step.board.reason.choices[(reason+1)%3][L]));
        note('teacher-investigation',{code,first,final,initial:(reason+1)%3,reason});
      }
      if(code==='4.4H'){
        await visible(row+' [data-first-reason="0"] [data-final-reason="1"]');
        note('teacher-reason',{code,first:0,correct:1});
      }
      if(['3-05','3-07','3-08','4-02','4-04'].includes(step.unit)||['4.6A','4.7A','4.7C','4.7D','4.7E','4.6B'].includes(code)){
        const sketch=row+' [data-construction-sketch="'+code+'"]';
        await visible(sketch);
        const drawing=(await attribute(sketch,'data-drawing')).split(',').map(Number);
        assert.equal(await get(sketch+' :is(input,button,[tabindex])').count(),0);
        if(['3-07','3-08','4-02','4-04'].includes(step.unit)){
          const [first,final]=({'3.7D':['2,1,2','1,2,1'],'3.7E':['2,2,1,1','1,1,2,2']})[code]??['0','1'];
          await visible(sketch+' [data-first-explanation="'+first+'"]');
          await visible(sketch+' [data-final-explanation="'+final+'"]');
          if(code==='3.8A'){
            assert.equal(await get(row+' [data-retest-bar]').count(),0);
            assert.deepEqual(await get(row+' [data-answer-bar]').evaluateAll(xs=>xs.map(x=>x.dataset.votes)),['6','4','2']);
          }
        }
        if(code==='3.3F'||code==='3.3G'){
          await visible(sketch+' [data-first-explanation="0"]');
          await visible(sketch+' [data-final-explanation="1"]');
        }
        if(code==='3.7A'||code==='3.3G'){
          const markers=await get(row+' [data-line-index]').evaluateAll(xs=>xs.map(x=>Number(x.dataset.marker)));
          assert.deepEqual(markers,code==='3.7A'?[4,6,7]:[6,6]);
          assert.equal(await get(row+' [data-independent-lines] button').count(),0);
        }
        note('teacher-construction',{code,drawing});
      }
      if(code==='3.6B'){
        await visible(row+' [data-measure-sketch="A1,D1,E3,B4"]');
        note('teacher-sketch',{code,vertices:await attribute(row+' [data-measure-sketch]','data-measure-sketch')});
      }
      await visible(row+' [data-learner-hint][data-hint-at="0"]');
      await visible(row+' [data-first-unassisted="'+(step.questions.length-1)+'"]');
      assert((await get(row+' [data-retest-rubric]').innerText()).includes(step.retest.rubric[L]));
      await click(row+' [data-judge="advance"]');
      await visible(row+' [data-teacher-judgment="advance"]');
      await snap(topic.id+'-'+code+'-teacher',row);
      const original=page.viewportSize();
      await page.setViewportSize({width:390,height:844});
      await page.waitForTimeout(175);
      await view('teacher-'+code+'-390');
      const fit=await get(row+' [data-retest-response]').evaluate(table=>({
        width:table.getBoundingClientRect().width,scroll:table.scrollWidth,available:table.parentElement.clientWidth,
        cells:[...table.querySelectorAll('thead th,td')].filter(n=>n.scrollWidth>n.clientWidth+1).map(n=>n.textContent),
      }));
      note('teacher-fit',{code,fit});
      assert(fit.width<=fit.available+1 && fit.cells.length===0,JSON.stringify(fit));
      await page.setViewportSize(original);
      await page.waitForTimeout(170);
      note('teacher-review',{code,values:key[code].retest,decision:'advance'});
      await click(row+' summary');
    }
    assert.equal(await get('[data-retest-reviewed]').innerText(),String(result.steps));
  }
  await snap(topic.id+'-report');
  if(topic.id==='data'){
    for(const [code,dots] of [['7.6G',12],['7.12A',16]]){
      const row='[data-teacher-step="'+code+'"]';
      await click(row+' summary');
      await visible(row+' [data-plot-total="'+dots+'"]');
      assert.equal(await get(row+' [data-plot-dot]:enabled').count(),0,'Saved work should be read-only to the teacher');
      await snap('teacher-'+code+'-drawing',row+' [data-plot-total]');
      await click(row+' summary');
    }
  }
  await page.reload();await visible('[data-teacher-stats="'+topic.id+'"]');
  assert.equal(await get('[data-teacher-step][data-complete="true"]').count(),topic.steps.length);
  if(topic.steps.some(s=>s.retest)) {
    assert.equal(await get('[data-teacher-judgment=advance]').count(),topic.steps.length);
    assert.equal(await get('[data-retest-pending]').innerText(),'0');
    if(['time3','charts3','decimals4','patterns4'].includes(topic.id))assert.equal(await get('[data-teacher-step] [data-construction-sketch]').count(),topic.steps.length);
    if(topic.id==='fractions3')assert.equal(await get('[data-teacher-step] [data-construction-sketch]').count(),10);
    if(topic.id==='angles4')assert.equal(await get('[data-teacher-step] [data-construction-sketch]').count(),6);
    if(topic.id==='products4')assert.equal(await get('[data-first-reason="0"]').count(),1);
    if(topic.id==='measure3')assert.equal(await get('[data-teacher-step="3.6B"] [data-measure-sketch="A1,D1,E3,B4"]').count(),1);
  }
  assert.equal(issues.length,0,JSON.stringify(issues));
  result.status='passed';result.seconds=(Date.now()-started)/1000;
  inspect(lang+' '+topic.id+' passed',{...result});
}
try {
  for(const t of selected)await walk(t);
  summary.passed=true;
} catch(error) {
  summary.passed=false;
  summary.error=String(error.stack||error);
  note('failure',{error:summary.error});
  await snap('failure').catch(()=>{});
  console.error(summary.error);process.exitCode=1;
} finally {
  summary.ended=new Date().toISOString();
  save();
  await run.browser.close();
}

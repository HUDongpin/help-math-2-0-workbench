// Real local UI. An optional synthetic progress sheet enables revisiting every
// lesson title. No answers are submitted and no real learner profile is used.
import assert from 'node:assert/strict';
import {mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {parseArgs} from 'node:util';
import {chromium} from 'playwright';

const {values:{origin,out,lang,sheet,view,only}}=parseArgs({options:Object.fromEntries(
  ['origin','out','lang','sheet','view','only'].map(k=>[k,{type:'string'}]))});
assert.equal(new URL(origin).origin,origin);
assert.equal(new URL(origin).hostname,'127.0.0.1');
assert(['en','es'].includes(lang) && ['lesson','galaxy','teacher'].includes(view));
const read=name=>JSON.parse(readFileSync(join(import.meta.dirname,name),'utf8'));
const pilot=read('runtime.json'),titles=read('lesson-titles.json');
const i=lang==='es'?1:0, title=s=>titles[s.codes.join('+')][i];
const report={view,lang,revision:pilot.revision,syntheticProgress:Boolean(sheet),topics:[],issues:[]};
const widths=[1366,768,390];
mkdirSync(out,{recursive:true});
const browser=await chromium.launch();
const page=await browser.newPage({viewport:{width:1366,height:900},reducedMotion:'reduce'});
page.setDefaultTimeout(45000);
if(sheet){
  assert.equal(view,'lesson');
  await page.addInitScript(([key,raw])=>localStorage.setItem(key,raw),
    ['helpmath:texas-pilot:v2:'+pilot.revision,readFileSync(sheet,'utf8')]);
}
const issues=report.issues;
page.on('pageerror',e=>issues.push(String(e).slice(0,220)));
page.on('console',m=>{if(m.type()==='error')issues.push(m.text().slice(0,220));});
const at=selector=>page.locator(selector);
const shot=name=>page.screenshot({path:join(out,view+'-'+lang+'-'+name+'.png')});
async function size(width){
  await page.setViewportSize({width,height:width===390?844:width===768?1024:900});
  await page.evaluate(async()=>{await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));});
}
async function check(topic){
  const {id,steps}=topic, first=steps[0].codes[0];
  const prefix=origin+(i?'/es':'/')+'?';
  const route=view==='lesson'?'screen=texas-lesson&step='+first+'&part=1':view==='teacher'?'role=teacher&screen=texas':'screen=galaxy';
  const res=await page.goto(prefix+route+'&pilot='+id,{waitUntil:'domcontentloaded'});
  assert.equal(res.status(),200);
  const section=view==='lesson'?'texas-lesson':view==='teacher'?'active-texas-topic':'texas-galaxy';
  await at('[data-'+section+'="'+id+'"]').waitFor();
  assert.equal(await at('html').getAttribute('lang'),lang);
  const selector=view==='lesson'?'.lesson-shell2__spine-name':view==='teacher'?'[data-teacher-step] summary h3':'[data-planet]';
  const rows=at(selector);
  const expected=steps.map(title);
  const actual=await rows.evaluateAll((els,view)=>els.map(el=>view==='galaxy'?el.title:el.firstChild.textContent.trim()),view);
  assert.deepEqual(actual,expected);
  if(view==='lesson'){
    assert.equal(await at('[data-texas-lesson]').getAttribute('data-pilot-revision'),pilot.revision);
    assert.deepEqual(await at('.lesson-shell2__spine-name small').allTextContents(),steps.map(s=>'TEKS '+s.codes.join(' / ')));
    assert.deepEqual(await at('.lesson-shell2__spine-badge').allTextContents(),steps.map((s,k)=>String(k+1)));
  }else if(view==='teacher'){
    assert.deepEqual(await at('[data-teacher-step] summary b').allTextContents(),steps.map(s=>'TEKS '+s.codes.join(' / ')));
    assert.deepEqual(await at('[data-teacher-step] h4:first-of-type + p').evaluateAll(els=>els.filter(e=>e.previousElementSibling.textContent.match(/Teaching plan|Plan de enseñanza/)).map(e=>e.textContent)),steps.map(s=>s.title[i]));
  }
  for(const width of widths){
    await size(width);
    const faults=await rows.evaluateAll((els,view)=>{
      const bad=[];
      if(document.documentElement.scrollWidth>innerWidth+1)bad.push('document overflow');
      for(const el of els){
        const box=el.getBoundingClientRect();
        if(!box.width||!box.height||getComputedStyle(el).visibility==='hidden')bad.push('hidden '+el.textContent);
        if(view==='galaxy')continue;
        if(el.scrollWidth>el.clientWidth+1||el.scrollHeight>el.clientHeight+1)bad.push('clipped '+el.textContent);
        if(view==='lesson'){
          const b=el.closest('button'), badge=b.querySelector('.lesson-shell2__spine-badge');
          if(badge.getBoundingClientRect().right>box.left-2||box.right>b.getBoundingClientRect().right+1)bad.push('overlap '+el.textContent);
        }
      }
      return bad;
    },view);
    assert.deepEqual(faults,[],width+' '+faults.join(', '));
    if(['finance','place4','data'].includes(id)&&view==='lesson')await shot(id+'-'+width);
  }
  await size(1366);
  if(view==='lesson'){
    const toggle=at('.lesson-shell2__spine-toggle');
    if(id==='finance'){
      await toggle.click();
      assert.deepEqual(await at('.lesson-shell2__spine [data-section-code]').evaluateAll(els=>els.map(e=>e.title)),expected);
      await toggle.click();
    }
    await at('[data-responsive-focus-key="map"]:visible').click();
    await at('[data-map-code]').first().waitFor();
    assert.deepEqual(await at('[data-map-code]').allTextContents(),steps.map((s,k)=>(k+1)+'. '+title(s)+' TEKS '+s.codes.join(' / ')));
    await page.keyboard.press('Escape');
    await at('[data-map-code]').first().waitFor({state:'hidden'});
  }
  const visited=[];
  for(const [k,s] of steps.entries()){
    const code=s.codes[0];
    if(view==='teacher')continue;
    if(view==='lesson'&&!sheet&&k)break;
    if(k)await rows.nth(k).click();
    const detail=view==='lesson'?'[data-texas-stage="'+code+'"]':'[data-galaxy-detail="'+code+'"]';
    const h=at(detail+(view==='lesson'?' h1':' h2'));
    await h.waitFor();
    assert.equal(await h.textContent(),title(s));
    assert.equal(await h.evaluate(e=>e.nextElementSibling.textContent),s.title[i]);
    assert(await h.evaluate(e=>e.scrollWidth<=e.clientWidth+1&&e.scrollHeight<=e.clientHeight+1));
    if(view==='lesson'){
      assert.equal(await at('[data-section-code][aria-current="step"]').getAttribute('data-section-code'),String(k+1));
      assert.equal(new URL(page.url()).searchParams.get('step'),code);
    }else assert((await at(detail).textContent()).includes('TEKS '+s.codes.join(' · ')));
    visited.push(code);
  }
  if(id==='geometry'&&view==='teacher'){
    await at('[data-teacher-filter]').fill(title(steps[1]));
    await at('[data-teacher-topic="geometry"]').waitFor();
    assert.equal(await at('[data-teacher-topic]').count(),1);
    await at('[data-teacher-filter]').fill('');
  }
  report.topics.push({id,units:[...new Set(steps.map(s=>s.unit))],codes:steps.map(s=>s.codes.join('+')),visited,widths});
}
try{
  for(const t of pilot.topics.filter(t=>!only||only.split(',').includes(t.id))){
    try{await check(t);}catch(e){
      issues.push([t.id,String(e).slice(0,420)]);
      console.error(t.id,issues.at(-1));
      if(issues.length>=3)break;
    }
    if(report.topics.length%10===0)console.log(view,lang,report.topics.length);
  }
  assert(report.topics.length>0);
  assert.deepEqual(issues,[]);
  report.passed=true;
}finally{
  writeFileSync(join(out,view+'-'+lang+'.json'),JSON.stringify(report,null,2)+'\n');
  await browser.close();
}

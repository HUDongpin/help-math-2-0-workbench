// Exercise a shared standard under its second code, and check that a return
// from practice cannot grade the prerequisite or replace a first response.
import assert from 'node:assert/strict';
import {mkdirSync,writeFileSync,readFileSync} from 'node:fs';
import {join} from 'node:path';
import {createRequire} from 'node:module';
import {data} from '../narrate.mjs';
import {sha} from '../../../shared/library.mjs';

const [engine,lang,origin,out,driver='playwright']=process.argv.slice(2);
assert(/^http:\/\/127\.0\.0\.1:\d+$/.test(origin));
assert(['en','es'].includes(lang)&&['chromium','webkit','firefox'].includes(engine));
const load=createRequire(import.meta.url);
const libs=load(driver);
const i=lang==='es'?1:0,other=i?'en':'es';
const pilot=data('runtime'),keys=data('expected-answers');
const url=origin+(i?'/es':'/')+'?role=teacher&screen=texas&pilot=';
const all=pilot.topics.flatMap(t=>t.steps);
const step=code=>all.find(s=>s.codes.includes(code));
const study=step('8.11B'),follow=step('8.11C'),prior=step('7.12B');
const browser=await libs[engine].launch({headless:true});
const touch=engine==='webkit';
const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:touch,locale:i?'es-MX':'en-US'});
const get=s=>page.locator(s),visible=s=>get(s).waitFor({state:'visible'});
const activate=async selector=>{
  const el=get(selector);
  if(engine==='webkit'&&await el.getAttribute('href'))await settle();
  if(touch)await el.tap();else if(engine==='firefox')await el.press('Enter');else await el.click();
};
page.setDefaultTimeout(20000);
const next='button[data-lesson-nav="action-next"]:visible';
const report={revision:pilot.revision,lang,engine,version:browser.version(),playwright:load(driver+'/package.json').version,
  input:touch?'touch':engine==='firefox'?'keyboard':'mouse',origin,started:new Date().toISOString(),script:sha(readFileSync(import.meta.filename)),
  captures:[],checks:[],issues:[],media:[],prefetchStops:0};
mkdirSync(out,{recursive:true});writeFileSync(join(out,'initial.json'),JSON.stringify(report),{flag:'wx'});
const pending=new Set(),rsc=new WeakMap();
const issue=m=>report.issues.push({url:page.url(),time:new Date().toISOString(),error:String(m).slice(0,350)});
page.on('request',r=>pending.add(r));
page.on('requestfinished',r=>pending.delete(r));
page.on('response',r=>{if(r.headers()['content-type']?.startsWith('text/x-component'))rsc.set(r.request(),r.status());});
// Before leaving an SPA view by hard navigation, let the local component
// streams settle. A canceled preload never substitutes for a rendered page.
async function settle(){
  await page.waitForLoadState('networkidle',{timeout:30000});
  const start=Date.now();
  let quiet=0;
  while(quiet<400){
    await page.waitForTimeout(80);
    quiet=pending.size?0:quiet+80;
    assert(Date.now()-start<30000,'network still busy '+[...pending].map(r=>r.url()).join(', '));
  }
}
async function open(path){
  if(page.url()!=='about:blank')await settle();
  const response=await page.goto(path,{waitUntil:'domcontentloaded'});
  assert.equal(response.status(),200);
  await settle();
}
async function refresh(){
  await settle();const r=await page.reload({waitUntil:'domcontentloaded'});assert.equal(r.status(),200);await settle();
}
page.on('pageerror',issue);
page.on('console',m=>{if(m.type()==='error')issue(m.text());});
page.on('response',r=>{if(r.status()>=400||!r.url().startsWith(origin+'/'))issue(r.status()+' '+r.url());});
page.on('requestfailed',r=>{
  pending.delete(r);
  const text=r.failure()?.errorText??'';
  if(r.url().startsWith(origin+'/')&&r.url().includes('_rsc=')&&r.method()==='GET'&&
    (r.headers()['next-router-prefetch']==='1'||rsc.get(r)===200)&&/cancel|abort|NS_BINDING/i.test(text))report.prefetchStops++;
  else issue(r.url()+' '+text);
});
async function snap(name,selector='[data-texas-stage]'){
  const bounds=await page.evaluate(()=>[innerWidth,document.documentElement.scrollWidth]);
  assert(bounds[1]<=bounds[0]+1,JSON.stringify(bounds));
  const bytes=await get(selector).screenshot({path:join(out,name+'.png')});
  report.captures.push({name,sha256:sha(bytes),bounds});
}
async function at(entry,locale=lang){
  await visible('html[lang="'+locale+'"] [data-pilot-revision="'+pilot.revision+'"] [data-texas-id="'+entry.id+'"]');
}
async function listen(entry){
  await at(entry);
  const clip=pilot.tracks[entry.clip[i]];
  const audio=get('audio[data-texas-audio="'+clip.sha256+'"]');
  assert.equal(await audio.getAttribute('src'),'/api/texas-pilot/audio/'+clip.name);
  await activate('[data-texas-listen]');
  await page.waitForFunction(()=>document.querySelector('[data-texas-audio]').currentTime>.4);
  await activate('[data-texas-listen]');
  const held=await audio.evaluate(a=>a.currentTime);
  await page.waitForTimeout(220);
  assert(await audio.evaluate((a,t)=>a.paused&&Math.abs(a.currentTime-t)<.09,held));
  await activate('[data-texas-listen]');
  await page.waitForFunction(()=>document.querySelector('[data-texas-stage]').dataset.audioEnded==='true',null,{timeout:clip.duration*1000+16000});
  const result=await audio.evaluate(a=>({ended:a.ended,time:a.currentTime,duration:a.duration,muted:a.muted,volume:a.volume,rate:a.playbackRate}));
  assert(result.ended&&!result.muted&&result.volume>0&&result.rate===1&&Math.abs(clip.duration-result.duration)<.35);
  report.media.push({key:entry.clip[i],sha256:clip.sha256,held,...result});
}
async function model(s){
  await listen(s);
  const answer=keys[s.codes[0]];
  for(const [n,v]of answer.build.entries())await get('[data-build-field="'+n+'"]').fill(String(v));
  await activate('[data-check-board]');
  await activate('[data-explain="'+(answer.reason+1)%3+'"]');
  await visible('[data-explanation-result=hint]');assert(await get(next).isDisabled());
  await activate('[data-explain="'+answer.reason+'"]');await visible(next+':enabled');
}
try{
  await open(url+'unit809');
  await activate('[data-assign=unit809]');await visible('[data-assignment=unit809]');
  await activate('[data-student-path]');await visible('[data-texas-galaxy=unit809]');
  await activate('[data-galaxy-start]');await model(study);await activate(next);
  for(const [j,q]of study.questions.entries()){
    await at(q);
    const answer=keys['8.11B'].practice+keys['8.11B'].check;
    await activate('[data-choice="'+'ABC'.indexOf(answer[j])+'"]');
    await visible('[data-feedback=correct]');await activate(next);
  }
  await at(study.retest);
  for(const [j,value]of [6,6,6].entries())await get('[data-retest-field="'+j+'"]').fill(String(value));
  await activate('[data-submit-retest]');await visible('[data-retest-result=review]');
  assert.equal(await get('[data-retest-field]:not([readonly])').count(),0);
  await snap('incorrect-first-submission');
  report.checks.push('immutable first submission differs from the key');
  await activate(next);await model(follow);await activate(next);
  const q=follow.questions[0];
  await at(q);
  const wrong=('ABC'.indexOf(keys['8.11C'].practice[0])+1)%3;
  await activate('[data-choice="'+wrong+'"]');await activate('[data-texas-hint]');
  const retry=async()=>{
    await at(q);await visible('[data-choice="'+wrong+'"][data-result=wrong]:disabled');
    assert((await get('[data-feedback=retry]').innerText()).includes(q.hint[i]));
    assert(await get(next).isDisabled());
  };
  await retry();
  await activate('[data-review-prior="7.12B"]');await at(prior);
  await visible('[data-review-from="8.11C"]');
  assert.equal(new URL(page.url()).searchParams.get('review'),'7.12B');
  await activate('[data-texas-language]');await at(prior,other);await refresh();await at(prior,other);
  assert.equal(new URL(page.url()).searchParams.get('review'),'7.12B');
  await activate('[data-texas-language]');await at(prior);
  await listen(prior);await activate('[data-lab-choice=school]');await visible(next+':enabled');
  await snap('same-shared-standard');await activate(next);await retry();await refresh();await retry();
  report.checks.push('7.12B resolves to 7.6F plus 7.12B across languages and reload');
  await snap('original-work-retained');
  await activate('[data-lesson-galaxy]');await visible('[data-galaxy-detail="8.11C"]');
  await visible('[data-galaxy-support="7.12B"] [aria-label="'+(i?'Repasado':'Reviewed')+'"]');
  assert.equal(await get('[data-planet][data-status=earned]').count(),1);
  report.checks.push('only the completed step earns a star');
  await open(url+'data');await visible('[data-teacher-stats=data]');
  assert.equal(await get('[data-stat=steps]').innerText(),'0/4');
  await open(url+'unit809');await visible('[data-teacher-stats=unit809]');
  const row='[data-teacher-step="8.11B"]';
  await activate(row+' summary');await visible(row+' [data-retest-response="6,6,6"]');await visible(row+' [data-retest-match=false]');
  await activate(row+' [data-judge=explain]');await visible(row+' [data-teacher-judgment=explain]');
  await activate(row+' [data-judge=reteach]');await visible(row+' [data-teacher-judgment=reteach]');
  await snap('teacher-action',row);
  await activate('[data-teacher-step="8.11C"] summary');
  await visible('[data-reviewed-priors="7.12B"]');
  await activate('[data-student-path]');await activate('[data-planet="8.11B"]');await visible('[data-galaxy-judgment=reteach]');
  await activate('[data-galaxy-review="8.11B"]');await at(study);await visible('[data-lab-complete=true]');
  report.checks.push('teacher sees original incorrect response and can reopen the reviewed step');
  await open(url+'finance');await activate('[data-student-path]');await activate('[data-galaxy-start]');
  await at(step('7.13A'));await activate('[data-review-prior="5.10A"]');await model(step('5.10A'));
  await activate(next);await at(step('7.13A'));assert(await get(next).isDisabled());
  await open(url+'unit509');await visible('[data-teacher-stats=unit509]');
  assert.equal(await get('[data-stat=steps]').innerText(),'0/6');
  report.checks.push('review from the original finance pilot into 5.10A does not grade either step');
  assert.deepEqual(report.issues,[]);report.passed=true;
}catch(e){
  report.passed=false;report.error=String(e.stack||e);
  await page.screenshot({path:join(out,'failed.png')}).catch(()=>undefined);console.error(report.error);process.exitCode=1;
}finally{
  report.ended=new Date().toISOString();writeFileSync(join(out,'summary.json'),JSON.stringify(report,null,2)+'\n');
  await browser.close();
  console.log({engine,lang,passed:report.passed,checks:report.checks.length,plays:report.media.length,issues:report.issues.length});
}

// Validate the actual extracted files without any HTTP server, student data or
// network requests. Visit every bilingual step. The main pilot has a separate
// natural-playback validation for every clip.
import {createRequire} from 'node:module';
import {readFileSync,mkdirSync,realpathSync,writeFileSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {data} from '../../narrate.mjs';
import {root,sha} from '../../../../shared/library.mjs';

const [engine,locale,dir,base=join(root,'outputs/texas-teks-expansion'),browserPackage='playwright']=process.argv.slice(2);
// A supplied local Playwright installation must own the matching browser
// revision. Browser sessions and output folders are always fresh.
const require=createRequire(import.meta.url);
const {chromium,firefox,webkit}=require(browserPackage);
assert(['en','es'].includes(locale)&&dir);
assert(['chromium','webkit','firefox'].includes(engine));
const out=resolve(dir),pilot=data('runtime'),key=data('expected-answers');
const topics=pilot.topics.filter(t=>t.lab==='investigation');
const codes=topics.flatMap(t=>t.steps.map(s=>s.codes[0]));
const inventory=JSON.parse(readFileSync(join(root,'outputs/texas-teks-expansion/inventory.json')));
assert.equal(inventory.revision,pilot.revision);
assert.equal(topics.length,40);
assert.equal(codes.length,183);
mkdirSync(out,{recursive:true});
const save=(file,record)=>writeFileSync(join(out,file),JSON.stringify(record,null,2)+'\n');
const i=locale==='es'?1:0;
// Firefox locates its media libraries relative to the application bundle.
// A symlinked browser cache on macOS can otherwise break MP3 decoding.
const browser=await ({chromium,webkit,firefox})[engine].launch({headless:true,
  executablePath:engine==='firefox'?realpathSync(firefox.executablePath()):undefined});
const page=await browser.newPage({viewport:{width:1366,height:919},locale:i?'es-MX':'en-US'});
const summary={engine,locale,playwright:require(browserPackage+'/package.json').version,browser:browser.version(),revision:pilot.revision,started:new Date().toISOString(),
  source:sha(readFileSync(import.meta.filename)),teacher:[],students:[],trials:[],issues:[]};
writeFileSync(join(out,'start.json'),JSON.stringify(summary),{flag:'wx'});
const fault=x=>summary.issues.push(x);
page.on('pageerror',e=>fault('browser '+e.message));
page.on('console',m=>{if(m.type()==='error')fault('console '+m.text().slice(0,240));});
page.on('requestfailed',r=>{if(!r.url().endsWith('.mp3')||!r.failure().errorText.includes('ABORTED'))fault('request '+r.url()+' '+r.failure().errorText);});
page.on('request',r=>{if(!r.url().startsWith('file:')&&!r.url().startsWith('data:'))fault('unexpected remote request '+r.url());});
const get=s=>page.locator(s);
page.setDefaultTimeout(9000);
const width=async w=>page.setViewportSize({width:w,height:w<=420?844:940});
const snap=async name=>page.screenshot({path:join(out,name+'.png'),fullPage:true});
const click=async s=>get(s).click();
const verifyBounds=async(s,code)=>{
  const bad=await get(s).evaluate(el=>{
    const problems=[];
    if(document.documentElement.scrollWidth>innerWidth+1)problems.push('page');
    for(const n of el.querySelectorAll('input,button,select,fieldset,table,legend,h1,h2,summary,a')){
      const r=n.getBoundingClientRect();
      if(!r.width||!r.height)continue;
      if(r.left< -1||r.right>innerWidth+1)problems.push([n.tagName,Math.floor(r.x),Math.ceil(r.right),n.textContent.trim().slice(0,50)]);
    }
    return problems;
  });
  assert.deepEqual(bad,[],code+' '+JSON.stringify(bad));
};
async function choose(t,s){
  const grade='[data-grade="'+s.grade+'"]',code=s.codes[0];
  if(await get(grade).getAttribute('aria-pressed')!=='true')await click(grade);
  if(await get('#units').inputValue()!==t.id)await get('#units').selectOption(t.id);
  if(await get('[data-current]').getAttribute('data-current')!==code){
    if(await get('#activity').isVisible())await get('#activity').selectOption(s.id);
    else await click('[data-code="'+code+'"]');
  }
  await get('[data-current="'+code+'"]').waitFor();
  assert.equal(await get('[data-current]').innerText(),s.title[i]);
}
async function audio(item){
  const track=pilot.tracks[item.clip[i]];
  const a='audio[src$="'+track.name+'"]';
  await click('[data-read="'+track.name+'"]');
  await page.waitForFunction(selector=>document.querySelector(selector)?.ended===true,a,{timeout:Math.ceil(track.duration*1000)+10000});
  const result=await get(a).evaluate(n=>({rate:n.playbackRate,current:n.currentTime,ended:n.ended,muted:n.muted,duration:n.duration}));
  assert(result.ended&&!result.muted&&result.rate===1&&Math.abs(result.duration-track.duration)<.35);
  summary.trials.push({clip:item.clip[i],...result});
}
const full=engine==='chromium';
const examples=['3.9A','4.3B','4.3C','5.2C','5.3D','5.3J','5.4A','5.4G','5.6A','5.9A','6.3A','6.3C','6.4A','6.6C','6.9B','6.13A','6.14B','6.14H','7.2','7.4D','7.6B','7.8C','7.9D','8.2A','8.3B','8.4B','8.5D','8.11C'];
const chosen=full?topics:topics.filter(t=>['unit309','unit409','unit506','unit610','unit707','unit809'].includes(t.id)||
  t.steps.some(s=>examples.includes(s.codes[0])));
try{
  for(const [f,details]of Object.entries(inventory.files)){
    const file=readFileSync(join(base,f));
    assert.equal(file.length,details.bytes);assert.equal(sha(file),details.sha256,f);
  }
  summary.files=Object.keys(inventory.files).length;
  for(const teacher of [true,false]){
    const source=teacher?'index.html':'Students/Practice.html';
    await page.goto(pathToFileURL(join(base,source)).href+'#unit309/3.9A/'+locale,{waitUntil:'load'});
    await get('[data-current]').waitFor();
    assert.equal(await get('html').getAttribute('lang'),locale);
    if(teacher) {
      await click('.zh');
      assert.equal(await get('.rail h2').innerText(),'单元目录');
      await click('.zh');
    }else{
      assert.equal(await get('.zh,.reviewQuestion,[data-board-review]').count(),0);
      const stripped=await get('#catalog').textContent();
      assert(!stripped.includes('"rubric":')&&!stripped.includes('"references":')&&!stripped.includes('"model":'));
    }
    for(const t of chosen)for(const s of t.steps){
      const code=s.codes[0],sheet=5+codes.indexOf(code);
      await choose(t,s);
      const narrow=full||examples.includes(code)||['4.9A','5.8A'].includes(code);
      await width(narrow?390:1366);
      await verifyBounds('.layout',code);
      if(teacher){
        assert.equal(await get('[data-board-review]').count(),1);
        assert.equal(await get('.reviewQuestion').count(),4);
        if(code==='7.9D')assert.equal(await get('.reviewQuestion [data-pyramid-net]').count(),1);
        assert.equal(await get('.key div').count(),key[code].retest.length);
        assert.equal(await get('.tools a.primary').getAttribute('href'),'Students/Practice.html#'+t.id+'/'+code+'/'+locale);
        for(const [k,type]of ['Teacher','Student'].entries()){
          const link=await get('.tools a.outline').nth(k).getAttribute('href');
          assert.equal(link,(k?'Students/':'')+'HELP-Math-Texas-Expansion-'+type+'-'+locale.toUpperCase()+'.pdf#page='+sheet);
        }
        assert.deepEqual(await get('audio').evaluateAll(els=>els.map(a=>a.getAttribute('src').split('/').at(-1))),
          [s,...s.questions,s.retest].map(q=>pilot.tracks[q.clip[i]].name));
        summary.teacher.push({code,sheet});
        if(code==='3.9A')await audio(s.questions[0]);
      }else{
        assert.equal(await get('[data-build-field]').count(),key[code].build.length);
        assert.equal(await get('audio').getAttribute('src'),'audio/'+pilot.tracks[s.clip[i]].name);
        assert(await get('[data-move]').isDisabled());
        summary.students.push({code,fields:key[code].build.length});
      }
      if(code==='6.13A'){
        assert.equal(await get('[data-distributions="lab"] svg[role="img"]').count(),4);
        assert.equal(await get('[data-distributions="retest"] svg[role="img"]').count(),teacher?4:0);
      }
      if(code==='5.9A')assert.equal(await get('[data-investigation-table] table caption').count(),2);
      const visual=get('[data-visual="'+code+'"]');
      if(code==='6.13A'&&teacher){
        const graphs=get('[data-distributions="retest"] figure');
        assert.equal(await graphs.nth(0).locator('circle').count(),5);
        const labels=await graphs.nth(1).locator('svg text').allTextContents();
        assert.deepEqual(labels.slice(2,6),['5','2','2','7']);
        const heights=await graphs.nth(2).locator('rect').evaluateAll(bars=>bars.map(b=>b.height.baseVal.value/16));
        assert.deepEqual(heights,[4,9]);
        assert.equal(await graphs.nth(3).locator('rect').getAttribute('width'),'112');
      }
      if(code==='6.9B'){
        assert.equal(await visual.locator('svg').count(),3);
        assert.equal(await visual.locator('circle').count(),teacher?3:0);
        if(teacher){
          const lines=visual.locator('svg');
          assert.equal(await lines.nth(1).locator('circle').getAttribute('fill'),'white');
          for(const j of [0,2])assert.notEqual(await lines.nth(j).locator('circle').getAttribute('fill'),'white');
        }
      }
      if(code==='7.2'||code==='8.2A'){
        const cards=await visual.locator('b').allTextContents();
        const values=s.board.rows.slice(1,code==='7.2'?3:2).flatMap(row=>row[code==='7.2'?0:1][i].split(', '));
        assert.deepEqual(cards.sort(),code==='7.2'&&!teacher?[]:values.sort());
      }
      if(!teacher&&(code==='6.14H'||code==='7.4D')){
        const slider=visual.getByRole('slider'),initial=code==='6.14H'?'25':'20';
        assert.equal(await slider.inputValue(),initial);
        await slider.focus();
        assert(await slider.evaluate(input=>document.activeElement===input));
        await slider.press('ArrowLeft');
        assert.equal(await slider.inputValue(),code==='6.14H'?'24':'10');
        await visual.getByRole('button').click();
        assert.equal(await slider.inputValue(),initial);
      }
      if(examples.includes(code)){
        const name=(teacher?'teacher':'practice')+'-'+code;
        await snap(name+'-phone');await width(1366);await verifyBounds('.layout',code);await snap(name+'-desktop');
      }
    }
  }
  const t=topics.find(t=>t.id==='unit409'),s=t.steps[0],k=key[s.codes[0]];
  await width(390);await choose(t,s);
  await audio(s);
  for(const [j,v]of k.build.entries())await get('[data-build-field="'+j+'"]').fill(String(v));
  await click('[data-lang="'+(i?'en':'es')+'"]');
  assert.deepEqual(await get('[data-build-field]').evaluateAll(els=>els.map(el=>el.value)),k.build.map(String));
  await click('[data-lang="'+locale+'"]');await click('[data-check-board]');
  await click('[data-explain="'+((k.reason+1)%3)+'"]');
  assert(await get('[data-move]').isDisabled());await click('[data-explain="'+k.reason+'"]');
  await click('[data-move]');
  for(const [j,q]of s.questions.entries()){
    assert((await get('main').innerText()).includes(q.prompt[i]));
    const n='ABC'.indexOf((k.practice+k.check)[j]);
    await click('[data-choice="'+((n+1)%3)+'"]');assert(await get('[data-move]').isDisabled());
    await click('[data-choice="'+n+'"]');await click('[data-move]');
  }
  await audio(s.retest);
  for(const [j,v]of k.retest.entries())await get('[data-retest-field="'+j+'"]').fill(String(v));
  await click('[data-submit-retest]');await get('[data-retest-result="match"]').waitFor();
  assert.equal(await get('[data-retest-field]:not([readonly])').count(),0);
  await snap('submitted');await click('[data-next-step]');await get('[data-current="4.9B"]').waitFor();
  await choose(t,s);await get('[data-retest-result="match"]').waitFor();
  await click('.intro button');await get('[data-investigation="4.9A"]').waitFor();
  assert(await get('[data-move]').isDisabled());
  assert.deepEqual(summary.issues,[]);
  summary.passed=true;
}catch(e){
  summary.passed=false;summary.error=String(e.stack||e);
  await snap('failure').catch(()=>{});console.error(summary.error);process.exitCode=1;
}finally{
  summary.ended=new Date().toISOString();
  save('result.json',summary);
  console.log(engine,locale,summary.passed,summary.teacher.length,summary.students.length,summary.trials.length);
  await browser.close();
}

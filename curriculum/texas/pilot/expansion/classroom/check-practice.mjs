// Walk the unpacked student materials independently of the My Lesson server.
// This exercises grading and local state. Natural audio playback is verified by
// the main lesson walk and by check.mjs, not inferred from an audio element.
import assert from 'node:assert/strict';
import {readFileSync,mkdirSync,writeFileSync} from 'node:fs';
import {chromium} from 'playwright';
import {join,resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {data} from '../../narrate.mjs';
import {sha} from '../../../../shared/library.mjs';

const [lang,dir,dest]=process.argv.slice(2);
assert(dir&&dest&&['en','es'].includes(lang));
const i=lang==='es'?1:0,pilot=data('runtime'),key=data('expected-answers');
const topics=pilot.topics.filter(t=>t.lab==='investigation');
const file=resolve(dir,'Students/Practice.html');
const out=resolve(dest);
mkdirSync(out,{recursive:true});
const save=report=>writeFileSync(join(out,'progress.json'),JSON.stringify(report,null,2)+'\n');
const browser=await chromium.launch({headless:true});
const view=i?{width:390,height:844}:{width:1280,height:820};
const page=await browser.newPage({viewport:view,locale:i?'es-MX':'en-US',hasTouch:i===1});
const result={lang,view,revision:pilot.revision,source:sha(readFileSync(import.meta.filename)),
  browser:browser.version(),practice:sha(readFileSync(file)),started:new Date().toISOString(),steps:[],issues:[]};
writeFileSync(join(out,'initial.json'),JSON.stringify(result),{flag:'wx'});
page.on('pageerror',e=>result.issues.push(e.message));
page.on('console',m=>{if(m.type()==='error')result.issues.push(m.text().slice(0,200));});
page.on('request',r=>{if(!r.url().startsWith('file:'))result.issues.push('external '+r.url().slice(0,120));});
page.setDefaultTimeout(12000);
const get=s=>page.locator(s);
const click=async s=>{if(i)await get(s).tap();else await get(s).click();};
async function at(step,part,entry){
  await get('[data-activity-part="'+part+'"]').waitFor();
  assert.equal(await get('[data-current]').getAttribute('data-current'),step.codes[0]);
  assert.equal(await get('audio').count(),1);
  assert.equal(await get('audio').getAttribute('src'),'audio/'+pilot.tracks[entry.clip[i]].name);
  const sizes=await page.evaluate(()=>[innerWidth,document.documentElement.scrollWidth]);
  assert(sizes[1]<=sizes[0]+1,step.codes[0]+' part '+part+' '+sizes.join(' / '));
}
try{
  await page.goto(pathToFileURL(file).href+'#unit309/3.9A/'+lang);
  for(const t of topics){
    for(const s of t.steps){
      const code=s.codes[0],k=key[code];
      await at(s,0,s);
      assert(await get('[data-move]').isDisabled());
      assert.equal(await get('[data-build-field]').count(),k.build.length);
      if(code==='4.3B'){
        await get('[data-build-field="0"]').fill('7');
        assert.equal(await get('[data-overlap]').count(),1);
        assert((await get('[data-visual]').innerText()).includes('3 + 7 = 10'));
        await get('[data-build-field="0"]').fill('6');
        assert.equal(await get('[data-overlap]').count(),0);
      }
      if(code==='4.10B'){
        const fig=get('[data-visual]'),slider=fig.getByRole('slider');
        assert.equal(await slider.inputValue(),'10');
        for(const [value,en,es] of [[3,'fall short','no alcanzan'],[5,'exactly','justo'],[6,'exceed','superan']]){
          await slider.fill(String(value));
          assert((await fig.innerText()).includes(i?es:en));
        }
        await fig.getByRole('button').click();
        assert.equal(await slider.inputValue(),'10');
      }
      if(code==='5.4A'){
        const fig=get('[data-visual]');
        await fig.getByRole('button').last().click();
        assert(await fig.getByRole('slider').isDisabled());
        assert((await fig.innerText()).includes(i?'Solo hay un ancho posible':'Only one width works'));
        await fig.getByRole('button').first().click();
        assert(await fig.getByRole('slider').isEnabled());
      }
      if(code==='5.4G'){
        const cubes=()=>get('[data-visual] figure').evaluateAll(rows=>rows.map(r=>r.querySelectorAll('[data-unit-cube=filled]').length));
        assert.deepEqual(await cubes(),[8,9]);
        const slider=get('[data-layer-count]');
        await slider.focus();
        await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))));
        assert(await slider.evaluate(el=>el===document.activeElement),'Navigation took focus away from the layer control');
        await page.keyboard.press('End');
        assert.equal(await slider.inputValue(),'3');
        assert.deepEqual(await cubes(),[24,27]);
      }
      if(code==='5.2C')assert.equal(await get('[data-visual] svg[role=img]').count(),2);
      for(const [j,v]of k.build.entries()){
        const field=get('[data-build-field="'+j+'"]');
        await field.fill(String(v).replace('.',i?',':'.'));
        assert.equal(await field.getAttribute('aria-invalid'),'false');
        assert(await field.evaluate(n=>n.scrollWidth<=n.clientWidth+1),'clipped number '+code+' '+j);
      }
      await click('[data-check-board]');
      if(code==='6.4A')assert.equal(await get('[data-plot-line]').count(),2);
      if(code==='6.6C'){
        await click('[data-half-minute]');
        assert((await get('[data-visual]').innerText()).includes('0.5 min · 1.25 L'));
        await click('[data-half-minute]');
      }
      if(code==='8.4B'){
        await click('[data-first-ten]');
        const text=await get('[data-visual]').innerText();
        assert(text.includes(' 1 min.')&&text.includes(' 10 min.'));
        await click('[data-first-ten]');
        assert(!(await get('[data-visual]').innerText()).includes(' 1 min.'));
      }
      if(code==='8.5D'){
        assert.equal(await get('[data-plot-line="1"]').count(),1);
        assert.equal(await get('[data-plot-line="0"]').count(),0);
      }
      await click('[data-explain="'+k.reason+'"]');
      await get('[data-lab-complete=true]').waitFor();
      await click('[data-move]');
      const correct=k.practice+k.check;
      for(const [j,q]of s.questions.entries()){
        await at(s,j+1,q);
        assert((await get('.question').innerText()).includes(q.prompt[i]));
        if(q.id==='tx-7-net-surface-area-warmup-v1-2'){
          const net=get('[data-pyramid-net]');
          assert(await net.isVisible());
          assert.deepEqual(await net.locator('text').allTextContents(),['9','9','9','Base','9']);
          assert.equal(q.choices[q.answer][i],'27, 36');
        }
        assert(await get('[data-move]').isDisabled());
        const answer='ABC'.indexOf(correct[j]);
        if(j===0){
          await click('[data-choice="'+(answer+1)%3+'"]');
          assert(await get('[data-move]').isDisabled());
          assert.equal(await get('.help').innerText(),q.hint[i]);
        }
        await click('[data-choice="'+answer+'"]');
        assert.equal(await get('.solution').innerText(),q.why[i]);
        await click('[data-move]');
      }
      await at(s,5,s.retest);
      assert(await get('[data-submit-retest]').isDisabled());
      for(const [j,v]of k.retest.entries()){
        const field=get('[data-retest-field="'+j+'"]');
        await field.fill(String(v).replace('.',i?',':'.'));
        assert.equal(await field.getAttribute('aria-invalid'),'false');
        assert(await field.evaluate(n=>n.scrollWidth<=n.clientWidth+1),'clipped transfer '+code+' '+j);
      }
      await click('[data-submit-retest]');
      await get('[data-retest-result=match]').waitFor();
      assert.equal(await get('[data-retest-field]:not([readonly]),[data-submit-retest]').count(),0);
      assert.deepEqual(await get('[data-retest-field]').evaluateAll(ns=>ns.map(n=>Number(n.value))),k.retest);
      assert.equal(await get('[data-code="'+code+'"] b').textContent(),'✓');
      result.steps.push({code,topic:t.id,board:k.build,questions:correct,values:k.retest});
      if(s===t.steps.at(-1))await page.screenshot({path:join(out,t.id+'.png'),fullPage:true});
      if(s===topics.at(-1).steps.at(-1))assert.equal(await get('[data-next-step]').count(),0);
      else await click('[data-next-step]');
    }
    save(result);
    console.log(new Date().toISOString(),lang,t.id,result.steps.length);
  }
  assert.deepEqual(result.steps.map(s=>s.code),topics.flatMap(t=>t.steps.map(s=>s.codes[0])));
  assert.equal(result.steps.length,183);
  assert.equal(result.steps.flatMap(s=>s.board).length,734);
  assert.equal(result.steps.flatMap(s=>s.values).length,606);
  assert.deepEqual(result.issues,[]);
  result.passed=true;
}catch(e){
  result.passed=false;result.error=String(e.stack||e);
  await page.screenshot({path:join(out,'failure.png'),fullPage:true}).catch(()=>undefined);
  console.error(result.error);process.exitCode=1;
}finally{
  result.ended=new Date().toISOString();save(result);await browser.close();
}

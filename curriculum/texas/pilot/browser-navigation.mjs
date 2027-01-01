// Exercise the home page links, the pilot pages and the normal shell with fresh state.
// Does not start a second narration over a concurrent full course walk.
import assert from 'node:assert/strict';
import {parseArgs} from 'node:util';
import {writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {openRun,pilot} from './browser-observe.mjs';
const {values:args}=parseArgs({options:{origin:{type:'string'},out:{type:'string'},lang:{type:'string'}}});
const {origin,out,lang}=args, es=lang==='es', prefix=es?'/es':'/';
const run=await openRun({origin,out,lang});
const {page,browser,get,click,visible,button,next,note,snap,view,issues}=run;
const report={lang,revision:pilot.revision,started:new Date().toISOString(),views:[],visited:[],issues};
const role=name=>page.getByRole('button',{name,exact:true}).click();
const keys=async(sel,k='Enter')=>{
  await get(sel).focus();
  assert(await get(sel).evaluate(e=>e===document.activeElement));
  await page.keyboard.press(k);
};
async function frame(name,sel){
  await visible(sel);
  await page.evaluate(()=>document.fonts.ready);
  await view(name);await snap(name);
  const faults=await get(sel).evaluate(el=>[el,...el.querySelectorAll('button,a,h1,h2,h3,legend,p,summary')].flatMap(n=>{
    const box=n.getBoundingClientRect();
    if(box.width===0||getComputedStyle(n).visibility==='hidden')return [];
    return box.left < -2 || box.right>innerWidth+2 ? [{value:n.textContent.slice(0,72),left:box.left,right:box.right,width:innerWidth}]:[];
  }));
  note('bounds',{name,faults});
  report.views.push(name);
  assert.equal(faults.length,0,name+' '+JSON.stringify(faults));
}
// The home page keeps its own content and adds one bar of pilot links.
const bar='[data-texas-entry]';
const barLinks=()=>get(bar+' a').evaluateAll(els=>els.map(e=>{
  const query=new URL(e.href).searchParams;
  return query.get('screen')+':'+query.get('pilot');
}));
const openFromHome=screen=>click(bar+' a[href*="screen='+screen+'&"]');
const change=async(width,height)=>{await page.setViewportSize({width,height});await page.waitForTimeout(150);};
try{
  await page.goto(origin+prefix,{waitUntil:'domcontentloaded'});
  await visible(bar);
  assert.deepEqual(await barLinks(),['galaxy:geometry','texas:geometry']);
  await openFromHome('texas');
  await visible('[data-texas-frame="texas"]');
  await visible('[data-teacher-stats="geometry"]');
  for(const topic of pilot.topics){
    await click('[data-teacher-topic="'+topic.id+'"]');
    await visible('[data-active-texas-topic="'+topic.id+'"]');
    for (const step of topic.steps){
      const row='[data-teacher-step="'+step.codes[0]+'"]';
      await keys(row+' summary');
      await visible(row+' ol');
      const labels=await get(row+' [data-source-page]').evaluateAll(els=>els.map(e=>e.dataset.sourcePage));
      assert.deepEqual(labels,step.pages.map(p=>p.id));
      assert.equal(await get(row+' ol li').count(),step.questions.length);
      assert((await get(row).innerText()).includes(step.prompt[es?1:0]));
      report.visited.push(step.codes.join('/'));
      await keys(row+' summary');
    }
  }
  assert.deepEqual(report.visited,pilot.topics.flatMap(t=>t.steps.map(s=>s.codes.join('/'))));
  const ordered=[...pilot.topics].sort((a,b)=>a.steps[0].unit.localeCompare(b.steps[0].unit));
  assert.equal(ordered.length,56);
  for (const [text,ids] of [['3.2B',['place3']],['4-01',['place4']],['4.2A',['place4']],
      [es?'Grado 3':'G3',['place3','sums3','groups3','divide3','fractions3','measure3','time3','charts3','unit309']],['3-02',['sums3']],['3-03',['groups3']],
      ['3-04',['divide3']],['3-05',['fractions3']],['3.3G',['fractions3']],['3.7A',['fractions3']],['3-06',['measure3']],['3.5B',['divide3']],['3.7B',['measure3']],
      ['3-07',['time3']],['3.7C',['time3']],['3.7D',['time3']],['3.7E',['time3']],['3-08',['charts3']],['3.8A',['charts3']],['3.8B',['charts3']],
      ['3.4I',['groups3']],['3.5A',['sums3']],[es?'Grado 4':'G4',['place4','decimals4','products4','patterns4','unit405','angles4','geometry','unit408','unit409','unit410']],
      ['4-02',['decimals4']],...['4.2E','4.2G','4.3G','4.2H','4.2F','4.4A'].map(c=>[c,['decimals4']]),
      ['4-04',['patterns4']],['4.5A',['patterns4']],['4.5B',['patterns4']],[es?'Patrones':'Patterns',['patterns4','unit506','unit808']],
      ['4-03',['products4']],['4-06',['angles4']],['4.4H',['products4']],['4.7C',['angles4']],['4-07',['geometry']],['3-77',[]],['8.11C',['unit809']],['6.11',['unit607']],['5-09',['unit509']],['7.12B',['data']],['',ordered.map(t=>t.id)]]) {
    await get('[data-teacher-filter]').fill(text);
    await visible('[data-filter-count="'+ids.length+'"]');
    assert.deepEqual(await get('[data-teacher-topic]').evaluateAll(els=>els.map(el=>el.dataset.teacherTopic)),ids);
    note('filter',{text,ids});
  }
  await keys('[data-teacher-topic="place4"]');
  for (const n of [3,4,5,6,7,8]){
    await click('[data-unit-grade="'+n+'"]');
    const ids=ordered.filter(t=>t.steps.some(s=>s.grade===n)).map(t=>t.id);
    assert.deepEqual(await get('[data-teacher-topic]').evaluateAll(els=>els.map(el=>el.dataset.teacherTopic)),ids);
  }
  await click('[data-unit-grade=""]');
  await keys('[data-teacher-to-402]');await visible('[data-active-texas-topic="decimals4"]');
  await keys('[data-teacher-to-401]');await visible('[data-active-texas-topic="place4"]');
  await keys('[data-teacher-to-402]');await keys('[data-teacher-to-305]');await visible('[data-active-texas-topic="fractions3"]');
  await keys('[data-teacher-topic="decimals4"]');
  await keys('[data-teacher-to-403]');await visible('[data-active-texas-topic="products4"]');
  note('decimal-teacher-links',{path:['place4','decimals4','place4','decimals4','fractions3','decimals4','products4']});
  const plan=['products4'];
  for(const [unit,id] of [['404','patterns4'],['402','decimals4'],['404','patterns4'],['303','groups3'],['304','divide3'],['403','products4']]){
    if(plan.at(-1)==='groups3'||plan.at(-1)==='divide3'){
      await keys('[data-teacher-topic="patterns4"]');
      await visible('[data-active-texas-topic="patterns4"]');
      plan.push('patterns4');
    }
    await keys('[data-teacher-to-'+unit+']');await visible('[data-active-texas-topic="'+id+'"]');
    plan.push(id);
  }
  note('pattern-teacher-links',{path:plan});
  await keys('[data-teacher-topic="time3"]');
  await keys('[data-teacher-to-308]');
  await visible('[data-active-texas-topic="charts3"]');
  await keys('[data-teacher-to-307]');
  await visible('[data-active-texas-topic="time3"]');
  note('teacher-link',{path:['time3','charts3','time3']});
  await click('[data-teacher-topic="finance"]');
  await visible('[data-active-texas-topic="finance"]');
  await keys('[data-assign="finance"]');
  await visible('[data-assignment="finance"]');
  await page.reload();
  await visible('[data-active-texas-topic="finance"]');
  await visible('[data-assignment="finance"]');
  await change(390,844);await frame('studio-mobile','[data-texas-studio]');
  await change(768,1024);await frame('studio-tablet','[data-texas-studio]');
  await change(1366,768);
  // An assignment adds the lesson to the home page and to the pilot header.
  await click('[data-texas-frame] header a[href="'+prefix+'"]:not([hreflang])');
  await visible(bar+' a[href*="screen=texas-lesson&"]');
  assert.deepEqual(await barLinks(),['galaxy:finance','texas:finance','texas-lesson:finance']);
  await frame('home',bar);
  await change(390,844);await frame('home-mobile',bar);
  await change(1366,768);
  await openFromHome('galaxy');
  await visible('[data-texas-galaxy="finance"] [data-planet="7.13A"]');
  await page.reload();await visible('[data-texas-galaxy="finance"] [data-planet="7.13A"]');
  assert.equal(await get('[data-planet]').count(),13);
  await click('[data-texas-nav="studio"]');await visible('[data-active-texas-topic="finance"]');
  await click('[data-texas-nav="galaxy"]');await visible('[data-texas-galaxy="finance"]');
  assert((await get('[data-texas-nav="lesson"]').getAttribute('href')).includes('pilot=finance'));
  await click('[data-galaxy-start][href*="texas-lesson"]');
  await visible('[data-texas-stage="7.13A"]');
  assert(await get(next).isDisabled());
  const badges=await get('.lesson-shell2__spine [data-section-code]').evaluateAll(cells=>cells.map(cell=>{
    // Measure the printed number, which can be wider than its circle.
    const digits=document.createRange();
    digits.selectNodeContents(cell.querySelector('.lesson-shell2__spine-tick'));
    const num=digits.getBoundingClientRect();
    const text=cell.querySelector('.lesson-shell2__spine-name').getBoundingClientRect();
    return {code:cell.dataset.sectionCode,right:num.right,start:text.left};
  }));
  assert.equal(badges.length,13);
  assert(badges.every(b=>b.right+3<=b.start),JSON.stringify(badges));
  note('badges',{badges});
  await keys(button('map'));
  await visible('[data-map-code="7.13A"]');
  assert.equal(await get('[data-map-code]:disabled').count(),12);
  await snap('map');
  await page.keyboard.press('Escape');
  await get('[data-map-code="7.13A"]').waitFor({state:'hidden'});
  await click(button('calculator'));
  await visible('[data-calculator-presentation="modern-support"]');
  for(const value of ['2','+','3','='])await click('[data-key-label="'+value+'"]:visible');
  assert.equal(await get('output.lesson-shell2__calculator-display:visible').innerText(),'5');
  await snap('calculator');
  await role(es?'Cerrar calculadora':'Close calculator');
  await click(button('mute'));
  await visible('[data-volume-popover="open"]');
  await role(es?'Silenciar':'Mute');
  await page.waitForFunction(()=>document.querySelector('[data-texas-audio]').volume===0);
  assert.equal(await get('[data-texas-audio]').evaluate(a=>a.volume),0);
  await role(es?'Restaurar volumen':'Restore volume');
  await page.waitForFunction(()=>document.querySelector('[data-texas-audio]').volume>0);
  assert((await get('[data-texas-audio]').evaluate(a=>a.volume))>0);
  await page.keyboard.press('Escape');
  await click(button('theme'));
  await visible('main[data-theme=dark]');
  await page.waitForTimeout(370);
  await frame('finance-dark','[data-texas-stage]');
  await click('[data-lesson-galaxy]');
  await visible('[data-texas-galaxy=finance]');
  await frame('galaxy-dark','[data-texas-galaxy]');
  await role(es?'Cambiar a tema claro':'Switch to light theme');
  await visible('[data-texas-frame="galaxy"][data-theme="light"]');
  for(const [width,height]of [[390,844],[768,1024],[1024,768],[1366,768]]){
    await change(width,height);
    await frame('galaxy-'+width,'[data-texas-galaxy]');
    assert.equal(await get('[data-planet]').count(),13);
    if(width===390)for(const step of pilot.topics[2].steps){
      const code=step.codes[0];
      await click('[data-planet="'+code+'"]');
      await visible('[data-galaxy-detail="'+code+'"]');
      assert.equal(await get('[data-galaxy-start]').count(),code==='7.13A'?1:0);
    }
    await click('[data-planet="7.13A"]');
  }
  for(const topic of pilot.topics){
    await click('[data-galaxy-topic="'+topic.id+'"]');
    await visible('[data-texas-galaxy="'+topic.id+'"]');
    if(topic.steps.some(s=>s.retest)){
      for (const [width,height] of [[390,844],[768,1024],[1366,768]]) {
        await change(width,height);
        await frame(topic.id+'-map-'+width,'[data-texas-galaxy]');
        assert.equal(await get('[data-planet]').count(),topic.steps.length);
        // Every segment links consecutive stars. The longer routes turn
        // at the right and left edges, with no backwards motion within a row.
        const arcs=await get('[data-topic="'+topic.id+'"] svg[viewBox="0 0 100 100"] path').evaluateAll(lines=>lines.map((el,n)=>{
          const icons=document.querySelectorAll('[data-planet]');
          const p=i=>el.getPointAtLength(el.getTotalLength()*i/40);
          const match=(pt,i)=>{
            const item=icons[i].parentElement;
            return Math.abs(parseFloat(item.style.left)-pt.x)<.02 && Math.abs(parseFloat(item.style.top)-pt.y)<.02;
          };
          if(!match(p(0),n)||!match(p(40),n+1))return false;
          // The three turns on the 13-star finance route have offset
          // endpoints. Each must bend out of its row and descend to the next.
          if(el.closest('[data-topic="finance"]') && [2,5,9].includes(n)){
            const side=n===5?-1:1;
            const outer=Math.max(side*p(0).x,side*p(40).x);
            const samples=Array.from({length:41},(_,i)=>p(i));
            return p(40).y-p(0).y>15 && samples.some(pt=>side*pt.x>outer+1) &&
              samples.every((pt,i)=>pt.x>0 && pt.x<100 && (!i || pt.y>=samples[i-1].y-.002));
          }
          const dx=p(40).x-p(0).x;
          return Array.from({length:40},(_,i)=>i+1).every(i=>Math.abs(dx)<.02
            ?p(i).y>=p(i-1).y-.002:(p(i).x-p(i-1).x)*dx>=-.002);
        }));
        assert.deepEqual(arcs,Array(topic.steps.length-1).fill(true));
        note('map-arcs',{topic:topic.id,width,arcs});
        if(width===390){
          for(const s of topic.steps){
            const code=s.codes[0];
            await click('[data-planet="'+code+'"]');
            await visible('[data-galaxy-detail="'+code+'"]');
            assert.equal(await get('[data-galaxy-start]').count(),s===topic.steps[0]?1:0);
          }
          await click('[data-planet="'+topic.steps[0].codes[0]+'"]');
        }
      }
    }
    await click('[data-galaxy-start]');
    await visible('[data-texas-lesson="'+topic.id+'"]');
    assert.equal(await get('[data-texas-audio]').getAttribute('preload'),'none');
    assert.equal(await get('[data-texas-stage]').getAttribute('data-texas-stage'),topic.steps[0].codes[0]);
    for(const [width,height]of [[390,844],[768,1024],[1024,768],[1366,768]]){
      await change(width,height);
      await frame(topic.id+'-'+width,'[data-texas-stage]');
      assert(await get(next).isDisabled());
    }
    await click('[data-lesson-galaxy]');
    await visible('[data-texas-galaxy="'+topic.id+'"]');
  }
  await click('[data-texas-nav="lesson"]');
  await visible('[data-texas-stage="7.13A"]');
  await click(button('learning-home'));
  await openFromHome('texas');
  await visible('[data-assignment="finance"]');
  await click('[data-unassign]');
  await visible('[data-assignment="none"]');
  assert.equal(await get('[data-texas-nav="lesson"]').count(),0);
  await click('[data-texas-nav="galaxy"]');await visible('[data-texas-galaxy="finance"]');
  assert.equal(await get('[data-texas-nav="lesson"]').count(),0);
  await page.goto(origin+prefix,{waitUntil:'domcontentloaded'});
  await visible(bar);
  await page.waitForLoadState('networkidle');
  assert.deepEqual(await barLinks(),['galaxy:geometry','texas:geometry']);
  // A fresh learner may view locked objectives but cannot skip by URL.
  await page.goto(origin+prefix+'?screen=texas-lesson&pilot=finance&step=8.12G&part=4',{waitUntil:'domcontentloaded'});
  await visible('[data-texas-stage="7.13A"][data-activity="lab"]');
  assert(await get(next).isDisabled());
  assert.deepEqual(issues,[]);
  report.passed=true;
}catch(e){
  report.passed=false;report.error=String(e.stack??e);
  await snap('failure').catch(()=>{});
  console.error(report.error);process.exitCode=1;
}finally{
  report.ended=new Date().toISOString();
  writeFileSync(join(out,'summary.json'),JSON.stringify(report,null,2)+'\n');
  console.log({lang,steps:report.visited.length,views:report.views.length,passed:report.passed,issues:issues.length});
  await browser.close();
}

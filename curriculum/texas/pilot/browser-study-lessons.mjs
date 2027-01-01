import assert from 'node:assert/strict';
import {appendFileSync,mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {chromium} from 'playwright';

const {TX_ORIGIN:origin,TX_OUT:out}=process.env;
assert(out && /^http:\/\/127\.0\.0\.1:\d+$/.test(origin) && new URL(origin).origin===origin);
mkdirSync(out,{recursive:true});
const read=name=>JSON.parse(readFileSync('curriculum/texas/pilot/'+name+'.json','utf8'));
const pilot=read('runtime'), titles=read('lesson-titles'), counter=new Map();
const lessons=pilot.topics.flatMap(t=>t.steps).map(s=>{
  const n=(counter.get(s.unit)??0)+1;
  counter.set(s.unit,n);
  const path='/texas/grade-'+s.grade+'/unit-'+s.unit.slice(2)+'/lesson-'+String(n).padStart(2,'0');
  return {s,n,path};
}).sort((a,b)=>a.path.localeCompare(b.path));
assert.equal(lessons.length,270);
assert.equal(new Set(lessons.map(e=>e.path)).size,270);
assert.equal(counter.size,58);
const report={started:new Date().toISOString(),revision:pilot.revision,rows:[],issues:[]};
const browser=await chromium.launch();
async function scan(lang,width,height){
  const i=lang==='es'?1:0, shots=new Set();
  const ctx=await browser.newContext({viewport:{width,height},reducedMotion:'reduce',serviceWorkers:'block'});
  let current;
  const fault=msg=>(current?.issues??report.issues).push(String(msg).slice(0,330));
  await ctx.route('**/*',route=>{
    const req=route.request(),u=new URL(req.url());
    if(u.origin===origin && ['GET','HEAD'].includes(req.method()) && !/^\/(api|texas-audio)\//.test(u.pathname)) return route.continue();
    fault('Unexpected request '+req.method()+' '+u.pathname);return route.abort();
  });
  const page=await ctx.newPage();
  page.setDefaultTimeout(18000);
  page.on('pageerror',fault);
  page.on('console',e=>{if(e.type()==='error')fault(e.text())});
  page.on('response',r=>{if(r.status()>=400) fault(r.status()+' '+new URL(r.url()).pathname)});
  let count=0,failed=0;
  for(const {s,n,path} of lessons){
    const url=origin+(i?'/es':'')+path, code=s.codes.join('+'), clip=pilot.tracks[s.clip[i]];
    current={lang,width,unit:s.unit,code,path:new URL(url).pathname,issues:[]};
    try{
      const res=await page.goto(url,{waitUntil:'domcontentloaded'});
      current.status=res?.status();
      assert.equal(current.status,200);assert.equal(page.url(),url);
      const stage=page.locator('[data-study-step="'+s.id+'"] [data-texas-stage="'+s.codes[0]+'"][data-activity="lab"]');
      await stage.locator('h1').waitFor();
      await page.evaluate(async()=>{await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))});
      const m=await stage.evaluate(el=>{
        const h=el.querySelector('h1'),a=el.querySelector('audio[data-texas-audio]');
        const active=document.querySelectorAll('.lesson-shell2__spine [aria-current="step"]'),tab=active[0];
        const name=tab.querySelector('.lesson-shell2__spine-name'),num=tab.querySelector('.lesson-shell2__spine-tick');
        const list=tab.closest('ol').getBoundingClientRect(),box=tab.getBoundingClientRect();
        const onScreen=box.width>0 && box.height>0 && box.top>=Math.max(list.top,0)-2 &&
          box.bottom<=Math.min(list.bottom,innerHeight)+2 && box.left>=Math.max(list.left,0)-2 &&
          box.right<=Math.min(list.right,innerWidth)+2 && getComputedStyle(tab).visibility==='visible';
        const fits=[h,h.nextElementSibling,name].every(node=>{
          const r=node.getBoundingClientRect();
          return r.width>0 && r.height>0 && r.left>=-1 && r.right<=innerWidth+1 &&
            node.scrollWidth<=node.clientWidth+1 && getComputedStyle(node).visibility==='visible';
        });
        return {lang:document.documentElement.lang,title:h.textContent,objective:h.nextElementSibling.textContent,
          code:el.querySelector('b').textContent,selected:active.length,number:num.textContent.trim(),
          name:name.firstChild.textContent.trim(),subtitle:name.querySelector('small').textContent,
          source:a.getAttribute('src'),hash:a.dataset.texasAudio,paused:a.paused && a.currentTime===0,
          fits,onScreen,overflow:Math.max(0,document.documentElement.scrollWidth-innerWidth),
          bounds:onScreen?undefined:[list.toJSON(),box.toJSON()]};
      });
      current.observed=m;
      const teks='TEKS '+s.codes.join(' / ');
      assert.equal(m.lang,lang);assert.equal(m.title,titles[code][i]);assert.equal(m.objective,s.title[i]);
      assert.equal(m.code,teks);assert.equal(m.selected,1);assert.equal(m.number,String(n));
      assert.equal(m.name,titles[code][i]);assert.equal(m.subtitle,teks);
      assert.equal(m.source,'/texas-audio/'+clip.name);assert.equal(m.hash,clip.sha256);assert(m.paused);
      assert(m.overflow<=1,'page overflow');assert(m.fits,'title or objective bounds');assert(m.onScreen,'active tab bounds');
      if(!shots.has(s.grade)&&n===counter.get(s.unit)){
        await page.screenshot({path:join(out,lang+'-grade-'+s.grade+'.png')});shots.add(s.grade);
      }
    }catch(e){fault(e)}
    if(current.issues.length){
      failed++;console.error(lang,code,current.issues[0]);
      if(failed<=3)await page.screenshot({path:join(out,lang+'-failure-'+failed+'.png'),timeout:3000}).catch(()=>{});
    }
    report.rows.push(current);
    appendFileSync(join(out,'lessons.ndjson'),JSON.stringify(current)+'\n');
    if(++count%30===0)console.log(lang,count,'checked,',failed,'flagged');
  }
  await ctx.close();
}
try{
  await Promise.all([scan('en',1366,900),scan('es',390,844)]);
}finally{
  await browser.close();
  report.ended=new Date().toISOString();
  report.failed=report.rows.filter(r=>r.issues.length).map(r=>r.path);
  report.passed=report.rows.length===540 && !report.failed.length && !report.issues.length;
  writeFileSync(join(out,'lessons.json'),JSON.stringify(report,null,2)+'\n');
  console.log({pages:report.rows.length,failed:report.failed.length,passed:report.passed});
  if(!report.passed)process.exitCode=1;
}

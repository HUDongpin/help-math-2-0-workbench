// Verify the built Texas self-study app over loopback. Use an isolated local
// server and a new output directory. No redirects, sessions or school records.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {mkdirSync, readFileSync, readdirSync, writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {parseArgs} from 'node:util';

const {values:{origin,out,off=false}}=parseArgs({options:{
  origin:{type:'string'},out:{type:'string'},off:{type:'boolean'},
}});
assert(origin && /^http:\/\/127\.0\.0\.1:[1-9]\d{0,4}$/.test(origin) && new URL(origin).origin===origin,
  'Use --origin http://127.0.0.1:PORT');
assert(out,'Use --out DIRECTORY');
const read=name=>JSON.parse(readFileSync(join(import.meta.dirname,name),'utf8'));
const {revision,...data}=read('runtime.json');
const titles=read('lesson-titles.json');
const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
assert.equal(sha(JSON.stringify(data)),revision);
const steps=data.topics.flatMap(t=>t.steps), tracks=Object.values(data.tracks);
assert.equal(steps.length,270);
assert.equal(new Set(steps.map(s=>s.id)).size,270);
assert.equal(new Set(tracks.map(t=>t.name)).size,3236);
assert.equal(tracks.length,3236);
const report={origin,off,revision,started:new Date().toISOString(),passed:false,
  counts:{},pages:[],audio:[],issues:[]};
mkdirSync(out,{recursive:true});
const output=join(out,off?'texas-release-off.json':'texas-release-on.json');
const save=()=>writeFileSync(output,JSON.stringify(report,null,2)+'\n');
save();

async function request(path,status,options={}) {
  const url=new URL(path,origin);
  assert.equal(url.origin,origin);
  const r=await fetch(url,{...options,redirect:'error',credentials:'omit',signal:AbortSignal.timeout(30000)});
  const body=Buffer.from(await r.arrayBuffer());
  assert.equal(r.status,status,(options.method??'GET')+' '+path+' expected '+status+' got '+r.status);
  return {body,headers:r.headers};
}

// Complete the remaining independent probes on failure. Never log a payload,
// answer or grading key. A run interrupted mid-phase keeps passed=false.
async function run(kind,items,key,probe) {
  let cursor=0;
  const count=report.counts[kind]={planned:items.length,passed:0};
  async function worker(){
    while(cursor<items.length){
      const item=items[cursor++];
      try {await probe(item);count.passed++;}
      catch(e){
        const issue={kind,id:key(item),error:e instanceof SyntaxError?'Invalid serialized response':e.message.slice(0,200)};
        report.issues.push(issue);
        if(report.issues.length<=8)console.error(issue);
      }
    }
  }
  await Promise.all([worker(),worker(),worker()]);
  console.log(kind,count);
  save();
}

const gradePath=g=>'/texas/grade-'+g;
const unitPath=u=>gradePath(u[0])+'/unit-'+u.slice(2);
const routes=[{path:'/texas',catalog:'all',children:[3,4,5,6,7,8].map(gradePath)}];
const units=[...new Set(steps.map(s=>s.unit))].sort();
assert.equal(units.length,58);
for(const grade of [3,4,5,6,7,8]){
  const group=units.filter(u=>u.startsWith(grade+'-'));
  routes.push({path:gradePath(grade),catalog:grade,children:group.map(unitPath)});
  for(const unit of group){
    const lessons=steps.filter(s=>s.unit===unit).map((step,i)=>({
      path:unitPath(unit)+'/lesson-'+String(i+1).padStart(2,'0'),step,
    }));
    routes.push({path:unitPath(unit),catalog:unit,children:lessons.map(l=>l.path)},...lessons);
  }
}
assert.equal(new Set(routes.map(row=>row.path)).size,335);

const owners=new Map();
for(const s of steps){
  for(const q of [s,...s.questions,s.retest])for(const prompt of q.prompt)owners.set(prompt,s.id);
  for(const rubric of s.retest.rubric)owners.set(rubric,'teacher');
}
const escape=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const protectedText=new RegExp([...owners.keys()].map(escape).join('|'),'gu');
const unescapeHtml=s=>s.replaceAll('&quot;','"').replaceAll('&#x27;',"'")
  .replaceAll('&lt;','<').replaceAll('&gt;','>').replaceAll('&amp;','&');

// Next streams props inside JSON-encoded script chunks. Reassemble them before
// checking boundaries, so a split string, HTML escape or worked example does
// not turn a failed projection into a pass (or vice versa).
function projection(html,step){
  const chunks=[...html.matchAll(/self\.__next_f\.push\((\[1,.*?\])\)<\/script>/gs)];
  assert(chunks.length,'Missing server component data');
  const model=chunks.map(m=>JSON.parse(m[1])[1]).join('');
  const plain=unescapeHtml(html.replace(/<script\b[^>]*>.*?<\/script>/gs,'').replace(/<[^>]*>/g,''));
  for(const text of [plain,model])for(const m of text.matchAll(protectedText)){
    assert(owners.get(m[0])===step?.id,'Unexpected question or teacher rubric');
  }
  let projected=false;
  function inspect(item){
    if(!item||typeof item!=='object')return;
    if(item.questions){
      assert(step && item.id===step.id && item.revision===step.revision,'Unexpected study step');
      assert(item.questions.length===step.questions.length && item.retest?.id===step.retest.id,'Incomplete exercises');
      for(const [i,q] of item.questions.entries()){
        assert(q.id===step.questions[i].id && q.prompt && q.choices,'Incomplete question');
        assert(Object.keys(q).every(k=>['id','kind','prompt','choices','hint','clip'].includes(k)),'Private question data');
      }
      assert(item.retest.fields.length===step.retest.fields.length &&
        item.retest.fields.every(field=>Object.keys(field).join()==='label'),'Private or incomplete retest fields');
      projected=true;
    }
    for(const [key,value] of Object.entries(item)){
      if(key==='board' && step?.board && item.id===step.id)continue;
      assert(!['answer','why','rubric','alternatives','speechKey'].includes(key),'Private field '+key);
      inspect(value);
    }
  }
  for(const row of model.split('\n')){
    const match=row.match(/^[\da-f]+:([\[{].*)$/);
    if(match)inspect(JSON.parse(match[1]));
  }
  assert.equal(projected,Boolean(step),'Student projection missing or on the wrong page');
  if(step)for(const q of [step,...step.questions,step.retest])for(const text of q.prompt){
    assert(model.includes(JSON.stringify(text).slice(1,-1)),'Missing prompt for '+q.id);
  }
  return plain;
}

const bilingual=rows=>['','/es'].flatMap((prefix,lang)=>rows.map(r=>({...r,prefix,lang,url:prefix+r.path})));
await run('pages',bilingual(routes),r=>r.url,async({url,lang,prefix,catalog,step,children})=>{
  const {body,headers}=await request(url,off?404:200);
  const html=body.toString();
  if(off)assert(!/data-study-step=|data-texas-catalog=/.test(html),'Disabled course visible');
  else {
    assert.match(headers.get('content-type')??'',/^text\/html/);
    assert.equal(html.match(/<html\b[^>]*\blang="([^"]+)"/i)?.[1],lang?'es':'en','Wrong locale');
    const plain=projection(html,step);
    if(step){
      assert(html.includes('data-study-step="'+step.id+'"'),'Wrong lesson');
      const title=titles[step.codes.join('+')][lang];
      assert(plain.includes(title),'Missing localized title');
    }else{
      assert(html.includes('data-texas-catalog="'+catalog+'"'),'Wrong catalog');
      for(const child of children)assert(html.includes('href="'+prefix+child+'"'),'Missing link '+child);
    }
  }
  report.pages.push({url,id:step?.id??catalog,status:off?404:200});
});
const first=routes.find(r=>r.step).path;
const invalid=['/texas/grade-2','/texas/grade-9','/texas/grade-3/unit-00','/texas/grade-3/unit-90',
  '/texas/grade-3/unit-01/lesson-99',first+'/extra',first+'?part=0',first+'?part=99','/texas?part=1'];
await run('invalidPages',bilingual(invalid.map(path=>({path}))),r=>r.url,async({url})=>{
  await request(url,404);
});

const audio='/texas-audio/';
await run('recordings',tracks,t=>t.name,async t=>{
  const path=audio+t.name;
  const {body,headers}=await request(path,off?404:200);
  if(off){
    assert.notEqual(headers.get('content-type'),'audio/mpeg');
    report.audio.push({name:t.name,status:404});
    return;
  }
  assert.equal(headers.get('content-type'),'audio/mpeg');
  assert.equal(headers.get('accept-ranges'),'bytes');
  assert.equal(headers.get('content-length'),String(t.bytes));
  assert.equal(body.length,t.bytes);
  const hash=sha(body);
  assert.equal(hash,t.sha256);
  const partial=await request(path,206,{headers:{range:'bytes=17-80'}});
  assert.equal(partial.headers.get('content-range'),'bytes 17-80/'+t.bytes);
  assert(partial.body.equals(body.subarray(17,81)),'Range bytes differ');
  const bad=await request(path,416,{headers:{range:'bytes='+t.bytes+'-'}});
  assert.equal(bad.headers.get('content-range'),'bytes */'+t.bytes);
  report.audio.push({name:t.name,bytes:body.length,sha256:hash,status:200,range:206,invalidRange:416});
});
const current=new Set(tracks.map(t=>t.name));
const old=readdirSync(join(import.meta.dirname,'audio')).find(name=>/^(en|es)-[a-f0-9]{24}\.mp3$/.test(name)&&!current.has(name));
const missing=['en-000000000000000000000000.mp3','invalid.mp3','runtime.json',...(old?[old]:[])];
await run('excludedAudio',missing,name=>name,async name=>{await request(audio+name,404);});

const input=(s,q,response)=>({step:s.id,revision:s.revision,question:q.id,response});
const post=(record,status,headers={})=>request('/api/texas/check',status,{
  method:'POST',headers:{'content-type':'application/json',...headers},body:JSON.stringify(record),
});
const sample=input(steps[0],steps[0].questions[0],0);
if(off)await run('disabledCheck',[sample],s=>s.step,async s=>{await post(s,404);});
else {
  const cases=steps.flatMap(s=>[
    ...s.questions.flatMap(q=>[input(s,q,q.answer),input(s,q,(q.answer+1)%q.choices.length)]),
    input(s,s.retest,s.retest.fields.map(f=>f.answer)),
  ]);
  await run('grading',cases,s=>s.question,async row=>{
    const {body,headers}=await post(row,200);
    const response=JSON.parse(body.toString());
    const s=steps.find(step=>step.id===row.step);
    const q=s.questions.find(task=>task.id===row.question);
    const correct=!q||q.answer===row.response;
    assert.equal(response.correct,correct);
    assert(Object.keys(response).every(k=>k==='correct'||k==='why'),'Private response fields');
    assert(correct?JSON.stringify(response.why)===JSON.stringify((q??s.retest).why):!response.why,'Unexpected feedback');
    assert.match(headers.get('cache-control')??'',/no-store/);
  });
  await run('invalidChecks',[
    ['wrong revision',{...sample,revision:'stale'},400],
    ['other question',{...sample,question:steps[1].questions[0].id},400],
    ['invalid response',{...sample,response:-1},400],
    ['cross site',sample,403,{'sec-fetch-site':'cross-site'}],
    ['wrong media type',sample,415,{'content-type':'text/plain'}],
  ],r=>r[0],async([,row,status,headers])=>{await post(row,status,headers);});
}
report.ended=new Date().toISOString();
report.passed=report.issues.length===0;
save();
if(!report.passed)process.exitCode=1;
console.log(output);

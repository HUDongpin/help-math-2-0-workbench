import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import test from 'node:test';
import {needsConstruction,validConstruction} from '../lib/texas-pilot-constructions';
import {validQuadrilateral} from '../lib/texas-pilot-quadrilateral';
import {texasEnabled} from '../lib/texas-pilot-access';
import {
  adjacentTopic, investigationNumber, validInvestigation, emptyPilot, galaxyHref, isDecimalField, validField, reviewCodes, lessonHref, nextPageIndex, nextStepIndex, pilotStats, recordPilot, restorePilot,
  lastPage, parseResponse, responseField, retestMatches, reviewStep, stepDone, supportHref, pilotStorageKey,
  type PilotData, type PilotQuestion,
} from '../lib/texas-pilot';
import {resolveByteRange} from '../lib/media-byte-range';

const folder=resolve(import.meta.dirname,'../../../curriculum/texas/pilot');
const fromFile=(file:string)=>JSON.parse(readFileSync(resolve(folder,file),'utf8'));
const pilot=fromFile('runtime.json') as PilotData;
const answerKey:Record<string,{practice:string;check:string;retest?:number[];build?:number[];reason?:number}>=fromFile('expected-answers.json');
const topics=pilot.topics;
const steps=topics.flatMap(t=>t.steps);
const questions=steps.flatMap(s=>s.questions);

test('each teaching step has a bilingual lesson title separate from its objective and revision',()=>{
  const titles:Record<string,unknown>=fromFile('lesson-titles.json');
  const keys=steps.map(s=>s.codes.join('+'));
  assert.deepEqual(Object.keys(titles).sort(),keys.sort());
  assert.equal(keys.length,270);
  assert(keys.includes('7.6F+7.12B'));
  for(const topic of topics){
    const seen=[new Set<string>(),new Set<string>()];
    for(const step of topic.steps){
      const key=step.codes.join('+');
      assert(!Object.hasOwn(step,'lessonTitle'),key);
      const pair=titles[key];
      assert(Array.isArray(pair) && pair.length===2,key);
      assert.notEqual(pair[0],pair[1],key);
      for(const [i,text] of pair.entries()){
        assert(typeof text==='string' && text===text.trim() && /\p{L}/u.test(text),key);
        assert(!/TEKS|\d+\.\d+[A-Z]|[\r\n]/u.test(text),key);
        assert(!seen[i].has(text),key);
        seen[i].add(text);
      }
    }
  }
});

test('Texas is opt-in and local, separate from live identity and LRS',()=>{
  const env={HELP_MATH_TEXAS_PILOT:'1'};
  assert.equal(texasEnabled({},'localhost'),false);
  for(const host of ['127.0.0.1:4359','localhost','[::1]:3090'])assert(texasEnabled(env,host));
  for(const host of [null,'example.org','localhost.example.org','127.0.0.1:4359.example.org'])assert(!texasEnabled(env,host));
  for(const extra of [{VERCEL:'1'},{VERCEL_ENV:'preview'},{LRS_ENABLED:'true'},
    {CLERK_LOCAL_AUTH_ENABLED:'true'}])assert(!texasEnabled({...env,...extra},'localhost'));
  // One local demo can show Texas and the practice sign-in together.
  const demo={...env,HELP_MATH_TRIAL_DEMO:'1'};
  assert(texasEnabled(demo,'localhost'));
  assert(!texasEnabled(demo,'example.org'));
  assert(!texasEnabled({...demo,VERCEL:'1'},'localhost'));
});

const sketches:Record<string,number[]>={"4.6A":[2,1,2,3,5,1],"4.7A":[0,90],"4.7C":[0,0,4,3,0,37],"4.7D":[0,0,0,125],"4.7E":[0,49,128],"4.6B":[3,0,3,4,0,2,6,2]};

const fractionModels:Record<string,number[]>={"3.3C":[2,4,6,8,10,3],"3.3E":[1,2,3,4,1,2,3,4,1,2,3,4],"3.3D":[1,2,3,4,5,6,7,8],"3.3A":[6,31,5],"3.7A":[8,1,2,4,1,2,4],"3.3B":[8,5,5,8],"3.6E":[1,1,1],"3.3F":[3,3,6,15,4,4,0,1],"3.3G":[8,4,4,0,1],"3.3H":[1,2,3,1,2,3,4,5]};

const timeDataModels:Record<string,number[]>={"3.7C":[585,610,625,610,0,1],"3.7D":[2,1,1,2,2,1],"3.7E":[2,1,2,1,300,1,2,1,2,4],"3.8A":[1,2,3,4,5,6,7,8,2,4,2,2,4,2,0,1],"3.8B":[2,8,6,4,14,10,0,1]};

const decimalModels:Record<string,number[]>={"4.2E":[3,6,1073741823,63,0,0,0,1],"4.2G":[127,7,70,0,1],"4.3G":[60,65,60,65,5,0,1],"4.2H":[120,130,127,1,127,0,1],"4.2F":[1073741823,1023,0,0,1073741823,127,0,0,1073741823,8191,0,0,0,1],"4.4A":[3200,1,2,0,2432,10,10,12,3,3200,0,1]};

const patternModels:Record<string,number[]>={"4.5A":[8,9,0,0,72,48,0,1],"4.5B":[3,0,2,1,2,3,4,10,5,8,11,14,32,0,1]};

test('56 paths retain the original sixteen and match all 58 units in paths.json',()=>{
  assert.deepEqual(topics.slice(0,16).map(t=>[t.id,t.steps.length]),[['geometry',2],['data',4],['finance',13],['place3',4],['place4',5],['sums3',4],['groups3',6],['divide3',6],['measure3',5],['products4',6],['angles4',9],['fractions3',10],['time3',3],['charts3',2],['decimals4',6],['patterns4',2]]);
  assert.deepEqual(topics.map(t=>({id:t.id,units:[...new Set(t.steps.map(s=>s.unit))],lab:t.lab,
    title:t.title,short:t.short,codes:t.steps.map(s=>s.codes.join('+'))})),fromFile('paths.json'));
  assert.equal(topics.length,56);
  assert.equal(steps.length,270);
  assert.equal(new Set(steps.map(s=>s.id)).size,270);
  assert.equal(new Set(steps.map(s=>s.unit)).size,58);
  assert.deepEqual([3,4,5,6,7,8].map(grade=>steps.filter(s=>s.grade===grade).length),[46,46,39,52,42,45]);
  assert.equal(new Set(steps.map(s=>s.concept)).size,224);
  assert.equal(new Set(steps.flatMap(s=>s.codes)).size,271);
  assert.equal(questions.length,1078);
  assert.equal(questions.filter(q=>q.kind==='practice').length,125);
  assert.equal(questions.filter(q=>q.kind==='warmup').length,392);
  assert.equal(questions.filter(q=>q.kind==='check').length,561);
  assert.equal(steps.filter(s=>s.codes.includes('7.6F')&&s.codes.includes('7.12B')).length,1);
  const ids=questions.map(q=>q.id);
  for(const k of ['g04-l10-placement-045-q004','shared-dat001-l04-p039-q007','shared-nms002-l06-p051-q027'])assert(ids.includes(k));
  assert(!ids.includes('shared-dat001-l07-p050-q019'));
  assert.equal(new Set(ids).size,1078);
  for(const step of steps){
    const expected=answerKey[step.codes[0]!]!;
    assert.equal(step.questions.map(q=>String.fromCharCode(65+q.answer)).join(''),expected.practice+expected.check);
    assert.equal(step.cues.length,3);
    assert.equal(step.terms.length,2);
    for (const pair of [step.title,step.prompt,...step.cues,...step.terms.flat(),...step.questions.flatMap(q=>[q.prompt,...q.choices,q.hint,q.why])]) {
      assert.equal(pair.length,2);
      assert(pair[0].trim() && pair[1].trim());
    }
  }
});

test('every localized cue and prompt has the expected private audio bytes and order',()=>{
  const {revision,...payload}=pilot;
  const digest=(data:string|Buffer)=>createHash('sha256').update(data).digest('hex');
  assert.equal(revision,digest(JSON.stringify(payload)));
  assert.equal(Object.values(pilot.tracks).length,3236);
  for(const step of steps)for(const elem of [step,...step.questions,...(step.retest?[step.retest]:[])])for(const [i,lang]of ['en','es'].entries()){
    const key=elem.clip[i]!;
    assert(key.startsWith(lang+'/'+step.codes[0]+'/'));
    const track=pilot.tracks[key]!;
    const audio=readFileSync(resolve(folder,'audio',track.name));
    assert.equal(audio.length,track.bytes);
    assert.equal(digest(audio),track.sha256);
    assert.equal(track.name,lang+'-'+track.sha256.slice(0,24)+'.mp3');
    assert.equal(track.starts[0],0);
    assert(track.starts.every((n,j)=>n<track.duration && (!j||n>track.starts[j-1]!)));
    if(elem.id===step.id)assert.equal(track.starts.length,3);
  }
});

test('no skips, synthetic finish flags or repeated credit; resume retains attempts and the two locales share one skill',()=>{
  let progress=emptyPilot();
  for(const topic of topics){
    progress=recordPilot(pilot,progress,{type:'assign',topic:topic.id});
    assert.equal(progress.assigned,topic.id);
    const last=topic.steps.at(-1)!;
    assert.equal(recordPilot(pilot,progress,{type:'explore',topic:topic.id,step:last.id}),progress);
    const solve=(q:PilotQuestion)=>q.answer;
    for(const [n,step]of topic.steps.entries()){
      const session={topic:topic.id,step:step.id};
      assert.equal(nextStepIndex(topic,progress),n);
      assert.equal(nextPageIndex(step,progress),0);
      assert.equal(recordPilot(pilot,progress,{...session,type:'answer',question:step.questions[0]!.id,choice:1}),progress);
      progress=recordPilot(pilot,progress,{...session,type:'explore',
        investigation: step.board?{first:step.board.fields.map(f=>f.answer+1),values:answerKey[step.codes[0]].build!,
          firstReason:(step.board.reason.answer+1)%3,reason:answerKey[step.codes[0]].reason!}:undefined,
        drawing:sketches[step.codes[0]]??fractionModels[step.codes[0]]??timeDataModels[step.codes[0]]??decimalModels[step.codes[0]]??patternModels[step.codes[0]],firstReason:step.codes[0]==='4.4H'?0:undefined,
        pegs:step.codes[0]==='3.6B'?['A1','D1','E3','B4']:undefined});
      for(const [i,q]of step.questions.entries()){
        assert.equal(nextPageIndex(step,progress),i+1);
        const action={...session,type:'answer' as const,question:q.id};
        assert.equal(recordPilot(pilot,progress,{...action,choice:4}),progress);
        if(!i){
          const wrong={...action,choice:(q.answer+1)%3};
          progress=recordPilot(pilot,progress,{...action,type:'hint'});
          progress=recordPilot(pilot,progress,wrong);
          assert.equal(recordPilot(pilot,progress,wrong),progress);
          assert.equal(nextPageIndex(step,progress),i+1);
          assert.equal(nextStepIndex(topic,progress),n);
        }
        progress=restorePilot(pilot,JSON.stringify(progress));
        progress=recordPilot(pilot,progress,{...action,choice:solve(q)});
        assert.equal(recordPilot(pilot,progress,{...action,choice:solve(q)}),progress);
      }
      if (step.retest) {
        assert.equal(nextStepIndex(topic,progress),n);
        assert.equal(stepDone(step,progress),false);
        assert.equal(nextPageIndex(step,progress),step.questions.length+1);
        const values=answerKey[step.codes[0]!]!.retest!;
        assert(retestMatches(step,values));
        progress=recordPilot(pilot,progress,{...session,type:'submit',question:step.retest.id,values});
      }
      assert.equal(nextStepIndex(topic,progress),n+1);
    }
  }
  assert.deepEqual(pilotStats(steps,progress),{total:1078,solved:1078,firstTry:808,retried:270,hinted:270,steps:270});
  assert.deepEqual(restorePilot(pilot,JSON.stringify(progress)),progress);
  const first=steps[0]!;
  const corrupt=structuredClone(progress);
  corrupt.work[first.id]!.answers[0]=[7,7];
  const restored=restorePilot(pilot,JSON.stringify(corrupt));
  assert.equal(nextStepIndex(topics[0]!,restored),0);
  assert.equal(nextStepIndex(topics[1]!,restored),4);
  assert.deepEqual(restorePilot(pilot,'{'),emptyPilot());
  assert.equal(restorePilot(pilot,'{"assigned":"other","done":true}').assigned,null);
  assert.equal(lessonHref('geometry','4.5C'),'/?screen=texas-lesson&pilot=geometry&step=4.5C');
  assert.equal(galaxyHref('data'),'/?screen=galaxy&pilot=data');
});

test('byte ranges match both narration streaming and existing asset routes',()=>{
  assert.equal(resolveByteRange(null,10),null);
  for(const bad of ['bytes=10-','bytes=9-3','bytes=-0','bytes=0-1,4-8','bytes=','items=1-2'])assert.equal(resolveByteRange(bad,10),'unsatisfiable');
  assert.deepEqual(resolveByteRange('bytes=0-',10),{start:0,end:9});
  assert.deepEqual(resolveByteRange('bytes=-4',10),{start:6,end:9});
  assert.deepEqual(resolveByteRange('bytes=4-15',10),{start:4,end:9});
});

test('student marks persist across questions without changing scoring or accepting invalid axes',()=>{
  const topic=topics.find(t=>t.id==='data')!,step=topic.steps[0]!;
  const session={topic:topic.id,step:step.id};
  let p=recordPilot(pilot,emptyPilot(),{...session,type:'explore'});
  const plot={...session,type:'plot' as const,dots:['books-1','books-2']};
  assert.equal(recordPilot(pilot,p,plot),p);
  for(const q of step.questions.filter(q=>q.kind==='practice')){
    p=recordPilot(pilot,p,{...session,type:'answer',question:q.id,choice:q.answer});
  }
  assert.equal(recordPilot(pilot,p,{...plot,dots:['books-4']}),p);
  assert.equal(recordPilot(pilot,p,{...plot,dots:Array(13).fill('books-2')}),p);
  const before=pilotStats([step],p);
  p=recordPilot(pilot,p,plot);
  assert.deepEqual(pilotStats([step],p),before);
  for(const q of step.questions.filter(q=>q.kind==='check')){
    p=recordPilot(pilot,p,{...session,type:'answer',question:q.id,choice:q.answer});
    p=restorePilot(pilot,JSON.stringify(p));
    assert.deepEqual(p.work[step.id]!.dots,plot.dots);
  }
  assert.equal(recordPilot(pilot,p,{...plot,dots:[]}),p);
});

const place3=topics.find(t=>t.id==='place3')!;
const place4=topics.find(t=>t.id==='place4')!;

test('G3 and G4 share four concepts and one teaching page without sharing credit',()=>{
  assert.deepEqual(place3.steps.map(s=>s.codes[0]),['3.2B','3.2A','3.2D','3.2C']);
  assert.deepEqual(place4.steps.map(s=>s.codes[0]),['4.2A','4.2B','4.2C','4.2D','4.4G']);
  const batch=[...place3.steps,...place4.steps];
  assert.equal(new Set(batch.map(s=>s.concept)).size,5);
  assert.equal(new Set(batch.map(s=>s.id)).size,9);
  const pages=batch.flatMap(s=>s.pages);
  assert.equal(pages.length,17);
  assert.equal(new Set(pages.map(p=>p.id)).size,15);
  const shared=pages.filter(p=>p.label==='G5 L1 P033');
  assert.equal(shared.length,2);
  assert.equal(shared[0].sourceHash,shared[1].sourceHash);
  const warm=batch.flatMap(s=>s.questions).filter(q=>q.kind==='practice');
  assert.equal(warm.filter(q=>q.fit==='support').length,4);
  for(const s of batch){
    assert.equal(lastPage(s),5);
    assert(s.pages.some(p=>p.fit==='target'));
    assert.deepEqual(s.questions.map(q=>q.kind),['practice','practice','check','check']);
    assert(s.retest && s.short && s.model);
    assert.deepEqual(s.retest.fields.map(f=>f.answer),answerKey[s.codes[0]]!.retest);
    assert(!s.questions.some(q=>q.id===s.retest!.id));
    for(const pair of [s.retest.prompt,s.retest.rubric,s.retest.why,s.model,s.short,...s.retest.fields.map(f=>f.label)]){
      assert(pair.length===2 && pair.every(t=>t.trim().length>0));
    }
    for(const code of s.prerequisites)assert(reviewStep(pilot,s,code));
  }
  assert.equal(reviewStep(pilot,place4.steps[0],'3.2C'),undefined);
  assert.equal(supportHref('place4','4.2A','3.2B',2),'/?screen=texas-lesson&pilot=place4&step=4.2A&part=3&review=3.2B');
});

test('a prerequisite is a practice detour, with no forward skip or change to the original answer',()=>{
  const step=place4.steps[0], other=place3.steps[0], q=step.questions[0];
  const session={topic:'place4',step:step.id};
  const detour={...session,type:'support' as const,code:'3.2B'};
  const init=recordPilot(pilot,emptyPilot(),{type:'assign',topic:'place4'});
  assert.equal(recordPilot(pilot,init,{...detour,code:'3.2D'}),init);
  const before=recordPilot(pilot,init,detour);
  assert.equal(nextPageIndex(step,before),0);
  assert.equal(nextStepIndex(place3,before),0);
  assert.equal(before.work[other.id],undefined);
  assert.deepEqual(restorePilot(pilot,JSON.stringify(before)),before);
  const wrong={...session,type:'answer' as const,choice:(q.answer+1)%3,question:q.id};
  assert.equal(recordPilot(pilot,before,wrong),before);
  let p=recordPilot(pilot,init,{...session,type:'explore'});
  p=recordPilot(pilot,p,wrong);
  p=recordPilot(pilot,p,{...session,type:'hint',question:q.id});
  const reviewed=restorePilot(pilot,JSON.stringify(recordPilot(pilot,p,detour)));
  assert.equal(reviewed.assigned,'place4');
  assert.deepEqual(reviewed.work[step.id],{...p.work[step.id],support:['3.2B']});
  assert.deepEqual(reviewed.work[step.id].hintAt,{0:1});
  assert.equal(nextPageIndex(step,reviewed),1);
  assert.equal(recordPilot(pilot,reviewed,detour),reviewed);
});

const sums=topics.find(t=>t.id==='sums3')!;
const groups=topics.find(t=>t.id==='groups3')!;
test('two arithmetic paths bind the shared source, authored warm-ups and independent tasks separately',()=>{
  assert.deepEqual(sums.steps.map(s=>s.codes[0]),['3.4B','3.5A','3.4A','3.4C']);
  assert.deepEqual(groups.steps.map(s=>s.codes[0]),['3.4D','3.4E','3.5C','3.4I','3.5E','3.4G']);
  const batch=[...sums.steps,...groups.steps];
  const refs=batch.flatMap(s=>s.pages);
  assert.equal(refs.length,16);
  assert.equal(new Set(refs.map(p=>p.id)).size,14);
  const tasks=batch.flatMap(s=>s.questions);
  assert.equal(tasks.filter(q=>q.kind==='practice').length,14);
  assert.equal(tasks.filter(q=>q.kind==='warmup').length,6);
  assert.equal(batch.flatMap(s=>s.retest!.fields).length,30);
  for(const step of batch){
    assert.equal(step.grade,3);
    assert.equal(step.unit,sums.steps.includes(step)?'3-02':'3-03');
    assert.equal(lastPage(step),5);
    assert.equal(step.questions.length,4);
    assert.equal(step.retest!.id,step.id+'-retest-v1');
    assert.deepEqual(step.retest!.fields.map(f=>f.answer),answerKey[step.codes[0]].retest);
    for(const i of [0,1]){
      assert.notEqual(step.prompt[i],step.retest!.prompt[i]);
      assert(step.retest!.rubric[i] && step.model![i]);
    }
    for(const q of step.questions.slice(0,2)){
      if(q.kind==='practice'){
        assert.match(q.sourceHash,/^[0-9a-f]{64}$/);
        assert.match(q.id,/^g0[34]-l\d+-placement-\d+-q\d+$/);
      } else {
        assert.equal(q.kind,'warmup');
        assert(!('source' in q || 'sourceHash' in q || 'fit' in q));
      }
    }
    assert.deepEqual(step.questions.slice(2).map(q=>q.kind),['check','check']);
  }
  for(const bad of ['4.28','-7','100','2/8','1,000',''])assert.equal(responseField(sums.steps[3],1,bad),undefined);
  assert.equal(responseField(sums.steps[3],1,'00'),0);
  assert.equal(responseField(sums.steps[3],1,'99'),99);
});

test('optional arithmetic reviews preserve the current task without giving credit in another unit',()=>{
  assert.deepEqual(groups.steps[0].prerequisites,[]);
  for(const [main,previous] of [[sums.steps[0],'3.2C'],[sums.steps[1],'3.2A'],
    [groups.steps[0],'3.4A'],[groups.steps[1],'3.5A'],[groups.steps[5],'3.2A']] as const){
    assert(reviewStep(pilot,main,previous));
    assert.equal(reviewStep(pilot,main,'4.2B'),undefined);
    assert.equal(reviewStep(pilot,main,'3.4G'),undefined);
  }
  for(const [topic,prior,code] of [[sums,place3,'3.2C'],[groups,sums,'3.4A']] as const){
    const main=topic.steps[0],question=main.questions[0],session={topic:topic.id,step:main.id};
    let p=recordPilot(pilot,emptyPilot(),{type:'assign',topic:topic.id});
    p=recordPilot(pilot,p,{type:'explore',...session});
    p=recordPilot(pilot,p,{type:'answer',...session,question:question.id,choice:(question.answer+1)%3});
    p=recordPilot(pilot,p,{type:'hint',...session,question:question.id});
    const after=recordPilot(pilot,p,{type:'support',...session,code});
    assert.deepEqual(after.work[main.id],{...p.work[main.id],support:[code]});
    assert.equal(nextPageIndex(main,after),1);
    assert.equal(nextStepIndex(prior,after),0);
    assert.equal(pilotStats(prior.steps,after).solved,0);
    assert.deepEqual(Object.keys(after.work),[main.id]);
    assert.equal(recordPilot(pilot,after,{...session,type:'support',code:'4.2C'}),after);
    const dirty=structuredClone(after);
    dirty.work[main.id].support=[code,'4.2C',code];
    assert.deepEqual(restorePilot(pilot,JSON.stringify(dirty)),after);
  }
});

const divide3=topics.find(t=>t.id==='divide3')!;
const measure3=topics.find(t=>t.id==='measure3')!;
test('B2 steps keep distinct sources, scoring and cross-unit support',()=>{
  assert.deepEqual(divide3.steps.map(s=>s.codes[0]),['3.4H','3.4J','3.4F','3.5D','3.5B','3.4K']);
  assert.deepEqual(measure3.steps.map(s=>s.codes[0]),['3.6A','3.6B','3.7B','3.6C','3.6D']);
  const batch=[...divide3.steps,...measure3.steps];
  assert.equal(batch.flatMap(s=>s.pages).length,21);
  assert.equal(new Set(batch.flatMap(s=>s.pages.map(p=>p.id))).size,20);
  assert.equal(batch.flatMap(s=>s.retest!.fields).length,29);
  const warmups=batch.flatMap(s=>s.questions.slice(0,2));
  assert.equal(warmups.filter(q=>q.kind==='practice').length,21);
  assert.equal(warmups.filter(q=>q.kind==='practice'&&q.fit==='support').length,3);
  assert.equal(warmups.filter(q=>q.id==='shared-nms002-l01-p047-q022').length,1);
  assert.deepEqual(warmups.filter(q=>q.kind==='warmup').map(q=>q.id),['tx-3-rectangle-area-warmup-v1-1']);
  for(const step of batch){
    assert.equal(step.unit,divide3.steps.includes(step)?'3-04':'3-06');
    assert.equal(step.grade,3);
    assert.equal(lastPage(step),5);
    assert.deepEqual(step.questions.slice(2).map(q=>q.kind),['check','check']);
    assert.deepEqual(step.retest!.fields.map(f=>f.answer),answerKey[step.codes[0]].retest);
    assert(step.retest!.prompt.every((p,i)=>p!==step.prompt[i]&&step.retest!.rubric[i]&&step.model![i]));
  }
  assert.deepEqual(batch.flatMap(s=>[...s.prerequisites,...s.reviewLinks??[]].flatMap(c=>{
    const review=reviewStep(pilot,s,c);
    return review && review.unit!==s.unit?[[s.codes[0],c]]:[];
  })),[['3.4H','3.4D'],['3.4J','3.4E'],['3.5B','3.4E'],['3.4K','3.4D'],['3.7B','3.4A'],
    ['3.6C','3.4E'],['3.6C','3.4D'],['3.6D','3.4A']]);
  assert(!reviewStep(pilot,divide3.steps[0],'3.7B'));
  assert(!reviewStep(pilot,measure3.steps[0],'3.6B'));
});

test('3.6B saves only the first valid four-sided drawing in the original vertex order',()=>{
  const [first,step]=measure3.steps;
  const prior={topic:measure3.id,step:first.id};
  let p=recordPilot(pilot,emptyPilot(),{...prior,type:'explore'});
  for(const q of first.questions)p=recordPilot(pilot,p,{...prior,type:'answer',question:q.id,choice:q.answer});
  p=recordPilot(pilot,p,{...prior,type:'submit',question:first.retest!.id,values:[2,4,2]});
  const scene={topic:measure3.id,step:step.id,type:'explore' as const};
  const pegs=['A1','D1','E3','B4'];
  const invalid=[[],['A1','D1','E3'],['A1','D1','E3','A1'],['A1','E3','D1','B4'],
    ['A1','B1','C1','E3'],['A1','B1','B2','A2'],['A1','E1','D3','B3'],['A1','F1','E3','B4']];
  assert(validQuadrilateral(pegs));
  assert(validQuadrilateral([...pegs].reverse()));
  assert.equal(recordPilot(pilot,p,scene),p);
  for(const path of invalid){
    assert(!validQuadrilateral(path));
    assert.equal(recordPilot(pilot,p,{...scene,pegs:path}),p);
  }
  const saved=recordPilot(pilot,p,{...scene,pegs});
  assert.equal(nextPageIndex(step,saved),1);
  assert.deepEqual(restorePilot(pilot,JSON.stringify(saved)).work[step.id].pegs,pegs);
  assert.equal(recordPilot(pilot,saved,{...scene,pegs:[...pegs].reverse()}),saved);
  for(const path of invalid){
    const corrupt=structuredClone(saved);corrupt.work[step.id].pegs=path;
    const recovered=restorePilot(pilot,JSON.stringify(corrupt));
    assert.equal(nextPageIndex(step,recovered),0);
    assert(stepDone(first,recovered));
  }
});

test('3.6D recognizes both partitions in either order without accepting arbitrary pairs with the correct sum',()=>{
  const area=measure3.steps[4];
  for(const pair of [[36,6],[24,18]]){
    for(const values of [pair,[...pair].reverse()])assert(retestMatches(area,[...values,42]));
  }
  for(const values of [[21,21,42],[36,6,54],[20,9,29],[42],[36,6,42,1],[6,36,42.5]])assert(!retestMatches(area,values));
});

const products4=topics.find(t=>t.id==='products4')!;
const angles4=topics.find(t=>t.id==='angles4')!;
test('B3 uses all 15 objectives, 24 unique adaptations and six original warm-ups',()=>{
  assert.deepEqual(products4.steps.map(s=>s.codes[0]),['4.4B','4.4C','4.4D','4.4E','4.4F','4.4H']);
  assert.deepEqual(angles4.steps.map(s=>s.codes[0]),['4.6A','4.7A','4.7B','4.7C','4.7D','4.7E','4.6C','4.6D','4.6B']);
  const batch=[...products4.steps,...angles4.steps], warmups=batch.flatMap(s=>s.questions.slice(0,2));
  assert.equal(batch.flatMap(s=>s.pages).length,25);
  assert.equal(new Set(batch.flatMap(s=>s.pages.map(p=>p.id))).size,24);
  assert.equal(warmups.filter(q=>q.kind==='practice').length,24);
  assert.equal(warmups.filter(q=>q.kind==='practice'&&q.fit==='support').length,4);
  assert.equal(warmups.filter(q=>q.kind==='warmup').length,6);
  assert.equal(batch.flatMap(s=>s.retest!.fields).length,43);
  assert.equal(products4.steps[5].questions[1].id,'g05-l06-placement-039-q018');
  assert.equal(divide3.steps[5].questions[0].id,'g03-l03-placement-062-q023');
  for(const s of batch){
    assert.equal(s.grade,4);assert.equal(lastPage(s),5);
    assert.deepEqual(s.questions.slice(2).map(q=>q.kind),['check','check']);
    assert.deepEqual(s.retest!.fields.map(f=>f.answer),answerKey[s.codes[0]].retest);
    assert(s.retest!.prompt.every((p,i)=>p!==s.prompt[i]&&s.retest!.rubric[i]&&s.model![i]));
  }
  assert.equal(batch.flatMap(s=>reviewCodes(s).filter(c=>reviewStep(pilot,s,c)?.unit!==s.unit)).length,10);
});

test('geometry validates both ray directions, all grid offsets, the correct scale and either symmetry stroke order',()=>{
  assert.deepEqual(angles4.steps.filter(s=>needsConstruction(s.codes[0])).map(s=>s.codes[0]),Object.keys(sketches));
  for(const [code,path]of Object.entries(sketches)){
    assert(validConstruction(code,path));
    for(const wrong of [null,[...path,0],path.slice(1),[null,...path.slice(1)],[NaN,...path.slice(1)]])assert(!validConstruction(code,wrong));
  }
  for(let row=1;row<=4;row++)for(let other=1;other<=4;other++)for(let col=1;col<=4;col++)for(const end of [0,5]){
    assert.equal(validConstruction('4.6A',[col,row,col,other,end,row]),row!==other);
  }
  assert.equal(Math.round(180*Math.atan2(3,4)/Math.PI),37);
  assert(!validConstruction('4.7C',[0,0,4,3,0,143]));
  assert(!validConstruction('4.7D',[0,0,0,55]));
  assert(!validConstruction('4.7E',[0,79,128]));
  assert(!validConstruction('4.6B',[0,0,6,4,0,4,6,0]));
  assert(!validConstruction('4.6B',[3,0,3,4,3,4,3,0]));
  for(const x of [[3,0,3,4],[3,4,3,0]])for(const y of [[0,2,6,2],[6,2,0,2]]){
    assert(validConstruction('4.6B',[...x,...y]));assert(validConstruction('4.6B',[...y,...x]));
  }
});

function completePrefix(topic:typeof products4,count:number){
  let p=emptyPilot();
  for(const s of topic.steps.slice(0,count)){
    const target={topic:topic.id,step:s.id};
    p=recordPilot(pilot,p,{...target,type:'explore',drawing:sketches[s.codes[0]]??fractionModels[s.codes[0]]??timeDataModels[s.codes[0]]??decimalModels[s.codes[0]]??patternModels[s.codes[0]],firstReason:1});
    for(const q of s.questions)p=recordPilot(pilot,p,{...target,type:'answer',question:q.id,choice:q.answer});
    if(s.retest)p=recordPilot(pilot,p,{...target,type:'submit',question:s.retest.id,values:s.retest.fields.map(f=>f.answer)});
  }
  return p;
}

const patterns=topics.find(t=>t.id==='patterns4')!;

test('4-04 builds on whole-number operations and the earlier relationship table without duplicating its scores',()=>{
  const [strip,table]=patterns.steps;
  assert.deepEqual(patterns.steps.map(s=>s.codes[0]),Object.keys(patternModels));
  assert.deepEqual(patterns.steps.map(s=>s.prerequisites),[['4.4A','4.4H'],['3.5E']]);
  assert.deepEqual(patterns.steps.map(reviewCodes),[['4.4A','4.4H','3.5B'],['3.5E','4.5A']]);
  assert.deepEqual(patterns.steps.map(s=>s.retest!.fields.map(f=>f.answer)),[[12,6,84,14],[5,9,13,21,49]]);
  for(const step of patterns.steps){
    assert.equal(step.grade,4);assert.equal(step.unit,'4-04');assert.equal(lastPage(step),5);
    assert.deepEqual(step.process,['4.1A','4.1B','4.1E','4.1F']);
    assert.deepEqual(step.questions.map(q=>q.kind),['practice','practice','check','check']);
    assert.deepEqual(step.questions.filter(q=>q.kind==='practice').map(q=>q.fit),['support','support']);
    assert.deepEqual(step.pages.map(p=>p.fit),['support','support']);
    for(const prior of reviewCodes(step))assert(reviewStep(pilot,step,prior));
    for(const lang of [0,1])assert(step.retest!.prompt[lang]!==step.prompt[lang] && step.retest!.rubric[lang]);
  }
  const earlier=reviewStep(pilot,table,'3.5E')!;
  assert.equal(earlier.concept,table.concept);
  assert(table.pages.some(p=>earlier.pages.some(other=>p.id===other.id&&p.sourceHash===other.sourceHash)));
  assert(!reviewStep(pilot,strip,'4.5B'));
  let p=completePrefix(patterns,1);
  p=recordPilot(pilot,p,{topic:patterns.id,step:table.id,type:'support',code:'3.5E'});
  assert.deepEqual(p.work[table.id].support,['3.5E']);
  assert(!p.work[earlier.id]);assert(!stepDone(table,p));assert(stepDone(strip,p));
});

test('4-04 validates what was drawn, protects the first explanation and reopens the same representation',()=>{
  const alternatives:Record<string,number[]>={"4.5A":[8,9,1,1,72,48,1,1],"4.5B":[0,3,2,10,4,3,2,1,5,8,11,14,32,1,1]};
  const all=completePrefix(patterns,2);
  assert.deepEqual(restorePilot(pilot,JSON.stringify(all)),all);
  for(const [i,step]of patterns.steps.entries()){
    const code=step.codes[0],model=patternModels[code],alt=alternatives[code];
    assert(needsConstruction(code)&&validConstruction(code,model)&&validConstruction(code,alt));
    const p=completePrefix(patterns,i);
    const action={topic:patterns.id,step:step.id,type:'explore' as const};
    const initial=recordPilot(pilot,p,{...action,drawing:alt});
    assert.deepEqual(initial.work[step.id].drawing,alt);
    assert.equal(recordPilot(pilot,initial,{...action,drawing:model}),initial);
    for(const invalid of [[],model.slice(1),[...model,1],[-1,...model.slice(1)],model.with(-1,0),model.with(-2,-1),
      ...(i?[model.with(3,2),model.with(7,5),model.with(12,17),model.with(2,3)]:[model.with(3,16),model.with(4,48),model.with(5,72),model.with(2,2)])]){
      assert(!validConstruction(code,invalid));
      assert.equal(recordPilot(pilot,p,{...action,drawing:invalid}),p);
    }
    const damaged=structuredClone(all);damaged.work[step.id].drawing![0]=-1;
    const restored=restorePilot(pilot,JSON.stringify(damaged));
    assert.equal(nextStepIndex(patterns,restored),i);assert(!restored.work[step.id]);
  }
});

test('4-04 keeps the reserved amount, number of bags, missing-position jump and tenth term distinct',()=>{
  for(let n=0;n<16;n++)assert(validConstruction('4.5A',[8,9,n%2,n,72,48,0,1]));
  for(const [i,step] of patterns.steps.entries()){
    const correct=answerKey[step.codes[0]].retest!;
    assert(retestMatches(step,correct));
    assert(!retestMatches(step,i?[5,9,13,17,21]:[12,6,96,16]));
    assert(!retestMatches(step,correct.slice(1)));
    assert(!validField(step,correct.length,0));assert(!validField(step,-1,0));
    for(const [k,n]of correct.entries()){
      assert.equal(responseField(step,k,String(n)),n);
      for(const text of ['3/1','1.5','5e1','-1','1,2','', '7.00'])assert.equal(responseField(step,k,text),undefined);
      assert(!retestMatches(step,correct.with(k,n+1)));
    }
  }
});

const decimals=topics.find(t=>t.id==='decimals4')!;
test('4-02 follows the six Texas expectations with twelve unique bank items and separate independent work',()=>{
  const steps=decimals.steps,pages=steps.flatMap(p=>p.pages),tasks=steps.flatMap(s=>s.questions);
  assert.deepEqual(steps.map(s=>s.codes[0]),Object.keys(decimalModels));
  assert.deepEqual(steps.map(reviewCodes),[["4.2A","3.4C"],["4.2E","3.3A"],["4.2G","3.7A"],["4.3G"],["4.2E","4.2H"],["4.2B","4.2G","3.4A"]]);
  assert.equal(pages.length,11);assert.equal(new Set(pages.map(p=>p.id)).size,9);
  assert.equal(tasks.filter(q=>q.kind==='practice'&&q.fit==='target').length,12);
  assert.equal(tasks.filter(q=>q.kind==='check').length,12);
  assert.equal(steps.flatMap(s=>s.retest!.fields).length,18);
  assert.deepEqual(steps.map(s=>s.retest!.fields.map((_,i)=>isDecimalField(s,i)?i:-1).filter(i=>i>=0)),
    [[1],[1],[0,1],[0,1,2],[3,4,5],[0,1]]);
  for(const step of steps){
    const code=step.codes[0];
    assert.equal(step.grade,4);assert.equal(step.unit,'4-02');assert.equal(lastPage(step),5);
    assert(step.model&&step.short&&step.retest);assert.equal(step.retest.id,step.id+'-retest-v1');
    assert.deepEqual(step.retest.fields.map(f=>f.answer),answerKey[code].retest);
    for(const locale of [0,1])assert(step.retest.rubric[locale]&&step.retest.prompt[locale]!==step.prompt[locale]);
    for(const prior of reviewCodes(step))assert(reviewStep(pilot,step,prior));
    assert(!reviewStep(pilot,step,'4.7C'));
  }
  const cross=steps.flatMap(s=>reviewCodes(s).map(c=>reviewStep(pilot,s,c)!));
  assert.equal(cross.filter(s=>s.grade===3).length,4);
  assert.equal(cross.filter(s=>s.unit==='4-01').length,2);
  assert.equal(cross.filter(s=>s.unit==='4-02').length,6);
});

test('4-02 accepts decimal points and decimal commas but never truncates or guesses a malformed value',()=>{
  for(const step of decimals.steps){
    for(const [i,{answer}]of step.retest!.fields.entries()){
      if(isDecimalField(step,i)){
        assert.equal(responseField(step,i,answer.toFixed(2)),answer);
        assert.equal(responseField(step,i,answer.toFixed(2).replace('.',',')),answer);
        for(const v of ['1.234','3.145','12,345','1,20.0','3/10','-0.2','8.','0.005','4e-1'])assert.equal(responseField(step,i,v),undefined);
        assert.equal(responseField(step,i,',05'),.05);assert.equal(responseField(step,i,'.3'),.3);
        for(let n=0;n<=10000;n++)assert(validField(step,i,n/100));
      }else{
        for(const bad of ['36.0','-1','1,000','1,5','101','0.7'])assert.equal(responseField(step,i,bad),undefined);
        assert.equal(responseField(step,i,'0'),0);assert.equal(responseField(step,i,'100'),100);
      }
    }
  }
  assert(!retestMatches(decimals.steps[0],[58,.85]));
  assert(!retestMatches(decimals.steps[2],[.03,.43,40]));
  assert(!retestMatches(decimals.steps[5],[15.43,20.29]));
  assert(!retestMatches(decimals.steps[0],[58,.58001]));
});

test('decimal evidence retains alternative coins, shading and trades and refuses inconsistent math',()=>{
  const choices:Record<string,number[]>={"4.2E":[2,16,1073741823,1008,0,0,1,1],"4.2G":[1016,7,70,1,1],"4.3G":[60,65,60,65,5,1,1],"4.2H":[120,130,127,1,127,1,1],"4.2F":[1073741823,1047552,0,0,1073741823,1016,0,0,1073741823,918527,0,0,1,1],"4.4A":[3200,0,1,2,2432,10,10,12,3,3200,1,1]};
  const all=completePrefix(decimals,6);assert.equal(nextStepIndex(decimals,all),6);
  assert.deepEqual(restorePilot(pilot,JSON.stringify(all)),all);
  for(const [i,s]of decimals.steps.entries()){
    const code=s.codes[0],model=decimalModels[code],variant=choices[code];
    assert(needsConstruction(code)&&validConstruction(code,model)&&validConstruction(code,variant),code);
    const p=completePrefix(decimals,i),action={type:'explore' as const,step:s.id,topic:decimals.id};
    for(const invalid of [[],model.slice(1),[...model,1],[-1,...model.slice(1)],[NaN,...model.slice(1)],[...model.slice(0,-1),0]]){
      assert(!validConstruction(code,invalid),code);
      assert.equal(recordPilot(pilot,p,{...action,drawing:invalid}),p);
    }
    const work=recordPilot(pilot,p,{...action,drawing:variant});assert.deepEqual(work.work[s.id].drawing,variant);
    assert.equal(recordPilot(pilot,work,{...action,drawing:model}),work);
    const broken=structuredClone(all);broken.work[s.id].drawing![0]=-1;
    const restored=restorePilot(pilot,JSON.stringify(broken));assert.equal(nextStepIndex(decimals,restored),i);
    assert(!restored.work[s.id]);
  }
  for(let d=0;d<=3;d++)assert(validConstruction('4.2E',[d,36-d*10,...decimalModels['4.2E'].slice(2)]));
  assert(!validConstruction('4.2E',[2,6,...decimalModels['4.2E'].slice(2)]));
  assert(!validConstruction('4.2G',[127,7,7,1,1]));
  assert(!validConstruction('4.3G',[60,65,60,65,6,1,1]));
  assert(!validConstruction('4.2H',[120,130,126,1,126,1,1]));
  assert(!validConstruction('4.2F',[...decimalModels['4.2F'].slice(0,8),...decimalModels['4.2F'].slice(0,4),0,1]));
  assert(!validConstruction('4.4A',[3200,2,1,0,2432,10,10,12,3,3200,1,1]));
  assert(!validConstruction('4.4A',[3200,1,2,0,2432,10,9,12,3,3200,1,1]));
});

test('4-02 review of a decimal or G3 distance cannot award new work or replace the initial model',()=>{
  const p=completePrefix(decimals,2),step=decimals.steps[2];
  const assigned={topic:decimals.id,step:step.id};
  const pre=recordPilot(pilot,p,{...assigned,type:'support',code:'3.7A'});
  assert.deepEqual(pre.work[step.id].support,['3.7A']);
  const local=recordPilot(pilot,pre,{...assigned,type:'support',code:'4.2G'});
  assert.deepEqual(local.work[step.id].support,['4.2G','3.7A']);
  assert.equal(nextStepIndex(decimals,local),2);
  assert(!local.work[reviewStep(pilot,step,'3.7A')!.id]);
  assert.deepEqual(local.work[decimals.steps[1].id],p.work[decimals.steps[1].id]);
  assert.deepEqual(restorePilot(pilot,JSON.stringify(local)),local);
});

const time3=topics.find(t=>t.id==='time3')!;
const charts3=topics.find(t=>t.id==='charts3')!;
test('3-07 and 3-08 keep the source bank, practice and independent transfer distinct',()=>{
  const rows=[...time3.steps,...charts3.steps],refs=rows.flatMap(s=>s.pages),tasks=rows.flatMap(s=>s.questions);
  assert.deepEqual(rows.map(s=>s.codes[0]),Object.keys(timeDataModels));
  assert.deepEqual(rows.map(s=>s.unit),['3-07','3-07','3-07','3-08','3-08']);
  assert.equal(refs.length,9);assert.equal(new Set(refs.map(p=>p.id)).size,8);
  assert.equal(tasks.filter(q=>q.kind==='practice'&&q.fit==='target').length,1);
  assert.equal(tasks.filter(q=>q.kind==='practice'&&q.fit==='support').length,4);
  assert.equal(tasks.filter(q=>q.kind==='warmup').length,5);
  assert.equal(tasks.filter(q=>q.kind==='check').length,10);
  assert.equal(rows.flatMap(s=>s.retest!.fields).length,22);
  assert.deepEqual(rows.map(reviewCodes),[["3.4A","3.5A"],[],["3.7D","3.4E"],["3.4D"],["3.8A","3.4A","3.4E"]]);
  for(const step of rows){
    assert.equal(step.grade,3);assert.equal(lastPage(step),5);
    assert(step.short&&step.model&&step.retest);assert.equal(step.retest.id,step.id+'-retest-v1');
    assert.deepEqual(step.retest.fields.map(f=>f.answer),answerKey[step.codes[0]].retest);
    for(const i of [0,1])assert(step.retest.rubric[i]&&step.retest.prompt[i]!==step.prompt[i]);
    for(const code of reviewCodes(step))assert(reviewStep(pilot,step,code));
    assert(!reviewStep(pilot,step,'4.7C'));
  }
});

test('elapsed-time checks require real clock values and distinguish the intermediate and final times',()=>{
  const step=time3.steps[0];
  for(const pos of [0,2]){
    for(const raw of ['0','13','-1','9.5','1/2','9:25'])assert.equal(responseField(step,pos,raw),undefined);
    for(const raw of ['1','12'])assert.equal(responseField(step,pos,raw),Number(raw));
    for(const raw of ['60','90','-5','1.5'])assert.equal(responseField(step,pos+1,raw),undefined);
    for(const raw of ['00','05','59'])assert.equal(responseField(step,pos+1,raw),Number(raw));
  }
  assert(retestMatches(step,[9,25,9,35,45]));
  assert(!retestMatches(step,[9,35,9,25,45]));
  assert(!retestMatches(charts3.steps[0],[6,2,4,12,3]));
  assert(!retestMatches(charts3.steps[1],[4,3,2,6,3]));
});

test('classroom models preserve decisions, reverse hops and ballot order, and reject incomplete or inconsistent work',()=>{
  const variants:Record<string,number[]>={"3.7C":[585,610,625,585,1,1],"3.7D":[1,1,2,2,1,1],"3.7E":[1,1,1,1,300,2,2,2,2,4],"3.8A":[8,7,6,5,4,3,2,1,2,4,2,2,4,2,1,1],"3.8B":[2,8,6,4,14,10,1,1]};
  for(const topic of [time3,charts3]){
    const finished=completePrefix(topic,topic.steps.length);
    assert.equal(nextStepIndex(topic,finished),topic.steps.length);
    assert.deepEqual(restorePilot(pilot,JSON.stringify(finished)),finished);
    for(const [i,s] of topic.steps.entries()){
      const code=s.codes[0], model=timeDataModels[code],alternate=variants[code];
      const start=completePrefix(topic,i),request={type:'explore' as const,step:s.id,topic:topic.id};
      assert(needsConstruction(code));assert(validConstruction(code,model));assert(validConstruction(code,alternate));
      for(const bad of [undefined,[],model.slice(1),[...model,1],[NaN,...model.slice(1)],[...model.slice(0,-1),0]]){
        assert(!validConstruction(code,bad));
        assert.equal(recordPilot(pilot,start,{...request,drawing:bad}),start);
      }
      const tried=recordPilot(pilot,start,{...request,drawing:alternate});
      assert.deepEqual(tried.work[s.id].drawing,alternate);
      assert.equal(recordPilot(pilot,tried,{...request,drawing:model}),tried);
      const broken=structuredClone(finished);broken.work[s.id].drawing![0]=-1;
      const restored=restorePilot(pilot,JSON.stringify(broken));
      assert.equal(nextStepIndex(topic,restored),i);
      assert.equal(restored.work[s.id],undefined);
    }
  }
  assert(!validConstruction('3.7C',[585,610,625,600,1,1]));
  assert(!validConstruction('3.7D',[1,1,2,2,2,2]));
  assert(!validConstruction('3.7E',[1,1,1,1,3,2,2,2,2,4]));
  assert(!validConstruction('3.8A',[1,2,3,4,5,6,7,7,2,4,2,2,4,2,1,1]));
  assert(!validConstruction('3.8A',[1,2,3,4,5,6,7,8,2,4,2,1,2,1,1,1]));
  assert(!validConstruction('3.8B',[2,8,6,4,14,18,0,1]));
});

const fractions3=topics.find(t=>t.id==='fractions3')!;
test('3-05 connects ten fraction models to unique warm-ups, new checks and a separate response',()=>{
  const rows=fractions3.steps,refs=rows.flatMap(s=>s.pages),tasks=rows.flatMap(s=>s.questions);
  assert.deepEqual(rows.map(s=>s.codes[0]),Object.keys(fractionModels));
  assert.equal(refs.length,17);assert.equal(new Set(refs.map(p=>p.id)).size,14);
  assert.equal(tasks.filter(q=>q.kind==='practice'&&q.fit==='target').length,8);
  assert.equal(tasks.filter(q=>q.kind==='practice'&&q.fit==='support').length,4);
  assert.equal(tasks.filter(q=>q.kind==='warmup').length,8);
  assert.equal(tasks.filter(q=>q.kind==='check').length,20);
  assert.equal(rows.flatMap(s=>s.retest!.fields).length,24);
  for(const step of rows){
    assert.equal(step.unit,'3-05');assert.equal(step.grade,3);assert.equal(lastPage(step),5);
    assert(step.short&&step.model&&step.retest);assert.equal(step.retest.id,step.id+'-retest-v1');
    assert.deepEqual(step.retest.fields.map(f=>f.answer),answerKey[step.codes[0]].retest);
    for(const i of [0,1])assert(step.retest.rubric[i]&&step.retest.prompt[i]!==step.prompt[i]);
    for(const code of reviewCodes(step))assert(reviewStep(pilot,step,code));
    assert(needsConstruction(step.codes[0]));
    const model=fractionModels[step.codes[0]];
    assert(validConstruction(step.codes[0],model));
    for(const invalid of [undefined,{},[],[...model,0],model.slice(1),[NaN,...model.slice(1)]]){
      assert(!validConstruction(step.codes[0],invalid));
    }
  }
  assert.deepEqual(rows.flatMap(s=>reviewCodes(s).filter(c=>reviewStep(pilot,s,c)?.unit!==s.unit)),["3.4H","3.4H","3.5B","3.4E","3.5A","3.2C","3.6C"]);
});

test('fraction evidence preserves the first valid model and prevents incorrect shapes from unlocking work',()=>{
  const p=completePrefix(fractions3,10);
  assert.equal(nextStepIndex(fractions3,p),10);
  assert.deepEqual(restorePilot(pilot,JSON.stringify(p)),p);
  for(const [n,s]of fractions3.steps.entries()){
    const broken=structuredClone(p);broken.work[s.id].drawing![0]=-1;
    const restored=restorePilot(pilot,JSON.stringify(broken));
    assert.equal(nextStepIndex(fractions3,restored),n);
    assert.equal(nextPageIndex(s,restored),0);
    assert.equal(restored.work[s.id],undefined);
  }
  const first=fractions3.steps[0],request={type:'explore' as const,step:first.id,topic:fractions3.id};
  const empty=emptyPilot();
  assert.equal(recordPilot(pilot,empty,{...request,drawing:[1,4,6,8,10,1]}),empty);
  const alternate=[10,8,6,4,2,6];
  const drawn=recordPilot(pilot,empty,{...request,drawing:alternate});
  assert.deepEqual(drawn.work[first.id].drawing,alternate);
  assert.equal(recordPilot(pilot,drawn,{...request,drawing:fractionModels['3.3C']}),drawn);
  assert.equal(responseField(first,1,'0'),undefined);
  assert.equal(responseField(first,1,'1/4'),undefined);
  assert.equal(responseField(first,1,'3'),3);
  assert(!retestMatches(first,[1,3]));
  assert(retestMatches(first,[1,4]));
});

test('fraction strips and number line points agree with each other and with equal area',()=>{
  for(let mask=0;mask<64;mask++){
    const count=Array.from({length:6},(_,i)=>(mask>>i)&1).reduce<number>((n,v)=>n+v,0);
    assert.equal(validConstruction('3.3A',[6,mask,5]),count===5);
    assert(!validConstruction('3.3A',[6,mask,4]));
  }
  assert(validConstruction('3.3E',[4,4,4,3,3,3,2,2,2,1,1,1]));
  assert(!validConstruction('3.3E',[1,1,1,1,2,2,2,3,3,3,4,4]));
  assert(validConstruction('3.6E',[2,2,2]));
  assert(validConstruction('3.3H',[4,3,2,8,7,6,5,4]));
  assert(!validConstruction('3.3H',[4,3,2,8,7,6,5,8]));
  assert(!validConstruction('3.7A',[8,1,2,4,2,3,5]));
  for(const t of [0,1,2]){
    assert(validConstruction('3.3F',[3,3,6,15,4,4,t,1]));
    assert(validConstruction('3.3G',[8,4,4,t,1]));
    assert(!validConstruction('3.3G',[8,4,3,t,1]));
  }
});

test('replaying a construction cannot replace the original, and malformed work cannot unlock the next angle',()=>{
  const s=angles4.steps[0],request={topic:'angles4',step:s.id,type:'explore' as const};
  const a=emptyPilot();assert.equal(recordPilot(pilot,a,request),a);
  const p=completePrefix(angles4,9);
  assert.deepEqual(restorePilot(pilot,JSON.stringify(p)),p);
  assert.equal(recordPilot(pilot,p,{...request,drawing:[2,1,2,3,0,1]}),p);
  p.work[angles4.steps[4].id].drawing=[0,0,0,55];
  const recovered=restorePilot(pilot,JSON.stringify(p));
  assert.equal(nextStepIndex(angles4,recovered),4);assert.equal(nextPageIndex(angles4.steps[4],recovered),0);
});

test('first interpretation of a remainder is independent of the final answer and resists replay and stale inputs',()=>{
  const before=completePrefix(products4,5),s=products4.steps[5];
  const req={topic:products4.id,step:s.id,type:'explore' as const};
  for(const value of [-1,2.1,3,NaN,undefined])assert.equal(recordPilot(pilot,before,{...req,firstReason:value}),before);
  const saved=recordPilot(pilot,before,{...req,firstReason:0});
  assert.equal(restorePilot(pilot,JSON.stringify(saved)).work[s.id].firstReason,0);
  assert.equal(recordPilot(pilot,saved,{...req,firstReason:1}),saved);
  saved.work[s.id].firstReason=4;assert.equal(nextPageIndex(s,restorePilot(pilot,JSON.stringify(saved))),0);
});

test('4-07 review connections and a one-shot garden application keep both previous stars and ten scores intact',()=>{
  const geo=topics[0], [formula,garden]=geo.steps;
  assert.deepEqual(reviewCodes(formula),['3.7B','3.6C','4.4C','4.6D']);
  for(const code of reviewCodes(formula))assert(reviewStep(pilot,formula,code));
  assert.equal(reviewStep(pilot,garden,'4.5C'),formula);
  assert(!reviewStep(pilot,formula,'4.5D'));assert(!reviewStep(pilot,garden,'4.7D'));
  const req={topic:'geometry',step:garden.id,type:'garden' as const,values:[20,21]};
  const partial=completePrefix(geo,1);assert.equal(recordPilot(pilot,partial,req),partial);
  const done=completePrefix(geo,2);
  for(const values of [[7],[-1,21],[20,21,2],[21.1,20],[0,1e6]])assert.equal(recordPilot(pilot,done,{...req,values}),done);
  const p=recordPilot(pilot,done,req);
  assert.deepEqual(restorePilot(pilot,JSON.stringify(p)),p);
  assert.equal(recordPilot(pilot,p,{...req,values:[21,20]}),p);
  assert.deepEqual(pilotStats(geo.steps,p),pilotStats(geo.steps,done));
  assert.equal(nextStepIndex(geo,p),2);assert.equal(pilotStats(geo.steps,p).solved,10);
  const reviewed=recordPilot(pilot,p,{type:'support',topic:geo.id,step:formula.id,code:'4.6D'});
  assert.deepEqual(reviewed.work[formula.id].support,['4.6D']);assert.equal(nextStepIndex(angles4,reviewed),0);
});

test('numeric entry accepts place groupings, decimal and fraction notation without guessing invalid input',()=>{
  for(const [literal,n] of [['900,100,000',900100000],['70000',70000],['0',0],['0.08',.08],['0,08',.08],['0,080',.08],['0,100',.1],
    ['1/10',.1],[' 2 / 20 ',.1],['.1',.1],['5.00',5]] as const)assert.equal(parseResponse(literal),n);
  for(const raw of ['','  ','not a number','Infinity','4000x','1,000,00','1/0','1e6','-1','0x10','..1','10000000000']){
    assert.equal(parseResponse(raw),undefined,raw);
  }
});

test('independent work stores one submission and teacher judgment separately from hint-assisted success',()=>{
  const step=place4.steps[0],session={topic:place4.id,step:step.id};
  const test={...session,type:'submit' as const,question:step.retest!.id,values:[70,10,10]};
  const decide={...session,type:'judge' as const,decision:'explain' as const};
  let p=recordPilot(pilot,emptyPilot(),{...session,type:'explore'});
  assert.equal(recordPilot(pilot,p,test),p);
  assert.equal(recordPilot(pilot,p,decide),p);
  p=recordPilot(pilot,p,{...session,type:'hint',question:step.questions[0].id});
  for(const q of step.questions)p=recordPilot(pilot,p,{...session,type:'answer',question:q.id,choice:q.answer});
  assert.equal(p.work[step.id].hintAt?.[0],0);
  assert.equal(nextStepIndex(place4,p),0);
  assert.equal(nextPageIndex(step,p),5);
  for(const values of [[],[70,10],[NaN,1,2],[1,Infinity,2],[2,3,-1],[70,10,.1,0]]){
    assert.equal(recordPilot(pilot,p,{...test,values}),p);
  }
  assert.equal(recordPilot(pilot,p,{...test,question:'other'}),p);
  p=recordPilot(pilot,p,test);
  assert.equal(retestMatches(step,p.work[step.id].retest!),false);
  assert.equal(nextStepIndex(place4,p),1);
  assert.equal(recordPilot(pilot,p,{...test,values:[70,10,.1]}),p);
  p=recordPilot(pilot,p,decide);
  assert.equal(p.work[step.id].judgment,'explain');
  assert.equal(pilotStats([step],p).firstTry,4);
  assert.equal(pilotStats([step],p).hinted,1);
  assert.deepEqual(restorePilot(pilot,JSON.stringify(p)),p);
  const corrupt=structuredClone(p);
  corrupt.work[step.id].retest=[70];
  assert.equal(restorePilot(pilot,JSON.stringify(corrupt)).work[step.id].judgment,undefined);
  assert.equal(nextStepIndex(place4,restorePilot(pilot,JSON.stringify(corrupt))),0);
});

test('compatible updates carry work forward but changed questions and unsupported legacy records cannot earn credit',()=>{
  const t=topics[0], s=t.steps[0], q=s.questions[0];
  let state=recordPilot(pilot,emptyPilot(),{type:'assign',topic:t.id});
  state=recordPilot(pilot,state,{type:'explore',topic:t.id,step:s.id});
  state=recordPilot(pilot,state,{type:'answer',topic:t.id,step:s.id,question:q.id,choice:q.answer});
  const original=JSON.stringify(state);
  const updated=structuredClone(pilot); updated.revision='a'.repeat(64);
  assert.notEqual(pilotStorageKey(updated),pilotStorageKey(pilot));
  assert.deepEqual(restorePilot(updated,original),state);
  updated.topics[0].steps[0].revision='b'.repeat(64);
  assert.deepEqual(restorePilot(updated,original).work,{});
  assert.equal(pilot.legacyRevision,'79e61b6e5ba1d7cadb0c00d3bec042a7180a8ca32b6b7ce0dc3edab5b0ff7fef');
  const legacy=JSON.parse(original); delete legacy.work[s.id].revision;
  legacy.work[place3.steps[0].id]=legacy.work[s.id];
  assert.deepEqual(restorePilot(pilot,JSON.stringify(legacy),true),state);
  assert.deepEqual(restorePilot({...pilot,legacyRevision:undefined},JSON.stringify(legacy),true).work,{});
  assert.deepEqual(restorePilot(pilot,JSON.stringify(legacy)).work,{});
});

test('only the teacher-only 6.3C edit inherits valid work from its previous version',()=>{
  const topic=topics.find(t=>t.id==='unit602')!, step=topic.steps[0];
  const priorModel=['Display four negative counters and ask how to remove three positives without changing the starting value. Match every added pair with a zero in the equation.',
    'Muestra cuatro fichas negativas y pregunta cómo quitar tres positivas sin alterar el valor inicial. Relaciona cada par agregado con un cero en la igualdad.'];
  const {revision,...current}=step;
  const hash=(model:readonly string[])=>createHash('sha256').update(JSON.stringify({
    topic:topic.id,lab:topic.lab,step:{...current,model}
  })).digest('hex');
  assert.equal(hash(step.model!),revision);
  const values=step.board!.fields.map(f=>f.answer), reason=step.board!.reason.answer;
  const work=recordPilot(pilot,emptyPilot(),{type:'explore',topic:topic.id,step:step.id,
    investigation:{first:values,values,firstReason:reason,reason}});
  assert(work.work[step.id]?.explored);
  const old=structuredClone(work);
  old.work[step.id].revision=hash(priorModel);
  const raw=JSON.stringify(old);
  assert.deepEqual(restorePilot(pilot,raw),work);
  const other=structuredClone(pilot);
  other.topics.find(t=>t.id===topic.id)!.steps[0].revision='b'.repeat(64);
  assert.deepEqual(restorePilot(other,raw).work,{});
  old.work[step.id].investigation!.values[0]++;
  assert.deepEqual(restorePilot(pilot,JSON.stringify(old)).work,{});
  old.work[step.id].investigation!.values[0]--;
  old.work[step.id].revision='f'.repeat(64);
  assert.deepEqual(restorePilot(pilot,JSON.stringify(old)).work,{});
});

test('a numeric draft survives navigation but cannot submit or reveal an answer before the last field',()=>{
  const step=place3.steps[0],session={topic:place3.id,step:step.id};
  let state=recordPilot(pilot,emptyPilot(),{...session,type:'explore'});
  const draft={type:'draft' as const,...session,question:step.retest!.id,values:[10]};
  assert.equal(recordPilot(pilot,state,draft),state);
  for(const q of step.questions)state=recordPilot(pilot,state,{...session,type:'answer',question:q.id,choice:q.answer});
  state=recordPilot(pilot,state,draft);
  assert.deepEqual(restorePilot(pilot,JSON.stringify(state)),state);
  assert.deepEqual(state.work[step.id].draft,[10]);
  assert(!state.work[step.id].retest && !stepDone(step,state));
  for(const invalid of [[9.5],[-100],[10,0],[NaN]]){
    assert.equal(recordPilot(pilot,state,{...draft,values:invalid}),state);
  }
  state=recordPilot(pilot,state,{...draft,type:'submit'});
  assert(stepDone(step,state));
  assert.equal(state.work[step.id].draft,undefined);
  assert.equal(recordPilot(pilot,state,draft),state);
});

test('digit cells, expanded addends, endpoints and fractions have distinct constraints',()=>{
  const chart=place3.steps[1], line=place3.steps[3];
  for(const input of ['05','10/2','5.00','10','-1','5,0','0.1','0,100'])assert.equal(responseField(chart,0,input),undefined);
  assert.equal(responseField(chart,1,'0'),0);
  assert.equal(responseField(chart,5,'50,000'),50000);
  assert.equal(responseField(chart,5,'50,00'),undefined);
  assert.equal(responseField(line,2,'6450'),6450);
  assert.equal(responseField(line,2,'5001'),undefined);
  assert.equal(responseField(place4.steps[0],2,'1/10'),.1);
  assert.equal(responseField(place4.steps[1],3,'0,080'),.08);
  assert.equal(responseField(place4.steps[0],0,'70/1'),undefined);
  let state=emptyPilot();
  for(const step of place3.steps){
    const session={topic:place3.id,step:step.id};
    state=recordPilot(pilot,state,{...session,type:'explore'});
    for(const q of step.questions)state=recordPilot(pilot,state,{...session,type:'answer',question:q.id,choice:q.answer});
    const test={type:'submit' as const,...session,question:step.retest!.id,values:answerKey[step.codes[0]].retest!};
    if (step===chart || step===line){
      const invalid=[...test.values];
      if (step===chart)invalid[0]=10;
      if (step===line)invalid[2]=5001;
      assert.equal(recordPilot(pilot,state,{...test,values:invalid}),state);
      const broken=structuredClone(state);
      broken.work[step.id].retest=invalid;
      broken.work[step.id].judgment='advance';
      const restored=restorePilot(pilot,JSON.stringify(broken));
      assert(!stepDone(step,restored));
      assert.equal(restored.work[step.id].judgment,undefined);
    }
    state=recordPilot(pilot,state,test);
  }
  assert.equal(nextStepIndex(place3,state),4);
});

test('all investigations preserve the two-language source, model, four scored items and independent response',()=>{
  const newTopics=topics.filter(t=>t.lab==='investigation');
  const lessons=newTopics.flatMap(t=>t.steps);
  assert.equal(newTopics.length,40);
  assert.equal(lessons.length,183);
  assert.equal(lessons.flatMap(s=>s.board!.fields).length,734);
  assert.equal(lessons.flatMap(s=>s.retest!.fields).length,606);
  assert.equal(steps.filter(s=>s.retest).length,270);
  for(const step of lessons) {
    const code=step.codes[0],board=step.board!,reference=answerKey[code];
    assert.equal(board.rows.slice(1).flat().filter(n=>n===null).length,board.fields.length);
    assert.deepEqual(board.fields.map(f=>f.answer),reference.build,code);
    assert.equal(board.reason.answer,reference.reason,code);
    assert.deepEqual(step.retest!.fields.map(f=>f.answer),reference.retest,code);
    assert.deepEqual(step.questions.map(q=>q.kind),['warmup','warmup','check','check']);
    for(const q of step.questions)assert(!('sourceHash' in q));
    for(const x of [...step.pages,...step.references!])assert.match(x.sourceHash,/^[a-f0-9]{64}$/);
    for(const prior of step.prerequisites)assert(reviewStep(pilot,step,prior)?.codes.includes(prior),code+' ← '+prior);
    for(const [k,field] of step.retest!.fields.entries()){
      assert.equal(responseField(step,k,String(field.answer)),field.answer,code);
      assert.equal(responseField(step,k,String(field.answer).replace('.',',')),field.answer,code);
    }
    const work={first:board.fields.map(f=>f.answer+1),values:reference.build!,
      firstReason:(reference.reason!+1)%3,reason:reference.reason!};
    assert(validInvestigation(board,work));
    assert(!validInvestigation(board,{...work,values:work.first}));
    assert(!validInvestigation(board,{...work,first:[]}));
    assert(!validInvestigation(board,{...work,firstReason:-1}));
    assert(!validInvestigation(board,{...work,reason:work.firstReason}));
    assert(!validInvestigation(board,{...work,first:work.first.map(()=>NaN)}));
  }
  for(const t of newTopics){
    const step=t.steps[0],board=step.board!;
    const session={topic:t.id,step:step.id};
    const initial=emptyPilot();
    assert.equal(recordPilot(pilot,initial,{...session,type:'explore'}),initial);
    const values=board.fields.map(f=>f.answer);
    const investigation={first:[...values],values,firstReason:0,reason:board.reason.answer};
    const p=recordPilot(pilot,initial,{...session,type:'explore',investigation});
    assert.equal(nextPageIndex(step,p),1);
    const forged=structuredClone(p);
    forged.work[step.id].investigation!.values[0]++;
    assert.deepEqual(restorePilot(pilot,JSON.stringify(forged)),initial);
    assert.deepEqual(restorePilot(pilot,JSON.stringify(p)),p);
    const next=adjacentTopic(pilot,t);
    if(next)assert(next.steps.some(s=>s.grade===step.grade&&Number(s.unit.slice(-2))===Number(step.unit.slice(-2))+1));
  }
});

test('signed numeric work accepts decimal commas and fractions only in the investigation paths',()=>{
  for(const [raw,n] of [['−3/4',-.75],['-0,875',-.875],['+.50',.5],['65',65],['0',0],['1 / 8',.125]] as const)
    assert.equal(investigationNumber(raw),n);
  for(const string of ['','−','- 3','3.4.5','2.5,0','2/0','0/0','NaN','0xFF','1e3','4 cm','12.','1.2345678','10000000000'])
    assert.equal(investigationNumber(string),undefined,string);
  const old=topics.find(t=>t.id==='patterns4')!.steps[0];
  for(const s of ['-1','1.5','1,5','1/2'])assert.equal(responseField(old,0,s),undefined);
});

test('a review using the second sampling standard returns to the original step without crediting either',()=>{
  const t=topics.find(t=>t.id==='unit809')!,s=t.steps.find(s=>s.codes[0]==='8.11C')!;
  const prior=reviewStep(pilot,s,'7.12B')!;
  assert.deepEqual(prior.codes,['7.6F','7.12B']);
  const first=t.steps[0],entry=answerKey[first.codes[0]];
  const session={topic:t.id,step:first.id};
  let p=recordPilot(pilot,emptyPilot(),{...session,type:'explore',investigation:{
    first:entry.build!,values:entry.build!,firstReason:entry.reason!,reason:entry.reason!}});
  for(const q of first.questions)p=recordPilot(pilot,p,{...session,type:'answer',question:q.id,choice:q.answer});
  p=recordPilot(pilot,p,{...session,type:'submit',question:first.retest!.id,values:entry.retest!});
  const after=recordPilot(pilot,p,{type:'support',topic:t.id,step:s.id,code:'7.12B'});
  assert.deepEqual(after.work[s.id].support,['7.12B']);
  assert(!after.work[prior.id]);assert(!stepDone(s,after));
  assert.deepEqual(restorePilot(pilot,JSON.stringify(after)),after);
});

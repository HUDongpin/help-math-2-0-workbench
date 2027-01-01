// Reconcile evidence with current instructional data and the ordered
// independent answer key. A probe, a partial topic or an older version
// is never counted as a full run.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import {digest, pilot, key} from './browser-observe.mjs';

const [en,es,scope='all']=process.argv.slice(2);
const batches={regression:['geometry','data','finance'],'batch-a':['place3','place4'],'batch-b1':['sums3','groups3'],'batch-b2':['divide3','measure3'],'batch-b3':['products4','angles4'],'batch-c1':['fractions3'],'batch-c2':['time3','charts3'],'batch-c3':['decimals4'],'batch-c4':['patterns4']};
const expanded=pilot.topics.filter(t=>t.lab==='investigation');
for(const topic of expanded)batches[topic.id]=[topic.id];
assert(scope==='all'||Object.hasOwn(batches,scope));
const names=scope==='all'?Object.values(batches).flat():batches[scope];
const selected=pilot.topics.filter(t=>scope==='all'||names.includes(t.id));
assert.deepEqual(selected.map(t=>t.id),names);
assert(en&&es&&en!==es,'Pass the two complete browser-walk output directories.');
const source=name=>digest(readFileSync(join(import.meta.dirname,name)));
const results=[];
const actions=[];
for (const [locale,dir] of [['en',en],['es',es]]) {
  const L=locale==='es'?1:0;
  const read=name=>readFileSync(join(dir,name));
  const summary=JSON.parse(read('summary.json'));
  assert.equal(summary.lang,locale);
  assert.equal(summary.investigationAdapter,source('browser-investigation.mjs'));
  assert.equal(summary.scope,scope);
  assert.deepEqual(summary.patternAdapters,['strip','table'].map(k=>source('browser-pattern-'+k+'.mjs')));
  assert.deepEqual(summary.decimalAdapters,['grids','lines','columns'].map(k=>source('browser-decimal-'+k+'.mjs')));
  assert.equal(summary.timeAdapter,source('browser-time-measures.mjs'));
  assert.equal(summary.chartsAdapter,source('browser-category-graphs.mjs'));
  assert.equal(summary.partsAdapter,source('browser-fraction-parts.mjs'));
  assert.equal(summary.linesAdapter,source('browser-fraction-lines.mjs'));
  assert.equal(summary.productsAdapter,source('browser-products.mjs'));
  assert.equal(summary.anglesAdapter,source('browser-angles.mjs'));
  assert.equal(summary.divisionAdapter,source('browser-division.mjs'));
  assert.equal(summary.measurementAdapter,source('browser-measurement.mjs'));
  assert.equal(summary.additionAdapter,source('browser-addition.mjs'));
  assert.equal(summary.multiplicationAdapter,source('browser-multiplication.mjs'));
  assert.equal(summary.placeAdapter,source('browser-place-value.mjs'));
  assert.equal(summary.passed,true);
  assert.equal(summary.probe,false);
  assert.equal(summary.revision,pilot.revision);
  assert.equal(summary.script,source('browser-walk.mjs'));
  assert.equal(summary.observer,source('browser-observe.mjs'));
  assert.equal(summary.expectedAnswers,source('expected-answers.json'));
  assert.deepEqual(summary.issues,[]);
  const events=read('observations.jsonl').toString().trim().split('\n').map(line=>JSON.parse(line));
  const find=kind=>events.filter(e=>e.kind===kind);
  assert.equal(find('issue').length+find('failure').length,0);
  assert.equal(find('opened').length,1);
  const [opened]=find('opened');
  assert.equal(opened.revision,pilot.revision);
  assert.equal(opened.lang,locale);
  const images=find('image');
  for(const {file,sha256}of images)assert.equal(digest(read(file+'.png')),sha256,file);
  const seen=images.map(img=>img.file);
  assert.equal(new Set(seen).size,seen.length);
  const steps=selected.flatMap(t=>t.steps);
  const items=steps.flatMap(s=>s.questions);
  const independent=steps.filter(s=>s.retest);
  const queue=steps.flatMap(step=>[step,...step.questions,...(step.retest?[step.retest]:[])]);
  assert.equal(queue.length,selected.length===1&&selected[0].lab==='investigation'?6*selected[0].steps.length:{all:1618,'batch-c4':12,'batch-c3':36,'batch-c2':30,'batch-c1':60,'batch-a':54,'batch-b1':60,'batch-b2':66,'batch-b3':90,regression:112}[scope]);
  assert.equal(independent.length,selected.length===1&&selected[0].lab==='investigation'?selected[0].steps.length:{all:270,'batch-c4':2,'batch-c3':6,'batch-c2':5,'batch-c1':10,'batch-a':9,'batch-b1':10,'batch-b2':11,'batch-b3':15,regression:19}[scope]);
  const boards=steps.filter(s=>s.board);
  const observations=boards.map(s=>{
    const code=s.codes[0],{build,reason}=key[code],first=build.slice();
    assert.equal(s.board.reason.answer,reason);
    assert.deepEqual(s.board.fields.map(f=>f.answer),build);
    first[0]=Number((first[0]+1).toFixed(6));
    return [code,first,build,(reason+1)%3,reason];
  });
  for(const kind of ['investigation','teacher-investigation']){
    assert.deepEqual(find(kind).map(o=>[o.code,o.first,o.final,o.initial,o.reason]),observations);
  }
  const expectedIndependent=independent.map(s=>[s.codes[0],s.retest.id,key[s.codes[0]].retest]);
  assert.deepEqual(find('independent').map(x=>[x.code,x.id,x.values]),expectedIndependent);
  assert.deepEqual(find('teacher-review').map(x=>[x.code,x.values,x.decision]),
    independent.map(s=>[s.codes[0],key[s.codes[0]].retest,'advance']));
  for (const {file,sha256}of find('reflow')) assert.equal(digest(read(file)),sha256,file);
  assert.equal(find('reflow').length,independent.length*4);
  assert.deepEqual(find('teacher-fit').map(e=>e.code),independent.map(s=>s.codes[0]));
  assert.deepEqual(find('draft-restored').map(e=>[e.code,e.restored]),[
    ...selected.filter(t=>['geometry','data','finance'].includes(t.id)).flatMap(t=>t.steps.map(step=>{
      const code=step.codes[0];
      return [code,key[code].retest.map((n,i)=>i?'':String(n))];
    })),
    ...(names.includes('place3')?[['3.2A',['5','0','2','0','','','','']]]:[]),
    ...(names.includes('sums3')?[['3.4C',['4','']],['3.4I',['1','0','','']]]:[]),
    ...(names.includes('divide3')?[['3.5D',['3','9','','','']],['3.6B',['4','','']]]:[]),
    ...(names.includes('products4')?[['4.4D',['3','','','','']],['4.7C',['53','']]]:[]),
    ...(names.includes('fractions3')?[['3.3C',['1','']],['3.7A',['4','6','']]]:[]),
    ...(names.includes('time3')?[['3.7C',['9','','','','']],['3.8A',['6','','','','']]]:[]),
    ...(names.includes('decimals4')?[['4.2E',['58','']],['4.3G',['0.3','','']],['4.4A',['14.43','']]]:[]),
    ...(names.includes('patterns4')?[['4.5A',['12','','','']],['4.5B',['5','','','','']]]:[]),
    ...selected.filter(t=>t.lab==='investigation').map(t=>{
      const code=t.steps[0].codes[0];
      return [code,key[code].retest.map((n,i)=>i?'':String(n))];
    }),
  ]);
  const patternModels={"4.5A":[8,9,0,0,72,48,0,1],"4.5B":[3,0,2,1,2,3,4,10,5,8,11,14,32,0,1]};
  const decimalModels={"4.2E":[3,6,1073741823,63,0,0,0,1],"4.2G":[127,7,70,0,1],"4.3G":[60,65,60,65,5,0,1],"4.2H":[120,130,127,1,127,0,1],"4.2F":[1073741823,1023,0,0,1073741823,127,0,0,1073741823,8191,0,0,0,1],"4.4A":[3200,1,2,0,2432,10,10,12,3,3200,0,1]};
  assert.deepEqual(find('decimal-grid').map(e=>[e.code,e.index,e.value]),names.includes('decimals4')?
    [['4.2E',0,58],['4.2G',0,40],['4.2F',0,62],['4.2F',1,59],['4.2F',2,60]]:[]);
  assert.deepEqual(find('decimal-marker').map(e=>[e.code,e.marker,e.value]),names.includes('decimals4')?
    [['4.3G','A',30],['4.3G','B',43],['4.2H','P',254],['4.2H','Q',258]]:[]);
  const drawings={"4.6A":[2,1,2,3,5,1],"4.7A":[0,90],"4.7C":[0,0,4,3,0,37],"4.7D":[0,0,0,125],"4.7E":[0,49,128],"4.6B":[3,0,3,4,0,2,6,2]};
  const models={"3.3C":[2,4,6,8,10,3],"3.3E":[1,2,3,4,1,2,3,4,1,2,3,4],"3.3D":[1,2,3,4,5,6,7,8],"3.3A":[6,31,5],"3.7A":[8,1,2,4,1,2,4],"3.3B":[8,5,5,8],"3.6E":[1,1,1],"3.3F":[3,3,6,15,4,4,0,1],"3.3G":[8,4,4,0,1],"3.3H":[1,2,3,1,2,3,4,5]};
  const timeData={"3.7C":[585,610,625,610,0,1],"3.7D":[2,1,1,2,2,1],"3.7E":[2,1,2,1,300,1,2,1,2,4],"3.8A":[1,2,3,4,5,6,7,8,2,4,2,2,4,2,0,1],"3.8B":[2,8,6,4,14,10,0,1]};
  assert.deepEqual(find('independent-bar').map(e=>[e.code,e.category,e.value]),names.includes('charts3')?
    [['3.8A','apple',6],['3.8A','pear',4],['3.8A','orange',2]]:[]);
  assert.deepEqual(find('teacher-construction').map(e=>[e.code,e.drawing]),[
    ...(names.includes('angles4')?Object.entries(drawings):[]),
    ...(names.includes('fractions3')?Object.entries(models):[]),
    ...(names.includes('time3')?Object.entries(timeData):[]),
    ...(names.includes('decimals4')?Object.entries(decimalModels):[]),
    ...(names.includes('patterns4')?Object.entries(patternModels):[]),
  ]);
  assert.deepEqual(find('independent-mark').map(e=>[e.code,e.index,e.value]),names.includes('fractions3')?
    [['3.7A',0,4],['3.7A',1,6],['3.7A',2,7],['3.3G',0,6],['3.3G',1,6]]:[]);
  assert.deepEqual(find('teacher-reason').map(e=>[e.code,e.first,e.correct]),names.includes('products4')?[['4.4H',0,1]]:[]);
  assert.deepEqual(find('teacher-sketch').map(e=>e.vertices),names.includes('measure3')?['A1,D1,E3,B4']:[]);
  const drawn=find('bank-diagram').map(e=>e.id);
  assert.equal(drawn.length,(names.includes('measure3')?10:0)+(names.includes('angles4')?16:0)+(names.includes('fractions3')?20:0)+(names.includes('time3')?10:0)+(names.includes('decimals4')?12:0)+(names.includes('patterns4')?4:0));
  assert.equal(new Set(drawn).size,drawn.length);
  const audio=find('audio'), answers=find('answer');
  actions.push({
    labs:find('lab').map(({code,used})=>{
      if(code!=='4.2H')return [code,used];
      // The last two successful inputs deliberately use local punctuation.
      // Verify both exact strings before comparing the numeric actions.
      const point=L?',':'.';
      const entries=['unit=0'+point+'01','decimal=1'+point+'27'];
      assert.deepEqual(used.filter(x=>entries.includes(x)),entries);
      return [code,used.map(x=>entries.includes(x)?x.replace(',','.'):x)];
    }),
    retests:find('independent').map(e=>[e.code,e.values]),
    work:find('drawing').map(({code,series})=>[code,series]),
    restored:find('resumed').map(e=>e.id),
    finance:find('finance-alternative').map(e=>[e.code,e.combo]),
    responses:answers.map(({id,expected,wrongFirst})=>[id,expected,wrongFirst]),
  });
  assert.deepEqual(answers.map(a=>a.id),items.map(q=>q.id));
  assert.deepEqual(find('lab').map(l=>l.code),steps.map(s=>s.codes[0]));
  assert.deepEqual(find('vocabulary').map(v=>v.terms),steps.map(s=>s.terms.map(([term])=>term[L])));
  assert.deepEqual(find('transport').map(p=>p.slug),audio.map(a=>a.slug));
  assert.equal(audio.length,queue.length);
  assert.equal(new Set(audio.map(e=>e.expected.sha256)).size,queue.length);
  assert.deepEqual(audio.map(e=>e.expected.sha256),queue.map(a=>pilot.tracks[a.clip[L]].sha256));
  assert.equal(new Set(queue.map(a=>a.clip[L])).size,queue.length);
  for(const [n,exercise]of queue.entries()){
    const e=audio[n], track=pilot.tracks[exercise.clip[L]], o=e.observation;
    assert.deepEqual(e.expected,track);
    assert.equal(e.lang,locale);
    assert.equal(o.src,opened.origin+'/api/texas-pilot/audio/'+track.name);
    assert(e.responses.some(r=>r.url===o.src && r.bytes===track.bytes &&
      (r.status===200 || (r.status===206 && r.range==='bytes 0-'+(track.bytes-1)+'/'+track.bytes))));
    assert(o.ended&&o.rate===1&&!o.muted&&o.volume>0&&o.signal.rate===1&&!o.signal.muted);
    assert(o.signal.peak>.005 && o.signal.audible>8 && o.signal.samples>=track.duration*6);
    assert.equal(o.timeOrigin,e.initial.origin);
    assert.equal(o.timeOrigin,o.signal.timeOrigin);
    assert(Math.abs(track.duration-o.duration)<.15 && e.elapsed>=track.duration-.35);
    assert(o.signal.events.at(-1).name==='ended'&&o.signal.events.some(e=>e.name==='pause'));
    if(exercise.cues)assert.deepEqual(o.signal.beats.map(b=>b.transcript),exercise.cues.map(txt=>txt[L]));
    const transport=find('transport')[n];
    assert(transport.held.paused && transport.after<transport.before);
  }
  assert.deepEqual(find('resumed').map(e=>e.id),selected.map(t=>t.steps[0].questions[0].id));
  const regression=names.includes('finance');
  assert.deepEqual(find('drawing').map(d=>d.total),regression?[12,16]:[]);
  assert.equal(find('half-circle').length,regression?1:0);
  const alternatives=find('finance-alternative');
  assert.equal(alternatives.length,regression?45:0);
  assert.equal(new Set(alternatives.map(a=>a.code+'/'+a.combo)).size,alternatives.length);
  if(regression)assert.equal(alternatives.find(a=>a.combo==='deposits-4').value,'$862.03');
  const topics=[];
  assert.equal(summary.results.length,selected.length);
  for(const [i,topic]of selected.entries()){
    const t=summary.results[i];
    const questions=topic.steps.flatMap(s=>s.questions);
    assert.equal(t.topic,topic.id);
    assert.equal(t.status,'passed');
    assert.equal(t.steps,topic.steps.length);
    assert.equal(t.items,questions.length);
    assert.equal(t.independent??0,topic.steps.filter(s=>s.retest).length);
    assert.equal(t.correct,t.items);
    assert.equal(t.attempts,t.items+t.steps);
    for(const name of ['assigned','galaxy','complete','earned','report'])assert(seen.includes(t.topic+'-'+name));
    for(const step of topic.steps){
      const code=step.codes[0];
      const expected=key[code].practice+key[code].check;
      if (step.retest) {
        assert.deepEqual(key[code].retest,step.retest.fields.map(f=>f.answer));
        for(const suffix of ['-retest-question','-retest-saved','-teacher','-model','-lab']){
          assert(seen.includes(topic.id+'-'+code+suffix),code+suffix);
        }
      }
      for (const [j,q]of step.questions.entries()){
        const a=answers.find(a=>a.id===q.id);
        assert.equal(a.wrongFirst,j===0);
        assert.equal(a.expected,'ABC'.indexOf(expected[j]));
        assert.equal(a.choice,q.choices[a.expected][L]);
      }
    }
    topics.push({topic:t.topic,steps:t.steps,items:t.items,attempts:t.attempts,firstTry:t.items-t.steps,
      retried:t.steps,hinted:t.steps,correct:t.correct,independent:t.independent??0,seconds:t.seconds});
  }
  results.push({language:locale,browser:opened.browser,origin:opened.origin,viewport:[opened.width,opened.height],
    started:summary.started,ended:summary.ended,seconds:(Date.parse(summary.ended)-Date.parse(summary.started))/1000,
    topics,investigations:observations.length,independentChecks:independent.length,verifiedScreenshots:images.length,
    teacherDrawings:find('teacher-sketch').length+find('teacher-construction').length,learnerReasons:find('teacher-reason').length,bankDiagrams:drawn.length,
    savedDraftChecks:find('draft-restored').length,reflowScreenshots:find('reflow').length,teacherNarrowChecks:find('teacher-fit').length,audioClips:audio.length,
    mediaSeconds:+audio.reduce((n,e)=>n+e.expected.duration,0).toFixed(3),
    playPauseResumeReplay:find('transport').length,minPeak:Math.min(...audio.map(e=>e.observation.signal.peak)),
    minNonSilentSamples:Math.min(...audio.map(e=>e.observation.signal.audible)),
    synchronizedCues:audio.filter(e=>e.expected.starts.length===3).length*3,
    financeAlternatives:alternatives.length,measurements:find('view').length,
    glossaryEntries:find('vocabulary').flatMap(v=>v.terms).length,slowControls:find('slow-control').length,
    canceledComponents:find('component-cancel').length,warnings:find('warning').length,
    issues:summary.issues,summaryDigest:digest(read('summary.json')),eventsDigest:digest(read('observations.jsonl'))});
}
assert.equal(results[0].origin,results[1].origin);
assert.deepEqual(actions[0],actions[1],'EN and ES did not follow the same learning path');
console.log(JSON.stringify({scope,revision:pilot.revision,verified:true,matchedActions:true,results},null,2));

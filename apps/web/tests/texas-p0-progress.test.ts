import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {
  lastPage, nextPageIndex, nextStepIndex, pilotStats, recordPilot, restorePilot, stepDone,
  type PilotData, type PilotProgress,
} from '../lib/texas-pilot';

const pilot = JSON.parse(readFileSync(new URL('../../../curriculum/texas/pilot/runtime.json',import.meta.url),'utf8')) as PilotData;
const topics = pilot.topics.filter(t=>['geometry','data','finance'].includes(t.id));
const early = topics.flatMap(t=>t.steps);
const reload = (state:PilotProgress)=>restorePilot(pilot,JSON.stringify(state));
function history():PilotProgress {
  const state:PilotProgress={assigned:'data',work:{}};
  for (const s of early) {
    state.work[s.id]={
      revision:s.guidedRevision!, explored:true, hints:[0], hintAt:{0:1},
      answers:s.questions.map((q,i)=>i?[q.answer]:[(q.answer+1)%3,q.answer]),
    };
  }
  state.work[early[0].id].support=['4.6D'];
  state.work[early[1].id].garden=[20,21];
  state.work[early[2].id].dots=['books-1','books-3'];
  state.work[early[3].id].dots=['A-4','B-8'];
  return state;
}

test('only the 19 original steps accept their exact guided-only versions and keep earned stars',()=>{
  assert.equal(pilot.topics.flatMap(t=>t.steps).filter(s=>s.guidedRevision).length,19);
  // Ordered (id, revision) pairs from the e01d2bd0 release.
  const digest=createHash('sha256').update(JSON.stringify(early.map(s=>[s.id,s.guidedRevision]))).digest('hex');
  assert.equal(digest,'b62eae2110fe6851aee826842e93a2de577d113a6e46013df539bbfe7a8fa4c0');
  const old=history();
  const progress=reload(old);
  assert.equal(progress.assigned,old.assigned);
  assert.deepEqual(reload(progress),progress);
  assert.deepEqual(pilotStats(early,progress),{total:74,solved:74,firstTry:55,retried:19,hinted:19,steps:19});
  for(const s of early){
    assert(s.retest && s.guidedRevision && s.guidedRevision!==s.revision);
    assert.deepEqual(progress.work[s.id],{...old.work[s.id],revision:s.revision,guidedRevision:s.guidedRevision});
    assert.equal(nextPageIndex(s,progress),lastPage(s));
  }
  const v1=JSON.stringify(old,(k,v)=>k==='revision'?undefined:v);
  const legacy=restorePilot(pilot,v1,true);
  assert.equal(pilotStats(early,legacy).steps,19);
  assert.equal(legacy.work[early[1].id].garden,undefined);
  assert.deepEqual(reload(legacy),legacy);
  assert.deepEqual(restorePilot(pilot,v1).work,{});
  assert.deepEqual(restorePilot({...pilot,legacyRevision:undefined},v1,true).work,{});
});

test('make-up drafts, first submissions and teacher feedback persist independently of prior stars',()=>{
  let progress=reload(history());
  for(const topic of topics)for(const step of topic.steps.toReversed()){
    const target={topic:topic.id,step:step.id};
    const question=step.retest!.id;
    const values=step.retest!.fields.map(f=>f.answer);
    const judgment={...target,type:'judge' as const,decision:'explain' as const};
    assert.equal(recordPilot(pilot,progress,judgment),progress);
    const draft=values.map((n,i)=>i?null:n+1);
    progress=reload(recordPilot(pilot,progress,{...target,type:'draft',question,values:draft}));
    assert.deepEqual(progress.work[step.id].draft,draft);
    assert.equal(progress.work[step.id].retest,undefined);
    assert.equal(nextStepIndex(topic,progress),topic.steps.length);
    const submit={...target,type:'submit' as const,question,values:values.with(0,values[0]+1)};
    progress=reload(recordPilot(pilot,progress,submit));
    assert.deepEqual(progress.work[step.id].retest,submit.values);
    assert.equal(progress.work[step.id].draft,undefined);
    assert.equal(progress.work[step.id].guidedRevision,undefined);
    assert.equal(recordPilot(pilot,progress,{...submit,values}),progress);
    progress=reload(recordPilot(pilot,progress,judgment));
    assert.equal(progress.work[step.id].judgment,'explain');
  }
  assert.deepEqual(pilotStats(early,progress),pilotStats(early,reload(history())));
  assert.deepEqual(progress.work[early[1].id].garden,[20,21]);
  assert.deepEqual(progress.work[early[2].id].dots,['books-1','books-3']);
});

test('partial or invalid prior work never skips a step or imports a fabricated independent result',()=>{
  for(const topic of topics)for(const [i,step] of topic.steps.entries()){
    const old=history(),work=old.work[step.id];
    work.retest=step.retest!.fields.map(f=>f.answer);
    work.draft=[...work.retest];
    work.judgment='advance';
    assert.deepEqual(reload(old),reload(history()));
    work.answers.pop();
    const partial=reload(old);
    assert.equal(nextStepIndex(topic,partial),i);
    assert.equal(partial.work[step.id].guidedRevision,undefined);
    assert.equal(nextPageIndex(step,partial),step.questions.length);
    const q=step.questions.at(-1)!;
    const finished=reload(recordPilot(pilot,partial,{type:'answer',topic:topic.id,step:step.id,question:q.id,choice:q.answer}));
    assert.equal(nextPageIndex(step,finished),lastPage(step));
    assert.equal(stepDone(step,finished),false);
    assert.equal(nextStepIndex(topic,finished),i);
    work.revision='f'.repeat(64);
    assert.equal(reload(old).work[step.id],undefined);
    const invalid=history();
    invalid.work[step.id].answers[0]=[9,9];
    assert.equal(nextStepIndex(topic,reload(invalid)),i);
  }
});

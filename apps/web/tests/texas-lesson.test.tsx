import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {registerHooks} from 'node:module';
import test from 'node:test';
import {renderToStaticMarkup} from 'react-dom/server';
import {ADAPTIVE_TOPIC, freshOpen, freshPage, pathHold, recordOnPath} from '../lib/adaptive-path';
import {playStudent} from '../lib/skill-mastery-sample';
import {attachFresh, emptyPilot, pilotStats, recordPilot, restorePilot, type PilotData, type PilotTopic} from '../lib/texas-pilot';

// Use the real lesson completion screen without a Next.js asset loader.
const hooks = registerHooks({
  load(url, context, next) {
    if (url.endsWith('.module.css')) return {format:'module', shortCircuit:true, source:'export default {}'};
    return next(url, context);
  },
});
const {LessonSession, locationFor} = await import('../components/texas/texas-lesson');
hooks.deregister();

const pilot: PilotData = JSON.parse(readFileSync(new URL('../../../curriculum/texas/pilot/runtime.json',import.meta.url),'utf8'));
const geometry = pilot.topics.find(t=>t.id==='geometry')!;
const [formulas,garden] = geometry.steps;

function finish(topic:PilotTopic) {
  const data = {...pilot,topics:[topic]};
  let progress = emptyPilot();
  for (const step of topic.steps) {
    const session = {topic:topic.id,step:step.id};
    progress = recordPilot(data,progress,{...session,type:'explore'});
    for (const q of step.questions) {
      progress = recordPilot(data,progress,{...session,type:'answer',question:q.id,choice:q.answer});
    }
    const task = step.retest!;
    progress = recordPilot(data,progress,{...session,type:'submit',question:task.id,values:task.fields.map(f=>f.answer)});
  }
  const render = (saved=progress) => renderToStaticMarkup(
    <LessonSession pilot={data} topic={topic} locale="en" progress={saved} temporary={false} record={()=>{}} />
  );
  return {data,progress,render};
}

test('the optional garden follows 4.5D in the pilot and the single-step study topic, never 4.5C',()=>{
  const unit = {...geometry,id:'4-07'};
  assert.doesNotMatch(finish({...unit,steps:[formulas]}).render(),/data-garden-transfer/);
  for (const topic of [geometry,{...unit,steps:[garden]}]) {
    const {data,progress,render} = finish(topic);
    assert.match(render(),/data-garden-submit/);
    const action = {type:'garden' as const,topic:topic.id,step:garden.id,values:[20,21]};
    const saved = restorePilot(data,JSON.stringify(recordPilot(data,progress,action)));
    assert.match(render(saved),/data-garden-values="20,21"/);
    assert.doesNotMatch(render(saved),/data-garden-submit/);
    assert.deepEqual(pilotStats(topic.steps,saved),pilotStats(topic.steps,progress));
  }
});

test('only the held step opens at its new questions, not an earlier finished step',()=>{
  const bank = JSON.parse(readFileSync(new URL('../../../curriculum/texas/pilot/fresh-runtime.json',import.meta.url),'utf8'));
  const data = attachFresh(structuredClone(pilot),bank);
  const topic = data.topics.find(t=>t.id===ADAPTIVE_TOPIC)!;
  const [first,second] = topic.steps;
  const progress = recordOnPath(data,playStudent(data,topic,['rrrrr','wwwww']),{type:'review',topic:topic.id,step:second.id});
  assert.deepEqual(pathHold(topic,progress),{index:1,by:'mastery',stage:'check'});
  assert(freshOpen(topic,0,progress),'the earlier step still offers optional new questions');
  const open = (code:string,requestedPage?:number) => locationFor({requestedCode:code,requestedPage,topic,progress});
  assert.deepEqual(open(first.codes[0]),{index:0,page:0});
  assert.deepEqual(open(second.codes[0]),{index:1,page:freshPage(second,progress)});
  // A link to the earlier step's new questions still opens them.
  assert.deepEqual(open(first.codes[0],freshPage(first,progress)),{index:0,page:freshPage(first,progress)});
});

import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {registerHooks} from 'node:module';
import test from 'node:test';
import {renderToStaticMarkup} from 'react-dom/server';
import {type PilotData, responseField} from '../lib/texas-pilot';

const hooks=registerHooks({
  load(url, context, next) {
    if(url.endsWith('.module.css'))return {format:'module',shortCircuit:true,source:'export default {}'};
    return next(url,context);
  },
});
const {IndependentTask}=await import('../components/texas/independent-task');
hooks.deregister();
const pilot:PilotData=JSON.parse(readFileSync(new URL('../../../curriculum/texas/pilot/runtime.json',import.meta.url),'utf8'));
const steps=pilot.topics.flatMap(t=>t.steps);

test('saved fractions remain submittable in either language without widening input syntax',()=>{
  for(const [step,k,fraction] of [
    [steps.find(s=>s.board)!,0,'-1/3'],
    [steps.find(s=>s.codes[0]==='4.2A')!,2,'1/3'],
    [steps.find(s=>s.codes[0]==='4.2B')!,3,'1/7'],
  ] as const){
    const draft=step.retest!.fields.map(f=>f.answer);
    draft[k]=responseField(step,k,fraction)!;
    assert.equal(responseField(step,k,String(draft[k])),undefined);
    for(const locale of ['en','es'] as const)for(const busy of [false,true]){
      const html=renderToStaticMarkup(<IndependentTask step={step} locale={locale} draft={draft} busy={busy}
        onDraft={()=>{}} onSubmit={()=>{}}/>);
      assert(html.includes('value="'+fraction+'"'));
      assert.equal(html.includes('<fieldset disabled'),busy);
      assert.equal(/<button type="submit"[^>]*disabled/.test(html),busy);
    }
  }
});

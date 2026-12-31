import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {restorePilot,type PilotData,type PilotStep,type StepWork} from '../lib/texas-pilot';

const pilot=JSON.parse(readFileSync(new URL('../../../curriculum/texas/pilot/runtime.json',import.meta.url),'utf8')) as PilotData;
// Prior step digests from the 4d8127a6 curriculum. A matching answer key
// alone cannot establish that the learner was asked the same question.
const carry=[
  ['4.2B','50e78ae7e5084ad37cca3d6d4e6e67325223c2026aa153a5d03afb5a34f4026c'],
  ['4.8A','b4d4dddac90e2f0111fea218791da8fc996801919bf49fb806d6387d4b378963'],
  ['4.10B','9ccd1eb4dec51822f4c04bbce9eadb1a59ab38d96514386441e1b11240546b88'],
  ['6.2B','74e592597d0e083add4a45b0e076b8870e4b751a9eae16cf385b64e81d4f7e92'],
  ['6.4D','34b3f8f4d625c38bfb44258c8df48adc85793ea2315fb3ee3c20e99cb8b49eb8'],
  ['6.7A','844316d946fe520313adbd97cabc3063613e392fdab233d918d902e8b2200698'],
  ['6.4A','b269b97d42295b6519c1ce87180e07869e7b5445622324e74afb56f20bc1ac39'],
  ['6.6C','92d2f7920c704cf64bbe1569a24c7acae737a72b01e99bf72f957b481842116f'],
  ['6.12B','8ca90a0d1e0d69312b4f8ef1ca886f23872821adb60dba52c30493facb10bb31'],
  ['8.2C','f790d43313c67ccbc577b51915372685dd490c4468d3866c2325ea1bbaabaaf7'],
  ['8.4B','572d8879a3351aa6de96b29d597ad60dd829a88e2932215ae389234135a21363'],
  ['8.5F','48bede54b06765923627204fea5d4e5467fb957a152b1858e8ea74d53c55ef82'],
  ['8.5G','6fae9013e338b379d5e5370f45e811f7b838f8b8005552de22cfb706c5fd0042'],
  ['8.5C','9e1a8c94f9899b2acc237604d5fd6ec9c17a09713fa4c771803a1197b3cdf97a'],
] as const;
const reassess=[
  ['4.10A','63baefa65ef5dae7573612a3b4613cadd726e22521d039c2b260da665dcb471c'],
  ['4.10D','336f8b624a7465a8f881cb39c8f6dc6ddd427e22385b929d5a653fbfe216d07f'],
  ['5.4A','f5e3bfa9ef9ac1e472f49fb8c165a9ac0f6a8e595dbe8b622d434e58566a7790'],
  ['5.3H','b5ee2eb1aefded3395823b806576f1a5da8faf2e57a553f9e727ff05661650d4'],
  ['5.4F','a974c128b105aadd7365f0673c63a2bf5837f0f203dd0a2bea77b156e7a955e3'],
  ['6.3A','7fed865afa72d19ad1f2dce6cbf0ca0675e2389039262c1d4d7fe344aa78209b'],
  ['6.4G','5f7f29ab7c60a5953bc3f10387e9922b8ae4fd8b50f472c53b498746a38f57b5'],
  ['6.8B','8dca81e76e2d7436d5825b63f2538e60831e38699645345c77230e2e95c84e66'],
  ['7.10C','50ccdc955d0cbe5a19fddd41d20d451aaa848f725f65915184e8c72a5bf74fbe'],
  ['7.9D','679dd35b4bdfb375fb2ca00df023aaed14e5da9d01fa76e34eef7e468c62510e'],
  ['7.6C','63c85d4b742ab3f7b99164feb3f467c4fe0584cb1e72da8d4dc39f20fa69f170'],
  ['7.6D','f5c71025a08c18c3c116a496126d11cc0faeaff938da3cbe6a1793dd6e6b640d'],
  ['8.9','10fd384c81586bedbb1f4334380a9518a72efdcaf6481d6752137b8c70897824'],
] as const;

function sample(step:PilotStep,revision:string):StepWork {
  const board=step.board;
  return {revision,explored:true,hints:[0],hintAt:{0:1},
    answers:step.questions.map((q,i)=>i?[q.answer]:[(q.answer+1)%3,q.answer]),
    ...(board?{investigation:{first:board.fields.map(f=>f.answer+1),values:board.fields.map(f=>f.answer),
      firstReason:(board.reason.answer+1)%3,reason:board.reason.answer}}:{}),
    retest:step.retest!.fields.map(f=>f.answer),judgment:'explain'};
}

test('only exact instructional edits preserve attempts, hints, drafts and judgments',()=>{
  for(const [code,prior] of carry){
    const topic=pilot.topics.find(t=>t.steps.some(s=>s.codes[0]===code))!;
    const step=topic.steps.find(s=>s.codes[0]===code)!;
    const {revision,...body}=step;
    const digest=(s:Omit<PilotStep,'revision'>)=>createHash('sha256')
      .update(JSON.stringify({topic:topic.id,lab:topic.lab,step:s})).digest('hex');
    assert.equal(digest(body),revision,code);
    const restore=(work:StepWork,target=step)=>restorePilot({...pilot,topics:[{...topic,steps:[target]}]},
      JSON.stringify({assigned:topic.id,work:{[target.id]:work}})).work[target.id];
    const old=sample(step,prior);
    assert.deepEqual(restore(old),{...old,revision},code);
    const draft={...old,draft:old.retest!.map((v,i)=>i?null:v)};
    delete draft.retest;
    delete draft.judgment;
    assert.deepEqual(restore(draft),{...draft,revision},code);
    assert.equal(restore({...old,revision:'f'.repeat(64)}),undefined,code);
    assert.equal(restore(old,{...step,id:step.id+'-different'}),undefined,code);
    const future=structuredClone(body);
    future.retest!.fields[0].answer+=1;
    assert.equal(restore(old,{...future,revision:digest(future)}),undefined,code);
    assert.equal(restore({...old,revision},{...step,revision:prior}),undefined,code);
    assert.equal(restore({...old,answers:[[99]]})?.retest,undefined,code);
    assert.equal(restore({...old,retest:[]})?.judgment,undefined,code);
    if(old.investigation){
      old.investigation.values[0]+=1;
      assert.equal(restore(old),undefined,code);
    }
  }
});

test('changed assessment text and response labels still stop each path at its first changed step',()=>{
  for(const [code,prior] of reassess){
    const topic=pilot.topics.find(t=>t.steps.some(s=>s.codes[0]===code))!;
    const at=topic.steps.findIndex(s=>s.codes[0]===code);
    const work=Object.fromEntries(topic.steps.map((s,j)=>[s.id,sample(s,j===at?prior:s.revision)]));
    const result=restorePilot(pilot,JSON.stringify({assigned:topic.id,work}));
    assert.equal(result.assigned,topic.id);
    assert.deepEqual(Object.keys(result.work),topic.steps.slice(0,at).map(s=>s.id),code);
  }
});

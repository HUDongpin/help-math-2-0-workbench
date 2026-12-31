// Generate only the selected local Texas paths. The private review and full
// catalog stay out of the learner payload.
import assert from 'node:assert/strict';
import {parseArgs} from 'node:util';
import {readFileSync, writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {sha} from '../../shared/library.mjs';
import {compileUnit} from './expansion/compile.mjs';
import {investigationSpeech} from './expansion/speech.mjs';
import {pilotSpeech, readCue} from './reading.mjs';
import {compileTexas} from '../sequence.mjs';
import {arithmeticSpeech, data, decimalSpeech, folder, fractionSpeech, gradeFourSpeech, patternSpeech, placeSpeech, prepare, timeDataSpeech} from './narrate.mjs';

const {values: {check, narrate, checksOnly}}=parseArgs({options:{
  check:{type:'boolean'}, narrate:{type:'boolean'}, checksOnly:{type:'boolean'},
}});
assert(!(check&&narrate));
const tx=compileTexas();
const units=tx.courses.flatMap(c=>c.units);
const paths=data('paths');
assert.equal(new Set(paths.map(t=>t.id)).size,paths.length,'Repeated topic');
const place=data('place-value');
const arithmetic=data('arithmetic');
const division=data('division');
const measurement=data('measurement');
const products=data('products');
const angles=data('angles');
const fractions=data('fractions');
const timeData=data('time-data');
const decimals=data('decimals');
const patterns=data('patterns');
const investigations={};
for (const path of paths.filter(t=>t.lab==='investigation')) {
  const unit=units.find(u=>u.id===path.units[0]);
  assert(unit && path.units.length===1 && path.id==='unit'+unit.id.replace('-',''),path.id);
  Object.assign(investigations,await compileUnit(unit));
}
const activities={...investigations,...place,...arithmetic,...division,...measurement,...products,...angles,...fractions,...timeData,...decimals,...patterns};
const transfers={...Object.fromEntries(Object.entries(investigations).map(([code,s])=>[code,s.retest])),
  ...data('geometry-data-retests'),...data('finance-retests'),
  ...data('place-value-retests'),...data('arithmetic-retests'),
  ...data('division-retests'),...data('measurement-retests'),...data('products-retests'),...data('angles-retests'),...data('fractions-retests'),...data('time-data-retests'),...data('decimals-retests'),...data('patterns-retests')};
// Optional refreshers are teaching choices. Do not rewrite the TEKS graph.
const refreshers={'3.4D':['3.4A'],'3.4E':['3.5A'],'3.4G':['3.2A'],
  '3.4K':['3.4D'],'3.6C':['3.4D'],'3.6D':['3.4A'],
  '4.4C':['3.6C'],'4.4D':['3.4G'],'4.4F':['3.5D'],'4.4H':['3.4K'],'4.6D':['3.6B'],'4.6B':['3.6B'],
  '3.3E':['3.4H'],'3.3D':['3.5B'],'3.3A':['3.4E'],'3.7A':['3.5A'],'3.3B':['3.2C'],
  '3.6E':['3.6C'],'3.3F':['3.3D'],'3.3G':['3.6E'],'3.3H':['3.3G'],
  '3.7C':['3.5A'],'3.7E':['3.4E'],'3.8A':['3.4D'],'3.8B':['3.4E'],
  '4.5A':['3.5B'],'4.5B':['4.5A']};
const labs={...data('geometry-data'),...data('finance')};
const terms=data('terms');
const checks=data('checks');
const bank=checksOnly ? {} : {...data('bank-elementary'),...data('bank-middle'),...data('bank-place-value'),...data('bank-arithmetic'),
  ...data('bank-division'),...data('bank-measurement'),...data('bank-products'),...data('bank-angles'),...data('bank-fractions'),...data('bank-time-data'),...data('bank-decimals'),...data('bank-patterns')};
const usedBank=new Set();
for(const [code,entry] of Object.entries(activities)){
  assert(!labs[code]&&!checks[code]&&!terms[code],code);
  labs[code]=entry.cues;
  terms[code]=entry.terms;
  checks[code]=entry.checks;
}
assert.deepEqual(Object.keys(transfers).sort(),Object.keys(labs).sort());
const pair = obj => [obj.en,obj.es];
const byLocale = f => ['en','es'].map(f);
const speech={};
const verifyText = pair => {
  assert(Array.isArray(pair)&&pair.length===2&&pair.every(s=>typeof s==='string'&&s.trim()===s&&s.length>0));
};
function scored(q) {
  assert(q && q.choices.length===3 && Number.isInteger(q.answer) && q.answer>=0 && q.answer<3);
  for(const t of [q.prompt,q.hint,q.why,...q.choices])verifyText(t);
  for(let i=0;i<2;i++)assert.equal(new Set(q.choices.map(c=>c[i])).size,3);
}
const clip=(code,name,cues)=>{
  cues.forEach(verifyText);
  return byLocale((locale,i)=>{
    const key=locale+'/'+code+'/'+name;
    assert(!speech[key]);
    const convert=investigations[code]?investigationSpeech:patterns[code]?patternSpeech:decimals[code]?decimalSpeech:
      timeData[code]?timeDataSpeech:fractions[code]?fractionSpeech:products[code]||angles[code]?gradeFourSpeech:
      place[code]?placeSpeech:activities[code]?arithmeticSpeech:null;
    speech[key]=cues.map(c=>convert?readCue(c[i],locale,convert):pilotSpeech(c[i],locale));
    return key;
  });
};
const guidedSteps=new Map();
const seen=new Set();
const topics=paths.map(({id,units:selected,title,short,lab,codes})=>{
  verifyText(title);verifyText(short);
  assert(['geometry-data','finance','place-value','addition','multiplication','division','measurement','products','angles','fractions','time-measures','category-graphs','decimals','patterns','investigation'].includes(lab));
  const steps=selected.flatMap(unitId=>{
    const unit=units.find(u=>u.id===unitId);
    assert(unit,unitId);
    return unit.steps.map(s=>{
      const code=s.codes[0];
      const cues=labs[code];
      const investigation=investigations[code];
      assert.equal(Boolean(investigation),lab==='investigation',code);
      assert.equal(Boolean(arithmetic[code]),lab==='addition'||lab==='multiplication',code);
      assert.equal(Boolean(products[code]),lab==='products',code);
      assert.equal(Boolean(angles[code]),lab==='angles',code);
      assert.equal(Boolean(decimals[code]),lab==='decimals',code);
      assert.equal(Boolean(patterns[code]),lab==='patterns',code);
      if(lab==='patterns')assert.equal(unit.id,'4-04');
      if(lab==='decimals')assert.equal(unit.id,'4-02');
      assert.equal(Boolean(timeData[code]),lab==='time-measures'||lab==='category-graphs',code);
      if(timeData[code])assert.equal(lab,unit.id==='3-07'?'time-measures':'category-graphs');
      assert.equal(Boolean(fractions[code]),lab==='fractions',code);
      assert.equal(Boolean(division[code]),lab==='division',code);
      assert.equal(Boolean(measurement[code]),lab==='measurement',code);
      assert.equal(Boolean(place[code]),lab==='place-value',code);
      assert(cues?.length===3 && checks[code]?.length>=2 && !seen.has(code),code);
      assert.equal(terms[code]?.length,2,code);
      for(const entry of terms[code]){assert.equal(entry.length,2);entry.forEach(verifyText);}
      seen.add(code);
      const prompt=pair(s.check.prompt);
      // 3.4K already owns the crate problem. Use a different source-backed
      // 4.4H slot that asks when a remainder requires an extra pack.
      const selectedIds=s.suggestedItemIds.map(k=>code==='4.4H'&&k==='g03-l03-placement-062-q023'
        ? 'g05-l06-placement-039-q018' : k);
      // New tasks are written specifically for this model. The recommended
      // legacy slots remain optional references for the teacher only.
      const warmups=checksOnly||investigation?[]:selectedIds.map((key,i)=>{
        assert(!usedBank.has(key),'Duplicate practice ID '+key);
        const q=bank[key];
        const ref=tx.library.items[key];
        const binding=s.itemLinks.find(l=>l.itemIds.includes(key));
        assert(q && ref && binding && !(key in tx.library.holds),key);
        scored(q);
        usedBank.add(key);
        const p=tx.library.pages[ref.pageId];
        return {...q,id:key,kind:'practice',source:p.label+' Q'+ref.number,fit:binding.fit,
          sourceHash:p.hash,clip:clip(code,'bank'+i,[q.prompt])};
      });
      if(activities[code]&&!checksOnly){
        for(const [i,q] of (activities[code].warmups??[]).entries()){
          scored(q);
          assert(!('source' in q || 'sourceHash' in q || 'fit' in q));
          warmups.push({...q,id:s.id+'-warmup-v1-'+(i+1),kind:'warmup',clip:clip(code,'warmup'+i,[q.prompt])});
        }
        assert.equal(warmups.length,2,code);
        assert.equal(checks[code].length,2,code);
      }
      const questions=checks[code].map((q,i)=>{
        scored(q);
        return {...q,id:s.check.id+'-'+(i+1),kind:'check',
          clip:clip(code,'check'+i,i===0?[prompt,q.prompt]:[q.prompt])};
      });
      const pages=s.pageLinks.map(l=>{
        const p=tx.library.pages[l.pageId];
        assert(p && !(p.id in tx.library.holds) && p.section!=='FQ');
        return {id:p.id,sourceHash:p.hash,label:p.label,role:l.role,fit:l.fit,guide:pair(l.guide)};
      });
      const step={id:s.id,unit:unit.id,unitTitle:pair(unit.title),grade:unit.grade,codes:s.codes,
        title:pair(tx.standards[code].title),concept:s.concept,prerequisites:s.prerequisites,
        process:unit.process,pages,model:s.teacherModel?pair(s.teacherModel):null,
        terms:terms[code],cues,clip:clip(code,'lab',cues),prompt,questions:[...warmups,...questions]};
      if (investigation) {
        scored(investigation.board.reason);
        step.board=investigation.board;
        step.references=selectedIds.map(id=>{
          const ref=tx.library.items[id];
          const p=tx.library.pages[ref.pageId];
          const link=s.itemLinks.find(l=>l.itemIds.includes(id));
          assert(link && p && !(id in tx.library.holds),id);
          return {id,label:p.label+' Q'+ref.number,sourceHash:p.hash,fit:link.fit};
        });
      }
      if (refreshers[code]){
        for(const prior of refreshers[code])assert(seen.has(prior)&&prior!==code&&transfers[prior]&&!s.prerequisites.includes(prior));
        step.reviewLinks=refreshers[code];
      }
      {
        // Keep the original guided activity intact for the compatibility check.
        if (!activities[code]) guidedSteps.set(step.id,{...step});
        const {model,prompt:task,fields,why,rubric,alternatives}=transfers[code];
        for(const t of [model,task,why,rubric])verifyText(t);
        assert(fields.length>0 && fields.length<=8);
        for(const f of fields){verifyText(f.label);assert(Number.isFinite(f.answer));}
        step.model=model;
        if (activities[code]) {
          verifyText(activities[code].short);
          step.short=activities[code].short;
        }
        step.retest={id:s.id+'-retest-v1',prompt:task,fields,why,rubric,clip:clip(code,'retest',[task])};
        if(alternatives){
          assert(alternatives.length && alternatives.every(row=>row.length===fields.length&&row.every(Number.isFinite)));
          const accepted=[fields.map(f=>f.answer),...alternatives];
          assert.equal(new Set(accepted.map(row=>row.join(','))).size,accepted.length);
          step.retest.alternatives=alternatives;
        }
      }
      return step;
    });
  });
  assert.deepEqual(steps.map(s=>s.codes.join('+')),codes,'Unexpected sequence for '+id);
  return {id,title,steps,lab,short};
});
const steps=topics.flatMap(p=>p.steps);
for(const group of [labs,terms,checks])assert.deepEqual(new Set(Object.keys(group)),seen);
assert.deepEqual(usedBank,new Set(Object.keys(bank)));
const questions=steps.flatMap(s=>s.questions);
const practice=questions.filter(q=>q.kind==='practice');
const tracks=await prepare(speech,narrate);
if(!checksOnly){
  // Import unversioned records only from the byte-identical original
  // curriculum (including its track index). Never trust a title or a count.
  const original=topics.filter(t=>['geometry','data','finance'].includes(t.id))
    .map(({id,title,steps})=>({id,title,steps:steps.map(s=>guidedSteps.get(s.id))}));
  const originalCodes=new Set(original.flatMap(t=>t.steps.map(s=>s.codes[0])));
  const oldTracks=Object.fromEntries(Object.entries(tracks).filter(([k])=>originalCodes.has(k.split('/')[1])&&!k.endsWith('/retest')));
  // Reconstruct the exact pre-retest index for v1 storage. Only audio was
  // revoiced. Never substitute archived question text, scores or IDs.
  for(const [key,track] of Object.entries(data('guided-voice-history'))){
    assert(Object.hasOwn(oldTracks,key));
    assert.equal(sha(readFileSync(join(folder,'audio',track.name))),track.sha256);
    oldTracks[key]=track;
  }
  const previous=sha(JSON.stringify({version:tx.version,topics:original,tracks:oldTracks}));
  const baseline='79e61b6e5ba1d7cadb0c00d3bec042a7180a8ca32b6b7ce0dc3edab5b0ff7fef';
  for(const topic of topics)for(const step of topic.steps){
    if (previous===baseline && guidedSteps.has(step.id)) {
      step.guidedRevision=sha(JSON.stringify({topic:topic.id,lab:topic.lab,step:guidedSteps.get(step.id)}));
    }
    step.revision=sha(JSON.stringify({topic:topic.id,lab:topic.lab,step}));
  }
  const pilot={version:tx.version,topics,tracks,...(previous===baseline?{legacyRevision:previous}:{})};
  const revision=sha(JSON.stringify(pilot));
  const file=join(folder,'runtime.json');
  const result=JSON.stringify({...pilot,revision})+'\n';
  if(check) assert.equal(sha(readFileSync(file)),sha(result),'Stale Texas teaching data');
  else writeFileSync(file,result);
  console.log({revision,steps:steps.length,adapted:practice.length,warmups:questions.filter(q=>q.kind==='warmup').length,checks:questions.filter(q=>q.kind==='check').length,
    retests:steps.filter(s=>s.retest).length, legacyCompatible:previous===baseline, pages:steps.reduce((n,s)=>n+s.pages.length,0),clips:Object.keys(tracks).length});
}

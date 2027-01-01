// Source modules put the correct choice first for readable editing. Vary its
// displayed position per question, identically in English and Spanish.
import assert from 'node:assert/strict';
import {sha} from '../../../shared/library.mjs';

const localize=(value,neutral=false)=>{
  assert.equal(typeof value,'string',JSON.stringify(value));
  const parts=value.split('|');
  if(neutral&&parts.length===1) parts.push(value);
  assert(parts.length===2&&parts.every(s=>s.length>0&&s.trim()===s&&
    !/(\[\[|\n|\.\.\.|\bTODO\b|\bundefined\b)/.test(s)),value);
  return parts;
};
function fields(list) {
  assert(list.length>=1&&list.length<=6);
  return list.map(item=>{
    assert.equal(item.length,2);
    const [label,answer]=item;
    assert(Number.isFinite(answer)&&Math.abs(answer)<=9_999_999_999&&
      Number(answer.toFixed(6))===answer,String(answer));
    return {label:localize(label,true),answer};
  });
}
function question(key,row) {
  assert.equal(row.length,6,key);
  const [prompt,right,a,b,hint,why]=row;
  const choices=[a,b].map(c=>localize(c,true));
  const answer=parseInt(sha(key).slice(0,8),16)%3;
  choices.splice(answer,0,localize(right,true));
  for(const lang of [0,1])assert.equal(new Set(choices.map(c=>c[lang])).size,3,key);
  return {prompt:localize(prompt),choices,answer,hint:localize(hint),why:localize(why)};
}
export async function compileUnit(unit) {
  assert(/^[3-8]-\d{2}$/.test(unit.id));
  const {default:source}=await import('./'+unit.id+'.mjs');
  const codes=unit.steps.map(s=>s.codes[0]);
  assert.deepEqual(Object.keys(source).sort(),codes.slice().sort(),unit.id);
  const result={};
  for (const code of codes) {
    try {
      const s=source[code];
      assert.deepEqual(Object.keys(s).sort(),'short terms cues board build reason warmups checks model task fields why rubric'.split(' ').sort());
      assert(s.cues.length===3&&s.terms.length===2&&s.warmups.length===2&&s.checks.length===2);
      const terms=s.terms.map(entry=>{
        assert.equal(entry.length,2);
        return entry.map(t=>localize(t));
      });
      const width=s.board[0].length;
      assert(width>=2&&width<=5&&s.board.length>=2&&s.board.length<=7,'board size');
      let gaps=0;
      const rows=s.board.map((row,k)=>{
        assert.equal(row.length,width,'ragged board');
        return row.map(value=>{
          if (value==='?'){assert(k>0);gaps++;return null;}
          return localize(value,true);
        });
      });
      assert.equal(gaps,s.build.length,'each blank needs exactly one numeric field');
      const board={rows,fields:fields(s.build),reason:question(code+'/reason',s.reason)};
      const retest={model:localize(s.model),prompt:localize(s.task),fields:fields(s.fields),
        why:localize(s.why),rubric:localize(s.rubric)};
      result[code]={short:localize(s.short),cues:s.cues.map(c=>localize(c)),terms,board,retest,
        warmups:s.warmups.map((q,k)=>question(code+'/warmup'+k,q)),
        checks:s.checks.map((q,k)=>question(code+'/check'+k,q))};
    } catch(error) { throw new Error(unit.id+' '+code+' — '+error.message,{cause:error}); }
  }
  return result;
}

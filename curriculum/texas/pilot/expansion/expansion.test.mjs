import test from 'node:test';
import assert from 'node:assert/strict';
import {compileTexas} from '../../sequence.mjs';
import {compileUnit} from './compile.mjs';
import {investigationSpeech as speak} from './speech.mjs';
import {arithmeticSpeech,data,speechKey} from '../narrate.mjs';
import {readCue} from '../reading.mjs';

const tx=compileTexas();
const paths=data('paths');
const units=tx.courses.flatMap(c=>c.units);
const expanded=paths.filter(t=>t.lab==='investigation');
const key=data('expected-answers');

test('all 58 units occur exactly once and the 40 added paths match canonical codes and order',()=>{
  assert.deepEqual(paths.flatMap(t=>t.units).sort(),units.map(u=>u.id).sort());
  assert.equal(expanded.length,40);
  assert.deepEqual([3,4,5,6,7,8].map(g=>{
    const paths=expanded.filter(t=>t.units[0][0]===String(g));
    return [paths.length,paths.flatMap(t=>t.codes).length];
  }),[[1,6],[4,16],[9,39],[10,52],[7,32],[9,38]]);
  for(const t of paths)assert.deepEqual(t.codes,t.units.flatMap(id=>units.find(u=>u.id===id).steps.map(s=>s.codes.join('+'))));
});
test('learner answers match the frozen bilingual review key; no duplicates or missing questions',async()=>{
  const planned=new Set(),prompts=new Set(),primary=new Set();
  for(const t of expanded){
    const unit=units.find(u=>u.id===t.units[0]);
    const lessons=await compileUnit(unit);
    for(const code of t.codes){
      const a=lessons[code],k=key[code];
      const selected=[...a.warmups,...a.checks].map(q=>'ABC'[q.answer]).join('');
      assert.equal(selected,k.practice+k.check,code);
      assert.equal(a.board.reason.answer,k.reason,code);
      assert.deepEqual(a.board.fields.map(f=>f.answer),k.build,code);
      assert.deepEqual(a.retest.fields.map(f=>f.answer),k.retest,code);
      assert(!primary.has(code));
      primary.add(code);
      for(const q of [a.board.reason,...a.warmups,...a.checks]){
        for(const l of [0,1])assert.equal(new Set(q.choices.map(c=>c[l])).size,3);
      }
      for(const [i,locale]of ['en','es'].entries()){
        const step=unit.steps.find(s=>s.codes[0]===code);
        const clips=[a.cues.map(c=>c[i]),...a.warmups.map(q=>[q.prompt[i]]),[step.check.prompt[locale],a.checks[0].prompt[i]],[a.checks[1].prompt[i]],[a.retest.prompt[i]]];
        for(const lines of clips){
          const script=lines.map(line=>readCue(line,locale,speak));
          assert(!script.some(line=>/[•●→√≥≤²³×÷−°%$⁶]|\bundefined\b|\bNaN\b|point point|punto punto/i.test(line)),code+' '+script);
          const id=speechKey(script,locale);
          assert(!planned.has(id),code);
          planned.add(id);
        }
        const prompt=a.retest.prompt[i];
        assert(!prompts.has(prompt)&&!step.check.prompt[locale].includes(prompt));
        prompts.add(prompt);
      }
    }
  }
  assert.equal(planned.size,2196);
  assert.equal(prompts.size,366);
});
test('statistics, mappings and angles remain audible as mathematics',()=>{
  assert.equal(speak('10–13, 14–17','en'),'10 through 13, 14 through 17');
  assert.equal(speak('30–39','es'),'30 a 39');
  assert.equal(speak('7 •••','en'),'at 7, 3 dots');
  assert.equal(speak('7 •••','es'),'en 7, 3 puntos');
  assert.equal(speak('1 → 4','es'),'1 se relaciona con 4');
  assert.equal(speak('x°','en'),'X degrees');
  assert.equal(speak('Punto (−3, 4)','es'),'Punto menos 3, 4');
  assert.equal(speak('5.04 × 10⁶','es'),'5 punto cero cuatro por 10 elevado a 6');
});
test('signed fractions, mixed numbers, decimal digits, inequalities and units have explicit wording',()=>{
  assert.equal(speak('−3/4, 1 1/2, 0.045','en'),'negative 3 over 4, 1 and 1 over 2, 0 point zero four five');
  assert.equal(speak('x ≥ −2','es'),'equis es mayor o igual que menos 2');
  assert.equal(speak('3.5x + 9','en'),'3 point five times X plus 9');
  assert.equal(speak('10 m²','es'),'10 metros cuadrados');
  assert.equal(speak('1 ft, 4 ft, 5 cm³','en'),'1 foot, 4 feet, 5 cubic centimeters');
  assert.equal(speak('A $12 weekly allowance','en'),'A 12-dollar weekly allowance');
});
test('only English voice scripts get the quotient syllable cue',()=>{
  assert.equal(speak('Compare the quotient and both quotients.','en'),'Compare the quo-shent and both quo-shents.');
  assert.equal(arithmeticSpeech('The quotient counts full vans.','en'),'The quo-shent counts full vans.');
  assert.equal(speak('Compara los cocientes.','es'),'Compara los cocientes.');
});

test('quantities, ordered events and variable names stay distinct from coordinates and arithmetic', async()=>{
  const prompt=async(id,code)=>{
    const unit=units.find(u=>u.id===id);
    return (await compileUnit(unit))[code].checks[1].prompt[0];
  };
  assert.match(speak(await prompt('7-03','7.7'),'en'),/letter vee, after tee minutes/);
  assert.match(speak(await prompt('7-07','7.6C'),'en'),/twenty pairs in which red comes first and green comes second/);
  const measures=units.find(u=>u.id==='7-05').steps.find(s=>s.codes[0]==='7.5B').check.prompt;
  const en=speak(measures.en,'en'),es=speak(measures.es,'es');
  assert.match(en,/circumference of 15 point seven and a diameter of 5.*circumference of 25 point one and a diameter of 8/);
  assert.match(es,/circunferencia mide 15 punto siete y su diámetro mide 5.*segunda mide 25 punto uno y su diámetro mide 8/);
  assert.equal(en.match(/\bpoint\b/g).length,2);
  assert.equal(es.match(/\bpunto\b/g).length,2);
  assert.equal(speak('Plot (15.7, 5).','en'),'Plot point 15 point seven, 5.');
  assert.equal(speak('Ubica (15.7, 5).','es'),'Ubica punto 15 punto siete, 5.');
  assert.equal(speak('10 − 3','en'),'10 minus 3');
});

test('6.13A requires graph reading and complete stem-and-leaf values', async()=>{
  const {board,retest}= (await compileUnit(units.find(u=>u.id==='6-09')))['6.13A'];
  assert.deepEqual(board.fields.map(f=>f.answer),[4,30,8,9]);
  assert.deepEqual(retest.fields.map(f=>f.answer),[5,57,13,8]);
  for(const i of [0,1]){
    assert(retest.prompt[i].toLowerCase().includes(retest.fields[1].label[i].toLowerCase()));
    assert.doesNotMatch(retest.prompt[i],/\b(4|5|8|9|13|21|57)\b/);
    assert.match(retest.prompt[i],/\b15\b/);
  }
});

test('spoken instructions preserve the authored quantities, grouping and variables',()=>{
  const en=s=>readCue(s,'en',speak),es=s=>readCue(s,'es',speak);
  assert.match(en('Calculate (−16 ÷ 4) + 3 × (−2) − (−5).'),/negative 16 divided by 4\.\nPlus 3 times negative 2\.\nMinus negative 5/);
  assert.match(es('Calcula (−36 ÷ −6) + 4 × (−5) − (−9).'),/menos 36 entre menos 6\.\nMás 4 por menos 5\.\nMenos el número negativo 9/);
  assert.equal(es('3/4 L en 2/5 de minuto'),'tres cuartos de litro en dos quintos de minuto');
  assert.equal(es('3/4 m²'),'3 sobre 4 metros cuadrados');
  assert.equal(en('a 3 m by 1.5 m base'),'a base measuring 3 meters by 1 point five meters');
  assert.equal(en('the 70° angle'),'the angle of 70 degrees');
  assert.equal(es('La letra y y dos números.'),'La letra y y dos números.');
  assert.equal(es('Usa 1 yd = 0.9144 m.'),'Una yarda equivale a cero punto nueve, uno, cuatro, cuatro metros.');
  for(const [c,lang,pattern] of [
    ['6.11','en',/point B, X is negative one point five and Y is one half/],
    ['6.4A','en',/values of X\.\nMake a table.*\n.*\nThe second is Y equals two times X\.\nName/],
    ['8.9','es',/dos por equis más uno\.\nLa segunda es ye igual a menos equis más siete/],
    ['7.11C','en',/twenty degrees more than the first/],
    ['5.8C','es',/una bolsa, dos bolsas y tres bolsas/],
  ]){
    const source=units.flatMap(u=>u.steps).find(s=>s.codes[0]===c).check.prompt[lang];
    assert.match(readCue(source,lang,speak),pattern,c);
  }
});

test('independent work is distinct from the reciprocal warm-up, and the net asks for both areas',async()=>{
  const examples=Object.assign({},...await Promise.all(units.filter(u=>['6-02','7-06'].includes(u.id)).map(compileUnit)));
  const fraction=examples['6.3A'],net=examples['7.9D'].warmups[1];
  assert.equal(fraction.warmups[0].choices[fraction.warmups[0].answer][0],'7/2');
  assert.deepEqual(fraction.retest.fields.map(f=>f.answer),[8,3,6]);
  assert.deepEqual(net.choices[net.answer],['27, 36','27, 36']);
  assert.match(net.prompt[0],/lateral area.*total area/);
  assert.match(net.prompt[1],/área lateral.*área total/);
});

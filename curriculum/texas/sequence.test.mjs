import assert from 'node:assert/strict';
import {test} from 'node:test';
import {itemId, json, read, sha, sharedLibrary} from '../shared/library.mjs';
import {compileTexas, ordered, readPlan} from './sequence.mjs';

const plan = readPlan();
const library = sharedLibrary();
const result = compileTexas(plan,library);
const steps = result.courses.flatMap(c=>c.units.flatMap(u=>u.steps));
const byCode = new Map(steps.flatMap(s=>s.codes.map(c=>[c,s])));
const pick = code => byCode.get(code);
const titles = s => s.pageLinks.map(p=>library.pages.get(p.pageId).label);
function altered(change) {
  const other = structuredClone(plan);
  change(other);
  return () => compileTexas(other,library);
}

test('one ordered placement per active XML occurrence, even when artwork repeats',()=>{
  assert.equal(library.lessons.size,73);
  assert.equal(library.pages.size,4033);
  const groups=Object.groupBy([...library.pages.values()],p=>p.origin);
  assert.deepEqual([groups.catalog.length,groups.g35.length,groups.shared.length],[1401,350,2282]);
  const a=library.byLabel.get('G5 L3 P045'), b=library.byLabel.get('G5 L3 P046');
  assert.equal(a.hash,b.hash);
  assert.notEqual(a.id,b.id);
  assert.equal(new Set(groups.shared.map(x=>x.hash)).size,2240);
  assert.deepEqual(library.lessons.get('shared-dat001-l04').planning,{primary:7,supplementary:[8]});
  assert.equal(library.items.size,1870);
  assert.equal([...library.items.values()].filter(q=>q.pageId.startsWith('shared-')).length,1111);
});

test('every statutory code is represented at the right level and is not renumbered by a draft assessment',()=>{
  const list=Object.values(result.standards);
  assert.deepEqual(list.filter(s=>!/[A-Z]$/.test(s.code)).map(s=>s.code),['5.5','5.7','6.11','7.2','7.7','8.9']);
  assert.deepEqual(result.courses.map(c=>list.filter(r=>r.grade===c.grade&&r.type==='content').length),
    [46,46,39,52,43,45]);
  assert.equal(list.filter(s=>s.type==='process').length,42);
  assert.equal(byCode.size,271);
  assert.equal(steps.length,270);
  assert.equal(pick('7.6F'),pick('7.12B'));
  assert.notEqual(pick('7.13E').id,pick('8.12D').id);
  assert.equal(pick('7.13E').concept,pick('8.12D').concept);
  assert.equal(result.standards['5.4H'].code,'5.4H');
  assert.equal(Object.keys(result.concepts).length,224);
  assert.equal(new Set(steps.map(s=>s.check.id)).size,270);
});

test('prerequisites precede dependent units and steps, including cross-grade links',()=>{
  const seenUnits=new Set(), seenCodes=new Set();
  for (const course of result.courses) {
    let ordinal=0;
    assert.deepEqual(course.process,[...'ABCDEFG'].map(c=>course.grade+'.1'+c));
    for (const unit of course.units) {
      assert(unit.after.every(id=>seenUnits.has(id)));
      for (const s of unit.steps) {
        assert.equal(s.ordinal,++ordinal);
        assert(s.prerequisites.every(c=>seenCodes.has(c)));
        for (const c of s.codes) {
          assert(!seenCodes.has(c));
          seenCodes.add(c);
        }
      }
      seenUnits.add(unit.id);
    }
  }
  assert.equal(seenUnits.size,58);
  const reversed = [{id:'B',after:['A']},{id:'A',after:[]}];
  assert.deepEqual(ordered(reversed,u=>u.after).map(u=>u.id),['A','B']);
  assert.throws(altered(p=>p.units[0].after='3-02'),/cycle/);
  assert.throws(altered(p=>p.progression[0].prerequisites='3.2A'),/cycle/);
  assert.throws(altered(p=>p.progression[0].prerequisites='9.2B'),/Invalid prerequisite/);
  assert.throws(altered(p=>p.progression[0].prerequisites='4.2A'),/Invalid unit prerequisite/);
});

test('question-bank picks stay within selected groups and do not repeat within a grade',()=>{
  for(const c of result.courses) {
    const picked=new Set();
    for(const s of c.units.flatMap(u=>u.steps)) {
      assert(s.suggestedItemIds.length<=2);
      for(const id of s.suggestedItemIds) {
        assert(!picked.has(id));
        assert(s.itemLinks.some(l=>l.itemIds.includes(id)));
        picked.add(id);
      }
      assert(s.pageLinks.length || s.teacherModel);
      for(const l of s.pageLinks) {
        assert(!library.holds.has(l.pageId));
        assert.notEqual(library.pages.get(l.pageId).section,'FQ');
      }
      for(const l of s.itemLinks) for(const id of l.itemIds) {
        assert(!library.holds.has(id));
        assert.equal(library.items.get(id).pageId,l.pageId);
      }
    }
  }
  assert.equal(library.holds.has('shared-dat001-l07-p035'),true);
  assert.equal(library.holds.has('shared-dat001-l07-p050-q019'),true);
  assert.equal(library.holds.has('g03-l08-placement-042'),true);
  assert.equal(library.holds.has('shared-dat001-l02-p053-q022'),true);
  assert.equal(library.holds.has('shared-nms002-l06-p049'),false);
  assert.equal(library.holds.has('shared-nms002-l06-p039'),true);
});

test('pilot order separates deriving formulas, applying them, drawing inferences and comparing interest',()=>{
  assert.deepEqual(titles(pick('4.5C')),['G4 L10 P018','G4 L10 P023','G4 L10 P036']);
  assert.deepEqual(titles(pick('4.5D')),['G4 L10 P033','G4 L10 P034']);
  assert.equal(pick('4.5D').ordinal,pick('4.5C').ordinal+1);
  assert.equal(pick('4.5C').itemEvidence,'support');
  assert.equal(pick('4.5D').itemEvidence,'target');
  assert.deepEqual(titles(pick('7.12B')),['DAT001 L4 P017','DAT001 L4 P018','DAT001 L1 P006','DAT001 L4 P027']);
  assert.equal(pick('7.12B').itemEvidence,'support');
  assert(pick('7.6F').suggestedItemIds.includes('shared-dat001-l04-p039-q007'));
  for(const code of ['7.13E','8.12D']) {
    assert.equal(pick(code).pageEvidence,'support');
    assert.equal(pick(code).itemEvidence,'support');
  }
  const q=code=>pick(code).itemLinks.flatMap(l=>l.itemIds).filter(q=>q.startsWith('shared-nms002-l06-p051')).map(id=>library.items.get(id).number);
  assert.deepEqual(q('6.3E'),[13,14,15,16,17,18]);
  assert.deepEqual(q('7.13E'),[25,26]);
  assert.deepEqual(q('8.12D'),[27]);
  for(const lang of ['zh','en','es']){
    assert(pick('7.6F').check.answer[lang].includes(String(900*21/60)));
    assert(pick('7.13E').check.answer[lang].includes((500*(1.05**2-1-.10)).toFixed(2)));
    assert(pick('8.12D').check.answer[lang].includes((1200*(1.045**3-1-.135)).toFixed(2)));
  }
});

test('missing content remains visible, with a separate original teacher exercise in every step',()=>{
  for(const lang of ['zh','en','es']) {
    assert.equal(new Set(steps.map(s=>s.check.prompt[lang])).size,270);
    for(const s of steps) {
      assert(s.check.prompt[lang].length>5 && s.check.answer[lang]);
      assert.equal(s.check.origin,'teacher-draft');
      if(!s.pageLinks.length) assert(s.teacherModel[lang]);
      for(const l of [...s.pageLinks, ...s.itemLinks]) assert(l.guide[lang]?.trim());
    }
  }
  const needs=steps.filter(s=>s.pageEvidence==='none');
  assert.equal(needs.length,18);
  assert(needs.every(s=>s.codes.every(c=>plan.screen.rows.find(r=>r.code===c).strand==='个人理财')));
  assert.equal(pick('6.14E').itemEvidence,'none');
  assert.equal(pick('3.3B').pageEvidence,'support');
  assert.equal(pick('3.3B').itemEvidence,'target');
  assert.equal(result.standards['3.3B'].screening.kind,'页名');
  assert.equal(result.standards['7.12A'].screening.kind,'待找');
  assert.equal(pick('7.12A').pageEvidence,'support');
});

test('a held page, a whole quiz, a bad item or an incomplete set of standards cannot enter a plan',()=>{
  assert.throws(altered(p=>p.pages[0].page='DAT001 L7 P035'),/held reference/);
  assert.throws(altered(p=>p.pages[0].page='G4 L10 P045'),/Invalid teaching page/);
  assert.throws(altered(p=>p.pages[0].page='G4 L10 P999'),/held reference/);
  assert.throws(altered(p=>p.items[0].question='999'),/Unknown question/);
  assert.throws(altered(p=>p.items[0].question='1.5'),/Invalid question/);
  assert.throws(altered(p=>p.items.push({...p.items[0],band:'middle',page:'DAT001 L7 P050',question:'19'})),/held question/);
  assert.throws(altered(p=>p.items.push(p.items[0])),/Repeated item/);
  assert.throws(altered(p=>p.pages.push(p.pages[0])),/Duplicate teaching page/);
  assert.throws(altered(p=>p.labels[0].code='3.1X'),/codes changed/);
  assert.throws(altered(p=>p.checks.pop()),/Missing exit check/);
  assert.throws(altered(p=>p.progression[0].codes='3.1C'),/Invalid, duplicated/);
  assert.throws(altered(p=>p.models.pop()),/Missing teaching stage/);
  assert.throws(altered(p=>p.screen.rows.find(r=>r.entities.length).entities[0].ref='same-title'),/source mismatch/);
  assert.equal(itemId('shared-dat001-l07-p050',19),'shared-dat001-l07-p050-q019');
});

test('building twice does not mutate shared input, state or release files',()=>{
  const paths=['catalog/g678-grade-mapping.v1.json','catalog/g678-page-only-release-manifest.v1.json',
    'catalog/page-only-current-js-product-releases.json','catalog/lesson-release-ledger.json'];
  const before=paths.map(p=>sha(read(p)));
  const copy=compileTexas();
  assert.deepEqual(compileTexas(plan, library),copy);
  assert.deepEqual(paths.map(p=>sha(read(p))),before);
  assert.equal(json('catalog/g678-grade-mapping.v1.json').mappingVersion,'ccss-math-2010-v1');
  assert(!JSON.stringify(copy).includes('/Volumes/'));
  assert.equal(copy.status,'teacher-planning-draft');
});

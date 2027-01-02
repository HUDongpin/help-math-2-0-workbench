// Emit only the text, numbers and sequence used in the classroom volumes.
// Script inputs are the same maintained sources as the local runtime.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync, readdirSync} from 'node:fs';
import {compileTexas} from '../../../sequence.mjs';
import {compileUnit} from '../compile.mjs';

const base = 'curriculum/texas/';
const expansion = base + 'pilot/expansion/';
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const sourceIds = readdirSync(expansion).filter(f=>/^[3-8]-\d{2}\.mjs$/.test(f)).sort().map(f=>f.slice(0,4));
const curriculum = compileTexas();
const courses = curriculum.courses.flatMap(c=>c.units);
const original = new Set(JSON.parse(readFileSync(base+'pilot/paths.json','utf8'))
  .filter(p=>p.lab!=='investigation').flatMap(p=>p.units));
assert.equal(original.size,18);
const selected = courses.filter(u=>!original.has(u.id));
assert.equal(selected.length,40);
assert.deepEqual(selected.map(u=>u.id),sourceIds);
const graphs = 'apps/web/components/texas/distribution-graphs.json';
const sourceFiles = [
  graphs,
  'curriculum/shared/library.mjs',
  ...['sequence.mjs','units.tsv','standards.tsv','progression.tsv','checks-34.tsv',
    'checks-56.tsv','checks-78.tsv','pilot/expansion/compile.mjs'].map(f=>base+f),
  ...sourceIds.map(id=>expansion+id+'.mjs')
];
const sourceHashes=Object.fromEntries(sourceFiles.map(f=>[f,sha(readFileSync(f))]));
const localize = text => [text.en, text.es];
const pages=[];
const steps=[];
for(const unit of selected) {
  const details = await compileUnit(unit);
  for(const [index,step] of unit.steps.entries()) {
    assert.equal(step.codes.length,1);
    const code=step.codes[0];
    const page={code,page:pages.length+5,unit:unit.id,id:step.id};
    pages.push(page);
    steps.push({...page,grade:Number(unit.grade),index:index+1,count:unit.steps.length,
      ...(code==='6.13A'?{graphs:JSON.parse(readFileSync(graphs,'utf8'))}:{}),
      title:localize(unit.title),objective:localize(curriculum.standards[code].title),
      situation:localize(step.check.prompt),...details[code]});
  }
}
assert.equal(steps.length,183);
assert.equal(new Set(steps.map(s=>s.id)).size,183);
assert.equal(new Set(steps.map(s=>s.code)).size,183);
process.stdout.write(JSON.stringify({pages,steps,sourceHashes,contentHash:sha(JSON.stringify(steps))}));


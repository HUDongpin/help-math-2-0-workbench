import assert from 'node:assert/strict';
import {compileTexas} from '../../sequence.mjs';
import {compileUnit} from './compile.mjs';
const units=compileTexas().courses.flatMap(c=>c.units);
const selected=process.argv.slice(2);
assert(selected.length,'Pass unit IDs, e.g. 4-05 5-01');
for (const id of selected) {
  const unit=units.find(u=>u.id===id);
  assert(unit,id);
  const rows=await compileUnit(unit);
  console.log(id,Object.keys(rows).join(' '),'— structure and bilingual fields verified');
}

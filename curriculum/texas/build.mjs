import assert from 'node:assert/strict';
import {mkdirSync, writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {parseArgs} from 'node:util';
import {read, root, sha} from '../shared/library.mjs';
import {compileTexas} from './sequence.mjs';

const {values: {check}} = parseArgs({options: {check: {type:'boolean'}}});
const folder = resolve(root, 'outputs/texas-teks');
const data = compileTexas();
const viewer = path => read('curriculum/texas/viewer/' + path);
const payload = JSON.stringify(data);
const html = viewer('index.html')
  .replace('/*VIEW_STYLE*/', () => viewer('style.css'))
  .replace('/*VIEW_APP*/', () => viewer('app.js'))
  .replace('/*VIEW_DATA*/', () => payload.replaceAll('<', '\\u003c'));

if (!check) mkdirSync(folder, {recursive:true});
for (const [name, value] of [['index.html',html],['texas-teks.json',payload + '\n']]) {
  const path = resolve(folder, name);
  if (check) assert.equal(sha(read(path)), sha(value), 'Stale file ' + name);
  else writeFileSync(path, value);
  console.log(check ? 'Checked' : 'Built', name, sha(value));
}
const use = data.courses.flatMap(c=>c.units.flatMap(u=>u.steps));
const pageRefs = use.flatMap(s=>s.pageLinks.map(l=>l.pageId));
const itemRefs = use.flatMap(s=>s.itemLinks.flatMap(l=>l.itemIds));
console.log({
  units: data.courses.flatMap(c=>c.units).length,
  expectations: Object.keys(data.standards).length,
  steps: use.length,
  concepts: Object.keys(data.concepts).length,
  sharedPlacements: new Set(pageRefs).size, pageLinks: pageRefs.length,
  sharedItems: new Set(itemRefs).size, itemLinks: itemRefs.length,
  checks: use.filter(s=>s.check).length, models: use.filter(s=>s.teacherModel).length,
});

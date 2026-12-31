// Build, or with --check compare, the public extracts of the private 2026-12-19 review.
// Reviewer comments, proposed corrections and approval records are left out.
import assert from 'node:assert/strict';
import {readFileSync, writeFileSync} from 'node:fs';
import {join, resolve} from 'node:path';
import {parseArgs} from 'node:util';
import {json, root} from './library.mjs';

const {values: {review, check}} = parseArgs({options: {review: {type: 'string'}, check: {type: 'boolean'}}});
assert(review, 'Pass --review <folder holding the original review reports>');
const original = (name, hash) => json(join(resolve(review), name), hash);
const screenHash = 'df7e0456253d08959d98842ddf79f3a90dba5f4e4243d90fec473a4231987d21';
const screen = original('texas-teks-screen.json', screenHash);
const {groups, findings} = original('quiz-task-groups.json',
  '87c2b9e19f5f19b2f28ba2edbd5f181234e31c422f6bd0ae3b8b88aaee0b307f');

const rows = screen.rows.map(({grade, code, section, part, page, strand, focus, kind, refs, entities}) =>
  JSON.stringify({grade, code, section, part, page, strand, focus, kind, refs, entities}));
const {a, b} = screen.sources;
const head = JSON.stringify({checkedOn: screen.checkedOn, originalSha256: screenHash, sources: {a, b}}, null, 2);
const table = lines => lines.map(line => line.join('\t')).join('\n') + '\n';

// Groups that share a task keep a shared key, so mixed selections are still refused.
const tasks = new Map();
for (const g of groups) {
  if (!tasks.has(g.task)) tasks.set(g.task, 'T' + String(tasks.size + 1).padStart(3, '0'));
  g.frames.forEach((frame, i) => assert.equal(frame, g.first + i + 1, g.placementId));
  assert.equal(g.frames.length, g.last - g.first + 1);
}
const files = {
  'curriculum/texas/teks-screen.json': head.slice(0, -2) + ',\n  "rows": [\n    ' + rows.join(',\n    ') + '\n  ]\n}\n',
  'curriculum/shared/middle-banks.tsv': table([['page', 'sprite', 'first', 'last', 'task'],
    ...groups.map(g => [g.placementId, g.sprite, g.first, g.last, tasks.get(g.task)])]),
  'curriculum/shared/middle-holds.tsv': table([['page', 'question'],
    ...findings.map(f => [f.placement, f.q || '-'])]),
};
for (const [name, text] of Object.entries(files)) {
  if (check) assert.equal(readFileSync(resolve(root, name), 'utf8'), text, 'Extract differs: ' + name);
  else writeFileSync(resolve(root, name), text);
  console.log(check ? 'Matched' : 'Wrote', name);
}

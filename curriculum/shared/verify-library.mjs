// Optional independent audit of the external, read-only source collections.
// No media, source paths outside the catalogs, or runtime packages are written.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import {parseArgs} from 'node:util';
import {sharedLibrary, json, sha} from './library.mjs';

const {values: {elementary, middle, runtime, originals}} = parseArgs({options: {
  elementary: {type: 'string'}, middle: {type: 'string'}, runtime: {type: 'string'},
  originals: {type: 'string'},
}});
assert(elementary && middle && runtime && originals, 'Pass --elementary <G35 project> --middle <source view> ' +
  '--runtime <CP2282 runtime> --originals <checkout holding the original review and shared catalog>');
const {pages, lessons, items} = sharedLibrary();
const source = join(elementary, 'source-assets/flash/HELP MATH_ORIGINAL FILES');
const digest = (file, hash) => assert.equal(sha(readFileSync(file)), hash, file);
const elementaryCatalog = json(join(elementary, 'catalog/animations.json'),
  '09c5ad1b3ce5cd42a819619052f363be03860754602f9b7cb475d11e0465afea');
const sources = new Map(elementaryCatalog.animations.map(a => [a.source.path, a]));
const xml = new Map();
for (const l of json(join(elementary,'catalog/lessons.json'),
  '96602f48c3c2089ab90d63262645de267a58522dc2bae57ab3e87745f3547905').lessons) {
  digest(join(source, l.path), l.sha256);
  xml.set(l.sha256, l.path);
}
const {source: evidence, records} = json(join(originals, 'reports/g678-grade-review-20261219/grade-mapping.reviewed.json'),
  'f762eea9f42da3b276478e9980d475d8553e7a9a8ce09175f429ef69b848b614');
const registry = json(join(runtime, 'REGISTERED-COURSES.json'), evidence.runtimeCourseOrderSha256);
const manifest = json(join(runtime, 'assets/MANIFEST.json'), evidence.runtimeAssetManifestSha256);
const raw = json(join(originals, 'catalog/g678-shared-catalog.v1.json'),
  'a1692c2a86c6771dcb104f59195b5bfdd2b5281cceff0aaeb63a3aabcf4a5657').lessons;
const registered = registry.lessons.flatMap(l => l.descriptor.pages);
const original = raw.flatMap(l => l.pages);
assert.equal(original.length, registered.length);
assert.equal(Object.keys(manifest.pages).length, original.length);
for (const l of raw) digest(join(middle, l.sourceXml.path), l.sourceXmlSha256);
const dataFiles = new Map();
original.forEach((p, i) => {
  const r = registered[i];
  const verified = pages.get(p.placementId);
  assert.deepEqual([r.placementId, r.animationId, r.sectionCode, r.globalPageOrdinal, r.source.assetId],
    [verified.id, verified.animationId, verified.section, verified.ordinal, 'swf-' + verified.hash]);
  assert.equal(manifest.pages[p.placementId].sourceSha256, verified.hash);
  const asset = manifest.assets[verified.id + '/' + verified.id + '.data.json'];
  assert.equal(asset.sourceSha256, verified.hash);
  assert.equal(asset.path, 'objects/' + asset.sha256.slice(0,2) + '/' + asset.sha256);
  dataFiles.set(verified.id,asset);
  digest(join(middle, p.viewPath), verified.hash);
});
for (const p of pages.values()) {
  if (p.origin === 'shared') continue;
  const l = lessons.get(p.lessonId);
  const a = sources.get(p.ref);
  assert.equal(a.animationId, p.animationId);
  assert.equal(a.source.sha256, p.hash);
  assert.equal(a.classification.section.code, p.section);
  assert(a.references.courseXml.some(x => x.sourceXmlPath === xml.get(l.xmlHash) &&
    x.expectedPath === p.ref && x.occurrence === p.ordinal), p.label);
  digest(join(source, p.ref), p.hash);
}
for (const r of records) {
  const bank = [...items.values()].filter(item => item.pageId === r.quizPageId);
  assert.equal(r.questionPoolSize, bank.length);
  const asset = dataFiles.get(r.quizPageId);
  const data = json(join(runtime, 'assets', asset.path), asset.sha256);
  assert.equal(data.placement.animationId, r.quizPageId);
  assert.equal(data.source.sha256, pages.get(r.quizPageId).hash);
  for (const q of bank) {
    const frame = data.dictionary[q.sprite].frames[q.frame - 1];
    assert(frame.some(op => op.op === 'label' && op.name === 'Q' + q.number), q.id);
  }
}
console.log('Verified 73 XML and 4,033 ordered SWF source bindings, including the 350 supplementary paths.');
console.log('Matched all 2,282 shared placements to the CP2282 manifest and descriptor order.');
console.log('Verified all 1,111 shared questions against their authored sprite and frame labels.');

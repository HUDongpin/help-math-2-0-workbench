import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {registerHooks} from 'node:module';
import {loadClientAnimationModule} from '../lib/load-animation-module.client.ts';

// Exercise the same substitutions as the shared classroom client. The
// server's synchronous catalog must not mask missing or broken client chunks.
await import('../../../packages/demos/scripts/build-glossary-chunks.mjs');
const demos = new URL('../../../packages/demos/', import.meta.url);
const realTable = new URL('src/local-only-animation-registry.ts', demos).href;
const catalog = new URL('.g678-glossary/index.js', demos).href;
const reviewIndex = new URL('.g678-glossary/reviewed-page-index.js', demos).href;
const practiceLoader = new URL('src/hfr/nms-l11-native-practice.client.ts', demos).href;
const practiceChunks = new Set();
const glossaryChunks = new Set();
registerHooks({resolve(specifier, context, next) {
  if (specifier === '@helpmath/demos/local-only-animation-registry') return next(realTable, context);
  if (/^\.\/(?:hfr\/)?canvas-glossary-catalog$/u.test(specifier) && context.parentURL?.startsWith(demos.href)) {
    return next(catalog, context);
  }
  if (/^\.\/(?:hfr\/)?nms-l11-native-practice$/u.test(specifier) && context.parentURL?.startsWith(demos.href)) {
    return next(practiceLoader, context);
  }
  if (context.parentURL === practiceLoader && specifier.endsWith('-practice-support')) practiceChunks.add(specifier);
  if (specifier === './reviewed-page-index' && context.parentURL?.startsWith(demos.href)) {
    return next(reviewIndex, context);
  }
  if (context.parentURL === catalog && specifier.endsWith('.json')) {
    glossaryChunks.add(specifier);
    return {...next(specifier, context), importAttributes: {type: 'json'}};
  }
  return next(specifier, context);
}});

const reviewed = await import(new URL('src/hfr/math-review-pages.ts', demos).href);
const clientIndex = await import(reviewIndex);
const bindings = await import(catalog);
const {HFR_VOCABULARY_SOURCE_BINDINGS: vocabulary} = await import(new URL('src/hfr/vocabulary-source-bindings.ts', demos).href);
const {HFR_QUIZ_SECTION_FRAME_SCRIPTS: quiz} = await import(new URL('src/hfr/quiz-section-frames.generated.ts', demos).href);
const ids = JSON.parse(readFileSync(0, 'utf8'));
assert.equal(ids.length, 4033);
const distinct = [...new Set(ids)];
const openings = new Set(distinct.filter(id => id.startsWith('shared-') && id.endsWith('-p001')));
assert.equal(openings.size, 44);
for (const id of [...openings, ...distinct.filter(id => !openings.has(id))]) {
  assert.equal(clientIndex.isReviewedPage(id), reviewed.isReviewedPage(id), id);
  assert.equal(clientIndex.isReviewedQuizPage(id, 'invalid'), false, id);
  const quizSource = reviewed.reviewedQuizSources[id];
  if (quizSource) assert(clientIndex.isReviewedQuizPage(id, quizSource), id);
  const loaded = await loadClientAnimationModule(id);
  assert.equal(loaded?.key, id, `Incorrect or missing module for ${id}`);
  assert(loaded.Renderer && loaded.movie?.frameCount > 0, `Unusable renderer for ${id}`);
  if (id.startsWith('shared-')) {
    assert.deepEqual(bindings.vocabularyBinding(id), vocabulary[id], 'Incorrect native vocabulary for ' + id);
    assert.equal(bindings.quizSectionScripts(id), quiz[id], 'Incorrect quiz hold scripts for ' + id);
  }
  if (openings.has(id)) assert.equal(practiceChunks.size, 0, 'Unexpected opening practice for ' + id);
  if (openings.has(id)) assert.equal(glossaryChunks.size, 0, `Opening ${id} loaded a glossary chunk`);
}
assert.deepEqual([...practiceChunks].sort(), ['./nms-l11-p009-practice-support', './nms-l11-p010-practice-support']);
assert.equal(glossaryChunks.size, 44, 'One glossary chunk per shared lesson');
console.log(`Checked ${glossaryChunks.size} lesson glossary chunks with no opening bindings.`);
console.log(`Loaded ${distinct.length} distinct animation modules for ${ids.length} placements.`);

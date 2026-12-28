import assert from 'node:assert/strict';
import test from 'node:test';
import {isReviewedPage, isReviewedQuizPage} from '../src/hfr/reviewed-page-index';
import {reviewedPageIds, reviewedQuizSources} from '../src/hfr/math-review-pages';
import type {PageData} from '../src/hfr/types';

test('opening pages never need the reviewed math bundle, and only exact quizzes claim audio buttons', async () => {
  assert(reviewedPageIds.length > 0);
  for (const id of reviewedPageIds) {
    assert(isReviewedPage(id));
    assert(!isReviewedPage(id.replace(/-p\d{3}$/u, '-p001')));
  }
  const {createReviewedQuizAudio, createGeoL01P059QuizAudio} = await import('../src/hfr/reviewed-math');
  for (const [key, sourceSha256] of Object.entries(reviewedQuizSources)) {
    const dataUrl = `/flash-assets/g678-local/${key}/hfr/${key}.data.json`;
    const meta = {key, sourceSha256, dataUrl};
    assert(isReviewedQuizPage(key, sourceSha256));
    assert(createReviewedQuizAudio(meta));
    assert(!isReviewedQuizPage(key, 'wrong'));
    assert.equal(createReviewedQuizAudio({...meta, sourceSha256: 'wrong'}), null);
    assert.equal(createReviewedQuizAudio({...meta, dataUrl: 'wrong'}), null);
    if (key === 'shared-geo001-l01-p059') assert(createGeoL01P059QuizAudio(meta));
  }
});

test('a reviewed page must match the source, data and sprite before synchronous painting', async () => {
  const {bindMathContent} = await import('../src/hfr/reviewed-math');
  const animationId = 'shared-nms002-l11-p015';
  const source = {sha256: '8c58397c556153b5f2104398939a179af077babafb469caba63ef214818c9b55'};
  const digest = '58d95cb96ab20981f2adfb66c693cf73848e28978a3222fb200c8545426fab3d';
  const data: PageData = {
    schema: 'hfr-page/1',
    compiler: 'test',
    placement: {
      animationId, module: 'NMS002', course: 'shared', lesson: 11,
      lessonTitle: 'Rational numbers', sectionCode: 'IN', ordinal: 15,
    },
    source: {...source, path: 'fixture', bytes: 1, swfVersion: 8},
    stage: {width: 800, height: 600, fps: 12, background: []},
    module: animationId,
    dictionary: {36: {kind: 'sprite'}},
    root: {frameCount: 1, frames: [[]], labels: {}},
    exports: {},
    streams: [],
    stats: {scripts: 0, codeBodies: 0, fallbackBodies: 0, characters: 1, mediaFiles: 0},
  };
  let lang: 'en' | 'es' = 'en';
  const bind = (page: PageData, sha = digest) => bindMathContent(page, sha, () => lang);
  assert.throws(() => bind(data, 'wrong'), /MATH_REVIEW_DATA_MISMATCH/);
  assert.throws(() => bind({...data, source: {...data.source, sha256: 'wrong'}}), /MATH_REVIEW_DATA_MISMATCH/);
  assert.throws(() => bind({...data, dictionary: {}}), /MATH_REVIEW_DATA_MISMATCH/);
  const content = bind(data);
  assert(content);
  const note = () => content.paint.rationalVocabularyNote(animationId, 'source-text-11', content);
  assert.equal(note()?.lang, 'en');
  lang = 'es';
  assert.equal(note()?.lang, 'es');
});

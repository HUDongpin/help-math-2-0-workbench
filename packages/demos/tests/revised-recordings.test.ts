import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {loadAnimationModule} from '../src/animation-registry';
import {revisedRecording} from '../src/lesson-math-audio';
import {reviewedQuizDrawing} from '../src/quiz-math';
import {sourceQuestionAudioAssets} from '../src/source-lesson-audio';
import {loadSourceLessonData} from '../src/source-lesson-data';
import quiz from '../src/math-quiz-readings.json';
import lesson from '../src/math-lesson-readings.json';

test('the reviewed source paths ship only the selected, byte-verified recordings', () => {
  const entries = Object.entries({...quiz, ...lesson});
  assert.equal(entries.length, 138);
  assert.equal(new Set(entries.map(([, pin]) => pin.sha256)).size, 73);
  for (const [path, pin] of entries) {
    const file = new URL('../../../apps/web/server-assets/math-revisions/' + pin.sha256 + '.mp3', import.meta.url);
    const bytes = readFileSync(file);
    assert.equal(bytes.length, pin.bytes, path);
    assert.equal(createHash('sha256').update(bytes).digest('hex'), pin.sha256, path);
    assert.notEqual(pin.sha256, pin.originalSha256);
  }
});

test('both G3 place-value banks bind each speaker by question, role and language', async () => {
  const stems = new Set<string>();
  let options = 0;
  for (const page of ['002', '003']) {
    const key = 'course-g03-l01-fq-' + page;
    const data = (await loadSourceLessonData(key))!;
    const module = (await loadAnimationModule(key))!;
    const bank = data.quiz[key] as {sourceSwfSha256: string};
    assert.throws(() => reviewedQuizDrawing(key, 'other', 4, false), /source changed/);
    for (let q = 1; q <= 27; q++) {
      for (const lang of ['en', 'es'] as const) {
        const assets = sourceQuestionAudioAssets(data, key, q, lang);
        const stem = assets.find(asset => asset.option === null)!;
        const path = 'courses/' + key + '/audio/' + lang + '-q' + q + '.mp3';
        const pin = quiz[path as keyof typeof quiz];
        assert.equal(stem.source, '/flash-assets/math-revisions/' + path + '?sha256=' + pin.sha256);
        assert.ok('durationMs' in stem && stem.durationMs === pin.durationMs);
        assert.equal(stem.sha256, pin.sha256);
        stems.add(stem.sha256);
        assert.throws(() => revisedRecording(key, {...stem, source: '/flash-assets/' + path + '?sha256=' + pin.originalSha256}), /does not match/);
        for (const asset of assets) {
          assert.deepEqual(module.interactiveAudioAssets?.find(a => a.id === asset.id), asset);
          if (asset.option && asset.source.startsWith('/flash-assets/math-revisions/')) options++;
        }
        const card = reviewedQuizDrawing(key, bank.sourceSwfSha256, q, lang === 'es');
        assert.equal(Boolean(card), [4, 5, 6, 11, 14, 19, 20].includes(q));
      }
    }
  }
  assert.equal(stems.size, 48);
  assert.equal(options, 10);
});

test('G4 L2 uses the reviewed Spanish directions on 15 pages and seven matching English edits', async () => {
  const reviewed = ['in-003','in-005','in-006','in-007','in-009','in-010','in-011','in-013',
    'in-014','in-015','in-016','in-017','in-018','in-019','ti-007'];
  const changedEnglish = ['in-009','in-010','in-013','in-014','in-017','in-019','ti-007'];
  for (const item of [...reviewed, 'in-008', 'in-012']) {
    const key = 'course-g04-l02-' + item;
    const data = (await loadSourceLessonData(key))!.audio[key];
    const module = (await loadAnimationModule(key))!;
    for (const original of [...data.tracks, ...data.cues]) {
      const actual = [...module.audioCues, ...module.audioTracks ?? []].find(a => a.id === original.id)!;
      assert.equal(actual.language, original.language);
      const path = original.source.split('?')[0].slice('/flash-assets/'.length);
      const pin = lesson[path as keyof typeof lesson];
      assert.equal(Boolean(pin), (original.language === 'es' ? reviewed : changedEnglish).includes(item), path);
      if (!pin) {assert.deepEqual(actual, original); continue;}
      assert.equal(actual.source, '/flash-assets/math-revisions/' + path + '?sha256=' + pin.sha256);
      assert.equal(actual.durationMs, pin.durationMs);
      assert.equal(actual.sha256, pin.sha256);
      assert.equal(original.sha256, pin.originalSha256);
      if ('frame' in original) assert.ok('frame' in actual && actual.frame === original.frame);
    }
  }
});

test('the six G4 practice surfaces enter on the reviewed frame and keep the source identity', async () => {
  const {createElement} = await import('react');
  const {renderToStaticMarkup} = await import('react-dom/server');
  const {FractionPractice} = await import('../src/g4-l2-practice');
  const {practiceStart, fractionReview} = await import('../src/g4-l2-readings');
  const cases = [
    ['in-009', 205], ['in-010', 194], ['in-013', 292],
    ['in-017', 173], ['in-019', 179], ['ti-007', 327],
  ] as const;
  for (const [item, start] of cases) {
    const source = await import('../src/timelines/course-g04-l02-' + item + '.ts');
    const config = source['COURSE_G04_L02_' + item.toUpperCase().replace('-', '_') + '_CONFIG'];
    const task = fractionReview(config)?.control;
    assert.ok(task);
    assert.equal(practiceStart[task], start);
    assert.throws(() => fractionReview({...config, sourceSwfSha256: 'changed'}), /matching drawing/);
    for (const es of [false, true]) {
      const render = (frame: number): string => renderToStaticMarkup(createElement(FractionPractice, {task, es, frame}));
      assert.equal(render(start - 1), '');
      const html: string = render(start);
      assert.ok(html.includes('lang="' + (es ? 'es' : 'en') + '"'));
      if (task === 'readGrid') {
        assert.equal(html.match(/data-shaded="true"/g)?.length, 80);
        assert.match(html, es ? /Comprobar/ : /Check Answer/);
      } else {
        assert.equal(html.match(/data-g4-option=/g)?.length, 4);
        assert.match(html, es ? /Más ayuda/ : /Need More Help/);
      }
    }
  }
});

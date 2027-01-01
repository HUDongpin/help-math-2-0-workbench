import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {brotliDecompressSync} from 'node:zlib';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';

import {drawOpening} from '../src/intro-layers';
import {introTitle, SpanishIntroTitle} from '../src/intro-title';
import {sourceStaticCanvasRenderKey, sourceStaticCanvasVisualKey} from '../src/source-static-canvas-candidate';

// First of the two “Your World” text character IDs in each original SWF,
// in source lesson order. Do not infer the titles from the XML lesson names.
const characters: Record<string, number[]> = {
  g03: [10, 12, 10, 28, 15, 10, 0, 19, 7],
  g04: [10, 15, 12, 12, 15, 28, 84, 17, 10, 7, 22, 7],
  g05: [10, 13, 18, 32, 6, 31, 6, 6, 0, 0, 0, 0, 7],
};

test('Spanish openings replace exactly the paired title objects on every frame, including G4 L3 loaded playback', () => {
  const pack = new URL('../../../deployment/current-js-controlled-preview-v2/', import.meta.url);
  const files: {assetPath: string; sha256: string}[] =
    JSON.parse(readFileSync(new URL('manifest.json', pack), 'utf8')).entries;
  const seen = new Set<string>();
  let adapters = 0;
  for (const {assetPath, sha256} of files) {
    if (!assetPath.includes('-ir-001') || !assetPath.endsWith('renderer.js')) continue;
    const id = assetPath.includes('loaded-swf') ? 'course-g04-l03-ir-001-341242cc' : assetPath.split('/')[1];
    const [, grade, lesson] = id.split('-');
    const first = characters[grade][Number(lesson.slice(1)) - 1];
    assert.ok(first);
    const bytes = brotliDecompressSync(readFileSync(new URL('blobs/' + sha256 + '.br', pack)));
    assert.equal(createHash('sha256').update(bytes).digest('hex'), sha256);
    const sprite = bytes.toString().split('function ').find(part =>
      part.startsWith('sprite') && part.includes('case 135:') && part.includes('place("text' + first + '"'));
    assert.ok(sprite, id);
    const domain = sprite.split('(')[0].replace('sprite', 'sprite-');
    const item = introTitle(id, domain, 'es');
    assert.ok(item, id);
    assert.equal(introTitle(id, domain, 'en'), undefined);
    assert.equal(introTitle(id, 'root', 'es'), undefined);
    assert.equal(introTitle(id, domain, 'es', 'capture'), undefined);
    const frames = sprite.split(/case \d+:/u).slice(1);
    assert.ok(frames.length === 136 || frames.length === 142);
    const ctx = {globalAlpha: 1, _savedMatrices: Array(4), transform(..._args: number[]) {}};
    const canvas = {getContext: () => ctx} as unknown as HTMLCanvasElement;
    const original = ctx.transform;
    frames.forEach((body, i) => {
      const hidden: string[] = [];
      drawOpening(canvas, undefined, i + 1, () => {
        for (const [, name, matrix] of body.matchAll(/place\("([^"]+)",canvas,ctx,\[([^\]]+)\]/gu)) {
          ctx.transform(...matrix.split(',').map(Number));
          if (ctx.globalAlpha === 0) hidden.push(name);
          ctx.globalAlpha = 1;
        }
      }, item);
      assert.deepEqual(hidden, i < 11 ? [] : ['text' + first, 'text' + (first + 1)], id + ' frame ' + (i + 1));
      assert.equal(ctx.transform, original);
    });
    const render = (frame: number) => renderToStaticMarkup(createElement(SpanishIntroTitle, {item, frame}));
    assert.equal(render(12), '');
    const markup = render(frames.length);
    assert.match(markup, /opacity="1"/u);
    assert.ok(markup.includes('aria-label="' + item.spanish + ': Tu mundo"'));
    const [es, en] = [...markup.matchAll(/<text lang="(es|en)"[^>]*font-size="(\d+)"/gu)];
    assert.ok(es[1] === 'es' && en[1] === 'en' && Number(es[2]) > Number(en[2]));
    assert.ok(markup.includes('>' + item.term.replaceAll('&', '&amp;') + '</text>'));
    assert.equal(render(1), '');
    seen.add(id);
    adapters++;
  }
  assert.equal(seen.size, 29);
  assert.equal(adapters, 30);
});

test('same-frame language change redraws both ways and preserves source language and corrected names', () => {
  const item = introTitle('course-g05-l01-ir-001-408529c8', 'sprite-58', 'es');
  assert.equal(item?.spanish, 'Valor posicional');
  assert.equal(introTitle('course-g03-l09-ir-001', 'sprite-16', 'es')?.spanish, 'Geometría');
  assert.equal(introTitle('course-g05-l13-ir-001', 'sprite-16', 'es')?.spanish, 'Geometría');
  const state = {animationId: 'course-g05-l01-ir-001-408529c8', frame: 90, frameDomain: 'sprite-58',
    rootFrame: 6, scenario: 'source-static-frame', language: 'en', seed: 0};
  for (const key of [sourceStaticCanvasVisualKey, sourceStaticCanvasRenderKey]) {
    assert.notEqual(key(state), key({...state, introTitle: item}));
  }
});

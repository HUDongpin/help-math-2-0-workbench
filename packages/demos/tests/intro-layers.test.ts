import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import test from 'node:test';
import {assetGroups, blobReader} from '../../../scripts/controlled-current-js-assets.mjs';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';

import {drawOpening, FractionOpening, openingLayers} from '../src/intro-layers';
import {COURSE_G04_L08_IR_001_EF6822D3_CONFIG as expressions} from '../src/timelines/course-g04-l08-ir-001-ef6822d3';
import {COURSE_G04_L10_IR_001_CONFIG as perimeter} from '../src/timelines/course-g04-l10-ir-001';
import {COURSE_G04_L11_IR_001_CONFIG as coordinates} from '../src/timelines/course-g04-l11-ir-001';
import {COURSE_G05_L08_IR_001_CONFIG as fractions} from '../src/timelines/course-g05-l08-ir-001';
import type {SourceStaticCanvasCandidateConfig} from '../src/source-static-canvas-candidate';

// The packed, unmodified scripts are the source of placement order. Check
// object names independently of the zero-based offsets used while drawing.
const cases: [SourceStaticCanvasCandidateConfig, RegExp][] = [
  [expressions, /^(shape3[789]|text4[0-4])$/u],
  [perimeter, /^(shape1[49]|text(1[6-8]|2\d|30))$/u],
  [coordinates, /^(shape3[27]|text(3[4-689]|4[0-8]))$/u],
  [fractions, /^(text(11|1[3-9]|2\d)|shape12)$/u],
];

const pack = await assetGroups();
const readBlob = blobReader();
for (const [config, unwanted] of cases) {
  test(config.animationId + ' omits only the unrelated instances in all 136 frames', async () => {
    const rule = openingLayers(config)!;
    assert.ok(rule);
    const file = pack.get(config.assetSha256)?.[0];
    assert.ok(file);
    const {bytes: original} = await readBlob(file);
    assert.equal(createHash('sha256').update(original).digest('hex'), config.assetSha256);
    const main = original.toString().split('function ' + rule.domain.replace('-', '') + '(')[1].split('function ')[0];
    const frames = main.split(/case \d+:/u).slice(1);
    assert.equal(frames.length, 136);
    const ctx = {globalAlpha: 1, _savedMatrices: Array(4), transform() {}};
    const canvas = {getContext: () => ctx} as unknown as HTMLCanvasElement;
    const originalTransform = ctx.transform;
    let omitted = 0;
    frames.forEach((body, i) => {
      const ids = Array.from(body.matchAll(/place\("([^"]+)"/gu), match => match[1]);
      assert.ok(ids.length);
      const visible = drawOpening(canvas, rule, i + 1, () => ids.filter(() => {
        ctx.transform();
        const alpha = ctx.globalAlpha;
        ctx._savedMatrices.push(null);
        ctx.transform(); // a nested glyph must not advance the placement counter
        ctx._savedMatrices.pop();
        assert.equal(ctx.globalAlpha, alpha);
        ctx.globalAlpha = 1; // the restore at the end of placeRaw
        return alpha !== 0;
      }));
      assert.deepEqual(visible, ids.filter(id => !unwanted.test(id)), 'frame ' + (i + 1));
      omitted += ids.length - visible.length;
      assert.equal(ctx.transform, originalTransform);
    });
    assert.equal(omitted, config === fractions ? 1187 : config === expressions ? 472 : 944);
    assert.throws(() => drawOpening(canvas, rule, 90, () => {throw new Error('test draw');}), /test draw/);
    assert.equal(ctx.transform, originalTransform);
    assert.throws(() => openingLayers({...config, assetSha256: 'changed'}), /drawing changed/);
    assert.throws(() => openingLayers({...config, sourceSwfSha256: 'changed'}), /drawing changed/);
    assert.equal(openingLayers({...config, animationId: 'course-g05-l05-ir-001-664ab764'}), undefined);
  });
}

test('the fractions opening introduces two sixths/twelfths models and resets on replay', () => {
  for (const es of [false, true]) {
    const render = (frame: number): string => renderToStaticMarkup(createElement(FractionOpening, {frame, es}));
    assert.equal(render(56), '');
    assert.match(render(136), /z-index:1/u); // the host positions its Canvas above static siblings
    assert.equal(render(57).match(/role="math"/gu)?.length, 1);
    assert.equal(render(78).match(/role="math"/gu)?.length, 1);
    for (const frame of [79, 90, 136]) {
      const html = render(frame);
      assert.equal(html.match(/role="math"/gu)?.length, 2);
      assert.match(html, es ? /cinco sextos/ : /five sixths/);
      assert.match(html, es ? /cinco doceavos/ : /five twelfths/);
      assert.deepEqual(Array.from(html.matchAll(/<text [^>]*>([^<]+)<\/text>/gu), m => m[1]),
        ['2','3','1','6','5','6','+','=','3','4','1','3','5','12','−','=']);
      assert.equal(html.match(/<rect /gu)?.length, 2 + 6 + 12);
      assert.equal(html.match(/stroke="#993b13"/gu)?.length, 4);
    }
    assert.equal(render(1), '');
  }
});

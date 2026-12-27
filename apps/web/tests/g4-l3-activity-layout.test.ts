import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';

import {loadAnimationModule} from '@helpmath/demos/animation-registry';

test('G4 L3 number-line buttons scale with their drawing after the lesson column narrows', async () => {
  const page = await loadAnimationModule('course-g04-l03-in-006');
  assert.ok(page);
  const markup = renderToStaticMarkup(createElement(page.Renderer, {
    frame: 1054, frameDomain: 'sprite-151', scenario: 'source-static-frame', lang: 'en', seed: 0,
  }));
  const surface = markup.match(/<svg[^>]*class="course-g04-l03-in-006-stage-surface"[^>]*>([\s\S]*?)<\/foreignObject>/u);
  assert.ok(surface);
  assert.match(surface[0], /viewBox="0 0 800 600"[^>]*><foreignObject height="600" width="800" x="0" y="0">/u);
  // Mobile users still need the live question, jump paths and equation.
  assert.match(surface[1], /class="course-g04-l03-in-006-desktop-controls"/u);
  assert.match(markup, /\.course-g04-l03-in-006-desktop-controls\s*\{\s*display:\s*none/u);
  assert.doesNotMatch(markup, /\.course-g04-l03-in-006-stage-surface\s*\{\s*display:\s*none/u);
  for (const control of ['jump-1', 'jump-2', 'jump-4', 'jump-5', 'place', 'reverse', 'new-number', 'clear']) {
    assert.ok(surface[1].includes('data-in006-focus-control="' + control + '"'), control);
  }
});

test('G4 L3 keeps instructions and the top ship reward in the visible teaching area', () => {
  const css = readFileSync(new URL('../app/globals.css', import.meta.url), 'utf8');
  assert.match(css, /course-g04-l03-in-006'\][^{}]+[{][^{}]*translate: 0 min\(16px, 2cqw\)/u);
  assert.match(css, /course-g04-l03-ti-002'\][^{}]+[{][^{}]*translate: 0 min\(32px, 4cqw\)/u);
  assert.match(css, /course-g04-l03-gs-002'\][^{}]+[{][^{}]*translate: 0 min\(33px, 4\.125cqw\)/u);
  for (const width of [320, 390, 640, 768, 800, 920, 1120]) {
    const scale = Math.min(1, width / 800);
    const top = -109 * width / 800 + Math.max(0, 0.395625 * width - 316.5);
    for (const [first, last, offset] of [[97, 480, 16], [79, 487, 32], [80.2, 475.95, 33]]) {
      assert.ok(top + (first + offset) * scale >= 0);
      assert.ok(top + (last + offset) * scale <= 415 * width / 800);
    }
  }
});

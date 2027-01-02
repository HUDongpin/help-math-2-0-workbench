import assert from 'node:assert/strict';
import test from 'node:test';

import {novaFrameSource} from '../lib/nova-page-text';

const bounds = () => ({left: 0, top: 0, width: 520, height: 520});
const grid = {getBoundingClientRect: bounds, closest: () => null, querySelector: () => null};
const canvas = {getBoundingClientRect: bounds};

function question(figures: object[], front?: object) {
  return {
    tagName: 'DIV',
    childNodes: [{nodeType: 3, textContent:
      'Coordinate grid. Name Point Z. Click the ordered pair that names Point Z.'}],
    getAttribute: () => null,
    getBoundingClientRect: bounds,
    contains: () => true,
    ownerDocument: {elementsFromPoint: () => [front, canvas]},
    querySelectorAll: (selector: string) =>
      selector === 'svg[role="img"]' ? figures : selector === 'canvas' ? [canvas] : [],
  } as unknown as HTMLElement;
}

test('the Point Z figure is independent of its long prompt and the stage canvas', () => {
  const hidden = {...grid, checkVisibility: () => false};
  const input = {...grid, querySelector: () => ({})};
  assert.deepEqual(novaFrameSource(question([hidden, input, grid])), {diagram: grid});
});

test('long questions can share the visible canvas but never the covered background', () => {
  const original = Object.getOwnPropertyDescriptor(globalThis, 'getComputedStyle');
  Object.defineProperty(globalThis, 'getComputedStyle', {
    configurable: true, value: () => ({display: 'block'}),
  });
  try {
    assert.equal(novaFrameSource(question([], canvas))?.canvas, canvas);
    assert.equal(novaFrameSource(question([{...grid, closest: () => ({})}], {})), null);
  } finally {
    if (original) Object.defineProperty(globalThis, 'getComputedStyle', original);
    else Reflect.deleteProperty(globalThis, 'getComputedStyle');
  }
});

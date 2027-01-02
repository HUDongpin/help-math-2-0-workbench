import assert from 'node:assert/strict';
import test from 'node:test';

import {novaFrameSource} from '../lib/nova-page-text';

const bounds = () => ({left: 0, top: 0, width: 520, height: 520});
const grid = {getBoundingClientRect: bounds, closest: () => null, querySelector: () => null};
const canvas = {getBoundingClientRect: bounds};

function question(
  figures: object[],
  front?: object,
  extras?: {
    canvas?: object;
    contains?: (node: unknown) => boolean;
    ownerDocument?: object;
  },
) {
  const stageCanvas = extras?.canvas ?? canvas;
  return {
    tagName: 'DIV',
    childNodes: [{nodeType: 3, textContent:
      'Coordinate grid. Name Point Z. Click the ordered pair that names Point Z.'}],
    getAttribute: () => null,
    getBoundingClientRect: bounds,
    contains: extras?.contains ?? (() => true),
    ownerDocument: extras?.ownerDocument ?? {elementsFromPoint: () => [front, stageCanvas]},
    querySelectorAll: (selector: string) =>
      selector === 'svg[role="img"]' ? figures : selector === 'canvas' ? [stageCanvas] : [],
  } as unknown as HTMLElement;
}

function withComputedStyle(run: () => void) {
  const original = Object.getOwnPropertyDescriptor(globalThis, 'getComputedStyle');
  Object.defineProperty(globalThis, 'getComputedStyle', {
    configurable: true, value: () => ({display: 'block'}),
  });
  try {
    run();
  } finally {
    if (original) Object.defineProperty(globalThis, 'getComputedStyle', original);
    else Reflect.deleteProperty(globalThis, 'getComputedStyle');
  }
}

test('the Point Z figure is independent of its long prompt and the stage canvas', () => {
  const hidden = {...grid, checkVisibility: () => false};
  const input = {...grid, querySelector: () => ({})};
  assert.deepEqual(novaFrameSource(question([hidden, input, grid])), {diagram: grid});
});

test('a labeled figure stays available when the stage or its parent is aria-hidden', () => {
  const parent = {};
  const stage = question([]);
  const figure = {...grid, closest: () => stage};
  Object.assign(stage, {
    contains: (node: unknown) => node === stage || node === figure,
    querySelectorAll: (selector: string) =>
      selector === 'svg[role="img"]' ? [figure] : [],
  });
  assert.deepEqual(novaFrameSource(stage), {diagram: figure});

  const nested = {...grid, closest: () => parent};
  assert.deepEqual(
    novaFrameSource(question([nested], undefined, {
      contains: (node) => node !== parent,
    })),
    {diagram: nested},
  );
});

test('a labeled figure inside a hidden stage descendant stays skipped', () => {
  const inner = {};
  const figure = {...grid, closest: () => inner};
  withComputedStyle(() => {
    assert.equal(
      novaFrameSource(question([figure], {}, {
        contains: (node) => node === inner,
      })),
      null,
    );
  });
});

test('long questions can share the visible canvas but never the covered background', () => {
  withComputedStyle(() => {
    assert.equal(novaFrameSource(question([], canvas))?.canvas, canvas);
    assert.equal(novaFrameSource(question([{...grid, closest: () => ({})}], {})), null);
  });
});

test('a scrolled canvas is hit-tested on its visible center', () => {
  const scrolled = {
    getBoundingClientRect: () => ({left: 0, top: -300, width: 520, height: 520}),
  };
  const hits: Array<[number, number]> = [];
  withComputedStyle(() => {
    const stage = question([], scrolled, {
      canvas: scrolled,
      ownerDocument: {
        defaultView: {innerWidth: 390, innerHeight: 640},
        elementsFromPoint: (x: number, y: number) => {
          hits.push([x, y]);
          return y >= 0 && y < 640 ? [scrolled] : [];
        },
      },
    });
    assert.equal(novaFrameSource(stage)?.canvas, scrolled);
    assert.deepEqual(hits, [[195, 110]]);
  });
});

test('a canvas scrolled fully off the viewport stays text-only', () => {
  const offscreen = {
    getBoundingClientRect: () => ({left: 0, top: -600, width: 520, height: 520}),
  };
  withComputedStyle(() => {
    assert.equal(
      novaFrameSource(question([], offscreen, {
        canvas: offscreen,
        ownerDocument: {
          defaultView: {innerWidth: 390, innerHeight: 640},
          elementsFromPoint: () => {
            throw new Error('off-viewport canvas should not be hit-tested');
          },
        },
      })),
      null,
    );
  });
});

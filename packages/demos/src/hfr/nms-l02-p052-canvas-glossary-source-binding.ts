import type {HfrCanvasGlossarySourceBinding} from './source-canvas-glossary';
import type {HfrPageMeta, HfrSourceGlossaryTerm} from './types';
import {KEYTERM_BATCH_10_CANVAS_GLOSSARY_ENTRIES} from './keyterm-batch-10-canvas-glossary-source-binding';
import {KEYTERM_BATCH_11_CANVAS_GLOSSARY_ENTRIES} from './keyterm-batch-11-canvas-glossary-source-binding';

const animationId = 'shared-nms002-l02-p052';
const sourceSha256 = '5efa48905e74c0dd604b9e896bee1a1b4cfb1fe0839044686527fe96e1311638';
const identityColor = [256, 256, 256, 256, 0, 0, 0, 0];
const popupMatrix = [1, 0, 0, 1, 7191, -721];
const popup = {
  characterId: 345, depth: 61, frames: 1, firstFrame: 115, lastFrameExclusive: 116,
  ratio: 114, matrix: popupMatrix, sourceVisibilityControlled: true,
  placementId: 'sprite-350/depth-61/generation-1',
  states: [{firstFrame: 115, lastFrameExclusive: 116, matrix: popupMatrix, cx: identityColor, ratio: 114, name: 'Mc_Popup'}],
} as const;
const hitRecord = {states: 8, charId: 341, depth: 1, m: [1, 0, 0, 1, 0, 0], cx: identityColor};
const hitBounds = {xmin: -1237, xmax: 287, ymin: -289, ymax: 289};
const hit = {hitCharacterId: 341, hitRecord, hitBounds, ancestors: [popup]};

const square = {
  sourceButtonCharacterId: 342, sourceKeyAttribute: 'Square', dictionaryEntryId: 'square',
  sourceButtonTagSha256: '3a4fcb9713f482a6426f2b571d82d0420a1d4e0504b4d5286d59e124cf9a2613',
  sourceActionSha256: '65b1c6dca1d34ace4c2c17fa4120450856f44251d1ce9153a23a65fa0da27bc1',
} satisfies HfrSourceGlossaryTerm;
const column = {
  sourceButtonCharacterId: 343, sourceKeyAttribute: 'Column', dictionaryEntryId: 'column',
  sourceButtonTagSha256: 'a0551d2eb148c369fe2170d0e1a95ac33ba7d6711b74c936fddf07127434c102',
  sourceActionSha256: 'b114fc09282648d32b25fd7dbcd6a7342faa816a01d4f6f21d534d039815f508',
} satisfies HfrSourceGlossaryTerm;
const squareMatrix = [0.853, 0, 0, 0.78215, -3498, -2071];
const columnMatrix = [0.853, 0, 0, 0.78215, -8844, -1532];

export const NMS_L02_P052_CANVAS_GLOSSARY_SOURCE_BINDINGS = {
  [animationId]: {
    animationId, sourceSwfSha256: sourceSha256,
    dataSha256: 'a437182dad636229bcddf5d103027377734a5da523862b4bedfb9011608547de',
    rootFrame: 6, rootFrameCount: 10, characterId: 350, depth: 3, frames: 156,
    primaryMatrix: [1, 0, 0, 1, 8248, 5666],
    sourceGlossary: {pageKey: animationId, sourceSha256, terms: [square, column]},
    controls: [
      {...square, ...hit, handler: 'button342_release', depth: 14, firstFrame: 1, lastFrameExclusive: 2,
        matrix: squareMatrix, ratio: 0, placementId: 'sprite-345/depth-14/generation-1',
        states: [{firstFrame: 1, lastFrameExclusive: 2, matrix: squareMatrix, cx: identityColor, ratio: 0}]},
      {...column, ...hit, handler: 'button343_release', depth: 16, firstFrame: 1, lastFrameExclusive: 2,
        matrix: columnMatrix, ratio: 0, placementId: 'sprite-345/depth-16/generation-1',
        states: [{firstFrame: 1, lastFrameExclusive: 2, matrix: columnMatrix, cx: identityColor, ratio: 0}]},
    ],
  },
} satisfies Readonly<Record<string, HfrCanvasGlossarySourceBinding>>;

export const NMS_L02_P052_CANVAS_GLOSSARY_METADATA: Readonly<Record<string, Partial<HfrPageMeta>>> = {
  [animationId]: {
    key: animationId, lessonKey: 'shared-nms002-l02', sourceSha256, compiler: 'hfr-compile 0.1.3-candidate',
    sourceRootFrameCount: 10, stage: {width: 800, height: 600, fps: 12},
    progressTimeline: 350, progressFrameCount: 156, completionMode: 'timeline', hasSpanishNarration: true,
  },
};

// Use the existing product entries employed by the adjacent NMS L2 lesson pages.
// The legacy lesson references L2 bank filenames that are unresolved in the source archive.
export const NMS_L02_P052_CANVAS_GLOSSARY_ENTRIES: typeof KEYTERM_BATCH_10_CANVAS_GLOSSARY_ENTRIES = {
  [animationId]: [
    ...KEYTERM_BATCH_11_CANVAS_GLOSSARY_ENTRIES['shared-nms002-l02-p048'].filter(entry => entry.id === square.dictionaryEntryId),
    ...KEYTERM_BATCH_10_CANVAS_GLOSSARY_ENTRIES['shared-nms002-l02-p051'].filter(entry => entry.id === column.dictionaryEntryId),
  ],
};

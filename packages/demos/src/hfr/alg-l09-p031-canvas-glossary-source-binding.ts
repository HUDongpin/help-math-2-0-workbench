import type {HfrCanvasGlossarySourceBinding} from './source-canvas-glossary';
import type {HfrPageMeta, HfrSourceGlossaryTerm} from './types';
import {KEYTERM_BATCH_10_CANVAS_GLOSSARY_ENTRIES} from './keyterm-batch-10-canvas-glossary-source-binding';

const animationId = 'shared-alg001-l09-p031';
const sourceSha256 = '1ede8bbaa6a64ac2428d5a4dd9d03cdd6ca346621210f2001ea32b9210826adb';
const identityColor = [256, 256, 256, 256, 0, 0, 0, 0];
const popupMatrix = [1.00008, 0, 0, 1, 7445, -6071];
const popup = {
  characterId: 26, depth: 143, frames: 1, firstFrame: 2, lastFrameExclusive: 6,
  ratio: 0, matrix: popupMatrix, sourceVisibilityControlled: true,
  placementId: 'sprite-227/depth-143/generation-1',
  states: [
    {firstFrame: 2, lastFrameExclusive: 6, matrix: popupMatrix, cx: identityColor, ratio: 0, name: 'Mc_Popup'},
  ],
} as const;
const hitRecord = {states: 8, charId: 22, depth: 1, m: [1, 0, 0, 1, 0, 0], cx: identityColor};
const hitBounds = {xmin: -1000, xmax: 1000, ymin: -295, ymax: 294};

const ratio = {
  sourceButtonCharacterId: 23, sourceKeyAttribute: 'Ratio', dictionaryEntryId: 'ratio',
  sourceButtonTagSha256: 'ad6da26d2f4599a0dc1f73bf76f874bf6d727b8fd1ffd8a172ff304486f88c0a',
  sourceActionSha256: '6840448666d8eb7a0b14cb9da5a61de1ecb582c3ea51c667ee32647da6acbb81',
} satisfies HfrSourceGlossaryTerm;
const proportion = {
  sourceButtonCharacterId: 24, sourceKeyAttribute: 'Proportion', dictionaryEntryId: 'proportion',
  sourceButtonTagSha256: '18b39f072667e3ef07b447d2cdae7faafd690e52e5608c835989233ea038a92b',
  sourceActionSha256: '47e1192c065b1f105cf19fad92f11ca3118fbc51b51a13ac9f5d9613b92ce6c3',
} satisfies HfrSourceGlossaryTerm;
const ratioMatrix = [0.48674, 0, 0, 0.65489, -8628, 3662];
const proportionMatrix = [0.90356, 0, 0, 0.65489, -6355, 4162];
const hit = {hitCharacterId: 22, hitRecord, hitBounds, ancestors: [popup]};

export const ALG_L09_P031_CANVAS_GLOSSARY_SOURCE_BINDINGS = {
  [animationId]: {
    animationId, sourceSwfSha256: sourceSha256,
    dataSha256: 'd3db7291a92b1c8b7c4138d48ccf23510bf775aa12ba15fd75c96e6eb12c6f6b',
    rootFrame: 6, rootFrameCount: 10, characterId: 227, depth: 3, frames: 5,
    metadataTimelineId: 106, metadataFrameCount: 28, primaryMatrix: [1, 0, 0, 1, 8248, 5666],
    sourceGlossary: {pageKey: animationId, sourceSha256, terms: [ratio, proportion]},
    controls: [
      {...ratio, ...hit, handler: 'button23_release', depth: 14, firstFrame: 1, lastFrameExclusive: 2,
        matrix: ratioMatrix, ratio: 0, placementId: 'sprite-26/depth-14/generation-1',
        states: [{firstFrame: 1, lastFrameExclusive: 2, matrix: ratioMatrix, cx: identityColor, ratio: 0}]},
      {...proportion, ...hit, handler: 'button24_release', depth: 16, firstFrame: 1, lastFrameExclusive: 2,
        matrix: proportionMatrix, ratio: 0, placementId: 'sprite-26/depth-16/generation-1',
        states: [{firstFrame: 1, lastFrameExclusive: 2, matrix: proportionMatrix, cx: identityColor, ratio: 0}]},
    ],
  },
} satisfies Readonly<Record<string, HfrCanvasGlossarySourceBinding>>;

export const ALG_L09_P031_CANVAS_GLOSSARY_METADATA: Readonly<Record<string, Partial<HfrPageMeta>>> = {
  [animationId]: {
    key: animationId, lessonKey: 'shared-alg001-l09', sourceSha256, compiler: 'hfr-compile 0.1.3-candidate',
    sourceRootFrameCount: 10, stage: {width: 800, height: 600, fps: 12},
    progressTimeline: 106, progressFrameCount: 28, completionMode: 'timeline', hasSpanishNarration: false,
  },
};

// The two original button payloads and the lesson dictionary match P030.
export const ALG_L09_P031_CANVAS_GLOSSARY_ENTRIES: typeof KEYTERM_BATCH_10_CANVAS_GLOSSARY_ENTRIES = {
  [animationId]: KEYTERM_BATCH_10_CANVAS_GLOSSARY_ENTRIES['shared-alg001-l09-p030'].filter(
    entry => entry.id === ratio.dictionaryEntryId || entry.id === proportion.dictionaryEntryId,
  ),
};

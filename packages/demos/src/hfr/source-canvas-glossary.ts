import {GEO_L02_P027_CANVAS_GLOSSARY_ENTRIES, GEO_L02_P027_CANVAS_GLOSSARY_SOURCE_BINDINGS, GEO_L02_P027_CANVAS_GLOSSARY_METADATA} from './geo-l02-p027-canvas-glossary-source-binding';
import {NMS_L02_P013_CANVAS_GLOSSARY_SOURCE_BINDINGS, NMS_L02_P013_CANVAS_GLOSSARY_METADATA, NMS_L02_P013_CANVAS_GLOSSARY_ENTRIES} from './nms-l02-p013-canvas-glossary-source-binding';
import {GEO3_ENTRY_MAIN_CANVAS_GLOSSARY_ENTRIES, GEO3_ENTRY_MAIN_CANVAS_GLOSSARY_SOURCE_BINDINGS, GEO3_ENTRY_MAIN_CANVAS_GLOSSARY_METADATA} from './geo3-entry-main-canvas-glossary-source-binding';
// Source-retained Canvas pages can use the same glossary release transaction
// without acquiring a native text presentation. Only the exact reviewed source
// configurations below may enter it; hit testing still belongs to the renderer.
import {ButtonObj, DYNAMIC_DEPTH, MovieClip, TextFieldObj, type DisplayObject, type Runtime, type Matrix} from './display';
import {ASFunction} from './avm';
import {sourceLogicalPath,sourceObjectFacts} from './source-observation';
import {technicalObjectId} from '../technical-observation-v1';
import type {Renderer,HfrSourceTextLinkGeometry} from './render';
import type {HfrPageMeta, HfrSourceGlossaryTerm} from './types';
import {NMS_L07_CANVAS_GLOSSARY_ENTRIES, NMS_L07_CANVAS_GLOSSARY_SOURCE_BINDINGS, NMS_L07_CANVAS_GLOSSARY_METADATA} from './nms-l07-canvas-glossary-source-binding';

import {DAT_L03_CANVAS_GLOSSARY_ENTRIES, DAT_L03_CANVAS_GLOSSARY_SOURCE_BINDINGS, DAT_L03_CANVAS_GLOSSARY_METADATA} from './dat-l03-canvas-glossary-source-binding';
import {DAT_L05_CANVAS_GLOSSARY_ENTRIES, DAT_L05_CANVAS_GLOSSARY_SOURCE_BINDINGS, DAT_L05_CANVAS_GLOSSARY_METADATA} from './dat-l05-canvas-glossary-source-binding';
import {NMH14_CANVAS_GLOSSARY_ENTRIES, NMH14_CANVAS_GLOSSARY_SOURCE_BINDINGS, NMH14_CANVAS_GLOSSARY_METADATA} from './nmh14-canvas-glossary-source-binding';
import {KEYTERM_BATCH_CANVAS_GLOSSARY_ENTRIES, KEYTERM_BATCH_CANVAS_GLOSSARY_SOURCE_BINDINGS, KEYTERM_BATCH_CANVAS_GLOSSARY_METADATA} from './keyterm-batch-canvas-glossary-source-binding';
import {KEYTERM_BATCH_2_CANVAS_GLOSSARY_ENTRIES, KEYTERM_BATCH_2_CANVAS_GLOSSARY_SOURCE_BINDINGS, KEYTERM_BATCH_2_CANVAS_GLOSSARY_METADATA} from './keyterm-batch-2-canvas-glossary-source-binding';
import {KEYTERM_BATCH_3_CANVAS_GLOSSARY_ENTRIES, KEYTERM_BATCH_3_CANVAS_GLOSSARY_SOURCE_BINDINGS, KEYTERM_BATCH_3_CANVAS_GLOSSARY_METADATA} from './keyterm-batch-3-canvas-glossary-source-binding';
import {KEYTERM_BATCH_4_CANVAS_GLOSSARY_ENTRIES, KEYTERM_BATCH_4_CANVAS_GLOSSARY_SOURCE_BINDINGS, KEYTERM_BATCH_4_CANVAS_GLOSSARY_METADATA} from './keyterm-batch-4-canvas-glossary-source-binding';
import {KEYTERM_BATCH_5_CANVAS_GLOSSARY_ENTRIES, KEYTERM_BATCH_5_CANVAS_GLOSSARY_SOURCE_BINDINGS, KEYTERM_BATCH_5_CANVAS_GLOSSARY_METADATA} from './keyterm-batch-5-canvas-glossary-source-binding';
import {KEYTERM_BATCH_6_CANVAS_GLOSSARY_ENTRIES, KEYTERM_BATCH_6_CANVAS_GLOSSARY_SOURCE_BINDINGS, KEYTERM_BATCH_6_CANVAS_GLOSSARY_METADATA} from './keyterm-batch-6-canvas-glossary-source-binding';
import {KEYTERM_BATCH_7_CANVAS_GLOSSARY_ENTRIES, KEYTERM_BATCH_7_CANVAS_GLOSSARY_SOURCE_BINDINGS, KEYTERM_BATCH_7_CANVAS_GLOSSARY_METADATA} from './keyterm-batch-7-canvas-glossary-source-binding';
import {KEYTERM_BATCH_8_CANVAS_GLOSSARY_ENTRIES, KEYTERM_BATCH_8_CANVAS_GLOSSARY_SOURCE_BINDINGS, KEYTERM_BATCH_8_CANVAS_GLOSSARY_METADATA} from './keyterm-batch-8-canvas-glossary-source-binding';
import {KEYTERM_BATCH_9_CANVAS_GLOSSARY_ENTRIES, KEYTERM_BATCH_9_CANVAS_GLOSSARY_SOURCE_BINDINGS, KEYTERM_BATCH_9_CANVAS_GLOSSARY_METADATA} from './keyterm-batch-9-canvas-glossary-source-binding';
import {KEYTERM_BATCH_10_CANVAS_GLOSSARY_ENTRIES, KEYTERM_BATCH_10_CANVAS_GLOSSARY_SOURCE_BINDINGS, KEYTERM_BATCH_10_CANVAS_GLOSSARY_METADATA} from './keyterm-batch-10-canvas-glossary-source-binding';
import {KEYTERM_BATCH_11_CANVAS_GLOSSARY_ENTRIES, KEYTERM_BATCH_11_CANVAS_GLOSSARY_SOURCE_BINDINGS, KEYTERM_BATCH_11_CANVAS_GLOSSARY_METADATA} from './keyterm-batch-11-canvas-glossary-source-binding';
import {KEYTERM_BATCH_13_CANVAS_GLOSSARY_ENTRIES, KEYTERM_BATCH_13_CANVAS_GLOSSARY_SOURCE_BINDINGS, KEYTERM_BATCH_13_CANVAS_GLOSSARY_METADATA} from './keyterm-batch-13-canvas-glossary-source-binding';
import {KEYTERM_BATCH_14_CANVAS_GLOSSARY_ENTRIES, KEYTERM_BATCH_14_CANVAS_GLOSSARY_SOURCE_BINDINGS, KEYTERM_BATCH_14_CANVAS_GLOSSARY_METADATA} from './keyterm-batch-14-canvas-glossary-source-binding';
import {KEYTERM_BATCH_15_CANVAS_GLOSSARY_ENTRIES, KEYTERM_BATCH_15_CANVAS_GLOSSARY_SOURCE_BINDINGS, KEYTERM_BATCH_15_CANVAS_GLOSSARY_METADATA} from './keyterm-batch-15-canvas-glossary-source-binding';

import {ALG_L09_P031_CANVAS_GLOSSARY_SOURCE_BINDINGS, ALG_L09_P031_CANVAS_GLOSSARY_METADATA, ALG_L09_P031_CANVAS_GLOSSARY_ENTRIES} from './alg-l09-p031-canvas-glossary-source-binding';

import {ALG_L06_P038_CANVAS_GLOSSARY_SOURCE_BINDINGS, ALG_L06_P038_CANVAS_GLOSSARY_METADATA, ALG_L06_P038_CANVAS_GLOSSARY_ENTRIES} from './alg-l06-p038-canvas-glossary-source-binding';

import {NMS_L02_P052_CANVAS_GLOSSARY_SOURCE_BINDINGS, NMS_L02_P052_CANVAS_GLOSSARY_METADATA, NMS_L02_P052_CANVAS_GLOSSARY_ENTRIES} from './nms-l02-p052-canvas-glossary-source-binding';

import {GEO_L04_P020_CANVAS_GLOSSARY_SOURCE_BINDINGS, GEO_L04_P020_CANVAS_GLOSSARY_METADATA, GEO_L04_P020_CANVAS_GLOSSARY_ENTRIES} from './geo-l04-p020-canvas-glossary-source-binding';

export interface HfrCanvasGlossaryPlacementState {
  readonly firstFrame: number; readonly lastFrameExclusive: number;
  readonly matrix: readonly number[]; readonly ratio: number;
  readonly cx: readonly number[]; readonly name?: string;
}
export interface HfrCanvasGlossaryPlacement {
  readonly depth: number; readonly firstFrame: number; readonly lastFrameExclusive: number;
  readonly matrix: readonly number[]; readonly ratio: number;
  /** Exact source popup _visible writes also set the runtime scriptMoved flag. */
  readonly sourceVisibilityControlled?: true;
  readonly placementId?: string; readonly states?: readonly HfrCanvasGlossaryPlacementState[];
}
/** ALG L1 P037/P039/P040 host-hold model, scoped here to P050: an early control may be held after its exact source callback. */
interface CanvasGlossarySourceClock {
  readonly heldFrame: number;
  readonly earlyPlaying: 'host-hold' | 'authored-stop' | 'held-only';
}
/** Pages whose bindings may carry sourceClock. Owner 8 Dec 2026: P050 only. */
const HFR_CANVAS_GLOSSARY_HOST_HOLD_PAGES: ReadonlySet<string> = new Set(['shared-nms002-l08-p050']);
export interface HfrCanvasGlossarySourceBinding {
  readonly animationId: string; readonly sourceSwfSha256: string; readonly dataSha256: string;
  readonly rootFrame: number; readonly rootFrameCount: number; readonly characterId: number; readonly depth: number;
  readonly frames: number;
  /** The unchanged module progress timeline can be a different authored clip. */
  readonly metadataTimelineId?: number;
  /** Module progress count when it differs from the sprite's own frame count. */
  readonly metadataFrameCount?: number;
  readonly primaryMatrix: readonly number[];
  readonly sourceGlossary: Readonly<{pageKey: string; sourceSha256: string; terms: readonly HfrSourceGlossaryTerm[]}>;
  readonly controls: readonly (HfrSourceGlossaryTerm & HfrCanvasGlossaryPlacement & Readonly<{
    handler: string;
    sourceClock?: CanvasGlossarySourceClock;
    sourceRollover?: Readonly<{handler:string;sourceActionSha256:string}>;
    hitCharacterId: number; hitBounds: Readonly<{xmin: number; xmax: number; ymin: number; ymax: number}>;
    hitRecord: Readonly<{states: number; charId: number; depth: number; m: readonly number[]; cx: readonly number[]}>;
    ancestors?: readonly (HfrCanvasGlossaryPlacement & Readonly<{characterId: number; frames: number}>)[];
  }>)[];
}
export interface HfrCanvasGlossaryControl extends HfrSourceGlossaryTerm {
  readonly liveButton: ButtonObj;
  /** The authored release stops this primary clip, even from a nested popup. */
  readonly sourceTimeline: MovieClip;
  readonly sourceClock?: CanvasGlossarySourceClock;
}
const SOURCE_BINDINGS: Readonly<Record<string, HfrCanvasGlossarySourceBinding>> = {
  ...GEO_L04_P020_CANVAS_GLOSSARY_SOURCE_BINDINGS,
  ...NMS_L02_P052_CANVAS_GLOSSARY_SOURCE_BINDINGS,...ALG_L06_P038_CANVAS_GLOSSARY_SOURCE_BINDINGS,
  ...ALG_L09_P031_CANVAS_GLOSSARY_SOURCE_BINDINGS,
  ...NMS_L02_P013_CANVAS_GLOSSARY_SOURCE_BINDINGS,
  ...GEO3_ENTRY_MAIN_CANVAS_GLOSSARY_SOURCE_BINDINGS,
  ...GEO_L02_P027_CANVAS_GLOSSARY_SOURCE_BINDINGS,
  ...NMS_L07_CANVAS_GLOSSARY_SOURCE_BINDINGS, ...DAT_L03_CANVAS_GLOSSARY_SOURCE_BINDINGS, ...DAT_L05_CANVAS_GLOSSARY_SOURCE_BINDINGS, ...NMH14_CANVAS_GLOSSARY_SOURCE_BINDINGS,
  ...KEYTERM_BATCH_CANVAS_GLOSSARY_SOURCE_BINDINGS, ...KEYTERM_BATCH_2_CANVAS_GLOSSARY_SOURCE_BINDINGS,
  ...KEYTERM_BATCH_3_CANVAS_GLOSSARY_SOURCE_BINDINGS, ...KEYTERM_BATCH_4_CANVAS_GLOSSARY_SOURCE_BINDINGS, ...KEYTERM_BATCH_5_CANVAS_GLOSSARY_SOURCE_BINDINGS, ...KEYTERM_BATCH_6_CANVAS_GLOSSARY_SOURCE_BINDINGS, ...KEYTERM_BATCH_7_CANVAS_GLOSSARY_SOURCE_BINDINGS, ...KEYTERM_BATCH_8_CANVAS_GLOSSARY_SOURCE_BINDINGS, ...KEYTERM_BATCH_9_CANVAS_GLOSSARY_SOURCE_BINDINGS, ...KEYTERM_BATCH_10_CANVAS_GLOSSARY_SOURCE_BINDINGS, ...KEYTERM_BATCH_11_CANVAS_GLOSSARY_SOURCE_BINDINGS, ...KEYTERM_BATCH_13_CANVAS_GLOSSARY_SOURCE_BINDINGS, ...KEYTERM_BATCH_14_CANVAS_GLOSSARY_SOURCE_BINDINGS, ...KEYTERM_BATCH_15_CANVAS_GLOSSARY_SOURCE_BINDINGS,
};
const SOURCE_METADATA = {...GEO_L04_P020_CANVAS_GLOSSARY_METADATA,
  ...NMS_L02_P052_CANVAS_GLOSSARY_METADATA,...ALG_L06_P038_CANVAS_GLOSSARY_METADATA,...ALG_L09_P031_CANVAS_GLOSSARY_METADATA,...GEO_L02_P027_CANVAS_GLOSSARY_METADATA,...NMS_L02_P013_CANVAS_GLOSSARY_METADATA,...GEO3_ENTRY_MAIN_CANVAS_GLOSSARY_METADATA,...NMS_L07_CANVAS_GLOSSARY_METADATA, ...DAT_L03_CANVAS_GLOSSARY_METADATA, ...DAT_L05_CANVAS_GLOSSARY_METADATA, ...NMH14_CANVAS_GLOSSARY_METADATA, ...KEYTERM_BATCH_CANVAS_GLOSSARY_METADATA, ...KEYTERM_BATCH_2_CANVAS_GLOSSARY_METADATA, ...KEYTERM_BATCH_3_CANVAS_GLOSSARY_METADATA, ...KEYTERM_BATCH_4_CANVAS_GLOSSARY_METADATA, ...KEYTERM_BATCH_5_CANVAS_GLOSSARY_METADATA, ...KEYTERM_BATCH_6_CANVAS_GLOSSARY_METADATA, ...KEYTERM_BATCH_7_CANVAS_GLOSSARY_METADATA, ...KEYTERM_BATCH_8_CANVAS_GLOSSARY_METADATA, ...KEYTERM_BATCH_9_CANVAS_GLOSSARY_METADATA, ...KEYTERM_BATCH_10_CANVAS_GLOSSARY_METADATA, ...KEYTERM_BATCH_11_CANVAS_GLOSSARY_METADATA, ...KEYTERM_BATCH_13_CANVAS_GLOSSARY_METADATA, ...KEYTERM_BATCH_14_CANVAS_GLOSSARY_METADATA, ...KEYTERM_BATCH_15_CANVAS_GLOSSARY_METADATA};
const SOURCE_ENTRIES = {...GEO_L04_P020_CANVAS_GLOSSARY_ENTRIES,
  ...NMS_L02_P052_CANVAS_GLOSSARY_ENTRIES,...ALG_L06_P038_CANVAS_GLOSSARY_ENTRIES,...ALG_L09_P031_CANVAS_GLOSSARY_ENTRIES,...GEO_L02_P027_CANVAS_GLOSSARY_ENTRIES,...NMS_L02_P013_CANVAS_GLOSSARY_ENTRIES,...GEO3_ENTRY_MAIN_CANVAS_GLOSSARY_ENTRIES,...NMS_L07_CANVAS_GLOSSARY_ENTRIES, ...DAT_L03_CANVAS_GLOSSARY_ENTRIES, ...DAT_L05_CANVAS_GLOSSARY_ENTRIES, ...NMH14_CANVAS_GLOSSARY_ENTRIES, ...KEYTERM_BATCH_CANVAS_GLOSSARY_ENTRIES, ...KEYTERM_BATCH_2_CANVAS_GLOSSARY_ENTRIES, ...KEYTERM_BATCH_3_CANVAS_GLOSSARY_ENTRIES, ...KEYTERM_BATCH_5_CANVAS_GLOSSARY_ENTRIES, ...KEYTERM_BATCH_6_CANVAS_GLOSSARY_ENTRIES, ...KEYTERM_BATCH_7_CANVAS_GLOSSARY_ENTRIES, ...KEYTERM_BATCH_8_CANVAS_GLOSSARY_ENTRIES, ...KEYTERM_BATCH_9_CANVAS_GLOSSARY_ENTRIES, ...KEYTERM_BATCH_10_CANVAS_GLOSSARY_ENTRIES, ...KEYTERM_BATCH_11_CANVAS_GLOSSARY_ENTRIES, ...KEYTERM_BATCH_13_CANVAS_GLOSSARY_ENTRIES, ...KEYTERM_BATCH_14_CANVAS_GLOSSARY_ENTRIES, ...KEYTERM_BATCH_15_CANVAS_GLOSSARY_ENTRIES};
export function hfrCanvasGlossaryEntries(key: string) {
  const existing=Object.hasOwn(SOURCE_ENTRIES,key)?SOURCE_ENTRIES[key as keyof typeof SOURCE_ENTRIES]:undefined;
  const html=hfrSourceHtmlGlossaryEntries(key);if(!html)return existing;
  const entries=html.map(({id,sourceKeyAttribute,labels,definitions,source})=>({id,sourceKeyAttribute,labels,definitions,source}));
  const existingIds=new Set<string>((existing??[]).map(entry=>entry.id));
  return [...(existing??[]),...entries.filter(entry=>!existingIds.has(entry.id))];
}

const sameNumbers = (actual: readonly number[] | undefined, expected: readonly number[]): boolean =>
  Array.isArray(actual) && actual.length === expected.length && actual.every((value, i) => value === expected[i]);
const sameMatrix = (actual: Matrix, expected: readonly number[]): boolean =>
  sameNumbers([actual.a, actual.b, actual.c, actual.d, actual.tx, actual.ty], expected);
const sameTerm = (actual: HfrSourceGlossaryTerm, expected: HfrSourceGlossaryTerm): boolean =>
  actual.sourceButtonCharacterId === expected.sourceButtonCharacterId && actual.sourceButtonTagSha256 === expected.sourceButtonTagSha256 &&
  actual.sourceActionSha256 === expected.sourceActionSha256 && actual.sourceKeyAttribute === expected.sourceKeyAttribute &&
  actual.dictionaryEntryId === expected.dictionaryEntryId;

/** Bind only the calibrated retained source; never mutate a generated module's metadata. */
export function hfrCanvasGlossaryBinding(meta: Readonly<Partial<HfrPageMeta>>) {
  const key=meta.key, binding=key ? SOURCE_BINDINGS[key] : undefined;
  if (!binding) return undefined;
  const expected=SOURCE_METADATA[key!];
  for (const field of ['key','lessonKey','sourceSha256','compiler','sourceRootFrameCount','progressTimeline','progressFrameCount','completionMode','hasSpanishNarration'] as const) {
    if (meta[field]!==expected[field]) throw new Error('HFR_CANVAS_GLOSSARY_METADATA_MISMATCH:'+field);
  }
  if (!meta.stage || !expected.stage || !(['width','height','fps'] as const).every(field=>meta.stage![field]===expected.stage![field]))
    throw new Error('HFR_CANVAS_GLOSSARY_STAGE_MISMATCH');
  const own=meta.sourceGlossary;
  if (own && (own.pageKey!==binding.animationId || own.sourceSha256!==binding.sourceSwfSha256 ||
      own.terms.length!==binding.sourceGlossary.terms.length || !own.terms.every((term,i)=>sameTerm(term,binding.sourceGlossary.terms[i]))))
    throw new Error('HFR_CANVAS_GLOSSARY_CONFLICT');
  return binding;
}

/** The seven dual-condition controls and their early companions share one exact pointer policy. */
export function requiresTrustedHfrP027Glossary(
  animationId: string | undefined, sourceSha256: string | undefined, dataSha256: string | null,
): boolean {
  if (animationId !== 'shared-geo001-l02-p027') return false;
  const binding = GEO_L02_P027_CANVAS_GLOSSARY_SOURCE_BINDINGS[animationId];
  return Boolean(binding && sourceSha256 === binding.sourceSwfSha256 && dataSha256 === binding.dataSha256);
}

export function withHfrCanvasGlossary(meta: HfrPageMeta): HfrPageMeta {
  const binding=hfrCanvasGlossaryBinding(meta);
  return binding ? {...meta,sourceGlossary:binding.sourceGlossary} : meta;
}

/** The caller owns the current renderer/session/visibility check. A non-null
 * result describes the present source button only; it does not execute source
 * actions, advance clocks, synthesize a keyboard event, or open the host. */
export function resolveHfrCanvasGlossaryControl(
  meta: HfrPageMeta, runtime: Runtime, button: DisplayObject,
  point: readonly [number, number] | null, validatedDataSha256: string | null,
): HfrCanvasGlossaryControl | null {
  const binding = SOURCE_BINDINGS[meta.key], glossary = meta.sourceGlossary;
  if (!binding || !glossary || validatedDataSha256 !== binding.dataSha256 ||
      meta.key !== binding.animationId || meta.sourceSha256 !== binding.sourceSwfSha256 ||
      runtime.page.placement.animationId !== binding.animationId || runtime.page.source.sha256 !== binding.sourceSwfSha256 ||
      meta.progressTimeline !== (binding.metadataTimelineId ?? binding.characterId) ||
      (meta.progressFrameCount !== binding.frames && meta.progressFrameCount !== binding.metadataFrameCount) ||
      meta.sourceRootFrameCount !== binding.rootFrameCount || runtime.page.stage.fps !== 12 ||
      glossary.pageKey !== binding.animationId || glossary.sourceSha256 !== binding.sourceSwfSha256 ||
      glossary.terms.length !== binding.sourceGlossary.terms.length ||
      !glossary.terms.every((term, i) => sameTerm(term, binding.sourceGlossary.terms[i])) ||
      point === null || point.length !== 2 || !point.every(Number.isFinite) ||
      point[0] < 0 || point[1] < 0 || point[0] > runtime.page.stage.width || point[1] > runtime.page.stage.height ||
      !(button instanceof ButtonObj) || button.rt !== runtime || button.removed || button.scriptMoved || button.clipDepth !== 0 ||
      !runtime.allObjects().includes(button) || !runtime.isClickable(button)) return null;
  const main = runtime.page_.children.get(binding.depth);
  if (!(main instanceof MovieClip) || main.rt !== runtime || main.removed || main.scriptMoved || main.clipDepth !== 0 ||
      main.parentClip !== runtime.page_ || main.charId !== binding.characterId || main.def !== runtime.page.dictionary[binding.characterId] ||
      main.depth !== binding.depth || main.name.toLowerCase() !== 'animation' || main.ratio !== 5 || main.totalFrames !== binding.frames ||
      !sameMatrix(main.m, binding.primaryMatrix) || !sameNumbers(main.cx, [256, 256, 256, 256, 0, 0, 0, 0]) ||
      runtime.page_.def !== runtime.page.root || runtime.page.root.frameCount !== binding.rootFrameCount ||
      runtime.page.root.labels.begin !== binding.rootFrame || runtime.page_.frame !== binding.rootFrame || runtime.page_.playing) return null;
  const isP027 = requiresTrustedHfrP027Glossary(meta.key, meta.sourceSha256, validatedDataSha256);
  // The source places these seven early controls transparent and reaches full alpha at f6.
  if (isP027 && main.frame < 6) return null;
  for (const control of binding.controls) {
    if (control.sourceButtonCharacterId !== button.charId) continue;
    if (control.sourceClock && (!HFR_CANVAS_GLOSSARY_HOST_HOLD_PAGES.has(binding.animationId) || (main.playing &&
        (control.sourceClock.earlyPlaying === 'held-only' || main.frame >= control.sourceClock.heldFrame)))) continue;
    let parent: MovieClip = main, matched = true;
    for (const ancestor of control.ancestors ?? []) {
      const original = parent.children.get(ancestor.depth);
      // Each authored Help release swaps its popup with its own empty marker.
      const p046Help = meta.key === 'shared-nms002-l02-p046' && parent === main &&
        ancestor.characterId === 30 && ancestor.depth === 77 &&
        ancestor.placementId === 'sprite-205/depth-77/generation-1' &&
        [27, 28, 29].includes(control.sourceButtonCharacterId);
      const p052Help = meta.key === 'shared-nms002-l02-p052' && parent === main && main.frame === 115 &&
        ancestor.characterId === 345 && ancestor.depth === 61 &&
        ancestor.placementId === 'sprite-350/depth-61/generation-1' &&
        [342, 343].includes(control.sourceButtonCharacterId);
      const helpSwapped = (p046Help || p052Help) &&
        original instanceof MovieClip && original.rt === runtime && original.parentClip === parent &&
        !original.removed && original.depth === ancestor.depth && original.charId === -1 &&
        original.name === 'Mc_SwapDepth' && original.frame === 1 && original.totalFrames === 1 &&
        original.children.size === 0;
      const liveDepth = helpSwapped ? DYNAMIC_DEPTH + (p052Help ? 9001 : 5001) : ancestor.depth;
      // P030's Mc_Popup (#50) swaps with its own empty DEPTH_MC at f1.
      // Keep the authored placement checks for the four source popup terms.
      const roundingPopupSwapped = meta.key === 'shared-nms002-l10-p030' && parent === main && main.frame === 181 &&
        ancestor.characterId === 50 && ancestor.depth === 121 &&
        ancestor.placementId === 'sprite-151/depth-121/generation-1' &&
        [11, 13, 38, 39].includes(control.sourceButtonCharacterId) &&
        original instanceof MovieClip && original.rt === runtime && original.parentClip === parent &&
        !original.removed && !original.scriptMoved && original.clipDepth === 0 && original.depth === 121 && original.charId === -1 &&
        original.name === 'DEPTH_MC' && original.sourceNameOrigin === 'constructor' &&
        original.frame === 1 && original.totalFrames === 1 && original.children.size === 0;
      let controlParentDepth = roundingPopupSwapped ? DYNAMIC_DEPTH + 7000 : liveDepth;
      if (meta.key === 'shared-nms002-l03-p031' && parent === main && main.frame === 795 && !main.playing) {
        // The original Repeat and Need More Help buttons swap their f795 popup
        // with a new Mc_Swap, leaving that empty clip at the popup's previous depth.
        const repeatPopup = ancestor.characterId === 174 && ancestor.depth === 107 &&
          ancestor.placementId === 'sprite-191/depth-107/generation-1';
        const helpPopup = ancestor.characterId === 46 && ancestor.depth === 65 &&
          ancestor.placementId === 'sprite-191/depth-65/generation-5';
        if (repeatPopup || helpPopup) {
          const returnDepth = repeatPopup ? 65 : DYNAMIC_DEPTH + 700000;
          const marker = main.children.get(returnDepth);
          const popup = main.children.get(DYNAMIC_DEPTH + 900002);
          if (!(marker instanceof MovieClip) || marker.rt !== runtime || marker.parentClip !== main ||
              marker.removed || marker.scriptMoved || marker.clipDepth !== 0 || marker.depth !== returnDepth ||
              marker.charId !== -1 || marker.name !== 'Mc_Swap' || marker.sourceNameOrigin !== 'constructor' ||
              marker.frame !== 1 || marker.totalFrames !== 1 || marker.children.size !== 0 ||
              !(popup instanceof MovieClip) || popup.sourceNameOrigin !== 'timeline' ||
              !popup.ancestorsVisible()) {matched = false; break;}
          controlParentDepth = DYNAMIC_DEPTH + 900002;
        }
      }
      const child = parent.children.get(controlParentDepth);
      if (!(child instanceof MovieClip) || child.charId !== ancestor.characterId || child.totalFrames !== ancestor.frames ||
          !matchesPlacement(runtime, child, parent, ancestor, controlParentDepth)) {matched = false; break;}
      parent = child;
    }
    if (!matched || !matchesPlacement(runtime, button, parent, control)) continue;
    const conditions = button.def.conds, records = button.def.records, expected = control.hitRecord;
    if (!Array.isArray(conditions)) continue;
    const rollover = isP027 ? control.sourceRollover : undefined;
    const release = conditions[rollover ? 1 : 0];
    if (conditions.length !== (rollover ? 2 : 1) || release?.b0 !== 8 || release.b1 !== 0 ||
        release.script !== control.handler ||
        (rollover && (conditions[0].b0 !== 1 || conditions[0].b1 !== 0 || conditions[0].script !== rollover.handler)) ||
        !Array.isArray(records) || records.length !== 1 ||
        records[0].states !== expected.states || records[0].charId !== expected.charId || records[0].depth !== expected.depth ||
        !sameNumbers(records[0].m, expected.m) || !sameNumbers(records[0].cx, expected.cx)) continue;
    const hit = runtime.page.dictionary[control.hitCharacterId];
    if (hit?.kind !== 'shape' || !hit.bounds ||
        !(['xmin', 'xmax', 'ymin', 'ymax'] as const).every(key => hit.bounds[key] === control.hitBounds[key]) ||
        runtime.topClickableAt(...point) !== button) continue;
    return {...control, liveButton: button, sourceTimeline: main};
  }
  return null;
}

/** Hold the still-current playing clip only after its exact source callback (P050 only). */
export function holdHfrPlayingCanvasGlossary(
  meta: HfrPageMeta, runtime: Runtime, control: HfrCanvasGlossaryControl,
  point: readonly [number, number] | null, validatedDataSha256: string | null,
  before: Readonly<{frame: number; tick: number; hostCalls: number}>,
): boolean {
  if (!HFR_CANVAS_GLOSSARY_HOST_HOLD_PAGES.has(meta.key)) return false;
  const current = resolveHfrCanvasGlossaryControl(meta, runtime, control.liveButton, point, validatedDataSha256);
  const clip = control.sourceTimeline, callback = runtime.hostLog[before.hostCalls];
  if (!current || !sameTerm(current, control) || current.sourceTimeline !== clip ||
      current.sourceClock?.earlyPlaying !== 'host-hold' || !clip.playing || clip.frame >= current.sourceClock.heldFrame ||
      clip.frame !== before.frame || runtime.tickCount !== before.tick || runtime.hostLog.length !== before.hostCalls + 1 ||
      !callback || callback.length !== 2 || callback[0] !== before.tick || callback[1] !== 'shell.DoHyperLinks') return false;
  clip.stopCmd();
  return true;
}

function matchesPlacement(
  runtime: Runtime, object: DisplayObject, parent: MovieClip, binding: HfrCanvasGlossaryPlacement,
  liveDepth = binding.depth,
): boolean {
  if (object.rt !== runtime || object.removed || object.scriptMoved !== Boolean(binding.sourceVisibilityControlled) || object.clipDepth !== 0 ||
      object.parentClip !== parent || parent.children.get(liveDepth) !== object || object.depth !== liveDepth ||
      object.def !== runtime.page.dictionary[object.charId] ||
      parent.frame < binding.firstFrame || parent.frame >= binding.lastFrameExclusive) return false;
  const state = binding.states?.find(value => parent.frame >= value.firstFrame && parent.frame < value.lastFrameExclusive);
  if (binding.states && !state) return false;
  return object.ratio === (state?.ratio ?? binding.ratio) && sameMatrix(object.m, state?.matrix ?? binding.matrix) &&
    sameNumbers(object.cx, state?.cx ?? [256, 256, 256, 256, 0, 0, 0, 0]) &&
    (state?.name === undefined || object.name === state.name);
}

// Exact source HTML links share the existing Canvas glossary consumer. These
// are TextField subtargets, never generated or synthetic ButtonObj instances.
const NMS8_SOURCE_HTML_PROFILES = [
  {
    "animationId": "shared-nms002-l08-p009",
    "sourceSha256": "4151fb68034ad01750406d6ea7888cd414d6de4aa4b287e78eb0333b7dab8ecd",
    "dataSha256": "2f1ca2d136f8247fc8f029c7ee02a5f6bcf28b3f2f4dcaee0eaf3524ae2fb481",
    "sourceBytes": 788667,
    "main": {
      "name": "animation",
      "characterId": 207,
      "depth": 4,
      "matrix": [
        1,
        0,
        0,
        1,
        8248,
        5666
      ],
      "frameCount": 83,
      "questionFrame": 39
    },
    "wrong": [
      {
        "name": "Mc_Wrong_Feed1",
        "kind": "wrong",
        "characterId": 79,
        "depth": 49,
        "matrix": [
          1,
          0,
          0,
          1,
          -221,
          -242
        ],
        "frameCount": 30,
        "holdFrame": 22,
        "popup": {
          "op": "place",
          "depth": 4,
          "charId": 41,
          "m": [
            0.99817,
            0.00052,
            -0.00053,
            0.99799,
            -92,
            -1964
          ],
          "cx": [
            256,
            256,
            256,
            256,
            0,
            0,
            0,
            0
          ],
          "ratio": 15,
          "name": "Mc_Feed_Popup",
          "move": true
        }
      },
      {
        "name": "Mc_Wrong_Feed2",
        "kind": "wrong",
        "characterId": 67,
        "depth": 40,
        "matrix": [
          1,
          0,
          0,
          1,
          -221,
          -456
        ],
        "frameCount": 30,
        "holdFrame": 22,
        "popup": {
          "op": "place",
          "depth": 8,
          "charId": 41,
          "m": [
            0.99817,
            0.00052,
            -0.00053,
            0.99799,
            -92,
            -1124
          ],
          "cx": [
            256,
            256,
            256,
            256,
            0,
            0,
            0,
            0
          ],
          "ratio": 15,
          "name": "Mc_Feed_Popup",
          "move": true
        }
      },
      {
        "name": "Mc_Wrong_Feed3",
        "kind": "wrong",
        "characterId": 56,
        "depth": 27,
        "matrix": [
          1.0441,
          0,
          0,
          1.0441,
          -226,
          -508
        ],
        "frameCount": 30,
        "holdFrame": 22,
        "popup": {
          "op": "place",
          "depth": 12,
          "charId": 41,
          "m": [
            0.99817,
            0.00052,
            -0.00053,
            0.99799,
            -92,
            -2048
          ],
          "cx": [
            256,
            256,
            256,
            256,
            0,
            0,
            0,
            0
          ],
          "ratio": 15,
          "name": "Mc_Feed_Popup",
          "move": true
        }
      }
    ],
    "popupId": 41,
    "fieldId": 40,
    "fieldDepth": 10,
    "fieldMatrix": [
      1,
      0,
      0,
      1,
      -2004,
      -498
    ],
    "html": "A <A HREF='asfunction:DoHyperLinksTemp,Power'><FONT COLOR='#0000CC'><U><B>power</B></U></FONT></A> is the small number above and to the right of a <A HREF='asfunction:DoHyperLinksTemp,Base'><FONT COLOR='#0000CC'><U><B>base</B></U></FONT></A> number that <A HREF='asfunction:DoHyperLinksTemp,show'><FONT COLOR='#0000CC'><U><B>shows</B></U></FONT></A> the number of <A HREF='asfunction:DoHyperLinksTemp,Time'><FONT COLOR='#0000CC'><U><B>times</B></U></FONT></A> the base number is multiplied by itself. Try again.",
    "htmlSha256": "291a2d3a728bb7e37da90b4c8f2c0ed4b77096fb3cdad0da9606d3f14af575ae",
    "functionBodySha256": "c11ea89886fb83245c845fd92648011ace718b99975123b84d635811265f2635",
    "functionBody": [
      150,
      2,
      0,
      8,
      0,
      28,
      150,
      4,
      0,
      8,
      1,
      8,
      2,
      28,
      79,
      150,
      11,
      0,
      6,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      8,
      3,
      28,
      150,
      2,
      0,
      8,
      4,
      82,
      23,
      150,
      11,
      0,
      6,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      8,
      3,
      28,
      150,
      2,
      0,
      8,
      5,
      78,
      150,
      2,
      0,
      8,
      6,
      78,
      150,
      2,
      0,
      8,
      7,
      82,
      23
    ],
    "functionAction": "sprite41_frame1"
  },
  {
    "animationId": "shared-nms002-l08-p010",
    "sourceSha256": "f0addb42662bc30808eb3f457f826b71d865f204295fc42c57bb0e4cb9156edd",
    "dataSha256": "c2a305831f92a30d5c6cbf84b3f1214cf4761265b9272aa6ad6e0486dcc1cf45",
    "sourceBytes": 139838,
    "main": {
      "name": "animation",
      "characterId": 193,
      "depth": 4,
      "matrix": [
        1,
        0,
        0,
        1,
        8248,
        5666
      ],
      "frameCount": 79,
      "questionFrame": 37
    },
    "wrong": [
      {
        "name": "Mc_Wrong_Feed1",
        "kind": "wrong",
        "characterId": 73,
        "depth": 26,
        "matrix": [
          1,
          0,
          0,
          1,
          -209,
          -434
        ],
        "frameCount": 30,
        "holdFrame": 22,
        "popup": {
          "op": "place",
          "depth": 9,
          "charId": 39,
          "m": [
            0.99817,
            0.00052,
            -0.00053,
            0.99799,
            -92,
            -2364
          ],
          "cx": [
            256,
            256,
            256,
            256,
            0,
            0,
            0,
            0
          ],
          "ratio": 15,
          "name": "Mc_Feed_Popup",
          "move": true
        }
      },
      {
        "name": "Mc_Wrong_Feed2",
        "kind": "wrong",
        "characterId": 103,
        "depth": 42,
        "matrix": [
          1,
          0,
          0,
          1,
          -221,
          -242
        ],
        "frameCount": 30,
        "holdFrame": 22,
        "popup": {
          "op": "place",
          "depth": 4,
          "charId": 39,
          "m": [
            0.99817,
            0.00052,
            -0.00053,
            0.99799,
            -92,
            -1964
          ],
          "cx": [
            256,
            256,
            256,
            256,
            0,
            0,
            0,
            0
          ],
          "ratio": 15,
          "name": "Mc_Feed_Popup",
          "move": true
        }
      },
      {
        "name": "Mc_Wrong_Feed3",
        "kind": "wrong",
        "characterId": 43,
        "depth": 15,
        "matrix": [
          1,
          0,
          0,
          1,
          -221,
          -56
        ],
        "frameCount": 30,
        "holdFrame": 22,
        "popup": {
          "op": "place",
          "depth": 10,
          "charId": 39,
          "m": [
            0.99817,
            0.00052,
            -0.00053,
            0.99799,
            -92,
            -2324
          ],
          "cx": [
            256,
            256,
            256,
            256,
            0,
            0,
            0,
            0
          ],
          "ratio": 15,
          "name": "Mc_Feed_Popup",
          "move": true
        }
      }
    ],
    "popupId": 39,
    "fieldId": 38,
    "fieldDepth": 10,
    "fieldMatrix": [
      1,
      0,
      0,
      1,
      -2004,
      -498
    ],
    "html": "A <A HREF='asfunction:DoHyperLinksTemp,Power'><FONT COLOR='#0000CC'><U><B>power</B></U></FONT></A> is the small number above and to the right of a <A HREF='asfunction:DoHyperLinksTemp,Base'><FONT COLOR='#0000CC'><U><B>base</B></U></FONT></A> number that <A HREF='asfunction:DoHyperLinksTemp,show'><FONT COLOR='#0000CC'><U><B>shows</B></U></FONT></A> the number of <A HREF='asfunction:DoHyperLinksTemp,Time'><FONT COLOR='#0000CC'><U><B>times</B></U></FONT></A>the base number is multiplied by itself. Try again.",
    "htmlSha256": "17c46018c071f245901dc8bdf31cf25a617103f8b774a9c7ea22588422460c9c",
    "functionBodySha256": "c11ea89886fb83245c845fd92648011ace718b99975123b84d635811265f2635",
    "functionBody": [
      150,
      2,
      0,
      8,
      0,
      28,
      150,
      4,
      0,
      8,
      1,
      8,
      2,
      28,
      79,
      150,
      11,
      0,
      6,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      8,
      3,
      28,
      150,
      2,
      0,
      8,
      4,
      82,
      23,
      150,
      11,
      0,
      6,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      8,
      3,
      28,
      150,
      2,
      0,
      8,
      5,
      78,
      150,
      2,
      0,
      8,
      6,
      78,
      150,
      2,
      0,
      8,
      7,
      82,
      23
    ],
    "functionAction": "sprite39_frame1"
  }
] as const;
const NMS8_SOURCE_HTML_TERMS = [
  {
    "authoredTerm": "Power",
    "dictionarySourceKey": "Power",
    "dictionaryEntryId": "power",
    "alias": "exact",
    "sourceFunctionArgumentMustRemain": "Power",
    "entry": {
      "id": "power",
      "sourceKeyAttribute": "Power",
      "labels": {
        "en": "Power",
        "es": "Potencia"
      },
      "definitions": {
        "en": "The small number above and to the right of a base number that shows the number of times the base number is multiplied by itself. It is also called an exponent. For example: 4³, 3 is the power or exponent. It means 4 to the 3rd power; 4 x 4 x 4.",
        "es": "Es el número, pequeñito, arriba y a la derecha de otro número, llamado base, que muestra la cantidad de veces que este número base es multiplicado por sí mismo. También se le llama exponente. Por ejemplo: 4³, 3 es la potencia o exponente y significa 4 a la tercera potencia, o 4 x 4 x 4."
      },
      "source": {
        "en": {
          "assetId": "G678L1KTE01.xml",
          "path": "HELP_KEYTERMS/KT/XML/L1KTE01.xml",
          "sha256": "14d454f4c1c1a6f0939fb80b454fd3e22890eabb4a730c6bfa7efa1d9a2e5e5b"
        },
        "es": {
          "assetId": "G678L1KTS01.xml",
          "path": "HELP_KEYTERMS/KT/XML/L1KTS01.xml",
          "sha256": "3b437b42e75536fa8b4f110325e366c27fbe10a871439d4797650cda4238b407"
        }
      },
      "sourceEntrySha256": {
        "en": "e6a40caf97a2f43efeca2e5d3a91def060d7df1d0fd8e8a0445bbf8964476a8a",
        "es": "e3eab55acfe5816c4b59bce6b2bdb8bd26ea2d15ab7c6ca0243a471de21f3a22"
      },
      "extractionLfNormalizedEntrySha256": {
        "en": "e6a40caf97a2f43efeca2e5d3a91def060d7df1d0fd8e8a0445bbf8964476a8a",
        "es": "e3eab55acfe5816c4b59bce6b2bdb8bd26ea2d15ab7c6ca0243a471de21f3a22"
      }
    }
  },
  {
    "authoredTerm": "Base",
    "dictionarySourceKey": "Base",
    "dictionaryEntryId": "base",
    "alias": "exact",
    "sourceFunctionArgumentMustRemain": "Base",
    "entry": {
      "id": "base",
      "sourceKeyAttribute": "Base",
      "labels": {
        "en": "Base",
        "es": "Base"
      },
      "definitions": {
        "en": "(1) The bottom face of a solid figure like a pyramid or cone. Also one of two parallel faces of a prism or cylinder. (2) Base is the number or expressions used as a repeated factor. For example: 4² = 4 x 4.",
        "es": "(1) La cara de abajo de un cuerpo geométrico como una pirámide o un cono. También una de dos caras paralelas de un prisma o cilindro. (2) Base es el número o expresión que se usa como un factor repetido n cantidad de veces. Por ejemplo: en 4², el 4 es la base y se multiplica 4 x 4."
      },
      "source": {
        "en": {
          "assetId": "G678L1KTE01.xml",
          "path": "HELP_KEYTERMS/KT/XML/L1KTE01.xml",
          "sha256": "14d454f4c1c1a6f0939fb80b454fd3e22890eabb4a730c6bfa7efa1d9a2e5e5b"
        },
        "es": {
          "assetId": "G678L1KTS01.xml",
          "path": "HELP_KEYTERMS/KT/XML/L1KTS01.xml",
          "sha256": "3b437b42e75536fa8b4f110325e366c27fbe10a871439d4797650cda4238b407"
        }
      },
      "sourceEntrySha256": {
        "en": "22c8a09571924c1de56656fe93636fd6ab5f5014bf712fdc01ec24251c11ec95",
        "es": "0a32f8e429aa73051f9461ffd0fd7689d8dd917ef0c03c1155612df9e9bd3afd"
      },
      "extractionLfNormalizedEntrySha256": {
        "en": "22c8a09571924c1de56656fe93636fd6ab5f5014bf712fdc01ec24251c11ec95",
        "es": "0a32f8e429aa73051f9461ffd0fd7689d8dd917ef0c03c1155612df9e9bd3afd"
      }
    }
  },
  {
    "authoredTerm": "show",
    "dictionarySourceKey": "Show",
    "dictionaryEntryId": "show",
    "alias": "unique-casefold-in-both-source-XMLs",
    "sourceFunctionArgumentMustRemain": "show",
    "entry": {
      "id": "show",
      "sourceKeyAttribute": "Show",
      "labels": {
        "en": "Show",
        "es": "Mostrar"
      },
      "definitions": {
        "en": "To show means to be visible or to be displayed or seen.",
        "es": "Mostrar significa enseñar o ser visto."
      },
      "source": {
        "en": {
          "assetId": "G678L1KTE01.xml",
          "path": "HELP_KEYTERMS/KT/XML/L1KTE01.xml",
          "sha256": "14d454f4c1c1a6f0939fb80b454fd3e22890eabb4a730c6bfa7efa1d9a2e5e5b"
        },
        "es": {
          "assetId": "G678L1KTS01.xml",
          "path": "HELP_KEYTERMS/KT/XML/L1KTS01.xml",
          "sha256": "3b437b42e75536fa8b4f110325e366c27fbe10a871439d4797650cda4238b407"
        }
      },
      "sourceEntrySha256": {
        "en": "3a4c7ec62088505464799a5dcb47e6b26ca57c4adbae506afb3bb0b978f95722",
        "es": "4d4d46c9c82d7e89c5bc421804439e8c82b01483dce5d01af14696d155f5eb25"
      },
      "extractionLfNormalizedEntrySha256": {
        "en": "3a4c7ec62088505464799a5dcb47e6b26ca57c4adbae506afb3bb0b978f95722",
        "es": "4d4d46c9c82d7e89c5bc421804439e8c82b01483dce5d01af14696d155f5eb25"
      }
    }
  },
  {
    "authoredTerm": "Time",
    "dictionarySourceKey": "Time",
    "dictionaryEntryId": "time",
    "alias": "exact",
    "sourceFunctionArgumentMustRemain": "Time",
    "entry": {
      "id": "time",
      "sourceKeyAttribute": "Time",
      "labels": {
        "en": "Time",
        "es": "Tiempo"
      },
      "definitions": {
        "en": "Time is an interval from present to future to past; the interval between two events; or the measurement of the duration of an event. Time is measured in seconds, minutes, hours, days, weeks, months, and years. Time can be measured with a clock.",
        "es": "El tiempo es un intervalo entre el presente, el futuro y el pasado. Un intervalo entre dos eventos, o la medida de la duración de un evento. El tiempo se mide en segundos, minutos, horas, días, semanas, meses y años. El tiempo puede ser medido con un reloj."
      },
      "source": {
        "en": {
          "assetId": "G678L1KTE01.xml",
          "path": "HELP_KEYTERMS/KT/XML/L1KTE01.xml",
          "sha256": "14d454f4c1c1a6f0939fb80b454fd3e22890eabb4a730c6bfa7efa1d9a2e5e5b"
        },
        "es": {
          "assetId": "G678L1KTS01.xml",
          "path": "HELP_KEYTERMS/KT/XML/L1KTS01.xml",
          "sha256": "3b437b42e75536fa8b4f110325e366c27fbe10a871439d4797650cda4238b407"
        }
      },
      "sourceEntrySha256": {
        "en": "8c8f81ed1c6f40559378d069d4b85973034ece6eac3b85264331e06e2b8bfab2",
        "es": "e8096e1bbc359f3517c50ffaad2a3efa42bbe2e8e69ee59da14c0bc0ff91c14a"
      },
      "extractionLfNormalizedEntrySha256": {
        "en": "8c8f81ed1c6f40559378d069d4b85973034ece6eac3b85264331e06e2b8bfab2",
        "es": "e8096e1bbc359f3517c50ffaad2a3efa42bbe2e8e69ee59da14c0bc0ff91c14a"
      }
    }
  }
] as const;
export type HfrSourceHtmlGlossaryEntry = (typeof NMS8_SOURCE_HTML_TERMS)[number]['entry'];
export interface HfrSourceHtmlGlossaryControl {
  readonly kind:'source-html-text-link';
  readonly animationId:string;readonly sourceSha256:string;readonly dataSha256:string;
  readonly field:TextFieldObj;readonly popup:MovieClip;readonly sourceTimeline:MovieClip;
  readonly authoredTerm:string;readonly entry:HfrSourceHtmlGlossaryEntry;
  readonly htmlSha256:string;readonly functionBodySha256:string;readonly functionAction:string;
  readonly logicalPath:string;readonly ownerId:string;readonly tick:number;readonly linkIndex:number;
}
type HtmlOptions=Readonly<{validatedDataSha256:string;ownerId:string;isCurrent:()=>boolean}>;
type HtmlHeld={renderer:Renderer;geometry:HfrSourceTextLinkGeometry;options:HtmlOptions;callback:ASFunction;wrong:MovieClip};
const htmlControls=new WeakMap<HfrSourceHtmlGlossaryControl,HtmlHeld>();
const htmlInvocations=new WeakSet<HfrSourceHtmlGlossaryControl>();
const storedSlot=(runtime:Runtime,object:Runtime['Global']|MovieClip,name:string)=>{
  const slot=object.props.get(runtime.ci?name.toLowerCase():name);
  return slot?.getter||slot?.setter?null:{present:Boolean(slot),value:slot?.v};
};
function currentHtmlCallback(runtime:Runtime,popup:MovieClip,profile:(typeof NMS8_SOURCE_HTML_PROFILES)[number]):ASFunction|null {
  const slot=storedSlot(runtime,popup,'DoHyperLinksTemp'),fn=slot?.value;
  if(!slot?.present||!(fn instanceof ASFunction)||fn.rt!==runtime||fn.target!==popup||fn.name!=='DoHyperLinksTemp'||fn.version!==6||fn.params.length!==1||fn.params[0].name!=='strKeyTermVar')return null;
  if(fn.body){if(fn.body.length!==profile.functionBody.length||!profile.functionBody.every((b,i)=>fn.body![i]===b))return null;}
  else if(typeof fn.compiled!=='function')return null;
  return fn;
}
/** Pure dictionary projection; old source-button records keep their identity. */
export function hfrSourceHtmlGlossaryEntries(key:string):readonly HfrSourceHtmlGlossaryEntry[]|undefined {
  return NMS8_SOURCE_HTML_PROFILES.some(p=>p.animationId===key)?NMS8_SOURCE_HTML_TERMS.map(t=>t.entry):undefined;
}
/** Bind the existing renderer capability only to these exact current sources. */
export function attachHfrSourceHtmlGlossaryRenderer(meta:HfrPageMeta,runtime:Runtime,renderer:Renderer,options:HtmlOptions):boolean {
  const profile=NMS8_SOURCE_HTML_PROFILES.find(p=>p.animationId===meta.key&&p.sourceSha256===meta.sourceSha256&&p.dataSha256===options.validatedDataSha256);
  if(!profile||!options.isCurrent()||runtime.page.placement.animationId!==profile.animationId||runtime.page.source.sha256!==profile.sourceSha256)return false;
  renderer.sourceHtmlLinkCapture=(actual,field)=>actual===runtime&&options.isCurrent()&&field.rt===runtime&&field.charId===profile.fieldId&&field.name==='txtFeed'&&field.htmlValue===profile.html;
  return true;
}
export function resolveHfrSourceHtmlGlossaryControls(meta:HfrPageMeta,runtime:Runtime,renderer:Renderer,options:HtmlOptions):readonly HfrSourceHtmlGlossaryControl[] {
  if(!options.isCurrent()||!options.ownerId||options.ownerId.length>256||renderer.rt!==runtime)return [];
  const profile=NMS8_SOURCE_HTML_PROFILES.find(p=>p.animationId===meta.key&&p.sourceSha256===meta.sourceSha256&&p.dataSha256===options.validatedDataSha256);
  if(!profile||runtime.page.placement.animationId!==profile.animationId||runtime.page.source.sha256!==profile.sourceSha256||runtime.page.source.bytes!==profile.sourceBytes||runtime.page.source.swfVersion!==6||runtime.page.stage.width!==800||runtime.page.stage.height!==600||runtime.page.stage.fps!==12)return [];
  const main=runtime.page_.children.get(profile.main.depth),section=storedSlot(runtime,runtime.Global,'quizSection'),count=storedSlot(runtime,runtime.Global,'quizTryCount');
  if(!(main instanceof MovieClip)||main.rt!==runtime||main.removed||main.charId!==profile.main.characterId||main.name!=='animation'||main.totalFrames!==profile.main.frameCount||main.def!==runtime.page.dictionary[main.charId]||main.frame!==profile.main.questionFrame||main.playing||section?.value!==true||!count?.present||typeof count.value!=='number'||!Number.isFinite(count.value))return [];
  const fields=runtime.allObjects().filter((o):o is TextFieldObj=>o instanceof TextFieldObj&&o.charId===profile.fieldId&&o.depth===profile.fieldDepth&&o.name==='txtFeed'&&!o.removed&&o.ancestorsVisible());
  const result:HfrSourceHtmlGlossaryControl[]=[];
  for(const field of fields){
    const popup=field.parentClip,wrong=popup?.parentClip;
    if(!(popup instanceof MovieClip)||!(wrong instanceof MovieClip)||wrong.parentClip!==main||popup.name!=='Mc_Feed_Popup'||popup.charId!==profile.popupId||popup.def!==runtime.page.dictionary[profile.popupId]||popup.frame!==1||field.def!==runtime.page.dictionary[profile.fieldId]||!field.html||field.htmlValue!==profile.html||field.scriptMoved)return [];
    const branch=profile.wrong.find(w=>w.characterId===wrong.charId&&w.depth===wrong.depth&&w.name===wrong.name);
    if(!branch||wrong.frame!==branch.holdFrame||wrong.playing||wrong.def!==runtime.page.dictionary[wrong.charId]||popup.depth!==branch.popup.depth||popup.removed)return [];
    if(!sameNumbers([field.m.a,field.m.b,field.m.c,field.m.d,field.m.tx,field.m.ty],profile.fieldMatrix))return [];
    const callback=currentHtmlCallback(runtime,popup,profile);if(!callback)return [];
    const logical=sourceLogicalPath(field);if(!logical)return [];
    const geometry=renderer.readSourceTextLinks(field);
    if(geometry.length!==4||geometry.some(g=>!g.glyphs.length))return [];
    for(const g of geometry){
      const matches=NMS8_SOURCE_HTML_TERMS.filter(t=>t.authoredTerm===g.link.term);if(matches.length!==1)return [];
      const term=matches[0];
      const control:HfrSourceHtmlGlossaryControl=Object.freeze({kind:'source-html-text-link',animationId:profile.animationId,sourceSha256:profile.sourceSha256,dataSha256:profile.dataSha256,field,popup,sourceTimeline:main,authoredTerm:term.authoredTerm,entry:term.entry,htmlSha256:profile.htmlSha256,functionBodySha256:profile.functionBodySha256,functionAction:profile.functionAction,logicalPath:JSON.stringify([JSON.parse(logical),['html-text-link',g.link.index,profile.htmlSha256,term.authoredTerm,profile.functionBodySha256]]),ownerId:options.ownerId,tick:runtime.tickCount,linkIndex:g.link.index});
      htmlControls.set(control,{renderer,geometry:g,options,callback,wrong});result.push(control);
    }
  }
  return Object.freeze(result);
}
export function isHfrSourceHtmlGlossaryControlCurrent(control:HfrSourceHtmlGlossaryControl):boolean {
  const held=htmlControls.get(control);if(!held||!held.options.isCurrent()||held.options.ownerId!==control.ownerId||held.options.validatedDataSha256!==control.dataSha256)return false;
  const runtime=control.field.rtx,profile=NMS8_SOURCE_HTML_PROFILES.find(p=>p.animationId===control.animationId&&p.sourceSha256===control.sourceSha256&&p.dataSha256===control.dataSha256);
  if(!profile||held.renderer.rt!==runtime||runtime.page.placement.animationId!==control.animationId||runtime.page.source.sha256!==control.sourceSha256||runtime.tickCount!==control.tick||control.field.removed||!control.field.ancestorsVisible()||!runtime.allObjects().includes(control.field)||control.field.parentClip!==control.popup||control.popup.parentClip!==held.wrong||held.wrong.parentClip!==control.sourceTimeline||held.wrong.frame!==22||held.wrong.playing||control.sourceTimeline.frame!==profile.main.questionFrame||control.sourceTimeline.playing)return false;
  return currentHtmlCallback(runtime,control.popup,profile)===held.callback&&held.renderer.readSourceTextLinks(control.field).includes(held.geometry);
}
/** A read-only hit point on the actually painted glyph paths. */
export function locateHfrSourceHtmlGlossaryControl(control:HfrSourceHtmlGlossaryControl):readonly[number,number]|null {
  const held=htmlControls.get(control);return held&&isHfrSourceHtmlGlossaryControlCurrent(control)?held.renderer.locateSourceTextLink(held.geometry):null;
}
export function isHfrSourceHtmlGlossaryInvocation(control:HfrSourceHtmlGlossaryControl):boolean {
  return htmlInvocations.has(control)&&isHfrSourceHtmlGlossaryControlCurrent(control);
}
/** Existing stored Global data only. An accessor remains unknown and rejected. */
export function readHfrSourceHtmlKeyAttribute(control:HfrSourceHtmlGlossaryControl):unknown {
  return htmlControls.has(control)?storedSlot(control.field.rtx,control.field.rtx.Global,'KeyAttribute')?.value:undefined;
}
export function activateHfrSourceHtmlGlossaryControl(control:HfrSourceHtmlGlossaryControl,point:readonly[number,number]) {
  const held=htmlControls.get(control);
  if(!held||htmlInvocations.has(control)||!isHfrSourceHtmlGlossaryControlCurrent(control)||!held.renderer.hitSourceTextLink(held.geometry,point))return null;
  const runtime=control.field.rtx,objects=runtime.allObjects(),fieldIndex=objects.indexOf(control.field);
  // A later visible leaf owns the paint at this point; never click through it.
  for(let i=fieldIndex+1;i<objects.length;i++){const object=objects[i];if(!(object instanceof MovieClip)&&object!==control.field&&!object.removed&&object.ancestorsVisible()&&held.renderer.hitTest(object,...point))return null;}
  const snapshot=()=>({tick:runtime.tickCount,mainFrame:control.sourceTimeline.frame,mainPlaying:control.sourceTimeline.playing,feedbackFrame:held.wrong.frame,feedbackPlaying:held.wrong.playing,counter:storedSlot(runtime,runtime.Global,'quizTryCount'),quizSection:storedSlot(runtime,runtime.Global,'quizSection'),keyAttribute:storedSlot(runtime,runtime.Global,'KeyAttribute')});
  const before=snapshot(),errors=runtime.errors.length,hostStart=runtime.hostLog.length;
  htmlInvocations.add(control);
  let methodWitness:(ReturnType<typeof withHfrHtmlMethodWitness>['methods']&{restored?:boolean})|null=null;
  try{methodWitness=withHfrHtmlMethodWitness(runtime,control.popup,control.sourceTimeline,()=>{runtime.callMethod(control.popup,'DoHyperLinksTemp',[control.authoredTerm],null);runtime.runQueue();}).methods;methodWitness={...methodWitness,restored:true};}
  finally{htmlInvocations.delete(control);}
  const after=snapshot(),hostCalls=runtime.hostLog.slice(hostStart),links=hostCalls.filter(row=>row[1]==='shell.DoHyperLinks');
  if(runtime.errors.length!==errors||after.tick!==before.tick||after.mainFrame!==before.mainFrame||after.mainPlaying||after.feedbackFrame!==before.feedbackFrame||after.feedbackPlaying!==before.feedbackPlaying||!before.counter||!after.counter||before.counter.present!==after.counter.present||!Object.is(before.counter.value,after.counter.value)||!before.quizSection||!after.quizSection||before.quizSection.present!==after.quizSection.present||!Object.is(before.quizSection.value,after.quizSection.value)||after.keyAttribute?.value!==control.authoredTerm||links.length!==1||links[0].length!==2)throw Error('SOURCE_HTML_LINK_SOURCE_EFFECT');
  return Object.freeze({kind:'source-html-text-link-invocation' as const,logicalPath:control.logicalPath,ownerId:control.ownerId,authoredTerm:control.authoredTerm,dictionaryEntryId:control.entry.id,fieldObjectId:technicalObjectId(control.field,'source-object'),popupObjectId:technicalObjectId(control.popup,'source-object'),mainObjectId:technicalObjectId(control.sourceTimeline,'source-object'),methodWitness,sourceFunction:{functionObjectId:technicalObjectId(held.callback,'source-function'),name:held.callback.name,action:control.functionAction,bodySha256:control.functionBodySha256,ownSlot:true,sourceTargetPath:control.popup.targetPath(),execution:held.callback.body?'original-bytecode':'source-compiled'},before,after,hostCalls});
}

/** Read-only public-input selection; the actual activation retains its own checks. */
export function hitHfrSourceHtmlGlossaryControl(control:HfrSourceHtmlGlossaryControl,point:readonly[number,number]):boolean {
  const held=htmlControls.get(control);
  if(!held||!isHfrSourceHtmlGlossaryControlCurrent(control)||!Array.isArray(point)||point.length!==2||!point.every(Number.isFinite)||!held.renderer.hitSourceTextLink(held.geometry,point))return false;
  const objects=control.field.rtx.allObjects(),fieldIndex=objects.indexOf(control.field);
  for(let i=fieldIndex+1;i<objects.length;i++){const object=objects[i];if(!(object instanceof MovieClip)&&object!==control.field&&!object.removed&&object.ancestorsVisible()&&held.renderer.hitTest(object,point[0],point[1]))return false;}
  return true;
}
/** A new paint/tick may refresh geometry, but never substitute a field or callback. */
export function sameHfrSourceHtmlGlossaryTarget(a:HfrSourceHtmlGlossaryControl,b:HfrSourceHtmlGlossaryControl):boolean {
  const left=htmlControls.get(a),right=htmlControls.get(b);
  return Boolean(left&&right&&a.ownerId===b.ownerId&&a.logicalPath===b.logicalPath&&a.field===b.field&&a.popup===b.popup&&left.callback===right.callback&&left.options===right.options);
}

// Existing HfrOwnGlossarySource HTML-function-link records; no button identity.
const SOURCE_HTML_SERVER_DECLARATIONS={
  "shared-nms002-l08-p009": {
    "sourceSha256": "4151fb68034ad01750406d6ea7888cd414d6de4aa4b287e78eb0333b7dab8ecd",
    "links": [
      {
        "kind": "source-html-function-link-v1",
        "sourceTextCharacterId": 40,
        "sourceTextTagSha256": "85d9646ab1783d849b3377e0be6a9258c2ab55a440f744eac8102cb438bf373c",
        "popupSpriteCharacterId": 41,
        "sourceFunction": "DoHyperLinksTemp",
        "sourceActionSha256": "384b718ce40e92286a1650671c54baad95c5de7f6589bcfa7724ab87e154cc45",
        "sourceKeyAttribute": "Power",
        "dictionaryEntryId": "power"
      },
      {
        "kind": "source-html-function-link-v1",
        "sourceTextCharacterId": 40,
        "sourceTextTagSha256": "85d9646ab1783d849b3377e0be6a9258c2ab55a440f744eac8102cb438bf373c",
        "popupSpriteCharacterId": 41,
        "sourceFunction": "DoHyperLinksTemp",
        "sourceActionSha256": "384b718ce40e92286a1650671c54baad95c5de7f6589bcfa7724ab87e154cc45",
        "sourceKeyAttribute": "Base",
        "dictionaryEntryId": "base"
      },
      {
        "kind": "source-html-function-link-v1",
        "sourceTextCharacterId": 40,
        "sourceTextTagSha256": "85d9646ab1783d849b3377e0be6a9258c2ab55a440f744eac8102cb438bf373c",
        "popupSpriteCharacterId": 41,
        "sourceFunction": "DoHyperLinksTemp",
        "sourceActionSha256": "384b718ce40e92286a1650671c54baad95c5de7f6589bcfa7724ab87e154cc45",
        "sourceKeyAttribute": "show",
        "dictionaryEntryId": "show"
      },
      {
        "kind": "source-html-function-link-v1",
        "sourceTextCharacterId": 40,
        "sourceTextTagSha256": "85d9646ab1783d849b3377e0be6a9258c2ab55a440f744eac8102cb438bf373c",
        "popupSpriteCharacterId": 41,
        "sourceFunction": "DoHyperLinksTemp",
        "sourceActionSha256": "384b718ce40e92286a1650671c54baad95c5de7f6589bcfa7724ab87e154cc45",
        "sourceKeyAttribute": "Time",
        "dictionaryEntryId": "time"
      }
    ]
  },
  "shared-nms002-l08-p010": {
    "sourceSha256": "f0addb42662bc30808eb3f457f826b71d865f204295fc42c57bb0e4cb9156edd",
    "links": [
      {
        "kind": "source-html-function-link-v1",
        "sourceTextCharacterId": 38,
        "sourceTextTagSha256": "dce7449b8ac7d16cae57889b1173df2439cc99ee121050b933b1e4b210a24b3d",
        "popupSpriteCharacterId": 39,
        "sourceFunction": "DoHyperLinksTemp",
        "sourceActionSha256": "384b718ce40e92286a1650671c54baad95c5de7f6589bcfa7724ab87e154cc45",
        "sourceKeyAttribute": "Power",
        "dictionaryEntryId": "power"
      },
      {
        "kind": "source-html-function-link-v1",
        "sourceTextCharacterId": 38,
        "sourceTextTagSha256": "dce7449b8ac7d16cae57889b1173df2439cc99ee121050b933b1e4b210a24b3d",
        "popupSpriteCharacterId": 39,
        "sourceFunction": "DoHyperLinksTemp",
        "sourceActionSha256": "384b718ce40e92286a1650671c54baad95c5de7f6589bcfa7724ab87e154cc45",
        "sourceKeyAttribute": "Base",
        "dictionaryEntryId": "base"
      },
      {
        "kind": "source-html-function-link-v1",
        "sourceTextCharacterId": 38,
        "sourceTextTagSha256": "dce7449b8ac7d16cae57889b1173df2439cc99ee121050b933b1e4b210a24b3d",
        "popupSpriteCharacterId": 39,
        "sourceFunction": "DoHyperLinksTemp",
        "sourceActionSha256": "384b718ce40e92286a1650671c54baad95c5de7f6589bcfa7724ab87e154cc45",
        "sourceKeyAttribute": "show",
        "dictionaryEntryId": "show"
      },
      {
        "kind": "source-html-function-link-v1",
        "sourceTextCharacterId": 38,
        "sourceTextTagSha256": "dce7449b8ac7d16cae57889b1173df2439cc99ee121050b933b1e4b210a24b3d",
        "popupSpriteCharacterId": 39,
        "sourceFunction": "DoHyperLinksTemp",
        "sourceActionSha256": "384b718ce40e92286a1650671c54baad95c5de7f6589bcfa7724ab87e154cc45",
        "sourceKeyAttribute": "Time",
        "dictionaryEntryId": "time"
      }
    ]
  }
} as const;
export function hfrSourceHtmlGlossaryLinks(key:string,sourceSha256:string){
 const record=SOURCE_HTML_SERVER_DECLARATIONS[key as keyof typeof SOURCE_HTML_SERVER_DECLARATIONS];
 return record&&record.sourceSha256===sourceSha256?record.links:undefined;
}

/** Only this synchronous HTML source transaction is observed. The original
 * method is delegated once, with identical receiver/arguments/return/throw. */
export function withHfrHtmlMethodWitness<T>(runtime:Runtime,popup:MovieClip,main:MovieClip,action:()=>T) {
  const own=Object.getOwnPropertyDescriptor(runtime,'callMethod'),original=runtime.callMethod;
  if(own&&(!Object.hasOwn(own,'value')||!own.configurable))throw Error('SOURCE_HTML_METHOD_OBSERVER_BOUNDARY');
  const calls:{order:number;parentOrder:number|null;depth:number;name:string|null;receiverRole:string;receiverObjectId:string|null;args:unknown[];tickBefore:number;tickAfter:number|null;returned:boolean;threw:boolean}[]=[],stack:number[]=[];let overflow=0;
  const wrapped=function(this:Runtime,...args:Parameters<Runtime['callMethod']>):ReturnType<Runtime['callMethod']>{
    if(this!==runtime)return original.apply(this,args);
    const [receiver,name,values]=args,role=receiver===popup?'popup':receiver===runtime.shell?'shell':receiver===main?'main':'other';
    const row={order:calls.length,parentOrder:stack.at(-1)??null,depth:stack.length,name:typeof name==='string'?name:null,receiverRole:role,receiverObjectId:receiver&&typeof receiver==='object'?technicalObjectId(receiver,'source-object'):null,args:values.map(v=>v===undefined?{kind:'undefined'}:v===null||['string','number','boolean'].includes(typeof v)?v:{kind:'unobserved-nonprimitive'}),tickBefore:runtime.tickCount,tickAfter:null as number|null,returned:false,threw:false};
    if(calls.length<8)calls.push(row);else overflow++;
    stack.push(row.order);
    try{const result=original.apply(this,args);row.returned=true;return result;}catch(error){row.threw=true;throw error;}
    finally{row.tickAfter=runtime.tickCount;stack.pop();}
  };
  Object.defineProperty(runtime,'callMethod',{value:wrapped,writable:true,configurable:true,enumerable:own?.enumerable??false});
  try{const value=action();return{value,methods:{kind:'source-html-original-method-witness-v1' as const,calls,overflow,additionalSourceCalls:0,delegation:'same original callMethod receiver/argument array/return/exception; no re-execution'}};}
  finally{if(runtime.callMethod!==wrapped)throw Error('SOURCE_HTML_METHOD_OBSERVER_REPLACED');if(own)Object.defineProperty(runtime,'callMethod',own);else delete (runtime as unknown as {callMethod?:unknown}).callMethod;}
}

/** Read actual current field/glyph/function facts without invoking its source. */
export function readHfrSourceHtmlGlossaryControl(meta:HfrPageMeta,runtime:Runtime,renderer:Renderer,options:HtmlOptions,query:Readonly<{path:string;logicalPath:string;ownerId:string;mode:'locate'|'facts'}>) {
  const refused=(reason:string)=>({status:'unsupported' as const,reason,sourceActionsInvoked:false,sourceGettersInvoked:false});
  if(query.ownerId!==options.ownerId||!['locate','facts'].includes(query.mode)||typeof query.path!=='string'||query.path.length>512||typeof query.logicalPath!=='string'||query.logicalPath.length>8192)return refused('source-html-query-boundary');
  const matches=resolveHfrSourceHtmlGlossaryControls(meta,runtime,renderer,options).filter(c=>c.field.targetPath()===query.path&&c.logicalPath===query.logicalPath);if(matches.length!==1)return refused('source-html-target-absent-or-ambiguous');
  const control=matches[0],held=htmlControls.get(control);if(!held||!isHfrSourceHtmlGlossaryControlCurrent(control))return refused('source-html-target-not-current');
  const fieldId=technicalObjectId(control.field,'source-object'),popupId=technicalObjectId(control.popup,'source-object'),functionId=technicalObjectId(held.callback,'source-function'),mainId=technicalObjectId(control.sourceTimeline,'source-object'),shellId=technicalObjectId(runtime.shell,'source-object');
  const point=query.mode==='locate'?locateHfrSourceHtmlGlossaryControl(control):null;if(query.mode==='locate'&&(!point||!hitHfrSourceHtmlGlossaryControl(control,point)))return refused('source-html-no-current-visible-ink-hit');
  const declaration=hfrSourceHtmlGlossaryLinks(meta.key,meta.sourceSha256)?.find(d=>d.sourceKeyAttribute===control.authoredTerm);if(!declaration)return refused('source-html-original-declaration-missing');
  const facts={kind:'source-html-current-field-function-facts-v1' as const,ownerId:control.ownerId,animationId:control.animationId,sourceSha256:control.sourceSha256,dataSha256:control.dataSha256,logicalPath:control.logicalPath,path:control.field.targetPath(),characterId:control.field.charId,fieldObjectId:fieldId,popupObjectId:popupId,functionObjectId:functionId,mainObjectId:mainId,shellObjectId:shellId,sourceTick:runtime.tickCount,authoredTerm:control.authoredTerm,dictionaryEntryId:control.entry.id,declaration,
    html:control.field.htmlValue,text:control.field.textValue,htmlSha256:control.htmlSha256,linkIndex:control.linkIndex,originalFunctionAction:control.functionAction,originalFunctionBodySha256:control.functionBodySha256,
    function:{name:held.callback.name,version:held.callback.version,parameters:held.callback.params.map(p=>p.name),ownDataSlot:true,getter:false,setter:false,targetPopupObjectId:technicalObjectId(held.callback.target,'source-object'),compiled:typeof held.callback.compiled==='function',actualBytecodeBody:held.callback.body?Array.from(held.callback.body):null,definitionBoundary:'pinned registered source factory and original bytecode profile; compiled JS function bytes are not claimed'},
    paint:{revision:held.geometry.revision,sourceTick:held.geometry.tick,html:held.geometry.html,text:held.geometry.text,firstCodeUnit:held.geometry.link.firstCodeUnit,lastCodeUnitExclusive:held.geometry.link.lastCodeUnitExclusive,glyphCount:held.geometry.glyphs.length,fieldMatrix:{...held.geometry.fieldMatrix}},sourceActionsInvoked:false,sourceGettersInvoked:false};
  return{status:query.mode==='locate'?'located' as const:'observed' as const,sourceTick:runtime.tickCount,facts,point,stage:{width:runtime.page.stage.width,height:runtime.page.stage.height},hitTested:query.mode==='locate',unoccluded:query.mode==='locate',sourceActionsInvoked:false,sourceGettersInvoked:false,target:{...sourceObjectFacts(control.field),kind:'html-text-link',logicalPath:control.logicalPath,sourceTextLink:{index:control.linkIndex,htmlSha256:control.htmlSha256,authoredTerm:control.authoredTerm,functionAction:control.functionAction,functionBodySha256:control.functionBodySha256}}};
}

// HFR runtime · the HELP Math 1.0 middle-school shell's quiz hold and the core of
// its Play button (indexMI.swf, play_mc.play_btn release and doCheckPrevAndNext),
// and its automatic resume after a quiz hold (CurPlayFrame), as pure functions over
// one Runtime. The player wraps them with its own lease, overlay and host checks;
// the lesson shell offers the Play core as a separate Continue control, and the
// player runs the automatic resume after each source tick. v6: the shell's
// end-of-page stop (doCheckPrevAndNext END state) after a shell resume on the page.
// Nothing here starts, stops or reads the player clock.
import {MovieClip, type Runtime} from './display';
import {reviewedFeedbackActive} from './reviewed-holds';
import type {PageData} from './types';
import {DAT_L03_FEEDBACK_BINDINGS} from './dat-l03-feedback-source-binding';
import {geoL06P052AnswerQuizBlocksShellContinue, nmsL10P045AnswerQuizBlocksShellContinue, algL09P020FeedbackBlocksShellContinue, datL04P024FeedbackBlocksShellContinue, datL04P036FeedbackBlocksShellContinue, nmsL07P025FeedbackBlocksShellContinue} from './dat-l03-feedback-host';
import {DAT_L06_P026_SOURCE_FEEDBACK, GEO_L06_P052_SOURCE_FEEDBACK, NMS_L10_P045_SOURCE_FEEDBACK, ALG_L09_P020_SOURCE_FEEDBACK, DAT_L04_P024_SOURCE_FEEDBACK, DAT_L04_P036_SOURCE_FEEDBACK, NMS_L07_P025_SOURCE_FEEDBACK, SOURCE_FEEDBACK_SUCCESSOR_BINDINGS} from './source-feedback-successor-binding';
import {geoL01P035AnswerQuizBlocksShellContinue} from './geo-l01-p035-feedback-source';
import {geoL01P056AnswerQuizBlocksShellContinue} from './geo-l01-p056-feedback-source';
import {SOURCE_COMPLETION_PROFILES} from './source-page-completion';
import {HFR_QUIZ_SECTION_FRAME_SCRIPTS} from './quiz-section-frames.generated';
import {P009} from './nms-l11-p009-source-binding';
import {P010} from './nms-l11-p010-source-binding';
import {P014_META} from './nms-l11-p014-meta';
import {P019_META} from './nms-l11-p019-meta';
import {P020_META} from './nms-l11-p020-meta';
import {P022_META} from './nms-l11-p022-meta';
import {P026_META} from './nms-l11-p026-meta';
import {P027_META} from './nms-l11-p027-meta';

/** Pages whose question protocol is owned by a maintained host, by animation id
 * (any source revision): the DAT L3 feedback host and its successor bindings, the
 * NMS L11 practice hosts and the source page-completion profiles. */
const HOST_OWNED_PAGE_IDS: ReadonlySet<string> = new Set([
  ...DAT_L03_FEEDBACK_BINDINGS.map(binding => binding.animationId),
  ...SOURCE_FEEDBACK_SUCCESSOR_BINDINGS.filter(binding => binding !== NMS_L07_P025_SOURCE_FEEDBACK && binding !== DAT_L04_P036_SOURCE_FEEDBACK && binding !== DAT_L04_P024_SOURCE_FEEDBACK && binding !== ALG_L09_P020_SOURCE_FEEDBACK && binding !== NMS_L10_P045_SOURCE_FEEDBACK && binding !== GEO_L06_P052_SOURCE_FEEDBACK && binding !== DAT_L06_P026_SOURCE_FEEDBACK).map(binding => binding.animationId),
  ...SOURCE_COMPLETION_PROFILES.map(profile => profile.animationId),
  P009.animationId, P010.animationId,
  // The hold rule needs only the registered IDs. Load practice geometry and
  // answer bindings with the page that owns those controls.
  P014_META.key, P019_META.key, P020_META.key, P022_META.key, P026_META.key, P027_META.key,
]);

const excludedPages = new WeakMap<PageData, boolean>();
/** 1.0 never toggled Play on a file whose name contains "FQ"; the product's
 * section code is checked as well. Host-owned pages are never offered Continue. */
export function hfrShellContinueExcluded(page: PageData): boolean {
  let excluded = excludedPages.get(page);
  if (excluded === undefined) {
    const file = String(page.source?.path ?? '').split('/').pop() ?? '';
    excluded = page.placement?.sectionCode === 'FQ' || file.indexOf('FQ') !== -1 ||
      HOST_OWNED_PAGE_IDS.has(String(page.placement?.animationId));
    excludedPages.set(page, excluded);
  }
  return excluded;
}

/** `_level0.animation_mc.animation`: the page root is `animation_mc`. */
function mainAnimation(rt: Runtime): MovieClip | null {
  const root = rt.page_;
  if (!root || root.removed) return null;
  const clip = root.childByName('animation');
  return clip instanceof MovieClip && !clip.removed ? clip : null;
}

/** Own data value only. A getter is never run, so this read cannot execute
 * source code; a page that defines one is treated as not held. */
function ownGlobal(rt: Runtime, name: string): unknown {
  const entry = rt.Global.props.get(rt.Global.k(name));
  return entry && !entry.getter ? entry.v : undefined;
}

const frameScripts = new WeakMap<PageData, ReadonlySet<string>>();
/** The main animation is on a frame whose action is a script that writes `quizSection = true`
 * unconditionally (generated list): that script ran on this page when the main entered the frame. */
function mainFrameSetsQuizSection(rt: Runtime, animation: MovieClip): boolean {
  let names = frameScripts.get(rt.page);
  if (!names) {
    const id = String(rt.page.placement?.animationId);
    names = new Set(Object.hasOwn(HFR_QUIZ_SECTION_FRAME_SCRIPTS, id) ? HFR_QUIZ_SECTION_FRAME_SCRIPTS[id].split(' ') : []);
    frameScripts.set(rt.page, names);
  }
  if (names.size === 0) return false;
  for (const tag of animation.def.frames?.[animation.frame - 1] ?? []) if (tag.op === 'action' && names.has(tag.script)) return true;
  return false;
}

/** Whether the page now loaded set `_global.quizSection = true` itself. The lesson VM
 * keeps `_global` across page navigation, so a value left by an earlier page can still be
 * `true` here; 1.0 set it to `false` at every page load. The global itself is never
 * written. A `true` value counts as this page's own once either
 * (a) the value was seen not `true` earlier in this page session (at entry, see
 *     `hfrNoteQuizSectionAtEntry`, or at any later check), so the page has written it since; or
 * (b) the main animation is on a frame whose own action writes it `true` unconditionally.
 * From then on the page counts as having set it (any later value is the page's own). A
 * carried `true` is otherwise ignored. Reads the own data value only (no getter is run). */
export function hfrQuizSectionSetHere(rt: Runtime, memory: HfrQuizHoldMemory): boolean {
  if (memory.quizSectionSetHere) return true;
  if (ownGlobal(rt, 'quizSection') !== true) {memory.quizSectionClearSeen = true; return false;}
  const animation = mainAnimation(rt);
  if (memory.quizSectionClearSeen || (animation !== null && mainFrameSetsQuizSection(rt, animation))) memory.quizSectionSetHere = true;
  return memory.quizSectionSetHere;
}

/** Called once by the player's `load()`, right after the lesson VM entered the page and
 * before any tick or input: notes the value the page starts with. */
export function hfrNoteQuizSectionAtEntry(rt: Runtime, memory: HfrQuizHoldMemory): void {
  hfrQuizSectionSetHere(rt, memory);
}

/** The 1.0 held branch for a quiz: the main animation is stopped on a frame
 * before its last one and `_global.quizSection === true`, on a page that is
 * neither an FQ file nor host-owned, and this page set `quizSection` itself
 * (`hfrQuizSectionSetHere`). Runs no source code and never writes the runtime; it only
 * updates `memory`. Allocation-free per call after the first (the exclusion is cached
 * per page data). */
export function hfrQuizHeld(rt: Runtime, memory: HfrQuizHoldMemory): boolean {
  if (hfrShellContinueExcluded(rt.page)) return false;
  const setHere = hfrQuizSectionSetHere(rt, memory);
  const animation = mainAnimation(rt);
  return Boolean(setHere && animation && !animation.playing && animation.frame >= 1 &&
    animation.frame < animation.totalFrames && ownGlobal(rt, 'quizSection') === true &&
    !nmsL07P025FeedbackBlocksShellContinue(rt) && !datL04P036FeedbackBlocksShellContinue(rt) && !datL04P024FeedbackBlocksShellContinue(rt) && !algL09P020FeedbackBlocksShellContinue(rt) && !nmsL10P045AnswerQuizBlocksShellContinue(rt) && !geoL06P052AnswerQuizBlocksShellContinue(rt) &&
    !geoL01P035AnswerQuizBlocksShellContinue(rt) && !geoL01P056AnswerQuizBlocksShellContinue(rt) && !reviewedFeedbackActive(animation));
}

/** play_btn release, page-relevant core only, in 1.0's order:
 * `_global.Play = true; _global.Pause = false; _global.quizSection = false;
 * _root.animation_mc.animation.play()`. gSound.stop, the volume reset, the
 * feedback-clip restarts and the shell clip visibility are not copied. */
export function hfrShellContinue(rt: Runtime, memory: HfrQuizHoldMemory): boolean {
  if (!hfrQuizHeld(rt, memory)) return false;
  const animation = mainAnimation(rt)!;
  rt.Global.set('Play', true);
  rt.Global.set('Pause', false);
  rt.Global.set('quizSection', false);
  rt.callMethod(animation, 'play', [], null);
  rt.runQueue();
  memory.shellResumed = true;
  return true;
}

/** One page session's memory of a quiz hold, like 1.0's `_global.CurPlayFrame`:
 * the main animation and the frame it was stopped on while `quizSection === true`.
 * `root` is the loaded page root; a new page load or replay starts a new memory.
 * `quizSectionClearSeen` / `quizSectionSetHere`: see `hfrQuizSectionSetHere`; forgetting a
 * hold keeps them, only a new memory resets them. `shellResumed` (v6): the shell resumed the page in
 * this session (Continue or the auto-resume played the main animation), which arms the end-of-page
 * stop (`hfrEndOfPageStop`); only a new memory resets it. */
export interface HfrQuizHoldMemory {
  root: MovieClip | null; clip: MovieClip | null; frame: number;
  quizSectionClearSeen: boolean; quizSectionSetHere: boolean; shellResumed: boolean;
}
export function hfrQuizHoldMemory(): HfrQuizHoldMemory {
  return {root: null, clip: null, frame: 0, quizSectionClearSeen: false, quizSectionSetHere: false, shellResumed: false};
}
export function hfrForgetQuizHold(memory: HfrQuizHoldMemory): void {memory.clip = null; memory.frame = 0;}

/** The 1.0 shell's automatic resume after a quiz hold (doCheckPrevAndNext PLAYING
 * branch, `cur == CurPlayFrame`), for one completed source tick: when the main
 * animation is still stopped on the frame where it was quiz-held and
 * `_global.quizSection` is now `false`, call `animation.play()` once and forget the
 * hold. The memory is dropped when the frame, the main clip or the page root
 * changes. `blocked` (a host overlay or glossary hold) is read only at the moment it
 * would play; while it is true nothing happens. Never writes Play/Pause/quizSection
 * and never runs a getter. Excluded pages (FQ, host-owned) never resume. Continue
 * needs `quizSection === true`; this needs `false`, so the two never act together.
 * A hold is recorded only when this page set `quizSection` itself
 * (`hfrQuizSectionSetHere`, checked on every call), so a value carried in from an earlier
 * page never arms the resume. */
export function hfrQuizHoldAutoResume(rt: Runtime, memory: HfrQuizHoldMemory, blocked: () => boolean): boolean {
  const root = rt.page_ ?? null;
  if (memory.root !== root) {memory.root = root; hfrForgetQuizHold(memory);}
  if (hfrShellContinueExcluded(rt.page)) return false;
  const setHere = hfrQuizSectionSetHere(rt, memory);
  const animation = mainAnimation(rt);
  if (!animation || animation.playing || animation.frame < 1 || animation.frame >= animation.totalFrames) {
    if (memory.clip) hfrForgetQuizHold(memory);
    return false;
  }
  if (memory.clip && (memory.clip !== animation || memory.frame !== animation.frame)) hfrForgetQuizHold(memory);
  const quizSection = ownGlobal(rt, 'quizSection');
  if (quizSection === true) {if (setHere) {memory.clip = animation; memory.frame = animation.frame;} return false;}
  if (quizSection !== false || !memory.clip || blocked()) return false;
  hfrForgetQuizHold(memory);
  rt.callMethod(animation, 'play', [], null);
  rt.runQueue();
  memory.shellResumed = true;
  return true;
}

const endStopSkippedPages = new WeakMap<PageData, boolean>();
/** 1.0 doCheckPrevAndNext step 3: on a file whose name contains "FQ02" or "FQ03" the whole
 * per-frame block, the END stop included, is skipped; every other file (FQ01 included) gets it. */
export function hfrEndOfPageStopSkipped(page: PageData): boolean {
  let skipped = endStopSkippedPages.get(page);
  if (skipped === undefined) {
    const file = String(page.source?.path ?? '').split('/').pop() ?? '';
    skipped = file.indexOf('FQ02') !== -1 || file.indexOf('FQ03') !== -1;
    endStopSkippedPages.set(page, skipped);
  }
  return skipped;
}

/** The 1.0 shell's END state (doCheckPrevAndNext step 5: `if (cur > 1 && cur >= tot) A.stop()`,
 * every frame), for one completed source tick: when the main animation is playing on its last
 * frame (and that frame is not frame 1), call `animation.stop()` once, so the next tick does not
 * wrap it to frame 1 and replay the page. A stopped main is left alone (1.0's repeat `stop()` on a
 * stopped clip changes nothing). Default scope: only after the shell resumed this page
 * (`memory.shellResumed`, set by `hfrShellContinue` and `hfrQuizHoldAutoResume`), so a page the
 * shell never resumed behaves exactly as before; `always` (not used by the player) applies it on
 * every page session, as 1.0 did. Files 1.0 skipped (`hfrEndOfPageStopSkipped`) never stop. Never
 * writes Play/Pause/quizSection, never runs a getter and never moves to another page. 1.0's other END
 * actions (hide Play and Pause, `s_aud1.gotoAndStop(1)`, the `randomAudio` mute, the `nextani`
 * "press Next" loop) are not copied. */
export function hfrEndOfPageStop(rt: Runtime, memory: HfrQuizHoldMemory, always = false): boolean {
  if (!always && !memory.shellResumed) return false;
  if (hfrEndOfPageStopSkipped(rt.page)) return false;
  const animation = mainAnimation(rt);
  if (!animation || !animation.playing || animation.frame <= 1 || animation.frame < animation.totalFrames) return false;
  rt.callMethod(animation, 'stop', [], null);
  rt.runQueue();
  return true;
}

import {ButtonObj, MovieClip, type Runtime, type DisplayObject} from './display';
import type {HostCall} from './types';
import {sourceFeedbackSuccessorBinding} from './source-feedback-successor-binding';
import type {LessonHostRequest} from '../lesson-host-contract';
import {selectHostFeedback} from '../g678-advanced-manual/host-feedback-selector';
import {datL3FeedbackBinding, datL3FeedbackReturned, datL3PreincrementFeedbackReturned, datL3PreincrementRepeatFeedbackReturned, type DatL3FeedbackBinding, type DatL3FeedbackBranch, type DatL3Placement} from './dat-l03-feedback-source-binding';

type CounterSnapshot = Readonly<{present: boolean; value: unknown}>;
type Options = Readonly<{
  validatedDataSha256: string; seed: number; isCurrent: () => boolean;
  onRequest?: (request: LessonHostRequest) => void;
}>;
const owners = new WeakMap<Runtime, DatL3FeedbackHost>();
const matrix = (object: DisplayObject) => [object.m.a, object.m.b, object.m.c, object.m.d, object.m.tx, object.m.ty];
const sameMatrix = (object: DisplayObject, expected: readonly number[], feedback = false) =>
  matrix(object).every((value, index) => value === expected[index] || feedback && index === 4 && value === 100);
function requireSource(value: unknown, code: string): asserts value {if (!value) throw Error('DAT_L03_FEEDBACK_' + code);}

/** Maintained indexMI dependencies for the exact DAT and successor profiles.
 * The answer path stays unchanged; drag profiles retain their own source exit.
 * No generated action,
 * counter, main timeline, missing-receiver policy, clock or audio resource is
 * replaced. Source BtnClose and source exit actions remain the only return path. */
class DatL3FeedbackHost {
  private readonly root: MovieClip;
  private readonly data: Runtime['page'];
  private readonly previous: Runtime['hostCb'];
  private readonly callback: (call: HostCall) => void;
  private disposed = false;
  private attempts = 0;
  private lock: 'answer' | 'help' | null = null;
  private active: {clip: MovieClip; binding: DatL3FeedbackBranch; counterBefore?: CounterSnapshot; preincrementSelectionCount?: number; dragCount?: number; quizSectionBefore?: unknown} | null = null;
  private pendingReturn: {clip: MovieClip; kind: 'wrong' | 'right'; countBefore: unknown; counterBeforePresent?: boolean; dragCount?: number; quizSectionBefore?: unknown} | null = null;
  private dragGesture: {actor: MovieClip; spec: NonNullable<DatL3FeedbackBinding['drag']>['actors'][number]; countBefore: number} | null = null;

  constructor(readonly runtime: Runtime, private readonly binding: DatL3FeedbackBinding, private readonly options: Options) {
    this.root = runtime.page_; this.data = runtime.page; this.previous = runtime.hostCb;
    this.callback = call => {
      // A retained old callback must not reach a successor's host or state.
      if (this.disposed || owners.get(runtime) !== this || runtime.hostCb !== this.callback || !options.isCurrent()) return;
      if (!this.handle(call)) this.previous?.(call);
    };
    runtime.hostCb = this.callback; owners.set(runtime, this);
  }
  current(): boolean {
    return !this.disposed && owners.get(this.runtime) === this && this.runtime.hostCb === this.callback && this.options.isCurrent() &&
      this.runtime.page === this.data && this.runtime.page_ === this.root && !this.root.removed && this.root.def === this.data.root;
  }
  private main(): MovieClip | null {
    if (!this.current() || this.root.frame !== 6 || this.root.playing) return null;
    const spec = this.binding.main, clip = this.root.children.get(spec.depth);
    return clip instanceof MovieClip && clip.name === spec.name && clip.charId === spec.characterId && clip.parentClip === this.root &&
      clip.def === this.data.dictionary[spec.characterId] && !clip.removed && clip.visible && !clip.scriptMoved &&
      clip.totalFrames === spec.frameCount && sameMatrix(clip, spec.matrix) ? clip : null;
  }
  private button(main: MovieClip, spec: DatL3Placement): ButtonObj | null {
    const button = main.children.get(spec.depth);
    return button instanceof ButtonObj && button.name === spec.name && button.charId === spec.characterId && button.parentClip === main &&
      button.def === this.data.dictionary[spec.characterId] && !button.removed && sameMatrix(button, spec.matrix) ? button : null;
  }
  private feedback(main: MovieClip, spec: DatL3FeedbackBranch): MovieClip | null {
    const clip = main.children.get(spec.depth);
    return clip instanceof MovieClip && clip.name === spec.name && clip.charId === spec.characterId && clip.parentClip === main &&
      clip.def === this.data.dictionary[spec.characterId] && !clip.removed && clip.totalFrames === spec.frameCount &&
      sameMatrix(clip, spec.matrix, true) ? clip : null;
  }
  private help(main: MovieClip): MovieClip | null {
    if (this.binding.helpMode === 'source-absent') return null;
    const spec = this.binding.helpPopup, clip = main.children.get(spec.depth);
    return clip instanceof MovieClip && clip.name === spec.name && clip.charId === spec.characterId && clip.parentClip === main &&
      clip.def === this.data.dictionary[spec.characterId] && !clip.removed && sameMatrix(clip, spec.matrix) ? clip : null;
  }
  private question(main: MovieClip): boolean {
    return main.frame === this.binding.main.questionFrame && !main.playing &&
      (this.binding.drag ? typeof this.runtime.Global.get('quizSection') === 'boolean' : this.runtime.Global.get('quizSection') === true);
  }
  private count(kind: 'wrong' | 'right' = 'right'): number {
    const count = this.runtime.Global.get('quizTryCount');
    const preincrementWrong = this.binding.counterTiming === 'source-release-preincrement-threshold2' && kind === 'wrong';
    requireSource(preincrementWrong ? count === 1 || count === 2 : count === 0 || count === 1, 'AUTHORED_TRY_COUNT'); return count;
  }
  private counterSnapshot(): CounterSnapshot {
    const slot = this.runtime.Global.props.get(this.runtime.ci ? 'quiztrycount' : 'quizTryCount');
    requireSource(!slot?.getter && !slot?.setter, 'SOURCE_COUNTER_DATA_SLOT');
    return {present: Boolean(slot), value: slot?.v};
  }
  private availability(main: MovieClip, enabled: boolean): void {
    const answers = this.binding.answers.map(spec => this.button(main, spec));
    const nmh = this.binding.helpMode === 'source-absent' ? null : this.button(main, this.binding.nmh);
    requireSource(answers.every(Boolean) && (this.binding.helpMode === 'source-absent' || nmh), 'CURRENT_SOURCE_ANSWERS_AND_NMH');
    for (const answer of answers) {answer!.set('enabled', enabled); answer!.set('_visible', enabled);}
    nmh?.set('enabled', enabled);
  }
  private dragCount(): number {
    const count = this.runtime.Global.get('quizDragCount');
    requireSource(this.binding.drag && Number.isSafeInteger(count) && count >= 0 && count <= this.binding.drag.solvedCount, 'SOURCE_DRAG_COUNT');
    return count as number;
  }
  private dragActor(main: MovieClip, spec: NonNullable<DatL3FeedbackBinding['drag']>['actors'][number]): MovieClip | null {
    const actor = main.children.get(spec.depth);
    return actor instanceof MovieClip && actor.rt === this.runtime && actor.parentClip === main && !actor.removed &&
      actor.charId === spec.characterId && actor.name === spec.name && actor.def === this.data.dictionary[spec.characterId] &&
      actor.clipActions.length === 2 && actor.clipActions.some((a: {flags: number; script: string}) => a.flags === spec.pressFlags && a.script === spec.press) &&
      actor.clipActions.some((a: {flags: number; script: string}) => a.flags === spec.releaseFlags && a.script === spec.release) ? actor : null;
  }
  private beginDrag(call: HostCall, main: MovieClip): void {
    requireSource(this.binding.drag && call.tick === this.runtime.tickCount && call.args.length === 1 && this.question(main), 'SOURCE_DRAG_PRESS_CONTEXT');
    if (this.pendingReturn) this.afterSourceUpdate();
    requireSource(!this.pendingReturn, 'SOURCE_DRAG_PRIOR_RETURN');
    const matches = this.binding.drag.actors.flatMap(spec => {
      const actor = this.dragActor(main, spec);
      return actor && actor.targetPath() === call.args[0] ? [{actor, spec}] : [];
    });
    requireSource(matches.length === 1 && this.runtime.mouse.down && this.runtime.pressed === matches[0].actor &&
      this.runtime.isClickable(matches[0].actor), 'SOURCE_DRAG_CURRENT_ACTOR');
    // The exact source press resets every authored feedback clip to frame 1
    // immediately after startDrag; retire only this adapter's prior selection.
    if (this.active && this.binding.drag.completion === 'main-after-solved')
      this.options.onRequest?.({type: 'reset-practice-feedback', interactionId: this.binding.animationId});
    this.active = null;
    this.dragGesture = {...matches[0], countBefore: this.dragCount()};
  }
  private requireDragRelease(main: MovieClip, kind: 'wrong' | 'right'): void {
    const held = this.dragGesture, targetSpec = held?.spec.target;
    const target = targetSpec && main.children.get(targetSpec.depth);
    requireSource(held && this.dragActor(main, held.spec) === held.actor && this.runtime.isClickable(held.actor) &&
      !this.runtime.mouse.down && this.runtime.drag === null && target instanceof MovieClip && target.parentClip === main &&
      !target.removed && target.charId === targetSpec!.characterId && target.name === targetSpec!.name &&
      target.def === this.data.dictionary[target.charId] && sameMatrix(target, targetSpec!.matrix), 'SOURCE_DRAG_RELEASE_CONTEXT');
    requireSource(this.dragCount() === held.countBefore + (kind === 'right' ? 1 : 0) &&
      (kind === 'right' ? this.runtime.dropTarget === target.slashPath() : this.runtime.dropTarget !== target.slashPath()), 'SOURCE_DRAG_AUTHORED_RESULT');
  }
  private startFeedback(main: MovieClip, kind: 'wrong' | 'right'): void {
    // Reuse the maintained exact shell branch set and deterministic capture
    // selection. This does not claim Adobe's random state.
    const selected = selectHostFeedback(kind, (this.options.seed + this.attempts) >>> 0);
    const spec = this.binding.feedback.find(row => row.kind === kind && row.name === selected.instanceName);
    requireSource(spec && selected.cardinality === (kind === 'wrong' ? 3 : 4), 'SOURCE_BRANCH_SET');
    const clip = this.feedback(main, spec); requireSource(clip && clip.frame === 1 && !clip.playing, 'CURRENT_SOURCE_FEEDBACK');
    const continuesMain = this.binding.drag?.completion === 'main-after-solved';
    const counterBefore = continuesMain || this.binding.counterTiming === 'source-no-counter-repeat' ||
      this.binding.counterTiming === 'source-release-preincrement-repeat' ? this.counterSnapshot() : undefined;
    if (continuesMain) {
      const value = counterBefore?.value;
      requireSource(counterBefore && (counterBefore.present
        ? typeof value === 'number' && Number.isSafeInteger(value) && value >= 0
        : value === undefined), 'SOURCE_DRAG_TRY_COUNT');
    }
    if (this.binding.counterTiming === 'source-release-preincrement-repeat' && kind === 'wrong')
      requireSource(counterBefore?.present && typeof counterBefore.value === 'number', 'SOURCE_RELEASE_INCREMENTED_SLOT');
    const selectedCount = counterBefore ? undefined : this.count(kind);
    this.active = {clip, binding: spec, counterBefore, ...(this.binding.counterTiming === 'source-release-preincrement-threshold2' ? {preincrementSelectionCount: selectedCount} : {}), ...(this.binding.drag ? {
      dragCount: this.dragCount(), quizSectionBefore: this.runtime.Global.get('quizSection'),
    } : {})}; this.lock = null; this.attempts++;
    clip.set('_visible', true); clip.gotoCmd(2, true); clip.set('_x', 5);
    this.runtime.callMethod(this.runtime.Global.get('gSound'), 'setVolume', [this.runtime.Global.get('VolLevel')], null);
    this.options.onRequest?.({type: 'record-practice-feedback', interactionId: this.binding.animationId,
      outcome: kind === 'wrong' ? 'incorrect' : 'correct', branchIndex: selected.branchIndex, branchCount: selected.cardinality});
  }
  private handle(call: HostCall): boolean {
    if (this.binding.helpMode === 'source-absent' && call.kind === 'shell.doNeedMoreHelp')
      requireSource(false, 'SOURCE_HELP_ABSENT');
    if (call.kind === 'startDrag' && this.binding.drag) {
      const main = this.main(); if (main) this.beginDrag(call, main); return false;
    }
    if (!['shell.disableQuizButton', 'shell.enableQuizButton', 'shell.showWrongFeed', 'shell.showRightFeed'].includes(call.kind)) return false;
    const main = this.main();
    // A different source/main identity keeps its original host route.
    if (!main) return false;
    requireSource(call.tick === this.runtime.tickCount && call.args.length === 0 && this.question(main), 'SOURCE_HOST_CONTEXT');
    if (call.kind === 'shell.disableQuizButton') {
      if (this.active) {
        requireSource(this.active.binding.kind === 'right' && this.feedback(main, this.active.binding) === this.active.clip &&
          this.active.clip.frame === this.active.binding.frameCount, 'SOURCE_RIGHT_EXIT');
        if (this.binding.counterTiming === 'source-release-preincrement-threshold2') requireSource(this.active.preincrementSelectionCount === this.count('right'), 'SOURCE_PREINCREMENT_COUNT_STABLE');
        this.availability(main, false);
        this.pendingReturn = {clip: this.active.clip, kind: 'right', countBefore: this.active.counterBefore ? this.active.counterBefore.value : this.count('right'), counterBeforePresent: this.active.counterBefore?.present, dragCount: this.active.dragCount, quizSectionBefore: this.active.quizSectionBefore}; this.active = null;
      } else {
        requireSource(!this.lock && !this.pendingReturn && this.binding.answers.every(spec => {
          const answer = this.button(main, spec); return answer && this.runtime.isClickable(answer);
        }), 'SOURCE_QUESTION_UNLOCKED');
        if (this.binding.helpMode === 'source-absent') this.lock = 'answer';
        else {
          const nmh = this.button(main, this.binding.nmh); requireSource(nmh, 'CURRENT_NMH');
          // The exact NMH release disables itself before this call; answers do it
          // after showRight/WrongFeed. This preserves the existing source popup.
          this.lock = nmh.get('enabled') === false ? 'help' : 'answer';
        }
        this.availability(main, false);
      }
    } else if (call.kind === 'shell.enableQuizButton') {
      if (this.active) {
        requireSource(this.active.binding.kind === 'wrong' && this.feedback(main, this.active.binding) === this.active.clip &&
          this.active.clip.frame === this.active.binding.frameCount, 'SOURCE_WRONG_EXIT');
        if (this.binding.counterTiming === 'source-release-preincrement-threshold2') requireSource(this.active.preincrementSelectionCount === this.count('wrong'), 'SOURCE_PREINCREMENT_COUNT_STABLE');
        this.availability(main, true);
        this.pendingReturn = {clip: this.active.clip, kind: 'wrong', countBefore: this.active.counterBefore ? this.active.counterBefore.value : this.count('wrong'), counterBeforePresent: this.active.counterBefore?.present, dragCount: this.active.dragCount, quizSectionBefore: this.active.quizSectionBefore}; this.active = null;
      } else {
        requireSource(this.binding.helpMode !== 'source-absent', 'SOURCE_HELP_ABSENT');
        const help = this.help(main);
        requireSource(this.lock === 'help' && !this.pendingReturn && help && !help.visible, 'SOURCE_HELP_CLOSE');
        this.availability(main, true); this.lock = null;
      }
    } else {
      const kind = call.kind === 'shell.showWrongFeed' ? 'wrong' : 'right';
      if (this.binding.drag) {
        requireSource(!this.active && !this.pendingReturn, 'SOURCE_DRAG_FEEDBACK_AVAILABLE');
        this.requireDragRelease(main, kind);
      } else requireSource(this.lock === 'answer' && !this.active && !this.pendingReturn && this.binding.answers.every(spec => {
        const answer = this.button(main, spec); return answer && !answer.visible && answer.get('enabled') === false;
      }), 'SOURCE_ANSWER_LOCK_BEFORE_FEEDBACK');
      this.startFeedback(main, kind);
      this.dragGesture = null; // one completed source release owns one host feedback request

    }
    return true;
  }
  /** Called by the existing completed-source-tick hook, never a timer. The
   * enable/disable callback happens before the rest of its source exit script. */
  afterSourceUpdate(): void {
    const main = this.main(), returned = this.pendingReturn;
    if (!main || !returned || this.runtime.queue.length) return;
    requireSource(!returned.clip.removed && returned.clip.parentClip === main && this.runtime.allObjects().includes(returned.clip), 'CURRENT_SOURCE_RETURN');
    if (this.binding.drag) {
      requireSource(returned.clip.frame === 1 && !returned.clip.playing && this.dragCount() === returned.dragCount, 'SOURCE_DRAG_FEEDBACK_RETURN');
      const countAfter = this.runtime.Global.get('quizTryCount'), section = this.runtime.Global.get('quizSection');
      if (this.binding.drag.completion === 'main-after-solved') {
        const counter = this.counterSnapshot();
        const held = section === true && main.frame === this.binding.main.questionFrame && !main.playing;
        const continued = section === false &&
          (main.frame > this.binding.main.questionFrame || main.frame === this.binding.main.questionFrame && main.playing);
        if (returned.kind === 'wrong') {
          // SWF6 increments an absent slot as 0 + 1. The source owns this write.
          const before = returned.counterBeforePresent ? returned.countBefore as number : 0;
          requireSource(counter.present && counter.value === before + 1 && held, 'SOURCE_DRAG_WRONG_RETRY');
        } else {
          const solved = returned.dragCount === this.binding.drag.solvedCount;
          requireSource(counter.present === returned.counterBeforePresent && counter.value === returned.countBefore &&
            (solved ? continued : held), 'SOURCE_DRAG_MAIN_RETURN');
        }
      } else if (returned.kind === 'right') {
        const spec = this.binding.drag.rectangle, rect = main.children.get(spec.depth);
        requireSource(countAfter === returned.countBefore && section === false && main.frame === this.binding.main.questionFrame && !main.playing &&
          rect instanceof MovieClip && rect.parentClip === main && !rect.removed && rect.charId === spec.characterId &&
          rect.name === spec.name && rect.def === this.data.dictionary[spec.characterId] && rect.totalFrames === spec.frameCount && sameMatrix(rect, spec.matrix), 'SOURCE_DRAG_RIGHT_RETURN');
        if (returned.dragCount === this.binding.drag.solvedCount) requireSource(rect.frame >= 2, 'SOURCE_RECTANGLE_CONTINUATION');
      } else requireSource(returned.countBefore === 0
        ? countAfter === 1 && section === returned.quizSectionBefore && main.frame === this.binding.main.questionFrame && !main.playing
        : countAfter === 0 && section === false && (main.frame === this.binding.main.questionFrame && main.playing || main.frame > this.binding.main.questionFrame), 'SOURCE_DRAG_WRONG_RETURN');
    } else {
    const counterAfter = (this.binding.counterTiming === 'source-no-counter-repeat' || this.binding.counterTiming === 'source-release-preincrement-repeat') ? this.counterSnapshot() : undefined;
    const sourceReturned = this.binding.counterTiming === 'source-release-preincrement-threshold2' ? datL3PreincrementFeedbackReturned :
      this.binding.counterTiming === 'source-release-preincrement-repeat' ? datL3PreincrementRepeatFeedbackReturned : datL3FeedbackReturned;
    requireSource(sourceReturned({kind: returned.kind, countBefore: returned.countBefore,
      counterTiming: this.binding.counterTiming, countBeforePresent: returned.counterBeforePresent, countAfterPresent: counterAfter?.present,
      countAfter: counterAfter ? counterAfter.value : this.runtime.Global.get('quizTryCount'), questionFrame: this.binding.main.questionFrame,
      mainFrame: main.frame, mainPlaying: main.playing, quizSection: this.runtime.Global.get('quizSection'),
      feedbackFrame: returned.clip.frame, feedbackPlaying: returned.clip.playing, pendingSourceActions: this.runtime.queue.length}), 'AUTHORED_FEEDBACK_RETURN');
    }
    this.pendingReturn = null;
    this.options.onRequest?.({type: 'reset-practice-feedback', interactionId: this.binding.animationId});
  }
  dispose(): void {
    if (this.disposed) return; this.disposed = true; this.active = null; this.pendingReturn = null; this.lock = null; this.dragGesture = null;
    if (this.runtime.hostCb === this.callback) this.runtime.hostCb = this.previous;
    if (owners.get(this.runtime) === this) owners.delete(this.runtime);
    // No globals, page objects, timers, listeners or media are owned here.
  }
}

/** No installation on an unsupported page or a source/data/main mismatch. */
export function createDatL3FeedbackHost(runtime: Runtime, options: Options): DatL3FeedbackHost | null {
  const data = runtime.page, binding = datL3FeedbackBinding(data.placement.animationId, data.source.sha256, options.validatedDataSha256) ??
    sourceFeedbackSuccessorBinding(data.placement.animationId, data.source.sha256, options.validatedDataSha256);
  if (binding && (binding.counterTiming !== undefined && binding.counterTiming !== 'source-no-counter-repeat' && binding.counterTiming !== 'source-release-preincrement-threshold2' && binding.counterTiming !== 'source-release-preincrement-repeat' ||
      binding.counterTiming !== undefined && binding.drag ||
      (binding.counterTiming === 'source-no-counter-repeat' || binding.counterTiming === 'source-release-preincrement-repeat') && binding.helpMode !== 'source-absent')) return null;
  if (!binding || data.source.bytes !== binding.sourceBytes || data.source.swfVersion !== 6 ||
      !Number.isSafeInteger(options.seed) || options.seed < 0 || options.seed > 0xffffffff || !options.isCurrent() ||
      data.stage.width !== 800 || data.stage.height !== 600 || data.stage.fps !== 12 ||
      data.root.frameCount !== 10 || data.root.labels.begin !== 6 || !(runtime.page_ instanceof MovieClip) ||
      runtime.page_.def !== data.root || runtime.page_.removed) return null;
  if (binding.helpMode === 'source-absent' && (binding.nmh !== null || binding.helpPopup !== null ||
      Object.values(data.dictionary).some(def => Array.isArray(def.frames) && def.frames.some((frame: readonly {op?: string; name?: string}[]) =>
        frame.some(tag => tag.op === 'place' && (tag.name === 'NMHBtn' || tag.name === 'Mc_popup')))))) return null;
  const placement = data.root.frames[5].find(tag => tag.op === 'place' && tag.name === 'animation');
  if (!placement || placement.charId !== binding.main.characterId || placement.depth !== binding.main.depth ||
      JSON.stringify(placement.m) !== JSON.stringify(binding.main.matrix) ||
      data.dictionary[binding.main.characterId]?.frameCount !== binding.main.frameCount) return null;
  const priorMain = runtime.allObjects().find(object => object instanceof MovieClip && object.charId === binding.main.characterId);
  if (priorMain instanceof MovieClip && priorMain.frame >= binding.main.questionFrame) return null;
  const prior = owners.get(runtime); if (prior?.current()) return null; prior?.dispose();
  return new DatL3FeedbackHost(runtime, binding, options);
}

import {ButtonObj, MovieClip, type DisplayObject, type Runtime} from './display';
import type {HostCall, PageData, StreamInfo} from './types';
import type {LessonHostRequest} from '../lesson-host-contract';
import {selectHostFeedback} from '../g678-advanced-manual/host-feedback-selector';

const PAGE = 'shared-geo001-l06-p044';
const SOURCE = '739ca9790e530e6d20e31c66a4170ec6f5448819a1aa7a81411b41831b9fa614';
const DATA = '5ab524508f061bdddfbab35bf12b17fed7fd0f58916c51771b839dd31452ddc4';
const QUESTIONS = new Set([501, 511, 523, 535, 547, 559, 571, 583, 596, 609, 623, 637, 650, 663]);
const ANSWER_NAMES = new Set(['AnsBtn1', 'AnsBtn2', 'AnsBtn3', 'AnsBtn4']);
const DISABLE = 'shell.disableQuizButton';
const RIGHT = 'shell.showRightFeed';
const WRONG = 'shell.showWrongFeed';

// Slot order is the original IndexMI random(4)+1 / random(3)+1 order.
const CUES = [
  {name: 'Mc_Right_Feed1', id: 90, depth: 316, frames: 33, src: 'media/stream2_tl90.mp3', rate: 22050, samples: 56448, first: 3, last: 33, lastSample: 54720},
  {name: 'Mc_Right_Feed2', id: 55, depth: 267, frames: 25, src: 'media/stream0_tl55.wav', rate: 5512.5, samples: 5980, first: 1, last: 13, lastSample: 5520},
  {name: 'Mc_Right_Feed3', id: 69, depth: 277, frames: 32, src: 'media/stream1_tl69.mp3', rate: 22050, samples: 54720, first: 3, last: 32, lastSample: 52992},
  {name: 'Mc_Right_Feed4', id: 103, depth: 334, frames: 28, src: 'media/stream3_tl103.mp3', rate: 22050, samples: 51264, first: 1, last: 28, lastSample: 48960},
  {name: 'Mc_Wrong_Feed1', id: 160, depth: 351, frames: 28, src: 'media/stream5_tl160.mp3', rate: 22050, samples: 48960, first: 2, last: 28, lastSample: 47232},
  {name: 'Mc_Wrong_Feed2', id: 129, depth: 340, frames: 28, src: 'media/stream4_tl129.mp3', rate: 22050, samples: 48960, first: 2, last: 28, lastSample: 47232},
  {name: 'Mc_Wrong_Feed3', id: 181, depth: 361, frames: 28, src: 'media/stream6_tl181.mp3', rate: 22050, samples: 48960, first: 2, last: 28, lastSample: 47232},
] as const;

function matchesSource(data: PageData): boolean {
  return data.placement.animationId === PAGE && data.source.sha256 === SOURCE;
}

const matches = (runtime: Runtime, dataSha256: string | null): boolean =>
  dataSha256 === DATA && matchesSource(runtime.page);

export function hasGeoL06P044SpanishFeedback(data: PageData, dataSha256: string | null): boolean {
  return dataSha256 === DATA && matchesSource(data) && data.source.bytes === 1242444 && data.source.swfVersion === 6 &&
    data.spanishAudio === 'media/spanish.mp3' && data.root.frameCount === 10 && data.root.labels.begin === 6 &&
    data.stage.width === 800 && data.stage.height === 600 && data.stage.fps === 12;
}

function heldMain(runtime: Runtime): MovieClip | null {
  const root = runtime.page_, main = root?.children.get(4);
  return root.frame === 6 && !root.playing && main instanceof MovieClip && !main.removed &&
    main.parentClip === root && main.name === 'animation' && main.charId === 702 &&
    main.def === runtime.page.dictionary[702] && main.totalFrames === 677 && main.ancestorsVisible() &&
    !main.playing && QUESTIONS.has(main.frame) && runtime.Global.get('quizSection') === true ? main : null;
}

type AuthoredPlacement = {op: string; name?: string; depth: number; charId: number};
type AuthoredButtonCondition = {b0: number; b1: number; script: string};

function answersAt(runtime: Runtime, main: MovieClip): ButtonObj[] | null {
  // The pinned authored frame table owns the depths and characters. Same
  // names in another question are different placements, including Q14 #587.
  const tags: AuthoredPlacement[] | undefined = main.def.frames[main.frame - 1];
  const placements = tags?.filter(tag => tag.op === 'place' && ANSWER_NAMES.has(tag.name ?? ''));
  if (placements?.length !== 4 || new Set(placements.map(tag => tag.name)).size !== 4) return null;
  const answers = placements.map(tag => {
    const button = main.children.get(tag.depth);
    return button instanceof ButtonObj && !button.removed && button.parentClip === main &&
      button.name === tag.name && button.charId === tag.charId && button.def === runtime.page.dictionary[button.charId] &&
      button.def.conds?.some((condition: AuthoredButtonCondition) => condition.b0 === 8 && condition.b1 === 0 &&
        condition.script === 'button' + button.charId + '_release') ? button : null;
  });
  return answers.every((answer): answer is ButtonObj => answer !== null) ? answers : null;
}

function namedCue(runtime: Runtime, main: MovieClip, spec: typeof CUES[number]): MovieClip | null {
  const clip = main.children.get(spec.depth);
  return clip instanceof MovieClip && !clip.removed && clip.parentClip === main &&
    clip.name === spec.name && clip.charId === spec.id && clip.def === runtime.page.dictionary[spec.id] &&
    clip.totalFrames === spec.frames ? clip : null;
}

function lockAnswers(runtime: Runtime, main: MovieClip, answers: readonly ButtonObj[]): void {
  for (const answer of answers) {
    answer.set('enabled', false);
    answer.set('_visible', false);
  }
  // The authored NMH placement is optional across the fourteen question states.
  for (const [id, depth] of [[20, 151], [21, 191]] as const) {
    const help = main.children.get(depth);
    if (help instanceof ButtonObj && !help.removed && help.name === 'NMHBtn' && help.charId === id &&
        help.parentClip === main && help.def === runtime.page.dictionary[id]) help.set('enabled', false);
  }
  runtime.shell.set('i', 26);
}

type Release = {
  runtime: Runtime;
  main: MovieClip;
  question: number;
  tick: number;
  answer: ButtonObj;
  answers: readonly ButtonObj[];
  beforeScore: number;
  locked: boolean;
  consumed: boolean;
};
type Active = {
  runtime: Runtime;
  main: MovieClip;
  question: number;
  right: boolean;
  clip: MovieClip;
  spec: typeof CUES[number];
};

/** One renderer-owned bridge for the exact P044 source. The Flash question
 * scripts still own scoring, the wrong payload and the selected clip's tail. */
export function createGeoL06P044SourceFeedback() {
  let releaseScope: Release | null = null;
  let active: Active | null = null;

  function ownsAnswer(runtime: Runtime, dataSha256: string | null, button: DisplayObject, point: readonly [number, number]): boolean {
    const main = matches(runtime, dataSha256) ? heldMain(runtime) : null;
    return !!main && button instanceof ButtonObj && answersAt(runtime, main)?.includes(button) === true &&
      runtime.isClickable(button) && runtime.topClickableAt(...point) === button;
  }

  function release(runtime: Runtime, dataSha256: string | null, button: DisplayObject, point: readonly [number, number],
    releaseOriginal: () => void): boolean {
    const main = matches(runtime, dataSha256) ? heldMain(runtime) : null;
    const beforeScore = runtime.Global.get('score');
    if (!main || releaseScope || !(button instanceof ButtonObj) || runtime.pressed !== button || runtime.focus !== button ||
        !runtime.mouse.down || typeof beforeScore !== 'number' || !Number.isSafeInteger(beforeScore) ||
        beforeScore < 0 || beforeScore > 7 || !ownsAnswer(runtime, dataSha256, button, point)) return false;
    const answers = answersAt(runtime, main);
    if (!answers) return false;
    releaseScope = {runtime, main, question: main.frame, tick: runtime.tickCount, answer: button, answers, beforeScore,
      locked: false, consumed: false};
    try {releaseOriginal();} finally {releaseScope = null;}
    return true;
  }

  function handle(runtime: Runtime, call: HostCall, dataSha256: string | null): LessonHostRequest | null | undefined {
    if (!matches(runtime, dataSha256) || (call.kind !== DISABLE && call.kind !== RIGHT && call.kind !== WRONG)) return undefined;
    // On this exact page a generic 1/1 request would mislabel a source slot.
    if (call.args.length !== 0 || call.tick !== runtime.tickCount) return null;
    const main = heldMain(runtime);
    if (!main) return null;
    if (call.kind === DISABLE && active?.runtime === runtime && active.main === main && active.question === main.frame &&
        active.right && namedCue(runtime, main, active.spec) === active.clip &&
        active.clip.frame === active.spec.frames && !active.clip.playing) {
      const answers = answersAt(runtime, main);
      if (answers) lockAnswers(runtime, main, answers);
      return null;
    }

    const pending = releaseScope;
    if (!pending || pending.runtime !== runtime || pending.main !== main || pending.question !== main.frame ||
        pending.tick !== call.tick || pending.consumed || runtime.focus !== pending.answer ||
        runtime.pressed !== null || runtime.mouse.down || active) return null;
    if (call.kind === DISABLE) {
      if (pending.locked || runtime.Global.get('score') !== pending.beforeScore) return null;
      // Check every possible authored destination before consuming a random draw.
      if (!CUES.every(spec => {
        const clip = namedCue(runtime, main, spec);
        return clip?.frame === 1 && !clip.playing;
      })) return null;
      lockAnswers(runtime, main, pending.answers);
      pending.locked = true;
      return null;
    }

    const right = call.kind === RIGHT;
    if (!pending.locked || (pending.answer.charId === 264) !== right ||
        runtime.Global.get('score') !== pending.beforeScore + Number(right)) return null;
    pending.consumed = true;
    const selection = selectHostFeedback(right ? 'right' : 'wrong', Math.floor(runtime.random() * (right ? 4 : 3)));
    const spec = CUES.find(cue => cue.name === selection.instanceName);
    const clip = spec && namedCue(runtime, main, spec);
    if (!spec || !clip || clip.frame !== 1 || clip.playing) return null;
    active = {runtime, main, question: main.frame, right, clip, spec};
    runtime.shell.set('intMc_Name', selection.branchIndex);
    clip.set('_visible', true);
    clip.gotoCmd(2, true);
    clip.set('_x', 5);
    runtime.callMethod(runtime.Global.get('gSound'), 'setVolume', [runtime.Global.get('VolLevel')], null);
    return {type: 'record-practice-feedback', interactionId: PAGE, outcome: right ? 'correct' : 'incorrect',
      branchIndex: selection.branchIndex, branchCount: selection.cardinality};
  }

  function afterSourceUpdate(runtime: Runtime, dataSha256: string | null): boolean {
    if (!active || !matches(runtime, dataSha256)) return false;
    const {main, clip, spec, question} = active;
    if (active.runtime !== runtime || runtime.page_?.children.get(4) !== main ||
        namedCue(runtime, main, spec) !== clip || clip.frame === 1 && !clip.playing) {
      active = null;
      return true;
    }
    // IndexMI clears the named feedback when the real shell Play resumes a
    // held question. The existing public Continue commits these flags and
    // redraws the same source frame. An ordinary cue tail has returned to f1
    // before playing the parent and takes the branch above.
    if (main.frame === question && main.playing && runtime.Global.get('Play') === true &&
        runtime.Global.get('Pause') === false && runtime.Global.get('quizSection') === false) {
      active = null;
      clip.gotoCmd(1, false);
      clip.set('_visible', false);
      runtime.runQueue();
      return true;
    }
    return false;
  }

  // Keep one source of truth: the renderer's actual selected receiver, not
  // an independently inferred branch, duplicate active map, or a name alone.
  function activeStream(runtime: Runtime, dataSha256: string | null, clip: MovieClip, stream: StreamInfo): boolean {
    if (!active || active.runtime !== runtime || active.clip !== clip || !hasGeoL06P044SpanishFeedback(runtime.page, dataSha256)) return false;
    const {main, question, spec} = active, root = runtime.page_;
    if (!root || root.rt !== runtime || root.removed || root.def !== runtime.page.root || root.parentClip !== runtime.shell ||
        runtime.shell.children.get(1) !== root || heldMain(runtime) !== main || main.rt !== runtime || main.frame !== question ||
        namedCue(runtime, main, spec) !== clip || clip.rt !== runtime || !clip.ancestorsVisible() || !clip.playing ||
        clip.frame < spec.first || clip.frame > spec.last || clip.stream !== stream || runtime.streamsByTimeline.get(spec.id) !== stream ||
        stream.timeline !== spec.id || stream.src !== spec.src || stream.rate !== spec.rate || stream.samples !== spec.samples ||
        stream.frames.length !== spec.last - spec.first + 1) return false;
    const first = stream.frames[0], last = stream.frames.at(-1);
    return first?.[0] === spec.first && first[1] === 0 && last?.[0] === spec.last && last[1] === spec.lastSample;
  }

  return {ownsAnswer, release, handle, afterSourceUpdate, activeStream};
}

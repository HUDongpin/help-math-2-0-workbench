import {ButtonObj, MovieClip, type Runtime} from './display';
import type {HostCall, PageData, StreamInfo} from './types';
import type {LessonHostRequest} from '../lesson-host-contract';
import {selectHostFeedback, type HostFeedbackKind} from '../g678-advanced-manual/host-feedback-selector';
import {hfrEndOfPageStop, hfrQuizHoldMemory} from './quiz-hold';

const mainMatrix = [1, 0, 0, 1, 8248, 5666];
const cueTracks = {
  Mc_Wrong_Feed1: [227, 28, 'media/stream2_tl227.mp3', 2],
  Mc_Wrong_Feed2: [187, 29, 'media/stream0_tl187.mp3', 2],
  Mc_Wrong_Feed3: [199, 28, 'media/stream1_tl199.mp3', 2],
  Mc_Right_Feed1: [285, 25, 'media/stream4_tl285.mp3', 2],
  Mc_Right_Feed2: [326, 27, 'media/stream6_tl326.mp3', 2],
  Mc_Right_Feed3: [253, 31, 'media/stream3_tl253.mp3', 2],
  Mc_Right_Feed4: [318, 27, 'media/stream5_tl318.mp3', 1],
} as const;
type CueName = keyof typeof cueTracks;
type Actor = readonly [piece: 1 | 2 | 3 | 4 | 5, character: number, depth: number, first: number, last: number];
interface Profile {
  readonly animationId: string;
  readonly sourceSha256: string;
  readonly dataSha256: string;
  readonly sourceBytes: number;
  readonly main: number;
  readonly endFrame: number;
  readonly countInitializedAt?: number;
  readonly help: number;
  readonly actors: readonly Actor[];
  readonly targets: readonly (readonly [character: number, depth: number])[];
  readonly cueDepths: Readonly<Record<CueName, number>>;
}
const profiles: readonly Profile[] = [{
  animationId: 'shared-geo001-l04-p029',
  sourceSha256: 'fb59f83b484dbf2eb170f9b45e50a9b636bd9a42cde33ef0cc402b9bd710d2f4',
  dataSha256: '4cbb38af56050682e213befc96930d2d0f95f9212806b24165b3a96e0efcaecd',
  sourceBytes: 484652,
  main: 390,
  endFrame: 301,
  countInitializedAt: 292,
  help: 136,
  // Src_5 is replaced at f292. A press on the old depth cannot start a
  // release on the new piece, even though the character is the same.
  actors: [[5,364,57,291,291],[1,373,21,292,301],[2,371,19,292,301],[3,375,23,292,301],
    [4,377,25,292,301],[5,364,27,292,301]],
  targets: [[386,53],[365,11],[368,15],[369,17],[366,13]],
  cueDepths: {Mc_Wrong_Feed1:165, Mc_Wrong_Feed2:149, Mc_Wrong_Feed3:155,
    Mc_Right_Feed1:185, Mc_Right_Feed2:206, Mc_Right_Feed3:174, Mc_Right_Feed4:197},
}, {
  animationId: 'shared-geo001-l04-p031',
  sourceSha256: 'f93708db5aa30c09ac3e611f0b4a32c0ebe34ba0f55e54b26ef9b73ed072af4a',
  dataSha256: '8ac580b465b70ce31627a97db58eb85aea512240abbfaa78cc148747e3d79ee2',
  sourceBytes: 433556,
  main: 380,
  endFrame: 177,
  help: 137,
  // Only four pieces remount at f107. Src_1 is placed again at f176.
  actors: [[1,335,23,15,106],[2,343,38,15,106],[3,341,32,15,106],[4,337,25,15,106],[5,339,27,15,106],
    [2,343,65,107,177],[3,341,59,107,177],[4,337,52,107,177],[5,339,54,107,177],[1,335,50,176,177]],
  targets: [[358,26],[355,20],[373,67],[356,22],[357,24]],
  cueDepths: {Mc_Wrong_Feed1:174, Mc_Wrong_Feed2:158, Mc_Wrong_Feed3:164,
    Mc_Right_Feed1:194, Mc_Right_Feed2:215, Mc_Right_Feed3:183, Mc_Right_Feed4:206},
}];

type Options = Readonly<{
  validatedDataSha256: string; seed: number; isCurrent: () => boolean;
  onRequest?: (request: LessonHostRequest) => void;
}>;
interface InstalledFeedback {
  current(): boolean;
  afterSourceUpdate(): void;
  dispose(): void;
  ownsStream(clip: MovieClip, stream: StreamInfo): boolean;
}
const owners = new WeakMap<Runtime, InstalledFeedback>();

function sourceProfile(id: string, source: string | undefined): Profile | undefined {
  return profiles.find(profile => profile.animationId === id && profile.sourceSha256 === source);
}

export function hasGeoL4FeedbackSource(id: string, source: string | undefined): boolean {
  return sourceProfile(id, source) !== undefined;
}

function matchProfile(data: PageData, validatedDataSha256: string): Profile | undefined {
  const profile = sourceProfile(data.placement.animationId, data.source.sha256);
  if (!profile || validatedDataSha256 !== profile.dataSha256 || data.source.bytes !== profile.sourceBytes ||
      data.source.swfVersion !== 6 || data.stage.width !== 800 || data.stage.height !== 600 || data.stage.fps !== 12) return undefined;
  return profile;
}

export function hasGeoL4SpanishFeedback(data: PageData, validatedDataSha256: string): boolean {
  return data.spanishAudio === 'media/spanish.mp3' && matchProfile(data, validatedDataSha256) !== undefined;
}

export function isActiveGeoL4FeedbackStream(runtime: Runtime, clip: MovieClip, stream: StreamInfo): boolean {
  return owners.get(runtime)?.ownsStream(clip, stream) ?? false;
}

/** The child owns drag outcomes and cue tails. This adapter supplies the four
 * original IndexMI shell calls and leaves the original clip actions installed. */
export function createGeoL4Feedback(runtime: Runtime, options: Options): InstalledFeedback | null {
  const data = runtime.page, root = runtime.page_, matched = matchProfile(data, options.validatedDataSha256);
  if (!matched || root.removed || root.def !== data.root ||
      data.root.frameCount !== 10 || data.root.labels.begin !== 6 || !options.isCurrent() ||
      !Number.isSafeInteger(options.seed) || options.seed < 0 || options.seed > 0xffffffff ||
      !data.root.frames[5].some(tag => tag.op === 'place' && tag.name === 'animation' &&
        tag.charId === matched.main && tag.depth === 3 && JSON.stringify(tag.m) === JSON.stringify(mainMatrix)) ||
      data.dictionary[matched.main]?.frameCount !== matched.endFrame) return null;
  const profile = matched, {animationId, actors, targets, cueDepths, endFrame} = profile;
  const prior = owners.get(runtime);
  if (prior?.current()) return null;
  prior?.dispose();
  const previous = runtime.hostCb;
  const terminalMemory = hfrQuizHoldMemory();
  let attempts = 0;
  let active: {name: CueName; clip: MovieClip} | null = null;
  let gesture: {clip: MovieClip; spec: Actor; count: number; stoppedAt: number | null} | null = null;

  function current() {
    return owners.get(runtime) === installed && runtime.hostCb === callback &&
      runtime.page === data && runtime.page_ === root && !root.removed && options.isCurrent();
  }

  function child(main: MovieClip, name: string, character: number, depth: number) {
    const clip = main.children.get(depth);
    return clip instanceof MovieClip && !clip.removed && clip.parentClip === main &&
      clip.name === name && clip.charId === character && clip.def === data.dictionary[character] ? clip : null;
  }

  function liveMain() {
    const main = current() && root.frame === 6 && !root.playing ? child(root, 'animation', profile.main, 3) : null;
    return main?.ancestorsVisible() ? main : null;
  }

  function dragActor(main: MovieClip, spec: Actor) {
    const [number, character, depth, first, last] = spec;
    if (main.frame < first || main.frame > last) return null;
    const clip = child(main, 'Src_' + number, character, depth);
    const script = 'sprite' + profile.main + '_f' + first + '_Src_' + number;
    return clip?.clipActions.length === 2 &&
      clip.clipActions.some(action => action.flags === 1024 && action.script === script + '_press') &&
      clip.clipActions.some(action => action.flags === 6144 && action.script === script + '_release_releaseOutside') ? clip : null;
  }

  function dragCount(main: MovieClip): number | null {
    const slot = runtime.Global.props.get(runtime.Global.k('quizDragCount'));
    // SWF6 reads an absent numeric slot as zero. P029 authors its own zero
    // when the board arrives at f292. P031 leaves the slot absent until a match.
    if (!slot) return profile.countInitializedAt === undefined || main.frame < profile.countInitializedAt ? 0 : null;
    return !slot.getter && !slot.setter && typeof slot.v === 'number' &&
      Number.isSafeInteger(slot.v) && slot.v >= 0 && slot.v <= targets.length ? slot.v : null;
  }

  function clearCue() {
    if (!active) return;
    active = null;
    options.onRequest?.({type: 'reset-practice-feedback', interactionId: animationId});
  }

  function selectCue(main: MovieClip, kind: HostFeedbackKind, call: HostCall): boolean {
    const held = gesture;
    gesture = null;
    if (!held || dragActor(main, held.spec) !== held.clip || runtime.mouse.down || runtime.drag !== null ||
        !runtime.isClickable(held.clip)) return false;
    if (held.stoppedAt !== call.tick) return false;
    const number = held.spec[0], [character, depth] = targets[number - 1];
    const target = child(main, 'Tar_' + number, character, depth);
    const correct = target !== null && runtime.dropTarget === target.slashPath();
    if (correct !== (kind === 'right') || dragCount(main) !== held.count + Number(correct)) return false;
    const selected = selectHostFeedback(kind, (options.seed + attempts) >>> 0);
    const name = selected.instanceName as CueName;
    const [cueId, cueFrames] = cueTracks[name];
    const clip = child(main, name, cueId, cueDepths[name]);
    if (!clip || clip.totalFrames !== cueFrames || clip.frame !== 1 || clip.playing) return false;
    active = {name, clip};
    attempts++;
    runtime.shell.set('intMc_Name', selected.branchIndex);
    clip.set('_visible', true);
    clip.gotoCmd(2, true);
    clip.set('_x', 5);
    runtime.callMethod(runtime.Global.get('gSound'), 'setVolume', [runtime.Global.get('VolLevel')], null);
    options.onRequest?.({type: 'record-practice-feedback', interactionId: animationId,
      outcome: kind === 'right' ? 'correct' : 'incorrect', branchIndex: selected.branchIndex, branchCount: selected.cardinality});
    return true;
  }

  function callback(call: HostCall): void {
    if (!current()) return;
    const main = liveMain();
    if (!main || call.tick !== runtime.tickCount) { previous?.(call); return; }
    if (call.kind === 'startDrag') {
      gesture = null;
      const pressed = runtime.pressed;
      const spec = actors.find(row => pressed && row[2] === pressed.depth && dragActor(main, row) === pressed);
      const count = dragCount(main);
      if (spec && pressed instanceof MovieClip && runtime.mouse.down && runtime.isClickable(pressed) &&
          call.args.length === 1 && call.args[0] === pressed.targetPath() && count !== null) {
        clearCue(); // The authored press resets each feedback timeline immediately after starting the drag.
        gesture = {clip: pressed, spec, count, stoppedAt: null};
      }
    } else if (call.kind === 'stopDrag') {
      if (gesture && call.args.length === 0 && !runtime.mouse.down && runtime.drag === null &&
          dragActor(main, gesture.spec) === gesture.clip) gesture.stoppedAt = call.tick;
    } else if (call.args.length === 0) {
      if (call.kind === 'shell.showWrongFeed' || call.kind === 'shell.showRightFeed') {
        if (selectCue(main, call.kind === 'shell.showRightFeed' ? 'right' : 'wrong', call)) return;
      } else if (call.kind === 'shell.enableQuizButton' || call.kind === 'shell.disableQuizButton') {
        // IndexMI toggles AnsBtn1..25 (none in this child) and the currently
        // mounted Help button. Help can open and close during a running cue.
        const help = main.children.get(1);
        if (help instanceof ButtonObj && help.charId === profile.help && help.name === 'NMHBtn' &&
            help.parentClip === main && !help.removed && help.def === data.dictionary[profile.help]) {
          help.set('enabled', call.kind === 'shell.enableQuizButton');
        }
        return;
      }
    }
    previous?.(call);
  }

  const installed: InstalledFeedback = {
    current,
    afterSourceUpdate() {
      if (!current()) return;
      const main = liveMain();
      if (gesture && (!main || dragActor(main, gesture.spec) !== gesture.clip)) gesture = null;
      if (active && (!main || active.clip.removed || active.clip.frame === 1 && !active.clip.playing)) clearCue();
      if (main?.frame === endFrame) hfrEndOfPageStop(runtime, terminalMemory, true);
    },
    ownsStream(clip, stream) {
      const main = liveMain();
      if (!main || active?.clip !== clip) return false;
      const [character, frames, src, first] = cueTracks[active.name];
      return child(main, active.name, character, cueDepths[active.name]) === clip && clip.rt === runtime &&
        clip.ancestorsVisible() && clip.playing && clip.frame >= 2 && clip.frame <= frames &&
        clip.stream === stream && runtime.streamsByTimeline.get(character) === stream && data.streams.includes(stream) &&
        stream.timeline === character && stream.src === src && stream.rate === 22050 &&
        stream.frames[0]?.[0] === first && stream.frames[0]?.[1] === 0;
    },
    dispose() {
      if (owners.get(runtime) !== installed) return;
      owners.delete(runtime);
      if (runtime.hostCb === callback) runtime.hostCb = previous;
      active = null;
      gesture = null;
    },
  };
  owners.set(runtime, installed);
  runtime.hostCb = callback;
  return installed;
}

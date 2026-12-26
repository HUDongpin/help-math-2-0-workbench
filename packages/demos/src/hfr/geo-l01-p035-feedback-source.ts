import {ButtonObj, MovieClip, type DisplayObject, type Runtime} from './display';
import type {HostCall, PageData, StreamInfo} from './types';
import {selectHostFeedback, type HostFeedbackKind} from '../g678-advanced-manual/host-feedback-selector';
import type {LessonHostRequest} from '../lesson-host-contract';

const pageId = 'shared-geo001-l01-p035';
const sourceSha256 = 'de2dabc08621ddce42ea48fd12634e44966ed9cb9c57cb40fdd5ca9638abe643';
const dataSha256 = 'afdbe5eaf0937613bc5379d22fea97d0a03e99d1f788ddab7561925bab1c3a37';
const answerDepths = [189, 191, 193, 195] as const;
const answerYs = [-2701, -1757, -797, 131] as const;
const questions = [
  {frame: 992, ids: [322, 322, 323, 324], names: [1, 2, 3, 4]},
  {frame: 1042, ids: [341, 323, 342, 343], names: [1, 2, 3, 4]},
  {frame: 1118, ids: [323, 341, 343, 341], names: [1, 2, 3, 3]},
] as const;
const receivers = [
  {id: 90, depth: 113, kind: 'wrong', name: 'Mc_Wrong_Feed1', matrix: [1, 0, 0, 1, -221, -1493], last: 31, first: 3, samples: 52992, lastSample: 51264, file: 'stream0_tl90.mp3'},
  {id: 104, depth: 125, kind: 'wrong', name: 'Mc_Wrong_Feed2', matrix: [1.0441, 0, 0, 1.0441, -226, -677], last: 29, first: 2, samples: 51264, lastSample: 48960, file: 'stream1_tl104.mp3'},
  {id: 118, depth: 138, kind: 'wrong', name: 'Mc_Wrong_Feed3', matrix: [1, 0, 0, 1, -221, -425], last: 28, streamLast: 27, first: 2, samples: 45504, lastSample: 45504, file: 'stream2_tl118.mp3'},
  {id: 209, depth: 171, kind: 'right', name: 'Mc_Right_Feed1', matrix: [1, 0, 0, 1, -221, 334], last: 27, first: 1, samples: 48960, lastSample: 47232, file: 'stream5_tl209.mp3'},
  {id: 144, depth: 148, kind: 'right', name: 'Mc_Right_Feed2', matrix: [1, 0, 0, 1, -231, 134], last: 31, first: 2, samples: 52992, lastSample: 52992, file: 'stream3_tl144.mp3'},
  {id: 217, depth: 180, kind: 'right', name: 'Mc_Right_Feed3', matrix: [1, 0, 0, 1, -229, -506], last: 27, first: 2, samples: 47232, lastSample: 45504, file: 'stream6_tl217.mp3'},
  {id: 176, depth: 159, kind: 'right', name: 'Mc_Right_Feed4', matrix: [1, 0, 0, 1, -221, -1657], last: 25, first: 2, samples: 43776, lastSample: 42048, file: 'stream4_tl176.mp3'},
] as const;
type Receiver = typeof receivers[number];
type Options = Readonly<{
  validatedDataSha256: string;
  isCurrent: () => boolean;
  seed: number;
  onRequest?: (request: LessonHostRequest) => void;
}>;
type Controller = {
  afterSourceUpdate(): void;
  dispose(): void;
  blocksContinue(): boolean;
  activeStream(clip: MovieClip, stream: StreamInfo): boolean;
};
const owners = new WeakMap<Runtime, Controller>();

export function hasGeoL01P035FeedbackSource(id: string, sha: string): boolean {
  return id === pageId && sha === sourceSha256;
}

export function hasGeoL01P035SpanishFeedback(data: PageData, validatedDataSha256: string): boolean {
  return validatedDataSha256 === dataSha256 && hasGeoL01P035FeedbackSource(data.placement.animationId, data.source.sha256) &&
    data.source.bytes === 761274 && data.source.swfVersion === 6 && data.spanishAudio === 'media/spanish.mp3' &&
    data.root.frameCount === 10 && data.root.labels.begin === 6 &&
    data.stage.width === 800 && data.stage.height === 600 && data.stage.fps === 12;
}

export function geoL01P035AnswerQuizBlocksShellContinue(runtime: Runtime): boolean {
  return owners.get(runtime)?.blocksContinue() ?? false;
}

export function isActiveGeoL01P035FeedbackStream(runtime: Runtime, clip: MovieClip, stream: StreamInfo): boolean {
  return owners.get(runtime)?.activeStream(clip, stream) ?? false;
}

function matchMatrix(object: DisplayObject, expected: readonly number[], relocated = false): boolean {
  const {a, b, c, d, tx, ty} = object.m;
  return a === expected[0] && b === expected[1] && c === expected[2] && d === expected[3] &&
    (tx === expected[4] || relocated && tx === 100) && ty === expected[5];
}

function sourceFailure(condition: unknown, code: string): asserts condition {
  if (!condition) throw Error('GEO_L01_P035_FEEDBACK_' + code);
}

/** The archived IndexMI selector owns these seven exact feedback receivers.
 * The page's own button and feedback bytecode owns Close, counters and playback. */
export function createGeoL01P035FeedbackHost(runtime: Runtime, options: Options): Controller | null {
  const data = runtime.page, root = runtime.page_;
  if (!root || root.removed || root.rt !== runtime || root.def !== data.root ||
      root.parentClip !== runtime.shell || runtime.shell.children.get(1) !== root ||
      !options.isCurrent() || !hasGeoL01P035SpanishFeedback(data, options.validatedDataSha256)) return null;
  owners.get(runtime)?.dispose();
  const previous = runtime.hostCb, active = new Map<MovieClip, Receiver>();
  let pending: {main: MovieClip; kind: HostFeedbackKind; tick: number} | null = null;

  function currentMain(): MovieClip | null {
    if (!options.isCurrent() || runtime.page !== data || runtime.page_ !== root || root.removed ||
        runtime.shell.children.get(1) !== root || root.frame !== 6 || root.playing) return null;
    const main = root.children.get(3);
    return main instanceof MovieClip && main.rt === runtime && main.parentClip === root && !main.removed &&
      main.charId === 360 && main.name === 'animation' && main.def === data.dictionary[360] &&
      main.totalFrames === 1242 && matchMatrix(main, [1, 0, 0, 1, 8248, 5666]) ? main : null;
  }

  function heldQuestion(main: MovieClip) {
    const quiz = runtime.Global.props.get(runtime.Global.k('quizSection'));
    return !main.playing && quiz?.v === true && !quiz.getter
      ? questions.find(question => question.frame === main.frame) : undefined;
  }

  function feedback(main: MovieClip, spec: Receiver): MovieClip | null {
    const clip = main.children.get(spec.depth);
    return clip instanceof MovieClip && clip.rt === runtime && clip.parentClip === main && !clip.removed &&
      clip.charId === spec.id && clip.name === spec.name && clip.def === data.dictionary[spec.id] &&
      clip.totalFrames === spec.last && matchMatrix(clip, spec.matrix, true) ? clip : null;
  }

  function setAvailability(main: MovieClip, enabled: boolean): void {
    const question = questions.find(candidate => candidate.frame === main.frame);
    if (!question) return;
    // IndexMI addresses AnsBtnN by name. The second AnsBtn3 at d195 is a
    // distinct physical button and is never the named target at f1118.
    const names: readonly number[] = question.names;
    names.forEach((number, index) => {
      if (names.indexOf(number) !== index) return;
      const button = main.childByName('AnsBtn' + number);
      sourceFailure(button instanceof ButtonObj && button === main.children.get(answerDepths[index]) &&
        button.charId === question.ids[index] && button.def === data.dictionary[button.charId], 'NAMED_ANSWER');
      button.set('enabled', enabled);
      button.set('_visible', enabled);
    });
  }

  function answerKind(main: MovieClip): HostFeedbackKind | null {
    const question = heldQuestion(main), actor: unknown = runtime.focus;
    if (!question || !(actor instanceof ButtonObj) || actor.parentClip !== main || actor.rt !== runtime ||
        actor.removed || runtime.mouse.down || !runtime.hitTestFn ||
        runtime.topClickableAt(runtime.mouse.x, runtime.mouse.y) !== actor) return null;
    const index = answerDepths.findIndex(depth => depth === actor.depth);
    if (index < 0 || actor !== main.children.get(actor.depth) || actor.charId !== question.ids[index] ||
        actor.name !== 'AnsBtn' + question.names[index] || actor.def !== data.dictionary[actor.charId] ||
        !matchMatrix(actor, [5.64948, 0, 0, 1.13528, 2878, answerYs[index]])) return null;
    return actor.charId === 323 ? 'right' : 'wrong';
  }

  function handle(call: HostCall): boolean {
    const {kind, tick, args} = call;
    const armed = pending;
    pending = null;
    if (kind !== 'shell.disableQuizButton' && kind !== 'shell.enableQuizButton' &&
        kind !== 'shell.showRightFeed' && kind !== 'shell.showWrongFeed') return false;
    const main = currentMain();
    if (!main || args.length !== 0 || tick !== runtime.tickCount) return false;
    if (kind === 'shell.disableQuizButton' || kind === 'shell.enableQuizButton') {
      const exits = [...active].filter(([clip, spec]) => spec.kind === (kind === 'shell.disableQuizButton' ? 'right' : 'wrong') &&
        feedback(main, spec) === clip && clip.frame === spec.last && !clip.playing);
      if (exits.length > 0) {
        sourceFailure(exits.length === 1, 'AMBIGUOUS_TAIL');
        setAvailability(main, kind === 'shell.enableQuizButton');
        active.delete(exits[0][0]);
      } else {
        sourceFailure(kind === 'shell.disableQuizButton', 'WRONG_TAIL');
        const result = answerKind(main);
        sourceFailure(result, 'ANSWER_RELEASE');
        setAvailability(main, false);
        pending = {main, kind: result, tick};
      }
    } else {
      const result = kind === 'shell.showRightFeed' ? 'right' : 'wrong';
      sourceFailure(armed?.main === main && armed.kind === result && armed.tick === tick, 'ANSWER_SELECTION');
      const chosen = selectHostFeedback(result, Math.floor(runtime.random() * (result === 'right' ? 4 : 3)));
      const spec = receivers.find(candidate => candidate.name === chosen.instanceName);
      const clip = spec && feedback(main, spec);
      sourceFailure(spec && clip && main.childByName(spec.name) === clip, 'RECEIVER');
      runtime.shell.set('intMc_Name', chosen.branchIndex);
      active.set(clip, spec);
      clip.set('_visible', true);
      clip.gotoCmd(2, true);
      clip.set('_x', 5);
      runtime.callMethod(runtime.Global.get('gSound'), 'setVolume', [runtime.Global.get('VolLevel')], null);
    }
    return true;
  }

  function callback(call: HostCall): void {
    if (!handle(call)) previous?.(call);
  }

  const controller: Controller = {
    afterSourceUpdate() {
      pending = null;
      const main = currentMain();
      for (const [clip, spec] of active) {
        if (!main || feedback(main, spec) !== clip || clip.frame === 1 && !clip.playing) active.delete(clip);
      }
    },
    dispose() {
      pending = null;
      active.clear();
      if (runtime.hostCb === callback) runtime.hostCb = previous;
      if (owners.get(runtime) === controller) owners.delete(runtime);
    },
    blocksContinue() {
      const main = currentMain();
      return Boolean(main && heldQuestion(main));
    },
    activeStream(clip, stream) {
      const main = currentMain(), spec = active.get(clip);
      if (!main || !spec) return false;
      const streamLast = 'streamLast' in spec ? spec.streamLast : spec.last;
      if (feedback(main, spec) !== clip || !clip.ancestorsVisible() || !clip.playing ||
          clip.frame < spec.first || clip.frame > streamLast || clip.stream !== stream || runtime.streamsByTimeline.get(spec.id) !== stream ||
          stream.timeline !== spec.id || stream.src !== 'media/' + spec.file || stream.rate !== 22050 || stream.samples !== spec.samples ||
          stream.frames.length !== streamLast - spec.first + 1) return false;
      const first = stream.frames[0], last = stream.frames.at(-1);
      return first?.[0] === spec.first && first[1] === 0 && last?.[0] === streamLast && last[1] === spec.lastSample;
    },
  };
  owners.set(runtime, controller);
  runtime.hostCb = callback;
  return controller;
}

import {ButtonObj, MovieClip, TextFieldObj, type Runtime, type DisplayObject} from './display';
import type {HostCall, PageData, StreamInfo} from './types';
import {DAT_L06_P026_SOURCE_FEEDBACK, GEO_L03_P046_SOURCE_FEEDBACK, GEO_L06_P052_SOURCE_FEEDBACK, NMS_L10_P045_SOURCE_FEEDBACK, ALG_L09_P020_SOURCE_FEEDBACK, DAT_L04_P024_SOURCE_FEEDBACK, ALG_L09_P016_SOURCE_RIGHT, DAT_L04_P036_SOURCE_FEEDBACK, NMS_L07_P025_SOURCE_FEEDBACK, sourceFeedbackSuccessorBinding} from './source-feedback-successor-binding';
import type {LessonHostRequest} from '../lesson-host-contract';
import {selectHostFeedback} from '../g678-advanced-manual/host-feedback-selector';
import {datL3FeedbackBinding, datL3FeedbackReturned, datL3PreincrementFeedbackReturned, datL3PreincrementRepeatFeedbackReturned, type DatL3FeedbackBinding, type DatL3FeedbackBranch, type DatL3Placement} from './dat-l03-feedback-source-binding';

type CounterSnapshot = Readonly<{present: boolean; value: unknown}>;
type Options = Readonly<{
  validatedDataSha256: string; seed: number; isCurrent: () => boolean;
  onRequest?: (request: LessonHostRequest) => void;
}>;
const owners = new WeakMap<Runtime, DatL3FeedbackHost>();

export function nmsL07P025FeedbackBlocksShellContinue(runtime: Runtime): boolean {
  return owners.get(runtime)?.blocksNmsL07P025ShellContinue() ?? false;
}
export function datL04P036FeedbackBlocksShellContinue(runtime: Runtime): boolean {
  return owners.get(runtime)?.blocksDatL04P036ShellContinue() ?? false;
}
export function datL04P024FeedbackBlocksShellContinue(runtime: Runtime): boolean {
  return owners.get(runtime)?.blocksDatL04P024ShellContinue() ?? false;
}
export function algL09P020FeedbackBlocksShellContinue(runtime: Runtime): boolean {
  return owners.get(runtime)?.blocksAlgL09P020ShellContinue() ?? false;
}
export function nmsL10P045AnswerQuizBlocksShellContinue(runtime: Runtime): boolean {
  return owners.get(runtime)?.blocksNmsL10P045AnswerQuizContinue() ?? false;
}
const algL09P020SpanishFeedbackTracks = new Map<number, {src: string; firstFrame: number}>([
  [168, {src: "media/stream6_tl168.mp3", firstFrame: 2}],
  [148, {src: "media/stream5_tl148.mp3", firstFrame: 2}],
  [134, {src: "media/stream4_tl134.mp3", firstFrame: 2}],
  [66, {src: "media/stream0_tl66.mp3", firstFrame: 2}],
  [95, {src: "media/stream2_tl95.mp3", firstFrame: 2}],
  [109, {src: "media/stream3_tl109.mp3", firstFrame: 3}],
  [78, {src: "media/stream1_tl78.mp3", firstFrame: 2}],
]);
export function hasAlgL09P016SpanishFeedback(data: PageData, validatedDataSha256: string): boolean {
  const binding = ALG_L09_P016_SOURCE_RIGHT;
  return data.placement.animationId === binding.animationId && data.source.sha256 === binding.sourceSha256 &&
    data.source.bytes === binding.sourceBytes && data.source.swfVersion === 6 &&
    validatedDataSha256 === binding.dataSha256 && data.spanishAudio === 'media/spanish.mp3';
}
export function isActiveAlgL09P016FeedbackStream(runtime: Runtime, clip: MovieClip, stream: StreamInfo): boolean {
  return owners.get(runtime)?.ownsAlgL09P016FeedbackStream(clip, stream) ?? false;
}
export function hasAlgL09P020SpanishFeedback(data: PageData, validatedDataSha256: string): boolean {
  return data.placement.animationId === ALG_L09_P020_SOURCE_FEEDBACK.animationId && data.spanishAudio === 'media/spanish.mp3' &&
    sourceFeedbackSuccessorBinding(data.placement.animationId, data.source.sha256, validatedDataSha256) === ALG_L09_P020_SOURCE_FEEDBACK;
}
export function isActiveAlgL09P020FeedbackStream(runtime: Runtime, clip: MovieClip, stream: StreamInfo): boolean {
  return owners.get(runtime)?.ownsAlgL09P020FeedbackStream(clip, stream) ?? false;
}
const p038SpanishFeedbackPage = 'shared-dat001-l02-p038';
const p038SpanishFeedbackTracks = new Map<number, string>([
  [497, 'media/stream2_tl497.mp3'],
  [451, 'media/stream0_tl451.mp3'],
  [466, 'media/stream1_tl466.mp3'],
  [613, 'media/stream8_tl613.mp3'],
  [592, 'media/stream7_tl592.mp3'],
  [578, 'media/stream6_tl578.wav'],
  [525, 'media/stream3_tl525.mp3'],
]);

export function hasP038SpanishFeedback(data: PageData, validatedDataSha256: string): boolean {
  const id = data.placement.animationId;
  if (id !== p038SpanishFeedbackPage || data.spanishAudio !== 'media/spanish.mp3') return false;
  const binding = sourceFeedbackSuccessorBinding(id, data.source.sha256, validatedDataSha256);
  return binding?.main.characterId === 626 && binding.main.questionFrame === 55;
}

export function isActiveP038FeedbackStream(runtime: Runtime, clip: MovieClip, stream: StreamInfo): boolean {
  return owners.get(runtime)?.ownsP038FeedbackStream(clip, stream) ?? false;
}
const p025SpanishFeedbackTracks = new Map<number, string>([
  [210, 'media/stream6_tl210.mp3'],
  [194, 'media/stream5_tl194.mp3'],
  [242, 'media/stream7_tl242.mp3'],
  [133, 'media/stream2_tl133.mp3'],
  [68, 'media/stream0_tl68.mp3'],
  [169, 'media/stream4_tl169.mp3'],
  [141, 'media/stream3_tl141.mp3'],
]);

export function hasNmsL07P025SpanishFeedback(data: PageData, validatedDataSha256: string): boolean {
  const id = data.placement.animationId;
  return id === NMS_L07_P025_SOURCE_FEEDBACK.animationId && data.spanishAudio === 'media/spanish.mp3' &&
    sourceFeedbackSuccessorBinding(id, data.source.sha256, validatedDataSha256) === NMS_L07_P025_SOURCE_FEEDBACK;
}

export function isActiveNmsL07P025FeedbackStream(runtime: Runtime, clip: MovieClip, stream: StreamInfo): boolean {
  return owners.get(runtime)?.ownsNmsL07P025FeedbackStream(clip, stream) ?? false;
}
const p036SpanishFeedbackTracks = new Map<number, {src: string; firstFrame: number}>([
  [179, {src: 'media/stream1_tl179.mp3', firstFrame: 2}],
  [191, {src: 'media/stream2_tl191.mp3', firstFrame: 2}],
  [219, {src: 'media/stream3_tl219.mp3', firstFrame: 2}],
  [294, {src: 'media/stream6_tl294.mp3', firstFrame: 2}],
  [308, {src: 'media/stream7_tl308.mp3', firstFrame: 3}],
  [236, {src: 'media/stream4_tl236.mp3', firstFrame: 2}],
  [262, {src: 'media/stream5_tl262.mp3', firstFrame: 2}],
]);

export function hasDatL04P024SpanishFeedback(data: PageData, validatedDataSha256: string): boolean {
  const id = data.placement.animationId;
  return id === DAT_L04_P024_SOURCE_FEEDBACK.animationId && data.spanishAudio === 'media/spanish.mp3' &&
    sourceFeedbackSuccessorBinding(id, data.source.sha256, validatedDataSha256) === DAT_L04_P024_SOURCE_FEEDBACK;
}

export function isActiveDatL04P024FeedbackStream(runtime: Runtime, clip: MovieClip, stream: StreamInfo): boolean {
  return owners.get(runtime)?.ownsDatL04P024FeedbackStream(clip, stream) ?? false;
}

export function hasDatL04P036SpanishFeedback(data: PageData, validatedDataSha256: string): boolean {
  const id = data.placement.animationId;
  return id === DAT_L04_P036_SOURCE_FEEDBACK.animationId && data.spanishAudio === 'media/spanish.mp3' &&
    sourceFeedbackSuccessorBinding(id, data.source.sha256, validatedDataSha256) === DAT_L04_P036_SOURCE_FEEDBACK;
}

export function isActiveDatL04P036FeedbackStream(runtime: Runtime, clip: MovieClip, stream: StreamInfo): boolean {
  return owners.get(runtime)?.ownsDatL04P036FeedbackStream(clip, stream) ?? false;
}
const p046SpanishFeedbackTracks = new Map<number, {src: string; firstFrame: number}>([
  [30, {src: "media/stream0_tl30.mp3", firstFrame: 2}],
  [42, {src: "media/stream1_tl42.mp3", firstFrame: 2}],
  [70, {src: "media/stream2_tl70.mp3", firstFrame: 2}],
  [87, {src: "media/stream3_tl87.mp3", firstFrame: 2}],
  [113, {src: "media/stream4_tl113.mp3", firstFrame: 2}],
  [145, {src: "media/stream5_tl145.mp3", firstFrame: 2}],
  [159, {src: "media/stream6_tl159.mp3", firstFrame: 3}],
]);

export function hasGeoL03P046SpanishFeedback(data: PageData, validatedDataSha256: string): boolean {
  const id = data.placement.animationId;
  return id === GEO_L03_P046_SOURCE_FEEDBACK.animationId && data.spanishAudio === 'media/spanish.mp3' &&
    sourceFeedbackSuccessorBinding(id, data.source.sha256, validatedDataSha256) === GEO_L03_P046_SOURCE_FEEDBACK;
}

export function isActiveGeoL03P046FeedbackStream(runtime: Runtime, clip: MovieClip, stream: StreamInfo): boolean {
  return owners.get(runtime)?.ownsGeoL03P046FeedbackStream(clip, stream) ?? false;
}

const p026SpanishFeedbackTracks = new Map<number, {src: string; firstFrame: number}>([
  [171, {src: "media/stream0_tl171.mp3", firstFrame: 2}],
  [183, {src: "media/stream1_tl183.mp3", firstFrame: 2}],
  [195, {src: "media/stream2_tl195.mp3", firstFrame: 2}],
  [283, {src: "media/stream6_tl283.mp3", firstFrame: 3}],
  [227, {src: "media/stream3_tl227.mp3", firstFrame: 2}],
  [263, {src: "media/stream5_tl263.mp3", firstFrame: 2}],
  [235, {src: "media/stream4_tl235.mp3", firstFrame: 2}],
]);

export function hasDatL06P026SpanishFeedback(data: PageData, validatedDataSha256: string): boolean {
  const id = data.placement.animationId;
  return id === DAT_L06_P026_SOURCE_FEEDBACK.animationId && data.spanishAudio === 'media/spanish.mp3' &&
    sourceFeedbackSuccessorBinding(id, data.source.sha256, validatedDataSha256) === DAT_L06_P026_SOURCE_FEEDBACK;
}

export function isActiveDatL06P026FeedbackStream(runtime: Runtime, clip: MovieClip, stream: StreamInfo): boolean {
  return owners.get(runtime)?.ownsDatL06P026FeedbackStream(clip, stream) ?? false;
}

const p052SpanishFeedbackTracks = new Map<number, {src: string; firstFrame: number}>([
  [56, {src: "media/stream1_tl56.mp3", firstFrame: 3}],
  [42, {src: "media/stream0_tl42.mp3", firstFrame: 2}],
  [67, {src: "media/stream2_tl67.mp3", firstFrame: 2}],
  [141, {src: "media/stream6_tl141.mp3", firstFrame: 3}],
  [120, {src: "media/stream5_tl120.mp3", firstFrame: 3}],
  [106, {src: "media/stream4_tl106.mp3", firstFrame: 2}],
  [80, {src: "media/stream3_tl80.mp3", firstFrame: 1}],
]);

export function hasGeoL06P052SpanishFeedback(data: PageData, validatedDataSha256: string): boolean {
  const id = data.placement.animationId;
  return id === GEO_L06_P052_SOURCE_FEEDBACK.animationId && data.spanishAudio === 'media/spanish.mp3' &&
    sourceFeedbackSuccessorBinding(id, data.source.sha256, validatedDataSha256) === GEO_L06_P052_SOURCE_FEEDBACK;
}

export function isActiveGeoL06P052FeedbackStream(runtime: Runtime, clip: MovieClip, stream: StreamInfo): boolean {
  return owners.get(runtime)?.ownsGeoL06P052FeedbackStream(clip, stream) ?? false;
}

export function geoL06P052AnswerQuizBlocksShellContinue(runtime: Runtime): boolean {
  return owners.get(runtime)?.blocksGeoL06P052AnswerQuizContinue() ?? false;
}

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
  private p016Selected = false;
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
  blocksNmsL07P025ShellContinue(): boolean {
    return this.binding === NMS_L07_P025_SOURCE_FEEDBACK && this.current() &&
      (this.lock !== null || this.active !== null || this.pendingReturn !== null);
  }
  blocksDatL04P036ShellContinue(): boolean {
    return this.binding === DAT_L04_P036_SOURCE_FEEDBACK && this.current() &&
      (this.lock === 'answer' || this.active !== null || this.pendingReturn !== null);
  }
  blocksDatL04P024ShellContinue(): boolean {
    return this.binding === DAT_L04_P024_SOURCE_FEEDBACK && this.current() &&
      (this.lock !== null || this.active !== null || this.pendingReturn !== null);
  }
  blocksAlgL09P020ShellContinue(): boolean {
    return this.binding === ALG_L09_P020_SOURCE_FEEDBACK && this.current() &&
      (this.lock !== null || this.active !== null || this.pendingReturn !== null);
  }
  blocksNmsL10P045AnswerQuizContinue(): boolean {
    return this.binding === NMS_L10_P045_SOURCE_FEEDBACK && this.main()?.frame === this.binding.main.questionFrame;
  }
  blocksGeoL06P052AnswerQuizContinue(): boolean {
    return this.binding === GEO_L06_P052_SOURCE_FEEDBACK && this.main()?.frame === this.binding.main.questionFrame;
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
  ownsP038FeedbackStream(clip: MovieClip, stream: StreamInfo): boolean {
    const active = this.active;
    if (this.binding.animationId !== p038SpanishFeedbackPage || active?.clip !== clip || clip.rt !== this.runtime ||
        this.options.validatedDataSha256 !== this.binding.dataSha256 || this.data.source.sha256 !== this.binding.sourceSha256) return false;
    const main = this.main();
    // The original Close resumes the same selected wrong clip.
    return main !== null && this.question(main) && this.feedback(main, active.binding) === clip &&
      clip.ancestorsVisible() && clip.playing && clip.frame >= 2 && clip.frame <= active.binding.frameCount &&
      clip.stream === stream && this.runtime.streamsByTimeline.get(clip.charId) === stream &&
      stream.timeline === clip.charId && p038SpanishFeedbackTracks.get(clip.charId) === stream.src;
  }
  ownsNmsL07P025FeedbackStream(clip: MovieClip, stream: StreamInfo): boolean {
    const active = this.active;
    if (this.binding !== NMS_L07_P025_SOURCE_FEEDBACK || active?.clip !== clip || clip.rt !== this.runtime ||
        this.options.validatedDataSha256 !== this.binding.dataSha256 || this.data.source.sha256 !== this.binding.sourceSha256) return false;
    const main = this.main();
    return main !== null && this.question(main) && this.feedback(main, active.binding) === clip &&
      clip.ancestorsVisible() && clip.playing && clip.frame >= 2 && clip.frame <= active.binding.frameCount &&
      clip.stream === stream && this.runtime.streamsByTimeline.get(clip.charId) === stream && this.data.streams.includes(stream) &&
      stream.timeline === clip.charId && stream.rate === 22050 && p025SpanishFeedbackTracks.get(clip.charId) === stream.src;
  }
  ownsDatL04P024FeedbackStream(clip: MovieClip, stream: StreamInfo): boolean {
    if (clip.charId !== 192 || clip.depth !== 223 || this.active?.binding.kind !== 'right') return false;
    const last = stream.frames.at(-1);
    return last?.[0] === 28 && last[1] === 47232 &&
      this.ownsSelectedSpanishFeedbackStream(DAT_L04_P024_SOURCE_FEEDBACK, clip, stream, {src: 'media/stream3_tl192.mp3', firstFrame: 2});
  }
  ownsDatL04P036FeedbackStream(clip: MovieClip, stream: StreamInfo): boolean {
    return this.ownsSelectedSpanishFeedbackStream(DAT_L04_P036_SOURCE_FEEDBACK, clip, stream, p036SpanishFeedbackTracks.get(clip.charId));
  }
  ownsGeoL03P046FeedbackStream(clip: MovieClip, stream: StreamInfo): boolean {
    return this.options.isCurrent() && this.ownsSelectedSpanishFeedbackStream(
      GEO_L03_P046_SOURCE_FEEDBACK, clip, stream, p046SpanishFeedbackTracks.get(clip.charId));
  }
  private ownsSelectedSpanishFeedbackStream(binding: DatL3FeedbackBinding, clip: MovieClip, stream: StreamInfo,
    track: {src: string; firstFrame: number} | undefined): boolean {
    const active = this.active;
    if (this.binding !== binding || active?.clip !== clip || !track || clip.rt !== this.runtime ||
        this.options.validatedDataSha256 !== this.binding.dataSha256 || this.data.source.sha256 !== this.binding.sourceSha256) return false;
    const main = this.main();
    return main !== null && this.question(main) && this.feedback(main, active.binding) === clip &&
      clip.ancestorsVisible() && clip.playing && clip.frame >= track.firstFrame && clip.frame <= active.binding.frameCount &&
      clip.stream === stream && this.runtime.streamsByTimeline.get(clip.charId) === stream && this.data.streams.includes(stream) &&
      stream.timeline === clip.charId && stream.rate === 22050 && stream.src === track.src &&
      stream.frames[0]?.[0] === track.firstFrame && stream.frames[0]?.[1] === 0;
  }
  ownsAlgL09P016FeedbackStream(clip: MovieClip, stream: StreamInfo): boolean {
    const selected = this.active;
    if (this.binding !== ALG_L09_P016_SOURCE_RIGHT || selected?.clip !== clip ||
        selected.binding.kind !== 'right' || clip.charId !== 71 || clip.rt !== this.runtime ||
        !hasAlgL09P016SpanishFeedback(this.data, this.options.validatedDataSha256)) return false;
    const main = this.main(), last = stream.frames.at(-1);
    return main !== null && this.question(main) && this.feedback(main, selected.binding) === clip &&
      clip.ancestorsVisible() && clip.playing && clip.frame >= 2 && clip.frame <= selected.binding.frameCount &&
      clip.stream === stream && this.runtime.streamsByTimeline.get(71) === stream && this.data.streams.includes(stream) &&
      stream.timeline === 71 && stream.src === 'media/stream2_tl71.mp3' && stream.rate === 22050 &&
      stream.samples === 48960 && stream.frames.length === 27 &&
      stream.frames[0]?.[0] === 2 && stream.frames[0][1] === 0 && last?.[0] === 28 && last[1] === 47232;
  }
  ownsAlgL09P020FeedbackStream(clip: MovieClip, stream: StreamInfo): boolean {
    const selected = this.active, track = algL09P020SpanishFeedbackTracks.get(clip.charId);
    if (this.binding !== ALG_L09_P020_SOURCE_FEEDBACK || selected?.clip !== clip || !track || clip.rt !== this.runtime ||
        this.options.validatedDataSha256 !== this.binding.dataSha256 || this.data.source.sha256 !== this.binding.sourceSha256) return false;
    const main = this.main();
    return main !== null && this.question(main) && this.feedback(main, selected.binding) === clip &&
      clip.ancestorsVisible() && clip.playing && clip.frame >= track.firstFrame && clip.frame <= selected.binding.frameCount &&
      clip.stream === stream && this.runtime.streamsByTimeline.get(clip.charId) === stream && this.data.streams.includes(stream) &&
      stream.timeline === clip.charId && stream.src === track.src && stream.rate === 22050 &&
      stream.frames[0]?.[0] === track.firstFrame && stream.frames[0]?.[1] === 0;
  }
  ownsDatL06P026FeedbackStream(clip: MovieClip, stream: StreamInfo): boolean {
    const active = this.active, track = p026SpanishFeedbackTracks.get(clip.charId);
    if (this.binding !== DAT_L06_P026_SOURCE_FEEDBACK || active?.clip !== clip || !track || clip.rt !== this.runtime ||
        this.options.validatedDataSha256 !== this.binding.dataSha256 || this.data.source.sha256 !== this.binding.sourceSha256) return false;
    const main = this.main();
    return main !== null && this.question(main) && this.feedback(main, active.binding) === clip &&
      clip.ancestorsVisible() && clip.playing && clip.frame >= Math.max(2, track.firstFrame) && clip.frame <= active.binding.frameCount &&
      clip.stream === stream && this.runtime.streamsByTimeline.get(clip.charId) === stream && this.data.streams.includes(stream) &&
      stream.timeline === clip.charId && stream.src === track.src && stream.rate === 22050 &&
      stream.frames[0]?.[0] === track.firstFrame && stream.frames[0]?.[1] === 0;
  }
  ownsGeoL06P052FeedbackStream(clip: MovieClip, stream: StreamInfo): boolean {
    const active = this.active, track = p052SpanishFeedbackTracks.get(clip.charId);
    if (this.binding !== GEO_L06_P052_SOURCE_FEEDBACK || active?.clip !== clip || !track || clip.rt !== this.runtime ||
        this.options.validatedDataSha256 !== this.binding.dataSha256 || this.data.source.sha256 !== this.binding.sourceSha256) return false;
    const main = this.main();
    return main !== null && this.question(main) && this.feedback(main, active.binding) === clip &&
      clip.ancestorsVisible() && clip.playing && clip.frame >= Math.max(2, track.firstFrame) && clip.frame <= active.binding.frameCount &&
      clip.stream === stream && this.runtime.streamsByTimeline.get(clip.charId) === stream && this.data.streams.includes(stream) &&
      stream.timeline === clip.charId && stream.src === track.src && stream.rate === 22050 &&
      stream.frames[0]?.[0] === track.firstFrame && stream.frames[0]?.[1] === 0;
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
    if (this.binding.counterTiming === 'source-close-increment-repeat') {
      requireSource(typeof count === 'number' && Number.isSafeInteger(count) && count >= 0 &&
        (kind === 'right' || count < Number.MAX_SAFE_INTEGER), 'AUTHORED_TRY_COUNT');
      return count;
    }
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
    // These bindings use the runtime draw required by their IndexMI selector.
    const cardinality = kind === 'wrong' ? 3 : 4;
    const sourceRandom = this.binding === GEO_L06_P052_SOURCE_FEEDBACK || this.binding === GEO_L03_P046_SOURCE_FEEDBACK ||
      this.binding === DAT_L06_P026_SOURCE_FEEDBACK;
    const selected = selectHostFeedback(kind, sourceRandom
      ? Math.floor(this.runtime.random() * cardinality) : (this.options.seed + this.attempts) >>> 0);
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
  // This page owns both wrong branches. The shared shell only supplies its
  // original four-way right selector, including the missing receiver.
  private handleP016Right(call: HostCall): boolean {
    if (call.kind !== 'shell.disableQuizButton' && call.kind !== 'shell.showRightFeed') return false;
    const main = this.main();
    requireSource(main && this.question(main), 'P016_RIGHT_QUESTION');
    requireSource(call.tick === this.runtime.tickCount && call.args.length === 0, 'P016_RIGHT_CALL');
    if (call.kind === 'shell.disableQuizButton') {
      if (this.active) {
        const {clip, binding} = this.active;
        requireSource(!this.pendingReturn && this.feedback(main, binding) === clip &&
          clip.frame === binding.frameCount && !clip.playing, 'P016_RIGHT_EXIT');
        this.pendingReturn = {clip, kind: 'right', countBefore: this.count()};
        this.active = null;
      }
      return true; // No AnsBtn or NMHBtn instances on this page.
    }

    const source = ALG_L09_P016_SOURCE_RIGHT, submit = this.button(main, source.submit);
    const previous = this.runtime.hostLog.at(-2);
    requireSource(!this.p016Selected && submit && submit.get('enabled') === false &&
      main.get('boolSubmitClicked') === true && previous?.length === 2 &&
      previous[0] === call.tick && previous[1] === 'shell.disableQuizButton' &&
      !this.runtime.mouse.down && this.runtime.hitTestFn?.(submit, this.runtime.mouse.x, this.runtime.mouse.y) === true &&
      source.fields.every(spec => {
        const field = main.children.get(spec.depth);
        return field instanceof TextFieldObj && field.parentClip === main && field.rt === this.runtime && !field.removed &&
          field.name === spec.name && field.charId === spec.characterId && field.def === this.data.dictionary[spec.characterId] &&
          field.ancestorsVisible() && sameMatrix(field, spec.matrix) && field.textValue === spec.answer;
      }), 'P016_RIGHT_SUBMIT');
    this.count();
    const selected = selectHostFeedback('right', this.options.seed);
    const spec = source.feedback.find(row => row.name === selected.instanceName);
    const clip = spec ? this.feedback(main, spec) : null;
    if (!spec) {
      requireSource(selected.branchIndex === source.absentRightSlot &&
        main.childByName(selected.instanceName) === null, 'P016_RIGHT_ABSENT_RECEIVER');
    } else requireSource(clip && clip.frame === 1 && !clip.playing, 'P016_RIGHT_RECEIVER');
    this.p016Selected = true;
    this.runtime.shell.set('intMc_Name', selected.branchIndex);
    if (spec && clip) {
      this.active = {clip, binding: spec};
      clip.set('_visible', true); clip.gotoCmd(2, true); clip.set('_x', 5);
    }
    this.runtime.callMethod(this.runtime.Global.get('gSound'), 'setVolume', [this.runtime.Global.get('VolLevel')], null);
    if (spec && clip) this.options.onRequest?.({type: 'record-practice-feedback', interactionId: source.animationId,
      outcome: 'correct', branchIndex: selected.branchIndex, branchCount: selected.cardinality});
    return true;
  }

  private handle(call: HostCall): boolean {
    if (this.binding === ALG_L09_P016_SOURCE_RIGHT) return this.handleP016Right(call);
    if (this.binding.helpMode === 'source-absent' && call.kind === 'shell.doNeedMoreHelp')
      requireSource(false, 'SOURCE_HELP_ABSENT');
    if (call.kind === 'startDrag' && this.binding.drag) {
      const main = this.main(); if (main) this.beginDrag(call, main); return false;
    }
    if (!['shell.disableQuizButton', 'shell.enableQuizButton', 'shell.showWrongFeed', 'shell.showRightFeed'].includes(call.kind)) return false;
    const main = this.main();
    // A different source/main identity keeps its original host route.
    if (!main || this.binding === NMS_L10_P045_SOURCE_FEEDBACK && main.frame !== this.binding.main.questionFrame) return false;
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
    if (!main || this.runtime.queue.length) return;
    if (this.binding === ALG_L09_P016_SOURCE_RIGHT) {
      if (!returned) return;
      requireSource(this.runtime.Global.get('quizSection') === false &&
        this.runtime.Global.get('quizTryCount') === returned.countBefore, 'P016_RIGHT_RETURN_STATE');
      // The source stops #71 at f28 and plays #81. Main f271 removes all
      // three feedback placements. Leave that removal to the source.
      if (main.frame === this.binding.main.questionFrame) {
        requireSource(main.playing && !returned.clip.removed && returned.clip.frame === 28 &&
          !returned.clip.playing, 'P016_RIGHT_RETURN_FRAME');
        return;
      }
      requireSource(main.frame > this.binding.main.questionFrame && returned.clip.removed, 'P016_RIGHT_SOURCE_REMOVAL');
      this.pendingReturn = null;
      this.options.onRequest?.({type: 'reset-practice-feedback', interactionId: this.binding.animationId});
      return;
    }
    // These exact source frames set quizSection but rely on IndexMI's quiz
    // branch to stop the main animation while its feedback children can tick.
    if (this.binding.shellQuizHold && main.playing && main.frame === this.binding.main.questionFrame &&
        this.runtime.Global.get('quizSection') === true) {
      requireSource(this.count() === 0 && this.binding.answers.every(spec => this.button(main, spec)) &&
        this.binding.feedback.every(spec => this.feedback(main, spec)), 'SOURCE_SHELL_QUIZ_HOLD');
      this.runtime.callMethod(main, 'stop', [], null);
    }
    // Public Continue may advance P026 before the source feedback tail. The
    // next source frame removes the feedback owner, retiring only this request.
    if (this.binding === DAT_L06_P026_SOURCE_FEEDBACK && this.active && main.frame > this.binding.main.questionFrame) {
      this.active = null;
      this.options.onRequest?.({type: 'reset-practice-feedback', interactionId: this.binding.animationId});
    }
    if (!returned) return;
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
  const data = runtime.page, binding: DatL3FeedbackBinding | null = datL3FeedbackBinding(data.placement.animationId, data.source.sha256, options.validatedDataSha256) ??
    sourceFeedbackSuccessorBinding(data.placement.animationId, data.source.sha256, options.validatedDataSha256) ??
    (data.placement.animationId === ALG_L09_P016_SOURCE_RIGHT.animationId &&
      data.source.sha256 === ALG_L09_P016_SOURCE_RIGHT.sourceSha256 &&
      options.validatedDataSha256 === ALG_L09_P016_SOURCE_RIGHT.dataSha256 ? ALG_L09_P016_SOURCE_RIGHT : null);
  if (binding && (Boolean(binding.shellQuizHold) !== (binding.counterTiming === 'source-close-increment-repeat') ||
      binding.counterTiming === 'source-close-increment-repeat' && binding.helpMode !== 'source-absent' ||
      binding.counterTiming !== undefined && binding.counterTiming !== 'source-no-counter-repeat' && binding.counterTiming !== 'source-release-preincrement-threshold2' && binding.counterTiming !== 'source-release-preincrement-repeat' && binding.counterTiming !== 'source-close-increment-repeat' ||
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

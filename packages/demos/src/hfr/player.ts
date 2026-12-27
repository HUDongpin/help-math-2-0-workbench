// HFR runtime · HfrPlayer: runs one compiled page (data + generated TypeScript
// module) at the SWF frame rate, renders it, plays its audio and forwards input.
// The host owns everything outside the stage: it starts, pauses and destroys
// the player and reads progress back.
/* eslint-disable @typescript-eslint/no-explicit-any */
import {bindTechnicalOwner,bindTechnicalLifecycle,technicalObjectId,publishTechnicalCommit,publishTechnicalState,retireTechnicalObservation,type TechnicalOwner} from '../technical-observation-v1';
import {GEO_L05_P035_DATUM_SHA, withGeoL05P035WrongDrop} from './geo-l05-p035-drag-feedback';
import {withTrustedAlgL2StartRelease, withTrustedDatPairedGameStartRelease, withTrustedGeoP046HelpPress} from "../lesson-host-contract";
import {activatePageSession, isPageSessionCurrent, releasePageSession, resolvePageSessionData, type PageSessionLease} from "./session";
import type {LessonRuntime, RuntimeLease} from "./lesson-runtime";
import {NMS_L10_P039_DATA, withNmsL10P039Release, DAT_L03_P027_WRONG_DATUM_SHA, GEO_L01_P049_FIRST_CLOSE_DATUM_SHA, P031_EARLY_BOARD_DATUM_SHA, bindP041MouseCursor, ButtonObj, MovieClip, Runtime, type DisplayObject } from "./display";
import { Renderer } from "./render";
import {requiresTrustedHfrP027Glossary,activateHfrSourceHtmlGlossaryControl,isHfrSourceHtmlGlossaryControlCurrent,sameHfrSourceHtmlGlossaryTarget,type HfrSourceHtmlGlossaryControl} from './source-canvas-glossary';
import { AudioEngine } from "./audio";
import {hasNmsL08P050Q8SpanishFeedback, isActiveNmsL08P050Q8WrongStream} from "./nms-l04-p019-typed-fields";
import {hasGeoL4SpanishFeedback, isActiveGeoL4FeedbackStream} from "./geo-l04-feedback-source";
import {hasGeoL01P035SpanishFeedback, isActiveGeoL01P035FeedbackStream} from "./geo-l01-p035-feedback-source";
import {hasGeoL06P043SpanishFeedback, isActiveGeoL06P043FeedbackStream} from "./geo-l06-p043-feedback-source";
import {hasGeoL06P044SpanishFeedback} from "./geo-l06-p044-feedback-source";
import {hasDatL06P026SpanishFeedback, isActiveDatL06P026FeedbackStream, hasGeoL03P046SpanishFeedback, isActiveGeoL03P046FeedbackStream, hasGeoL06P052SpanishFeedback, isActiveGeoL06P052FeedbackStream, hasAlgL09P016SpanishFeedback, hasAlgL09P020SpanishFeedback, hasDatL04P024SpanishFeedback, hasDatL04P036SpanishFeedback, hasNmsL07P025SpanishFeedback, hasP038SpanishFeedback,
  isActiveAlgL09P016FeedbackStream, isActiveAlgL09P020FeedbackStream, isActiveDatL04P024FeedbackStream, isActiveDatL04P036FeedbackStream, isActiveNmsL07P025FeedbackStream, isActiveP038FeedbackStream} from "./dat-l03-feedback-host";
import type { HostCall, PageData, PageFactory, StreamInfo } from "./types";
import type {HfrReducedMotionState} from "./reduced-motion";
import {hfrEndOfPageStop, hfrForgetQuizHold, hfrNoteQuizSectionAtEntry, hfrQuizHeld, hfrQuizHoldAutoResume, hfrQuizHoldMemory, hfrShellContinue} from "./quiz-hold";
import {HFR_SOURCE_POINTER_LIMIT,sourceObservationRequested,snapshotHfrSource,locateHfrSourceControl,readHfrSourcePaths,ownSourcePointer,sourceObjectFacts,sourceActionTrace,sourcePointerOutcome,type OwnedSourcePointer,type SourcePointerOutcome} from "./source-observation";

export interface HfrPlayerOptions {
  sourceHtmlControlRead?:(runtime:Runtime,query:Readonly<{path:string;logicalPath:string;ownerId:string;mode:'locate'|'facts'}>)=>Record<string,unknown>;
  sourceHtmlLinkAt?:(runtime:Runtime,point:readonly[number,number])=>HfrSourceHtmlGlossaryControl|null;
  onSourceHtmlLinkRelease?:(runtime:Runtime,control:HfrSourceHtmlGlossaryControl,point:readonly[number,number],release:()=>ReturnType<typeof activateHfrSourceHtmlGlossaryControl>)=>void;
  /** A configured page may redraw static source input mutations without ticking. */
  onSourcePointerMutation?: (runtime:Runtime) => void;
  onHost?: (call: HostCall) => void;
  /** Install a source-bound page adapter on each new/replayed lease before static initialization. */
  onRuntimeActivated?: (runtime:Runtime,dataSha256:string)=>void;
  readIndexMICalculator?: ()=>Readonly<Record<string,unknown>>|null;
  isActiveGeoL06P044FeedbackStream?: (runtime: Runtime, clip: MovieClip, stream: StreamInfo) => boolean;
  /** Optional native adapter for exact source buttons; other inputs keep their existing path. */
  sourceButtonInput?: (runtime: Runtime, button: DisplayObject, point: readonly [number, number] | null) => "allowed" | "blocked" | "unhandled";
  onSourceButtonRelease?: (runtime: Runtime, button: DisplayObject, point: readonly [number, number], release: () => void, trustedPrimary: boolean) => void;
  /** Fatal error after source activation; the player/media are stopped first. */
  onError?: (error: unknown) => void;
  onBeforeRender?: () => void;
  shouldSuppressText?: (runtime: Runtime, object: DisplayObject) => boolean;
  /** Read-only observation after each completed natural source tick, before the next catch-up tick. Not a paint callback. */
  onSourceTick?: () => void;
  /** Called after every rendered tick. */
  onTick?: () => void;
  /** Media/control changes are reported without advancing source scripts. */
  onMediaStateChange?: () => void;
  /** Opt-in for the shell Continue control and the 1.0 auto-resume after a quiz hold.
   * Absent: `quizHeld()` is always false and the page never auto-resumes.
   * `blocked` reports a host-side hold or overlay (for example a canvas glossary hold). */
  shellContinue?: Readonly<{blocked: () => boolean}>;
}

export interface HfrLoadOptions {
  readonly mathContent?: import('./math-corrections').MathContent;
  readonly replay?: number;
  /** False keeps every sound silent (server audio gate closed). */
  audio: boolean;
  reducedMotionState?: HfrReducedMotionState;
  session: PageSessionLease;
  dataSha256: string;
  seed?: number;
  /** Timeline used for progress: the clip owning the longest narration stream (0 = page root). */
  progressTimeline?: number;
}

export interface HfrProgress {
  readonly frame: number;
  readonly frameCount: number;
  readonly domain: string;
  /** No non-looping timeline is advancing (held for `SETTLE_TICKS`). */
  readonly settled: boolean;
  /** The progress timeline has reached its last frame at least once. */
  readonly reachedEnd: boolean;
}

export type HfrNarrationState = "unavailable" | "idle" | "playing" | "blocked";

const SETTLE_TICKS = 24; // 2 s at 12 fps
// Diagnostics must not retain an unbounded history of language toggles. An
// overflow is reported as incomplete evidence; playback remains unchanged.
const HTML_MEDIA_OBSERVATION_LIMIT = 64;

// GEO L3 P012 uses the same authored feedback stream on its three correct drops.
const P012_RELEASES = [
  { id: 18, depth: 13, name: "Pol_Mc5", phase: "ET" },
  { id: 22, depth: 17, name: "Pol_Mc3", phase: "ST" },
  { id: 20, depth: 15, name: "Pol_Mc2", phase: "IT" },
] as const;

type P012Feedback = {
  runtime: Runtime; lease: RuntimeLease; media: HTMLAudioElement; tick: number;
  main: MovieClip; actor: MovieClip; clip: MovieClip; stream: StreamInfo;
  score: number; box1: boolean; box2: boolean;
};

const P020_COACH_TILES = [
  {id: 82, depth: 29, name: "Scr_2"},
  {id: 86, depth: 39, name: "Scr_4"},
  {id: 88, depth: 44, name: "Scr_5"},
] as const;

const P020_COACH_BOXES = [
  {id: 76, depth: 18, name: "Mc_box2"},
  {id: 77, depth: 20, name: "Mc_box3"},
  {id: 78, depth: 22, name: "Mc_box4"},
] as const;

type P020Coach = {
  runtime: Runtime; lease: RuntimeLease; media: HTMLAudioElement; tick: number;
  main: MovieClip; actor: MovieClip; clip: MovieClip; stream: StreamInfo; count: number;
  boxes: {box: MovieClip; visible: boolean}[];
};

// A replay/route can reuse the Canvas node. Old owners must never restore a later owner's style.
const p041CursorOwners = new WeakMap<HTMLCanvasElement, object>();

export class HfrPlayer {
  private p041MouseCursor: { reset: () => void; dispose: () => void; refresh: () => void } | null = null;
  private session: PageSessionLease | null = null;
  private owner: LessonRuntime | null = null;
  private runtimeLease: RuntimeLease | null = null;
  private loadGeneration = 0;
  private playbackGeneration = 0;
  private observedReplay = 0;
  private sourcePointerRows:OwnedSourcePointer[]=[];
  private sourcePointerOverflow=0;
  private mediaIntent = 0;
  // Set only by the source step that actually had to wait. UI reads must not
  // ask source-side getters to evaluate the isolated voice again.
  private heldVoice: AudioEngine | null = null;
  private awaitingVoice(): boolean {
    const audio = this.heldVoice;
    return !!audio && this.running && audio === this.audio && this.rt?.audio === audio && audio.awaitingStreamResume;
  }
  lastError: unknown = null;
  get rt(): Runtime | null {
    return this.session && this.runtimeLease && isPageSessionCurrent(this.session) ? this.owner?.active(this.runtimeLease) ?? null : null;
  }
  renderer: Renderer;
  audio: AudioEngine | null = null;
  data: PageData | null = null;
  baseUrl = "";
  running = false;
  private raf = 0;
  private frameRequest: {ownerId: string|null}|null = null;
  private htmlMediaAudit = {rows: new Map<HTMLAudioElement, {mediaId: string; ownerId: string|null; pendingPlays: number}>(), overflow: 0};
  private lifecycleRead: {identity: TechnicalOwner; read: () => Record<string, unknown>}|null = null;
  private last = 0;
  private acc = 0;
  private destroyed = false;
  private handlers: [EventTarget, string, any][] = [];
  private audioAllowed = false;
  private staticSourceState = false;
  private sourceReleaseButton: DisplayObject | null = null;
  private sourceReleaseHtmlLink:HfrSourceHtmlGlossaryControl|null=null;
  private spanish: HTMLAudioElement | null = null;
  private reviewedStream?: string;
  private spanishWanted = false;
  private p012FeedbackSource = false;
  private p012Spanish: {
    media: HTMLAudioElement;
    phase: "waiting" | "rewind-requested" | "rewind-seeking" | "rewind-seeked" | "playing" | "ended" | "invalid";
    rewind: {current: () => boolean; seekedTime: number | null} | null;
  } | null = null;
  private p012Feedback: P012Feedback | null = null;
  private p020CoachSource = false;
  private p024FeedbackSource = false;
  private nmsL04P035MatchSource = false;
  private postEofFeedbackSpanish: {media: HTMLAudioElement; phase: 'waiting' | 'playing' | 'ended' | 'invalid'} | null = null;
  private isolatedSpanishFeedbackSource = false;
  private nmsL08P050Q8FeedbackSource = false;
  private geoL05P035LateFeedbackSource = false;
  private p020Coach: P020Coach | null = null;
  private narrationStopped = false;
  private spanishBlocked = false;
  private spanishListeners: (() => void)[] = [];
  private volume = 1;
  private progressTimeline = 0;
  private progressClip: MovieClip | null = null;
  private settledTicks = 0;
  private reachedEnd = false;
  /** 1.0 CurPlayFrame for the auto-resume, and the last source tick it checked. */
  private quizHoldMemory = hfrQuizHoldMemory();
  private quizHoldTick = -1;
  /** The auto-resume and (v6) the end-of-page stop as a step of the lesson VM's tick, so a throw fails the VM like a tick failure. */
  private readonly autoResumeStep = (): void => {this.autoResumeQuizHold(); this.endOfPageStop();};

  constructor(public canvas: HTMLCanvasElement, public opts: HfrPlayerOptions = {}) {
    this.renderer = new Renderer(canvas, "");
    this.renderer.shouldSuppressText = opts.shouldSuppressText;
  }

  async load(data: PageData, page: PageFactory, baseUrl: string, options: HfrLoadOptions): Promise<boolean> {
    this.teardown();
    const generation = ++this.loadGeneration;
    this.htmlMediaAudit = {rows: new Map(), overflow: 0};
    this.sourcePointerRows=[];this.sourcePointerOverflow=0;
    this.destroyed = false;
    this.lastError = null;
    this.session = options.session; this.observedReplay = options.replay ?? 0;
    data = resolvePageSessionData(options.session, data, page, options.dataSha256);
    this.data = data;
    this.p012FeedbackSource = data.placement.animationId === "shared-geo001-l03-p012" &&
      data.source.sha256 === "16c0e379aeaccc594e7869e1d8fbd2efc62a8aee5e777daa20c5984a774a575b" &&
      options.dataSha256 === "1543ab9a666f9d98b04df17d11a1bf339337b4a8732e3532b32ad5f8278d7bfb" &&
      data.spanishAudio === "media/spanish.mp3";
    this.p020CoachSource = data.placement.animationId === "shared-nms002-l03-p020" &&
      data.source.sha256 === "0e8d22623b6cc07982859563df7a87e88f5e59a93e6726b1f4722a1e4b553218" &&
      options.dataSha256 === "c7f71b4082191f4550059819a6204e2704b5d4fd943b8fa750e236b000519814" && data.spanishAudio === "media/spanish.mp3";
    this.p024FeedbackSource = hasDatL04P024SpanishFeedback(data, options.dataSha256);
    this.nmsL04P035MatchSource = data.placement.animationId === "shared-nms002-l04-p035" &&
      data.source.sha256 === "ce6c981b9ee5d1c550746c91581403a7cc59f095c385ad6f6e1c4219ecdb5278" &&
      options.dataSha256 === "c8694a453ead027091f6138bbaf6570c20dc46deae348e2ff029be6c6814f232" &&
      data.spanishAudio === "media/spanish.mp3";
    this.nmsL08P050Q8FeedbackSource = hasNmsL08P050Q8SpanishFeedback(data, options.dataSha256);
    this.geoL05P035LateFeedbackSource = data.placement.animationId === "shared-geo001-l05-p035" &&
      data.source.sha256 === "4fb606474ace3a511f2e5b72412e20edcd751cd93a801be374485e4c28ff80c5" &&
      options.dataSha256 === GEO_L05_P035_DATUM_SHA;
    this.isolatedSpanishFeedbackSource = this.p024FeedbackSource || this.nmsL04P035MatchSource || this.nmsL08P050Q8FeedbackSource ||
      this.geoL05P035LateFeedbackSource ||
      hasP038SpanishFeedback(data, options.dataSha256) ||
      hasNmsL07P025SpanishFeedback(data, options.dataSha256) || hasDatL04P036SpanishFeedback(data, options.dataSha256) ||
      hasAlgL09P016SpanishFeedback(data, options.dataSha256) || hasAlgL09P020SpanishFeedback(data, options.dataSha256) ||
      hasGeoL4SpanishFeedback(data, options.dataSha256) ||
      hasGeoL03P046SpanishFeedback(data, options.dataSha256) || hasDatL06P026SpanishFeedback(data, options.dataSha256) ||
      hasGeoL06P052SpanishFeedback(data, options.dataSha256) || hasGeoL06P043SpanishFeedback(data, options.dataSha256) ||
      hasGeoL01P035SpanishFeedback(data, options.dataSha256) ||
      (typeof this.opts.isActiveGeoL06P044FeedbackStream === "function" && hasGeoL06P044SpanishFeedback(data, options.dataSha256));
    this.baseUrl = baseUrl;
    this.audioAllowed = options.audio;
    this.narrationStopped = false;
    this.spanishBlocked = false;
    const {reducedMotionState} = options;
    this.staticSourceState = Boolean(reducedMotionState);
    this.progressTimeline = options.progressTimeline ?? 0;
    this.settledTicks = 0;
    this.reachedEnd = false;
    this.progressClip = null;
    this.quizHoldMemory = hfrQuizHoldMemory(); this.quizHoldTick = -1;
    const renderer = this.renderer = new Renderer(this.canvas, baseUrl);
    if (options.mathContent) {
      // Older callers supply just the reviewed page and language callback.
      // Resolve their paint functions once, before the first frame or input.
      const paint = options.mathContent.paint ?? (await import('./math-paint')).mathPaint;
      if (this.destroyed || generation !== this.loadGeneration || !isPageSessionCurrent(options.session)) return false;
      renderer.mathContent = {...options.mathContent, paint};
    }
    renderer.shouldSuppressText = this.opts.shouldSuppressText;
    const p043FirstWrong = data.placement.animationId === "shared-nms002-l09-p043" &&
      data.source.sha256 === "beccc261daecd58a0aac25b6279e6af50ae4dd376e54cfb3548f777c0cfee25c" &&
      options.dataSha256 === "5e3f3c5e6a1e8e578974c7f212422f3112d47977beb1762ae662fd3a34d54620";
    const feedbackTimeline = data.placement.animationId === "shared-dat001-l08-p024" &&
      data.source.sha256 === "05cc426f77bad0e62f6ed1c154e45bd4109c6a1de6ea9002888cbc8f1b1ec3a4" &&
      options.dataSha256 === "23506979835a7856e2b03bab018a6cf83e38dd678c893d1bca01e1b48977e420"
      ? 132 : this.nmsL04P035MatchSource ? 212 : p043FirstWrong ? 114 : null;
    const audio = this.audio = new AudioEngine(baseUrl, data.stage.fps, this.p012FeedbackSource || this.p020CoachSource || this.isolatedSpanishFeedbackSource
      ? (clip, stream) => {
        if (this.isolatedSpanishFeedbackSource) return this.currentIsolatedSpanishFeedbackStream(generation, data, clip, stream);
        const selected = this.currentP012Feedback() ?? this.currentP020Coach();
        return this.running && selected?.clip === clip && selected.stream === stream;
      } : undefined, feedbackTimeline === null ? undefined :
      (clip, stream) => {
        if (feedbackTimeline === 114) {
          return clip.charId === 114 && clip.depth === 126 && clip.name === "Mc_Feed1" &&
            clip.parentClip?.charId === 312 && stream.src === "media/stream0_tl114.mp3";
        }
        return clip.charId === feedbackTimeline && stream.src === `media/stream0_tl${feedbackTimeline}.mp3`;
      });
    audio.onStateChange = () => {
      if (generation !== this.loadGeneration || this.audio !== audio) return;
      if (this.runtimeLease && !this.rt && audio.ctx.state === "running") void audio.suspend().catch(() => undefined);
      this.reportMediaState();
    };
    audio.setEnabled(this.audioAllowed && !this.staticSourceState);
    audio.setMuted(!this.audioAllowed || this.staticSourceState);
    const narration = this.reviewedStream = options.mathContent?.page.narration;
    const audioSrcs = [...data.streams.map((s) => s.src).filter(s => s !== narration),
      ...Object.values<any>(data.dictionary).filter((d) => d.kind === "sound").map((d) => d.src)];
    if (narration) audioSrcs.push("media/math-main-en.mp3", "media/math-main-es.mp3");
    try {
      // The audited static states carry their own practice bindings. Load
      // them with the page assets only when the learner requests that mode.
      const [reducedMotion] = await Promise.all([
        reducedMotionState ? import('./reduced-motion') : undefined,
        renderer.preload(data),
        audio.suspend(),
        this.audioAllowed ? audio.preload(audioSrcs) : undefined,
      ]);
      if (this.destroyed || generation !== this.loadGeneration || !isPageSessionCurrent(options.session)) {audio.close(); return false;}
      if (narration && this.audioAllowed) {
        if (!data.streams.some(s => s.src === narration)) throw new Error('MATH_STREAM_BINDING_MISMATCH');
        this.selectReviewedStream(options.mathContent?.language() === "es");
      }
      const active = activatePageSession(options.session, data, page, options.dataSha256, {
        audio: this.staticSourceState ? null : audio,
        host: (c) => {
          if (!this.destroyed && isPageSessionCurrent(options.session) &&
              (!this.staticSourceState || ((this.sourceReleaseButton||this.sourceReleaseHtmlLink) && c.kind === "shell.DoHyperLinks"))) this.opts.onHost?.(c);
        },
        hitTest: (o, x, y) => renderer.hitTest(o, x, y),
      });
      this.owner = active.owner; this.runtimeLease = active.lease;
      const rt = this.rt;
      if (!rt) throw new Error("HFR_PLAYER_ACTIVATION_STALE");
      rt.bindGeoL11P019Initialization(options.dataSha256);
      rt.bindNmsL10P039CaptionFrames(options.dataSha256);
      rt.bindDatL05P004Caption(options.dataSha256,field=>renderer.measureP004Lines(field));
      hfrNoteQuizSectionAtEntry(rt, this.quizHoldMemory); // quizSection the page starts with (quiz-hold.ts)
      this.opts.onRuntimeActivated?.(rt,options.dataSha256);
      this.bindInput(options.dataSha256);
      if (reducedMotionState && reducedMotion) {
        reducedMotion.initializeHfrReducedMotion(rt, reducedMotionState, options.dataSha256);
      }
      this.applyVolume();
      this.redraw();
      return true;
    } catch (error) {
      if (generation === this.loadGeneration) this.teardown(); else audio.close();
      throw error;
    }
  }

  /** Exact live lease; no source actions and no generated substitute token. */
  private observationOwner():TechnicalOwner|null {
    if(!this.rt||!this.runtimeLease||!this.data)return null;const lease=this.runtimeLease;
    return {animationId:lease.binding.pageKey,sourceSha256:lease.binding.sourceSha256,playerId:`${technicalObjectId(this,'hfr-player')}:lease:${lease.token}`,ownerKind:'source-vm',leaseToken:lease.token,replay:this.observedReplay};
  }
  /** Only the current non-secret source owner ID is needed by the HTML consumer. */
  currentSourceOwnerId():string|null {return this.observationOwner()?.playerId??null;}

  private observeLifecycle(identity: TechnicalOwner): void {
    if (this.lifecycleRead?.identity.playerId === identity.playerId) return;
    const lesson=this.owner, lease=this.runtimeLease, session=this.session, audio=this.audio, generation=this.loadGeneration;
    if(!lesson||!lease||!session)return;
    const mediaAudit=this.htmlMediaAudit, capturedIdentity=Object.freeze({...identity});
    const contextId=audio?technicalObjectId(audio.ctx,'audio-context'):null;
    const read=()=>({
      kind:'hfr-player-lifecycle-v1', identity:{...capturedIdentity}, observedAtMs:performance.now(),
      pageLeaseCurrent:lesson.active(lease)!==null, pageSessionCurrent:isPageSessionCurrent(session),
      ownsActiveLoad:this.loadGeneration===generation, playerDestroyed:this.destroyed, currentPlayerRunning:this.running,
      animationFramePending:this.frameRequest?.ownerId===capturedIdentity.playerId,
      unattributedAnimationFrames:Number(Boolean(this.frameRequest&&this.frameRequest.ownerId===null)),
      audioContext:audio?{contextId,state:audio.ctx.state, trackedStreams:audio.active.size, trackedEvents:[...audio.events.values()].reduce((n,rows)=>n+rows.length,0)}:null,
      htmlMedia:[...mediaAudit.rows].filter(([,row])=>row.ownerId===capturedIdentity.playerId).map(([media,row])=>({
        mediaId:row.mediaId,src:media.src,currentSrc:media.currentSrc,paused:media.paused,ended:media.ended,
        pendingPlays:row.pendingPlays,
      })),
      htmlMediaObservationOverflow:mediaAudit.overflow,
      unattributedHtmlMedia:[...mediaAudit.rows.values()].filter(row=>row.ownerId!==capturedIdentity.playerId).length +
        Number(Boolean(this.loadGeneration===generation&&this.spanish&&!mediaAudit.rows.has(this.spanish))),
    });
    this.lifecycleRead={identity:capturedIdentity,read};
    bindTechnicalLifecycle(this.canvas,capturedIdentity,read);
    if(sourceObservationRequested(capturedIdentity)){
      const currentSource=()=>{const owner=this.observationOwner();return !this.destroyed&&owner&&owner.playerId===capturedIdentity.playerId&&owner.leaseToken===capturedIdentity.leaseToken&&sourceObservationRequested(owner)?this.rt:null;};
      Object.defineProperty(this.canvas,'__g678LocateSourceControl',{configurable:true,writable:false,value:(query:{path:string;ownerId:string;logicalPath?:string})=>{const rt=currentSource();return rt&&query?.ownerId===capturedIdentity.playerId?locateHfrSourceControl(rt,capturedIdentity,query.path,(object,x,y)=>this.renderer.hitTest(object,x,y),query.logicalPath):{status:'unsupported',reason:'source-owner-or-profile-not-current'};}});
      for(const [name,mode]of[['__g678LocateSourceHtmlControl','locate'],['__g678ReadSourceHtmlControl','facts']]as const)Object.defineProperty(this.canvas,name,{configurable:true,writable:false,value:(query:{path:string;logicalPath:string;ownerId:string})=>{const rt=currentSource();if(!rt||query?.ownerId!==capturedIdentity.playerId||!this.opts.sourceHtmlControlRead)return{status:'unsupported',reason:'source-html-current-owner-reader-unavailable'};const value=this.opts.sourceHtmlControlRead(rt,{...query,mode});return{...value,identity:{...capturedIdentity}};}});
      Object.defineProperty(this.canvas,'__g678ReadSourcePaths',{configurable:true,writable:false,value:(query:{paths:string[];globalNames?:string[];logicalPaths?:Record<string,string>;ownerId:string})=>{const rt=currentSource();return rt&&query?.ownerId===capturedIdentity.playerId?readHfrSourcePaths(rt,capturedIdentity,query.paths,query.globalNames??[],query.logicalPaths??{}):{status:'unsupported',reason:'source-owner-or-profile-not-current'};}});
    }
  }

  /** Actual retained resources for this player's last observed lease. It does
   * not infer cleanup from DOM attachment or from whether the lesson VM exists. */
  get technicalLifecycle(): Readonly<Record<string, unknown>>|null {return this.lifecycleRead?.read()??null;}

  private scheduleFrame(step: FrameRequestCallback): void {
    const identity=this.observationOwner(), request={ownerId:identity?.playerId??null};
    const callback=bindTechnicalOwner((at:number)=>{if(this.frameRequest===request)this.frameRequest=null;step(at);},identity);
    this.raf=requestAnimationFrame(callback);this.frameRequest=request;
  }

  /** Draw current state; this never advances AVM clocks or replays source scripts. */
  redraw(): void {
    this.p041MouseCursor?.refresh();
    if (!this.rt) return;
    this.opts.onBeforeRender?.();
    const drawnRuntime=this.rt!,drawnOwner=this.observationOwner();this.renderer.render(drawnRuntime);
    const owner=this.observationOwner(),rt=this.rt;if(owner&&rt&&rt===drawnRuntime&&drawnOwner&&drawnOwner.playerId===owner.playerId&&drawnOwner.leaseToken===owner.leaseToken&&drawnOwner.replay===owner.replay){this.observeLifecycle(owner);if(this.audio)bindTechnicalOwner(this.audio.ctx,owner);const progress=this.progress();publishTechnicalCommit(this.canvas,owner,'generated-typescript-hfr-v1',{frame:progress.frame,frameDomain:progress.domain,rootFrame:rt.page_.frame,tick:rt.tickCount,errors:[...rt.errors],missing:Object.entries(rt.missing).flatMap(([kind,items])=>[...items.keys()].map(key=>({kind,key}))),...(sourceObservationRequested(owner)?{sourceObservation:{...snapshotHfrSource(rt,owner,this.sourcePointerRows,this.sourcePointerOverflow),...(this.opts.readIndexMICalculator?{indexMICalculator:this.opts.readIndexMICalculator()}: {})}}:{})},{paused:!this.running});}else if(drawnOwner){retireTechnicalObservation(this.canvas,drawnOwner);}
    this.opts.onTick?.();
  }

  private observeSourcePointer(event:PointerEvent,runtime:Runtime,owner:TechnicalOwner|null,outcome:SourcePointerOutcome|undefined):void {
    const current=this.observationOwner();if(!outcome||!owner||!current||!sourceObservationRequested(owner)||this.rt!==runtime||current.playerId!==owner.playerId||current.leaseToken!==owner.leaseToken)return;
    const row=ownSourcePointer(owner,event,outcome);if(!row)return;
    if(this.sourcePointerRows.length===HFR_SOURCE_POINTER_LIMIT){this.sourcePointerRows.shift();this.sourcePointerOverflow++;}this.sourcePointerRows.push(row);
  }

  /** Native/canvas adapters share this exact current-button transaction. Static
   * reading allows its audited glossary host call, while audio and clocks stay off. */
  runSourceButtonRelease(runtime: Runtime, button: DisplayObject, point: readonly [number, number] | null, release: () => void): boolean {
    if (this.destroyed || this.rt !== runtime || this.sourceReleaseButton || !(button instanceof ButtonObj) ||
        button.rt !== runtime || !runtime.allObjects().includes(button) || !runtime.isClickable(button) ||
        this.opts.sourceButtonInput?.(runtime, button, point) !== "allowed") return false;
    this.sourceReleaseButton = button;
    try {release(); return true;} finally {this.sourceReleaseButton = null;}
  }
  runSourceHtmlLinkRelease(runtime:Runtime,control:HfrSourceHtmlGlossaryControl,point:readonly[number,number]) {
    if(this.destroyed||this.rt!==runtime||this.sourceReleaseButton||this.sourceReleaseHtmlLink||control.field.rt!==runtime||control.ownerId!==this.currentSourceOwnerId()||!isHfrSourceHtmlGlossaryControlCurrent(control))return null;
    this.sourceReleaseHtmlLink=control;
    try{return activateHfrSourceHtmlGlossaryControl(control,point);}finally{this.sourceReleaseHtmlLink=null;}
  }

  // Match MovieClip.advance, including clips mounted in a button state.
  private hasPendingVoice(clip: MovieClip, audio: AudioEngine): boolean {
    if (clip.removed) return false;
    if (clip.playing && clip.totalFrames > 1 && clip.stream && audio.hasPlayableStream(clip, clip.stream)) return true;
    for (const child of clip.children.values()) {
      if (child instanceof MovieClip && this.hasPendingVoice(child, audio)) return true;
      if (child instanceof ButtonObj && !child.removed) {
        for (const state of child.stateChildren) if (state instanceof MovieClip && this.hasPendingVoice(state, audio)) return true;
      }
    }
    return false;
  }

  start(): void {
    if (this.staticSourceState || this.running || !this.rt || !this.data || document.hidden) return;
    ++this.mediaIntent;
    const generation = ++this.playbackGeneration;
    const loadGeneration = this.loadGeneration, lease = this.runtimeLease, session = this.session;
    const sameLoad = () => loadGeneration === this.loadGeneration && lease === this.runtimeLease && session === this.session;
    this.running = true;
    {const owner=this.observationOwner();if(owner)publishTechnicalState(this.canvas,owner,{}, {paused:false});}
    const mediaCurrent = this.currentMediaOperation();
    if (this.audioAllowed && !this.narrationStopped) {
      void this.audio?.resume().catch(() => undefined).then(() => {if (mediaCurrent()) this.reportMediaState();});
      if (this.spanish && !this.currentP012Feedback() && !this.currentP020Coach()) void this.playSpanish(this.spanish);
      if (this.p012Feedback || this.p020Coach || (this.isolatedSpanishFeedbackSource && this.spanish)) this.audio?.refreshIsolatedStreams();
    }
    this.reportMediaState();
    this.last = performance.now();
    this.acc = 0;
    const fps = this.data.stage.fps;
    let heldStreamTick = false;
    const step = (t: number) => {
      if (generation !== this.playbackGeneration || !sameLoad() || !this.running) return;
      if (!this.rt) {this.pause(); return;} // only this retired player's resources
      try {
        const dt = 1000 / fps;
        // Carry only the one unconsumed tick across a suspended stream. Wall time
        // spent waiting for Web Audio cannot be spent advancing the source.
        this.acc = heldStreamTick ? dt : this.acc + Math.min(250, t - this.last);
        this.last = t;
        let n = 0;
        while (this.running && generation === this.playbackGeneration && sameLoad() && this.acc >= dt && n++ < 4) {
          const audio = this.audio, rt = this.rt;
          if (audio?.awaitingStreamResume && rt?.audio === audio && this.hasPendingVoice(rt.shell, audio)) {
            heldStreamTick = true;
            if (this.heldVoice !== audio) {
              this.heldVoice = audio;
              this.reportMediaState();
            }
            break;
          }
          this.heldVoice = null;
          heldStreamTick = false;
          if (!lease || !this.owner?.tick(lease)) break;
          this.owner?.afterTick(lease, this.autoResumeStep);
          if (this.p012Feedback && !this.currentP012Feedback()) {
            this.p012Feedback = null;
            this.audio?.refreshIsolatedStreams();
          }
          if (this.p020Coach) {
            if (!this.currentP020Coach()) this.p020Coach = null;
            this.audio?.refreshIsolatedStreams();
          }
          this.trackProgress();
          this.opts.onSourceTick?.();
          if (this.isolatedSpanishFeedbackSource && this.spanish) this.audio?.refreshIsolatedStreams();
          this.acc -= dt;
          // Keep remaining timer debt, but let this real source state reach the
          // canvas/native projection and a browser paint before another tick.
          if (this.rt?.presentationBoundary) break;
        }
        this.redraw();
        if (generation === this.playbackGeneration && sameLoad() && this.running && this.rt)
          this.scheduleFrame(step);
      } catch (error) {
        // A failed Runtime has already invalidated its lease, so rt is null here.
        // Compare the captured owner/load, never renew or re-activate that lease.
        if (!sameLoad()) return;
        if (session && isPageSessionCurrent(session)) {
          this.lastError = error;
          this.destroy();
          this.opts.onError?.(error);
        } else this.destroy(); // only this obsolete player's media; no successor UI failure
      }
    };
    this.scheduleFrame(step);
  }

  /** True only at a 1.0-style quiz hold the shell may continue: see quiz-hold.ts.
   * It runs no source action or getter, never writes the runtime and never touches the
   * clock; it only notes in this page's memory whether the page set quizSection itself. */
  quizHeld(): boolean {
    const rt = this.rt, policy = this.opts.shellContinue;
    if (!policy || this.destroyed || !rt || this.staticSourceState || this.sourceReleaseButton ||
        this.sourceReleaseHtmlLink || policy.blocked()) return false;
    return hfrQuizHeld(rt, this.quizHoldMemory);
  }

  /** The 1.0 shell Play core at a quiz hold, otherwise nothing. The clock is neither
   * started nor stopped; a running clock moves the resumed timeline on its next tick. */
  shellContinue(): boolean {
    const rt = this.rt;
    if (!rt || !this.quizHeld() || !hfrShellContinue(rt, this.quizHoldMemory)) return false;
    hfrForgetQuizHold(this.quizHoldMemory);
    this.redraw();
    this.reportMediaState();
    return true;
  }

  /** HELP Math 1.0 auto-resume (quiz-hold.ts), run once per completed source tick
   * while the clock runs: the main animation, stopped on the frame where it was
   * quiz-held, plays again once `quizSection` is false. Same opt-in and gates as
   * `quizHeld()`, plus the clock must be running; it never starts or stops the clock and never writes
   * Play/Pause. A stream-held tick (no new source frame) is not checked again. */
  autoResumeQuizHold(): boolean {
    const rt = this.rt, policy = this.opts.shellContinue;
    if (!policy || this.destroyed || !rt || !this.running || this.staticSourceState || this.sourceReleaseButton ||
        this.sourceReleaseHtmlLink || rt.tickCount === this.quizHoldTick) return false;
    this.quizHoldTick = rt.tickCount;
    return hfrQuizHoldAutoResume(rt, this.quizHoldMemory, policy.blocked);
  }

  /** Source feedback can resume the worked solution without shell Continue.
   * Host-owned practice deliberately has no Continue control. Still stop a
   * hash-bound, reviewed instructional page when its main clip reaches END. */
  endOfPageStop(): boolean {
    const rt = this.rt;
    if (this.destroyed || !rt || !this.running || this.staticSourceState) return false;
    const reviewed = this.renderer.mathContent?.page;
    const instruction = Boolean(reviewed && !reviewed.quiz);
    if (!this.opts.shellContinue && !instruction) return false;
    return hfrEndOfPageStop(rt, this.quizHoldMemory, instruction);
  }

  pause(): void {
    this.resetSourceMouseCursor();
    ++this.mediaIntent;
    ++this.playbackGeneration;
    this.heldVoice = null;
    this.running = false;
    {const owner=this.observationOwner();if(owner)publishTechnicalState(this.canvas,owner,{}, {paused:true});}
    cancelAnimationFrame(this.raf); this.frameRequest=null;
    if (this.rt) {this.rt.keysDown.clear(); this.rt.mouse.down = false; this.rt.pressed = null; this.rt.drag = null;}
    const mediaCurrent = this.currentMediaOperation();
    void this.audio?.suspend().catch(() => undefined).then(() => {if (mediaCurrent()) this.reportMediaState();});
    this.spanish?.pause();
    if (this.p012Feedback || this.p020Coach || (this.isolatedSpanishFeedbackSource && this.spanish)) this.audio?.refreshIsolatedStreams();
    this.reportMediaState();
  }

  /** Canvas backing size follows its CSS box and the device pixel ratio. */
  resize(): void {
    const r = this.canvas.getBoundingClientRect();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.round(r.width * dpr), h = Math.round(r.height * dpr);
    if (w && h && (this.canvas.width !== w || this.canvas.height !== h)) {
      this.canvas.width = w;
      this.canvas.height = h;
      this.redraw();
    }
  }

  setVolume(v: number): void { this.volume = Math.max(0, Math.min(1, v)); this.applyVolume(); }

  /** Use the same authored clock and answer holds for both aligned narrations. */
  private selectReviewedStream(spanish: boolean) {
    const audio = this.audio, src = this.reviewedStream;
    if (!audio || !src || !this.audioAllowed) return;
    const buffer = audio.buffers.get(spanish ? "media/math-main-es.mp3" : "media/math-main-en.mp3");
    if (!buffer) throw new Error("MATH_STREAM_AUDIO_MISSING");
    if (audio.buffers.get(src) === buffer) return;
    for (const [clip, track] of audio.active) if (track.stream.src === src) audio.streamStop(clip);
    audio.buffers.set(src, buffer);
  }

  /** Unaligned legacy Spanish narration uses a separate audio element. */
  setSpanish(on: boolean): void {
    if (on && !this.rt) return;
    if (this.spanishWanted !== on) ++this.mediaIntent;
    this.spanishWanted = on;
    if (this.reviewedStream) {
      this.selectReviewedStream(on);
      this.applyVolume();
      this.reportMediaState();
      return;
    }
    const src = this.data?.spanishAudio;
    if (on && src && this.audioAllowed && !this.staticSourceState) {
      if (!this.spanish) {
        this.spanish = new Audio(this.baseUrl + src);
        const owner=this.observationOwner();bindTechnicalOwner(this.spanish,owner);
        if(this.htmlMediaAudit.rows.size<HTML_MEDIA_OBSERVATION_LIMIT)
          this.htmlMediaAudit.rows.set(this.spanish,{mediaId:technicalObjectId(this.spanish,'html-media'),ownerId:owner?.playerId??null,pendingPlays:0});
        else this.htmlMediaAudit.overflow++;
        this.spanish.volume = this.volume;
        this.spanishBlocked = false;
        const media = this.spanish, generation = this.loadGeneration;
        if (this.p012FeedbackSource || this.p020CoachSource) this.p012Spanish = {media, phase: "waiting", rewind: null};
        if (this.p024FeedbackSource || this.nmsL04P035MatchSource || this.nmsL08P050Q8FeedbackSource ||
            this.geoL05P035LateFeedbackSource) {
          this.postEofFeedbackSpanish = {media, phase: "waiting"};
        }
        const changed = (event: Event) => {
          if (generation !== this.loadGeneration || this.spanish !== media) return;
          if (!this.rt || !this.running || this.narrationStopped) {
            if (!media.paused) media.pause();
          } else if (event.type === "error") this.spanishBlocked = true;
          else if (!media.paused) this.spanishBlocked = false;
          if (this.p012Spanish) {
            this.noteObservedSpanishEvent(event, media);
            this.audio?.refreshIsolatedStreams();
          }
          if (this.postEofFeedbackSpanish) {
            this.notePostEofFeedbackSpanishEvent(event, media);
            this.audio?.refreshIsolatedStreams();
          }
          this.reportMediaState();
        };
        const mediaEvents = ["playing", "pause", "ended", "error"];
        if (this.p012Spanish || this.postEofFeedbackSpanish) mediaEvents.push("seeking", "seeked", "emptied");
        for (const event of mediaEvents) {
          media.addEventListener(event, changed);
          this.spanishListeners.push(() => media.removeEventListener(event, changed));
        }
        if (this.running && !this.narrationStopped) void this.playSpanish(media);
      }
    } else if (this.spanish) {
      this.clearSpanish();
    }
    this.applyVolume();
    this.reportMediaState();
  }

  /** Start sound after a learner gesture (the shell's narration button). */
  async resumeAudio(): Promise<void> {
    if (this.staticSourceState || !this.audioAllowed || !this.running || !this.rt || document.hidden) return;
    ++this.mediaIntent;
    this.narrationStopped = false;
    this.audio?.setEnabled(true);
    // A retry for a held Web Audio stream leaves independent media alone.
    const mediaCurrent = this.currentMediaOperation(), spanish = this.awaitingVoice() ? null : this.spanish;
    await this.audio?.resume().catch(() => undefined);
    if (!mediaCurrent()) return;
    if (spanish && this.spanish === spanish) await this.playSpanish(spanish);
    if (mediaCurrent()) this.reportMediaState();
  }

  stopNarration(): void {
    ++this.mediaIntent;
    this.narrationStopped = true;
    this.heldVoice = null;
    this.p020Coach = null;
    this.audio?.setEnabled(false);
    this.spanish?.pause();
    this.reportMediaState();
  }

  narrationState(): HfrNarrationState {
    if (this.staticSourceState || !this.audioAllowed || !this.data || !this.rt) return "unavailable";
    const hasEnglish = this.data.streams.length > 0;
    const hasSpanish = Boolean(this.data.spanishAudio);
    if (!hasEnglish && !(this.spanishWanted && hasSpanish)) return "unavailable";
    if (!this.running || this.narrationStopped) return "idle";
    if (this.awaitingVoice()) return "blocked";
    if (this.spanish) return this.spanish.paused ? this.spanishBlocked ? "blocked" : "idle" : "playing";
    if (this.audio?.ctx.state !== "running") return this.running ? "blocked" : "idle";
    return this.audio.active.size > 0 || [...this.audio.events.values()].some(events => events.length > 0) ? "playing" : "idle";
  }

  progress(): HfrProgress {
    const clip = this.findProgressClip();
    const frame = clip?.frame ?? 1;
    const frameCount = clip?.totalFrames ?? 1;
    return {
      frame: Math.max(1, frame),
      frameCount: Math.max(1, frameCount),
      domain: !clip || clip === this.rt?.page_ ? "root" : `sprite-${clip.charId}`,
      settled: this.settledTicks >= SETTLE_TICKS,
      reachedEnd: this.reachedEnd,
    };
  }

  destroy(): void {
    if (this.destroyed) return;
    this.destroyed = true;
    ++this.loadGeneration;
    this.teardown();
  }

  // ---- internals
  private teardown(): void {
    this.p041MouseCursor?.dispose();
    this.p041MouseCursor = null;
    retireTechnicalObservation(this.canvas,this.lifecycleRead?.identity??this.observationOwner());
    this.sourceReleaseButton = null;
    this.sourceReleaseHtmlLink = null;
    this.pause();
    for (const [t, ev, fn] of this.handlers) t.removeEventListener(ev, fn);
    this.handlers = [];
    this.clearSpanish();
    this.reviewedStream = undefined;
    try {if (this.runtimeLease) this.owner?.release(this.runtimeLease);}
    finally {
      if (this.session) releasePageSession(this.session);
      this.audio?.close(); this.audio = null;
      this.runtimeLease = null; this.owner = null; this.session = null;
    }
  }

  private reportMediaState(): void { if (!this.destroyed && this.rt) this.opts.onMediaStateChange?.(); }

  private currentMediaOperation(): () => boolean {
    const generation = this.loadGeneration, intent = this.mediaIntent;
    const audio = this.audio, session = this.session, lease = this.runtimeLease;
    return () => !this.destroyed && generation === this.loadGeneration && intent === this.mediaIntent &&
      audio === this.audio && session === this.session && lease === this.runtimeLease && Boolean(this.rt);
  }

  private notePostEofFeedbackSpanishEvent(event: Event, media: HTMLAudioElement): void {
    const observed = this.postEofFeedbackSpanish;
    if (!observed || observed.media !== media || this.spanish !== media || event.target !== media ||
        !event.isTrusted || observed.phase === 'invalid') return;
    if (event.type === 'seeking' || event.type === 'seeked' || event.type === 'emptied' || event.type === 'error') {
      observed.phase = 'invalid';
    } else if (event.type === 'playing') {
      observed.phase = !media.paused && !media.ended && !media.seeking && !media.loop &&
        observed.phase !== 'ended' ? 'playing' : 'invalid';
    } else if (event.type === 'ended') {
      observed.phase = observed.phase === 'playing' && media.paused && media.ended && !media.seeking && !media.loop &&
        Number.isFinite(media.duration) && media.duration > 0 && media.currentTime === media.duration ? 'ended' : 'invalid';
    }
  }

  private noteObservedSpanishEvent(event: Event, media: HTMLAudioElement): void {
    const observed = this.p012Spanish;
    if (!observed || observed.media !== media || this.spanish !== media || event.target !== media ||
        !event.isTrusted || observed.phase === "invalid") return;

    const invalidate = (): void => { observed.phase = "invalid"; observed.rewind = null; };
    const rewind = observed.rewind;
    if (event.type === "error" || event.type === "emptied" || (rewind && !rewind.current())) {
      invalidate();
      return;
    }
    if (event.type === "seeking") {
      if (observed.phase !== "rewind-requested" || !rewind || !media.seeking ||
          media.currentTime !== 0 || media.ended || media.loop) invalidate();
      else observed.phase = "rewind-seeking";
      return;
    }
    if (event.type === "seeked") {
      if (observed.phase !== "rewind-seeking" || !rewind || media.seeking || media.ended || media.loop ||
          !Number.isFinite(media.currentTime) || !Number.isFinite(media.duration) ||
          media.currentTime < 0 || media.currentTime >= media.duration) invalidate();
      else {
        rewind.seekedTime = media.currentTime;
        observed.phase = "rewind-seeked";
      }
      return;
    }
    if (event.type === "playing" && observed.phase !== "playing") {
      // Chromium may already have advanced by the time its trusted seeked and
      // playing events are delivered. Only this player's verified EOF restart
      // can use that clock, and it must have first sought exactly to zero.
      const fromInitialStart = observed.phase === "waiting" && media.currentTime === 0;
      const fromNativeRewind = observed.phase === "rewind-seeked" && rewind?.seekedTime != null &&
        Number.isFinite(media.currentTime) && Number.isFinite(media.duration) &&
        media.currentTime >= rewind.seekedTime && media.currentTime < media.duration;
      if (!media.paused && !media.ended && !media.seeking && !media.loop && (fromInitialStart || fromNativeRewind)) {
        observed.phase = "playing";
        observed.rewind = null;
      } else invalidate();
      return;
    }
    if (event.type === "ended" && observed.phase === "playing" &&
        media.paused && media.ended && !media.seeking && !media.loop &&
        Number.isFinite(media.duration) && media.duration > 0 && media.currentTime === media.duration) {
      observed.phase = "ended";
    }
  }

  private endedObservedSpanish(): HTMLAudioElement | null {
    const media = this.spanish, observed = this.p012Spanish;
    if ((!this.p012FeedbackSource && !this.p020CoachSource) || !this.spanishWanted || !media || observed?.media !== media ||
        observed.phase !== "ended" || !media.paused || !media.ended || media.seeking || media.loop ||
        media.error || this.spanishBlocked) return null;
    const current = this.observationOwner(), audit = this.htmlMediaAudit.rows.get(media);
    if (!current || audit?.ownerId !== current.playerId || audit.pendingPlays !== 0) return null;
    const url = new URL(this.baseUrl + "media/spanish.mp3", document.baseURI).href;
    return media.src === url && media.currentSrc === url ? media : null;
  }

  private p012ReleaseBefore(rt: Runtime, pressed: DisplayObject | undefined): P012Feedback | null {
    const media = this.endedObservedSpanish(), lease = this.runtimeLease;
    if (!media || !lease || this.rt !== rt || this.data !== rt.page || !this.running ||
        !this.audioAllowed || this.narrationStopped || this.staticSourceState || document.hidden) return null;
    const actor = rt.pressed, main = actor?.parentClip, clip = main?.children.get(167);
    if (!(actor instanceof MovieClip) || actor !== pressed || actor !== rt.drag?.clip ||
        actor.removed || !actor.ancestorsVisible() || actor.get("enabled") !== true ||
        !main || main.parentClip !== rt.page_ || rt.page_.children.get(3) !== main ||
        main.charId !== 197 || main.name !== "animation" || main.def !== rt.page.dictionary[197] ||
        main.removed || main.frame !== 168 || main.playing || rt.Global.get("quizSection") !== true ||
        !(clip instanceof MovieClip) || clip.parentClip !== main || clip.charId !== 91 ||
        clip.name !== "Coach_audio_2" || clip.def !== rt.page.dictionary[91] ||
        clip.removed || !clip.ancestorsVisible() || clip.frame !== 1 || clip.playing) return null;
    const score = P012_RELEASES.findIndex(role => role.id === actor.charId && role.depth === actor.depth && role.name === actor.name);
    if (score < 0 || main.children.get(actor.depth) !== actor || actor.def !== rt.page.dictionary[actor.charId] ||
        main.get("scr1") !== score || rt.Global.get(P012_RELEASES[score].phase) !== true ||
        !this.p012SourceHealth(rt, score)) return null;
    const box1 = rt.Global.get("draggableNB1"), box2 = rt.Global.get("draggableNB2");
    if (typeof box1 !== "boolean" || typeof box2 !== "boolean" ||
        (score === 0 ? box1 || box2 : box1 === box2)) return null;
    const stream = clip.stream as StreamInfo | undefined;
    if (!stream || rt.streamsByTimeline.get(91) !== stream || stream.timeline !== 91 ||
        stream.src !== "media/stream2_tl91.mp3") return null;
    return {runtime:rt, lease, media, tick:rt.tickCount, main, actor, clip, stream, score, box1, box2};
  }

  private p012SourceHealth(rt: Runtime, correct: number): boolean {
    const {builtin, shell, content} = rt.missing;
    return rt.errors.length === 0 && rt.notes.size === 0 && !builtin.size && !shell.size &&
      content.size === Number(correct > 0) && (content.get("playhifi") ?? 0) === correct;
  }

  private p012ReleaseAfter(selected: P012Feedback, outcome: SourcePointerOutcome | undefined): void {
    const {runtime, lease, media, tick, main, actor, clip, score, box1, box2} = selected;
    if (!outcome?.hitTestPerformed || !outcome.inside || !outcome.releaseBranchExecuted ||
        outcome.releaseOutsideBranchExecuted || outcome.target?.characterId !== actor.charId ||
        this.rt !== runtime || this.runtimeLease !== lease || this.endedObservedSpanish() !== media ||
        runtime.tickCount !== tick || runtime.drag || !this.p012SourceHealth(runtime, score + 1) ||
        main.frame !== 168 || main.playing || main.get("scr1") !== score + 1 ||
        runtime.Global.get("quizSection") !== true || main.children.get(actor.depth) !== actor ||
        actor.removed || actor.get("enabled") !== false || main.children.get(167) !== clip ||
        clip.removed || !clip.ancestorsVisible() || clip.frame !== 2 || !clip.playing) return;

    const drop = runtime.dropTarget;
    const polygon = main.children.get(7), first = main.children.get(9), second = main.children.get(11);
    const atPolygon = polygon?.charId === 15 && polygon.name === "pBox1" && drop === polygon.slashPath();
    const atFirst = first?.charId === 16 && first.name === "npbox1" && drop === first.slashPath();
    const atSecond = second?.charId === 16 && second.name === "npbox2" && drop === second.slashPath();
    const after1 = runtime.Global.get("draggableNB1"), after2 = runtime.Global.get("draggableNB2");
    if (score === 0 ? (atFirst || atSecond) && after1 === atFirst && after2 === atSecond
      : after1 === box1 && after2 === box2 && (score === 1 ? atPolygon : box1 ? atSecond : atFirst)) {
      this.p012Feedback = selected;
    }
  }

  private currentP012Feedback(): P012Feedback | null {
    const selected = this.p012Feedback;
    if (!selected || !this.audioAllowed || this.narrationStopped || this.staticSourceState ||
        this.rt !== selected.runtime || this.runtimeLease !== selected.lease ||
        this.endedObservedSpanish() !== selected.media) return null;
    const {main, clip, stream, runtime} = selected;
    return main.parentClip === runtime.page_ && runtime.page_.children.get(3) === main &&
      main.frame === 168 && !main.playing && !main.removed && main.children.get(167) === clip &&
      clip.parentClip === main && clip.stream === stream && !clip.removed && clip.ancestorsVisible() &&
      clip.playing && clip.frame >= 2 && clip.frame <= 20 ? selected : null;
  }

  private p020HeldQuiz(runtime: Runtime, main: MovieClip): boolean {
    return runtime.page_.children.get(4) === main && main.parentClip === runtime.page_ &&
      main.charId === 128 && main.name === "animation" && main.def === runtime.page.dictionary[128] &&
      !main.removed && main.frame === 212 && !main.playing && runtime.Global.get("quizSection") === true &&
      runtime.errors.length === 0 && runtime.notes.size === 0 &&
      !runtime.missing.shell.size && !runtime.missing.builtin.size && !runtime.missing.content.size;
  }

  private p020WithoutOtherAudio(clip: MovieClip): boolean {
    const audio = this.audio;
    return Boolean(audio && ![...audio.active.keys()].some(candidate => candidate !== clip) &&
      ![...audio.events.values()].some(events => events.length));
  }

  private p020CoachBefore(runtime: Runtime, pressed: DisplayObject | undefined): P020Coach | null {
    if (!this.p020CoachSource || !this.running || !this.audioAllowed || this.narrationStopped ||
        this.staticSourceState || document.hidden || this.rt !== runtime || this.data !== runtime.page) return null;
    const lease = this.runtimeLease, media = this.endedObservedSpanish();
    const actor = runtime.pressed, main = actor?.parentClip, clip = main?.children.get(100);
    if (!lease || !media || !(actor instanceof MovieClip) || actor !== pressed || actor !== runtime.drag?.clip ||
        !main || !this.p020HeldQuiz(runtime, main) || actor.removed || !actor.ancestorsVisible() ||
        actor.get("enabled") !== true || main.children.get(actor.depth) !== actor ||
        actor.def !== runtime.page.dictionary[actor.charId] ||
        !P020_COACH_TILES.some(role => role.id === actor.charId && role.depth === actor.depth && role.name === actor.name) ||
        !(clip instanceof MovieClip) || clip.parentClip !== main || clip.charId !== 121 ||
        clip.name !== "Coach_audio_2" || clip.def !== runtime.page.dictionary[121] || clip.removed ||
        !clip.ancestorsVisible() || clip.playing || (clip.frame !== 1 && clip.frame !== 20) ||
        !this.p020WithoutOtherAudio(clip)) return null;
    const stream = clip.stream as StreamInfo | undefined;
    const count = runtime.Global.get("quizDragCount") ?? 0;
    if (!stream || runtime.streamsByTimeline.get(121) !== stream || stream.timeline !== 121 ||
        stream.src !== "media/stream1_tl121.mp3" || !Number.isSafeInteger(count) || count < 0 || count >= 3) return null;
    const boxes: P020Coach["boxes"] = [];
    for (const role of P020_COACH_BOXES) {
      const box: DisplayObject | undefined = main.children.get(role.depth);
      if (!(box instanceof MovieClip) || box.charId !== role.id || box.name !== role.name ||
          box.parentClip !== main || box.def !== runtime.page.dictionary[role.id] || box.removed) return null;
      boxes.push({box, visible:box.visible});
    }
    if (boxes.filter(box => !box.visible).length !== count) return null;
    return {runtime, lease, media, tick:runtime.tickCount, main, actor, clip, stream, count, boxes};
  }

  private p020CoachAfter(selected: P020Coach, outcome: SourcePointerOutcome | undefined): void {
    const {runtime, lease, media, tick, main, actor, clip, count, boxes} = selected;
    if (!outcome?.hitTestPerformed || !outcome.inside || !outcome.releaseBranchExecuted ||
        outcome.releaseOutsideBranchExecuted || outcome.target?.characterId !== actor.charId ||
        outcome.target?.depth !== actor.depth || this.rt !== runtime || this.runtimeLease !== lease ||
        this.endedObservedSpanish() !== media || runtime.tickCount !== tick || runtime.drag ||
        !this.p020HeldQuiz(runtime, main) || runtime.Global.get("quizDragCount") !== count + 1 ||
        main.children.get(actor.depth) !== actor || actor.removed || actor.get("enabled") !== false ||
        main.children.get(100) !== clip || clip.removed || !clip.ancestorsVisible() || clip.frame !== 2 || !clip.playing ||
        !this.p020WithoutOtherAudio(clip)) return;
    const consumed = boxes.find(({box}) => runtime.dropTarget === box.slashPath());
    if (!consumed || !consumed.visible || consumed.box.visible ||
        actor.m.tx !== consumed.box.m.tx || actor.m.ty !== consumed.box.m.ty ||
        !boxes.every(entry => main.children.get(entry.box.depth) === entry.box &&
          (entry === consumed || entry.box.visible === entry.visible))) return;
    this.p020Coach = selected;
  }

  private currentIsolatedSpanishFeedbackStream(generation: number, data: PageData, clip: MovieClip, stream: StreamInfo): boolean {
    const runtime = this.rt, lease = this.runtimeLease, engine = this.audio, media = this.spanish;
    if (!this.isolatedSpanishFeedbackSource || this.destroyed || this.loadGeneration !== generation || !runtime ||
        runtime !== clip.rt || this.data !== data || !lease || !this.running || !this.audioAllowed ||
        this.narrationStopped || this.staticSourceState || document.hidden || !engine?.muted || engine.gain.gain.value !== 0 ||
        !this.spanishWanted || !media || media.error) return false;
    const owner = this.observationOwner(), url = new URL(this.baseUrl + "media/spanish.mp3", document.baseURI).href;
    if (!owner || owner.ownerKind !== "source-vm" || owner.leaseToken !== lease.token ||
        owner.animationId !== data.placement.animationId || owner.sourceSha256 !== data.source.sha256 ||
        this.htmlMediaAudit.rows.get(media)?.ownerId !== owner.playerId || media.currentSrc !== url) return false;
    return isActiveGeoL4FeedbackStream(runtime, clip, stream) || isActiveP038FeedbackStream(runtime, clip, stream) ||
      isActiveNmsL07P025FeedbackStream(runtime, clip, stream) ||
      (media.paused && media.ended && !media.seeking && this.htmlMediaAudit.rows.get(media)?.pendingPlays === 0 &&
        ((this.postEofFeedbackSpanish?.media === media && this.postEofFeedbackSpanish.phase === "ended" &&
          !media.loop && media.src === url &&
          (isActiveDatL04P024FeedbackStream(runtime, clip, stream) ||
            (this.nmsL04P035MatchSource && this.isNmsL04P035MatchStream(runtime, clip, stream)) ||
            (this.nmsL08P050Q8FeedbackSource && this.session && isPageSessionCurrent(this.session) &&
              Number.isFinite(media.duration) && media.duration > 0 && media.currentTime === media.duration &&
              isActiveNmsL08P050Q8WrongStream(runtime, clip, stream)) ||
            (this.geoL05P035LateFeedbackSource && this.session && isPageSessionCurrent(this.session) &&
              Number.isFinite(media.duration) && media.duration > 0 && media.currentTime === media.duration &&
              this.isGeoL05P035LateFeedbackStream(runtime, clip, stream)))) ||
          isActiveDatL04P036FeedbackStream(runtime, clip, stream) || isActiveAlgL09P016FeedbackStream(runtime, clip, stream) ||
          isActiveAlgL09P020FeedbackStream(runtime, clip, stream) ||
          isActiveGeoL03P046FeedbackStream(runtime, clip, stream) || isActiveDatL06P026FeedbackStream(runtime, clip, stream) ||
          isActiveGeoL06P052FeedbackStream(runtime, clip, stream) || isActiveGeoL06P043FeedbackStream(runtime, clip, stream) ||
          isActiveGeoL01P035FeedbackStream(runtime, clip, stream) ||
          this.opts.isActiveGeoL06P044FeedbackStream?.(runtime, clip, stream) === true));
  }

  private isGeoL05P035LateFeedbackStream(runtime: Runtime, clip: MovieClip, stream: StreamInfo): boolean {
    const root = runtime.page_;
    const main = root?.children.get(2);
    if (!(main instanceof MovieClip) || main.charId !== 579 || main.name !== "animation" ||
        main.def !== runtime.page.dictionary[579] || main.parentClip !== root || main.removed ||
        main.frame !== 266 || main.playing || runtime.Global.get("quizSection") !== true ||
        clip.parentClip !== main || main.children.get(clip.depth) !== clip || clip.removed ||
        !clip.playing || !clip.ancestorsVisible() || clip.def !== runtime.page.dictionary[clip.charId] ||
        clip.stream !== stream || runtime.streamsByTimeline.get(clip.charId) !== stream ||
        stream.timeline !== clip.charId || stream.rate !== 22050) return false;
    return (clip.charId === 576 && clip.name === "jump_mc" && clip.depth === 108 &&
            clip.frame >= 2 && clip.frame <= 21 && stream.src === "media/stream7_tl576.mp3") ||
           (clip.charId === 578 && clip.name === "Coach_audio_1" && clip.depth === 139 &&
            clip.frame >= 3 && clip.frame <= 55 && stream.src === "media/stream8_tl578.mp3");
  }

  private isNmsL04P035MatchStream(runtime: Runtime, clip: MovieClip, stream: StreamInfo): boolean {
    const leaseRoot = runtime.page_, board = leaseRoot?.children.get(3);
    if (!(board instanceof MovieClip) || board.charId !== 420 || board.name !== "animation" ||
        board.frame !== 2 || board.removed || board.children.get(132) !== clip) return false;
    return clip.charId === 212 && clip.name === "Mc_Feed2" && !clip.removed && clip.playing &&
      clip.ancestorsVisible() && clip.frame >= 2 && clip.frame <= 27 &&
      clip.stream === stream && runtime.streamsByTimeline.get(212) === stream &&
      stream.timeline === 212 && stream.src === "media/stream0_tl212.mp3" && stream.rate === 22050;
  }

  private currentP020Coach(): P020Coach | null {
    const selected = this.p020Coach;
    if (!selected || !this.p020CoachSource || !this.audioAllowed || this.narrationStopped ||
        this.staticSourceState || document.hidden || this.rt !== selected.runtime ||
        this.runtimeLease !== selected.lease || this.endedObservedSpanish() !== selected.media) return null;
    const {runtime, main, clip, stream, count} = selected;
    return this.p020HeldQuiz(runtime, main) && runtime.Global.get("quizDragCount") === count + 1 &&
      main.children.get(100) === clip && clip.parentClip === main && clip.stream === stream &&
      !clip.removed && clip.ancestorsVisible() && clip.playing && clip.frame >= 2 && clip.frame <= 20 &&
      this.p020WithoutOtherAudio(clip) ? selected : null;
  }

  private async playSpanish(media: HTMLAudioElement): Promise<void> {
    const current = this.currentMediaOperation();
    this.spanishBlocked = false;
    const observed = this.p012Spanish;
    if (observed?.media === media) {
      if (observed.rewind) {
        observed.phase = "invalid";
        observed.rewind = null;
      } else if (observed.phase === "ended" && this.endedObservedSpanish() === media) {
        observed.phase = "rewind-requested";
        observed.rewind = {current, seekedTime: null};
        this.p012Feedback = null;
        this.p020Coach = null;
        this.audio?.refreshIsolatedStreams();
      }
    }
    const audit=this.htmlMediaAudit.rows.get(media);if(audit)audit.pendingPlays++;
    try {
      await media.play();
      if (!current()) {
        // Stop only this old element; never cancel a newer valid play on it.
        if (this.destroyed || !this.rt || this.spanish !== media || !this.running || this.narrationStopped) media.pause();
        return;
      }
    } catch {
      if (observed?.rewind?.current === current) {
        observed.phase = "invalid";
        observed.rewind = null;
      }
      if (!current()) return;
      this.spanishBlocked = true;
    } finally {
      if(audit)audit.pendingPlays--;
      if (observed && current()) this.audio?.refreshIsolatedStreams();
    }
    this.reportMediaState();
  }

  private clearSpanish(): void {
    this.p012Spanish = null;
    this.postEofFeedbackSpanish = null;
    this.p012Feedback = null;
    this.p020Coach = null;
    for (const remove of this.spanishListeners) remove();
    this.spanishListeners = [];
    this.spanish?.pause();
    this.spanish = null;
    this.spanishBlocked = false;
  }

  private applyVolume(): void {
    const v = this.volume;
    if (this.audio) {
      this.audio.volume = v;
      this.audio.setMuted(this.staticSourceState || !this.audioAllowed || Boolean(this.spanish));
    }
    if (this.spanish) this.spanish.volume = v;
    if (this.rt) this.rt.Global.set("volLevel", Math.round(v * 100));
  }

  private findProgressClip(): MovieClip | null {
    const rt = this.rt;
    if (!rt) return null;
    if (this.progressClip && !this.progressClip.removed) return this.progressClip;
    if (this.progressTimeline === 0) return (this.progressClip = rt.page_ ?? null);
    for (const o of rt.allObjects()) if (o instanceof MovieClip && o.charId === this.progressTimeline) return (this.progressClip = o);
    return rt.page_ ?? null;
  }

  private trackProgress(): void {
    const rt = this.rt;
    if (!rt) return;
    const clip = this.findProgressClip();
    if (clip && clip.frame >= clip.totalFrames) this.reachedEnd = true;
    let advancing = false;
    for (const o of rt.allObjects()) if (o instanceof MovieClip && o.playing && !o.looped && o.totalFrames > 1) { advancing = true; break; }
    this.settledTicks = advancing ? 0 : this.settledTicks + 1;
  }

  private stagePoint(ev: PointerEvent): [number, number] {
    const r = this.canvas.getBoundingClientRect();
    const sx = (ev.clientX - r.left) * (this.canvas.width / r.width), sy = (ev.clientY - r.top) * (this.canvas.height / r.height);
    const b = this.renderer.base;
    return [(sx - b.tx) / b.a / 20, (sy - b.ty) / b.d / 20];
  }

  /** Clear the page's source cursor projection without invoking source code or moving focus. */
  resetSourceMouseCursor(): void { this.p041MouseCursor?.reset(); }

  private bindSourceMouseCursor(dataSha256: string, on: (target: EventTarget, type: string, listener: EventListener) => void) {
    const rt = this.rt, lease = this.runtimeLease, canvas = this.canvas, doc = canvas.ownerDocument;
    if (!rt || !lease || lease.binding.pageKey !== "shared-geo001-l02-p041") return null;
    const token = {};
    let point: { clientX: number; clientY: number; stageX: number; stageY: number } | null = null;
    let hidden = false, previous: string | null = null;
    const owns = () => p041CursorOwners.get(canvas) === token;
    const restore = () => {
      if (owns() && previous !== null && canvas.style.cursor === "none") canvas.style.cursor = previous;
      previous = null;
    };
    const reset = () => { point = null; hidden = false; restore(); };
    const refresh = () => {
      if (!owns()) return;
      if (!hidden) { restore(); return; }
      const main = rt.page_?.children.get(3);
      const board = main instanceof MovieClip ? main.children.get(5) : undefined;
      const popup = main instanceof MovieClip ? main.children.get(1015) : undefined;
      if (this.destroyed || this.staticSourceState || !this.running || this.rt !== rt || this.runtimeLease !== lease ||
          !canvas.isConnected || doc.hidden || !point || doc.elementFromPoint(point.clientX, point.clientY) !== canvas ||
          Math.abs(rt.mouse.x - point.stageX) > .25 || Math.abs(rt.mouse.y - point.stageY) > .25 ||
          rt.page_?.frame !== 6 || !(main instanceof MovieClip) || main.charId !== 848 || main.frame !== 850 ||
          main.playing || !(board instanceof MovieClip) || board.charId !== 838 ||
          (popup instanceof MovieClip && popup.charId === 841 && popup.ancestorsVisible())) {
        reset(); return;
      }
      if (previous === null) previous = canvas.style.cursor;
      canvas.style.cursor = "none";
    };
    const unbind = bindP041MouseCursor(rt, dataSha256, hide => {
      if (!owns()) return;
      hidden = hide;
      refresh();
    });
    if (!unbind) return null;
    p041CursorOwners.set(canvas, token);
    this.p041MouseCursor = { refresh, reset, dispose: () => {
      reset();
      if (owns()) p041CursorOwners.delete(canvas);
      unbind();
    }};
    on(canvas, "pointerleave", reset);
    on(canvas, "pointercancel", reset);
    on(doc, "visibilitychange", () => { if (doc.hidden) reset(); });
    if (doc.defaultView) on(doc.defaultView, "blur", reset);

    return {
      remember: (event: PointerEvent) => {
        if (!event.isTrusted || !event.isPrimary || event.pointerType !== "mouse" ||
            event.target !== canvas || doc.elementFromPoint(event.clientX, event.clientY) !== canvas) {
          reset(); return;
        }
        const [stageX, stageY] = this.stagePoint(event);
        point = { clientX: event.clientX, clientY: event.clientY, stageX, stageY };
      },
      writeBase: (next: string) => {
        if (!owns()) return;
        if (previous === null) canvas.style.cursor = next;
        else previous = next;
        refresh();
      }
    };
  }

  private bindInput(dataSha256:string): void {
    const trustedGlossary = requiresTrustedHfrP027Glossary(this.data?.placement.animationId, this.data?.source.sha256, dataSha256);
    const on = (t: EventTarget, ev: string, fn: any) => { t.addEventListener(ev, fn); this.handlers.push([t, ev, fn]); };
    const sourcePress = (event: PointerEvent, runtime: Runtime, observe: boolean) => {
      const press = () => runtime.pointerDown(observe);
      return event.isTrusted && event.isPrimary && event.button === 0 && this.running && !this.staticSourceState
        ? withTrustedGeoP046HelpPress(runtime, dataSha256, press) : press();
    };
    const p041Cursor = this.bindSourceMouseCursor(dataSha256,on);
    const writeCursor = (next: string) => {
      if (p041Cursor) p041Cursor.writeBase(next);
      else this.canvas.style.cursor = next;
    };
    const disposition = (rt: Runtime, button: DisplayObject | null, point: readonly [number, number]) =>
      button ? this.opts.sourceButtonInput?.(rt, button, point) ?? "unhandled" : "unhandled";
    type Gesture = {pointerId:number;runtime:Runtime;lease:RuntimeLease|null;revision:number;trusted:boolean;drag:{clip:DisplayObject;tx:number;ty:number;scriptMoved:boolean}|null};
    let gesture:Gesture|null=null, revision=0, cancelledPointerId:number|null=null;
    type HtmlGesture={pointerId:number;runtime:Runtime;lease:RuntimeLease|null;control:HfrSourceHtmlGlossaryControl};
    let htmlGesture:HtmlGesture|null=null;
    const observeHtml=(event:PointerEvent,rt:Runtime,control:HfrSourceHtmlGlossaryControl,phase:'press'|'release'|'cancel',point:readonly[number,number],invocation:ReturnType<typeof activateHfrSourceHtmlGlossaryControl>=null)=>{
      const owner=this.observationOwner();if(!sourceObservationRequested(owner))return;
      const target={...sourceObjectFacts(control.field),kind:'html-text-link',logicalPath:control.logicalPath,sourceTextLink:{index:control.linkIndex,htmlSha256:control.htmlSha256,authoredTerm:control.authoredTerm,functionAction:control.functionAction,functionBodySha256:control.functionBodySha256}};
      const outcome={...sourcePointerOutcome(rt,phase,target,rt.tickCount,rt.errors.length,phase==='cancel'?null:true,sourceActionTrace(),Boolean(invocation),point,true),sourceFunctionInvocation:invocation};
      this.observeSourcePointer(event,rt,owner,outcome);
    };
    const rememberGesture = (rt:Runtime,event:PointerEvent) => {
      const clip=rt.drag?.clip as DisplayObject|undefined;
      gesture={pointerId:event.pointerId,runtime:rt,lease:this.runtimeLease,revision:++revision,trusted:event.isTrusted,drag:clip?{clip,tx:clip.m.tx,ty:clip.m.ty,scriptMoved:clip.scriptMoved}:null};
      cancelledPointerId=null;
    };
    const currentGesture = (rt:Runtime,pointerId:number) => gesture?.pointerId===pointerId && gesture.runtime===rt &&
      gesture.lease===this.runtimeLease && gesture.revision===revision ? gesture : null;
    const clearPress = (rt: Runtime) => {
      rt.cancelDatL05P004Scroll();
      if (rt.pressed instanceof ButtonObj) rt.pressed.setState("up");
      rt.pressed = null; rt.mouse.down = false; rt.drag = null;
    };
    // DOM cancellation retires only this input gesture. It does not execute the
    // authored release/releaseOutside grading action or retire the page lease.
    const cancelGesture = (rt:Runtime,held:Gesture,event:PointerEvent) => {
      if(gesture!==held || held.revision!==revision || held.runtime!==rt || held.lease!==this.runtimeLease || this.rt!==rt)return;
      if(held.drag && rt.drag?.clip===held.drag.clip && !held.drag.clip.removed){
        held.drag.clip.m.tx=held.drag.tx;held.drag.clip.m.ty=held.drag.ty;held.drag.clip.scriptMoved=held.drag.scriptMoved;
        if (dataSha256 === "722606b61c6de3e1ebfbf31076c80cba10884ff26a4b563b59473b7971bdfdad")
          rt.cancelAlg019Slider(held.drag.clip,dataSha256);
      }
      const pointerOwner=this.observationOwner();if(sourceObservationRequested(pointerOwner)){
        const cancelled=sourcePointerOutcome(rt,'cancel',sourceObjectFacts(rt.pressed),rt.tickCount,rt.errors.length,null,sourceActionTrace(),false);
        this.observeSourcePointer(event,rt,pointerOwner,cancelled);
      }
      clearPress(rt);gesture=null;cancelledPointerId=held.pointerId;++revision;
      this.resetSourceMouseCursor();
      writeCursor("default");
      this.opts.onSourcePointerMutation?.(rt);
    };
    const finishGesture = (held:Gesture) => {if(gesture===held){gesture=null;++revision;}};
    const p054PaintSource = this.data?.placement.animationId === "shared-nms002-l02-p054" &&
      this.data.source.sha256 === "06bde171fe294f555f983c15b50afbb53344851cdc2f76e31e5eb5a4719cabb8" &&
      dataSha256 === "c7956349cdb2f4ec6abf24078d39358e47496ef4affc9abe8e1e55eba27c0ba0";
    const p054Running = (rt:Runtime, lease:RuntimeLease|null, session:PageSessionLease|null): boolean =>
      Boolean(lease && session && this.running && !this.destroyed && !this.staticSourceState &&
        this.rt === rt && this.runtimeLease === lease && this.session === session && isPageSessionCurrent(session) &&
        this.canvas.isConnected && !document.hidden);
    const p054BeforeCorrect = (rt:Runtime, event:PointerEvent, held:Gesture) => {
      const session = this.session;
      if (!p054PaintSource || !held.trusted || !event.isTrusted || event.button !== 0 ||
          !p054Running(rt, held.lease, session) || rt.page !== this.data || rt.page_.frame !== 6) return null;
      const card = rt.pressed, main = rt.page_.children.get(3);
      if (!(main instanceof MovieClip) || main.charId !== 731 || main.playing) return null;
      const pair = main.frame === 2
        ? { firstId: 138, secondId: 153, secondDepth: 60 }
        : main.frame === 4 && rt.Global.get("gameLevel1") === false && rt.Global.get("gameLevel2") === true
          ? { firstId: 696, secondId: 710, secondDepth: 62 }
          : null;
      if (!pair || !(card instanceof MovieClip) || card.charId !== pair.secondId ||
          card.depth !== pair.secondDepth || card.name !== "Mc1_2" ||
          card.def !== rt.page.dictionary[pair.secondId] || card.parentClip !== main ||
          main.children.get(pair.secondDepth) !== card ||
          card.removed || !card.ancestorsVisible() || rt.Global.get("quizSection") !== true ||
          rt.Global.get("chkMcName") !== "Mc1_1" || rt.Global.get("totAnsCount") !== 0) return null;
      const first=main.children.get(30), feedback=main.children.get(90), score=rt.Global.get("score");
      if (!(first instanceof MovieClip) || first.charId !== pair.firstId || first.name !== "Mc1_1" || first.frame !== 2 || first.playing ||
          !(feedback instanceof MovieClip) || feedback.charId !== 194 || feedback.name !== "Mc_Feed2" ||
          feedback.def !== rt.page.dictionary[194] || feedback.frame !== 1 || feedback.playing ||
          typeof score !== "number" || !Number.isFinite(score)) return null;
      return {session,main,feedback,score,frame:main.frame,cardId:card.charId,tick:rt.tickCount,errors:rt.errors.length};
    };
    const releaseOrdinary = (rt:Runtime, event:PointerEvent, held:Gesture, original:boolean):void => {
      const before = original ? p054BeforeCorrect(rt,event,held) : null;
      const trustedRelease = original && held.trusted && event.isTrusted && event.button === 0;
      const selectedFeedback = trustedRelease && this.p012FeedbackSource ? this.p012ReleaseBefore(rt, held.drag?.clip) : null;
      const selectedP020 = trustedRelease && this.p020CoachSource ? this.p020CoachBefore(rt, held.drag?.clip) : null;
      const owner = this.observationOwner();
      const release = () => {
        const perform = () => rt.pointerUp(sourceObservationRequested(owner) || before !== null || selectedFeedback !== null || selectedP020 !== null);
        const actor = rt.pressed;
        if (trustedRelease && actor && this.running && !this.destroyed && !this.staticSourceState &&
            (dataSha256 === "26fdd86516afff1e0331bc775a4987778bc934117c8bd972e7d94d1ba004d122" ||
              dataSha256 === P031_EARLY_BOARD_DATUM_SHA || dataSha256 === DAT_L03_P027_WRONG_DATUM_SHA || dataSha256 === GEO_L01_P049_FIRST_CLOSE_DATUM_SHA ||
              dataSha256 === NMS_L10_P039_DATA || dataSha256 === GEO_L05_P035_DATUM_SHA) &&
            owner?.ownerKind === "source-vm" && owner.leaseToken === held.lease?.token &&
            held.lease === this.runtimeLease && this.rt === rt && rt.page === this.data &&
            this.canvas.isConnected && !document.hidden) {
          const point:readonly [number,number] = [rt.mouse.x,rt.mouse.y];
          if (dataSha256 === NMS_L10_P039_DATA) {
            return withNmsL10P039Release(rt,actor,dataSha256,perform);
          }
          if (dataSha256 === GEO_L05_P035_DATUM_SHA) {
            if (held.drag?.clip === actor) return withGeoL05P035WrongDrop(rt, perform);
          } else if (dataSha256 === P031_EARLY_BOARD_DATUM_SHA) {
            const outcome = rt.runP031EarlyBoardRelease(actor,point,dataSha256,()=>rt.pointerUp(true)!);
            if (outcome !== null) return outcome;
          } else if (dataSha256 === GEO_L01_P049_FIRST_CLOSE_DATUM_SHA) {
            const outcome = rt.runGeoL01P049FirstClose(actor,point,dataSha256,()=>rt.pointerUp(true)!);
            if (outcome !== null) return outcome;
          } else if (dataSha256 === DAT_L03_P027_WRONG_DATUM_SHA) {
            if (held.drag?.clip === actor) {
              const outcome = rt.runDatL03P027WrongRelease(held.drag, dataSha256, () => rt.pointerUp(true)!);
              if (outcome !== null) return outcome;
            }
          } else {
            let outcome: SourcePointerOutcome | undefined;
            if (rt.runP041EarlyPaletteRelease(actor,point,dataSha256,()=>{outcome=perform();})) return outcome;
          }
        }
        const algL2Start = (actor?.charId === 167 && this.data?.placement.animationId === "shared-alg001-l02-p047") ||
          (actor?.charId === 164 && this.data?.placement.animationId === "shared-alg001-l02-p048");
        if (trustedRelease && event.isPrimary && algL2Start && this.running && !this.destroyed &&
            !this.staticSourceState && this.rt === rt && rt.page === this.data && held.lease &&
            held.lease === this.runtimeLease && this.owner?.active(held.lease) && this.session &&
            isPageSessionCurrent(this.session) && this.canvas.isConnected && !document.hidden) {
          return withTrustedAlgL2StartRelease(rt, dataSha256, perform);
        }
        return perform();
      };
      const outcome = trustedRelease && this.running && held.lease === this.runtimeLease && this.rt === rt
        ? withTrustedDatPairedGameStartRelease(rt, release) : release();
      this.observeSourcePointer(event,rt,owner,outcome);
      if (selectedFeedback) this.p012ReleaseAfter(selectedFeedback, outcome);
      if (selectedP020) this.p020CoachAfter(selectedP020, outcome);
      finishGesture(held);
      if (!this.running) {this.redraw();return;}
      if (!before || !p054Running(rt,held.lease,before.session) || !outcome?.hitTestPerformed ||
          outcome.target?.characterId !== before.cardId || !outcome.inside || !outcome.releaseBranchExecuted ||
          outcome.releaseOutsideBranchExecuted || rt.tickCount !== before.tick || rt.errors.length !== before.errors) return;
      const {main,feedback,score} = before;
      if (rt.page_.children.get(3) === main && main.frame === before.frame && !main.playing && main.children.get(90) === feedback &&
          !feedback.removed && feedback.ancestorsVisible() && feedback.frame === 2 && feedback.playing &&
          feedback.children.get(1)?.def === rt.page.dictionary[168] && rt.Global.get("score") === score + 10) {
        // Publish the authored first feedback pixels before the next natural source tick.
        this.redraw();
      }
    };
    const cancelledMove = (rt:Runtime,e:PointerEvent) => cancelledPointerId===e.pointerId ||
      Boolean(gesture && !currentGesture(rt,e.pointerId));
    on(this.canvas, "pointermove", (e: PointerEvent) => {
      p041Cursor?.remember(e);
      if (trustedGlossary && !e.isTrusted) return;
      const rt = this.rt;
      if(rt&&this.opts.sourceHtmlLinkAt&&!gesture){const point=this.stagePoint(e),html=this.opts.sourceHtmlLinkAt(rt,point);if(htmlGesture||html){rt.pointerMove(...point);writeCursor(html?'pointer':'default');return;}}
      if(rt && cancelledMove(rt,e))return;
      // Preserve the original event order and getter count on ordinary pages.
      if (!this.opts.sourceButtonInput) {
        if (!this.running || !rt) return;
        const [x, y] = this.stagePoint(e); rt.pointerMove(x, y); writeCursor(rt.hover && rt.hover.get("useHandCursor") !== false ? "pointer" : "default");
        return;
      }
      if (!rt) return;
      const point = this.stagePoint(e), button = rt.pressed ?? rt.topClickableAt(...point);
      const decision = disposition(rt, button, point);
      if (decision === "blocked" || (!this.running && decision !== "allowed")) {writeCursor("default"); return;}
      rt.pointerMove(...point);
      this.opts.onSourcePointerMutation?.(rt);
      writeCursor(rt.hover && rt.hover.get("useHandCursor") !== false ? "pointer" : "default");
    });
    on(this.canvas, "pointerdown", (e: PointerEvent) => {
      p041Cursor?.remember(e);
      if (trustedGlossary && (!e.isTrusted || e.button !== 0)) return;
      const rt = this.rt;
      if(rt&&this.opts.sourceHtmlLinkAt&&!gesture&&!htmlGesture){const point=this.stagePoint(e),control=this.opts.sourceHtmlLinkAt(rt,point);if(control){rt.pointerMove(...point);htmlGesture={pointerId:e.pointerId,runtime:rt,lease:this.runtimeLease,control};observeHtml(e,rt,control,'press',point);this.canvas.setPointerCapture(e.pointerId);return;}}
      if(htmlGesture)return;
      if(gesture && (gesture.runtime!==rt || gesture.lease!==this.runtimeLease || (!rt?.pressed && !rt?.drag))){gesture=null;++revision;}
      if(gesture)return;
      // Preserve the original event order and getter count on ordinary pages.
      if (!this.opts.sourceButtonInput) {
        if (!rt) return;
        const [x, y] = this.stagePoint(e); rt.pointerMove(x, y); const owner=this.observationOwner();this.observeSourcePointer(e,rt,owner,sourcePress(e,rt,sourceObservationRequested(owner)));rememberGesture(rt,e);this.canvas.setPointerCapture(e.pointerId);
        return;
      }
      if (!rt) return;
      const point = this.stagePoint(e), decision = disposition(rt, rt.topClickableAt(...point), point);
      if (decision === "blocked") return;
      rt.pointerMove(...point); const owner=this.observationOwner();this.observeSourcePointer(e,rt,owner,sourcePress(e,rt,sourceObservationRequested(owner)));rememberGesture(rt,e);this.canvas.setPointerCapture(e.pointerId);
      this.opts.onSourcePointerMutation?.(rt);
    });
    on(this.canvas, "pointerup", (e: PointerEvent) => {
      p041Cursor?.remember(e);
      const rt = this.rt;
      if(htmlGesture){
        const held=htmlGesture;if(held.pointerId!==e.pointerId)return;htmlGesture=null;
        if(!rt||held.runtime!==rt||held.lease!==this.runtimeLease)return;
        const point=this.stagePoint(e);rt.pointerMove(...point);const control=this.opts.sourceHtmlLinkAt?.(rt,point);
        if(!control||!sameHfrSourceHtmlGlossaryTarget(held.control,control)||!this.opts.onSourceHtmlLinkRelease){observeHtml(e,rt,held.control,'cancel',point);return;}
        let invoked=false;
        this.opts.onSourceHtmlLinkRelease(rt,control,point,()=>{if(invoked||this.rt!==rt||held.lease!==this.runtimeLease)return null;invoked=true;const result=this.runSourceHtmlLinkRelease(rt,control,point);observeHtml(e,rt,control,result?'release':'cancel',point,result);return result;});
        if(!invoked)observeHtml(e,rt,control,'cancel',point);return;
      }
      if(!rt)return;const held=currentGesture(rt,e.pointerId);if(!held)return;
      if (trustedGlossary && (!held.trusted || !e.isTrusted || e.button !== 0)) {cancelGesture(rt,held,e);return;}
      // Preserve the original event order and getter count on ordinary pages.
      if (!this.opts.sourceButtonInput) {
        const [x, y] = this.stagePoint(e); rt.pointerMove(x, y); releaseOrdinary(rt,e,held,true);
        return;
      }
      const point = this.stagePoint(e), button = rt.pressed, decision = disposition(rt, button, point);
      if (decision === "blocked") {cancelGesture(rt,held,e);return;}
      rt.pointerMove(...point);
      if (button && decision === "allowed" && this.opts.onSourceButtonRelease) {
        let released = false;
        this.opts.onSourceButtonRelease(rt, button, point, () => {
          if (released || gesture!==held || held.revision!==revision || held.lease!==this.runtimeLease || this.rt !== rt || rt.pressed !== button || disposition(rt, button, point) !== "allowed") return;
          released = true; const owner=this.observationOwner();this.observeSourcePointer(e,rt,owner,rt.pointerUp(sourceObservationRequested(owner)));
        }, held.trusted && e.isTrusted && e.button === 0);
        if (!released) cancelGesture(rt,held,e);else finishGesture(held);
      } else releaseOrdinary(rt,e,held,decision === "unhandled");
    });
    const cancel = (e:PointerEvent) => {const rt=this.rt;if(!rt)return;if(htmlGesture?.pointerId===e.pointerId){observeHtml(e,rt,htmlGesture.control,'cancel',this.stagePoint(e));htmlGesture=null;return;}const held=currentGesture(rt,e.pointerId);if(held)cancelGesture(rt,held,e);};
    on(this.canvas,"pointercancel",cancel);
    on(this.canvas,"lostpointercapture",cancel);
    const boundKeyLoad = this.loadGeneration;
    on(this.canvas, "keydown", (e: KeyboardEvent) => {
      const rt = this.rt, canvas = this.canvas;
      if (!this.running || !rt) return;
      const ascii = e.key.length === 1 ? e.key.charCodeAt(0) : 0;
      rt.keyDown(e.keyCode, ascii);
      // Do not change the existing MovieClip/Key listener route for other pages.
      if (this.rt !== rt || this.loadGeneration !== boundKeyLoad || !this.running || this.destroyed || this.staticSourceState ||
          !e.isTrusted || e.defaultPrevented || e.isComposing || e.altKey || e.ctrlKey || e.metaKey ||
          e.target !== canvas || !canvas.isConnected || canvas.ownerDocument.hidden ||
          canvas.ownerDocument.activeElement !== canvas || canvas.getClientRects().length === 0 ||
          (canvas.checkVisibility && !canvas.checkVisibility({checkOpacity:true,checkVisibilityCSS:true}))) return;
      if (rt.geoL6CalculatorKeyPress(dataSha256, e.key === "Enter" ? 13 : ascii)) e.preventDefault();
    });
    on(this.canvas, "keyup", (e: KeyboardEvent) => {if (this.running) this.rt?.keyUp(e.keyCode);});
  }
}

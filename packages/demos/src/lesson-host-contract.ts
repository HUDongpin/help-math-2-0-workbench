import type { DisplayObject, MovieClip, Runtime } from './hfr/display';
import type { HostCall, HfrPageMeta } from './hfr/types';

export const LESSON_HOST_CAPABILITIES = Object.freeze([
  'navigation',
  'language',
  'glossary',
  'keyterm',
  'calculator',
  'audio',
  'fq-scoring',
  'practice-feedback',
] as const);

export type LessonHostCapability = (typeof LESSON_HOST_CAPABILITIES)[number];
export type LessonHostLanguage = 'en' | 'es';
export type LessonHostMode = 'audit' | 'published';

export const KEYTERM_PLAYBACK_DISPOSITIONS = Object.freeze([
  'reversible-support-pause',
  'source-stop-timeline-and-audio-until-explicit-resume',
] as const);

export type KeytermPlaybackDisposition = (typeof KEYTERM_PLAYBACK_DISPOSITIONS)[number];

export const BLOCKED_LEGACY_HOST_OPERATIONS = Object.freeze([
  'getURL',
  'fscommand',
  'bookmark',
  'report',
  'download',
  'final-quiz-post',
  'loadVariables',
  'xml-send',
  'external-interface',
  'shared-object-persist',
] as const);

export type BlockedLegacyHostOperation = (typeof BLOCKED_LEGACY_HOST_OPERATIONS)[number];

export interface LessonHostCapabilityDescriptor {
  readonly capabilities: readonly LessonHostCapability[];
  readonly legacyOperations: 'blocked';
  readonly auditStorage: 'memory-only';
  readonly storesPersonalData: false;
}

/**
 * A deliberately tiny, memory-only payload for source-authored transitions
 * whose destination reads one value that the source page selected. The
 * duplicated source/target identities prevent this from becoming general
 * cross-page storage or an unscoped parameter channel.
 */
export type LessonHostNavigationHandoff = Readonly<{
  kind: 'game-level';
  sourceAnimationId: string;
  targetAnimationId: string;
  level: 1 | 2;
}>;

export const FAIL_CLOSED_LESSON_HOST_DEFAULTS: LessonHostCapabilityDescriptor = Object.freeze({
  capabilities: Object.freeze([]),
  legacyOperations: 'blocked',
  auditStorage: 'memory-only',
  storesPersonalData: false,
});

export type LessonHostRequest =
  | Readonly<{
      type: 'navigate';
      targetAnimationId: string;
      handoff?: LessonHostNavigationHandoff;
    }>
  | Readonly<{type: 'set-language'; language: LessonHostLanguage}>
  | Readonly<{type: 'open-glossary'; entryId: string; playbackDisposition?: KeytermPlaybackDisposition; sourceAnimationId?: string}>
  | Readonly<{type: 'close-glossary'}>
  | Readonly<{
      type: 'open-keyterm';
      entryId: string;
      playbackDisposition?: KeytermPlaybackDisposition;
      sourceAnimationId?: string;
    }>
  | Readonly<{type: 'close-keyterm'}>
  | Readonly<{type: 'open-calculator'}>
  | Readonly<{type: 'close-calculator'}>
  | Readonly<{type: 'play-audio'; cueId: string}>
  | Readonly<{type: 'stop-audio'; cueId?: string}>
  | Readonly<{
      type: 'record-fq-score';
      questionId: string;
      correct: boolean;
      pointsAwarded: number;
      pointsPossible: number;
    }>
  | Readonly<{type: 'reset-fq-score'}>
  | Readonly<{
      type: 'record-practice-feedback';
      interactionId: string;
      outcome: 'correct' | 'incorrect';
      branchIndex: number;
      branchCount: number;
    }>
  | Readonly<{type: 'reset-practice-feedback'; interactionId?: string}>
  | Readonly<{
      type: 'legacy';
      operation: BlockedLegacyHostOperation;
      target?: string;
    }>;

export interface LessonHostState {
  readonly releaseId: string;
  readonly storage: 'memory-only';
  readonly storesPersonalData: false;
  readonly currentAnimationId: string;
  readonly language: LessonHostLanguage;
  readonly glossaryEntryId: string | null;
  readonly keytermEntryId: string | null;
  readonly calculatorOpen: boolean;
  readonly activeAudioCueId: string | null;
  readonly fqScore: Readonly<{
    attempted: number;
    correct: number;
    pointsAwarded: number;
    pointsPossible: number;
    scoredQuestionIds: readonly string[];
  }>;
  readonly practiceFeedback: Readonly<{
    interactionId: string;
    outcome: 'correct' | 'incorrect';
    branchIndex: number;
    branchCount: number;
  }> | null;
}

export interface LessonHostAllowedDecision {
  readonly status: 'allowed';
  readonly capability: LessonHostCapability;
  readonly auditOnly: boolean;
  readonly state: LessonHostState;
}

export interface LessonHostBlockedDecision {
  readonly status: 'blocked';
  readonly code:
    | 'invalid-request'
    | 'capability-not-enabled'
    | 'release-not-published'
    | 'navigation-target-not-admitted'
    | 'legacy-operation-blocked'
    | 'duplicate-question-score'
    | 'practice-feedback-active';
  readonly reason: string;
  readonly state: LessonHostState;
}

export type LessonHostDecision = LessonHostAllowedDecision | LessonHostBlockedDecision;

export interface MemoryOnlyLessonHostConfig {
  readonly releaseId: string;
  readonly releaseMemberIds: readonly string[];
  readonly currentAnimationId: string;
  readonly enabledCapabilities?: readonly LessonHostCapability[];
  readonly initialLanguage?: LessonHostLanguage;
  readonly mode?: LessonHostMode;
  readonly releasePublished?: boolean;
}

export interface MemoryOnlyLessonHost {
  readonly contract: LessonHostCapabilityDescriptor;
  readonly mode: LessonHostMode;
  readonly releasePublished: boolean;
  dispatch(request: unknown): LessonHostDecision;
  snapshot(): LessonHostState;
  reset(): LessonHostState;
}

const SAFE_ID = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,255}$/;
const capabilitySet = new Set<string>(LESSON_HOST_CAPABILITIES);
const legacyOperationSet = new Set<string>(BLOCKED_LEGACY_HOST_OPERATIONS);
const keytermPlaybackDispositionSet = new Set<string>(KEYTERM_PLAYBACK_DISPOSITIONS);

function validId(value: unknown): value is string {
  return typeof value === 'string' && SAFE_ID.test(value);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function capabilityForRequest(type: string): LessonHostCapability | null {
  if (type === 'navigate') return 'navigation';
  if (type === 'set-language') return 'language';
  if (type === 'open-glossary' || type === 'close-glossary') return 'glossary';
  if (type === 'open-keyterm' || type === 'close-keyterm') return 'keyterm';
  if (type === 'open-calculator' || type === 'close-calculator') return 'calculator';
  if (type === 'play-audio' || type === 'stop-audio') return 'audio';
  if (type === 'record-fq-score' || type === 'reset-fq-score') return 'fq-scoring';
  if (type === 'record-practice-feedback' || type === 'reset-practice-feedback') {
    return 'practice-feedback';
  }
  return null;
}

function freezeState(state: LessonHostState): LessonHostState {
  return Object.freeze({
    ...state,
    fqScore: Object.freeze({
      ...state.fqScore,
      scoredQuestionIds: Object.freeze([...state.fqScore.scoredQuestionIds]),
    }),
    practiceFeedback: state.practiceFeedback
      ? Object.freeze({...state.practiceFeedback})
      : null,
  });
}

function initialState(config: MemoryOnlyLessonHostConfig): LessonHostState {
  return freezeState({
    releaseId: config.releaseId,
    storage: 'memory-only',
    storesPersonalData: false,
    currentAnimationId: config.currentAnimationId,
    language: config.initialLanguage ?? 'en',
    glossaryEntryId: null,
    keytermEntryId: null,
    calculatorOpen: false,
    activeAudioCueId: null,
    fqScore: {
      attempted: 0,
      correct: 0,
      pointsAwarded: 0,
      pointsPossible: 0,
      scoredQuestionIds: [],
    },
    practiceFeedback: null,
  });
}

function validateConfig(config: MemoryOnlyLessonHostConfig): void {
  if (!validId(config.releaseId) ||
    !Array.isArray(config.releaseMemberIds) ||
    config.releaseMemberIds.length < 1 ||
    config.releaseMemberIds.some((id) => !validId(id)) ||
    new Set(config.releaseMemberIds).size !== config.releaseMemberIds.length ||
    !config.releaseMemberIds.includes(config.currentAnimationId) ||
    (config.initialLanguage !== undefined && config.initialLanguage !== 'en' && config.initialLanguage !== 'es') ||
    (config.mode !== undefined && config.mode !== 'audit' && config.mode !== 'published') ||
    (config.enabledCapabilities ?? []).some((capability) => !capabilitySet.has(capability))) {
    throw new TypeError('Invalid memory-only lesson host configuration');
  }
}

const datSourceReloadRequests = new WeakSet<object>();
const geoP046Help = {
  page: 'shared-geo001-l03-p046',
  source: '0acb8dd9b26c4db7ad7581e8989fda16414d19cd82222e165581269f8f78904e',
  data: 'fd42b90260e37bba683231cc2a5326ef8dbe2d9d50996c37d1b70e98e2117374',
  path: 'HELP_COURSES/GEO001/L3/TS/L3TS08.swf',
} as const;
const geoP046HelpPresses = new WeakMap<Runtime, {button: DisplayObject; tick: number}>();
const geoP046ReloadRequests = new WeakMap<object, boolean>();

/** The original f719 Help button looks up L1VB14 in the current TS section.
 * IndexMI reloads the selected file when the section lookup misses. */
export function withTrustedGeoP046HelpPress<T>(runtime: Runtime, dataSha256: string, press: () => T): T {
  if (runtime.page.placement.animationId !== geoP046Help.page || dataSha256 !== geoP046Help.data ||
      runtime.page.source.sha256 !== geoP046Help.source || runtime.page.source.path !== geoP046Help.path ||
      runtime.page_.frame !== 6 || geoP046HelpPresses.has(runtime)) return press();
  const main = runtime.page_.children.get(3) as MovieClip | undefined;
  const button = main?.children.get(57);
  if (!main?.isClip || main.parentClip !== runtime.page_ || main.def !== runtime.page.dictionary[243] ||
      main.name !== 'animation' || main.removed || main.frame !== 719 || main.playing ||
      !button || button.parentClip !== main || button.def !== runtime.page.dictionary[199] || button.removed ||
      runtime.topClickableAt(runtime.mouse.x, runtime.mouse.y) !== button) return press();

  // The original press reads this shell-owned filename to set needMoreBackURL.
  runtime.Global.set('playSwfFileName', runtime.page.source.path);
  geoP046HelpPresses.set(runtime, {button, tick: runtime.tickCount});
  try {
    return press();
  } finally {
    geoP046HelpPresses.delete(runtime);
  }
}

export function issueGeoP046SourceReload(meta: HfrPageMeta, call: HostCall,
  source?: Readonly<{runtime: Runtime | null; dataSha256?: string}>): LessonHostRequest | null {
  const runtime = source?.runtime;
  if (meta.key !== geoP046Help.page || meta.sourceSha256 !== geoP046Help.source || source?.dataSha256 !== geoP046Help.data ||
      call.kind !== 'shell.doNeedMoreHelp' || call.args.length !== 1 || call.args[0] !== 'L1VB14' || !runtime) return null;
  const press = geoP046HelpPresses.get(runtime);
  if (!press || press.tick !== call.tick || runtime.tickCount !== call.tick || runtime.pressed !== press.button ||
      !runtime.mouse.down || runtime.Global.get('needMoreBackURL') !== 'GEO001') return null;

  geoP046HelpPresses.delete(runtime);
  runtime.Global.set('quizSection', false);
  const request = Object.freeze({type: 'navigate' as const, targetAnimationId: geoP046Help.page});
  geoP046ReloadRequests.set(request, false);
  return request;
}

export function issueDatP046SourceReload(meta: HfrPageMeta, call: HostCall,
  source?: Readonly<{runtime: Runtime | null; dataSha256?: string}>): LessonHostRequest | null {
  if (call.kind !== 'shell.doNeedMoreHelp') return null;
  // IndexMI reloads the current GS file on this authored lookup miss.
  const runtime = source?.runtime;
  if (meta.key !== "shared-dat001-l01-p046" ||
      meta.sourceSha256 !== "7ad8d9da3bc20ace17a6de306418d290cbdc315d1b9fd2e5b76588e22d7f4bf4" ||
      source?.dataSha256 !== "6ca6d3d8dffcc8954297e61a2edaeed2f769cdf56eb75e572d719ac7465c8007" ||
      call.args.length !== 2 || call.args[0] !== "L11GS03" || call.args[1] !== 1 ||
      runtime?.page.source.sha256 !== meta.sourceSha256 || runtime.page.placement.animationId !== meta.key ||
      runtime.tickCount !== call.tick || runtime.page_.frame !== 6) return null;
  const main = runtime.page_.children.get(2) as MovieClip | undefined;
  const start = main?.children.get(58) as MovieClip | undefined;
  const first = runtime.Global.get("gameLevel1"), second = runtime.Global.get("gameLevel2");
  const eligible = main?.isClip && main.charId === 538 && main.frame >= 45 && main.frame < 53 &&
    start?.isClip && start === runtime.focus && start.parentClip === main && start.charId === 30 &&
    start.name === "mcStart" && !start.removed && start.frame === 3 && !start.playing &&
    runtime.Global.get("startGame") === true &&
    ((first === true && second === false) || (first === false && second === true));
  if (!eligible) return null;
  const request = Object.freeze({type: 'navigate' as const, targetAnimationId: meta.key});
  datSourceReloadRequests.add(request);
  return request;
}

const datPairedGameSites = [
  {page: 'shared-dat001-l02-p042', lesson: 'shared-dat001-l02', ownStem: 'L2GS02',
    sourceSha256: '84af434d9efd2c96fe578d188f2a2755f4422da4d227bfdd1a71c860453cbb80',
    dataSha256: '88cb9385f969c8d1411b9b69e057a3e150c1731704e32dbec8a049cd8e12259b',
    main: 242, start: 56, startDepth: 46, script: 'sprite242_f21_mcStart_release',
    late: {frame: 696, script: 'sprite242_f696_mcStart_release', stream: 'media/stream0_tl242.mp3',
      stem: 'L2GS03', next: 'shared-dat001-l02-p043'} },
  {page: 'shared-dat001-l04-p028', lesson: 'shared-dat001-l04', ownStem: 'L4GS02',
    sourceSha256: '351d8ca7b8654502e3bb3136852e55e1c614ccf34877d7cff135633ef1ca4f53',
    dataSha256: '881ff8d22fbe44148c52ea3373e2394170fdd2c8648bf05ee6d8a52680172020',
    main: 236, start: 59, startDepth: 46, script: 'sprite236_f21_mcStart_release',
    late: {frame: 667, script: 'sprite236_f667_mcStart_release', stream: 'media/stream0_tl236.mp3',
      stem: 'L4GS03', next: 'shared-dat001-l04-p029'} },
  {page: 'shared-dat001-l05-p051', lesson: 'shared-dat001-l05', ownStem: 'L5GS02',
    sourceSha256: '66c8716737da8d4f98a4cbe721a5bc9f3c2529d80a876e704b3cb7b34b4bc66b',
    dataSha256: '1ef1e16ece8faae5130ff854f35ebfffbae0f3c39495b6d548f2f33864bcd4aa',
    main: 588, start: 63, startDepth: 49, script: 'sprite588_f21_mcStart_release', late: null},
] as const;
type DatPairedGameSite = typeof datPairedGameSites[number];
type DatPairedGameAdvanceSite = Exclude<DatPairedGameSite, { readonly late: null }>;
const datPairedGameStartReleases = new WeakMap<Runtime, Readonly<{
  site: DatPairedGameSite; main: MovieClip; start: MovieClip; late: boolean; level: 1 | 2; tick: number;
}>>();
const datPairedGameAdvanceRequests = new WeakMap<object, {site: DatPairedGameAdvanceSite; consumed: boolean}>();

function selectedDatGameLevel(runtime: Runtime): 1 | 2 | null {
  const first = runtime.Global.get('gameLevel1'), second = runtime.Global.get('gameLevel2');
  if (first === true && second === false) return 1;
  if (first === false && second === true) return 2;
  return null;
}

function exactDatLateGameBoard(runtime: Runtime, site: DatPairedGameAdvanceSite, main: MovieClip): boolean {
  const stream = main.stream;
  return main.frame === site.late.frame && !main.playing && main.ancestorsVisible() &&
    stream != null && stream === runtime.streamsByTimeline.get(site.main) && stream.timeline === site.main &&
    stream.src === site.late.stream && stream.samples > 0 &&
    stream.frames[0]?.[0] === 5 && stream.frames.at(-1)?.[0] === site.late.frame + 1;
}

// Only HfrPlayer's native pointer pipeline enters this scope. Keep the release
// permit local to the exact runtime and clear it before any later source action.
export function withTrustedDatPairedGameStartRelease<T>(runtime: Runtime, release: () => T): T {
  const site = datPairedGameSites.find(row => row.page === runtime.page.placement.animationId);
  if (!site || runtime.page.source.sha256 !== site.sourceSha256 || runtime.page_.frame !== 6 ||
      datPairedGameStartReleases.has(runtime)) return release();
  const level = selectedDatGameLevel(runtime);
  if (!level) return release();
  const main = runtime.page_.children.get(2) as MovieClip | undefined;
  if (!main?.isClip || main.charId !== site.main || main.def !== runtime.page.dictionary[site.main] ||
      main.parentClip !== runtime.page_ || main.name !== 'animation' || main.removed) return release();
  const lateSite = site.late !== null && exactDatLateGameBoard(runtime, site, main) ? site : null;
  if (!lateSite && (main.frame < 21 || main.frame >= 28)) return release();
  const depth = lateSite ? 40 : site.startDepth;
  const start = main.children.get(depth) as MovieClip | undefined;
  if (!start?.isClip || start !== runtime.pressed || start !== runtime.focus || start.charId !== site.start ||
      start.def !== runtime.page.dictionary[site.start] || start.name !== 'mcStart' || start.parentClip !== main ||
      (lateSite && (!runtime.mouse.down || start.depth !== depth || start.get('enabled') !== true)) ||
      !start.ancestorsVisible() || !runtime.isClickable(start) || !runtime.hitTestFn?.(start, runtime.mouse.x, runtime.mouse.y)) return release();
  const [action, ...extra] = start.clipActions.filter(action => action.flags & 0x800);
  if (!action || extra.length || action.flags !== 0x800 || action.script !== (lateSite?.late.script ?? site.script)) return release();

  datPairedGameStartReleases.set(runtime, {site, main, start, late: lateSite !== null, level, tick: runtime.tickCount});
  try {
    return release();
  } finally {
    datPairedGameStartReleases.delete(runtime);
  }
}

export function issueDatPairedGameSourceReload(meta: HfrPageMeta, call: HostCall,
  source?: Readonly<{runtime: Runtime | null; dataSha256?: string}>): LessonHostRequest | null {
  const runtime = source?.runtime;
  if (!runtime || call.kind !== 'shell.doNeedMoreHelp' ||
      call.args.length !== 2 || call.args[0] !== 'L11GS03' || call.args[1] !== 1) return null;
  const proof = datPairedGameStartReleases.get(runtime);
  if (!proof || proof.late) return null;
  const {site, main, start} = proof;
  if (meta.key !== site.page || meta.lessonKey !== site.lesson || meta.sourceSha256 !== site.sourceSha256 ||
      source?.dataSha256 !== site.dataSha256 || meta.lessonPagesByFile[site.ownStem] !== site.page ||
      Object.hasOwn(meta.lessonPagesByFile, 'L11GS03') || runtime.tickCount !== call.tick ||
      runtime.page_.frame !== 6 || runtime.page_.children.get(2) !== main || main.children.get(site.startDepth) !== start ||
      main.frame < 21 || main.frame >= 28 || runtime.mouse.down || runtime.pressed !== null || runtime.focus !== start ||
      start.removed || start.frame !== 3 || start.playing || runtime.Global.get('startGame') !== true ||
      !selectedDatGameLevel(runtime)) return null;
  datPairedGameStartReleases.delete(runtime);
  const request = Object.freeze({type: 'navigate' as const, targetAnimationId: meta.key});
  datSourceReloadRequests.add(request);
  return request;
}

/**
 * Returns undefined for unrelated requests and null when this exact edge lacks
 * its current source release. The exact target has to pass the normal release
 * member and registered descriptor checks after this synchronous issuance.
 */
export function issueDatPairedGameSourceAdvance(meta: HfrPageMeta, call: HostCall, target: string,
  source?: Readonly<{runtime: Runtime | null; dataSha256?: string}>): LessonHostRequest | null | undefined {
  const site = datPairedGameSites.find((row): row is DatPairedGameAdvanceSite => row.late !== null && row.page === meta.key &&
    (row.late.next === target || row.late.stem === call.args[0]));
  if (!site) return undefined;
  const runtime = source?.runtime;
  const proof = runtime && datPairedGameStartReleases.get(runtime);
  if (!runtime || !proof?.late || proof.site !== site ||
      call.kind !== 'shell.doNeedMoreHelp' || call.args.length !== 2 ||
      call.args[0] !== site.late.stem || call.args[1] !== 1 ||
      target !== site.late.next || meta.lessonKey !== site.lesson || meta.sourceSha256 !== site.sourceSha256 ||
      source?.dataSha256 !== site.dataSha256 || meta.nextKey !== site.late.next ||
      meta.lessonPagesByFile[site.ownStem] !== site.page || meta.lessonPagesByFile[site.late.stem] !== site.late.next ||
      runtime.page.source.sha256 !== site.sourceSha256 || runtime.page.placement.animationId !== site.page ||
      runtime.tickCount !== call.tick || proof.tick !== call.tick || runtime.page_.frame !== 6 ||
      runtime.page_.children.get(2) !== proof.main || proof.main.children.get(40) !== proof.start ||
      !exactDatLateGameBoard(runtime, site, proof.main) || runtime.focus !== proof.start ||
      runtime.mouse.down || runtime.pressed !== null || !proof.start.ancestorsVisible() ||
      proof.start.frame !== 3 || proof.start.playing || runtime.Global.get('startGame') !== true ||
      selectedDatGameLevel(runtime) !== proof.level) return null;
  datPairedGameStartReleases.delete(runtime);
  const request = Object.freeze({type: 'navigate' as const, targetAnimationId: site.late.next});
  datPairedGameAdvanceRequests.set(request, {site, consumed: false});
  return request;
}

// The two triangle games share one menu. A selection alone does not
// navigate. Only the source's current mcStart release may issue the jump.
const triangleMenu = {
  page: 'shared-geo001-l03-p037',
  path: 'HELP_COURSES/GEO001/L3/GS/L3GS02.swf',
  source: 'f0019fe66990c6bc8327a481e4f743847f55847fccc01c0b47093c51df23be1f',
  data: 'f8e454263206928ad28d716b291f65c54b27086dd8e2a992f03e825f338f9651',
  1: {stem: 'L3GS03', target: 'shared-geo001-l03-p038', depth: 26, selector: 35},
  2: {stem: 'L3GS04', target: 'shared-geo001-l03-p039', depth: 29, selector: 37},
} as const;
type TriangleStart = {
  runtime: Runtime; main: MovieClip; start: MovieClip; level: 1 | 2; tick: number; issued: boolean; consumed: boolean;
};
const triangleReleases = new WeakMap<Runtime, TriangleStart>();
const triangleRequests = new WeakMap<object, TriangleStart>();

export function withTrustedTriangleStart<T>(runtime: Runtime, dataSha256: string, release: () => T): T {
  const page = runtime.page, root = runtime.page_;
  if (page.placement.animationId !== triangleMenu.page || page.source.path !== triangleMenu.path ||
      page.source.sha256 !== triangleMenu.source || dataSha256 !== triangleMenu.data || !runtime.mouse.down ||
      root.frame !== 6 || root.playing || root.removed || root.def !== page.root || root.parentClip !== runtime.shell ||
      triangleReleases.has(runtime)) return release();
  const main = root.children.get(3) as MovieClip | undefined;
  const level = selectedSourceGameLevel(runtime);
  if (!level || !main?.isClip || main.charId !== 42 || main.def !== page.dictionary[42] || main.parentClip !== root ||
      main.frame !== 543 || main.playing || main.removed || main.name !== 'animation') return release();
  const choice = triangleMenu[level], selection = main.children.get(choice.depth) as MovieClip | undefined;
  const start = main.children.get(32) as MovieClip | undefined;
  if (!selection?.isClip || selection.charId !== choice.selector || selection.def !== page.dictionary[choice.selector] ||
      selection.name !== 'mcL' + level || selection.frame !== 3 || !selection.ancestorsVisible() ||
      !start?.isClip || start.charId !== 40 || start.def !== page.dictionary[40] || start.parentClip !== main ||
      start.name !== 'mcStart' || start.depth !== 32 || start !== runtime.pressed || start !== runtime.focus ||
      !start.ancestorsVisible() || !runtime.isClickable(start) ||
      !runtime.hitTestFn?.(start, runtime.mouse.x, runtime.mouse.y)) return release();
  const actions = start.clipActions.filter(action => action.flags & 0x800);
  if (actions.length !== 1 || actions[0].flags !== 0x800 ||
      actions[0].script !== 'sprite42_f543_mcStart_release') return release();
  triangleReleases.set(runtime, {runtime, main, start, level, tick: runtime.tickCount, issued: false, consumed: false});
  try { return release(); } finally { triangleReleases.delete(runtime); }
}

export function issueTriangleStart(meta: HfrPageMeta, call: HostCall,
  source?: Readonly<{runtime: Runtime | null; dataSha256?: string}>): LessonHostRequest | null | undefined {
  const runtime = source?.runtime;
  if (meta.key !== triangleMenu.page && runtime?.page.placement.animationId !== triangleMenu.page) return undefined;
  const proof = runtime && triangleReleases.get(runtime);
  if (!runtime || !proof || proof.issued || meta.key !== triangleMenu.page ||
      meta.lessonKey !== 'shared-geo001-l03' || meta.sourceSha256 !== triangleMenu.source ||
      source?.dataSha256 !== triangleMenu.data || meta.lessonPagesByFile.L3GS02 !== triangleMenu.page ||
      meta.lessonPagesByFile.L3GS03 !== triangleMenu[1].target || meta.lessonPagesByFile.L3GS04 !== triangleMenu[2].target ||
      call.kind !== 'shell.doNeedMoreHelp' || call.tick !== proof.tick || call.tick !== runtime.tickCount ||
      call.args.length !== 3 || call.args[0] !== triangleMenu[proof.level].stem || call.args[1] !== 669 || call.args[2] !== 6 ||
      runtime.mouse.down || runtime.pressed !== null || runtime.focus !== proof.start ||
      runtime.page_.children.get(3) !== proof.main || proof.main.children.get(32) !== proof.start ||
      proof.main.frame !== 543 || proof.main.playing || proof.start.frame !== 3 || proof.start.playing ||
      !proof.start.ancestorsVisible() || selectedSourceGameLevel(runtime) !== proof.level) return null;
  proof.issued = true;
  const request = Object.freeze({type: 'navigate' as const, targetAnimationId: triangleMenu[proof.level].target});
  triangleRequests.set(request, proof);
  return request;
}


// Only source-authored ALG L2 Start releases. Both pages use the two stems
// declared by the lesson descriptor. Each page owns a distinct board and button.
const algP047Start = {
  page: 'shared-alg001-l02-p047',
  lesson: 'shared-alg001-l02',
  source: '23d56b0b810fc7ddddb1354c5ea09e64af4bed41e75e129c46ab786a8fdd6560',
  data: 'ad051a848c567ef47b549f6e7ceb20c9ed2fbe03c760f2855ac197528336ba0a',
  path: 'HELP_COURSES/ALG001/L2/GS/L2GS03.swf',
  board: 169, button: 167, depth: 112, handler: 'button167_release',
} as const;
const algP048Start = {
  board: 166, button: 164, depth: 109, handler: 'button164_release',
  page: 'shared-alg001-l02-p048',
  lesson: 'shared-alg001-l02',
  source: 'bf7041c0e16c2c053913e2c6d551ea9c8ec83a4a09fc0f0354fc98a65686eea6',
  data: '9e55449481a35770058b06b8ed945fd43f8a16fae7660ecb82f0b5ed872cc152',
  path: 'HELP_COURSES/ALG001/L2/GS/L2GS04.swf',
} as const;
const algL2Targets = {
    1: {stem: 'L2GS03', target: 'shared-alg001-l02-p047'},
    2: {stem: 'L2GS04', target: 'shared-alg001-l02-p048'},
} as const;
type AlgL2Start = typeof algP047Start | typeof algP048Start;
function algL2Start(page: string): AlgL2Start | null {
  if (page === algP047Start.page) return algP047Start;
  if (page === algP048Start.page) return algP048Start;
  return null;
}

type AlgL2StartRelease = {
  origin: AlgL2Start;
  main: MovieClip; button: DisplayObject; level: 1 | 2; tick: number; issued: boolean;
};
const algL2StartReleases = new WeakMap<Runtime, AlgL2StartRelease>();
const algL2StartRequests = new WeakMap<object, {
  runtime: Runtime; release: AlgL2StartRelease; target: string; consumed: boolean;
}>();

function selectedSourceGameLevel(runtime: Runtime): 1 | 2 | null {
  const global = runtime.Global;
  const first = global.props.get(global.k('gameLevel1'));
  const second = global.props.get(global.k('gameLevel2'));
  if (!first || !second || first.getter || second.getter) return null;
  if (first.v === true && second.v === false) return 1;
  if (first.v === false && second.v === true) return 2;
  return null;
}

function algL2StartActors(runtime: Runtime, origin: AlgL2Start): {main: MovieClip; button: DisplayObject} | null {
  const root = runtime.page_;
  if (root.removed || root.parentClip !== runtime.shell || root.def !== runtime.page.root || root.frame !== 6 || root.playing) return null;
  const main = root.children.get(3) as MovieClip | undefined;
  if (!main?.isClip || main.parentClip !== root || main.def !== runtime.page.dictionary[origin.board] ||
      main.charId !== origin.board || main.depth !== 3 || main.name !== 'animation' || main.removed || main.frame !== 2 || main.playing) return null;
  const button = main.children.get(origin.depth);
  if (!button?.isButton || button.parentClip !== main || button.def !== runtime.page.dictionary[origin.button] ||
      button.charId !== origin.button || button.depth !== origin.depth || button.name !== 'BtnStart' || !runtime.isClickable(button)) return null;
  return {main, button};
}

/** Open one page-specific ALG L2 permit only inside HfrPlayer's trusted current pointer release. */
export function withTrustedAlgL2StartRelease<T>(runtime: Runtime, dataSha256: string, release: () => T): T {
  const origin = algL2Start(runtime.page.placement.animationId);
  if (!origin || runtime.page.source.sha256 !== origin.source ||
      runtime.page.source.path !== origin.path || dataSha256 !== origin.data ||
      !runtime.mouse.down || algL2StartReleases.has(runtime)) return release();
  const actors = algL2StartActors(runtime, origin);
  const level = selectedSourceGameLevel(runtime);
  if (!actors || !level || runtime.pressed !== actors.button || runtime.focus !== actors.button ||
      !runtime.hitTestFn?.(actors.button, runtime.mouse.x, runtime.mouse.y)) return release();
  const [condition, ...extra] = actors.button.def.conds ?? [];
  if (!condition || extra.length || condition.b0 !== 8 || condition.b1 !== 0 || condition.script !== origin.handler) return release();

  algL2StartReleases.set(runtime, {...actors, origin, level, tick: runtime.tickCount, issued: false});
  try {
    return release();
  } finally {
    algL2StartReleases.delete(runtime);
  }
}

/** Level 1 starts P047. Level 2 starts P048. Each request binds its own source page. */
export function issueAlgL2SourceStart(meta: HfrPageMeta, call: HostCall,
  source?: Readonly<{runtime: Runtime | null; dataSha256?: string}>): LessonHostRequest | null | undefined {
  const origin = algL2Start(meta.key);
  if (!origin) return undefined;
  // P047 originally uses the normal page-jump channel. An unmatched input
  // carries no local Start exception. P048 keeps its original strict refusal.
  const unbound = origin === algP047Start ? undefined : null;
  const runtime = source?.runtime;
  const release = runtime && algL2StartReleases.get(runtime);
  if (!runtime || !release || release.issued || release.origin !== origin || meta.lessonKey !== origin.lesson ||
      runtime.page.placement.animationId !== origin.page || runtime.page.source.path !== origin.path ||
      runtime.page.source.sha256 !== origin.source ||
      meta.sourceSha256 !== origin.source || source?.dataSha256 !== origin.data ||
      call.kind !== 'shell.doNeedMoreHelp' || call.args.length !== 3 || call.args[1] !== 1 || call.args[2] !== 6 ||
      runtime.tickCount !== call.tick || release.tick !== call.tick || runtime.mouse.down || runtime.pressed !== null ||
      runtime.focus !== release.button || selectedSourceGameLevel(runtime) !== release.level) return unbound;
  const actors = algL2StartActors(runtime, origin);
  const {stem, target} = algL2Targets[release.level];
  if (!actors || actors.main !== release.main || actors.button !== release.button || call.args[0] !== stem ||
      meta.lessonPagesByFile[stem] !== target) return unbound;

  release.issued = true;
  const request = Object.freeze({type: 'navigate' as const, targetAnimationId: target});
  algL2StartRequests.set(request, {runtime, release, target, consumed: false});
  return request;
}

/**
 * Creates an intentionally ephemeral lesson host. It has no browser storage,
 * SharedObject, fetch, navigation, reporting, or filesystem effects. Dispatch
 * returns typed intents/state only; product adapters must separately execute
 * reviewed modern behavior.
 */
export function createMemoryOnlyLessonHost(config: MemoryOnlyLessonHostConfig): MemoryOnlyLessonHost {
  validateConfig(config);
  const members = new Set(config.releaseMemberIds);
  const enabled = new Set(config.enabledCapabilities ?? []);
  const mode = config.mode ?? 'audit';
  const releasePublished = config.releasePublished === true;
  const contract: LessonHostCapabilityDescriptor = Object.freeze({
    capabilities: Object.freeze([...enabled]),
    legacyOperations: 'blocked',
    auditStorage: 'memory-only',
    storesPersonalData: false,
  });
  const initial = initialState(config);
  let state = initial;

  const blocked = (
    code: LessonHostBlockedDecision['code'],
    reason: string,
  ): LessonHostBlockedDecision => Object.freeze({
    status: 'blocked',
    code,
    reason,
    state,
  });
  const allowed = (capability: LessonHostCapability): LessonHostAllowedDecision => Object.freeze({
    status: 'allowed',
    capability,
    auditOnly: mode === 'audit',
    state,
  });

  return Object.freeze({
    contract,
    mode,
    releasePublished,
    dispatch(request: unknown): LessonHostDecision {
      if (!isRecord(request) || typeof request.type !== 'string') {
        return blocked('invalid-request', 'Lesson host requests must use a known typed action.');
      }
      if (request.type === 'legacy') {
        const operation = request.operation;
        return typeof operation === 'string' && legacyOperationSet.has(operation)
          ? blocked('legacy-operation-blocked', `${operation} is blocked; legacy endpoints are never executed.`)
          : blocked('invalid-request', 'Unknown legacy host operation.');
      }
      const capability = capabilityForRequest(request.type);
      if (!capability) return blocked('invalid-request', 'Unknown lesson host action.');
      const issuedDatReload = request.type === 'navigate' && datSourceReloadRequests.delete(request);
      const datSamePageReload = issuedDatReload && request.handoff === undefined &&
        request.targetAnimationId === state.currentAnimationId &&
        (state.currentAnimationId === 'shared-dat001-l01-p046' || datPairedGameSites.some(row => row.page === state.currentAnimationId));
      const datAdvance = request.type === 'navigate' ? datPairedGameAdvanceRequests.get(request) : undefined;
      if (datAdvance) {
        const consumed = datAdvance.consumed;
        datAdvance.consumed = true;
        if (consumed || request.handoff !== undefined ||
            state.currentAnimationId !== datAdvance.site.page || request.targetAnimationId !== datAdvance.site.late.next) {
          return blocked('invalid-request', 'The authored game Start does not bind the current source and destination.');
        }
      }
      const geoP046Reload = request.type === 'navigate' ? geoP046ReloadRequests.get(request) : undefined;
      if (geoP046Reload !== undefined) {
        geoP046ReloadRequests.set(request, true);
        if (geoP046Reload || request.handoff !== undefined || state.currentAnimationId !== geoP046Help.page ||
            request.targetAnimationId !== state.currentAnimationId) {
          return blocked('invalid-request', 'The authored Help press does not bind a fresh reload of the current page.');
        }
      }
      const issuedStart = request.type === 'navigate' ? algL2StartRequests.get(request) : undefined;
      // Existing authorized navigation and published hosts retain normal dispatch.
      const regularNavigation = issuedStart?.release.origin === algP047Start &&
        (mode !== 'audit' || releasePublished || enabled.has('navigation'));
      const algStart = regularNavigation ? undefined : issuedStart;
      if (issuedStart && regularNavigation) issuedStart.consumed = true;
      if (algStart) {
        const fresh = !algStart.consumed && algL2StartReleases.get(algStart.runtime) === algStart.release;
        algStart.consumed = true;
        if (!fresh || request.handoff !== undefined || state.currentAnimationId !== algStart.release.origin.page ||
            request.targetAnimationId !== algStart.target) {
          return blocked('invalid-request', 'The authored ALG L2 Start does not bind this current source release and target.');
        }
      }
      const triangle = request.type === 'navigate' ? triangleRequests.get(request) : undefined;
      if (triangle) {
        const fresh = !triangle.consumed && triangleReleases.get(triangle.runtime) === triangle;
        triangle.consumed = true;
        if (!fresh || state.currentAnimationId !== triangleMenu.page ||
            request.handoff !== undefined || request.targetAnimationId !== triangleMenu[triangle.level].target) {
          return blocked('invalid-request', 'The triangle game Start does not match this release.');
        }
      }
      const localTriangleStart = triangle && mode === 'audit' && !releasePublished;
      if (!enabled.has(capability) && !datSamePageReload && !datAdvance && geoP046Reload === undefined &&
          !algStart && !localTriangleStart) {
        return blocked('capability-not-enabled', `${capability} was not explicitly enabled for this module.`);
      }
      if (mode === 'published' && !releasePublished) {
        return blocked('release-not-published', 'The atomic lesson release is not published.');
      }

      if (request.type === 'navigate') {
        if (!validId(request.targetAnimationId) || !members.has(request.targetAnimationId)) {
          return blocked('navigation-target-not-admitted', 'Navigation targets must be exact members of this lesson release.');
        }
        if (request.handoff !== undefined &&
          (!isRecord(request.handoff) ||
            request.handoff.kind !== 'game-level' ||
            !validId(request.handoff.sourceAnimationId) ||
            request.handoff.sourceAnimationId !== state.currentAnimationId ||
            !validId(request.handoff.targetAnimationId) ||
            request.handoff.targetAnimationId !== request.targetAnimationId ||
            (request.handoff.level !== 1 && request.handoff.level !== 2))) {
          return blocked('invalid-request', 'Navigation handoff must be source-bound, target-bound, and use an admitted game level.');
        }
        state = freezeState({...state, currentAnimationId: request.targetAnimationId});
      } else if (request.type === 'set-language') {
        if (request.language !== 'en' && request.language !== 'es') {
          return blocked('invalid-request', 'Only source-supported en/es language identities are accepted.');
        }
        state = freezeState({...state, language: request.language});
      } else if (request.type === 'open-glossary') {
        if (!validId(request.entryId)) return blocked('invalid-request', 'Glossary entryId is invalid.');
        if (request.playbackDisposition !== undefined &&
          (typeof request.playbackDisposition !== 'string' || !keytermPlaybackDispositionSet.has(request.playbackDisposition))) {
          return blocked('invalid-request', 'Glossary playbackDisposition is invalid.');
        }
        if ((request.sourceAnimationId !== undefined &&
          (!validId(request.sourceAnimationId) || request.sourceAnimationId !== state.currentAnimationId)) ||
          (request.playbackDisposition === 'source-stop-timeline-and-audio-until-explicit-resume' &&
            request.sourceAnimationId !== state.currentAnimationId)) {
          return blocked('invalid-request', 'Glossary sourceAnimationId must match the active animation.');
        }
        state = freezeState({...state, glossaryEntryId: request.entryId});
      } else if (request.type === 'close-glossary') {
        state = freezeState({...state, glossaryEntryId: null});
      } else if (request.type === 'open-keyterm') {
        if (!validId(request.entryId)) return blocked('invalid-request', 'Keyterm entryId is invalid.');
        if (request.playbackDisposition !== undefined &&
          (typeof request.playbackDisposition !== 'string' ||
            !keytermPlaybackDispositionSet.has(request.playbackDisposition))) {
          return blocked('invalid-request', 'Keyterm playbackDisposition is invalid.');
        }
        if (request.sourceAnimationId !== undefined &&
          (!validId(request.sourceAnimationId) || request.sourceAnimationId !== state.currentAnimationId)) {
          return blocked('invalid-request', 'Keyterm sourceAnimationId must match the active animation.');
        }
        state = freezeState({...state, keytermEntryId: request.entryId});
      } else if (request.type === 'close-keyterm') {
        state = freezeState({...state, keytermEntryId: null});
      } else if (request.type === 'open-calculator') {
        state = freezeState({...state, calculatorOpen: true});
      } else if (request.type === 'close-calculator') {
        state = freezeState({...state, calculatorOpen: false});
      } else if (request.type === 'play-audio') {
        if (!validId(request.cueId)) return blocked('invalid-request', 'Audio cueId is invalid.');
        state = freezeState({...state, activeAudioCueId: request.cueId});
      } else if (request.type === 'stop-audio') {
        if (request.cueId !== undefined &&
          (!validId(request.cueId) || request.cueId !== state.activeAudioCueId)) {
          return blocked('invalid-request', 'Audio stop must address the active cue.');
        }
        state = freezeState({...state, activeAudioCueId: null});
      } else if (request.type === 'record-fq-score') {
        const pointsAwarded = request.pointsAwarded;
        const pointsPossible = request.pointsPossible;
        if (!validId(request.questionId) ||
          typeof request.correct !== 'boolean' ||
          typeof pointsAwarded !== 'number' ||
          typeof pointsPossible !== 'number' ||
          !Number.isSafeInteger(pointsAwarded) ||
          !Number.isSafeInteger(pointsPossible) ||
          pointsAwarded < 0 ||
          pointsPossible < 1 ||
          pointsAwarded > pointsPossible) {
          return blocked('invalid-request', 'FQ score input must be aggregate, bounded, and contain no raw answer.');
        }
        if (state.fqScore.scoredQuestionIds.includes(request.questionId)) {
          return blocked('duplicate-question-score', 'A question may be scored only once before an explicit reset.');
        }
        state = freezeState({
          ...state,
          fqScore: {
            attempted: state.fqScore.attempted + 1,
            correct: state.fqScore.correct + (request.correct ? 1 : 0),
            pointsAwarded: state.fqScore.pointsAwarded + pointsAwarded,
            pointsPossible: state.fqScore.pointsPossible + pointsPossible,
            scoredQuestionIds: [...state.fqScore.scoredQuestionIds, request.questionId],
          },
        });
      } else if (request.type === 'reset-fq-score') {
        state = freezeState({
          ...state,
          fqScore: {
            attempted: 0,
            correct: 0,
            pointsAwarded: 0,
            pointsPossible: 0,
            scoredQuestionIds: [],
          },
        });
      } else if (request.type === 'record-practice-feedback') {
        const branchIndex = request.branchIndex;
        const branchCount = request.branchCount;
        if (!validId(request.interactionId) ||
          (request.outcome !== 'correct' && request.outcome !== 'incorrect') ||
          typeof branchIndex !== 'number' ||
          typeof branchCount !== 'number' ||
          !Number.isSafeInteger(branchIndex) ||
          !Number.isSafeInteger(branchCount) ||
          branchCount < 1 ||
          branchCount > 32 ||
          branchIndex < 1 ||
          branchIndex > branchCount) {
          return blocked(
            'invalid-request',
            'Practice feedback must contain a bounded outcome and source branch identity, never a raw answer.',
          );
        }
        if (state.practiceFeedback) {
          return blocked(
            'practice-feedback-active',
            'Practice feedback must be explicitly reset before another outcome is recorded.',
          );
        }
        state = freezeState({
          ...state,
          practiceFeedback: {
            interactionId: request.interactionId,
            outcome: request.outcome,
            branchIndex,
            branchCount,
          },
        });
      } else if (request.type === 'reset-practice-feedback') {
        if (request.interactionId !== undefined &&
          (!validId(request.interactionId) ||
            (state.practiceFeedback !== null &&
              request.interactionId !== state.practiceFeedback.interactionId))) {
          return blocked(
            'invalid-request',
            'Practice feedback reset must address the active interaction.',
          );
        }
        state = freezeState({...state, practiceFeedback: null});
      }
      return allowed(capability);
    },
    snapshot(): LessonHostState {
      return state;
    },
    reset(): LessonHostState {
      state = initial;
      return state;
    },
  });
}

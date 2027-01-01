"use client";

// HFR runtime · the stage component a renderer-clocked host mounts. It owns
// one HfrPlayer: loads the page's data and generated module, follows the
// host's pause, volume, language and narration controls, routes the page's
// shell calls through the host bridge and reports playback back to the host.
import React, {useCallback, useContext, useEffect, useId, useMemo, useRef, useState} from "react";
import {flushSync} from "react-dom";

import type { AnimationRendererProps, RendererPlaybackReport } from "../contract";
import { bridgeHostCall, createHfrGlossaryRelease, createHfrHtmlGlossaryRelease, resumeHfrGlossarySource, type HfrGlossaryRelease, type HfrHtmlGlossaryRelease, type HfrBridgeAction } from "./host-bridge";
import { HfrPlayer } from "./player";
import {finishedFinalQuizScore, isFinalQuizPage} from "./final-quiz-score";
import {recordFinishedQuiz} from "../quiz-record";
import {startGeoL12P009SourceFeedback} from "./geo-l12-p009-feedback-source";
import {startNmsL01P031Feedback} from "./nms-l01-p031-feedback-source";
import {createGeoL06P044SourceFeedback} from "./geo-l06-p044-feedback-source";
import {createNmsL11P037HelpRelease, isNmsL11P037HelpPage, nmsL11P037HelpInput} from "./nms-l11-p037-help-release";
import {applyAlgL2P041AnswerLock} from "./alg-l02-p041-answer-lock-source";
import {createAlgL06P031SourceFeedback, hasAlgL06P031FeedbackSource} from "./alg-l06-p031-feedback-source";
import {installIndexMICalculatorReceiver,installIndexMIP041TitleReceiver} from "./nms-l12-calculator-receiver";
import {IndexMICalculatorToolsContext,connectIndexMICalculatorTools,isIndexMICalculatorSite} from "./nms-l12-calculator-tools";
import {attachNmsL04TypedFields, nmsTypedSourceFor, startNmsL04RightFeedback, startNmsL08P050Q8WrongFeedback, nmsL03P024HeldClose, presentNmsL03P024Close} from "./nms-l04-p019-typed-fields";
import {nmsL12CalculatorSourceFor, nmsL12CalculatorButtonInput, runNmsL12CalculatorRelease, type NmsL12CalculatorInput} from "./nms-l12-calculator-source-actions";
import {createGeoL01P035FeedbackHost, hasGeoL01P035FeedbackSource} from "./geo-l01-p035-feedback-source";
import {createTiQuizFeedback} from "./geo-l01-ti-right-source";
import {createGeoL01P055SourceFeedback, hasGeoL01P055FeedbackSource} from "./geo-l01-p055-feedback-source";
import {createGeoL01P056SourceFeedback, hasGeoL01P056FeedbackSource} from "./geo-l01-p056-feedback-source";
import {createGeoL4Feedback, hasGeoL4FeedbackSource} from "./geo-l04-feedback-source";
import {createDatL3FeedbackHost} from "./dat-l03-feedback-host";
import {isReviewedPage, isReviewedQuizPage} from './reviewed-page-index';
import {bindDatL07Q19, DAT_L07_QUIZ} from './dat-l07-q19';
import {isDatL3FeedbackSource} from "./dat-l03-feedback-source-binding";
import {DAT_L06_P026_SOURCE_FEEDBACK, GEO_L06_P052_SOURCE_FEEDBACK, isSourceFeedbackSuccessor, NMS_L10_P045_SOURCE_FEEDBACK, ALG_L09_P020_SOURCE_FEEDBACK, DAT_L04_P024_SOURCE_FEEDBACK, ALG_L09_P016_SOURCE_RIGHT, DAT_L04_P036_SOURCE_FEEDBACK, NMS_L07_P025_SOURCE_FEEDBACK} from "./source-feedback-successor-binding";
import {ButtonObj, MovieClip, type Runtime, type DisplayObject} from "./display";
import {LessonRuntime} from "./lesson-runtime";
import {assertHfrMetaMatchesData} from "./meta";
import {sourcePageComplete} from "./source-page-completion";
import {beginPageSession, hfrSessionFailureCode, HfrSessionError, resolvePageSessionData, isPageSessionCurrent, releasePageSession, type PageSessionLease} from "./session";
import type { HfrPageMeta, HostCall, PageData, PageFactory } from "./types";
import type { LessonHostDecision } from "../lesson-host-contract";
import {buildHfrNativeTextFrame, prepareHfrNativeTextAsync, shouldSuppressHfrOriginalText, isHfrNativeTextFrameCurrent, type HfrNativeTextFrame, type HfrTextIdentity, type PreparedHfrNativeText, type HfrNativeGlossaryIntent, type HfrNativeGlossaryControl, resolveHfrSourceGlossaryControl} from "./hfr-native-text";
import {HfrNativeTextLayer} from "./hfr-native-text-layer";
import {resolveHfrCanvasGlossaryControl,holdHfrPlayingCanvasGlossary,hfrCanvasGlossaryBinding,hfrSourceHtmlGlossaryEntries,attachHfrSourceHtmlGlossaryRenderer,resolveHfrSourceHtmlGlossaryControls,hitHfrSourceHtmlGlossaryControl,readHfrSourceHtmlKeyAttribute,readHfrSourceHtmlGlossaryControl,type HfrSourceHtmlGlossaryControl, type HfrCanvasGlossaryControl} from "./source-canvas-glossary";
import type {HfrNativeTextOptions} from "./native-presentation";
import {readHfrNativePractice} from "./nms-l11-native-practice";
import type {NativePracticeSupport} from "./nms-l11-practice-ids";
import type {P009Product, P009ProductView} from "./nms-l11-p009-product";
import type {P009NativeIntent} from "./nms-l11-p009-native-practice";
import type {P009NativeFrame} from "./nms-l11-p009-native";
import type {P010Product, P010ProductView} from "./nms-l11-p010-product";
import type {P010NativeIntent} from "./nms-l11-p010-native-practice";
import type {P010NativeFrame} from "./nms-l11-p010-native";
import {findIntroductionReducedMotion} from "./introduction-reduced-motion";

// Next sets each flag only after validating the serving profile. All three
// profiles consume the same sealed CP2282 pages and reviewed math bindings.
const useCurrentJsExperience = process.env.HELP_MATH_G678_CURRENT_JS_EXPERIENCE === '1';
const protectedPreview = process.env.HELP_MATH_G678_PROTECTED_VERCEL_PREVIEW === '1';
const useReviewedMath = process.env.HELP_MATH_G678_COMPILED_LOCAL_QA === '1' ||
  protectedPreview || useCurrentJsExperience;

function matchesRegisteredLesson(href: string, moduleCode: string, lesson: number): boolean {
  const url = new URL(href);
  if (url.username || url.password) return false;
  const https = url.protocol === "https:" && url.port === "";
  const vercelHost = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.vercel\.app$/u.test(url.hostname);
  const isHostedPreview = protectedPreview && https && vercelHost &&
    (url.hostname === process.env.HELP_MATH_G678_PREVIEW_DEPLOYMENT_HOST ||
      url.hostname === process.env.HELP_MATH_G678_PREVIEW_BRANCH_HOST);
  const isProduction = useCurrentJsExperience && https &&
    (url.hostname === "helpmath.ai" || url.hostname === "www.helpmath.ai" ||
      (vercelHost && url.hostname === process.env.HELP_MATH_G678_CURRENT_JS_DEPLOYMENT_HOST));
  if (isProduction || isHostedPreview) {
    const pathname = url.pathname.replace(/^\/(en|es)(?=\/)/u, "");
    // Query parameters and fragments do not change shared course membership.
    if (pathname === `/courses/shared/${moduleCode}/${lesson}`) return true;
  }
  const isLocalPreview = process.env.HELP_MATH_G678_COMPILED_LOCAL_QA === "1" &&
    url.protocol === "http:" && url.hostname === "127.0.0.1";
  if ((!isLocalPreview && !isHostedPreview) || url.hash) return false;
  const locale = /^\/(en|es)\//u.exec(url.pathname)?.[1];
  if (!locale) return false;
  if (url.pathname === `/${locale}/migration-status/g678-course/${moduleCode}/${lesson}`)
    return url.search === "" || url.search === "?mode=focus";
  const grade = /^\/(?:en|es)\/courses\/([6-8])\//u.exec(url.pathname)?.[1];
  if (!grade) return false;
  const course = `/${locale}/courses/${grade}`;
  if (url.pathname === `${course}/${moduleCode}/${lesson}`) return url.search === "";
  return url.pathname === `${course}/${lesson}` && [...url.searchParams].length === 1 &&
    url.searchParams.get("moduleCode")?.toLowerCase() === moduleCode;
}

type PracticeNativeFrame = P009NativeFrame | P010NativeFrame;

function isPracticeNativeCurrent(support: NativePracticeSupport | undefined, frame: PracticeNativeFrame,
    runtime: Runtime, identity: HfrTextIdentity): boolean {
  if (support?.kind === 'p010' && frame.kind === 'p010-native-frame-v1') return support.isCurrent(frame, runtime, identity);
  return support?.kind === 'p009' && frame.kind === 'p009-native-frame-v1' && support.isCurrent(frame, runtime, identity);
}

function suppressPracticeNative(support: NativePracticeSupport | undefined, frame: PracticeNativeFrame | null,
    runtime: Runtime, object: DisplayObject, identity: HfrTextIdentity): boolean {
  if (support?.kind === 'p010' && frame?.kind === 'p010-native-frame-v1') return support.suppressText(frame, runtime, object, identity);
  return support?.kind === 'p009' && frame?.kind === 'p009-native-frame-v1' && support.suppressText(frame, runtime, object, identity);
}

function settlePracticeReducedMotion(support: NativePracticeSupport | undefined, runtime: Runtime, practice: P009Product | P010Product) {
  if (support?.kind === 'p010' && practice instanceof support.Product) {
    support.settleReducedMotion(runtime, practice.adapter);
  } else if (support?.kind === 'p009' && practice instanceof support.Product) {
    support.settleReducedMotion(runtime, practice.adapter);
  } else {
    throw new Error('HFR_NATIVE_PRACTICE_OWNER_MISMATCH');
  }
}

/** P010 native anchors use the same source-stage fit as its actual Canvas. */
export function p010NativePlaneFit(
  isP010: boolean,
  canvas: Readonly<{width: number; height: number}>,
  stage: Readonly<{width: number; height: number}>,
) {
  if (!isP010) return null;
  const scale = Math.min(canvas.width / stage.width, canvas.height / stage.height);
  const width = stage.width * scale, height = stage.height * scale;
  return {inset: "auto", left: `${(canvas.width - width) / 2 / canvas.width * 100}%`,
    top: `${(canvas.height - height) / 2 / canvas.height * 100}%`,
    width: `${width / canvas.width * 100}%`, height: `${height / canvas.height * 100}%`};
}

export interface HfrRendererProps extends AnimationRendererProps {
  readonly meta: HfrPageMeta;
  readonly page: PageFactory;
  readonly nativeText?: HfrNativeTextOptions;
}

type LoadStatus = "loading" | "ready" | "failed";

/** Page completion: timeline pages finish when they settle or reach their end; activity pages need the page's own signal. */
export function hfrPageComplete(
  mode: HfrPageMeta["completionMode"],
  state: Readonly<{ settled: boolean; reachedEnd: boolean; activity: boolean; lessonFinished: boolean }>,
): boolean {
  return mode === "activity"
    ? state.activity || state.lessonFinished
    : state.settled || state.reachedEnd || state.lessonFinished;
}

/** Source hit testing remains source-owned. Once the current native commit has
 * actually replaced a word, its now-blank Canvas position is no longer a target.
 * A ready-but-uncommitted snapshot, partial reveal, or native button is different. */
export function shouldBlockCommittedHfrCanvasGlossary(
  committed: HfrNativeTextFrame | null,
  runtime: Runtime,
  identity: HfrTextIdentity,
  button: DisplayObject,
  point: readonly [number, number] | null,
): boolean {
  if (point === null || !committed?.vocabularyDecision ||
      !isHfrNativeTextFrameCurrent(committed, runtime, identity)) return false;
  const control = committed.vocabularyControls?.find(value => value.liveButton === button);
  const source = control && committed.vocabularyDecision.controls.find(value =>
    value.sourceButtonCharacterId === control.sourceButtonCharacterId);
  return Boolean(source && committed.sourceObjects.some(object =>
    `character-${object.charId}` === source.sourceTextId &&
    shouldSuppressHfrOriginalText(committed, runtime, object, identity)));
}

const P041_COLOR_LIMIT_TEXT = {
  5: "You can not use more than 5 colors",
  6: "You can not use more than 6 colors",
  7: "You can not use more than 7 colors",
} as const;
type P041WarningLimit = keyof typeof P041_COLOR_LIMIT_TEXT;

const P041_COLOR_LIMIT_DATA = "26fdd86516afff1e0331bc775a4987778bc934117c8bd972e7d94d1ba004d122";
const P041_QUILT_LIMIT: Readonly<Partial<Record<number, P041WarningLimit | 8>>> = {
  816: 7, 828: 6, 830: 5, 833: 6, 836: 7,
  813: 5, 819: 6, 820: 7, 822: 8, 825: 5,
};
const P041_SWATCHES = [
  [393, 1, 16777215], [396, 4, 16711680], [399, 6, 16750848], [402, 8, 10079232],
  [405, 10, 3381606], [408, 12, 16776960], [411, 14, 3368703], [414, 16, 8388736],
] as const;

function p041ColorLimitState(runtime: Runtime, swatch: DisplayObject, point: readonly [number, number]) {
  const main = runtime.page_.children.get(3);
  const board = main instanceof MovieClip ? main.children.get(5) : undefined;
  const palette = board instanceof MovieClip ? board.children.get(295) : undefined;
  if (runtime.page_.frame !== 6 || !(main instanceof MovieClip) || main.charId !== 848 ||
    main.frame !== 850 || main.playing || !(board instanceof MovieClip) || board.charId !== 838 ||
    !(palette instanceof MovieClip) || palette.charId !== 814 || !(swatch instanceof MovieClip) ||
    runtime.topClickableAt(...point) !== swatch) return null;

  const index = P041_SWATCHES.findIndex(([id, depth]) => swatch.charId === id && palette.children.get(depth) === swatch);
  if (index < 0) return null;
  const name = "Mc_C" + (index + 1);
  if (swatch.name !== name || !swatch.clipActions?.some(action =>
    action.flags === 2048 && action.script === "sprite814_f1_" + name + "_release")) return null;

  const template = board.children.get(32769)?.charId;
  const limit = template === undefined ? undefined : P041_QUILT_LIMIT[template];
  if (limit === undefined || limit === 8 || board.children.get(1006)?.get("text") !== "Number of Colors " + limit) return null;
  for (let index = 1; index <= 4; index++) {
    const copy = board.children.get(32768 + index);
    if (!(copy instanceof MovieClip) || copy.charId !== template || copy.name !== "Mc_Quilt1_" + index ||
      !copy.ancestorsVisible()) return null;
  }

  const colors = runtime.Global.get("colorCountString"), selected = runtime.Global.get("selectionColor");
  if (typeof colors !== "string") return null;
  const used = colors.split("~");
  if (used.length !== limit || new Set(used).size !== limit || !used.every(color => /^Color[1-8]$/u.test(color)) ||
    used.includes("Color" + (index + 1)) ||
    !P041_SWATCHES.some(([, , rgb], i) => rgb === selected && used.includes("Color" + (i + 1)))) return null;
  return {colors, selected, limit};
}

function p041ColorLimitDenial(call: HostCall, decision: LessonHostDecision | void, tick: number, limit: P041WarningLimit): boolean {
  // These original arguments are observed data. Only the fixed authored text reaches the dialog.
  // My Lesson filters legacy requests before dispatch. Direct lesson hosts can return the explicit denial.
  const denied = decision === undefined || (
    decision.status === "blocked" && decision.code === "legacy-operation-blocked" &&
    decision.state.currentAnimationId === "shared-geo001-l02-p041"
  );
  return denied && call.kind === "getURL" && call.tick === tick && call.args.length === 3 &&
    call.args[0] === "javascript:alert('" + P041_COLOR_LIMIT_TEXT[limit] + "');" && call.args[1] === "" && call.args[2] === 0;
}

export function HfrRenderer({
  audioEnabled = false,
  audioLanguage,
  rendererLessonSession,
  replay = 0,
  reducedMotion = false,
  lang,
  meta,
  narrationRequest,
  nativeText,
  onLessonHostRequest,
  onQuizHoldChange,
  onRendererPlayback,
  page,
  paused = false,
  hostPaused,
  seed,
  scenario,
  shellContinueRequest,
  uiLanguage,
  volume = 1,
}: HfrRendererProps) {
  const connectCalculator=useContext(IndexMICalculatorToolsContext);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const diagnosticHost = useRef<HTMLDivElement>(null);
  const playerRef = useRef<HfrPlayer | null>(null);
  const typedInputHost = useRef<HTMLDivElement>(null);
  const typedSource = nmsTypedSourceFor(meta.key,meta.sourceSha256);
  const practiceRef = useRef<P009Product|P010Product|null>(null);
  const activatePractice = useRef<((intent:P009NativeIntent|P010NativeIntent,trigger:HTMLElement,frame:PracticeNativeFrame)=>void)|null>(null);
  const committedPractice = useRef<PracticeNativeFrame|null>(null);
  const [practiceView,setPracticeView] = useState<P009ProductView|P010ProductView|null>(null);
  const practiceSupport = readHfrNativePractice(meta.key);
  const isP010 = practiceSupport?.kind === 'p010';
  const isPractice = Boolean(practiceSupport);
  const isP035Feedback = hasGeoL01P035FeedbackSource(meta.key, meta.sourceSha256);
  const isGeoL4Feedback = hasGeoL4FeedbackSource(meta.key, meta.sourceSha256);
  const isDatFeedback = isDatL3FeedbackSource(meta.key, meta.sourceSha256) || isSourceFeedbackSuccessor(meta.key, meta.sourceSha256);
  const connectsP016Right = meta.key === ALG_L09_P016_SOURCE_RIGHT.animationId &&
    meta.sourceSha256 === ALG_L09_P016_SOURCE_RIGHT.sourceSha256;
  const isSourceHtmlGlossary=Boolean(hfrSourceHtmlGlossaryEntries(meta.key));
  // P025 owns its selected feedback and retains the existing shell Continue.
  const retainsP025Continue = meta.key === NMS_L07_P025_SOURCE_FEEDBACK.animationId;
  const retainsP036Continue = meta.key === DAT_L04_P036_SOURCE_FEEDBACK.animationId;
  const retainsP024Continue = meta.key === DAT_L04_P024_SOURCE_FEEDBACK.animationId;
  const retainsAlgL09P020Continue = meta.key === ALG_L09_P020_SOURCE_FEEDBACK.animationId;
  const retainsNmsL10P045Continue = meta.key === NMS_L10_P045_SOURCE_FEEDBACK.animationId;
  const retainsP052Continue = meta.key === GEO_L06_P052_SOURCE_FEEDBACK.animationId && meta.sourceSha256 === GEO_L06_P052_SOURCE_FEEDBACK.sourceSha256;
  const retainsP026Continue = meta.key === DAT_L06_P026_SOURCE_FEEDBACK.animationId && meta.sourceSha256 === DAT_L06_P026_SOURCE_FEEDBACK.sourceSha256;
  const shellContinueEligible = !isPractice && (!isDatFeedback || retainsP025Continue || retainsP036Continue || retainsP024Continue || retainsAlgL09P020Continue || retainsNmsL10P045Continue || retainsP052Continue || retainsP026Continue);
  const [status, setStatus] = useState<LoadStatus>("loading");
  const nativeProseHost = useRef<HTMLDivElement>(null);
  const nativeLabelsHost = useRef<HTMLDivElement>(null);
  const committedNative = useRef<HfrNativeTextFrame | null>(null);
  const activateGlossary = useRef<((intent: HfrNativeGlossaryIntent) => void) | null>(null);
  const glossaryHold = useRef<{player: HfrPlayer; runtime: Runtime; clip: MovieClip; frame: number; resumeSource: boolean; hostPauseObserved: boolean} | null>(null);
  const [glossaryDenied, setGlossaryDenied] = useState(false);
  const isP041ColorLimit = meta.key === "shared-geo001-l02-p041" &&
    meta.sourceSha256 === "5c099c97939b383a00c471e054bc395b13325c723064114e45c5d870904ef7ac";
  const [colorLimitNotice, setColorLimitNotice] = useState<{runtime: Runtime; ownerId: string; limit: P041WarningLimit} | null>(null);
  const colorLimitDialog = useRef<HTMLDialogElement>(null);
  const colorLimitLabel = useId();
  useEffect(() => {
    const dialog = colorLimitDialog.current, player = playerRef.current;
    if (!dialog || !colorLimitNotice || !player || player.rt !== colorLimitNotice.runtime ||
      player.currentSourceOwnerId() !== colorLimitNotice.ownerId) return;
    if (!dialog.open) {
      player.resetSourceMouseCursor();
      dialog.showModal();
    }
    return () => { if (dialog.open) dialog.close(); };
  }, [colorLimitNotice]);
  const [nativeFrame, setNativeFrame] = useState<HfrNativeTextFrame | null>(null);
  const effectiveSeed = Number.isSafeInteger(seed) && seed >= 0 ? seed : 12345;
  const nativeIdentity = useMemo<HfrTextIdentity>(() => ({lang, scenario, seed: effectiveSeed, replay}), [lang, scenario, effectiveSeed, replay]);
  const nativeIdentityRef = useRef(nativeIdentity);
  nativeIdentityRef.current = nativeIdentity;
  const [failureCode, setFailureCode] = useState<string | null>(null);
  const language = uiLanguage ?? lang;
  const narrationLanguage = audioLanguage ?? lang;
  const introduction = reducedMotion ? findIntroductionReducedMotion(meta.key, meta.sourceSha256) : undefined;
  const reducedMotionState = reducedMotion
    ? practiceSupport?.native.reducedMotion ?? nativeText?.reducedMotionState ?? introduction?.state
    : undefined;
  const actualHostPaused = hostPaused ?? paused;
  const narrationIntent = useRef<"play" | "stop">(narrationRequest?.action === "stop" ? "stop" : "play");
  const lastNarrationRequest = useRef(0);
  // Callbacks and live controls read through refs so a re-render never reloads the page.
  const live = useRef({ paused, hostPaused:actualHostPaused, reducedMotion, volume, language, narrationLanguage, onLessonHostRequest, onRendererPlayback, onQuizHoldChange });
  useEffect(() => {
    live.current = { paused, hostPaused:actualHostPaused, reducedMotion, volume, language, narrationLanguage, onLessonHostRequest, onRendererPlayback, onQuizHoldChange };
  });
  // Only a Continue request issued after this renderer mounted is acted on.
  const lastShellContinueRequest = useRef(shellContinueRequest?.requestId ?? 0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let disposed = false;
    let lease: PageSessionLease | null = null;
    const typedHost = typedInputHost.current;
    let typedFields: ReturnType<typeof attachNmsL04TypedFields> | null = null;
    let validatedDataSha256: string | null = null;
    let preparedNative: PreparedHfrNativeText | null = null;
    let projectedNative: HfrNativeTextFrame | null = null;
    let projectedInputs: string | null = null;
    const nativeInputs = () => JSON.stringify([nativeText?.binding, nativeText?.sourceCatalog,
      nativeText?.sourceDecisions, nativeText?.frameDomain]);
    const flags = { activity: false, lessonFinished: false };
    const isFinalQuiz = isFinalQuizPage(meta);
    let quizScoreSaved = false;
    let practice:P009Product|P010Product|null = null;
    let sourceFeedback: ReturnType<typeof createDatL3FeedbackHost> | ReturnType<typeof createGeoL4Feedback> |
      ReturnType<typeof createGeoL01P035FeedbackHost> = null;
    const p044Feedback = meta.key === "shared-geo001-l06-p044" ? createGeoL06P044SourceFeedback() : null;
    const p031Feedback = hasAlgL06P031FeedbackSource(meta.key, meta.sourceSha256) ? createAlgL06P031SourceFeedback() : null;
    const isDatSamplingFeedback = meta.key === "shared-dat001-l04-p027";
    const tiRightFeedback = createTiQuizFeedback(meta.key, meta.sourceSha256);
    const p055Feedback = hasGeoL01P055FeedbackSource(meta.key, meta.sourceSha256) ? createGeoL01P055SourceFeedback() : null;
    const p056Feedback = hasGeoL01P056FeedbackSource(meta.key, meta.sourceSha256) ? createGeoL01P056SourceFeedback() : null;
    const needsReview = useReviewedMath && isReviewedPage(meta.key);
    // Only an exact quiz receiver owns source buttons. GEO L1 also has a
    // legacy receiver when the reviewed math profile is disabled.
    const needsQuizAudio = (useReviewedMath || meta.key === "shared-geo001-l01-p059") &&
      isReviewedQuizPage(meta.key, meta.sourceSha256) &&
      meta.dataUrl === `/flash-assets/g678-local/${meta.key}/hfr/${meta.key}.data.json`;
    let review: typeof import('./reviewed-math') | undefined;
    let p059QuizAudio: ReturnType<NonNullable<typeof review>['createReviewedQuizAudio']> = null;
    let lastPracticeKey = "";
    let projectedPractice:PracticeNativeFrame|null=null;
    let lastReport = "";
    const consumedGlossaryIntents = new WeakSet<HfrNativeGlossaryIntent>();
    let pendingGlossary: {release: HfrGlossaryRelease|HfrHtmlGlossaryRelease; action: HfrBridgeAction | null} | null = null;
    let htmlContext:{runtime:Runtime;options:Readonly<{validatedDataSha256:string;ownerId:string;isCurrent:()=>boolean}>}|null=null;
    // Quiz-hold state for the shell Continue: recomputed once per source tick while
    // running (and on each redraw while stopped or after a media change), published
    // only when it changes. Observation only: it never changes the report or clock.
    let lastQuizHoldTick = -1, lastQuizHeld = false;
    const publishQuizHold = (force: boolean) => {
      if (!shellContinueEligible || disposed || playerRef.current !== player) return;
      const tick = player.rt?.tickCount ?? -1;
      if (!force && tick === lastQuizHoldTick) return;
      lastQuizHoldTick = tick;
      const held = player.quizHeld();
      if (held === lastQuizHeld) return;
      lastQuizHeld = held;
      live.current.onQuizHoldChange?.(held);
    };
    const report = () => {
      const player = playerRef.current;
      if (disposed || !player?.rt) return;
      const progress = player.progress();
      // Observation only: no renderer or control code reads these attributes.
      const diagnostics = diagnosticHost.current;
      if (diagnostics) {
        diagnostics.dataset.hfrRootFrame = String(player.rt.page_.frame);
        diagnostics.dataset.hfrProgressFrame = String(progress.frame);
        diagnostics.dataset.hfrTickCount = String(player.rt.tickCount);
        diagnostics.dataset.hfrAudioContextState = player.audio?.ctx.state ?? "unavailable";
        diagnostics.dataset.hfrNarrationState = player.narrationState();
        diagnostics.dataset.hfrRunning = String(player.running);
      }
      const next: RendererPlaybackReport = {
        frame: progress.frame,
        frameCount: progress.frameCount,
        frameDomain: progress.domain,
        fps: meta.stage.fps,
        settled: progress.settled,
        complete: sourcePageComplete(meta, player.rt, validatedDataSha256) ?? (isPractice ? practice?.adapter.snapshot().complete ?? false : hfrPageComplete(meta.completionMode, { ...progress, ...flags })),
        lessonFinished: flags.lessonFinished,
        narration: player.narrationState(),
      };
      const key = JSON.stringify(next);
      if (key === lastReport) return;
      lastReport = key;
      live.current.onRendererPlayback?.(next);
    };
    function sourceControl(runtime: Runtime, button: DisplayObject, point: readonly [number, number] | null): HfrNativeGlossaryControl | HfrCanvasGlossaryControl | null {
      if (disposed || playerRef.current !== player || !lease || !isPageSessionCurrent(lease) || player.rt !== runtime ||
          document.hidden || !meta.sourceGlossary) return null;
      const canvas = () => resolveHfrCanvasGlossaryControl(meta, runtime, button, point, validatedDataSha256);
      if (!nativeText) return canvas();
      if (!preparedNative) return null;
      const frame = buildHfrNativeTextFrame(preparedNative, runtime, nativeText.frameDomain, nativeIdentityRef.current);
      const native = resolveHfrSourceGlossaryControl(frame, runtime, nativeIdentityRef.current, button, point);
      if (native) return native;
      if (shouldBlockCommittedHfrCanvasGlossary(committedNative.current, runtime, nativeIdentityRef.current, button, point)) return null;
      return canvas();
    }
    function executeGlossary(runtime: Runtime, control: HfrNativeGlossaryControl | HfrCanvasGlossaryControl, trigger: HTMLElement,
      point: readonly [number, number] | null, releaseSource: () => void): void {
      const button = control.liveButton;
      const clip = "sourceTimeline" in control ? control.sourceTimeline : button.parentClip;
      const sourceTimelineId = "sourceTimeline" in control ? hfrCanvasGlossaryBinding(meta)?.characterId : meta.progressTimeline;
      if (disposed || playerRef.current !== player || !lease || !isPageSessionCurrent(lease) || player.rt !== runtime ||
          document.hidden || pendingGlossary || !trigger.isConnected ||
          !(button instanceof ButtonObj) || button.rt !== runtime || !runtime.allObjects().includes(button) || !runtime.isClickable(button) ||
          !(clip instanceof MovieClip) || clip.rt !== runtime || clip.removed ||
          !runtime.allObjects().includes(clip) || clip.charId !== sourceTimelineId) return;
      const release = createHfrGlossaryRelease(meta, control, runtime.tickCount);
      if (!release) return;
      const held = glossaryHold.current;
      if (held && (held.player !== player || held.runtime !== runtime || held.clip !== clip || held.frame !== clip.frame)) return;
      const resumeSource = held?.resumeSource ?? clip.playing, errorsBefore = runtime.errors.length;
      const before = {frame: clip.frame, tick: runtime.tickCount, hostCalls: runtime.hostLog.length};
      const pending = {release, action: null as HfrBridgeAction | null};
      pendingGlossary = pending;
      let releaseError: unknown;
      let released = false;
      try {released = player.runSourceButtonRelease(runtime, button, point, releaseSource);} catch (error) {releaseError = error;} finally {pendingGlossary = null;}
      if (releaseError) {
        player.destroy();
        player.opts.onError?.(releaseError);
        return;
      }
      if (!released) return;
      if ("sourceClock" in control && control.sourceClock && clip.playing &&
          (disposed || playerRef.current !== player || player.rt !== runtime || !isPageSessionCurrent(lease) ||
           document.hidden || runtime.errors.length !== errorsBefore || !release.consumed ||
           pending.action?.kind !== "request" || pending.action.request.type !== "open-glossary" ||
           !holdHfrPlayingCanvasGlossary(meta, runtime, control, point, validatedDataSha256, before))) {
        setGlossaryDenied(true); return;
      }
      // The exact source release, or its scoped P050 host hold, has now set KeyAttribute and stopped the primary/audio.
      // A rejected host request retains that source stop just like an open one.
      player.pause();
      glossaryHold.current = {player, runtime, clip, frame: clip.frame, resumeSource, hostPauseObserved: Boolean(held?.hostPauseObserved || (live.current.paused && !live.current.reducedMotion))};
      player.redraw();
      const action = pending.action;
      if (disposed || player.rt !== runtime || !isPageSessionCurrent(lease) || runtime.errors.length !== errorsBefore || clip.playing ||
          !release.consumed || action?.kind !== "request" || action.request.type !== "open-glossary") {
        setGlossaryDenied(true); return;
      }
      const decision = live.current.onLessonHostRequest?.(action.request, {trigger});
      const allowed = decision?.status === "allowed" && decision.state.currentAnimationId === meta.key &&
        decision.state.glossaryEntryId === action.request.entryId;
      setGlossaryDenied(!allowed);
    }
    function executeHtmlGlossary(runtime:Runtime,control:HfrSourceHtmlGlossaryControl,releaseSource:()=>ReturnType<HfrPlayer['runSourceHtmlLinkRelease']>):void {
      const clip=control.sourceTimeline,trigger=canvas;
      if(!trigger||disposed||playerRef.current!==player||!lease||!isPageSessionCurrent(lease)||player.rt!==runtime||document.hidden||pendingGlossary||!trigger.isConnected||glossaryHold.current)return;
      const release=createHfrHtmlGlossaryRelease(meta,control,runtime.tickCount);if(!release)return;
      const resumeSource=clip.playing,errorsBefore=runtime.errors.length,pending={release,action:null as HfrBridgeAction|null};pendingGlossary=pending;
      let invocation:ReturnType<HfrPlayer['runSourceHtmlLinkRelease']>=null,releaseError:unknown;
      try{invocation=releaseSource();}catch(error){releaseError=error;}finally{pendingGlossary=null;}
      if(releaseError){player.destroy();player.opts.onError?.(releaseError);return;}
      if(!invocation)return;
      player.pause();glossaryHold.current={player,runtime,clip,frame:clip.frame,resumeSource,hostPauseObserved:Boolean(live.current.paused&&!live.current.reducedMotion)};player.redraw();
      const action=pending.action;
      if(disposed||player.rt!==runtime||!isPageSessionCurrent(lease)||runtime.errors.length!==errorsBefore||clip.playing||!release.consumed||action?.kind!=='request'||action.request.type!=='open-glossary'){setGlossaryDenied(true);return;}
      const decision=live.current.onLessonHostRequest?.(action.request,{trigger});
      setGlossaryDenied(!(decision?.status==='allowed'&&decision.state.currentAnimationId===meta.key&&decision.state.glossaryEntryId===action.request.entryId));
    }
    const practiceCurrent = () => Boolean(!disposed && playerRef.current === player && lease && isPageSessionCurrent(lease) && practice && practice.runtime === player.rt && practice.adapter.snapshot().current);
    const practiceInputAllowed = () => practiceCurrent() && !document.hidden && !live.current.hostPaused && !glossaryHold.current;
    function openPracticeGlossary(request:import("../lesson-host-contract").LessonHostRequest, clip:MovieClip, frame:number, resumeSource:boolean, trigger:HTMLElement) {
      if(!practiceCurrent() || request.type !== "open-glossary" || !trigger.isConnected || clip.playing || clip.frame !== frame) return;
      player.pause();
      glossaryHold.current = {player,runtime:practice!.runtime,clip,frame,resumeSource:resumeSource && practice!.adapter.mayResumeMainSource(),hostPauseObserved:false};
      player.redraw();
      const decision=live.current.onLessonHostRequest?.(request,{trigger});
      const allowed=decision?.status==="allowed" && decision.state.currentAnimationId===meta.key && decision.state.glossaryEntryId===request.entryId;
      setGlossaryDenied(!allowed);setPracticeView(practice!.view(nativeIdentityRef.current));
    }
    function practiceSourceInput(runtime:Runtime,button:DisplayObject,point?:readonly [number,number]|null):"allowed"|"blocked" {
      if(point && committedPractice.current && isPracticeNativeCurrent(practiceSupport, committedPractice.current,runtime,nativeIdentityRef.current) && (([9,10].includes(button.charId) && committedPractice.current.prompt) || (button.charId===(isP010?42:45) && committedPractice.current.feedback)))return "blocked";
      if(!practiceInputAllowed() || practice!.runtime !== runtime)return "blocked";
      const view=practice!.view();
      return practice!.mainGlossary().some(i=>i.button===button) || view.choices.some(i=>i.button===button) || view.feedback?.close.button===button ? "allowed" : "blocked";
    }
    const calculatorSource = nmsL12CalculatorSourceFor(meta.key, meta.sourceSha256);
    const calculatorReceiverSite = isIndexMICalculatorSite(meta.key, meta.sourceSha256);
    const p041CalculatorTitle = meta.key === "shared-nms002-l06-p041" &&
      meta.sourceSha256 === "0e8d9bed5b90c47334bbc3032c22b9b7f854c17f88117573228f7db4db325270";
    let receiver:ReturnType<typeof installIndexMICalculatorReceiver>=null;
    let calculatorTools:ReturnType<typeof connectIndexMICalculatorTools>|null=null;
    let disconnectCalculator:(()=>void)|null=null;
    let releaseP041TitleReceiver:(()=>void)|null=null;
    const calculatorIsOpen=()=>receiver?.read()?.visible===true;
    function bindCalculator(runtime:Runtime,dataHash:string){
      if(!connectCalculator||!calculatorReceiverSite||!lease)return;
      const mounted=lease,ownerId=player.currentSourceOwnerId();
      if(!ownerId)return;
      const isCurrent=()=>!disposed&&playerRef.current===player&&player.rt===runtime&&lease===mounted&&
        isPageSessionCurrent(mounted)&&player.currentSourceOwnerId()===ownerId&&canvas?.isConnected===true;
      receiver=installIndexMICalculatorReceiver({runtime,validatedDataSha256:dataHash,isCurrent});
      if(!receiver)return;
      calculatorTools=connectIndexMICalculatorTools({receiver,animationId:meta.key,sourceSha256:meta.sourceSha256,
        isCurrent:()=>isCurrent()&&!document.hidden&&!live.current.reducedMotion&&!glossaryHold.current,
        hostWasPaused:()=>live.current.hostPaused,pause:()=>player.pause(),redraw:()=>player.redraw(),
        request:(request,context)=>live.current.onLessonHostRequest?.(request,context),
        runPanelRelease:(actor,release)=>player.runSourceButtonRelease(runtime,actor,null,release)});
      disconnectCalculator=connectCalculator(calculatorTools.tools);
    }
    function releaseCalculator(){
      releaseP041TitleReceiver?.();releaseP041TitleReceiver=null;
      disconnectCalculator?.();disconnectCalculator=null;
      receiver?.dispose();receiver=null;calculatorTools=null;
    }
    function calculatorInput(profile: NonNullable<typeof calculatorSource>, runtime: Runtime, button: DisplayObject,
        point: readonly [number, number] | null): NmsL12CalculatorInput {
      const ownerId = player.currentSourceOwnerId();
      return {profile,runtime,button,point,validatedDataSha256,isCurrent:()=>Boolean(ownerId && !disposed &&
        playerRef.current===player && lease && isPageSessionCurrent(lease) && player.rt===runtime &&
        player.currentSourceOwnerId()===ownerId && canvas?.isConnected && !document.hidden &&
        !live.current.hostPaused && !glossaryHold.current)};
    }
    const isP037Help = isNmsL11P037HelpPage(meta.key, meta.sourceSha256);
    const p037HelpRelease = createNmsL11P037HelpRelease();
    const p037HelpInput = (runtime: Runtime, button: DisplayObject) =>
      isP037Help && nmsL11P037HelpInput(runtime, validatedDataSha256, button);
    const currentP037Help = (runtime: Runtime) => isP037Help && !disposed &&
      playerRef.current === player && player.rt === runtime && player.running &&
      lease && isPageSessionCurrent(lease) && canvas.isConnected && !document.hidden &&
      !live.current.hostPaused && !glossaryHold.current;
    const isP024CloseSource = typedSource?.animationId === "shared-nms002-l03-p024";
    const p024CloseCurrent = (runtime: Runtime) => isP024CloseSource && Boolean(
      !disposed && playerRef.current === player && player.rt === runtime && player.running &&
      lease && isPageSessionCurrent(lease) && canvas.isConnected && !document.hidden &&
      !live.current.hostPaused && !live.current.reducedMotion && !glossaryHold.current
    );
    let colorLimitRelease: {tick: number; requests: number; denied: boolean; limit: P041WarningLimit} | null = null;
    function currentColorLimit(runtime: Runtime) {
      return isP041ColorLimit && validatedDataSha256 === P041_COLOR_LIMIT_DATA && !disposed &&
        playerRef.current === player && player.rt === runtime && player.running && lease && isPageSessionCurrent(lease) &&
        canvas?.isConnected && !document.hidden && !live.current.hostPaused && !live.current.reducedMotion && !glossaryHold.current;
    }
    function currentTiRight(runtime:Runtime):boolean {
      return !disposed&&playerRef.current===player&&player.rt===runtime&&player.running&&
        Boolean(lease&&isPageSessionCurrent(lease))&&canvas?.isConnected===true&&!document.hidden&&
        !live.current.hostPaused&&!live.current.reducedMotion&&!glossaryHold.current;
    }
    const player:HfrPlayer = new HfrPlayer(canvas, {
      ...(!useReviewedMath && meta.key === DAT_L07_QUIZ ? {
        onRuntimeActivated: (runtime: Runtime, digest: string) => {
          player.renderer.datL07Q19 = bindDatL07Q19(runtime.page, digest, () =>
            live.current.language === "es" ? "es" : "en");
        },
      } : {}),
      ...(p044Feedback ? {isActiveGeoL06P044FeedbackStream: (runtime, clip, stream) =>
        !disposed && playerRef.current === player && Boolean(lease && isPageSessionCurrent(lease)) && player.rt === runtime &&
        p044Feedback.activeStream(runtime, validatedDataSha256, clip, stream)} : {}),
      ...(connectCalculator&&calculatorReceiverSite ? {onRuntimeActivated:bindCalculator,
        readIndexMICalculator:()=>receiver?.read()??null} : {}),
      ...(p041CalculatorTitle ? {onRuntimeActivated: (runtime: Runtime, actualDataSha256: string) => {
        releaseP041TitleReceiver?.();
        releaseP041TitleReceiver=installIndexMIP041TitleReceiver(runtime,actualDataSha256);
        if (!releaseP041TitleReceiver) throw Error("SOURCE_NMS_L06_P041_TITLE_RECEIVER_MISMATCH");
      }} : {}),
      ...(isDatFeedback || connectsP016Right || isGeoL4Feedback || isP035Feedback || tiRightFeedback || p055Feedback || p056Feedback ? {
        onRuntimeActivated: (runtime: Runtime, actualDataSha256: string) => {
          if (tiRightFeedback) {
            if (!tiRightFeedback.bind(runtime,actualDataSha256)) throw Error(isDatSamplingFeedback
              ? "SOURCE_DAT_L04_P027_FEEDBACK_BINDING_MISMATCH" : "SOURCE_GEO_L01_TI_RIGHT_BINDING_MISMATCH");
            return;
          }
          if (p055Feedback) {
            if (!p055Feedback.bind(runtime,actualDataSha256)) throw Error("SOURCE_GEO_L01_P055_FEEDBACK_BINDING_MISMATCH");
            return;
          }
          if (p056Feedback) {
            if (!p056Feedback.bind(runtime,actualDataSha256)) throw Error("SOURCE_GEO_L01_P056_FEEDBACK_BINDING_MISMATCH");
            return;
          }
          sourceFeedback?.dispose();
          const attachFeedback = isP035Feedback ? createGeoL01P035FeedbackHost :
            isGeoL4Feedback ? createGeoL4Feedback : createDatL3FeedbackHost;
          sourceFeedback = attachFeedback(runtime, {
            validatedDataSha256: actualDataSha256, seed: effectiveSeed,
            isCurrent: () => !disposed && playerRef.current === player && Boolean(lease && isPageSessionCurrent(lease)) && player.rt === runtime,
            onRequest: request => live.current.onLessonHostRequest?.(request),
          });
          if (isP035Feedback && !sourceFeedback) throw Error("SOURCE_GEO_L01_P035_FEEDBACK_BINDING_MISMATCH");
          if (isGeoL4Feedback && !sourceFeedback) throw Error("SOURCE_GEO_L4_FEEDBACK_BINDING_MISMATCH");
          if(isSourceHtmlGlossary){
            const ownerId=player.currentSourceOwnerId();if(!ownerId)throw Error('SOURCE_HTML_OWNER_UNAVAILABLE');
            const options={validatedDataSha256:actualDataSha256,ownerId,isCurrent:()=>!disposed&&playerRef.current===player&&Boolean(lease&&isPageSessionCurrent(lease))&&player.rt===runtime&&player.currentSourceOwnerId()===ownerId};
            htmlContext={runtime,options};if(!attachHfrSourceHtmlGlossaryRenderer(meta,runtime,player.renderer,options))throw Error('SOURCE_HTML_BINDING_MISMATCH');
          }
        },
        onSourceTick: () => sourceFeedback?.afterSourceUpdate(),
      } : {}),
      ...(isSourceHtmlGlossary?{
        sourceHtmlControlRead:(runtime:Runtime,query:Readonly<{path:string;logicalPath:string;ownerId:string;mode:'locate'|'facts'}>)=>{if(!htmlContext||htmlContext.runtime!==runtime||!htmlContext.options.isCurrent())return{status:'unsupported',reason:'source-html-owner-not-current'};return readHfrSourceHtmlGlossaryControl(meta,runtime,player.renderer,htmlContext.options,query);},
        sourceHtmlLinkAt:(runtime:Runtime,point:readonly[number,number]):HfrSourceHtmlGlossaryControl|null=>{
          if(!htmlContext||htmlContext.runtime!==runtime||document.hidden||live.current.hostPaused||glossaryHold.current||!htmlContext.options.isCurrent())return null;
          const targets:readonly HfrSourceHtmlGlossaryControl[]=resolveHfrSourceHtmlGlossaryControls(meta,runtime,player.renderer,htmlContext.options).filter(control=>hitHfrSourceHtmlGlossaryControl(control,point));return targets.length===1?targets[0]:null;
        },
        onSourceHtmlLinkRelease:(runtime:Runtime,control:HfrSourceHtmlGlossaryControl,_point:readonly[number,number],release:()=>ReturnType<HfrPlayer['runSourceHtmlLinkRelease']>)=>executeHtmlGlossary(runtime,control,release),
      }:{}),
      ...(practiceSupport ? {onRuntimeActivated:(runtime:Runtime,actualDataSha256:string)=>{
        if(meta.completionMode!=="activity" || !lease)throw Error("P009_ACTIVITY_RUNTIME_REQUIRED");
        const options={validatedDataSha256:actualDataSha256,seed:lease.seed,onRequest:(request:import("../lesson-host-contract").LessonHostRequest)=>live.current.onLessonHostRequest?.(request)};
        practice = new practiceSupport.Product(runtime, options);
        practiceRef.current=practice;
      }} : {}),
      ...((meta.sourceGlossary || isPractice || calculatorReceiverSite || isP024CloseSource || isP041ColorLimit || isP037Help || p044Feedback || tiRightFeedback || p055Feedback || p056Feedback || needsQuizAudio || p031Feedback) ? {sourceButtonInput: (runtime: Runtime, button: DisplayObject, point: readonly [number, number] | null) => {
        if(calculatorIsOpen()){
          return point===null
            ? receiver?.isPanelClose(button)?"allowed":"blocked"
            : receiver?.ownsPageClose(button,point)?"allowed":"blocked";
        }
        if(calculatorSource){
          const decision=nmsL12CalculatorButtonInput(calculatorInput(calculatorSource,runtime,button,point));
          if(decision!=="unhandled")return decision;
        }
        if (point && p059QuizAudio?.ownsButton(runtime, validatedDataSha256, button, point)) return "allowed";
        if (point && p037HelpInput(runtime, button)) return "allowed";
        if (point && currentColorLimit(runtime) && p041ColorLimitState(runtime, button, point)) return "allowed";
        if (point && p024CloseCurrent(runtime) && nmsL03P024HeldClose(runtime, validatedDataSha256, button)) return "allowed";
        if(isPractice)return practiceSourceInput(runtime,button,point);
        if (point && tiRightFeedback && currentTiRight(runtime) && tiRightFeedback.ownsAnswer(runtime,button,point)) return "allowed";
        if (point && p055Feedback && player.running && p055Feedback.ownsAnswer(runtime,button,point)) return "allowed";
        if (point && p056Feedback && player.running && p056Feedback.ownsAnswer(runtime,button,point)) return "allowed";
        if (point && p044Feedback && player.running && p044Feedback.ownsAnswer(runtime, validatedDataSha256, button, point)) return "allowed";
        if (point && p031Feedback?.ownsAnswer(runtime, validatedDataSha256, button)) return "allowed";
        if (!meta.sourceGlossary?.terms.some(term => term.sourceButtonCharacterId === button.charId)) return "unhandled" as const;
        return sourceControl(runtime, button, point) ? "allowed" as const : "blocked" as const;
      },
      onSourceButtonRelease: (runtime: Runtime, button: DisplayObject, point: readonly [number, number], release: () => void, trustedPrimary: boolean) => {
        if (p059QuizAudio?.ownsButton(runtime, validatedDataSha256, button, point)) {
          const mounted = lease, ownerId = player.currentSourceOwnerId(), audio = player.audio;
          if (!trustedPrimary || !mounted || !ownerId || !audio) {release(); return;}
          const isCurrent = () => !disposed && playerRef.current === player && player.rt === runtime &&
            player.audio === audio && lease === mounted && isPageSessionCurrent(mounted) &&
            player.currentSourceOwnerId() === ownerId && canvas.isConnected;
          p059QuizAudio.release(runtime, validatedDataSha256, button, point, {
            audio, isCurrent,
            canStart: () => isCurrent() && audioEnabled && player.running && !live.current.hostPaused &&
              !live.current.reducedMotion && !document.hidden && !glossaryHold.current && narrationIntent.current !== "stop",
            redraw: () => {if (isCurrent()) player.redraw();},
          }, release);
          return;
        }
        if (p037HelpInput(runtime, button)) {
          const canRepair = Boolean(trustedPrimary && currentP037Help(runtime));
          if (!p037HelpRelease(runtime, validatedDataSha256, button, point, release, canRepair)) {
            release();
            if (!player.running && player.rt === runtime && playerRef.current === player) player.redraw();
          }
          return;
        }
        const before = currentColorLimit(runtime) ? p041ColorLimitState(runtime, button, point) : null;
        if (before) {
          const ownerId = player.currentSourceOwnerId();
          if (!trustedPrimary || !ownerId) { release(); return; }
          const transaction = {tick: runtime.tickCount, requests: 0, denied: false, limit: before.limit};
          colorLimitRelease = transaction;
          try { release(); } finally { colorLimitRelease = null; }
          if (transaction.requests === 1 && transaction.denied && currentColorLimit(runtime) &&
            player.currentSourceOwnerId() === ownerId && runtime.Global.get("selectionColor") === before.selected &&
            runtime.Global.get("colorCountString") === before.colors) setColorLimitNotice({runtime, ownerId, limit: before.limit});
          return;
        }
        if(calculatorIsOpen()){
          try {
            calculatorTools?.closeFromCanvas(button,point,
              (actor,body)=>player.runSourceButtonRelease(runtime,actor,point,body),release);
          } catch(error){releaseCalculator();player.destroy();player.opts.onError?.(error);}
          return;
        }
        if(calculatorSource){
          const input=calculatorInput(calculatorSource,runtime,button,point);
          const decision=nmsL12CalculatorButtonInput(input);
          if(decision!=="unhandled"){
            if(decision==="allowed")try{
              runNmsL12CalculatorRelease(input,()=>{player.runSourceButtonRelease(runtime,button,point,release);});
            }catch(error){player.destroy();player.opts.onError?.(error);}
            return;
          }
        }
        if(isPractice){
          if(practiceSourceInput(runtime,button,point)!=="allowed")return;
          const main=practice!.mainGlossary().find(i=>i.button===button);
          try{
            if(main){const result=practice!.releaseMainGlossary(main,()=>{player.runSourceButtonRelease(runtime,button,point,release);});if(result)openPracticeGlossary(result.request,result.clip,result.frame,result.resumeSource,canvas);}
            else player.runSourceButtonRelease(runtime,button,point,release);
            if(live.current.reducedMotion && !glossaryHold.current)settlePracticeReducedMotion(practiceSupport, runtime, practice!);
            player.redraw();
          }catch(error){player.destroy();player.opts.onError?.(error);}
          return;
        }
        if (p024CloseCurrent(runtime) && nmsL03P024HeldClose(runtime, validatedDataSha256, button)) {
          const mounted = lease, ownerId = player.currentSourceOwnerId();
          if (!mounted || !ownerId) return;
          try {
            presentNmsL03P024Close(runtime, validatedDataSha256, button,
              () => lease === mounted && player.currentSourceOwnerId() === ownerId && p024CloseCurrent(runtime),
              () => player.runSourceButtonRelease(runtime, button, point, release),
              () => player.redraw());
          } catch (error) {
            player.destroy();
            player.opts.onError?.(error);
          }
          return;
        }
        if (trustedPrimary && tiRightFeedback && currentTiRight(runtime) && tiRightFeedback.releaseAnswer(runtime,button,point,release)) return;
        if (p055Feedback && player.running && p055Feedback.ownsAnswer(runtime,button,point)) {
          if (trustedPrimary && !p055Feedback.releaseAnswer(runtime,button,point,release)) release();
          return;
        }
        if (p056Feedback && player.running && p056Feedback.ownsAnswer(runtime,button,point)) {
          if (trustedPrimary) p056Feedback.releaseAnswer(runtime,button,point,release);
          return;
        }
        if (p044Feedback && player.running && p044Feedback.ownsAnswer(runtime, validatedDataSha256, button, point)) {
          if (!trustedPrimary || !p044Feedback.release(runtime, validatedDataSha256, button, point, release)) release();
          return;
        }
        if (p031Feedback?.ownsAnswer(runtime, validatedDataSha256, button)) {
          if (trustedPrimary && !disposed && playerRef.current === player && player.rt === runtime &&
              lease && isPageSessionCurrent(lease) && canvas.isConnected && !document.hidden &&
              !glossaryHold.current) p031Feedback.release(runtime, validatedDataSha256, button, release);
          return;
        }
        const control = sourceControl(runtime, button, point);
        if (control) executeGlossary(runtime, control, canvas, point, release);
      }} : {}),
      onError: (error) => {
        if (disposed || playerRef.current !== player) return;
        p059QuizAudio?.dispose();
        if (isP041ColorLimit) setColorLimitNotice(null);
        releaseCalculator();
        typedFields?.dispose();
        committedNative.current = null;
        committedPractice.current = null;
        glossaryHold.current = null;
        setGlossaryDenied(false);
        if(isPractice && practiceRef.current)setPracticeView(practiceRef.current.view(nativeIdentityRef.current));
        for (const host of [nativeProseHost.current, nativeLabelsHost.current]) if (host) host.style.visibility = "hidden";
        setNativeFrame(null);
        publishQuizHold(true);
        tiRightFeedback?.dispose();p055Feedback?.dispose();p056Feedback?.dispose();sourceFeedback?.dispose();sourceFeedback=null;
        practice?.dispose();practiceRef.current=null;setPracticeView(null);
        setFailureCode(hfrSessionFailureCode(error));
        setStatus("failed");
      },
      onBeforeRender: () => {
        if (disposed || playerRef.current !== player) return;
        const runtime = player.rt;
        if(runtime && committedPractice.current && isPracticeNativeCurrent(practiceSupport, committedPractice.current,runtime,nativeIdentityRef.current))return;
        committedPractice.current=null;
        // RAF/resize may repaint without a source tick. Keep the committed DOM
        // until its exact source state or identity actually becomes stale.
        if (runtime && committedNative.current &&
            nativeInputs() === projectedInputs &&
            isHfrNativeTextFrameCurrent(committedNative.current, runtime, nativeIdentityRef.current)) return;
        committedNative.current = null;
        for (const host of [nativeProseHost.current, nativeLabelsHost.current]) if (host) host.style.visibility = "hidden";
      },
      shouldSuppressText: (runtime, object) => suppressPracticeNative(practiceSupport, committedPractice.current,runtime,object,nativeIdentityRef.current) || Boolean(committedNative.current &&
        shouldSuppressHfrOriginalText(committedNative.current, runtime, object, nativeIdentityRef.current)),
      onHost: (call) => {
        if (disposed || playerRef.current !== player || !lease || !isPageSessionCurrent(lease)) return;
        if (player.rt && p059QuizAudio?.handle(player.rt, call)) return;
        if (useReviewedMath && review && player.rt && validatedDataSha256 && player.renderer.mathContent?.page.practice) {
          const feedback = review.reviewedPracticeCall(player.rt,validatedDataSha256,call,live.current.language==='es'?'es':'en');
          if (feedback) {live.current.onLessonHostRequest?.(feedback); return;}
        }
        if (player.rt && p031Feedback && p031Feedback.handle(player.rt, validatedDataSha256, call) !== undefined) return;
        if (call.kind === "shell.DoHyperLinks") {
          if (!pendingGlossary || !player.rt) return;
          pendingGlossary.release.sourceKeyAttribute = 'textControl'in pendingGlossary.release?readHfrSourceHtmlKeyAttribute(pendingGlossary.release.textControl):player.rt.Global.get("KeyAttribute");
          const selected = bridgeHostCall(meta, call, pendingGlossary.release);
          if (selected.kind === "request") {
            // Retarget only the corrected words, after the original release
            // and source button checks. Other uses keep their original links.
            const release = pendingGlossary.release;
            if (useReviewedMath && review && player.renderer.mathContent && 'term' in release &&
                selected.request.type === 'open-glossary') {
              const entryId = review.instructionGlossary(meta.key, release.term.sourceButtonCharacterId, selected.request.entryId);
              pendingGlossary.action = {...selected, request: {...selected.request, entryId}};
            } else pendingGlossary.action = selected;
          }
          return; // Finish the source's following stop() before asking the host.
        }
        if (typedSource && "right" in typedSource && call.kind === "shell.showRightFeed") {
          if (!player.rt || validatedDataSha256 !== typedSource.dataSha256) throw Error(typedSource.errorPrefix + "_SOURCE_DATA_MISMATCH");
          const feedback = startNmsL04RightFeedback(player.rt, call, effectiveSeed);
          if (!feedback) throw Error(typedSource.errorPrefix + "_SOURCE_FEEDBACK_UNAVAILABLE");
          live.current.onLessonHostRequest?.({type:"record-practice-feedback",interactionId:meta.key,
            outcome:"correct",branchIndex:feedback.branchIndex,branchCount:feedback.cardinality});
          return;
        }
        if (player.rt && validatedDataSha256) {
          const tiRight = tiRightFeedback?.handle(player.rt,call);
          if (tiRight !== undefined) {
            if (tiRight) live.current.onLessonHostRequest?.(tiRight);
            return;
          }
          const p055 = p055Feedback?.handle(player.rt,call);
          if (p055 !== undefined) {
            if (p055) live.current.onLessonHostRequest?.(p055);
            return;
          }
          const p056 = p056Feedback?.handle(player.rt,call);
          if (p056 !== undefined) {
            if (p056) live.current.onLessonHostRequest?.(p056);
            return;
          }
          const p044 = p044Feedback?.handle(player.rt, call, validatedDataSha256);
          if (p044 !== undefined) {
            if (p044) live.current.onLessonHostRequest?.(p044);
            return;
          }
          const p050Wrong = startNmsL08P050Q8WrongFeedback(player.rt, call, validatedDataSha256);
          if (p050Wrong) {
            live.current.onLessonHostRequest?.({type: "record-practice-feedback", interactionId: meta.key,
              outcome: "incorrect", branchIndex: p050Wrong.branchIndex, branchCount: p050Wrong.cardinality});
            return;
          }
          startGeoL12P009SourceFeedback(player.rt, call, validatedDataSha256);
          startNmsL01P031Feedback(player.rt, call, validatedDataSha256);
          applyAlgL2P041AnswerLock(player.rt, call, validatedDataSha256);
        }
        const action = bridgeHostCall(meta, call, undefined,
          {runtime: player.rt ?? null, dataSha256: validatedDataSha256 ?? undefined});
        if (action.kind === "request") {
          if (action.activity) flags.activity = true;
          const decision = live.current.onLessonHostRequest?.(action.request);
          if (colorLimitRelease && action.request.type === "legacy" && action.request.operation === "getURL") {
            colorLimitRelease.requests++;
            colorLimitRelease.denied = p041ColorLimitDenial(call, decision, colorLimitRelease.tick, colorLimitRelease.limit);
          }
        } else if (action.kind === "activity") {
          flags.activity = true;
        } else if (action.kind === "lesson-finished") {
          flags.lessonFinished = true;
        }
      },
      onTick: () => {
        if (disposed) return;
        p059QuizAudio?.sync();
        if (isFinalQuiz && player.rt) {
          const score = finishedFinalQuizScore(player.rt.Global);
          if (score && !quizScoreSaved) recordFinishedQuiz(meta.key, score);
          quizScoreSaved = score !== null;
        }
        if (player.rt) tiRightFeedback?.afterSourceUpdate(player.rt);
        if (player.rt) p055Feedback?.afterSourceUpdate(player.rt);
        if (player.rt) p056Feedback?.afterSourceUpdate(player.rt);
        if (player.rt && p044Feedback?.afterSourceUpdate(player.rt, validatedDataSha256))
          live.current.onLessonHostRequest?.({type: "reset-practice-feedback", interactionId: meta.key});
        typedFields?.sync();
        if (preparedNative && player.rt && nativeText) {
          const inputs = nativeInputs();
          if (!projectedNative || inputs !== projectedInputs ||
              !isHfrNativeTextFrameCurrent(projectedNative, player.rt, nativeIdentityRef.current)) {
            const sourceTickChanged = projectedNative !== null && projectedNative.tick !== player.rt.tickCount;
            projectedNative = buildHfrNativeTextFrame(preparedNative, player.rt, nativeText.frameDomain, nativeIdentityRef.current);
            projectedInputs = inputs;
            // A real source tick runs outside React's effects. Commit its new
            // guarded words before that RAF paints; prop/effect redraws stay async.
            if (sourceTickChanged) flushSync(() => setNativeFrame(projectedNative));
            else setNativeFrame(projectedNative);
          }
        }
        if(practiceCurrent()){
          const view=practice!.view(nativeIdentityRef.current),key=JSON.stringify([view.native?.tick,view.state,view.prompt,view.mainGlossary.map(i=>i.button.charId)]);
          if(key!==lastPracticeKey || !projectedPractice || !isPracticeNativeCurrent(practiceSupport, projectedPractice,practice!.runtime,nativeIdentityRef.current)){const sourceTickChanged=projectedPractice!==null && projectedPractice.tick!==view.native?.tick;projectedPractice=view.native;lastPracticeKey=key;if(sourceTickChanged)flushSync(()=>setPracticeView(view));else setPracticeView(view);}
        }
        publishQuizHold(!player.running);
        report();
      },
      onMediaStateChange: () => {p059QuizAudio?.sync(); typedFields?.sync(); publishQuizHold(true); report();},
      ...(shellContinueEligible ? {shellContinue: {blocked: () =>
        Boolean(glossaryHold.current) || calculatorIsOpen() || live.current.reducedMotion || document.hidden ||
        tiRightFeedback?.blocksShellContinue() === true}} : {}),
    });
    playerRef.current = player;
    if (typedSource && typedHost) {
      typedFields = attachNmsL04TypedFields(typedHost, () => {
        const runtime = player.rt;
        if (disposed || playerRef.current !== player || !lease || !isPageSessionCurrent(lease) ||
            !runtime || validatedDataSha256 !== typedSource.dataSha256) return null;
        return {runtime,enabled:!live.current.hostPaused && !glossaryHold.current && !document.hidden,
          language:live.current.language === "es" ? "es" : "en"};
      }, () => player.redraw());
    }
    const resizeCanvasAndNativePlane = () => {
      player.resize();
      const fit = p010NativePlaneFit(isP010, canvas, meta.stage);
      if (fit && nativeLabelsHost.current) Object.assign(nativeLabelsHost.current.style, fit);
      const typedFit = p010NativePlaneFit(Boolean(typedSource), canvas, meta.stage);
      if (typedFit && typedHost) Object.assign(typedHost.style, typedFit);
    };
    activatePractice.current=(intent,trigger,frame)=>{
      if(!practiceInputAllowed()||!trigger.isConnected||frame!==committedPractice.current||!isPracticeNativeCurrent(practiceSupport, frame,practice!.runtime,nativeIdentityRef.current))return;
      const runtime=practice!.runtime;
      try{
        if(!("kind" in intent)){
          const result=practice!.releaseMainGlossary(intent,()=>{player.runSourceButtonRelease(runtime,intent.button,null,()=>runtime.click(intent.button));});
          if(result)openPracticeGlossary(result.request,result.clip,result.frame,result.resumeSource,trigger);
        }else if(intent.kind==="answer")player.runSourceButtonRelease(runtime,intent.button,null,()=>{practice!.adapter.choose(intent);});
        else if(intent.kind==="wrong-close")player.runSourceButtonRelease(runtime,intent.button,null,()=>{practice!.adapter.closeWrong(intent);});
        else{
          const request=practice!.adapter.releaseFeedbackLink(intent),main=practice!.main();
          if(request&&main)openPracticeGlossary(request,main,main.frame,false,trigger);
        }
        if(live.current.reducedMotion && !glossaryHold.current)settlePracticeReducedMotion(practiceSupport, runtime, practice!);
        player.redraw();
      }catch(error){player.destroy();player.opts.onError?.(error);}
    };
    activateGlossary.current = (intent) => {
      const runtime = player.rt;
      if (consumedGlossaryIntents.has(intent) || !runtime || committedNative.current !== intent.frame ||
          !isHfrNativeTextFrameCurrent(intent.frame, runtime, nativeIdentityRef.current) ||
          !isHfrNativeTextFrameCurrent(intent.frame, runtime, intent.identity) ||
          !(intent.frame.styledSentence?.controls.includes(intent.control) || intent.frame.vocabularyControls?.includes(intent.control))) return;
      consumedGlossaryIntents.add(intent);
      executeGlossary(runtime, intent.control, intent.trigger, null, () => runtime.click(intent.control.liveButton));
    };
    glossaryHold.current = null;
    setGlossaryDenied(false);
    if (isP041ColorLimit) setColorLimitNotice(null);
    setStatus("loading");
    setFailureCode(null);
    setNativeFrame(null);
    setPracticeView(null);
    committedNative.current = null;
    (async () => {
      if (!rendererLessonSession) throw new HfrSessionError("HFR_SESSION_HOST_SCOPE_MISSING");
      lease = beginPageSession({hostScope: rendererLessonSession, lessonKey: meta.lessonKey, pageKey: meta.key, sourceSha256: meta.sourceSha256, compiler: meta.compiler, seed: effectiveSeed}, () => new LessonRuntime());
      // The sampling page also needs its reviewed hints outside the release profiles.
      const [response, loadedReview] = await Promise.all([
        fetch(meta.dataUrl),
        needsReview || isDatSamplingFeedback || needsQuizAudio
          ? import('./reviewed-math') : undefined,
      ]);
      if (disposed || !isPageSessionCurrent(lease)) return;
      review = loadedReview;
      if (review) {
        p059QuizAudio = (useReviewedMath ? review.createReviewedQuizAudio(meta) : null) ?? review.createGeoL01P059QuizAudio(meta);
        if (Boolean(p059QuizAudio) !== needsQuizAudio) throw new HfrSessionError("HFR_QUIZ_AUDIO_INDEX_MISMATCH");
      }
      if (!response.ok) throw new Error(`HFR page data ${response.status}`);
      const bytes = await response.arrayBuffer();
      const dataSha256 = [...new Uint8Array(await crypto.subtle.digest("SHA-256", bytes))].map(byte=>byte.toString(16).padStart(2,"0")).join("");
      let data = JSON.parse(new TextDecoder().decode(bytes)) as PageData;
      if (disposed) return;
      assertHfrMetaMatchesData(meta, data, dataSha256);
      if (introduction && reducedMotionState === introduction.state && dataSha256 !== introduction.dataSha256) {
        throw new HfrSessionError("HFR_INTRODUCTION_REDUCED_MOTION_SOURCE_MISMATCH");
      }
      let actualPage = page;
      let localQaProgramSha256: string | undefined;
      // Each serving policy admits its exact course and source-bound data.
      if (useReviewedMath) {
        const href = window.location.href;
        if (meta.key === "shared-geo001-l11-p042" && matchesRegisteredLesson(href, "geo001", 11)) {
          if (lease.lessonKey !== "shared-geo001-l11" ||
              meta.sourceSha256 !== "cfe40dc31264d82af1cbdf9b2f0791ea2d6287cb8d86a647d18b4f7d2bc5352d" ||
              dataSha256 !== "71804e515c2b9ddda2a36290079817e68f36dbdaba6f6d59ab5b005534c9d66e")
            throw new HfrSessionError("HFR_GEO_P042_REPEAT_SCORE_SOURCE_MISMATCH");
          const corrected = await import("../hfr-pages/geo-l11-p042-repeat-score-3464");
          if (disposed || !isPageSessionCurrent(lease)) return;
          actualPage = corrected.default;
          localQaProgramSha256 = "5ce2991ce46f42895a56521a42345d8ef423fae0c5e95e6755c39aa79acba5d4";
        } else if (meta.key === "shared-dat001-l05-p004" && matchesRegisteredLesson(href, "dat001", 5)) {
          if (lease.lessonKey !== "shared-dat001-l05" ||
              meta.sourceSha256 !== "0dcb4f42929f51a9d2c519bba7d3ebbbe4f16d8d66d68ce3001c2d9408fb7bd8" ||
              dataSha256 !== "e189fcaaaf734ed7be7aa703b0f5b4b34f881803d38a5921636ddbf70e576241")
            throw new HfrSessionError("HFR_DAT_P004_GROUP_SIZE_INTENT_SOURCE_MISMATCH");
          const corrected = await import("../hfr-pages/dat-l05-p004-group-size-intent-3465");
          if (disposed || !isPageSessionCurrent(lease)) return;
          actualPage = corrected.default;
          localQaProgramSha256 = "cb0339c06af6cc9a79055db7b3f80e8222518d7374aca00dc0fe76f9f55baf8b";
        }
      }
      if (useReviewedMath && review) {
        data = review.correctLessonData(data, dataSha256);
        actualPage = review.correctQuizFactory(data, actualPage);
      }
      data = resolvePageSessionData(lease, data, actualPage, dataSha256);
      validatedDataSha256 = dataSha256;
      if (nativeText) preparedNative = await prepareHfrNativeTextAsync(data, nativeText.sourceCatalog, nativeText.binding, nativeText.sourceDecisions);
      if (disposed) return;
      const loaded = await player.load(data, actualPage, meta.dataUrl.replace(/[^/]*$/u, ""), {
        // The source feedback resumes the sampling page in every runtime profile.
        // Its localized hint and end-of-page stop use the same bound instruction.
        mathContent: review && (useReviewedMath || isDatSamplingFeedback)
          ? review.bindMathContent(data, dataSha256, () => live.current.language === "es" ? "es" : "en")
          : undefined,
        audio: audioEnabled,
        replay,
        reducedMotionState,
        session: lease,
        dataSha256,
        progressTimeline: meta.progressTimeline,
        seed: lease.seed,
      });
      if (disposed || !loaded) return;
      if (localQaProgramSha256) canvas.dataset.hfrLocalQaProgramSha256 = localQaProgramSha256;
      if(isPractice){
        const activePractice=practiceRef.current;if(!activePractice || activePractice.runtime!==player.rt)throw Error("P009_ACTIVE_LEASE_ADAPTER_REQUIRED");
        await activePractice.prepareNative(dataSha256);
        if(disposed || playerRef.current!==player || !lease || !isPageSessionCurrent(lease) ||
            practiceRef.current!==activePractice || !Object.is(practice,activePractice) || activePractice.runtime!==player.rt ||
            !activePractice.adapter.snapshot().current)return;
        lastPracticeKey="";projectedPractice=null;
        player.redraw();
      }
      resizeCanvasAndNativePlane();
      player.setVolume(live.current.volume);
      player.setSpanish(live.current.narrationLanguage === "es");
      if (narrationIntent.current === "stop") player.stopNarration();
      setStatus("ready");
      if (!live.current.paused && !live.current.reducedMotion && !document.hidden) player.start();
      report();
    })().catch((error: unknown) => {
      if (!disposed) {releaseCalculator();typedFields?.dispose();tiRightFeedback?.dispose();p055Feedback?.dispose();p056Feedback?.dispose();p059QuizAudio?.dispose();sourceFeedback?.dispose();sourceFeedback=null;practice?.dispose(); if(isPractice){practiceRef.current=null;setPracticeView(null);player.destroy();} setFailureCode(hfrSessionFailureCode(error)); setStatus("failed");}
    });
    const resize = new ResizeObserver(resizeCanvasAndNativePlane);
    resize.observe(canvas);
    return () => {
      delete canvas.dataset.hfrLocalQaProgramSha256;
      if (lastQuizHeld) {lastQuizHeld = false; live.current.onQuizHoldChange?.(false);}
      releaseCalculator();
      p059QuizAudio?.dispose();
      disposed = true;
      typedFields?.dispose();
      activateGlossary.current = null;
      tiRightFeedback?.dispose();p055Feedback?.dispose();p056Feedback?.dispose();sourceFeedback?.dispose();sourceFeedback=null;
      activatePractice.current=null;committedPractice.current=null;practice?.dispose();
      if(practiceRef.current===practice)practiceRef.current=null;
      glossaryHold.current = null;
      committedNative.current = null;
      for (const host of [nativeProseHost.current, nativeLabelsHost.current]) if (host) host.style.visibility = "hidden";
      resize.disconnect();
      if (isP010 && nativeLabelsHost.current) Object.assign(nativeLabelsHost.current.style,
        {inset: "0px", width: "", height: ""});
      try {player.destroy();} finally {if (lease) releasePageSession(lease);}
      if (playerRef.current === player) playerRef.current = null;
    };
  }, [audioEnabled, meta, page, effectiveSeed, replay, rendererLessonSession, nativeText, reducedMotionState, practiceSupport,isPractice,isP010,isDatFeedback,connectsP016Right,isGeoL4Feedback,isP035Feedback,shellContinueEligible,typedSource,connectCalculator,isP041ColorLimit]);

  const resumeHeldSource = (hold:NonNullable<typeof glossaryHold.current>) => {
    const practice=practiceRef.current;
    if(practice && (practice.runtime!==hold.runtime || practice.main()!==hold.clip))return false;
    if (practiceSupport?.kind === 'p010' && practice instanceof practiceSupport.Product) return practice.resumeHeldSource(hold);
    return resumeHfrGlossarySource(hold.runtime,{...hold,resumeSource:hold.resumeSource && (!practice || practice.adapter.mayResumeMainSource())});
  };
  useEffect(() => {
    const player = playerRef.current;
    if (!player || status !== "ready") return;
    const hold = glossaryHold.current;
    if (hold) {
      if ((isPractice ? actualHostPaused : paused && !reducedMotion) && !document.hidden) hold.hostPauseObserved = true;
      if ((isPractice ? !actualHostPaused : !paused && !reducedMotion) && !document.hidden && hold.hostPauseObserved && player === hold.player && player.rt === hold.runtime) {
        if (!resumeHeldSource(hold)) {player.pause(); return;}
        glossaryHold.current = null;
        setGlossaryDenied(false);
        if(isPractice && practiceRef.current)setPracticeView(practiceRef.current.view(nativeIdentityRef.current));
      } else {player.pause(); return;}
    }
    if (paused || reducedMotion || document.hidden) player.pause();
    else player.start();
  }, [paused,actualHostPaused,reducedMotion,status,isPractice]);

  useEffect(() => {
    if (status === "ready") playerRef.current?.setVolume(volume);
  }, [status, volume]);

  useEffect(() => {
    if (status === "ready") playerRef.current?.setSpanish(narrationLanguage === "es");
  }, [narrationLanguage, status]);

  useEffect(() => {
    const player = playerRef.current;
    if (!narrationRequest) return;
    if (narrationRequest.requestId === lastNarrationRequest.current) return;
    if (narrationRequest.action === "stop") {
      narrationIntent.current = "stop";
      lastNarrationRequest.current = narrationRequest.requestId;
      player?.stopNarration();
      return;
    }
    if (!player || status !== "ready") return;
    lastNarrationRequest.current = narrationRequest.requestId;
    if (!live.current.paused && !live.current.reducedMotion && !document.hidden && !glossaryHold.current) {
      narrationIntent.current = "play";
      void player.resumeAudio();
    }
  }, [narrationRequest, status]);

  // Shell Continue: the 1.0 Play core at a quiz hold only. It never starts or stops
  // the clock; while the host is paused or a glossary holds the page it does nothing.
  useEffect(() => {
    if (!shellContinueRequest || shellContinueRequest.requestId === lastShellContinueRequest.current) return;
    lastShellContinueRequest.current = shellContinueRequest.requestId;
    const player = playerRef.current;
    if (!player || status !== "ready" || !shellContinueEligible || live.current.paused || live.current.reducedMotion ||
        document.hidden || glossaryHold.current) return;
    try {player.shellContinue();} catch (error) {player.destroy(); player.opts.onError?.(error);}
  }, [shellContinueRequest, status, shellContinueEligible]);

  // A hidden tab stops ticks and sound; the host's own pause state decides what happens on return.
  useEffect(() => {
    const onVisibility = () => {
      const player = playerRef.current;
      if (!player || status !== "ready") return;
      if (document.hidden) player.pause();
      else if (!live.current.paused && !live.current.reducedMotion && !glossaryHold.current) player.start();
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, [status]);


  const onGlossaryActivate = useCallback((intent: HfrNativeGlossaryIntent) => activateGlossary.current?.(intent), []);
  const resumeDeniedGlossary = () => {
    const hold = glossaryHold.current, player = playerRef.current;
    if (!glossaryDenied || !hold || player !== hold.player || player.rt !== hold.runtime ||
        (isPractice ? live.current.hostPaused : live.current.paused || live.current.reducedMotion) || document.hidden) return;
    if (!resumeHeldSource(hold)) return;
    glossaryHold.current = null;
    setGlossaryDenied(false);
    player.start();
  };

  const commitPracticeFrame = useCallback((frame:PracticeNativeFrame|null)=>{
    const player=playerRef.current,current=frame && player?.rt && isPracticeNativeCurrent(practiceSupport, frame,player.rt,nativeIdentityRef.current)?frame:null;
    committedPractice.current=current;
    for(const host of [nativeProseHost.current,nativeLabelsHost.current])if(host)host.style.visibility=current?"visible":"hidden";
    if(player?.rt)player.renderer.render(player.rt);
  },[practiceSupport]);
  const commitNativeFrame = useCallback((frame: HfrNativeTextFrame | null) => {
    const player = playerRef.current;
    const current = frame && player?.rt && isHfrNativeTextFrameCurrent(frame, player.rt, nativeIdentityRef.current) ? frame : null;
    committedNative.current = current;
    for (const host of [nativeProseHost.current, nativeLabelsHost.current]) if (host) host.style.visibility = current ? "visible" : "hidden";
    // React has committed these words. Repaint glyph suppression without ticking.
    if (player?.rt) player.renderer.render(player.rt);
  }, []);
  useEffect(() => {playerRef.current?.redraw();}, [nativeIdentity]);

  // P012 keeps source glyph advances while native text grows with the root font.
  // Its 44px captions need more room than the generic 50rem figure at root 32.
  const figureMinWidth = meta.key === "shared-nms002-l11-p012" &&
    meta.sourceSha256 === "6a374691151f299737f718a17921db4d50b68040c6516df1d779279f17a002a5"
    ? "60rem" : "50rem";
  const figure = (
      <div className="hfr-canvas-plane" style={{position: "relative",...((isPractice || nativeText?.sourceDecisions?.vocabulary) ? {minWidth:figureMinWidth,width:`max(100%, ${figureMinWidth})`} : {})}}>
      <canvas
        aria-label={language === "es" ? "Página de la lección" : "Lesson page"}
        className="faithful-stage"
        data-canvas-status={status === "ready" ? "ready" : status === "failed" ? "failed" : "loading"}
        height={meta.stage.height}
        ref={canvasRef}
        tabIndex={paused || reducedMotion ? -1 : 0}
        width={meta.stage.width}
      />
      {typedSource ? <div ref={typedInputHost} style={{position:"absolute", inset:0, pointerEvents:"none", containerType:"size"}} /> : null}
      {(nativeText || isPractice) ? <div ref={nativeLabelsHost} className="hfr-native-text-label-plane"
        style={{position: "absolute", inset: 0, visibility: "hidden", pointerEvents: "none"}} /> : null}
      </div>
  );
  return (
    <div
      ref={diagnosticHost}
      className="faithful-stage-wrap hfr-stage"
      data-hfr-page={meta.key}
      data-hfr-native-text-status={isPractice ? practiceView?.native?.snapshot.status ?? "loading" : nativeText ? nativeFrame?.snapshot.status ?? "loading" : "absent"}
      data-hfr-typography-technical={isPractice ? practiceView?.native?.snapshot.status === "ready" ? "candidate" : "pending" : nativeText ? nativeFrame?.typographyTechnicalStatus ?? "pending" : "absent"}
      style={{position: "relative"}}
      data-hfr-session-error={failureCode ?? undefined}
      data-hfr-source-presentation={reducedMotionState ? "audited-readable-static-state" : "source-clock"}
      data-hfr-compiler={meta.compiler}
      data-hfr-seed={effectiveSeed}
      data-hfr-source-sha256={meta.sourceSha256}
    >
      {practiceSupport ? <div ref={nativeProseHost} style={{visibility: "hidden"}}>
        {practiceView && (practiceSupport.kind === 'p010'
          ? <practiceSupport.PracticeView view={practiceView as P010ProductView} blocked={actualHostPaused || Boolean(glossaryHold.current)}
              labelsHost={nativeLabelsHost.current} onCommitted={commitPracticeFrame}
              onActivate={(intent, trigger, frame) => activatePractice.current?.(intent, trigger, frame)} />
          : <practiceSupport.PracticeView view={practiceView as P009ProductView} blocked={actualHostPaused || Boolean(glossaryHold.current)}
              labelsHost={nativeLabelsHost.current} onCommitted={commitPracticeFrame}
              onActivate={(intent, trigger, frame) => activatePractice.current?.(intent, trigger, frame)} />)}
      </div> : null}
      {nativeText ? <div ref={nativeProseHost} className="hfr-native-text-flow" style={{visibility: "hidden"}} /> : null}
      {(isPractice || nativeText?.sourceDecisions?.vocabulary) ? <div data-hfr-vocabulary-figure-scroll="true" style={{overflowX:"auto",maxWidth:"100%",width:"100%"}}>{figure}</div> : figure}
      {nativeText && nativeFrame && playerRef.current?.rt ?
        <HfrNativeTextLayer frame={nativeFrame} runtime={playerRef.current.rt} identity={nativeIdentity}
          mathContent={playerRef.current.renderer.mathContent}
          proseHost={nativeProseHost.current} labelsHost={nativeLabelsHost.current} onCommitted={commitNativeFrame} onGlossaryActivate={onGlossaryActivate} /> : null}
      {glossaryDenied ? <p role="status">{language === "es" ? "El glosario no está disponible. " : "The glossary is unavailable. "}
        <button type="button" onClick={resumeDeniedGlossary} disabled={isPractice ? actualHostPaused : paused || reducedMotion}>
          {language === "es" ? "Continuar animación" : "Continue animation"}
        </button></p> : null}
      {isP041ColorLimit && colorLimitNotice ? (
        <dialog ref={colorLimitDialog} role="alertdialog" aria-labelledby={colorLimitLabel} onClose={() => {
          setColorLimitNotice(null);
          const player = playerRef.current, canvas = canvasRef.current;
          if (player?.rt === colorLimitNotice.runtime && player.currentSourceOwnerId() === colorLimitNotice.ownerId &&
            canvas?.isConnected) canvas.focus({preventScroll: true});
        }}>
          <p id={colorLimitLabel} lang="en">{P041_COLOR_LIMIT_TEXT[colorLimitNotice.limit]}</p>
          <button type="button" onClick={() => colorLimitDialog.current?.close()}>
            {language === "es" ? "Aceptar" : "OK"}
          </button>
        </dialog>
      ) : null}
      {status === "failed" ? (
        <p className="runtime-unavailable" role="alert">
          {language === "es" ? "Esta página no se pudo cargar." : "This page could not be loaded."}
        </p>
      ) : null}
    </div>
  );
}

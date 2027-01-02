'use client';

import {PrivateAudioGlossaryPortal} from './private-audio-glossary-portal';
import {disposeLessonSession} from '../../../../packages/demos/src/hfr/session';
import {IndexMICalculatorToolsContext,isIndexMICalculatorSite,type IndexMICalculatorTools} from '../../../../packages/demos/src/hfr/nms-l12-calculator-tools';
import {HFR_QUIZ_CONTINUE_PAGE_IDS} from '../../../../packages/demos/src/hfr/quiz-continue-pages.generated';
import {
  createMemoryOnlyLessonHost,
  type LessonHostDecision,
  type LessonHostNavigationHandoff,
  type LessonHostRequest,
} from '@helpmath/demos/runtime';
import {clearQuizRecords} from '@helpmath/demos/quiz-record';
import {useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type ComponentType} from 'react';

import {
  AnimationRuntime,
  INITIAL_ANIMATION_RUNTIME_PLAYBACK_STATE,
  type AnimationRuntimeNarrationRequest,
  type AnimationRuntimePlaybackState,
  type AnimationRuntimeSeekRequest,
} from '@/components/g678/animation-runtime';
import type {PrivateLessonRuntimeAdapter,LessonRuntimeAdapterControls,LessonRuntimeAdapterProps} from '@/lib/lesson-runtime-adapter';
import {resolveUnregisteredPrivateRuntimeCandidate} from '@/lib/g678-private-runtime-adapters-v1';
import type {LegacyCalculatorEvidence} from '@/components/legacy-calculator';
import {LegacyKeyTermsBrowser} from '@/components/g678/legacy-key-terms-browser';
import {
  LegacyResponsiveLessonShell,
  type LegacyLessonShellVisualSkin,
  type LessonShellSection,
  type LessonShellTool,
  type LessonShellToolGesture,
} from '@/components/g678/legacy-responsive-lesson-shell';
import type {WholeLessonHostPresentation} from '@/lib/whole-lesson-host-presentation';
import {
  resolveWholeLessonRuntimeSeed,
  type DescriptorDrivenLessonPlayerDescriptor,
  type WholeLessonPlayerLocale,
} from '@/lib/whole-lesson-player-descriptor';
import {
  appendLegacyLessonHistory,
  takeLegacyLessonHistory,
} from '@/lib/legacy-shell-controls';
import {
  resetDescriptorGlossaryPause,
  transitionDescriptorGlossaryPause,
  type DescriptorGlossaryPauseSession,
} from '@/lib/descriptor-driven-glossary-pause';
import {LEGACY_MAP_RAIL_MIN_WIDTH} from '@/lib/legacy-lesson-layout';
import {loadClientAnimationModule} from '@/lib/load-animation-module.client';
import type {PublicAuthStatus} from '@/lib/auth-session';
import {
  EMPTY_NOVA_CLIENT_CAPABILITIES,
  type NovaClientCapabilities,
} from '@/lib/nova-capabilities';
import {
  tutorPageContext,
  type NovaTutorMode,
} from '@/lib/tutor-integration';
import {
  createInitialWholeLessonSessionProgress,
  parseWholeLessonSessionProgress,
  recordWholeLessonReplay,
  reviewWholeLessonPage,
  visitWholeLessonPage,
} from '@/lib/whole-lesson-session';

function pageSessionId(
  page: DescriptorDrivenLessonPlayerDescriptor['pages'][number],
): string {
  return page.placementId ?? page.animationId;
}

function visualSkin(
  descriptor: DescriptorDrivenLessonPlayerDescriptor,
  presentation: WholeLessonHostPresentation,
): LegacyLessonShellVisualSkin {
  if (descriptor.schemaVersion === 2) {
    return Object.freeze({
      authoredStage: descriptor.stage,
      presentation: 'modern-wide',
      chromeAsset: '',
      chromeEvidence: descriptor.visualSkin.evidence.kind,
      chromeFooterHeight: 0,
      chromeHeaderHeight: 0,
      controlAssets: descriptor.visualSkin.controls,
      layoutId: descriptor.visualSkin.layoutId,
    });
  }
  return Object.freeze({
    authoredStage: descriptor.stage,
    presentation,
    chromeAsset: descriptor.visualSkin.chromeAsset,
    chromeEvidence: descriptor.visualSkin.evidence.kind,
    chromeFooterHeight: descriptor.visualSkin.footer.height,
    chromeHeaderHeight: descriptor.visualSkin.header.height,
    chromeTitleBand: descriptor.visualSkin.header.title,
    controlAssets: descriptor.visualSkin.controls,
    backgroundCompanion: descriptor.visualSkin.backgroundCompanion,
    resumePrompt: descriptor.visualSkin.resumePrompt,
    exitPrompt: descriptor.visualSkin.exitPrompt,
    layoutId: descriptor.visualSkin.layoutId,
    sourceAnimationId: descriptor.visualSkin.evidence.sourceAnimationId,
    sourceSwfSha256: descriptor.visualSkin.evidence.sourceSwfSha256,
  });
}

function calculatorEvidence(
  descriptor: DescriptorDrivenLessonPlayerDescriptor,
): LegacyCalculatorEvidence {
  if (descriptor.schemaVersion === 2) {
    return Object.freeze({behaviorKind: 'modern-support-only'});
  }
  return Object.freeze({
    behaviorKind: 'ffdec-actionscript-static-candidate',
    sourceAnimationId: descriptor.visualSkin.evidence.sourceAnimationId,
    sourceSwfSha256: descriptor.visualSkin.evidence.sourceSwfSha256,
  });
}

function initialLessonProgress(
  descriptor: DescriptorDrivenLessonPlayerDescriptor,
  locale: WholeLessonPlayerLocale,
  initialPlacementId?: string,
) {
  const progress = createInitialWholeLessonSessionProgress(descriptor, locale);
  return initialPlacementId
    ? visitWholeLessonPage(progress, descriptor, initialPlacementId)
    : progress;
}

export function DescriptorDrivenWholeLessonPlayer({
  audioEnabled = false,
  privateRuntimeAdapter,
  authStatus = 'disabled',
  candidateMode,
  descriptor,
  hostPresentation = 'legacy-composite',
  initialPlacementId,
  locale,
  novaCapabilities = EMPTY_NOVA_CLIENT_CAPABILITIES,
  novaTutorMode = 'focus',
  releasePublished,
  reviewerMode = false,
  strictCompleteMemberCount,
}: {
  audioEnabled?: boolean;
  privateRuntimeAdapter?: PrivateLessonRuntimeAdapter;
  authStatus?: PublicAuthStatus;
  candidateMode: boolean;
  descriptor: DescriptorDrivenLessonPlayerDescriptor;
  hostPresentation?: WholeLessonHostPresentation;
  initialPlacementId?: string;
  locale: WholeLessonPlayerLocale;
  novaCapabilities?: NovaClientCapabilities;
  novaTutorMode?: NovaTutorMode;
  releasePublished: boolean;
  reviewerMode?: boolean;
  strictCompleteMemberCount: number;
}) {
  const rendererHostId = useId();
  const rendererLessonSession = useMemo(() => Object.freeze({id: `lesson:${rendererHostId}`}), [rendererHostId]);
  useEffect(() => () => disposeLessonSession(rendererLessonSession), [rendererLessonSession]);
  const [progress, setProgress] = useState(() =>
    initialLessonProgress(descriptor, locale, initialPlacementId)
  );
  const [hydrated, setHydrated] = useState(false);
  const [mapOpen, setMapOpen] = useState(false);
  const [activeTool, setActiveTool] = useState<LessonShellTool>(null);
  const [paused, setPaused] = useState(false);
  const [volume, setVolume] = useState(.8);
  const [playbackState, setPlaybackState] =
    useState<AnimationRuntimePlaybackState>(
      INITIAL_ANIMATION_RUNTIME_PLAYBACK_STATE,
    );
  const calculator = useMemo(
    () => calculatorEvidence(descriptor),
    [descriptor],
  );
  const [seekRequest, setSeekRequest] =
    useState<AnimationRuntimeSeekRequest | null>(null);
  const [narrationRequest, setNarrationRequest] =
    useState<AnimationRuntimeNarrationRequest | null>(null);
  // HELP Math 1.0 shell quiz hold, as last reported by the mounted runtime for
  // one page session and runtime epoch, and the separate Continue command.
  const [quizHold, setQuizHold] =
    useState<{readonly key: string; readonly held: boolean}>({key: '', held: false});
  const [shellContinueRequest, setShellContinueRequest] =
    useState<{readonly requestId: number} | null>(null);
  const [runtimeEpoch, setRuntimeEpoch] = useState(0);
  const [navigationFocusEpoch, setNavigationFocusEpoch] = useState(0);
  const [lessonHostNavigationHandoff, setLessonHostNavigationHandoff] =
    useState<LessonHostNavigationHandoff | null>(null);
  const [tourFinished, setTourFinished] = useState(false);
  const initialPageFocusSkippedRef = useRef(false);
  const pendingScrubberFocusRef = useRef<
    'section-scrubber' | null
  >(null);
  const lessonPlayerRef = useRef<HTMLDivElement>(null);
  const pageHeadingRef = useRef<HTMLHeadingElement>(null);
  const seekRequestIdRef = useRef(0);
  const narrationRequestIdRef = useRef(0);
  const shellContinueRequestIdRef = useRef(0);
  const lessonNavigationHistoryRef = useRef<readonly string[]>([]);
  // Consecutive host requests need the latest session before React renders its label.
  const [glossaryPauseSession, setGlossaryPauseSession] =
    useState<DescriptorGlossaryPauseSession<AnimationRuntimeSeekRequest> | null>(null);
  const glossaryPauseSessionRef = useRef(glossaryPauseSession);
  const currentPage = descriptor.pages.find(
    (page) => pageSessionId(page) === progress.currentAnimationId,
  ) ?? descriptor.pages[0]!;
  const currentPageSessionId = pageSessionId(currentPage);
  const calculatorSourceSha256=currentPage.source.assetId?.startsWith('swf-')?currentPage.source.assetId.slice(4):'';
  const exactCalculatorSite=isIndexMICalculatorSite(currentPage.animationId,calculatorSourceSha256);
  const calculatorPageKey=[currentPageSessionId,runtimeEpoch,progress.locale].join(":");
  const currentCalculatorPage=useRef(calculatorPageKey);
  useLayoutEffect(() => {
    currentCalculatorPage.current = calculatorPageKey;
  }, [calculatorPageKey]);
  const calculatorController=useRef<{pageKey:string;tools:IndexMICalculatorTools}|null>(null);
  const calculatorTrigger=useRef<{pageKey:string;trigger:HTMLElement}|null>(null);
  const connectCalculator=useCallback((tools:IndexMICalculatorTools)=>{
    if(currentCalculatorPage.current!==calculatorPageKey||
      tools.animationId!==currentPage.animationId||tools.sourceSha256!==calculatorSourceSha256||
      !isIndexMICalculatorSite(tools.animationId,tools.sourceSha256))return ()=>{};
    const mounted={pageKey:calculatorPageKey,tools};
    calculatorController.current=mounted;
    return ()=>{if(calculatorController.current===mounted)calculatorController.current=null;};
  },[calculatorPageKey,currentPage.animationId,calculatorSourceSha256]);
  const currentIndex = currentPage.globalPageOrdinal - 1;
  const previousPage = descriptor.pages[currentIndex - 1] ?? null;
  const nextPage = descriptor.pages[currentIndex + 1] ?? null;
  const currentSection = descriptor.sections.find(
    (section) => section.code === currentPage.sectionCode,
  )!;
  const currentLabel = currentPage.labels[progress.locale];
  const currentRenderer = currentPage.rendererAvailability;
  const runtimeEvidenceBoundary = currentPage.runtimeEvidenceBoundary;
  const unregisteredRuntimeCandidate = resolveUnregisteredPrivateRuntimeCandidate(privateRuntimeAdapter, {
    animationId: currentPage.animationId, rendererKind: currentRenderer.kind, sourceAssetId: currentPage.source.assetId,
    nodeEnv: process.env.NODE_ENV, candidateMode, reviewerMode, releasePublished,
  });
  const runtimeAvailable = currentRenderer.kind === 'registered' || Boolean(unregisteredRuntimeCandidate);
  const activeRuntimeAdapter = unregisteredRuntimeCandidate ? privateRuntimeAdapter :
    process.env.NODE_ENV !== 'production' && candidateMode && reviewerMode && !releasePublished &&
    currentRenderer.kind === 'registered' && !privateRuntimeAdapter?.candidateBinding &&
    privateRuntimeAdapter?.animationId === currentPage.animationId ? privateRuntimeAdapter : undefined;
  const runtimeModuleKey = currentRenderer.kind === 'registered' ? currentRenderer.moduleKey : unregisteredRuntimeCandidate?.moduleKey;
  const runtimeQuery = currentRenderer.kind === 'registered' ? currentRenderer.runtimeQuery : unregisteredRuntimeCandidate?.runtimeQuery;
  const currentAudioEnabled = audioEnabled || Boolean(activeRuntimeAdapter?.audioEnabled);
  const adapterControls = useRef<{animationId:string;controls:LessonRuntimeAdapterControls}|null>(null);
  const connectRuntimeControls = useCallback((controls:LessonRuntimeAdapterControls)=>{
    const binding={animationId:currentPage.animationId,controls};adapterControls.current=binding;
    return()=>{if(adapterControls.current===binding)adapterControls.current=null;};
  },[currentPage.animationId]);
  const currentAdapterControls=()=>activeRuntimeAdapter && adapterControls.current?.animationId===currentPage.animationId ? adapterControls.current.controls : undefined;
  const sourceGlossaryHoldsPlayback = () => glossaryPauseSessionRef.current?.playbackDisposition === 'source-stop-timeline-and-audio-until-explicit-resume';
  const setPlaybackPaused=(value:boolean)=>{
    if (!value && sourceGlossaryHoldsPlayback()) return;
    currentAdapterControls()?.setPaused(value);setPaused(value);
  };
  const setRuntimePaused=(value:boolean)=>{
    if (!value && sourceGlossaryHoldsPlayback()) return;
    setPaused(value);
  };
  // A report from an earlier page or runtime epoch never shows Continue here.
  const quizHoldKey = `${currentPageSessionId}:${runtimeEpoch}`;
  const reportQuizHold = useCallback((held: boolean) => {
    setQuizHold({key: quizHoldKey, held});
  }, [quizHoldKey]);
  const quizHeld = runtimeAvailable && quizHold.key === quizHoldKey && quizHold.held;
  // Continue does the 1.0 shell Play core in the renderer. It never changes `paused`.
  const continueQuizHold = () => {
    if (!quizHeld || paused) return;
    shellContinueRequestIdRef.current += 1;
    setShellContinueRequest({requestId: shellContinueRequestIdRef.current});
  };
  // Continue and its fixed toolbar slot exist only on a registered page that can be quiz-held:
  // its generated code can set quizSection and it is neither FQ nor host-owned (generated list).
  const quizContinueEligible = currentRenderer.kind === 'registered' && HFR_QUIZ_CONTINUE_PAGE_IDS.has(currentPage.animationId);
  const currentRuntimeSeed = unregisteredRuntimeCandidate ? unregisteredRuntimeCandidate.runtimeQuery.seed : resolveWholeLessonRuntimeSeed(
    currentRenderer,
    progress.replayCounts[currentPageSessionId] ?? 0,
  );
  const lessonHost = useMemo(() => createMemoryOnlyLessonHost({
    releaseId: descriptor.releaseId,
    releaseMemberIds: [...new Set(
      descriptor.pages.map((page) => page.animationId),
    )],
    currentAnimationId: currentPage.animationId,
    enabledCapabilities: [
      ...(descriptor.schemaVersion === 2
        ? descriptor.support.lessonHostCapabilities.filter(capability=>capability!=='audio'||currentAudioEnabled)
        : currentAudioEnabled?['audio' as const]:[]),
      ...(exactCalculatorSite?['calculator' as const]:[]),
    ],
    initialLanguage: progress.locale,
    mode: 'audit',
    releasePublished: false,
  // Host-owned Replay and same-page reselection remount the runtime through
  // runtimeEpoch. Reset its memory-only feedback/score/support state at the
  // same boundary; resetting just the rendered question leaves stale host data.
  }), [currentAudioEnabled, currentPage.animationId, descriptor, progress.locale, runtimeEpoch, exactCalculatorSite]);
  const [, setLessonHostRevision] = useState(0);
  const lessonHostState = lessonHost.snapshot();
  const glossaryFocusSessionId = `${currentPageSessionId}:${runtimeEpoch}:${progress.locale}`;
  const activeGlossaryPageSession = useRef(glossaryFocusSessionId);
  useLayoutEffect(() => {
    activeGlossaryPageSession.current = glossaryFocusSessionId;
  }, [glossaryFocusSessionId]);
  const glossaryTrigger = useRef<{pageSessionId: string; trigger: HTMLElement} | null>(null);
  const resetGlossaryPause = useCallback(() => {
    const reset =
      resetDescriptorGlossaryPause<AnimationRuntimeSeekRequest>();
    glossaryPauseSessionRef.current = reset.session;
    setGlossaryPauseSession(reset.session);
    glossaryTrigger.current = null;
    setPaused(reset.paused);
    setSeekRequest(reset.seekRequest);
  }, []);
  const handleLessonHostRequest = useCallback((
    request: LessonHostRequest,
    context?: Readonly<{trigger?: HTMLElement}>,
  ): LessonHostDecision => {
    if ((request.type==='open-calculator'||request.type==='close-calculator')&&
        (!exactCalculatorSite||currentCalculatorPage.current!==calculatorPageKey||
          calculatorController.current?.pageKey!==calculatorPageKey||
          (request.type==='open-calculator'&&(!context?.trigger?.isConnected||lessonHost.snapshot().calculatorOpen))||
          (request.type==='close-calculator'&&!lessonHost.snapshot().calculatorOpen))){
      return {status:'blocked',code:'invalid-request',reason:'Calculator source lease is not current.',state:lessonHost.snapshot()};
    }
    if ((request.type === 'open-glossary' || request.type === 'close-glossary') &&
        activeGlossaryPageSession.current !== glossaryFocusSessionId) {
      return {status: 'blocked', code: 'invalid-request', reason: 'The glossary page session is stale.', state: lessonHost.snapshot()};
    }
    if (request.type === 'open-glossary' && request.playbackDisposition !== undefined &&
        (request.sourceAnimationId !== currentPage.animationId ||
          descriptor.schemaVersion !== 2 || !descriptor.glossary.some(entry => entry.id === request.entryId))) {
      return {status: 'blocked', code: 'invalid-request',
        reason: 'Source glossary requests must bind to this page and an available lesson entry.', state: lessonHost.snapshot()};
    }
    const navigationTarget = request.type === 'navigate'
      ? descriptor.pages.find((page) =>
          page.animationId === request.targetAnimationId &&
          page.rendererAvailability.kind === 'registered')
      : undefined;
    if (request.type === 'navigate' && !navigationTarget) {
      return {
        status: 'blocked',
        code: 'navigation-target-not-admitted',
        reason: 'Navigation targets must be registered members of this lesson preview.',
        state: lessonHost.snapshot(),
      };
    }
    const decision = lessonHost.dispatch(request);
    setLessonHostRevision((revision) => revision + 1);
    if (decision.status === 'allowed') {
      if(request.type==='open-calculator'&&context?.trigger){
        calculatorTrigger.current={pageKey:calculatorPageKey,trigger:context.trigger};
        setActiveTool('calculator');
      }else if(request.type==='close-calculator'){
        const oldTrigger=calculatorTrigger.current;
        calculatorTrigger.current=null;
        setActiveTool(current=>current==='calculator'?null:current);
        if(!context?.trigger&&oldTrigger?.pageKey===calculatorPageKey)requestAnimationFrame(()=>{
          if(currentCalculatorPage.current===calculatorPageKey&&oldTrigger.trigger.isConnected)
            oldTrigger.trigger.focus({preventScroll:true});
        });
      }
      if (request.type === 'open-glossary' ||
          request.type === 'close-glossary') {
        const glossaryPause = transitionDescriptorGlossaryPause({
          allowed: true,
          pageSessionId: currentPageSessionId,
          paused,
          requestType: request.type,
          playbackDisposition: request.type === 'open-glossary' ? request.playbackDisposition : undefined,
          seekRequest,
          session: glossaryPauseSessionRef.current,
        });
        glossaryPauseSessionRef.current = glossaryPause.session;
        setGlossaryPauseSession(glossaryPause.session);
        setPaused(glossaryPause.paused);
        setSeekRequest(glossaryPause.seekRequest);
        if (request.type === 'open-glossary' && request.playbackDisposition === 'source-stop-timeline-and-audio-until-explicit-resume') {
          glossaryTrigger.current = context?.trigger ? {pageSessionId: glossaryFocusSessionId, trigger: context.trigger} : null;
        } else if (request.type === 'close-glossary') {
          const focus = glossaryTrigger.current;
          glossaryTrigger.current = null;
          if (focus?.pageSessionId === glossaryFocusSessionId) requestAnimationFrame(() => {
            if (activeGlossaryPageSession.current === focus.pageSessionId && focus.trigger.isConnected) {
              focus.trigger.focus();
              const sourcePage = focus.trigger.closest('[data-hfr-page="shared-nms002-l11-p012"]');
              const nativeLabels = focus.trigger.closest<HTMLElement>('.hfr-native-text-label-plane');
              // A resized glossary can leave this retained source heading outside
              // its horizontal figure viewport even after browser focus returns.
              if (document.activeElement === focus.trigger && nativeLabels?.style.visibility === 'visible' &&
                  sourcePage?.getAttribute('data-hfr-source-sha256') === '6a374691151f299737f718a17921db4d50b68040c6516df1d779279f17a002a5' &&
                  focus.trigger.matches('button[data-hfr-anchored-glossary="source-hit-and-glyph-v1"]')) {
                focus.trigger.scrollIntoView({behavior: 'instant', block: 'nearest', inline: 'center'});
              }
            }
          });
        }
      }
      if (request.type === 'navigate' && navigationTarget) {
        setLessonHostNavigationHandoff(request.handoff ?? null);
        const destinationId = pageSessionId(navigationTarget);
        lessonNavigationHistoryRef.current = appendLegacyLessonHistory(
          lessonNavigationHistoryRef.current,
          currentPageSessionId,
          destinationId,
        );
        setProgress((value) =>
          visitWholeLessonPage(value, descriptor, destinationId)
        );
        setNavigationFocusEpoch((value) => value + 1);
        setRuntimeEpoch((value) => value + 1);
        setTourFinished(false);
        setMapOpen(false);
        setActiveTool(null);
        resetGlossaryPause();
        setPlaybackState(INITIAL_ANIMATION_RUNTIME_PLAYBACK_STATE);
        setNarrationRequest(null);
      }
    }
    return decision;
  }, [currentPageSessionId, currentPage.animationId, glossaryFocusSessionId, descriptor, lessonHost, paused,
    resetGlossaryPause, seekRequest, exactCalculatorSite, calculatorPageKey]);
  const closeGlossary = useCallback(() => {
    handleLessonHostRequest({type: 'close-glossary'});
  }, [handleLessonHostRequest]);
  const reviewed = new Set(progress.reviewedAnimationIds);
  const visited = new Set(progress.visitedAnimationIds);
  const spanish = progress.locale === 'es';
  const activeGlossaryEntry = descriptor.schemaVersion === 2
    ? descriptor.glossary.find(
        (entry) => entry.id === lessonHostState.glossaryEntryId,
      ) ?? null
    : null;
  const registeredPages = descriptor.pages.filter(
    (page) => page.rendererAvailability.kind === 'registered',
  );
  const totalPageCount = descriptor.pages.length;
  const unavailablePageCount = totalPageCount - registeredPages.length;
  const partialDescriptor = unavailablePageCount > 0;
  const shellImplementation = descriptor.schemaVersion === 1
    ? descriptor.shellImplementation
    : undefined;
  const shellCurrentJsCandidate = Boolean(shellImplementation);
  const reviewedRegisteredCount = registeredPages.filter(
    (page) => reviewed.has(pageSessionId(page)),
  ).length;
  const completionPercent = totalPageCount
    ? Math.round((reviewedRegisteredCount / totalPageCount) * 100)
    : 0;
  const requiredMemberCount =
    descriptor.course.expectedReleaseMemberCount;
  const descriptorMembershipIsValid = descriptor.course.activePageCount ===
      descriptor.pages.length &&
    descriptor.course.expectedReleaseMemberCount ===
      descriptor.pages.length + descriptor.course.courseShellCount;
  const strictCompletion = descriptorMembershipIsValid &&
    strictCompleteMemberCount === requiredMemberCount;
  const currentJsCandidate =
    registeredPages.length === descriptor.course.activePageCount &&
    (descriptor.schemaVersion === 2 || shellCurrentJsCandidate);
  const pagesBySection = useMemo(() => Object.fromEntries(
    descriptor.sections.map((section) => [
      section.code,
      descriptor.pages.filter((page) => page.sectionCode === section.code),
    ]),
  ), [descriptor]);
  const currentSectionPages = pagesBySection[currentSection.code] ?? [];
  const currentSectionPageOrdinal = Math.max(
    1,
    currentSectionPages.findIndex(
      (page) => pageSessionId(page) === currentPageSessionId,
    ) + 1,
  );
  const skin = useMemo(
    () => visualSkin(descriptor, hostPresentation),
    [descriptor, hostPresentation],
  );

  useEffect(() => {
    let active = true;
    let serialized: string | null = null;
    try {
      serialized = window.localStorage.getItem(
        descriptor.persistence.storageKey,
      );
    } catch {
      // Browser policy can block persistence; the in-memory audit session
      // remains navigable.
    }
    const storedProgress = parseWholeLessonSessionProgress(
      serialized,
      descriptor,
      locale,
    );
    const initialProgress = initialPlacementId
      ? visitWholeLessonPage(
          storedProgress,
          descriptor,
          initialPlacementId,
        )
      : storedProgress;
    queueMicrotask(() => {
      if (!active) return;
      setProgress(initialProgress);
      setHydrated(true);
    });
    return () => {
      active = false;
    };
  }, [descriptor, initialPlacementId, locale]);

  useEffect(() => {
    // A modern-only lesson already has a directory, even for a stale caller.
    if (skin.presentation === 'modern-wide') return;
    const frame = window.requestAnimationFrame(() => {
      if (window.innerWidth >= LEGACY_MAP_RAIL_MIN_WIDTH) setMapOpen(true);
    });
    return () => window.cancelAnimationFrame(frame);
  }, [skin.presentation]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(
        descriptor.persistence.storageKey,
        JSON.stringify(progress),
      );
    } catch {
      // Persistence is optional and cannot widen publication authority.
    }
  }, [descriptor.persistence.storageKey, hydrated, progress]);

  // The renderer reports a positive fps only after it has loaded the active
  // page. Avoid competing for bandwidth with that page's data and narration.
  const nextModuleKey = runtimeAvailable && playbackState.fps > 0 && nextPage?.rendererAvailability.kind === 'registered'
    ? nextPage.rendererAvailability.moduleKey
    : null;
  useEffect(() => {
    if (nextModuleKey) {
      // A failed speculative request must not interrupt this page. Navigation
      // uses the normal loader, which retries and reports an actual failure.
      void loadClientAnimationModule(nextModuleKey).catch(() => undefined);
    }
  }, [nextModuleKey]);

  useEffect(() => {
    if (!hydrated) return;
    if (!initialPageFocusSkippedRef.current) {
      initialPageFocusSkippedRef.current = true;
      return;
    }
    if (pendingScrubberFocusRef.current) {
      const focusKey = pendingScrubberFocusRef.current;
      pendingScrubberFocusRef.current = null;
      const frame = window.requestAnimationFrame(() => {
        lessonPlayerRef.current
          ?.querySelector<HTMLInputElement>(
            `[data-responsive-focus-key="${focusKey}"]`,
          )
          ?.focus({preventScroll: true});
      });
      return () => window.cancelAnimationFrame(frame);
    }
    pageHeadingRef.current?.focus();
  }, [currentPageSessionId, hydrated, navigationFocusEpoch]);

  const stopActiveRuntime = () => {currentAdapterControls()?.stop();};
  const navigateToPage = (
    pageId: string,
    recordHistory: boolean,
  ) => {
    stopActiveRuntime();
    setLessonHostNavigationHandoff(null);
    if (recordHistory) {
      lessonNavigationHistoryRef.current = appendLegacyLessonHistory(
        lessonNavigationHistoryRef.current,
        currentPageSessionId,
        pageId,
      );
    }
    setProgress((value) =>
      visitWholeLessonPage(value, descriptor, pageId)
    );
    setNavigationFocusEpoch((value) => value + 1);
    setRuntimeEpoch((value) => value + 1);
    setTourFinished(false);
    setMapOpen(false);
    setActiveTool(null);
    resetGlossaryPause();
    setPlaybackState(INITIAL_ANIMATION_RUNTIME_PLAYBACK_STATE);
    setNarrationRequest(null);
  };
  const selectPage = (pageId: string) => {
    navigateToPage(pageId, true);
  };
  const selectSectionPageOrdinal = (sectionPageOrdinal: number) => {
    const destination = currentSectionPages[sectionPageOrdinal - 1];
    if (!destination || pageSessionId(destination) === currentPageSessionId) {
      return;
    }
    pendingScrubberFocusRef.current = 'section-scrubber';
    selectPage(pageSessionId(destination));
  };

  // A page counts as reviewed when its current-JS animation has actually
  // played through. A position without a registered renderer has nothing to
  // play and therefore can never be counted.
  const reviewCurrentPage = () => {
    setProgress((value) =>
      reviewWholeLessonPage(value, descriptor, currentPageSessionId)
    );
  };

  // Next only moves. Stepping past a page never records it as reviewed.
  const advance = () => {
    stopActiveRuntime();
    if (!nextPage && tourFinished) return;
    if (nextPage) {
      setLessonHostNavigationHandoff(null);
      lessonNavigationHistoryRef.current = appendLegacyLessonHistory(
        lessonNavigationHistoryRef.current,
        currentPageSessionId,
        pageSessionId(nextPage),
      );
      setProgress((value) =>
        visitWholeLessonPage(value, descriptor, pageSessionId(nextPage))
      );
    }
    setRuntimeEpoch((value) => value + 1);
    setMapOpen(false);
    setActiveTool(null);
    resetGlossaryPause();
    setPlaybackState(INITIAL_ANIMATION_RUNTIME_PLAYBACK_STATE);
    setNarrationRequest(null);
    if (!nextPage) setTourFinished(true);
  };

  const replayCurrentPage = () => {
    if (!runtimeAvailable) return;
    setProgress((value) =>
      recordWholeLessonReplay(value, descriptor, currentPageSessionId)
    );
    if(!currentAdapterControls()?.replay())setRuntimeEpoch((value) => value + 1);
    resetGlossaryPause();
    setPlaybackState(INITIAL_ANIMATION_RUNTIME_PLAYBACK_STATE);
    setNarrationRequest(null);
  };

  const inspectFrame = (frame: number) => {
    if (!playbackState.seekAvailable) return;
    seekRequestIdRef.current += 1;
    setPaused(true);
    setSeekRequest({
      frame,
      requestId: seekRequestIdRef.current,
    });
  };

  const resumeFromInspectedFrame = () => {
    if (!seekRequest) return;
    setSeekRequest(null);
    setPaused(false);
  };

  const toggleNarration = () => {
    const controls=currentAdapterControls();
    if(controls){controls.narration(playbackState.narration === 'playing'?'stop':'play');return;}
    narrationRequestIdRef.current += 1;
    setNarrationRequest({
      action: playbackState.narration === 'playing' ? 'stop' : 'play',
      requestId: narrationRequestIdRef.current,
    });
  };

  const learningHomeHref = spanish ? '/es' : '/';
  const returnToPreviousLocation = () => {
    stopActiveRuntime();
    const transition = takeLegacyLessonHistory(
      lessonNavigationHistoryRef.current,
    );
    lessonNavigationHistoryRef.current = transition.history;
    if (transition.previousAnimationId) {
      navigateToPage(transition.previousAnimationId, false);
      return;
    }
    if (window.history.length > 1) {
      window.history.back();
      return;
    }
    window.location.assign(learningHomeHref);
  };
  const exitToLearningHome = () => {stopActiveRuntime();window.location.assign(learningHomeHref);};

  const restartTour = () => {
    const confirmed = window.confirm(spanish
      ? '¿Reiniciar el recorrido y borrar el progreso guardado en este navegador?'
      : 'Restart the tour and clear progress saved in this browser?');
    if (!confirmed) return;
    clearQuizRecords(descriptor.pages.map(page => page.animationId));
    setProgress(createInitialWholeLessonSessionProgress(
      descriptor,
      progress.locale,
    ));
    setRuntimeEpoch((value) => value + 1);
    setTourFinished(false);
    setMapOpen(false);
    setActiveTool(null);
    resetGlossaryPause();
    setPlaybackState(INITIAL_ANIMATION_RUNTIME_PLAYBACK_STATE);
    setNarrationRequest(null);
    lessonNavigationHistoryRef.current = [];
    setLessonHostNavigationHandoff(null);
  };

  // The course map is the only section-level navigation. It already lists every
  // section with progress ticks, so the section heading itself jumps to the
  // section instead of a separate tab strip repeating the same names.
  const mapPanel = <div className="lesson-shell2__map-content">
    {descriptor.sections.map((section) => {
      const label = section.labels[progress.locale];
      const sectionPages = pagesBySection[section.code]!;
      const sectionReviewed = sectionPages.length > 0 &&
        sectionPages.every((page) =>
          page.rendererAvailability.kind === 'registered' &&
          reviewed.has(pageSessionId(page))
        );
      const firstSectionPage = sectionPages[0]!;
      return <section key={section.code}>
        <h3>
          <button
            aria-current={section.code === currentSection.code
              ? 'step'
              : undefined}
            className="lesson-shell2__map-section-jump"
            data-complete={sectionReviewed ? 'true' : 'false'}
            data-section-code={section.code}
            onClick={() => selectPage(pageSessionId(firstSectionPage))}
            type="button"
          >
            <span aria-hidden="true">{sectionReviewed ? '✓' : section.order}</span>
            <span lang={label.sourceLanguage}>{label.text}</span>
          </button>
        </h3>
        <ol start={sectionPages[0]!.globalPageOrdinal}>
          {sectionPages.map((page) => {
            const pageLabel = page.labels[progress.locale];
            const available = page.rendererAvailability.kind === 'registered';
            const pageId = pageSessionId(page);
            return <li key={pageId}>
              <button
                aria-current={pageId === currentPageSessionId
                  ? 'step'
                  : undefined}
                data-animation-id={page.animationId}
                data-complete={available && reviewed.has(pageId)
                  ? 'true'
                  : 'false'}
                data-placement-id={page.placementId}
                data-renderer-availability={available ? 'registered' : 'unavailable'}
                data-visited={visited.has(pageId) ? 'true' : 'false'}
                onClick={() => selectPage(pageId)}
                type="button"
              >
                <span>{available
                  ? (reviewed.has(pageId)
                      ? '✓'
                      : page.globalPageOrdinal)
                  : '—'}</span>
                <span lang={pageLabel.sourceLanguage}>
                  {pageLabel.text}
                  {!available
                    ? <small>{spanish ? ' · no disponible' : ' · unavailable'}</small>
                    : null}
                </span>
              </button>
            </li>;
          })}
        </ol>
      </section>;
    })}
  </div>;

  const vocabularyPages = pagesBySection.VB ?? [];
  const vocabularyPageList = <ol>
    {vocabularyPages.map((page) => {
      const label = page.labels[progress.locale];
      const available = page.rendererAvailability.kind === 'registered';
      const pageId = pageSessionId(page);
      return <li key={pageId}>
        <button onClick={() => selectPage(pageId)} type="button">
          <span>{available ? page.globalPageOrdinal : '—'}</span>
          <span lang={label.sourceLanguage}>
            {label.text}
            {!available
              ? <small>{spanish ? ' · no disponible' : ' · unavailable'}</small>
              : null}
          </span>
        </button>
      </li>;
    })}
  </ol>;
  const sharedSourceGlossary = descriptor.schemaVersion === 2 &&
    descriptor.glossary.some(entry => entry.source.en.assetId === 'G678L1KTE01.xml');
  const additionalCount = descriptor.schemaVersion === 2
    ? descriptor.glossary.filter(entry => entry.source.en.assetId.startsWith('g678-supplement-')).length : 0;
  const keyTermsPanel = descriptor.schemaVersion === 2
    ? <div
        className="lesson-shell2__key-terms"
        data-key-terms-authority={additionalCount > 0
          ? 'g678-source-xml-and-marked-definitions' : sharedSourceGlossary
          ? 'source-bound-g678-bilingual-keyterms-xml' : 'canonical-grade-four-master-xml'}
      >
        <p>{spanish ? 'Consulta las definiciones de esta lección.' : 'Review the definitions for this lesson.'}</p>
        <dl>
          {descriptor.glossary.map((entry) => <div key={entry.id}>
            <dt>{entry.labels[progress.locale]}</dt>
            <dd>{entry.definitions[progress.locale]}</dd>
          </div>)}
        </dl>
        <details>
          <summary>{spanish
            ? 'Ver las páginas de Palabras importantes de la lección'
            : 'View lesson Important Words pages'}</summary>
          {vocabularyPageList}
        </details>
      </div>
    : shellImplementation
    ? <div
        className="lesson-shell2__key-terms"
        data-key-terms-shell-candidate="source-static-master-dependency"
      >
        <LegacyKeyTermsBrowser
          key={`${progress.locale}:${shellImplementation.sourceSwfSha256}`}
          locale={progress.locale}
          shellCandidate={shellImplementation}
        />
        <details>
          <summary>{spanish
            ? 'Ver las páginas de Palabras importantes de la lección'
            : 'View lesson Important Words pages'}</summary>
          {vocabularyPageList}
        </details>
      </div>
    : <div className="lesson-shell2__key-terms">
        <p>{spanish
          ? 'Repasa las páginas de Palabras importantes de esta lección.'
          : 'Review the Important Words pages in this lesson.'}</p>
        {vocabularyPageList}
      </div>;

  const sectionLabel = currentSection.labels[progress.locale];
  const pageHeading = <div>
    <p lang={sectionLabel.sourceLanguage}>{sectionLabel.text}</p>
    <h1
      lang={currentLabel.sourceLanguage}
      ref={pageHeadingRef}
      tabIndex={-1}
    >
      {currentLabel.text}
    </h1>
    {spanish && currentLabel.sourceStatus === 'reviewed-math-title'
      ? <p lang="es">El título se ajustó al contenido matemático de esta página.</p>
      : null}
  </div>;

  const runtimeLanguage =
    runtimeAvailable &&
    runtimeQuery?.language === 'fixed-en'
      ? 'en'
      : progress.locale;
  const pageInteractionCompanionTargetId =
    currentPage.presentation?.pageInteractionCompanionTargetIdSuffix
      ? `${descriptor.course.domIdPrefix}-${currentPage.presentation.pageInteractionCompanionTargetIdSuffix}`
      : undefined;
  const pageInteractionStageTargetId =
    currentPage.presentation?.pageInteractionStageTargetIdSuffix
      ? `${descriptor.course.domIdPrefix}-${currentPage.presentation.pageInteractionStageTargetIdSuffix}`
      : undefined;
  const RuntimeComponent:ComponentType<LessonRuntimeAdapterProps>=activeRuntimeAdapter?.Component ?? AnimationRuntime;
  const onToolChange=(tool:LessonShellTool,gesture?:LessonShellToolGesture):void|false=>{
    const mounted=calculatorController.current;
    if(!exactCalculatorSite||mounted?.pageKey!==calculatorPageKey){
      setActiveTool(tool);return;
    }
    const switching=activeTool==='calculator'&&tool!=='calculator';
    if(switching){
      const closed=mounted.tools.submit(gesture&&tool===null?'close':'cancel',gesture);
      if(closed==='blocked')return false;
      if(closed==='handled'&&tool===null)return;
    }
    if(tool==='calculator'&&activeTool!==tool&&gesture){
      const opened=mounted.tools.submit('open',gesture);
      if(opened==='blocked')return false;
      if(opened==='handled')return;
    }
    setActiveTool(tool);
  };
  const runtimeStage = runtimeAvailable && runtimeModuleKey
    ? <RuntimeComponent
        rendererLessonSession={rendererLessonSession}
        onRuntimePausedChange={setRuntimePaused}
        onQuizHoldChange={reportQuizHold}
        shellContinueRequest={shellContinueRequest}
        connectRuntimeControls={connectRuntimeControls}
        audioEnabled={currentAudioEnabled}
        audioLanguage={progress.locale}
        animationId={currentPage.animationId}
        key={`${currentPageSessionId}:${runtimeEpoch}`}
        labels={{
          replay: spanish ? 'Repetir' : 'Replay',
          reduced: spanish
            ? 'El movimiento está reducido según la preferencia del dispositivo.'
            : 'Motion is reduced to match this device preference.',
          prototype: spanish ? 'Candidato current-JS' : 'Current-JS candidate',
          unavailable: spanish
            ? 'Este módulo no está disponible.'
            : 'This lesson module is unavailable.',
          loading: spanish ? 'Cargando página…' : 'Loading page…',
        }}
        loadedSwfHostAsset={descriptor.schemaVersion === 1 &&
          currentPage.source.xmlBackgroundText
          ? descriptor.visualSkin.backgroundCompanion?.loadedSwfHostAsset
          : undefined}
        moduleKey={runtimeModuleKey}
        narrationRequest={narrationRequest}
        lessonHostNavigationHandoff={
          lessonHostNavigationHandoff?.targetAnimationId ===
            currentPage.animationId
            ? lessonHostNavigationHandoff
            : null
        }
        onLessonHostRequest={handleLessonHostRequest}
        onLessonFinished={descriptor.schemaVersion === 2 &&
          descriptor.course.gradeScope === 'G6-G8-shared' &&
          currentRenderer.kind === 'registered' &&
          currentPage.sectionCode === 'FQ' && nextPage === null
          ? advance
          : undefined}
        onPlaybackComplete={reviewCurrentPage}
        onPlaybackStateChange={setPlaybackState}
        onReplay={() => setProgress((value) =>
          recordWholeLessonReplay(
            value,
            descriptor,
            currentPageSessionId,
          )
        )}
        paused={paused||lessonHostState.calculatorOpen}
        pageInteractionCompanionTargetId={pageInteractionCompanionTargetId}
        pageInteractionStageTargetId={pageInteractionStageTargetId}
        presentation="legacy-shell"
        query={{
          frameDomain: runtimeQuery?.frameDomain,
          lang: runtimeLanguage,
          scenario: runtimeQuery?.scenario,
          seed: currentRuntimeSeed,
        }}
        seekRequest={seekRequest}
        uiLanguage={progress.locale}
        volume={volume}
      />
    : <section
        aria-labelledby={`${descriptor.course.domIdPrefix}-unavailable-title`}
        className="lesson-shell2__unavailable-page"
        data-animation-id={currentPage.animationId}
        data-renderer-availability="unavailable"
      >
        <div>
          <span aria-hidden="true">{currentPage.globalPageOrdinal}</span>
          <h2 id={`${descriptor.course.domIdPrefix}-unavailable-title`}>
            {spanish
              ? 'Esta página aún no está disponible'
              : 'This page is not available yet'}
          </h2>
          <p>{spanish
            ? 'Elige otra página de la lección.'
            : 'Choose another page in the lesson.'}</p>
        </div>
      </section>;

  const stage=exactCalculatorSite
    ? <IndexMICalculatorToolsContext.Provider value={connectCalculator}>{runtimeStage}</IndexMICalculatorToolsContext.Provider>
    : runtimeStage;

  // HFR uses the same source glossary host before and after registration.
  const viewportGlossary = Boolean(activeRuntimeAdapter) ||
    (currentPage.rendererAvailability.kind === 'registered' &&
      currentPage.rendererAvailability.runtimeQuery?.scenario === 'hfr');

  const glossaryPanel = activeGlossaryEntry
    ? <section
        aria-labelledby={`${descriptor.course.domIdPrefix}-glossary-title`}
        aria-modal="true"
        className="lesson-shell2__page-only-glossary"
        style={viewportGlossary?{position:'fixed',zIndex:10000,padding:16,overflowY:'auto'}:undefined}
        data-glossary-entry-id={activeGlossaryEntry.id}
        data-glossary-storage="memory-only"
        data-source-key-attribute={activeGlossaryEntry.sourceKeyAttribute}
        data-source-sha256={activeGlossaryEntry.source[progress.locale].sha256}
        role="dialog"
      >
        <div style={viewportGlossary?{maxHeight:'calc(100dvh - 32px)',overflowY:'auto',boxSizing:'border-box'}:undefined}>
          <p>{spanish ? 'Glosario' : 'Glossary'}</p>
          <h2 id={`${descriptor.course.domIdPrefix}-glossary-title`}
            style={viewportGlossary ? {overflowWrap: 'anywhere'} : undefined}>
            {activeGlossaryEntry.labels[progress.locale]}
          </h2>
          <p>{activeGlossaryEntry.definitions[progress.locale]}</p>
          <button autoFocus onClick={closeGlossary} type="button">
            {glossaryPauseSession?.playbackDisposition === 'source-stop-timeline-and-audio-until-explicit-resume'
              ? (spanish ? 'Cerrar' : 'Close') : (spanish ? 'Cerrar y continuar' : 'Close and continue')}
          </button>
        </div>
      </section>
    : undefined;

  const glossaryOverlay=glossaryPanel&&viewportGlossary?<PrivateAudioGlossaryPortal>{glossaryPanel}</PrivateAudioGlossaryPortal>:glossaryPanel;

  const helpPanel = <div className="lesson-shell2__help">
    <p>{spanish
      ? 'Usa Anterior y Siguiente para recorrer esta lección.'
      : 'Use Previous and Next to move through this lesson.'}</p>
    <p>{spanish
      ? 'Una página se completa cuando termina su animación. Tu progreso permanece guardado en este dispositivo.'
      : 'A page completes when its animation finishes. Your progress stays saved on this device.'}</p>
  </div>;

  // The shared modern lesson shell owns the learner-facing section spine.
  // Descriptor-driven lessons already carry the exact section sequence, so
  // adapt that data here instead of teaching the shell about a specific
  // grade, lesson, or animation id.
  const shellSections: LessonShellSection[] = descriptor.sections.map(
    (section) => {
      const sectionPages = pagesBySection[section.code] ?? [];
      const allReviewed = sectionPages.length > 0 && sectionPages.every(
        (page) => page.rendererAvailability.kind === 'registered' &&
          reviewed.has(pageSessionId(page)),
      );
      const firstSectionPage = sectionPages[0];
      return {
        code: section.code,
        title: section.labels[progress.locale].text,
        state: section.code === currentSection.code
          ? 'current'
          : allReviewed
            ? 'complete'
            : 'upcoming',
        onSelect: () => firstSectionPage && navigateToPage(
          pageSessionId(firstSectionPage),
          true,
        ),
      };
    },
  );
  const mappedGrade = descriptor.course.grade;
  const tutorContext = novaCapabilities.text && mappedGrade > 0
    ? tutorPageContext({
        releaseId: descriptor.releaseId,
        grade: mappedGrade,
        lesson: descriptor.course.lesson,
        animationId: currentPage.animationId,
        sectionCode: currentPage.sectionCode,
        sectionTitle: sectionLabel.text,
        globalPageOrdinal: currentPage.globalPageOrdinal,
        activePageCount: descriptor.course.activePageCount,
        pageTitle: currentLabel.text,
        pageTitleEnglish: currentPage.labels.en.text,
        pageTitleSpanish: currentPage.labels.es.usesEnglishFallback
          ? null
          : currentPage.labels.es.text,
        locale: progress.locale,
        pageTitleUsesEnglishFallback: currentLabel.usesEnglishFallback,
      })
    : undefined;

  return <div
    data-source-grade-scope={descriptor.schemaVersion === 2 ? descriptor.course.gradeScope : undefined}
    data-current-animation-id={currentPage.animationId}
    data-current-placement-id={currentPage.placementId}
    data-current-page={currentPage.globalPageOrdinal}
    data-hydrated={hydrated ? 'true' : 'false'}
    data-lesson-player={descriptor.schemaVersion === 2
      ? 'descriptor-driven-page-only-product-bridge'
      : 'descriptor-driven-whole-lesson-audit'}
    data-progress-kind="learner-session"
    data-progress-storage="local-device-only"
    data-renderer-availability={unregisteredRuntimeCandidate ? 'candidate' : currentRenderer.kind}
    data-descriptor-renderer-availability={currentRenderer.kind}
    data-private-runtime-candidate={unregisteredRuntimeCandidate ? 'source-bound-unregistered' : undefined}
    data-private-runtime-source-sha256={unregisteredRuntimeCandidate?.sourceSha256}
    data-private-runtime-module-key={unregisteredRuntimeCandidate?.moduleKey}
    data-page-runtime-kind={runtimeEvidenceBoundary?.runtimeKind}
    data-page-actionscript-execution={
      runtimeEvidenceBoundary?.actionScriptExecution
    }
    data-page-natural-trace-validation={
      runtimeEvidenceBoundary?.naturalTraceValidation
    }
    data-page-audio-acceptance={runtimeEvidenceBoundary?.audioAcceptance}
    data-page-product-behavior={runtimeEvidenceBoundary?.productBehavior}
    data-page-product-visual-behavior-composite={
      runtimeEvidenceBoundary?.productVisualBehaviorComposite
    }
    data-page-replay-semantics={runtimeEvidenceBoundary?.replaySemantics}
    data-lesson-host-fq-attempted={lessonHostState.fqScore.attempted}
    data-lesson-host-fq-correct={lessonHostState.fqScore.correct}
    data-lesson-host-fq-points-awarded={
      lessonHostState.fqScore.pointsAwarded
    }
    data-lesson-host-fq-points-possible={
      lessonHostState.fqScore.pointsPossible
    }
    data-lesson-host-practice-feedback-active={
      lessonHostState.practiceFeedback ? 'true' : 'false'
    }
    data-shell-actionscript-executed={shellImplementation ? 'false' : undefined}
    data-shell-current-js-candidate={shellCurrentJsCandidate
      ? 'true'
      : 'false'}
    data-shell-runtime-parity="not-established"
    data-unavailable-pages={unavailablePageCount}
    ref={lessonPlayerRef}
  >
    <LegacyResponsiveLessonShell
      activeTool={activeTool}
      audioAvailable={playbackState.audioAvailable}
      authStatus={authStatus}
      backgroundCompanionVisible={
        currentPage.source.xmlBackgroundText === true
      }
      calculatorEvidence={calculator}
      candidateMode={candidateMode}
      reviewerMode={reviewerMode}
      completionLabel={spanish
        ? `${reviewedRegisteredCount} de ${totalPageCount} páginas completadas`
        : `${reviewedRegisteredCount} of ${totalPageCount} pages complete`}
      completionPercent={completionPercent}
      courseContext={{
        courseTitle: descriptor.course.labels[progress.locale],
        pageTitle: currentLabel,
        section: {
          title: sectionLabel,
        },
      }}
      courseHref={descriptor.course.href}
      currentAnimationId={currentPage.animationId}
      currentPage={currentPage.globalPageOrdinal}
      disclosure={reviewerMode
        ? <section
            aria-label={spanish ? 'Límite de evidencia' : 'Evidence boundary'}
            className="lesson-shell2__audit-boundary"
          >
            <strong>{spanish ? 'Vista local de auditoría' : 'Local audit view'}</strong>
            <span>{spanish
              ? `${registeredPages.length}/${descriptor.pages.length} páginas current-JS; los contratos históricos del shell y de admisión estricta permanecen disponibles solo para revisión interna.`
              : `${registeredPages.length}/${descriptor.pages.length} current-JS pages; historical shell and strict-admission contracts remain available for internal review only.`}</span>
          </section>
        : undefined}
      finishedNotice={tourFinished
        ? <section aria-live="polite" className="lesson-shell2__finished">
            <span aria-hidden="true">★</span>
            <div>
              <h2>{partialDescriptor
                ? spanish
                  ? 'Recorrido de calibración finalizado'
                  : 'Calibration tour ended'
                : spanish
                  ? 'Lección completada'
                  : 'Lesson complete'}</h2>
              <p>{partialDescriptor
                ? spanish
                  ? `Revisaste ${reviewedRegisteredCount} de ${totalPageCount} páginas. ${unavailablePageCount} permanecen no disponibles; la lección no está completa.`
                  : `You reviewed ${reviewedRegisteredCount} of ${totalPageCount} pages. ${unavailablePageCount} remain unavailable; the lesson is not complete.`
                : spanish
                  ? `Completaste ${reviewedRegisteredCount} de ${totalPageCount} páginas.`
                  : `You completed ${reviewedRegisteredCount} of ${totalPageCount} pages.`}</p>
            </div>
          </section>
        : undefined}
      gradeLessonLabel={descriptor.schemaVersion === 2 &&
          descriptor.course.gradeScope === 'G6-G8-shared' &&
          descriptor.course.moduleCode
        ? spanish
          ? `G6–G8 compartido · ${descriptor.course.moduleCode} · Lección ${descriptor.course.lesson}`
          : `G6–G8 shared · ${descriptor.course.moduleCode} · Lesson ${descriptor.course.lesson}`
        : spanish
          ? `Grado ${descriptor.course.grade} · Lección ${descriptor.course.lesson}`
          : `Grade ${descriptor.course.grade} · Lesson ${descriptor.course.lesson}`}
      helpPanel={helpPanel}
      idPrefix={descriptor.course.domIdPrefix}
      keyTermsPanel={keyTermsPanel}
      locale={progress.locale}
      mapOpen={mapOpen}
      mapPanel={mapPanel}
      narrationStatus={playbackState.narration}
      novaCapabilities={novaCapabilities}
      novaTutorMode={novaTutorMode}
      sections={shellSections}
      sectionProgress={{
        code: currentSection.code,
        currentPage: currentSectionPageOrdinal,
        label: currentSection.labels[progress.locale].text,
        onPageSelect: selectSectionPageOrdinal,
        totalPages: currentSectionPages.length,
      }}
      nextControlLabel={tourFinished
        ? partialDescriptor
          ? spanish
            ? `Recorrido de calibración finalizado · ${unavailablePageCount} no disponibles`
            : `Calibration tour ended · ${unavailablePageCount} unavailable`
          : (spanish ? 'Lección completada' : 'Lesson complete')
        : nextPage
          ? (spanish ? 'Página siguiente' : 'Next page')
          : (spanish ? 'Terminar recorrido' : 'Finish tour')}
      nextDisabled={!nextPage && tourFinished}
      nextLabel={tourFinished
        ? partialDescriptor
          ? spanish
            ? `Recorrido finalizado · ${unavailablePageCount} no disponibles ✓`
            : `Tour ended · ${unavailablePageCount} unavailable ✓`
          : (spanish ? 'Lección completada ✓' : 'Lesson complete ✓')
        : nextPage
          ? (spanish ? 'Siguiente →' : 'Next →')
          : (spanish ? 'Terminar recorrido ✓' : 'Finish tour ✓')}
      onMapOpenChange={setMapOpen}
      onNarrationToggle={toggleNarration}
      onHeaderBack={returnToPreviousLocation}
      onExit={exitToLearningHome}
      onNext={advance}
      onPausedChange={setPlaybackPaused}
      onQuizHoldContinue={quizContinueEligible ? continueQuizHold : undefined}
      onPlaybackResumeFromInspection={resumeFromInspectedFrame}
      onPlaybackSeek={inspectFrame}
      onPrevious={() =>
        previousPage && selectPage(pageSessionId(previousPage))}
      onReplay={replayCurrentPage}
      onStageOverlayControlIntent={activeGlossaryEntry
        ? closeGlossary
        : undefined}
      onToolChange={onToolChange}
      onVolumeChange={setVolume}
      pageComplete={runtimeAvailable && reviewed.has(currentPageSessionId)}
      pageInteractionCompanionTargetId={pageInteractionCompanionTargetId}
      pageInteractionStageTargetId={pageInteractionStageTargetId}
      pageHeading={pageHeading}
      paused={paused}
      playbackFrame={playbackState.frame}
      playbackFrameCount={playbackState.frameCount}
      playbackFrameDomain={playbackState.frameDomain}
      playbackInspectionActive={seekRequest !== null}
      playbackSeekAvailable={playbackState.seekAvailable}
      playbackStepFrames={playbackState.stepFrames}
      playbackTransportMode={playbackState.transportMode}
      previousDisabled={!previousPage}
      quizHeld={quizHeld}
      releaseBoundary={{
        currentJsCandidate,
        currentJsPageCount: registeredPages.length,
        publicRelease: releasePublished && strictCompletion,
        releaseId: descriptor.releaseId,
        requiredMemberCount,
        strictCompleteMemberCount,
        strictCompletion,
      }}
      runtimeAvailable={runtimeAvailable}
      stage={stage}
      stageOverlay={glossaryOverlay}
      stageOverlayControlsEnabled={Boolean(activeGlossaryEntry)}
      status={<>
        {reviewerMode ? <div>
          <p>
            <strong>{spanish
              ? 'Estado del paquete:'
              : 'Package status:'}</strong>{' '}
            {descriptor.schemaVersion === 2
              ? spanish
                ? `Puente privado page-only: ${registeredPages.length}/${descriptor.course.activePageCount} páginas registradas en el host moderno My Lesson; no es una declaración de fidelidad estricta ni de publicación.`
                : `Private page-only bridge: ${registeredPages.length}/${descriptor.course.activePageCount} pages registered in the modern My Lesson host; this is not a strict-fidelity or publication claim.`
              : spanish
                ? `Interfaz funcional de auditoría con ${registeredPages.length}/${descriptor.course.activePageCount} páginas registradas y el candidato de shell JavaScript; no es una declaración de fidelidad estricta ni de publicación.`
                : `Functional audit interface with ${registeredPages.length}/${descriptor.course.activePageCount} registered pages and the JavaScript shell candidate; this is not a strict-fidelity or publication claim.`}
          </p>
          <p>{spanish
            ? 'La fidelidad de ejecución original, el audio, la comparación visual, la revisión humana y la aceptación del propietario siguen siendo puertas independientes.'
            : 'Original-runtime fidelity, audio, visual comparison, human review, and owner acceptance remain independent gates.'}</p>
          {runtimeEvidenceBoundary
            ? <p data-page-runtime-evidence-boundary={
                runtimeEvidenceBoundary.runtimeKind
              }>
                {runtimeEvidenceBoundary.runtimeKind ===
                    'source-script-bound-product-behavior-current-js-candidate'
                  ? runtimeEvidenceBoundary.productVisualBehaviorComposite ===
                      'source-script-assignment-composite-generated-original-runtime-unvalidated'
                    ? spanish
                      ? 'La máquina de estados, el reinicio con Repetir y el compuesto visual derivado de las asignaciones del script fuente están implementados para FQ003; la capa de finalización queda oculta durante las preguntas y se activa solo en el resultado. Sigue siendo un candidato de Current-JS, no una aceptación: la traza natural, el audio, la fidelidad del runtime original, la revisión humana y la aprobación del propietario no están establecidos.'
                      : 'The state machine, Replay reset, and source-script-assignment visual composite are implemented for FQ003; the finish layer is hidden during questions and activated only for the result. This remains a Current-JS candidate, not acceptance: natural trace, audio, original-runtime fidelity, human review, and Owner approval are unestablished.'
                    : runtimeEvidenceBoundary.productVisualBehaviorComposite ===
                        'source-script-behavior-composite-generated-original-runtime-unvalidated'
                      ? spanish
                        ? 'La máquina de estados, el reinicio completo con Repetir y el compuesto visual fail-closed derivado de los scripts fuente están implementados para esta página VB/TS. Sigue siendo un candidato de Current-JS, no una aceptación: la ejecución AVM1, la traza natural, la animación de feedback, el audio, la fidelidad del runtime original, la revisión humana y la aprobación del propietario no están establecidos.'
                        : 'The state machine, complete Replay reset, and fail-closed source-script-derived visual composite are implemented for this VB/TS page. This remains a Current-JS candidate, not acceptance: AVM1 execution, natural trace, feedback animation, audio, original-runtime fidelity, human review, and Owner approval are unestablished.'
                      : spanish
                        ? 'Esta página usa un candidato de comportamiento JavaScript mantenible y ligado a los scripts de la fuente. Los controles del producto y el reinicio completo de su estado con Repetir están implementados. El compuesto visual de comportamiento, la traza natural, el audio y la paridad del runtime original aún no están establecidos.'
                        : 'This page uses a maintainable JavaScript behavior candidate bound to the source scripts. Product controls and complete product-state reset on Replay are implemented. The behavior-aware visual composite, natural trace, audio, and original-runtime parity remain unestablished.'
                  : spanish
                    ? 'Esta página usa un candidato JavaScript de fotogramas estáticos ligado a la fuente. El ActionScript original, la traza natural, el audio y la semántica original de Replay aún no están establecidos; Replay solo reinicia el renderizador actual.'
                    : 'This page uses a source-bound static-frame JavaScript candidate. Original ActionScript, natural trace, audio, and original Replay semantics are not yet established; Replay only restarts the current renderer.'}
              </p>
            : null}
        </div> : null}
        <button onClick={restartTour} type="button">{spanish
          ? 'Reiniciar recorrido'
          : 'Restart tour'}</button>
      </>}
      totalPages={descriptor.course.activePageCount}
      tutorContext={tutorContext}
      visualSkin={skin}
      volume={volume}
    />
  </div>;
}

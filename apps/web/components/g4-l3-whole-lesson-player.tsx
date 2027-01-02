'use client';

import sourceHostIntroContracts from '../../../packages/demos/src/source-host-intro-contracts.generated.json';
import {loadAnimationModule} from '@helpmath/demos/animation-registry';
import {
  createMemoryOnlyLessonHost,
  type LessonHostDecision,
  type LessonHostRequest,
} from '@helpmath/demos/runtime';
import {clearQuizAttempt, clearQuizRecords, QuizPreviewProvider, quizNeedsAnswers, useQuizFinished} from '@helpmath/demos/quiz-record';
import {useCallback, useEffect, useMemo, useRef, useState} from 'react';

import {
  AnimationRuntime,
  INITIAL_ANIMATION_RUNTIME_PLAYBACK_STATE,
  type AnimationRuntimeNarrationRequest,
  type AnimationRuntimePlaybackState,
  type AnimationRuntimeSeekRequest,
} from '@/components/animation-runtime';
import {G4L3Page36ReadableView} from '@/components/g4-l3-readable-view';
import {G4L3Ts006ReadingSupport} from '@/components/g4-l3-ts006-reading-support';
import type {LegacyCalculatorEvidence} from '@/components/legacy-calculator';
import {
  LegacyKeyTermsBrowser,
  type LegacyKeyTermSelectionRequest,
} from '@/components/legacy-key-terms-browser';
import {LegacyResumePrompt} from '@/components/legacy-resume-prompt';
import {
  LegacyResponsiveLessonShell,
  lessonSectionSymbol,
  type LegacyLessonShellVisualSkin,
  type LessonShellSection,
  type LessonShellTool,
} from '@/components/legacy-responsive-lesson-shell';
import {useLearningEventRecorder} from '@/hooks/use-learning-event-recorder';
import {lessonPreviewHref} from '@/lib/teacher-lesson';
import {spanishLessonTitle} from '@/lib/spanish-lesson-titles';
import {useTrialLesson} from '@/components/auth/trial-demo';
import type {PublicAuthStatus} from '@/lib/auth-session';
import {
  G4_L3_LESSON,
  findG4L3Page,
  getG4L3PageLabel,
  getG4L3SectionLabel,
  type G4L3Locale,
} from '@/lib/g4-l3-lesson-navigation';
import {
  EMPTY_NOVA_CLIENT_CAPABILITIES,
  type NovaClientCapabilities,
} from '@/lib/nova-capabilities';
import {G4_L3_PAGE_36_READABLE_VIEW_SPEC} from '@/lib/g4-l3-readable-view';
import {G4_L3_TS006_PRODUCT, g4L3ProductLanguages} from '@/lib/g4-l3-ts006-product';
import {G4_L3_WHOLE_LESSON_PLAYER_DESCRIPTOR} from '@/lib/g4-l3-whole-lesson-player-descriptor';
import {
  tutorPageContext,
  type NovaTutorMode,
} from '@/lib/tutor-integration';
import {
  G4_L3_WHOLE_LESSON_STORAGE_KEY,
  completeG4L3Page,
  createInitialG4L3WholeLessonProgress,
  g4L3CompletionPercent,
  parseG4L3WholeLessonProgress,
  parseG4L3WholeLessonResumeCandidate,
  recordG4L3Replay,
  startG4L3LessonAtBeginning,
  visitG4L3Page,
  type G4L3WholeLessonProgress,
} from '@/lib/g4-l3-whole-lesson';
import {
  appendLegacyLessonHistory,
  takeLegacyLessonHistory,
} from '@/lib/legacy-shell-controls';
import {DEFAULT_WHOLE_LESSON_HOST_PRESENTATION} from '@/lib/whole-lesson-host-presentation';

// G4 L3 is registered as page-only. Retain the authored 109/76 pixel band
// measurements for cropping and asset alignment without rendering shell art.
const G4_L3_VISUAL_SKIN: LegacyLessonShellVisualSkin = Object.freeze({
  presentation: DEFAULT_WHOLE_LESSON_HOST_PRESENTATION,
  authoredStage: G4_L3_WHOLE_LESSON_PLAYER_DESCRIPTOR.stage,
  chromeAsset: G4_L3_WHOLE_LESSON_PLAYER_DESCRIPTOR.visualSkin.chromeAsset,
  chromeEvidence:
    G4_L3_WHOLE_LESSON_PLAYER_DESCRIPTOR.visualSkin.evidence.kind,
  chromeFooterHeight:
    G4_L3_WHOLE_LESSON_PLAYER_DESCRIPTOR.visualSkin.footer.height,
  chromeHeaderHeight:
    G4_L3_WHOLE_LESSON_PLAYER_DESCRIPTOR.visualSkin.header.height,
  chromeTitleBand:
    G4_L3_WHOLE_LESSON_PLAYER_DESCRIPTOR.visualSkin.header.title,
  controlAssets:
    G4_L3_WHOLE_LESSON_PLAYER_DESCRIPTOR.visualSkin.controls,
  backgroundCompanion:
    G4_L3_WHOLE_LESSON_PLAYER_DESCRIPTOR.visualSkin.backgroundCompanion,
  resumePrompt:
    G4_L3_WHOLE_LESSON_PLAYER_DESCRIPTOR.visualSkin.resumePrompt,
  exitPrompt:
    G4_L3_WHOLE_LESSON_PLAYER_DESCRIPTOR.visualSkin.exitPrompt,
  layoutId: G4_L3_WHOLE_LESSON_PLAYER_DESCRIPTOR.visualSkin.layoutId,
  sourceAnimationId:
    G4_L3_WHOLE_LESSON_PLAYER_DESCRIPTOR.visualSkin.evidence.sourceAnimationId,
  sourceSwfSha256:
    G4_L3_WHOLE_LESSON_PLAYER_DESCRIPTOR.visualSkin.evidence.sourceSwfSha256,
});
const G4_L3_REQUIRED_MEMBER_COUNT =
  G4_L3_WHOLE_LESSON_PLAYER_DESCRIPTOR.course.activePageCount;
const G4_L3_RELEASE_MEMBER_IDS = Object.freeze(
  G4_L3_LESSON.pages.map(({animationId}) => animationId),
);
const G4_L3_PAGE_INTERACTION_COMPANION_TARGET_ID =
  `${G4_L3_WHOLE_LESSON_PLAYER_DESCRIPTOR.course.domIdPrefix}-page-interaction-companion`;
const G4_L3_PAGE_INTERACTION_STAGE_TARGET_ID =
  `${G4_L3_WHOLE_LESSON_PLAYER_DESCRIPTOR.course.domIdPrefix}-page-interaction-stage`;
const G4_L3_CURRENT_JS_PAGE_COUNT =
  G4_L3_WHOLE_LESSON_PLAYER_DESCRIPTOR.pages.filter(
  (page) => page.rendererAvailability.kind === 'registered',
).length;
const G4_L3_CALCULATOR_EVIDENCE: LegacyCalculatorEvidence = Object.freeze({
  behaviorKind: 'ffdec-actionscript-static-candidate',
  sourceAnimationId:
    G4_L3_WHOLE_LESSON_PLAYER_DESCRIPTOR.visualSkin.evidence.sourceAnimationId,
  sourceSwfSha256:
    G4_L3_WHOLE_LESSON_PLAYER_DESCRIPTOR.visualSkin.evidence.sourceSwfSha256,
  panel: Object.freeze({
    asset:
      '/flash-assets/courses/shell-course-g04-l03-index-local/sprite-774/visual-001-87a19fa406ba.png',
    height: 488,
    sha256:
      '87a19fa406ba96dbefa3be9303ad3a69c8a6ea5f77dea539040368e4bc550a05',
    width: 363,
  }),
});
const SOURCE_STOP_KEYTERM_PLAYBACK =
  'source-stop-timeline-and-audio-until-explicit-resume' as const;
type SourceStopHold = Readonly<{
  animationId: string;
  entryId: string;
  requestRevision: number;
}>;

function learningEventProgress(progress: G4L3WholeLessonProgress) {
  return {
    completedPages: progress.completedAnimationIds.length,
    percent: Number(g4L3CompletionPercent(progress).toFixed(2)),
  } as const;
}

function learningSupportKind(tool: Exclude<LessonShellTool, null>) {
  return tool === 'calculator' ? 'calculator' as const
    : tool === 'key-terms' ? 'key-terms' as const
      : 'help' as const;
}

export function G4L3WholeLessonPlayer({
  authStatus = 'disabled',
  candidateMode,
  learningEventsEnabled = false,
  locale,
  novaCapabilities = EMPTY_NOVA_CLIENT_CAPABILITIES,
  novaTutorMode = 'focus',
  previewSection,
  releasePublished,
  reviewerMode = false,
  strictCompleteMemberCount,
}: {
  authStatus?: PublicAuthStatus;
  candidateMode: boolean;
  learningEventsEnabled?: boolean;
  locale: G4L3Locale;
  novaCapabilities?: NovaClientCapabilities;
  novaTutorMode?: NovaTutorMode;
  previewSection?: string;
  releasePublished: boolean;
  reviewerMode?: boolean;
  strictCompleteMemberCount: number;
}) {
  const [progress, setProgress] = useState(
    createInitialG4L3WholeLessonProgress(locale),
  );
  const [hydrated, setHydrated] = useState(false);
  const [resumeCandidate, setResumeCandidate] =
    useState<G4L3WholeLessonProgress | null>(null);
  const [resumeDecision, setResumeDecision] =
    useState<'checking' | 'prompt' | 'resolved'>('checking');
  const [mapOpen, setMapOpen] = useState(false);
  const [activeTool, setActiveTool] = useState<LessonShellTool>(null);
  const [keyTermSelectionRequest, setKeyTermSelectionRequest] =
    useState<LegacyKeyTermSelectionRequest | null>(null);
  const [sourceStopHold, setSourceStopHold] =
    useState<SourceStopHold | null>(null);
  const [paused, setPaused] = useState(false);
  const [motionRequested, setMotionRequested] = useState(false);
  const [tutorEngaged, setTutorEngaged] = useState(false);
  const [volume, setVolume] = useState(.8);
  const [playbackState, setPlaybackState] =
    useState<AnimationRuntimePlaybackState>(
      INITIAL_ANIMATION_RUNTIME_PLAYBACK_STATE,
    );
  const [seekRequest, setSeekRequest] =
    useState<AnimationRuntimeSeekRequest | null>(null);
  const [narrationRequest, setNarrationRequest] =
    useState<AnimationRuntimeNarrationRequest | null>(null);
  const [runtimeEpoch, setRuntimeEpoch] = useState(0);
  const [lessonFinished, setLessonFinished] = useState(false);
  const initialPageFocusSkippedRef = useRef(false);
  const pendingScrubberFocusRef = useRef<
    'section-scrubber' | null
  >(null);
  const resumeFocusAfterDecisionRef = useRef(false);
  const lessonPlayerRef = useRef<HTMLDivElement>(null);
  const pageHeadingRef = useRef<HTMLHeadingElement>(null);
  const seekRequestIdRef = useRef(0);
  const narrationRequestIdRef = useRef(0);
  const keyTermSelectionRevisionRef = useRef(0);
  const pageInteractionReturnFocusRef = useRef<HTMLElement | null>(null);
  const lessonNavigationHistoryRef = useRef<readonly string[]>([]);
  const learningLifecycleStartedRef = useRef(false);
  const lastLearningPageViewRef = useRef<string | null>(null);
  const lessonExitRecordedRef = useRef(false);
  const pendingPageCompletionRef = useRef<string | null>(null);
  const currentPage = findG4L3Page(progress.currentAnimationId)
    ?? G4_L3_LESSON.pages[0]!;
  const currentAnimationId = currentPage.animationId;
  // Include source-driven stops for key terms, but not a manual pause.
  const trial = useTrialLesson(
    hydrated && resumeDecision === 'resolved' &&
    playbackState.playbackProgress !== null &&
    (!paused || sourceStopHold?.animationId === currentAnimationId),
  );
  const currentIndex = currentPage.globalPageOrdinal - 1;
  const previousPage = G4_L3_LESSON.pages[currentIndex - 1] ?? null;
  const nextPage = G4_L3_LESSON.pages[currentIndex + 1] ?? null;
  const currentSection = G4_L3_LESSON.sections.find(
    (section) => section.code === currentPage.sectionCode,
  )!;
  const currentLabel = getG4L3PageLabel(currentPage, progress.language);
  const completed = new Set(progress.completedAnimationIds);
  const visited = new Set(progress.visitedAnimationIds);
  const completedCount = progress.completedAnimationIds.length;
  const allPagesComplete =
    completedCount === G4_L3_LESSON.activePageCount;
  const completionPercent = g4L3CompletionPercent(progress);
  const spanish = progress.language === 'es';
  const currentLearningProgress = useMemo(
    () => learningEventProgress(progress),
    [progress],
  );
  const {
    flush: flushLearningEvents,
    pendingCount: pendingLearningEventCount,
    record: recordLearningEvent,
    status: learningEventStatus,
  } = useLearningEventRecorder({
    enabled: learningEventsEnabled,
    locale: progress.language,
    mode: novaTutorMode,
    presentation: DEFAULT_WHOLE_LESSON_HOST_PRESENTATION,
  });
  const learningEventContextRef = useRef({
    activeTool,
    animationId: currentAnimationId,
    progress: currentLearningProgress,
    record: recordLearningEvent,
  });
  useEffect(() => {
    learningEventContextRef.current = {
      activeTool,
      animationId: currentAnimationId,
      progress: currentLearningProgress,
      record: recordLearningEvent,
    };
  }, [activeTool, currentAnimationId, currentLearningProgress, recordLearningEvent]);
  const lessonHostIdentity = `${currentAnimationId}\u0000${progress.language}`;
  const pagesBySection = useMemo(() => Object.fromEntries(
    G4_L3_LESSON.sections.map((section) => [
      section.code,
      G4_L3_LESSON.pages.filter((page) => page.sectionCode === section.code),
    ]),
  ), []);
  const lessonHost = useMemo(() => {
    const separator = lessonHostIdentity.indexOf('\u0000');
    const animationId = lessonHostIdentity.slice(0, separator);
    const language = lessonHostIdentity.slice(separator + 1) as G4L3Locale;
    return createMemoryOnlyLessonHost({
      releaseId: G4_L3_WHOLE_LESSON_PLAYER_DESCRIPTOR.releaseId,
      releaseMemberIds: G4_L3_RELEASE_MEMBER_IDS,
      currentAnimationId: animationId,
      enabledCapabilities: ['keyterm', 'audio'],
      initialLanguage: language,
      mode: 'audit',
      releasePublished: false,
    });
  }, [lessonHostIdentity]);
  const handlePausedChange = useCallback((nextPaused: boolean) => {
    if (!nextPaused) setSourceStopHold(null);
    setPaused(nextPaused);
  }, []);
  const resetPageInteractionHost = useCallback(() => {
    lessonHost.dispatch({type: 'close-keyterm'});
    pageInteractionReturnFocusRef.current = null;
    setKeyTermSelectionRequest(null);
    setSourceStopHold(null);
  }, [lessonHost]);
  const handleLessonHostRequest = useCallback((
    request: LessonHostRequest,
    context?: Readonly<{trigger?: HTMLElement}>,
  ): LessonHostDecision => {
    const decision = lessonHost.dispatch(request);
    if (decision.status !== 'allowed' || request.type !== 'open-keyterm') {
      return decision;
    }
    const hostAnimationId = decision.state.currentAnimationId;
    keyTermSelectionRevisionRef.current += 1;
    const requestRevision = keyTermSelectionRevisionRef.current;
    pageInteractionReturnFocusRef.current =
      context?.trigger?.isConnected ? context.trigger : null;
    setKeyTermSelectionRequest({
      entryId: request.entryId,
      revision: requestRevision,
      sourceAnimationId: hostAnimationId,
    });
    if (request.playbackDisposition === SOURCE_STOP_KEYTERM_PLAYBACK) {
      setSourceStopHold({
        animationId: hostAnimationId,
        entryId: request.entryId,
        requestRevision,
      });
      setPaused(true);
      setSeekRequest(null);
    }
    setActiveTool('key-terms');
    const learningContext = learningEventContextRef.current;
    if (learningContext.activeTool !== 'key-terms') {
      learningContext.record({
        type: 'support.used',
        page: {animationId: hostAnimationId},
        progress: learningContext.progress,
        support: {kind: 'key-terms', action: 'opened'},
      });
    }
    return decision;
  }, [lessonHost]);
  const handleShellToolChange = useCallback((tool: LessonShellTool) => {
    const returnFocusTarget = pageInteractionReturnFocusRef.current;
    pageInteractionReturnFocusRef.current = null;
    if (activeTool === 'key-terms' && tool !== 'key-terms') {
      lessonHost.dispatch({type: 'close-keyterm'});
      setKeyTermSelectionRequest(null);
    }
    if (activeTool !== tool) {
      const learningContext = learningEventContextRef.current;
      if (activeTool) {
        learningContext.record({
          type: 'support.used',
          page: {animationId: learningContext.animationId},
          progress: learningContext.progress,
          support: {kind: learningSupportKind(activeTool), action: 'closed'},
        });
      }
      if (tool) {
        learningContext.record({
          type: 'support.used',
          page: {animationId: learningContext.animationId},
          progress: learningContext.progress,
          support: {kind: learningSupportKind(tool), action: 'opened'},
        });
      }
    }
    setActiveTool(tool);
    if (tool !== null || !returnFocusTarget?.isConnected) return;
    window.requestAnimationFrame(() => {
      if (returnFocusTarget.isConnected) {
        returnFocusTarget.focus({preventScroll: true});
      }
    });
  }, [activeTool, lessonHost]);
  const handleMapOpenChange = useCallback((open: boolean) => {
    if (open !== mapOpen) {
      const learningContext = learningEventContextRef.current;
      learningContext.record({
        type: 'support.used',
        page: {animationId: learningContext.animationId},
        progress: learningContext.progress,
        support: {kind: 'lesson-map', action: open ? 'opened' : 'closed'},
      });
    }
    setMapOpen(open);
  }, [mapOpen]);
  const handleTutorEngagementChange = useCallback((engaged: boolean) => {
    if (engaged !== tutorEngaged) {
      const learningContext = learningEventContextRef.current;
      learningContext.record({
        type: 'support.used',
        page: {animationId: learningContext.animationId},
        progress: learningContext.progress,
        support: {
          kind: 'nova-tutor',
          action: engaged ? 'opened' : 'closed',
        },
      });
    }
    setTutorEngaged(engaged);
  }, [tutorEngaged]);
  const recordLearningPageView = useCallback((nextProgress: G4L3WholeLessonProgress) => {
    const animationId = nextProgress.currentAnimationId;
    const pageViewKey = `${nextProgress.language}:${animationId}`;
    if (lastLearningPageViewRef.current === pageViewKey) return;
    lastLearningPageViewRef.current = pageViewKey;
    recordLearningEvent({type: 'page.viewed', page: {animationId},
      progress: learningEventProgress(nextProgress)});
  }, [recordLearningEvent]);
  const beginLearningLifecycle = useCallback((
    nextProgress: G4L3WholeLessonProgress,
    resumed: boolean,
  ) => {
    const nextLearningProgress = learningEventProgress(nextProgress);
    if (!learningLifecycleStartedRef.current) {
      learningLifecycleStartedRef.current = true;
      recordLearningEvent({
        type: 'lesson.initialized',
        progress: nextLearningProgress,
      });
    }
    if (resumed) {
      recordLearningEvent({
        type: 'lesson.resumed',
        progress: nextLearningProgress,
      });
    }
    recordLearningPageView(nextProgress);
  }, [recordLearningEvent, recordLearningPageView]);
  const recordLessonExit = useCallback(() => {
    // A pending saved-position decision has not started this lesson visit.
    if (!learningLifecycleStartedRef.current || lessonExitRecordedRef.current) return;
    lessonExitRecordedRef.current = true;
    const learningContext = learningEventContextRef.current;
    learningContext.record({
      type: 'lesson.exited',
      page: {animationId: learningContext.animationId},
      progress: learningContext.progress,
    });
  }, []);

  useEffect(() => {
    let active = true;
    let serialized: string | null = null;
    if (!previewSection) try {
      serialized = window.localStorage.getItem(
        G4_L3_WHOLE_LESSON_STORAGE_KEY,
      );
    } catch {
      // Storage can be blocked by browser policy. The in-memory learner
      // session remains fully functional.
    }
    const candidate = parseG4L3WholeLessonResumeCandidate(
      serialized,
      locale,
    );
    const savedProgress = candidate ??
      parseG4L3WholeLessonProgress(serialized, locale);
    const previewPage = previewSection && G4_L3_LESSON.pages.find(
      (page) => page.sectionCode === previewSection,
    );
    const storedProgress = previewPage
      ? visitG4L3Page(savedProgress, previewPage.animationId)
      : savedProgress;
    queueMicrotask(() => {
      if (!active) return;
      if (candidate) {
        // Keep the saved page behind the decision card. If the learner uses a
        // lesson control instead of either card action, that control acts on
        // the page they actually saved rather than silently starting at Page 1.
        setProgress(candidate);
        setResumeCandidate(candidate);
        setResumeDecision('prompt');
      } else {
        setProgress(storedProgress);
        setResumeDecision('resolved');
      }
      setHydrated(true);
    });
    return () => {
      active = false;
    };
  }, [locale, previewSection]);

  useEffect(() => {
    if (!hydrated || previewSection || resumeDecision !== 'resolved') return;
    try {
      window.localStorage.setItem(
        G4_L3_WHOLE_LESSON_STORAGE_KEY,
        JSON.stringify(progress),
      );
    } catch {
      // Persistence is optional; never block lesson navigation when local
      // storage is disabled or full.
    }
  }, [hydrated, previewSection, progress, resumeDecision]);

  useEffect(() => {
    if (!hydrated || resumeDecision !== 'resolved') return;
    beginLearningLifecycle(progress, false);
  }, [beginLearningLifecycle, hydrated, progress, resumeDecision]);

  useEffect(() => {
    if (!learningEventsEnabled) return;
    const handlePageHide = () => {
      recordLessonExit();
      void flushLearningEvents({keepalive: true});
    };
    const handlePageShow = (event: PageTransitionEvent) => {
      if (!event.persisted) return;
      if (learningLifecycleStartedRef.current) {
        lessonExitRecordedRef.current = false;
        recordLearningEvent({
          type: 'lesson.resumed',
          progress: currentLearningProgress,
        });
      }
      void flushLearningEvents();
    };
    window.addEventListener('pagehide', handlePageHide);
    window.addEventListener('pageshow', handlePageShow);
    return () => {
      window.removeEventListener('pagehide', handlePageHide);
      window.removeEventListener('pageshow', handlePageShow);
    };
  }, [
    currentLearningProgress,
    flushLearningEvents,
    learningEventsEnabled,
    recordLearningEvent,
    recordLessonExit,
  ]);

  useEffect(() => {
    if (!learningEventsEnabled) return;
    return () => {
      if (!learningLifecycleStartedRef.current) return;
      // Client navigation unmounts the lesson without dispatching pagehide.
      // The shared exit guard also prevents duplicate events on document exit.
      recordLessonExit();
      void flushLearningEvents({keepalive: true});
    };
  }, [flushLearningEvents, learningEventsEnabled, recordLessonExit]);

  useEffect(() => {
    if (nextPage) void loadAnimationModule(nextPage.animationId);
  }, [nextPage]);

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
  }, [currentPage.animationId, hydrated]);

  useEffect(() => {
    if (
      resumeDecision !== 'resolved' ||
      !resumeFocusAfterDecisionRef.current
    ) return;
    resumeFocusAfterDecisionRef.current = false;
    const frame = window.requestAnimationFrame(() => {
      pageHeadingRef.current?.focus({preventScroll: true});
    });
    return () => window.cancelAnimationFrame(frame);
  }, [resumeDecision]);

  const navigateToPage = (
    animationId: string,
    recordHistory: boolean,
  ) => {
    if (recordHistory) {
      lessonNavigationHistoryRef.current = appendLegacyLessonHistory(
        lessonNavigationHistoryRef.current,
        currentPage.animationId,
        animationId,
      );
    }
    setProgress((value) => visitG4L3Page(value, animationId));
    setRuntimeEpoch((value) => value + 1);
    setLessonFinished(false);
    setMapOpen(false);
    resetPageInteractionHost();
    setActiveTool(null);
    setPaused(false);
    setMotionRequested(false);
    setPlaybackState(INITIAL_ANIMATION_RUNTIME_PLAYBACK_STATE);
    setSeekRequest(null);
    setNarrationRequest(null);
  };
  const selectPage = (animationId: string, fromScrubber = false) => {
    const visit = () => {
      if (fromScrubber) pendingScrubberFocusRef.current = 'section-scrubber';
      navigateToPage(animationId, true);
    };
    if (animationId === currentAnimationId || trial.guard(visit)) visit();
  };
  const selectSectionPageOrdinal = (sectionPageOrdinal: number) => {
    const destination = currentSectionPages[sectionPageOrdinal - 1];
    if (!destination || destination.animationId === currentAnimationId) return;
    selectPage(destination.animationId, true);
  };

  // Completion is earned by watching, never by pressing. The runtime reports
  // the moment a page's animation reaches its end frame, which is the only
  // thing that fills the progress strip.
  const completeCurrentPage = useCallback(() => {
    const completionAnimationId = progress.currentAnimationId;
    // The Final Quiz counts when its questions are answered, not when it appears.
    if (quizNeedsAnswers(completionAnimationId)) return;
    if (!hydrated || resumeDecision !== 'resolved') {
      pendingPageCompletionRef.current = completionAnimationId;
      return;
    }
    pendingPageCompletionRef.current = null;
    // A cached renderer can finish in its child effect before
    // the parent's initialization effect. Initialize before recording completion.
    beginLearningLifecycle(progress, false);
    if (!progress.completedAnimationIds.includes(completionAnimationId)) {
      const nextProgress = completeG4L3Page(progress, completionAnimationId);
      recordLearningEvent({
        type: 'page.completed',
        page: {animationId: completionAnimationId},
        progress: learningEventProgress(nextProgress),
      });
    }
    setProgress((value) => completeG4L3Page(value, completionAnimationId));
  }, [beginLearningLifecycle, hydrated, progress,
    recordLearningEvent, resumeDecision]);

  useQuizFinished(currentAnimationId, completeCurrentPage);

  useEffect(() => {
    if (!hydrated || resumeDecision !== 'resolved') return;
    const pending = pendingPageCompletionRef.current;
    pendingPageCompletionRef.current = null;
    // A hydration/resume decision may have replaced the initial placement.
    if (pending === currentAnimationId) completeCurrentPage();
  }, [completeCurrentPage, currentAnimationId, hydrated, resumeDecision]);

  // Next only moves. It does not also mean "I have finished this page", so a
  // learner who clicks past a page keeps an honest progress strip.
  const advanceToNextPage = () => {
    if (!nextPage && lessonFinished) return;
    if (nextPage && !trial.guard(advanceToNextPage)) return;
    if (nextPage) {
      lessonNavigationHistoryRef.current = appendLegacyLessonHistory(
        lessonNavigationHistoryRef.current,
        currentPage.animationId,
        nextPage.animationId,
      );
      setProgress((value) => visitG4L3Page(value, nextPage.animationId));
    }
    setRuntimeEpoch((value) => value + 1);
    setMapOpen(false);
    resetPageInteractionHost();
    setActiveTool(null);
    setPaused(false);
    setMotionRequested(false);
    setPlaybackState(INITIAL_ANIMATION_RUNTIME_PLAYBACK_STATE);
    setSeekRequest(null);
    setNarrationRequest(null);
    if (!nextPage) {
      setLessonFinished(true);
      if (completedCount === G4_L3_LESSON.activePageCount) {
        recordLearningEvent({
          type: 'lesson.completed',
          progress: currentLearningProgress,
        });
      }
    }
  };

  const replayCurrentPage = () => {
    // The page mounts again, which would otherwise bring the answers back.
    // A teacher preview leaves the student's saved answers alone.
    if (!previewSection) clearQuizAttempt(currentPage.animationId);
    setProgress((value) => recordG4L3Replay(value, currentPage.animationId));
    setRuntimeEpoch((value) => value + 1);
    resetPageInteractionHost();
    setActiveTool(null);
    setPaused(false);
    setMotionRequested(true);
    setPlaybackState(INITIAL_ANIMATION_RUNTIME_PLAYBACK_STATE);
    setSeekRequest(null);
    setNarrationRequest(null);
  };

  const playCurrentPage = () => {
    setMotionRequested(true);
    handlePausedChange(false);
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
    setSourceStopHold(null);
    setPaused(false);
  };

  const toggleNarration = (action?: 'play' | 'stop') => {
    recordLearningEvent({
      type: 'support.used',
      page: {animationId: currentAnimationId},
      progress: currentLearningProgress,
      support: {
        kind: 'read-aloud',
        action: playbackState.narration === 'playing' ? 'closed' : 'used',
      },
    });
    narrationRequestIdRef.current += 1;
    setNarrationRequest({
      action: action ?? (playbackState.narration === 'playing' ? 'stop' : 'play'),
      requestId: narrationRequestIdRef.current,
    });
  };

  const finishResumeDecision = (
    nextProgress: G4L3WholeLessonProgress,
    focusPageHeading = true,
  ) => {
    resumeFocusAfterDecisionRef.current = focusPageHeading;
    setProgress(nextProgress);
    setResumeCandidate(null);
    setResumeDecision('resolved');
    setRuntimeEpoch((value) => value + 1);
    setLessonFinished(false);
    setMapOpen(false);
    resetPageInteractionHost();
    setActiveTool(null);
    setPaused(false);
    setMotionRequested(false);
    setPlaybackState(INITIAL_ANIMATION_RUNTIME_PLAYBACK_STATE);
    setSeekRequest(null);
    setNarrationRequest(null);
    lessonNavigationHistoryRef.current = [];
  };
  const continueFromSavedPosition = () => {
    if (!resumeCandidate) return;
    beginLearningLifecycle(resumeCandidate, true);
    finishResumeDecision(resumeCandidate);
  };
  const startFromBeginning = () => {
    if (!resumeCandidate) return;
    if (currentIndex !== 0 && !trial.guard(startFromBeginning)) return;
    const nextProgress = startG4L3LessonAtBeginning(resumeCandidate);
    beginLearningLifecycle(nextProgress, false);
    finishResumeDecision(nextProgress);
  };
  const continueFromSavedPositionForControl = () => {
    if (resumeDecision !== 'prompt' || !resumeCandidate) return;
    beginLearningLifecycle(resumeCandidate, true);
    finishResumeDecision(resumeCandidate, false);
  };

  const learningHomeHref = (spanish ? '/es' : '/')
    + (previewSection ? '?role=teacher&screen=prep' : '');
  const returnToPreviousLocation = () => {
    const transition = takeLegacyLessonHistory(
      lessonNavigationHistoryRef.current,
    );
    if (transition.previousAnimationId) {
      if (!trial.guard(returnToPreviousLocation)) return;
      lessonNavigationHistoryRef.current = transition.history;
      navigateToPage(transition.previousAnimationId, false);
      return;
    }
    if (window.history.length > 1) {
      window.history.back();
      return;
    }
    window.location.assign(learningHomeHref);
  };
  const exitToLearningHome = () => window.location.assign(learningHomeHref);

  const restartLesson = () => {
    if (currentIndex !== 0 && !trial.guard(restartLesson)) return;
    const confirmed = window.confirm(spanish
      ? '¿Reiniciar la lección y borrar el progreso guardado en este navegador?'
      : 'Restart the lesson and clear progress saved in this browser?');
    if (!confirmed) return;
    if (!previewSection) clearQuizRecords(G4_L3_LESSON.pages.map(page => page.animationId));
    const nextProgress = createInitialG4L3WholeLessonProgress(progress.language);
    recordLearningEvent({
      type: 'lesson.initialized',
      progress: learningEventProgress(nextProgress),
    });
    lastLearningPageViewRef.current = null;
    setProgress(nextProgress);
    setRuntimeEpoch((value) => value + 1);
    setLessonFinished(false);
    setMapOpen(false);
    resetPageInteractionHost();
    setActiveTool(null);
    setPaused(false);
    setMotionRequested(false);
    setPlaybackState(INITIAL_ANIMATION_RUNTIME_PLAYBACK_STATE);
    setSeekRequest(null);
    setNarrationRequest(null);
    lessonNavigationHistoryRef.current = [];
  };

  // The course map is the only section-level navigation. It already lists the
  // eight sections with progress ticks, so the section heading itself jumps to
  // the section instead of a separate tab strip repeating the same eight names.
  const mapPanel = <div className="lesson-shell2__map-content">
    {G4_L3_LESSON.sections.map((section) => {
      const label = getG4L3SectionLabel(section, progress.language);
      const sectionComplete = pagesBySection[section.code]!.every((page) =>
        completed.has(page.animationId)
      );
      return <section key={section.code}>
        <h3>
          <button
            aria-current={section.code === currentSection.code ? 'step' : undefined}
            className="lesson-shell2__map-section-jump"
            data-complete={sectionComplete ? 'true' : 'false'}
            data-section-code={section.code}
            onClick={() => selectPage(section.firstActiveAnimationId)}
            type="button"
          >
            <span aria-hidden="true">{lessonSectionSymbol(section.code, section.order)}</span>
            <span lang={spanish && spanishLessonTitle(label.text) ? 'es' : label.sourceLanguage}>{(spanish && spanishLessonTitle(label.text)) || label.text}</span>
          </button>
          <span className="lesson-shell2__map-section-count" data-complete={sectionComplete ? 'true' : 'false'}>
            <span className="sr-only">{spanish ? 'Páginas completadas: ' : 'Pages complete: '}</span>
            {pagesBySection[section.code]!.filter((page) => completed.has(page.animationId)).length}/{pagesBySection[section.code]!.length}
          </span>
        </h3>
        <ol start={pagesBySection[section.code]![0]!.globalPageOrdinal}>
          {pagesBySection[section.code]!.map((page) => {
            const labelText = getG4L3PageLabel(page, progress.language);
            return <li key={page.animationId}>
              <button
                aria-current={page.animationId === currentPage.animationId ? 'step' : undefined}
                data-animation-id={page.animationId}
                data-complete={completed.has(page.animationId) ? 'true' : 'false'}
                data-global-page-ordinal={page.globalPageOrdinal}
                data-section-code={page.sectionCode}
                data-spanish-title-status={page.spanishTitleStatus}
                data-visited={visited.has(page.animationId) ? 'true' : 'false'}
                onClick={() => selectPage(page.animationId)}
                type="button"
              >
                <span>{completed.has(page.animationId) ? '✓' : page.globalPageOrdinal}</span>
                <span lang={spanish && spanishLessonTitle(labelText.text) ? 'es' : labelText.sourceLanguage}>{(spanish && spanishLessonTitle(labelText.text)) || labelText.text}</span>
              </button>
            </li>;
          })}
        </ol>
      </section>;
    })}
  </div>;

  const vocabularyPages = pagesBySection.VB ?? [];
  const showKeyTermEvidence = reviewerMode || candidateMode;
  const keyTermsPanel = <div className="lesson-shell2__key-terms">
    <LegacyKeyTermsBrowser key={progress.language} locale={progress.language}
      showEvidenceNotes={showKeyTermEvidence}
      selectionRequest={keyTermSelectionRequest} />
    <details className="lesson-shell2__lesson-vocabulary-links">
      <summary>{!showKeyTermEvidence
        ? (spanish ? 'Vocabulario de la lección' : 'Lesson vocabulary')
        : spanish
        ? 'Páginas de vocabulario verificadas de esta lección'
        : 'Verified lesson vocabulary pages'}</summary>
      {showKeyTermEvidence ? <p>{spanish
        ? 'Estas páginas de Palabras importantes sí conservan el orden exacto del XML del curso y permanecen separadas del glosario general candidato.'
        : 'These Important Words pages preserve exact course-XML order and remain separate from the grade-wide glossary candidate.'}</p> : null}
      <ol>
        {vocabularyPages.map((page) => {
          const label = getG4L3PageLabel(page, progress.language);
          return <li key={page.animationId}>
            <button onClick={() => selectPage(page.animationId)} type="button">
              <span>{page.globalPageOrdinal}</span>
              <span lang={label.sourceLanguage}>{label.text}</span>
            </button>
          </li>;
        })}
      </ol>
    </details>
  </div>;

  const currentSectionLabel = getG4L3SectionLabel(
    currentSection,
    progress.language,
  );
  const currentSectionPages = pagesBySection[currentSection.code] ?? [];
  const currentSectionPosition = currentSectionPages.findIndex(
    (page) => page.animationId === currentPage.animationId,
  ) + 1;
  const tutorContext = novaCapabilities.text
    ? tutorPageContext({
        releaseId: G4_L3_WHOLE_LESSON_PLAYER_DESCRIPTOR.releaseId,
        grade: G4_L3_WHOLE_LESSON_PLAYER_DESCRIPTOR.course.grade,
        lesson: G4_L3_WHOLE_LESSON_PLAYER_DESCRIPTOR.course.lesson,
        animationId: currentPage.animationId,
        sectionCode: currentPage.sectionCode,
        sectionTitle: currentSectionLabel.text,
        globalPageOrdinal: currentPage.globalPageOrdinal,
        activePageCount: G4_L3_WHOLE_LESSON_PLAYER_DESCRIPTOR.course.activePageCount,
        pageTitle: currentLabel.text,
        pageTitleEnglish: currentPage.titleEnglish,
        pageTitleSpanish: currentPage.titleSpanish,
        locale: progress.language,
        pageTitleUsesEnglishFallback: currentLabel.usesEnglishFallback,
      })
    : undefined;
  const translatedHeading = spanish && currentLabel.usesEnglishFallback
    ? spanishLessonTitle(currentLabel.text)
    : undefined;
  const pageHeading = <div>
    <p lang={currentSectionLabel.sourceLanguage}>
      {(spanish && spanishLessonTitle(currentSectionLabel.text)) || currentSectionLabel.text}
      <span aria-hidden="true" className="lesson-shell2__section-position">
        {' · '}{currentSectionPosition} {spanish ? 'de' : 'of'}{' '}
        {currentSectionPages.length}
      </span>
    </p>
    <h1 lang={translatedHeading ? 'es' : currentLabel.sourceLanguage} ref={pageHeadingRef} tabIndex={-1}>
      {translatedHeading ?? currentLabel.text}
    </h1>
    {currentLabel.usesEnglishFallback && !translatedHeading
      ? <p
          className={currentPage.animationId === G4_L3_TS006_PRODUCT.animationId
            ? 'g4-l3-ts006-language-note'
            : undefined}
          lang="es"
        >{currentPage.animationId === G4_L3_TS006_PRODUCT.animationId
          ? 'Texto original en inglés.'
          : 'La fuente no proporciona un título de página en español; se conserva el título original en inglés.'}</p>
      : null}
  </div>;

  const productLanguages = g4L3ProductLanguages(currentPage.animationId, progress.language);
  const stage = <AnimationRuntime
    motionRequested={motionRequested}
    animationId={currentPage.animationId}
    audioLanguage={productLanguages.audioLanguage}
    key={`${currentPage.animationId}:${runtimeEpoch}`}
        labels={{
      replay: spanish ? 'Repetir' : 'Replay',
      reduced: spanish
        ? 'El movimiento está reducido según la preferencia del dispositivo.'
        : 'Motion is reduced to match this device preference.',
      prototype: spanish ? 'MVP de lección' : 'Lesson MVP',
      unavailable: spanish
        ? 'Este módulo no está disponible.'
        : 'This lesson module is unavailable.',
          loading: spanish ? 'Cargando página…' : 'Loading page…',
        }}
        loadedSwfHostAsset={currentPage.xmlBackgroundText
          ? G4_L3_WHOLE_LESSON_PLAYER_DESCRIPTOR.visualSkin
              .backgroundCompanion?.loadedSwfHostAsset
          : undefined}
    moduleKey={currentPage.animationId}
    narrationRequest={narrationRequest}
    onLessonHostRequest={handleLessonHostRequest}
    onPlaybackComplete={completeCurrentPage}
    onPlaybackStateChange={setPlaybackState}
    onReplay={() => setProgress((value) =>
      recordG4L3Replay(value, currentPage.animationId)
    )}
    pageInteractionCompanionTargetId={
      G4_L3_PAGE_INTERACTION_COMPANION_TARGET_ID
    }
    pageInteractionStageTargetId={G4_L3_PAGE_INTERACTION_STAGE_TARGET_ID}
    paused={trial.dialogOpen || paused || resumeDecision !== 'resolved'}
    presentation="legacy-shell"
    query={{lang: productLanguages.visualLanguage, seed: Object.hasOwn(sourceHostIntroContracts,currentPage.animationId) ? String((progress.replayCounts[currentPage.animationId] ?? 0) % 5) : '0'}}
    seekRequest={seekRequest}
    uiLanguage={progress.language}
    volume={volume}
  />;
  const resumePage = resumeCandidate
    ? findG4L3Page(resumeCandidate.currentAnimationId)
    : null;
  const resumePageDisplayLabel = resumePage
    ? getG4L3PageLabel(resumePage, progress.language)
    : null;
  const resumePromptEvidence =
    G4_L3_WHOLE_LESSON_PLAYER_DESCRIPTOR.visualSkin.resumePrompt;
  const stageOverlay = resumeDecision === 'prompt' &&
      resumeCandidate &&
      resumePage &&
      resumePageDisplayLabel &&
      resumePromptEvidence
      ? <LegacyResumePrompt
        evidence={resumePromptEvidence}
        lessonControlsRemainAvailable
        locale={progress.language}
        onContinue={continueFromSavedPosition}
        onStartAtBeginning={startFromBeginning}
        resumePage={resumePage.globalPageOrdinal}
        resumePageLabel={resumePageDisplayLabel.text}
        resumePageLabelLanguage={resumePageDisplayLabel.sourceLanguage}
      />
    : undefined;

  const helpPanel = <div className="lesson-shell2__help">
    <p>{spanish
      ? 'Usa Anterior y Siguiente para recorrer las 39 páginas en orden. Repetir reinicia solamente la página actual.'
      : 'Use Previous and Next to move through all 39 pages in order. Replay resets only the current page.'}</p>
    <p>{spanish
      ? 'Cada página se marca como completa cuando termina su animación; no hay nada que pulsar. La barra de progreso se guarda en este navegador y los eventos se sincronizan de forma seudónima con el LRS cuando está disponible.'
      : 'Each page marks itself complete when its animation finishes; there is nothing to press. The progress bar is stored in this browser, while pseudonymous events sync to the LRS when available.'}</p>
    <p>{spanish
      ? 'Este panel accesible reemplaza de forma segura el antiguo enlace de ayuda externo; no ejecuta URLs heredadas.'
      : 'This accessible panel safely replaces the legacy external help link; it does not execute legacy URLs.'}</p>
  </div>;
  const sourceStopNotice =
    sourceStopHold?.animationId === currentAnimationId
      ? <section
          aria-live="polite"
          data-source-stop-entry-id={sourceStopHold.entryId}
          data-source-stop-request-revision={sourceStopHold.requestRevision}
          data-source-stop-resume="explicit-current-js-control"
          style={{
            background: '#fff8cf',
            border: '2px solid #8d6400',
            borderRadius: 12,
            color: '#3f2b00',
            marginBlock: 12,
            padding: 14,
          }}
        >
          <strong>{spanish
            ? 'La animación permanece pausada.'
            : 'The animation remains paused.'}</strong>
          <p style={{margin: '6px 0 10px'}}>{spanish
            ? 'Cerrar Términos clave no reanuda esta página. Usa Reanudar animación cuando estés listo.'
            : 'Closing Key Terms does not resume this page. Use Resume animation when you are ready.'}</p>
          <button
            data-source-stop-resume-control="true"
            onClick={() => handlePausedChange(false)}
            type="button"
          >
            {spanish ? 'Reanudar animación' : 'Resume animation'}
          </button>
        </section>
      : undefined;
  // Which pages offer reading support is a descriptor fact now, not a
  // comparison the player performs. A lesson that declares it gets the support
  // slot without this component learning about another animation id.
  // The spine shows the lesson's own named sequence. State comes from the
  // pages already completed, so it never asserts progress the learner has not
  // actually made.
  const shellSections: LessonShellSection[] = G4_L3_LESSON.sections.map(
    (section) => {
      const pages = G4_L3_LESSON.pages.filter(
        (page) => page.sectionCode === section.code,
      );
      const isCurrent = section.code === currentPage.sectionCode;
      const allComplete = pages.every(
        (page) => completed.has(page.animationId),
      );
      const label = getG4L3SectionLabel(section, progress.language);
      return {
        code: section.code,
        title: label.text,
        titleLanguage: label.sourceLanguage,
        state: isCurrent ? 'current' : allComplete ? 'complete' : 'upcoming',
        onSelect: () => selectPage(section.firstActiveAnimationId),
      };
    },
  );
  const readableViewDeclaration = G4_L3_WHOLE_LESSON_PLAYER_DESCRIPTOR.pages
    .find((page) => page.animationId === currentPage.animationId)?.readableView;
  const readableSupport =
    readableViewDeclaration?.specId === G4_L3_PAGE_36_READABLE_VIEW_SPEC.animationId
      ? <G4L3Page36ReadableView
          key={`${currentPage.animationId}:${progress.language}`}
          locale={progress.language}
        />
      : undefined;
  const ts006ReadingSupport = currentPage.animationId === G4_L3_TS006_PRODUCT.animationId
    ? <G4L3Ts006ReadingSupport locale={progress.language} />
    : undefined;
  const learningSupport = sourceStopNotice || readableSupport || ts006ReadingSupport
    ? <>{sourceStopNotice}{readableSupport}{ts006ReadingSupport}</>
    : undefined;

  return <div
    data-current-animation-id={currentPage.animationId}
    data-current-page={currentPage.globalPageOrdinal}
    data-current-replay-count={progress.replayCounts[currentPage.animationId] ?? 0}
    data-hydrated={hydrated ? 'true' : 'false'}
    data-lesson-player="g4-l3-whole-lesson-mvp"
    data-learning-event-pending={pendingLearningEventCount}
    data-learning-event-status={learningEventStatus}
    data-learning-record-sync={learningEventsEnabled ? 'xapi-lrs' : 'disabled'}
    data-progress-kind="learner-session"
    data-progress-storage="local-device-only"
    data-resume-decision={resumeDecision}
    data-source-stop-hold={
      sourceStopHold?.animationId === currentAnimationId ? 'true' : 'false'
    }
    lang={progress.language}
    ref={lessonPlayerRef}
  >
    <LegacyResponsiveLessonShell
      activeTool={activeTool}
      audioAvailable={playbackState.audioAvailable}
      authStatus={authStatus}
      backgroundCompanionVisible={currentPage.xmlBackgroundText}
      calculatorEvidence={G4_L3_CALCULATOR_EVIDENCE}
      candidateMode={candidateMode}
      reviewerMode={reviewerMode}
      completionLabel={spanish
        ? `${completedCount} de ${G4_L3_LESSON.activePageCount} páginas completas`
        : `${completedCount} of ${G4_L3_LESSON.activePageCount} pages complete`}
      completionPercent={completionPercent}
      courseContext={{
        courseTitle:
          G4_L3_WHOLE_LESSON_PLAYER_DESCRIPTOR.course.labels[
            progress.language
          ],
        pageTitle: currentLabel,
        section: {
          title: currentSectionLabel,
        },
      }}
      courseHref={previewSection
        ? lessonPreviewHref(G4_L3_WHOLE_LESSON_PLAYER_DESCRIPTOR.course.href, previewSection)
        : G4_L3_WHOLE_LESSON_PLAYER_DESCRIPTOR.course.href}
      teacherPreview={Boolean(previewSection)}
      currentAnimationId={currentPage.animationId}
      currentPage={currentPage.globalPageOrdinal}
      finishedNotice={lessonFinished
        ? <section aria-live="polite" className="lesson-shell2__finished">
            <span aria-hidden="true">★</span>
            <div>
              <h2>{allPagesComplete
                ? (spanish ? '¡Lección completada!' : 'Lesson complete!')
                : (spanish
                    ? 'Llegaste al final del recorrido.'
                    : 'You reached the end of this journey.')}</h2>
              <p>{allPagesComplete
                ? (spanish
                    ? 'Has completado las 39 páginas en este navegador.'
                    : 'You completed all 39 pages in this browser.')
                : (spanish
                    ? `Has completado ${completedCount} de 39 páginas. Usa Todas las páginas para volver a las páginas que aún están pendientes.`
                    : `You completed ${completedCount} of 39 pages. Use All pages to return to pages that are still in progress.`)}</p>
            </div>
          </section>
        : undefined}
      gradeLessonLabel={spanish
        ? `Grado ${G4_L3_WHOLE_LESSON_PLAYER_DESCRIPTOR.course.grade} · Lección ${G4_L3_WHOLE_LESSON_PLAYER_DESCRIPTOR.course.lesson}`
        : `Grade ${G4_L3_WHOLE_LESSON_PLAYER_DESCRIPTOR.course.grade} · Lesson ${G4_L3_WHOLE_LESSON_PLAYER_DESCRIPTOR.course.lesson}`}
      helpPanel={helpPanel}
      idPrefix={G4_L3_WHOLE_LESSON_PLAYER_DESCRIPTOR.course.domIdPrefix}
      keyTermsPanel={keyTermsPanel}
      learningSupport={learningSupport}
      locale={progress.language}
      mapOpen={mapOpen}
      mapPanel={mapPanel}
      sections={shellSections}
      sectionProgress={{
        code: currentSection.code,
        currentPage: Math.max(1, currentSectionPosition),
        label: getG4L3SectionLabel(currentSection, progress.language).text,
        onPageSelect: selectSectionPageOrdinal,
        totalPages: currentSectionPages.length,
      }}
      narrationStatus={playbackState.narration}
      novaCapabilities={novaCapabilities}
      novaTutorMode={novaTutorMode}
      nextControlLabel={lessonFinished
        ? allPagesComplete
          ? (spanish ? 'Lección terminada' : 'Lesson finished')
          : (spanish ? 'Recorrido finalizado' : 'Journey ended')
        : nextPage
          ? (spanish ? 'Página siguiente' : 'Next page')
          : allPagesComplete
            ? (spanish ? 'Terminar la lección' : 'Finish lesson')
            : (spanish ? 'Finalizar este recorrido' : 'Finish this journey')}
      nextDisabled={!nextPage && lessonFinished}
      nextLabel={lessonFinished
        ? allPagesComplete
          ? (spanish ? 'Lección terminada ✓' : 'Lesson finished ✓')
          : (spanish ? 'Recorrido finalizado ✓' : 'Journey ended ✓')
        : nextPage
          ? (spanish ? 'Siguiente →' : 'Next →')
          : allPagesComplete
            ? (spanish ? 'Terminar ✓' : 'Finish ✓')
            : (spanish ? 'Finalizar recorrido ✓' : 'End journey ✓')}
      onMapOpenChange={handleMapOpenChange}
      onHeaderBack={returnToPreviousLocation}
      onExit={exitToLearningHome}
      onNarrationToggle={toggleNarration}
      onNext={advanceToNextPage}
      onPausedChange={handlePausedChange}
      onPlay={playCurrentPage}
      onPlaybackResumeFromInspection={resumeFromInspectedFrame}
      onPlaybackSeek={inspectFrame}
      onPrevious={() => previousPage && selectPage(previousPage.animationId)}
      onReplay={replayCurrentPage}
      onToolChange={handleShellToolChange}
      onTutorEngagementChange={handleTutorEngagementChange}
      onVolumeChange={setVolume}
      pageComplete={completed.has(currentPage.animationId)}
      pageInteractionCompanionTargetId={
        G4_L3_PAGE_INTERACTION_COMPANION_TARGET_ID
      }
      pageInteractionStageTargetId={G4_L3_PAGE_INTERACTION_STAGE_TARGET_ID}
      pageHeading={pageHeading}
      paused={paused || resumeDecision !== 'resolved' || Boolean(playbackState.motionPaused)}
      motionPaused={playbackState.motionPaused}
      playbackFrame={playbackState.frame}
      playbackFrameCount={playbackState.frameCount}
      playbackFrameDomain={playbackState.frameDomain}
      playbackInspectionActive={seekRequest !== null}
      playbackSeekAvailable={playbackState.seekAvailable}
      playbackStepFrames={playbackState.stepFrames}
      playbackTransportMode={playbackState.transportMode}
      previousDisabled={!previousPage}
      releaseBoundary={{
        currentJsCandidate:
          G4_L3_CURRENT_JS_PAGE_COUNT ===
            G4_L3_WHOLE_LESSON_PLAYER_DESCRIPTOR.course.activePageCount,
        currentJsPageCount: G4_L3_CURRENT_JS_PAGE_COUNT,
        publicRelease: releasePublished,
        releaseId: G4_L3_WHOLE_LESSON_PLAYER_DESCRIPTOR.releaseId,
        requiredMemberCount: G4_L3_REQUIRED_MEMBER_COUNT,
        strictCompleteMemberCount,
        strictCompletion:
          strictCompleteMemberCount === G4_L3_REQUIRED_MEMBER_COUNT,
      }}
      runtimeAvailable
      stage={<QuizPreviewProvider value={Boolean(previewSection)}>{stage}</QuizPreviewProvider>}
      stageOverlay={stageOverlay}
      stageOverlayControlsEnabled={resumeDecision === 'prompt'}
      onStageOverlayControlIntent={continueFromSavedPositionForControl}
      status={<>
        <div>
          <p>
            {/* The shell renders this footer only in candidate mode, so the
                published-lesson wording it used to carry is unreachable. */}
            <strong>{spanish ? 'Estado del paquete:' : 'Package status:'}</strong>{' '}
            {spanish
              ? 'MVP actual de JavaScript; no es una declaración de fidelidad estricta ni de publicación pública.'
              : 'Current JavaScript MVP; this is not a strict-fidelity or public-release claim.'}
          </p>
          <p>{spanish
            ? 'La barra de progreso permanece en este navegador. Los eventos de aprendizaje se sincronizan de forma seudónima con el LRS; no incluyen conversaciones de Nova, voz, fotos ni respuestas de texto libre.'
            : 'The progress bar stays in this browser. Pseudonymous learning events sync to the LRS; they exclude Nova conversations, voice, photos, and free-text answers.'}</p>
          <p data-learning-record-indicator={learningEventStatus}>{spanish
            ? `Registro de aprendizaje: ${
                learningEventStatus === 'synced' ? 'sincronizado'
                  : learningEventStatus === 'syncing' ? 'sincronizando'
                    : learningEventStatus === 'offline' ? 'en cola sin conexión'
                      : learningEventStatus === 'disabled' ? 'no configurado'
                        : learningEventStatus === 'error' ? 'no disponible'
                          : pendingLearningEventCount > 0 ? `${pendingLearningEventCount} en cola`
                            : 'listo'
              }.`
            : `Learning record: ${
                learningEventStatus === 'synced' ? 'synced'
                  : learningEventStatus === 'syncing' ? 'syncing'
                    : learningEventStatus === 'offline' ? 'queued offline'
                      : learningEventStatus === 'disabled' ? 'not configured'
                        : learningEventStatus === 'error' ? 'unavailable'
                          : pendingLearningEventCount > 0 ? `${pendingLearningEventCount} queued`
                            : 'ready'
              }.`}</p>
        </div>
        <button onClick={restartLesson} type="button">{spanish ? 'Reiniciar toda la lección' : 'Restart entire lesson'}</button>
      </>}
      totalPages={G4_L3_WHOLE_LESSON_PLAYER_DESCRIPTOR.course.activePageCount}
      tutorContext={tutorContext}
      visualLanguage={productLanguages.visualLanguage}
      visualSkin={G4_L3_VISUAL_SKIN}
      volume={volume}
    />
  </div>;
}

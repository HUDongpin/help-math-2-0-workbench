'use client';

import {track} from '@vercel/analytics';
import {
  ChevronDown, CircleMinus, Compass, ListChecks, MessageCircleOff,
  MousePointerClick, Thermometer, X, type LucideIcon,
} from 'lucide-react';
import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type MouseEvent,
  type PointerEvent,
  type Ref,
  type RefObject,
} from 'react';

import {
  boundedNovaHistory,
  prepareNovaFrame,
  type NovaConversationEntry,
} from '@/lib/nova-client';
import {AskMyTeacher} from '@/components/ask-my-teacher';
import {NovaMarkdown} from '@/components/nova-markdown';
import {NovaQuestionsToTap} from '@/components/nova-questions-to-tap';
import {
  isNovaTutorModel,
  NOVA_DIRECT_OPENAI_MODEL,
  NOVA_TUTOR_DISPLAY_NAME,
  novaTutorProvider,
  type NovaTutorModel,
} from '@/lib/nova-provider-contract';
import type {NovaClientCapabilities} from '@/lib/nova-capabilities';
import type {NovaSkillLevel, NovaTutorInputMethod} from '@/lib/nova-request-schema';
import {
  tutorContextSummary,
  type NovaTutorMode,
  type TutorFrameSnapshot,
  type TutorPageContext,
} from '@/lib/tutor-integration';

interface SpeechRecognitionAlternativeLike {
  readonly transcript: string;
}

interface SpeechRecognitionResultLike {
  readonly isFinal: boolean;
  readonly length: number;
  readonly [index: number]: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionResultListLike {
  readonly length: number;
  readonly [index: number]: SpeechRecognitionResultLike;
}

interface SpeechRecognitionEventLike {
  readonly resultIndex: number;
  readonly results: SpeechRecognitionResultListLike;
}

interface SpeechRecognitionErrorEventLike {
  readonly error: string;
}

interface SpeechRecognitionLike {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  maxAlternatives: number;
  onend: (() => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  abort(): void;
  start(): void;
  stop(): void;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionLike;

type NovaSpeechTelemetryStatus =
  | 'aborted'
  | 'confirmed-send'
  | 'draft-ready'
  | 'listening-started'
  | 'network-error'
  | 'no-speech'
  | 'permission-denied'
  | 'recognition-error'
  | 'start-failed';

declare global {
  interface Window {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  }
}

function subscribeToSpeechRecognitionAvailability() {
  return () => undefined;
}

function speechRecognitionAvailableInBrowser() {
  return Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);
}

function speechRecognitionUnavailableOnServer() {
  return false;
}

function recordNovaSpeechStatus(
  status: NovaSpeechTelemetryStatus,
  locale: 'en' | 'es',
) {
  // Never add transcript, question, context, course, or learner identity here.
  track('nova_speech_status', {locale, status});
}

class NovaClientError extends Error {
  constructor(readonly code: string) {
    super(code);
    this.name = 'NovaClientError';
  }
}

function MicrophoneIcon() {
  return <svg aria-hidden="true" viewBox="0 0 24 24">
    <path d="M12 14a3 3 0 0 0 3-3V5a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3Zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.9V21h2v-3.1A7 7 0 0 0 19 11Z" />
  </svg>;
}

function tutorPlacementKey(context: TutorPageContext) {
  return `${context.releaseId}:${context.globalPageOrdinal}:${context.animationId}`;
}

function frameMatchesContext(
  frame: TutorFrameSnapshot | null | undefined,
  context: TutorPageContext,
): frame is TutorFrameSnapshot {
  return Boolean(
    frame &&
    frame.releaseId === context.releaseId &&
    frame.globalPageOrdinal === context.globalPageOrdinal &&
    frame.animationId === context.animationId,
  );
}

/**
 * Provider-neutral Nova identity: Nova the Star, chosen by the Owner on
 * 2027-01-01 to replace the star in a speech bubble. The blue circle shows on
 * light surfaces; globals.css hides it on the Nova Tutor button. The mark
 * carries no provider claim; HELP Math's server contract independently remains
 * locked to GPT-6.1 Terra. Source: design/brand/nova-tutor-logo-20270101.
 */
export function NovaTutorBrand() {
  return <span aria-hidden="true" className="lesson-shell2__nova-brand">
    <span className="lesson-shell2__nova-orbit">
      <svg className="lesson-shell2__nova-mark" focusable="false" viewBox="0 0 64 64">
        <circle className="lesson-shell2__nova-mark-disc" cx="32" cy="32" fill="#1768d4" r="32" />
        <g transform="rotate(-8 32 33)">
          <path d="M32.00 14.00L39.17 24.13L51.02 27.82L43.60 37.77L43.76 50.18L32.00 46.20L20.24 50.18L20.40 37.77L12.98 27.82L24.83 24.13Z" fill="#f8cb4b" stroke="#f8cb4b" strokeLinejoin="round" strokeWidth="9" />
          <ellipse cx="26" cy="32" fill="#14213d" rx="2.7" ry="3.7" />
          <ellipse cx="38" cy="32" fill="#14213d" rx="2.7" ry="3.7" />
          <ellipse cx="21.6" cy="38.2" fill="#ef6a5b" rx="2.7" ry="1.9" />
          <ellipse cx="42.4" cy="38.2" fill="#ef6a5b" rx="2.7" ry="1.9" />
          <path d="M26.8 38.6Q32 44 37.2 38.6" fill="none" stroke="#14213d" strokeLinecap="round" strokeWidth="2.6" />
        </g>
      </svg>
    </span>
    <span className="lesson-shell2__nova-brand-name">Nova Tutor</span>
  </span>;
}

function novaErrorMessage(locale: 'en' | 'es', code: string) {
  const spanish = locale === 'es';
  switch (code) {
    case 'NOVA_NOT_CONFIGURED':
      return spanish
        ? 'Nova Tutor no está configurado ahora. Pide ayuda a tu docente e inténtalo más tarde.'
        : 'Nova Tutor is not configured right now. Ask your teacher for help and try again later.';
    case 'NOVA_TIMEOUT':
      return spanish
        ? 'Nova Tutor tardó demasiado. Inténtalo de nuevo.'
        : 'Nova Tutor took too long. Please try again.';
    case 'NOVA_BUSY':
      return spanish
        ? 'Nova Tutor está ocupado. Espera un momento e inténtalo de nuevo.'
        : 'Nova Tutor is busy. Wait a moment and try again.';
    case 'NOVA_COURSE_NOT_AVAILABLE':
      return spanish
        ? 'Nova Tutor no está disponible para esta lección. Sigue usando los apoyos de la página.'
        : 'Nova Tutor is not available for this lesson. Keep using the supports on this page.';
    case 'NOVA_FRAME_NOT_AVAILABLE':
      return spanish
        ? 'No se puede compartir el fotograma actual. Quita el fotograma y envía solo el texto.'
        : 'The current lesson frame cannot be shared. Remove it and send text only.';
    case 'VALIDATION_ERROR':
      return spanish
        ? 'Esta pregunta no coincide con la página actual. Actualiza la lección e inténtalo de nuevo.'
        : 'This question does not match the current page. Refresh the lesson and try again.';
    case 'REQUEST_TOO_LARGE':
      return spanish
        ? 'Esta pregunta no pudo enviarse. Acórtala o quita el fotograma e inténtalo de nuevo.'
        : 'This question could not be sent. Shorten it or remove the lesson frame and try again.';
    case 'ORIGIN_DENIED':
      return spanish
        ? 'La comprobación de seguridad de esta sesión falló. Actualiza la página e inténtalo de nuevo.'
        : 'This session failed a security check. Refresh the page and try again.';
    case 'INVALID_RESPONSE':
      return spanish
        ? 'La respuesta de Nova Tutor no se pudo leer de forma segura. Inténtalo de nuevo.'
        : 'Nova Tutor’s reply could not be read safely. Please try again.';
    case 'NETWORK_ERROR':
      return spanish
        ? 'No se pudo conectar con Nova Tutor. Revisa tu conexión e inténtalo de nuevo.'
        : 'Could not connect to Nova Tutor. Check your connection and try again.';
    case 'NOVA_UNAVAILABLE':
      return spanish
        ? 'El servicio de Nova Tutor no está disponible temporalmente. Inténtalo de nuevo.'
        : 'Nova Tutor’s service is temporarily unavailable. Please try again.';
    default:
      return spanish
        ? 'Nova Tutor no pudo responder de forma segura. Inténtalo de nuevo.'
        : 'Nova Tutor could not respond safely. Please try again.';
  }
}

/** Errors that sending the same words again cannot fix. */
const NOVA_FINAL_ERRORS = new Set([
  'NOVA_NOT_CONFIGURED',
  'NOVA_COURSE_NOT_AVAILABLE',
  'NOVA_FRAME_NOT_AVAILABLE',
  'VALIDATION_ERROR',
  'REQUEST_TOO_LARGE',
  'ORIGIN_DENIED',
]);

/**
 * The lesson shell owns this state, so closing the panel or changing page
 * keeps the chat. It stays in memory only, and a new `scope` (another lesson,
 * mode, language or account) starts an empty one.
 */
export function useNovaConversation({
  context,
  locale,
  mode,
  answered = false,
  onAnswered,
  onProviderConfirmed,
  readPageText,
  scope,
  skillLevel,
}: {
  context: TutorPageContext | undefined;
  locale: 'en' | 'es';
  mode: NovaTutorMode;
  /** The scored question on this page is answered, so Nova may explain it. */
  answered?: boolean;
  /** Nova has answered on the page where the question was asked. */
  onAnswered?: () => void;
  onProviderConfirmed?: (model: NovaTutorModel) => void;
  readPageText?: () => string;
  scope: string;
  /** Only the level leaves the page, with no name, score or answers. */
  skillLevel?: NovaSkillLevel;
}) {
  const [conversation, setConversation] = useState<NovaConversationEntry[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  // The failed question, when sending it again could work.
  const [failed, setFailed] = useState<{message: string; context: TutorPageContext} | null>(null);
  const [lastModel, setLastModel] = useState<NovaTutorModel | null>(null);
  // The page of the latest answer, which may not be the page now on screen.
  const [lastContext, setLastContext] = useState<TutorPageContext | null>(null);
  // Whether that answer came after the learner had answered the question.
  const [explained, setExplained] = useState(false);
  const [shownScope, setShownScope] = useState(scope);
  const conversationRef = useRef<NovaConversationEntry[]>([]);
  const busyRef = useRef(false);
  const requestRef = useRef<AbortController | null>(null);

  // Clear during render, so one account never sees another account's chat.
  if (shownScope !== scope) {
    setShownScope(scope);
    setConversation([]);
    setBusy(false);
    setError('');
    setFailed(null);
    setLastModel(null);
    setLastContext(null);
    setExplained(false);
  }

  useEffect(() => () => {
    requestRef.current?.abort();
    requestRef.current = null;
    conversationRef.current = [];
    busyRef.current = false;
  }, [scope]);

  const askNova = useCallback(async (
    rawMessage: string,
    frame?: TutorFrameSnapshot,
    inputMethod: NovaTutorInputMethod = 'typed',
  ) => {
    const message = rawMessage.trim().slice(0, 1_200);
    if (!context || !message || busyRef.current) return false;

    busyRef.current = true;
    setBusy(true);
    setError('');
    setFailed(null);
    // Show the pending question immediately. Only completed exchanges belong
    // in subsequent requests, including when a learner retries a failed send.
    // Quiz questions stay on quiz pages: an ordinary page has no hint-only rule.
    const history = boundedNovaHistory(context.assessment
      ? conversationRef.current
      : conversationRef.current.filter((entry) => !entry.assessment));
    const assessment = context.assessment;
    const pending: NovaConversationEntry[] = [
      ...conversationRef.current,
      {role: 'user', text: message, assessment},
    ];
    setConversation(pending);
    const controller = new AbortController();
    requestRef.current = controller;
    const pageText = readPageText?.() ?? '';

    try {
      const response = await fetch('/api/nova', {
        method: 'POST',
        headers: {'content-type': 'application/json'},
        body: JSON.stringify({
          locale,
          mode,
          message,
          history,
          context,
          ...(skillLevel ? {skillLevel} : {}),
          ...(answered ? {answered} : {}),
          // Only words HELP Math already shows; never what a learner typed.
          ...(pageText ? {pageText} : {}),
          // Preserve the historical typed-text wire shape. Only a transcript
          // that reached the explicit Send action carries this content-free
          // provenance marker; no raw audio ever enters the request.
          ...(inputMethod === 'speech-to-draft' ? {inputMethod} : {}),
          ...(frame ? {frame: {
            releaseId: frame.releaseId,
            animationId: frame.animationId,
            globalPageOrdinal: frame.globalPageOrdinal,
            dataUrl: frame.dataUrl,
            width: frame.width,
            height: frame.height,
          }} : {}),
        }),
        cache: 'no-store',
        credentials: 'same-origin',
        signal: controller.signal,
      });

      let payload: unknown;
      try {
        payload = await response.json();
      } catch {
        if (response.status === 429) throw new NovaClientError('NOVA_BUSY');
        throw new NovaClientError('INVALID_RESPONSE');
      }

      if (!response.ok) {
        const code = payload && typeof payload === 'object' &&
            'error' in payload && payload.error && typeof payload.error === 'object' &&
            'code' in payload.error && typeof payload.error.code === 'string'
          ? payload.error.code
          : 'NOVA_UNAVAILABLE';
        throw new NovaClientError(code);
      }

      if (
        !payload || typeof payload !== 'object' ||
        !('ok' in payload) || payload.ok !== true ||
        !('reply' in payload) || typeof payload.reply !== 'string' ||
        !payload.reply.trim() ||
        !('model' in payload) || !isNovaTutorModel(payload.model)
      ) {
        throw new NovaClientError('INVALID_RESPONSE');
      }

      // Null means the chat was cleared while waiting: restore nothing.
      if (controller.signal.aborted) return null;
      conversationRef.current = [
        ...pending,
        {role: 'assistant', text: payload.reply.trim(), assessment},
      ];
      setConversation(conversationRef.current);
      setLastModel(payload.model);
      setLastContext(context);
      setExplained(answered);
      onProviderConfirmed?.(payload.model);
      onAnswered?.();
      return true;
    } catch (caught) {
      if (controller.signal.aborted) return null;
      const code = caught instanceof NovaClientError
        ? caught.code
        : 'NETWORK_ERROR';
      setConversation(conversationRef.current);
      setError(novaErrorMessage(locale, code));
      setFailed(NOVA_FINAL_ERRORS.has(code) ? null : {message, context});
      return false;
    } finally {
      if (requestRef.current === controller) {
        requestRef.current = null;
        busyRef.current = false;
        setBusy(false);
      }
    }
  }, [answered, context, locale, mode, onAnswered, onProviderConfirmed, readPageText, skillLevel]);

  // Offer a retry only on the page where the question was asked, so a quiz
  // question is never sent again from a page without the hint-only rule.
  const retryQuestion = failed && context &&
      failed.context.releaseId === context.releaseId &&
      failed.context.globalPageOrdinal === context.globalPageOrdinal
    ? failed.message
    : null;

  const hintsOnly = Boolean(context?.assessment && !answered);
  return {answered, askNova, busy, conversation, error, explained, hintsOnly, lastContext, lastModel, retryQuestion};
}

export type NovaConversation = ReturnType<typeof useNovaConversation>;

function useNovaSpeech({
  busy,
  enabled,
  locale,
  onDraft,
  onNotice,
}: {
  busy: boolean;
  enabled: boolean;
  locale: 'en' | 'es';
  onDraft: (transcript: string) => void;
  onNotice: (notice: string) => void;
}) {
  const [listening, setListening] = useState(false);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const speechDraftReadyRef = useRef(false);
  const browserSupportsSpeech = useSyncExternalStore(
    subscribeToSpeechRecognitionAvailability,
    speechRecognitionAvailableInBrowser,
    speechRecognitionUnavailableOnServer,
  );
  const availability = enabled && browserSupportsSpeech
    ? 'available' as const
    : 'unavailable' as const;

  useEffect(() => () => {
    speechDraftReadyRef.current = false;
    const recognition = recognitionRef.current;
    if (!recognition) return;
    recognition.onend = null;
    recognition.onerror = null;
    recognition.onresult = null;
    recognition.abort();
    recognitionRef.current = null;
  }, []);

  useEffect(() => {
    if (enabled) return;
    speechDraftReadyRef.current = false;
    const recognition = recognitionRef.current;
    if (!recognition) return;
    recognition.onend = null;
    recognition.onerror = null;
    recognition.onresult = null;
    recognition.abort();
    recognitionRef.current = null;
    setListening(false);
  }, [enabled]);

  const stopListening = useCallback(() => {
    const recognition = recognitionRef.current;
    if (!recognition) return;
    try {
      recognition.stop();
    } catch {
      // A rapid second activation can arrive after the browser has already
      // begun stopping the same recognition session. Its onend handler owns
      // the final state cleanup, so there is nothing else to do here.
    }
  }, []);

  const confirmDraftSend = useCallback((): NovaTutorInputMethod => {
    if (!speechDraftReadyRef.current) return 'typed';
    speechDraftReadyRef.current = false;
    recordNovaSpeechStatus('confirmed-send', locale);
    return 'speech-to-draft';
  }, [locale]);

  const reconcileDraftOrigin = useCallback((draft: string) => {
    // Ordinary edits still belong to the learner-confirmed speech-to-draft
    // workflow. Clearing the field ends that provenance so later typed text
    // is not mislabeled as voice input in server observability.
    if (!draft.trim()) speechDraftReadyRef.current = false;
  }, []);

  const restoreDraft = useCallback((text: string, method: NovaTutorInputMethod) => {
    speechDraftReadyRef.current = method === 'speech-to-draft';
    onDraft(text);
  }, [onDraft]);

  const startListening = useCallback(() => {
    if (!enabled || availability !== 'available' || busy) return;
    if (recognitionRef.current) {
      stopListening();
      return;
    }

    const Recognition = window.SpeechRecognition ?? window.webkitSpeechRecognition;
    if (!Recognition) {
      onNotice(locale === 'es'
        ? 'El reconocimiento de voz no está disponible en este navegador. Escribe tu pregunta.'
        : 'Speech recognition is not available in this browser. Type your question instead.');
      return;
    }

    const recognition = new Recognition();
    recognition.lang = locale === 'es' ? 'es-US' : 'en-US';
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;
    recognitionRef.current = recognition;
    let latestTranscript = '';
    let finalized = false;

    const finishWithTranscript = () => {
      const transcript = latestTranscript.trim();
      if (!transcript || finalized) return;
      finalized = true;
      onDraft(transcript);
      speechDraftReadyRef.current = true;
      recordNovaSpeechStatus('draft-ready', locale);
      onNotice(locale === 'es'
        ? 'Se añadió la transcripción. Revísala y luego pulsa Enviar.'
        : 'Transcript added. Review it, then press Send.');
    };

    recognition.onresult = (event) => {
      const parts: string[] = [];
      let finalResult = false;
      for (let index = event.resultIndex; index < event.results.length; index += 1) {
        const result = event.results[index];
        const transcript = result[0]?.transcript?.trim();
        if (transcript) parts.push(transcript);
        if (result.isFinal) finalResult = true;
      }
      if (parts.length) {
        latestTranscript = parts.join(' ').slice(0, 1_200);
        onDraft(latestTranscript);
      }
      if (finalResult) {
        finishWithTranscript();
        stopListening();
      }
    };
    recognition.onerror = (event) => {
      const denied = event.error === 'not-allowed' ||
        event.error === 'service-not-allowed' ||
        event.error === 'audio-capture';
      recordNovaSpeechStatus(
        denied
          ? 'permission-denied'
          : event.error === 'no-speech'
            ? 'no-speech'
            : event.error === 'network'
              ? 'network-error'
              : event.error === 'aborted'
                ? 'aborted'
                : 'recognition-error',
        locale,
      );
      if (event.error !== 'aborted') {
        finalized = true;
        onNotice(denied
          ? (locale === 'es'
              ? 'El navegador no permitió el micrófono. Permite el acceso o escribe tu pregunta.'
              : 'The browser did not allow microphone access. Allow it or type your question.')
          : (locale === 'es'
              ? 'No se detectó una pregunta clara. Inténtalo de nuevo o escribe.'
              : 'No clear question was detected. Try again or type instead.'));
      }
    };
    recognition.onend = () => {
      finishWithTranscript();
      recognitionRef.current = null;
      setListening(false);
    };

    try {
      recognition.start();
      setListening(true);
      recordNovaSpeechStatus('listening-started', locale);
      onNotice(locale === 'es'
        ? 'Escuchando… La transcripción se añadirá como borrador para que la revises.'
        : 'Listening… The transcript will be added as a draft for your review.');
    } catch {
      recognitionRef.current = null;
      setListening(false);
      recordNovaSpeechStatus('start-failed', locale);
      onNotice(locale === 'es'
        ? 'No se pudo iniciar el micrófono. Escribe tu pregunta.'
        : 'The microphone could not start. Type your question instead.');
    }
  }, [availability, busy, enabled, locale, onDraft, onNotice, stopListening]);

  return {
    availability,
    confirmDraftSend,
    listening,
    reconcileDraftOrigin,
    restoreDraft,
    startListening,
  };
}

function useTutorPanelFocus(modal: boolean) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!modal) return;
    const panel = panelRef.current;
    if (!panel) return;
    closeRef.current?.focus({preventScroll: true});
    const keepFocusInside = (event: globalThis.KeyboardEvent) => {
      if (event.key !== 'Tab') return;
      const controls = [...panel.querySelectorAll<HTMLElement>(
        'button:not([disabled]), input:not([disabled]), textarea:not([disabled]), summary, [href], [tabindex]:not([tabindex="-1"])',
      )].filter((control) =>
        !control.hidden && control.offsetParent !== null && control.tabIndex >= 0
      );
      if (!controls.length) return;
      const first = controls[0];
      const last = controls.at(-1)!;
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    panel.addEventListener('keydown', keepFocusInside);
    return () => panel.removeEventListener('keydown', keepFocusInside);
  }, [modal]);

  return {closeRef, panelRef};
}

/**
 * On a phone, the chat opens at half height with the lesson above it. The
 * learner drags the header, or presses its handle, to change the height.
 */
function useTutorSheet(panelRef: RefObject<HTMLElement | null>, modal: boolean) {
  const [tall, setTall] = useState(false);
  const justDragged = useRef(false);

  // Bring the lesson into the space above the sheet, then put the page back.
  useEffect(() => {
    if (!modal) return;
    const stage = panelRef.current?.closest('.lesson-shell2')
      ?.querySelector('.lesson-shell2__legacy-stage');
    if (!stage) return;
    const before = window.scrollY;
    window.scrollTo({
      behavior: 'instant',
      top: before + stage.getBoundingClientRect().top - 8,
    });
    return () => window.scrollTo({behavior: 'instant', top: before});
  }, [modal, panelRef]);

  // A quick drag leaves the header at once, so follow the pointer everywhere.
  const startDrag = (down: PointerEvent<HTMLElement>) => {
    const panel = panelRef.current;
    if (!down.isPrimary || down.button !== 0 || !panel) return;
    const startY = down.clientY;
    const startHeight = panel.getBoundingClientRect().height;
    const listeners = new AbortController();
    const {signal} = listeners;
    justDragged.current = false;

    const finish = (event: globalThis.PointerEvent, settle: boolean) => {
      if (event.pointerId !== down.pointerId) return;
      listeners.abort();
      if (!justDragged.current) return;
      const distance = startY - event.clientY;
      delete panel.dataset.novaSheetDragging;
      panel.style.removeProperty('height');
      if (settle && Math.abs(distance) > 40) setTall(distance > 0);
    };
    window.addEventListener('pointermove', (event) => {
      if (event.pointerId !== down.pointerId) return;
      const distance = startY - event.clientY;
      // A small movement is still a tap.
      if (!justDragged.current && Math.abs(distance) < 6) return;
      justDragged.current = true;
      panel.dataset.novaSheetDragging = 'true';
      panel.style.height = `${startHeight + distance}px`;
    }, {signal});
    window.addEventListener('pointerup', (event) => finish(event, true), {signal});
    window.addEventListener('pointercancel', (event) => finish(event, false), {signal});
  };

  return {
    tall,
    setTall,
    startDrag,
    /** A drag that starts and ends on the handle also counts as a click on it. */
    onHandleClick: (event: MouseEvent<HTMLElement>) => {
      if (event.detail > 0 && justDragged.current) return;
      setTall(!tall);
    },
  };
}

function NovaPanelHeader({closeRef, locale, mode, onClose, sheet}: {
  closeRef: Ref<HTMLButtonElement>;
  locale: 'en' | 'es';
  mode: 'hints' | 'chat';
  onClose: () => void;
  sheet?: ReturnType<typeof useTutorSheet>;
}) {
  const es = locale === 'es';
  return <header className="lesson-shell2__nova-panel-header" onPointerDown={sheet?.startDrag}>
    <div data-nova-header-mode={mode}>
      <h2 aria-label="Nova Tutor"><NovaTutorBrand /></h2>
      {mode === 'hints'
        ? <p>{es ? 'Pistas' : 'Lesson hints'}</p>
        : <span className="lesson-shell2__nova-kind">{es ? 'IA' : 'AI'}</span>}
    </div>
    <button type="button" className="lesson-shell2__nova-close" ref={closeRef}
      aria-label={es ? 'Cerrar Nova Tutor' : 'Close Nova Tutor'} onClick={onClose}>
      <X aria-hidden="true" size={22} />
    </button>
    {sheet && <button
      aria-expanded={sheet.tall}
      aria-label={es ? 'Panel de Nova Tutor más alto' : 'Taller Nova Tutor panel'}
      className="lesson-shell2__nova-sheet-handle"
      onClick={sheet.onHandleClick}
      type="button"
    />}
  </header>;
}

/** This is product help, never an AI response. It receives no provider, prompt,
 * voice, screenshot, learner record or conversation props. */
export function NovaLessonHelp({
  animationId, id, locale, modal, onClose, page, pageTitle, pageLanguage,
}: {
  animationId: string;
  id: string;
  locale: 'en' | 'es';
  modal: boolean;
  onClose: () => void;
  page: number;
  pageTitle: string;
  pageLanguage: string;
}) {
  const es = locale === 'es';
  const {closeRef, panelRef} = useTutorPanelFocus(modal);
  const tips: [LucideIcon, string, string][] = animationId === 'course-g04-l03-in-010' ? [
    [Thermometer, es ? '¿Dónde está el cero?' : 'Where is zero?',
      es ? 'En un termómetro, 0\u00a0°F está entre −10\u00a0°F y 10\u00a0°F. ¿Qué temperaturas quedan debajo del cero?'
        : 'Find 0\u00a0°F on the thermometer. Which cities are below zero?'],
    [CircleMinus, es ? '¿Qué significa el signo menos?' : 'What does minus mean?',
      es ? 'El signo − indica que la temperatura está bajo cero. ¿Cuál es más baja, −4\u00a0°F o −18\u00a0°F?'
        : 'A minus sign means below zero. Which is colder, −4\u00a0°F or −18\u00a0°F?'],
    [MousePointerClick, es ? '¿Cómo ubico una ciudad?' : 'How do I place a city?',
      es ? 'Mira su temperatura. Desde 0\u00a0°F, sube si es positiva y baja si es negativa.'
        : 'After the explanation, choose a city. Then select its spot on the thermometer.'],
  ] : [
    [Compass, es ? '¿Por dónde empiezo?' : 'Where do I start?',
      es ? 'Explica con tus palabras qué pide la página. Busca una pista en los números o dibujos.'
        : 'Say what the page is asking in your own words. Look for a clue in the numbers or pictures.'],
    [ListChecks, es ? '¿Cómo reviso mi idea?' : 'How can I check my work?',
      es ? 'Explica cada paso. Compara tu idea con el ejemplo de la lección.'
        : 'Explain each step. How does your idea compare with the lesson example?'],
  ];
  return <div className="lesson-shell2__nova-panel lesson-shell2__nova-info"
    data-tutor-placement="unavailable" data-tutor-provider="unavailable"
    id={id} ref={panelRef} role={modal ? 'dialog' : 'complementary'} aria-modal={modal || undefined}
    aria-label={es ? 'Nova Tutor · Ayuda de la lección' : 'Nova Tutor · Lesson help'}
    aria-describedby={`${id}-title`}>
    <NovaPanelHeader closeRef={closeRef} locale={locale} mode="hints" onClose={onClose} />
    <div className="lesson-shell2__nova-info-content">
      <span className="sr-only lesson-shell2__nova-info-page">{es ? 'Página' : 'Page'} {page}</span>
      <span className="sr-only" id={`${id}-title`} lang={pageLanguage}>{pageTitle}</span>
      <div key={`${page}:${animationId}`}>
        {tips.map(([Icon, question, tip], i) => <details
          key={question} name={`${id}-hints`} open={i === 0}
        >
          <summary>
            <Icon aria-hidden="true" size={20} />
            <span>{question}</span>
            <ChevronDown aria-hidden="true" size={18} />
          </summary>
          <p>{tip}</p>
        </details>)}
      </div>
      <p className="lesson-shell2__nova-info-note">
        <MessageCircleOff aria-hidden="true" size={16} />
        {es ? 'Pistas integradas · Chat de IA inactivo' : 'Built-in hints · AI chat is off'}
        <span className="sr-only">
          {es ? 'No se envía nada a la IA.' : 'Nothing is sent to an AI service.'}
        </span>
      </p>
    </div>
  </div>;
}

/**
 * Focus and Study Nova surface. The lesson shell holds the conversation in
 * React memory only: it is not persisted, and the browser sends voice transcripts rather than
 * application-recorded audio. A frame is sent only after explicit attachment.
 */
export function LessonNovaTutor({
  capabilities,
  capturePage,
  context,
  frameSnapshot,
  id,
  locale,
  modal = false,
  nova,
  onClose,
  placement = 'focus',
}: {
  capabilities: NovaClientCapabilities;
  /** Take a new picture, because the lesson may have moved on. */
  capturePage?: () => Promise<TutorFrameSnapshot | null>;
  context: TutorPageContext;
  frameSnapshot: TutorFrameSnapshot | null;
  id: string;
  locale: 'en' | 'es';
  modal?: boolean;
  nova: NovaConversation;
  onClose: () => void;
  placement?: 'focus' | 'study';
}) {
  const spanish = locale === 'es';
  const [question, setQuestion] = useState('');
  const [notice, setNotice] = useState('');
  const [attachedFrame, setAttachedFrame] = useState<TutorFrameSnapshot | null>(null);
  const [framePreparing, setFramePreparing] = useState(false);
  const instanceId = useId().replace(/:/gu, '');
  const {closeRef, panelRef} = useTutorPanelFocus(modal);
  const sheet = useTutorSheet(panelRef, modal);
  const sheetTall = modal && sheet.tall;
  const [lessonPicture, setLessonPicture] = useState<TutorFrameSnapshot | null>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const threadRef = useRef<HTMLDivElement>(null);
  const framePlacementRef = useRef(tutorPlacementKey(context));
  const placementKey = tutorPlacementKey(context);
  const [shownPlacement, setShownPlacement] = useState(placementKey);
  // The chat and draft follow the learner; a page picture never does.
  if (shownPlacement !== placementKey) {
    setShownPlacement(placementKey);
    setAttachedFrame(null);
    setNotice('');
  }
  const contextLabel = tutorContextSummary(context);
  const currentFrameSnapshot = capabilities.currentLessonFrame &&
      frameMatchesContext(frameSnapshot, context)
    ? frameSnapshot
    : null;
  const currentAttachedFrame = capabilities.currentLessonFrame &&
      frameMatchesContext(attachedFrame, context)
    ? attachedFrame
    : null;
  const speech = useNovaSpeech({
    busy: nova.busy,
    enabled: capabilities.speechToDraft,
    locale,
    onDraft: setQuestion,
    onNotice: setNotice,
  });

  // Beside the lesson, a learner with a mouse can type at once. On a touch
  // screen this would open the keyboard over the questions to tap.
  useEffect(() => {
    if (!modal && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      inputRef.current?.focus({preventScroll: true});
    }
  }, [modal]);

  // The box starts at one line and grows with the draft, up to its CSS limit.
  useLayoutEffect(() => {
    const input = inputRef.current;
    if (!input) return;
    input.style.height = 'auto';
    input.style.height = `${input.scrollHeight}px`;
  }, [question]);

  // A disabled or removed button cannot retain keyboard focus in the sheet.
  const keepKeyboardFocus = useCallback(() => {
    if (panelRef.current?.querySelector('button:focus-visible')) {
      inputRef.current?.focus({preventScroll: true});
    }
  }, [panelRef]);

  const sendQuestion = useCallback(async (rawQuestion: string) => {
    const message = rawQuestion.trim();
    if (nova.busy || framePreparing || speech.listening) return;
    if (!message) {
      setNotice(capabilities.speechToDraft
        ? (spanish ? 'Escribe o di una pregunta primero.' : 'Type or say a question first.')
        : (spanish ? 'Escribe una pregunta primero.' : 'Type a question first.'));
      inputRef.current?.focus();
      return;
    }
    keepKeyboardFocus();
    const inputMethod = speech.confirmDraftSend();
    setQuestion('');
    setNotice('');
    const frameForRequest = currentAttachedFrame ?? undefined;
    const succeeded = await nova.askNova(message, frameForRequest, inputMethod);
    if (succeeded === false && inputRef.current?.value === '') {
      speech.restoreDraft(rawQuestion, inputMethod);
    }
    if (succeeded && frameForRequest) {
      setAttachedFrame(null);
      setNotice(spanish
        ? 'Nova Tutor recibió el fotograma de esta pregunta; ya no está adjunto.'
        : 'Nova Tutor received the lesson frame for this question; it is no longer attached.');
    }
  }, [capabilities.speechToDraft, currentAttachedFrame, framePreparing, keepKeyboardFocus, nova, spanish, speech]);

  const removeFrameAttachment = () => {
    keepKeyboardFocus();
    setAttachedFrame(null);
    setNotice(spanish
      ? 'Fotograma quitado. No se enviará con la próxima pregunta.'
      : 'Lesson frame removed. It will not be sent with the next question.');
  };

  const attachCurrentLessonFrame = async () => {
    if (
      !capabilities.currentLessonFrame ||
      !currentFrameSnapshot ||
      nova.busy ||
      framePreparing
    ) return;
    const expectedPlacement = tutorPlacementKey(context);
    keepKeyboardFocus();
    setAttachedFrame(null);
    setFramePreparing(true);
    setNotice('');
    let prepared: TutorFrameSnapshot | null = null;
    try {
      const latest = capturePage ? await capturePage() : currentFrameSnapshot;
      prepared = latest ? await prepareNovaFrame(latest) : null;
    } catch {
      prepared = null;
    } finally {
      setFramePreparing(false);
    }
    if (framePlacementRef.current !== expectedPlacement) return;
    if (!prepared) {
      setNotice(spanish
        ? 'El fotograma actual no pudo prepararse de forma segura. No se adjuntó nada.'
        : 'The current lesson frame could not be prepared safely. Nothing was attached.');
      return;
    }
    setAttachedFrame(prepared);
  };

  useEffect(() => {
    framePlacementRef.current = placementKey;
  }, [placementKey]);

  useEffect(() => {
    const thread = threadRef.current;
    if (!thread) return;
    const answer = nova.busy || nova.error
      ? undefined
      : [...thread.querySelectorAll<HTMLElement>('[data-nova-message-role="assistant"]')].at(-1);
    // Half a screen cannot hold a long answer, so begin at its first line.
    thread.scrollTop = modal && answer
      ? answer.offsetTop - (thread.firstElementChild as HTMLElement).offsetTop
      : thread.scrollHeight;
  }, [modal, nova.busy, nova.conversation, nova.error, placementKey]);

  // A tall sheet hides the lesson, so show a small picture of it. The picture
  // stays on this device, and each new message brings a fresh one.
  const messageCount = nova.conversation.length;
  useEffect(() => {
    if (!sheetTall || !capturePage) return;
    let cancelled = false;
    capturePage().catch(() => null).then((picture) => {
      if (!cancelled) setLessonPicture(picture);
    });
    return () => { cancelled = true; };
  }, [capturePage, messageCount, sheetTall]);
  const shownLessonPicture = sheetTall && frameMatchesContext(lessonPicture, context)
    ? lessonPicture
    : null;

  const directReply = nova.lastModel === NOVA_DIRECT_OPENAI_MODEL;
  // Waiting and error messages appear once, in the conversation.
  const statusDetail = nova.busy || nova.error
    ? null
    : directReply
      ? (spanish ? 'Los mensajes recientes se envían a OpenAI.' : 'Recent messages are sent to OpenAI.')
      : nova.lastModel
        ? null
        : (spanish
            ? '¿Qué has intentado? Te ayudo con el siguiente paso.'
            : 'What have you tried? I’ll help you find the next step.');
  // Once the learner edits the draft, Send is the clear choice.
  const draft = question.trim();
  const retryQuestion = !draft || draft === nova.retryQuestion ? nova.retryQuestion : null;
  const [lastQuestion, lastAnswer] = nova.conversation.slice(-2);
  // Replies belong to an answer given on this page. Any other page starts anew.
  const answeredHere = lastAnswer?.role === 'assistant' && nova.lastContext !== null &&
    tutorPlacementKey(nova.lastContext) === placementKey &&
    // After a hint, a newly answered question offers its explanation first.
    (!nova.answered || nova.explained);
  const questionsToTap = nova.busy || nova.error ? null : <NovaQuestionsToTap
    answered={nova.answered}
    assessment={nova.hintsOnly}
    // A tap must not wipe out words the learner has typed.
    disabled={Boolean(draft) || framePreparing || speech.listening}
    kind={answeredHere ? 'replies' : 'starters'}
    lastQuestion={lastQuestion?.text}
    locale={locale}
    onDraft={(text) => {
      setQuestion(text);
      setNotice(spanish ? 'Escribe la palabra y pulsa Enviar.' : 'Type the word, then press Send.');
      inputRef.current?.focus();
    }}
    onSend={(text) => void sendQuestion(text)}
  />;
  const framePreview = currentAttachedFrame ?? currentFrameSnapshot;
  return <div
    aria-modal={modal ? true : undefined}
    aria-label={spanish ? 'Apoyo de Nova Tutor' : 'Nova Tutor support'}
    aria-describedby={`${instanceId}-page`}
    aria-busy={nova.busy}
    className="lesson-shell2__nova-panel"
    data-tutor-placement={placement}
    data-tutor-frame-snapshot={currentFrameSnapshot ? 'available' : 'unavailable'}
    data-tutor-page-title-en={context.pageTitleEnglish}
    data-tutor-page-title-es={context.pageTitleSpanish ?? 'missing-source-title'}
    data-tutor-product-origin="mais-nova-tutor"
    data-tutor-model={nova.lastModel ?? 'not-yet-confirmed'}
    data-tutor-provider={nova.lastModel ? novaTutorProvider(nova.lastModel) : 'not-yet-confirmed'}
    data-tutor-conversation-state={nova.busy
      ? 'loading'
      : nova.error
        ? 'error'
        : nova.conversation.length
          ? 'active'
          : 'ready-empty'}
    data-tutor-frame-sharing={!capabilities.currentLessonFrame
      ? 'disabled'
      : currentAttachedFrame
        ? 'attached-for-next-request'
        : 'current-frame-not-attached'}
    data-nova-sheet={modal ? (sheetTall ? 'tall' : 'half') : undefined}
    id={id}
    ref={panelRef}
    role={modal ? 'dialog' : 'complementary'}
  >
    <NovaPanelHeader closeRef={closeRef} locale={locale} mode="chat" onClose={onClose}
      sheet={modal ? sheet : undefined} />
    {shownLessonPicture && <button
      className="lesson-shell2__nova-lesson-picture"
      onClick={() => {
        sheet.setTall(false);
        closeRef.current?.focus({preventScroll: true});
      }}
      type="button"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img alt="" draggable={false} src={shownLessonPicture.dataUrl} />
      <span>{spanish ? 'Ver la lección' : 'See the lesson'}</span>
    </button>}
    <span className="sr-only" id={`${instanceId}-page`}>{contextLabel}</span>
    <section
      aria-label={spanish ? 'Conversación con Nova Tutor' : 'Nova Tutor conversation'}
      className="lesson-shell2__nova-main"
    >
      <div
        aria-live="polite"
        className="lesson-shell2__nova-status"
        data-nova-status-state={nova.busy
          ? 'busy'
          : nova.error
            ? 'error'
            : nova.lastModel
              ? 'verified'
              : 'welcome'}
        role="status"
      >
        {statusDetail && <span>{statusDetail}</span>}
      </div>

      <div
        aria-label={spanish ? 'Mensajes' : 'Messages'}
        aria-live="polite"
        className="lesson-shell2__nova-thread"
        ref={threadRef}
        role="log"
      >
        {nova.conversation.map((entry, index) => <div
              className="lesson-shell2__nova-message"
              data-nova-message-role={entry.role}
              key={`${entry.role}-${index}`}
            >
              <span className="sr-only">{entry.role === 'assistant'
                ? 'Nova Tutor:'
                : (spanish ? 'Tú:' : 'You:')}</span>
              {' '}
              {entry.role === 'assistant'
                ? <NovaMarkdown
                    text={entry.text}
                    yourTurn={index === nova.conversation.length - 1
                      ? (spanish ? 'Te toca' : 'Your turn')
                      : undefined}
                  />
                : <span>{entry.text}</span>}
            </div>)}
        {answeredHere && questionsToTap}
        {lastAnswer?.role === 'assistant' && lastQuestion?.role === 'user' && !nova.busy
          ? <div aria-live="off">
              <AskMyTeacher
                answer={lastAnswer.text}
                context={nova.lastContext ?? context}
                key={nova.conversation.length}
                locale={locale}
                question={lastQuestion.text}
              />
            </div>
          : null}
        {!answeredHere && questionsToTap}
        {nova.busy
          ? <div className="lesson-shell2__nova-message" data-nova-message-role="loading">
              <span className="sr-only">Nova Tutor:</span>{' '}
              <span>{spanish ? 'Pensando en una pista útil…' : 'Thinking of a helpful next step…'}</span>
            </div>
          : null}
        {/* The alert announces itself, so the log must not repeat it. */}
        {nova.error && <div aria-live="off" className="lesson-shell2__nova-failure">
          <p role="alert" className="lesson-shell2__nova-notice">{nova.error}</p>
          {retryQuestion && <button
            className="lesson-shell2__nova-retry"
            disabled={framePreparing || speech.listening}
            onClick={() => void sendQuestion(retryQuestion)}
            type="button"
          >{spanish ? 'Intentar de nuevo' : 'Try again'}</button>}
        </div>}
      </div>

      {framePreview && <div className="lesson-shell2__nova-context" aria-live="polite">
        <span aria-hidden="true"
          data-tutor-current-frame={currentAttachedFrame ? 'attached-frame' : 'captured'}
          style={{backgroundImage: `url(${framePreview.dataUrl})`}} />
        {currentAttachedFrame || framePreparing
          ? <p>{currentAttachedFrame
              ? (spanish ? 'Nova Tutor verá esta página' : 'Nova Tutor will see this page')
              : (spanish ? 'Preparando la imagen…' : 'Preparing the page image…')}</p>
          : <button
              className="lesson-shell2__nova-show-page"
              disabled={nova.busy}
              onClick={() => void attachCurrentLessonFrame()}
              type="button"
            >{spanish ? 'Mostrar esta página a Nova Tutor' : 'Show Nova Tutor this page'}</button>}
        {currentAttachedFrame && <button
          aria-label={spanish
            ? 'Quitar el fotograma de la próxima pregunta'
            : 'Remove the lesson frame from the next question'}
          className="lesson-shell2__nova-context-remove"
          disabled={nova.busy}
          onClick={removeFrameAttachment}
          type="button"
        ><X aria-hidden="true" size={18} /></button>}
      </div>}

      <form
        className="lesson-shell2__nova-input"
        onSubmit={(event) => {
          event.preventDefault();
          void sendQuestion(question);
        }}
      >
        <label className="sr-only" htmlFor={`${instanceId}-nova-question`}>
          {spanish ? 'Escribe una pregunta para Nova Tutor' : 'Type a question for Nova Tutor'}
        </label>
        <textarea
          enterKeyHint="send"
          id={`${instanceId}-nova-question`}
          maxLength={1200}
          onChange={(event) => {
            const nextQuestion = event.target.value;
            speech.reconcileDraftOrigin(nextQuestion);
            setQuestion(nextQuestion);
            setNotice('');
          }}
          onKeyDown={(event) => {
            // Return sends; Shift + Return starts a new line.
            if (event.nativeEvent.isComposing || event.key !== 'Enter' || event.shiftKey) return;
            event.preventDefault();
            if (!event.repeat) void sendQuestion(question);
          }}
          placeholder={spanish ? 'Pregunta sobre esta página…' : 'Ask about this page…'}
          readOnly={speech.listening}
          ref={inputRef}
          rows={1}
          value={question}
        />
        <div className="lesson-shell2__nova-input-actions">
          <div className="lesson-shell2__nova-input-tools">
            {capabilities.speechToDraft
              ? <>
                  <button
                    aria-describedby={`${instanceId}-nova-speech-support`}
                    aria-label={speech.availability === 'available'
                      ? speech.listening
                        ? (spanish ? 'Dejar de escuchar y revisar la transcripción' : 'Stop listening and review transcript')
                        : (spanish ? 'Dictar un borrador para Nova Tutor' : 'Dictate a draft for Nova Tutor')
                      : (spanish
                          ? 'El dictado no está disponible en este navegador'
                          : 'Dictation is unavailable in this browser')}
                    aria-pressed={speech.listening}
                    className="lesson-shell2__nova-mic"
                    disabled={nova.busy || speech.availability !== 'available'}
                    onClick={speech.startListening}
                    type="button"
                  ><MicrophoneIcon /></button>
                  <span className="sr-only" id={`${instanceId}-nova-speech-support`}>
                    {speech.availability === 'available'
                      ? (spanish
                          ? 'La transcripción se añade al campo como borrador editable y no se envía automáticamente.'
                          : 'The transcript is added to the field as an editable draft and is not sent automatically.')
                      : (spanish
                          ? 'Este navegador no ofrece reconocimiento de voz. Escribe tu pregunta.'
                          : 'This browser does not provide speech recognition. Type your question instead.')}
                  </span>
                </>
              : null}
          </div>
          <button
            aria-label={spanish ? 'Enviar pregunta a Nova Tutor' : 'Send question to Nova Tutor'}
            className="lesson-shell2__nova-send"
            disabled={nova.busy || framePreparing || speech.listening || !question.trim()}
            type="submit"
          >{spanish ? 'Enviar' : 'Send'}</button>
        </div>
      </form>
      {notice && <p aria-live="polite" className="lesson-shell2__nova-notice">{notice}</p>}
    </section>
  </div>;
}

/** Projector-scale Classroom placement with text and optional speech-to-draft. */
export function LessonNovaClassroomBand({
  capabilities,
  context,
  frameSnapshot,
  id,
  locale,
  nova,
  onClose,
}: {
  capabilities: NovaClientCapabilities;
  context: TutorPageContext;
  frameSnapshot: TutorFrameSnapshot | null;
  id: string;
  locale: 'en' | 'es';
  nova: NovaConversation;
  onClose: () => void;
}) {
  const spanish = locale === 'es';
  const contextLabel = tutorContextSummary(context);
  const inputId = useId().replace(/:/gu, '');
  const [question, setQuestion] = useState('');
  const [speechNotice, setSpeechNotice] = useState('');
  const updateSpeechDraft = useCallback((transcript: string) => {
    setQuestion(transcript);
  }, []);
  const speech = useNovaSpeech({
    busy: nova.busy,
    enabled: capabilities.speechToDraft,
    locale,
    onDraft: updateSpeechDraft,
    onNotice: setSpeechNotice,
  });
  const sendQuestion = useCallback(async (rawQuestion: string) => {
    if (nova.busy || speech.listening) return;
    const message = rawQuestion.trim();
    if (!message) {
      setSpeechNotice(capabilities.speechToDraft
        ? (spanish ? 'Escribe o di una pregunta primero.' : 'Type or say a question first.')
        : (spanish ? 'Escribe una pregunta primero.' : 'Type a question first.'));
      return;
    }
    const inputMethod = speech.confirmDraftSend();
    setQuestion('');
    setSpeechNotice('');
    const succeeded = await nova.askNova(message, undefined, inputMethod);
    if (succeeded === false) speech.restoreDraft(rawQuestion, inputMethod);
  }, [capabilities.speechToDraft, nova, spanish, speech]);
  const currentFrameSnapshot = capabilities.currentLessonFrame &&
      frameMatchesContext(frameSnapshot, context)
    ? frameSnapshot
    : null;
  const latestUser = [...nova.conversation].reverse().find((entry) => entry.role === 'user');
  const latestAnswer = [...nova.conversation].reverse().find((entry) => entry.role === 'assistant');
  const answer = nova.busy
    ? (spanish ? 'Nova Tutor está pensando…' : 'Nova Tutor is thinking…')
    : nova.error || latestAnswer?.text || speechNotice || (capabilities.speechToDraft
      ? (spanish
          ? 'Usa el micrófono o escribe una pregunta sobre esta página.'
          : 'Use the microphone or type a question about this page.')
      : (spanish
          ? 'Escribe una pregunta sobre esta página.'
          : 'Type a question about this page.'));

  return <section
    aria-label={spanish ? 'Banda de voz de Nova Tutor' : 'Nova Tutor voice band'}
    aria-busy={nova.busy}
    className="lesson-shell2__nova-classroom-band"
    data-tutor-frame-snapshot={currentFrameSnapshot ? 'available' : 'unavailable'}
    data-tutor-placement="classroom-voice-band"
    data-tutor-model={nova.lastModel ?? 'not-yet-confirmed'}
    data-tutor-provider={nova.lastModel ? novaTutorProvider(nova.lastModel) : 'not-yet-confirmed'}
    data-tutor-conversation-state={nova.busy
      ? 'loading'
      : nova.error
        ? 'error'
        : nova.lastModel
          ? 'answered'
          : 'ready-empty'}
    data-tutor-frame-sharing={capabilities.currentLessonFrame
      ? 'current-frame-not-attached'
      : 'disabled'}
    id={id}
  >
    {capabilities.speechToDraft
      ? <>
          <button
            aria-describedby={`${inputId}-classroom-speech-support`}
            aria-label={speech.availability === 'available'
              ? speech.listening
                ? (spanish ? 'Dejar de escuchar y revisar la transcripción' : 'Stop listening and review transcript')
                : (spanish ? 'Dictar un borrador para Nova Tutor' : 'Dictate a draft for Nova Tutor')
              : (spanish
                  ? 'El dictado no está disponible en este navegador'
                  : 'Dictation is unavailable in this browser')}
            aria-pressed={speech.listening}
            className="lesson-shell2__nova-classroom-mic"
            disabled={nova.busy || speech.availability !== 'available'}
            onClick={speech.startListening}
            type="button"
          ><MicrophoneIcon /></button>
          <span className="sr-only" id={`${inputId}-classroom-speech-support`}>
            {speech.availability === 'available'
              ? (spanish
                  ? 'La transcripción se añade al campo como borrador editable y no se envía automáticamente.'
                  : 'The transcript is added to the field as an editable draft and is not sent automatically.')
              : (spanish
                  ? 'Este navegador no ofrece reconocimiento de voz. Escribe tu pregunta.'
                  : 'This browser does not provide speech recognition. Type your question instead.')}
          </span>
        </>
      : null}
    <div className="lesson-shell2__nova-classroom-copy">
      <p className="lesson-shell2__nova-classroom-context">
        <span
          aria-hidden="true"
          style={currentFrameSnapshot
            ? {backgroundImage: `url(${currentFrameSnapshot.dataUrl})`}
            : undefined}
        />
        <b>{currentFrameSnapshot
          ? (spanish
              ? 'Fotograma actual · no adjunto'
              : 'Current frame · not attached')
          : (spanish ? 'Contexto de página listo' : 'Page context ready')}</b>{' '}{contextLabel}
      </p>
      <div aria-live="polite" className="lesson-shell2__nova-classroom-exchange" role="status">
        <p><strong>{spanish ? 'Pregunta del estudiante' : 'Student question'}</strong>
          <span>{question || latestUser?.text || (spanish
            ? 'Aún no se registró una pregunta.'
            : 'No question recorded yet.')}</span></p>
        <p className="lesson-shell2__nova-classroom-answer">
          <strong>{nova.lastModel ? `Nova Tutor · ${NOVA_TUTOR_DISPLAY_NAME}` : 'Nova Tutor'}</strong>
          <span>{answer}</span>
        </p>
      </div>
      <form
        className="lesson-shell2__nova-input lesson-shell2__nova-classroom-input"
        data-classroom-text-fallback="available"
        onSubmit={(event) => {
          event.preventDefault();
          void sendQuestion(question);
        }}
      >
        <label className="sr-only" htmlFor={`${inputId}-classroom-question`}>
          {spanish
            ? 'Escribe una pregunta del aula para Nova Tutor'
            : 'Type a classroom question for Nova Tutor'}
        </label>
        <input
          disabled={nova.busy}
          id={`${inputId}-classroom-question`}
          maxLength={1200}
          onChange={(event) => {
            const nextQuestion = event.target.value;
            speech.reconcileDraftOrigin(nextQuestion);
            setQuestion(nextQuestion);
            setSpeechNotice('');
          }}
          placeholder={spanish ? 'Escribe una pregunta' : 'Type a question'}
          type="text"
          value={question}
        />
        <button
          aria-label={spanish
            ? 'Enviar pregunta del aula a Nova Tutor'
            : 'Send classroom question to Nova Tutor'}
          className="lesson-shell2__nova-send"
          disabled={nova.busy || speech.listening || !question.trim()}
          type="submit"
        >{nova.busy
            ? (spanish ? 'Enviando…' : 'Sending…')
            : (spanish ? 'Preguntar' : 'Ask')}</button>
      </form>
    </div>
    <button
      aria-label={spanish ? 'Cerrar Nova Tutor' : 'Close Nova Tutor'}
      className="lesson-shell2__nova-classroom-close"
      onClick={onClose}
      type="button"
    >×</button>
  </section>;
}

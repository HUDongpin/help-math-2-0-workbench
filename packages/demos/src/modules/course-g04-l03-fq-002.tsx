"use client";

import React, {
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {createPortal} from "react-dom";

import {FQ_NUMBER_LINES, FQ_SYMBOL_NAMES} from "../timelines/course-g04-l03-fq-number-lines";

import type {AnimationRendererProps} from "../contract";
import {G4_L3_FQ_AUDIO} from "../g4-l3-fq-audio.generated";
import {getFinalQuizReadingAsset, type FinalQuizAudioPart} from "../timelines/course-g04-l03-fq-reading";
import {useSavedQuiz, type SavedQuiz} from "../quiz-record";
import {createSourceStaticCanvasCandidate} from "../source-static-canvas-candidate";
import {
  COURSE_G04_L03_FQ_002_DISABLED_INTEGRATIONS,
  COURSE_G04_L03_FQ_002_FUNCTIONAL_MASKING_POLICY,
  COURSE_G04_L03_FQ_002_INTERACTION_AUTHORITY,
  createCourseG04L03Fq002InteractionState,
  getCourseG04L03Fq002ReviewItem,
  reduceCourseG04L03Fq002Interaction,
  type CourseG04L03Fq002InteractionAction,
  type CourseG04L03Fq002InteractionState,
  type CourseG04L03Fq002OptionId,
  type CourseG04L03Fq002Question,
  type CourseG04L03Fq002ReviewItem,
} from "../timelines/course-g04-l03-fq-002-quiz-interaction";
import {
  COURSE_G04_L03_FQ_002_CONFIG,
  COURSE_G04_L03_FQ_002_SOURCE,
} from "../timelines/course-g04-l03-fq-002";
import {
  COURSE_G04_L03_TS_007_CHOICES,
  COURSE_G04_L03_TS_007_QUESTION,
  type CourseG04L03Ts007Choice,
} from "../timelines/course-g04-l03-ts-007-practice-question-interaction";

const candidate = createSourceStaticCanvasCandidate(
  COURSE_G04_L03_FQ_002_CONFIG,
);

const SOURCE_DOMAIN = "sprite-899";
const SOURCE_SCENARIO = "source-static-frame";
const FUNCTIONAL_ENTRY_FRAME = 1;
const RESULTS_DONOR_FRAME = 43;
const RESPONSIVE_CONTROLS_MEDIA =
  "(max-width: 640px), (any-pointer: coarse)";
const SOURCE_FONT =
  '"Bauhaus Md BT", "Arial Rounded MT Bold", "Trebuchet MS", ui-rounded, sans-serif';

/**
 * Owner-directed current-JavaScript cross-placement. The requested visual is
 * authored in TS007, not in the Final Quiz source SWF. Reusing the source-bound
 * prompt/answer identity at FQ Q8 keeps grading and question counts unchanged,
 * while these explicit fields prevent the presentation from being mistaken for
 * Final Quiz Flash fidelity or a strict-acceptance result.
 */
export const COURSE_G04_L03_FQ_TS007_CROSS_PLACEMENT = Object.freeze({
  finalQuizQuestionId: 8,
  sourceAnimationId: "course-g04-l03-ts-007",
  sourceSectionCode: "TS",
  placement: "owner-directed-current-javascript-cross-placement",
  finalQuizSourceVisualParityEffect: "none",
  strictAcceptanceEffect: "none",
});

type SourceCanvasStatus =
  | "idle"
  | "loading"
  | "ready"
  | "error"
  | "blocked";

interface SourceCanvasSnapshot {
  readonly element: HTMLCanvasElement;
  readonly frame: number;
}

function isTs007CrossPlacementQuestion(
  question: CourseG04L03Fq002Question | null | undefined,
  questionCount: number,
) {
  return questionCount === 25 && question?.id
    === COURSE_G04_L03_FQ_TS007_CROSS_PLACEMENT.finalQuizQuestionId;
}

function presentedQuestionText(
  question: CourseG04L03Fq002Question,
  ts007CrossPlacement: boolean,
) {
  return ts007CrossPlacement
    ? COURSE_G04_L03_TS_007_QUESTION.prompt
    : question.questionText;
}

function ts007ChoiceForId(optionId: CourseG04L03Fq002OptionId) {
  return COURSE_G04_L03_TS_007_CHOICES.find(({id}) => id === optionId);
}

function Ts007Symbol({choice}: {
  readonly choice: CourseG04L03Ts007Choice;
}) {
  const common = {
    "aria-hidden": true,
    className: "course-g04-l03-fq-002-ts007-choice-symbol",
    focusable: "false",
    viewBox: "0 0 56 44",
  } as const;

  if (choice.id === "A") {
    return <svg {...common}><circle cx="28" cy="22" fill="#8fce4f" r="15" stroke="#4f8b2d" strokeWidth="2" /></svg>;
  }
  if (choice.id === "B") {
    return <svg {...common}><path d="M28 38C19 31 9 25 9 15c0-7 5-11 11-11 4 0 7 2 8 5 2-3 5-5 9-5 6 0 11 4 11 11 0 10-10 16-20 23Z" fill="#ef684c" stroke="#b83d2a" strokeWidth="2" /></svg>;
  }
  if (choice.id === "C") {
    return <svg {...common}><rect fill="#ef65bd" height="29" rx="2" stroke="#a72b7e" strokeWidth="2" width="29" x="13.5" y="7.5" /></svg>;
  }
  return <svg {...common}><path d="m28 6 18 32H10L28 6Z" fill="#43c9df" stroke="#16849b" strokeLinejoin="round" strokeWidth="2" /></svg>;
}

function Ts007CrossPlacementNumberLine() {
  const xForValue = (value: number) => 64 + (value + 5) * 39.2;
  const choicesByLocation = new Map<number, CourseG04L03Ts007Choice>(
    COURSE_G04_L03_TS_007_CHOICES.map((choice) => [
      choice.numberLineLocation,
      choice,
    ]),
  );

  return (
    <svg
      aria-label="Number line from negative five to five. A green circle is at negative four, an orange-red heart is at negative two, a pink square is at two, and a cyan triangle is at four."
      className="course-g04-l03-fq-002-ts007-number-line"
      data-final-quiz-source-visual-parity-effect="none"
      data-owner-directed-question-source={
        COURSE_G04_L03_FQ_TS007_CROSS_PLACEMENT.sourceAnimationId
      }
      data-presentation-kind="semantic-current-javascript-vector-reconstruction"
      data-scoring-source-question-id={
        COURSE_G04_L03_FQ_TS007_CROSS_PLACEMENT.finalQuizQuestionId
      }
      role="img"
      viewBox="0 0 520 132"
    >
      <path
        className="course-g04-l03-fq-002-ts007-axis"
        d="M26 73H494M26 73l12-10M26 73l12 10M494 73l-12-10M494 73l-12 10"
      />
      {Array.from({length: 11}, (_, index) => index - 5).map((value) => {
        const x = xForValue(value);
        const choice = choicesByLocation.get(value);
        return (
          <g key={value}>
            <line className="course-g04-l03-fq-002-ts007-tick" x1={x} x2={x} y1="65" y2="81" />
            {value === -5 || value === 0 || value === 5 ? (
              <text className="course-g04-l03-fq-002-ts007-label" textAnchor="middle" x={x} y="105">{value < 0 ? `−${Math.abs(value)}` : value}</text>
            ) : null}
            {choice ? (
              <foreignObject height="44" width="56" x={x - 28} y="13">
                <Ts007Symbol choice={choice} />
              </foreignObject>
            ) : null}
          </g>
        );
      })}
    </svg>
  );
}

export interface FinalQuizFunctionalRendererConfig {
  readonly animationId: string;
  readonly createInteractionState: (
    seed?: number,
  ) => CourseG04L03Fq002InteractionState;
  readonly functionalEntryFrame: number;
  readonly functionalHostFrameEnd: number;
  readonly functionalScope: string;
  readonly getReviewItem: (
    state: CourseG04L03Fq002InteractionState,
  ) => CourseG04L03Fq002ReviewItem | null;
  readonly reduceInteraction: (
    state: CourseG04L03Fq002InteractionState,
    action: CourseG04L03Fq002InteractionAction,
  ) => CourseG04L03Fq002InteractionState;
  readonly resultsDonorFrame: number;
  readonly sourceCandidate: ReturnType<
    typeof createSourceStaticCanvasCandidate
  >;
  readonly sourceDomain: string;
  readonly sourceScenario: string;
  readonly resultsGradeLabel: string;
}

const visuallyHiddenStyle = {
  clip: "rect(0 0 0 0)",
  clipPath: "inset(50%)",
  height: 1,
  overflow: "hidden",
  position: "absolute",
  whiteSpace: "nowrap",
  width: 1,
} as const;

function isDeterministicEvidenceCapture({
  entryStateSha256,
}: AnimationRendererProps) {
  return Boolean(entryStateSha256);
}

function sourceCanvasStatusMessage(status: SourceCanvasStatus) {
  if (status === "error") {
    return "The question could not load. Please replay the quiz to try again.";
  }
  if (status === "blocked") {
    return "This question is unavailable.";
  }
  return "Loading the question…";
}

function FinalQuizSymbol({optionId}: {readonly optionId: CourseG04L03Fq002OptionId}) {
  return (
    <svg aria-hidden="true" className="course-g04-l03-fq-002-choice-symbol" focusable="false" viewBox="0 0 56 44">
      <g fill="#d99a00" stroke="#b66518" strokeWidth="2" strokeLinejoin="round">
        {optionId === "A" ? <rect x="13" y="7" width="30" height="30" />
          : optionId === "B" ? <circle cx="28" cy="22" r="16" />
          : optionId === "C" ? <path d="M28 5 47 38H9Z" />
          : <path d="M28 39C20 32 8 24 8 14c0-7 5-11 11-11 4 0 7 2 9 5 2-3 5-5 9-5 6 0 11 4 11 11 0 10-12 18-20 25Z" />}
      </g>
    </svg>
  );
}

function FinalQuizNumberLine({question}: {readonly question: CourseG04L03Fq002Question}) {
  const line = FQ_NUMBER_LINES[question.id];
  if (!line) return null;
  const xFor = (value: number) => 32 + (value - line.min) * 556 / (line.max - line.min);
  const description = `Number line from ${line.min} to ${line.max}, with one tick per integer. `
    + Object.entries(line.positions).map(([id, value]) =>
      `${FQ_SYMBOL_NAMES[id as CourseG04L03Fq002OptionId]} at ${value}`).join("; ") + ".";
  return (
    <svg aria-label={description} className="course-g04-l03-fq-002-number-line"
      data-number-line-question={question.id}
      data-presentation-kind="source-bound-semantic-number-line"
      role="img" viewBox="0 0 620 142">
      <path d="M12 82H608M12 82l10-7M12 82l10 7M608 82l-10-7M608 82l-10 7" fill="none" stroke="#213c66" strokeWidth="2" />
      {Array.from({length: line.max - line.min + 1}, (_, index) => index + line.min).map((value) => (
        <g key={value} data-number-line-value={value}>
          <line x1={xFor(value)} x2={xFor(value)} y1={value % 5 === 0 ? 73 : 77} y2="90" stroke="#213c66" strokeWidth={value % 5 === 0 ? 2 : 1.4} />
          {value % 5 === 0 ? <text x={xFor(value)} y="119" textAnchor="middle" fill="#213c66" fontSize="26" fontFamily="system-ui, sans-serif">{value < 0 ? `−${-value}` : value}</text> : null}
        </g>
      ))}
      {(Object.entries(line.positions) as [CourseG04L03Fq002OptionId, number][]).map(([id, value]) => (
        <g key={id} data-number-line-symbol={FQ_SYMBOL_NAMES[id]} data-number-line-position={value}>
          <foreignObject x={xFor(value) - 28} y="13" width="56" height="44"><FinalQuizSymbol optionId={id} /></foreignObject>
          <line x1={xFor(value)} x2={xFor(value)} y1="58" y2="71" stroke="#6b86a9" strokeWidth="1.5" />
        </g>
      ))}
    </svg>
  );
}

function sourceFrameForInteraction(
  interaction: CourseG04L03Fq002InteractionState,
  resultsDonorFrame: number,
) {
  if (
    interaction.phase === "question"
    && interaction.currentQuestion !== null
  ) {
    return interaction.currentQuestion.questionFrame;
  }
  if (
    interaction.phase === "review"
    && interaction.reviewFrame !== null
  ) {
    return interaction.reviewFrame;
  }
  return resultsDonorFrame;
}

function focusTargetForInteraction(
  interaction: CourseG04L03Fq002InteractionState,
) {
  if (interaction.phase === "question") return "choice-A";
  if (interaction.phase === "results") return "review-answers";
  if (
    interaction.reviewIndex !== null
    && interaction.reviewIndex >= interaction.responses.length - 1
  ) {
    return "return-to-results";
  }
  return "review-next";
}

function findVisibleFocusTarget(
  roots: readonly (HTMLElement | null)[],
  target: string,
) {
  return roots
    .filter((root): root is HTMLElement => root !== null)
    .flatMap((root) =>
      Array.from(
        root.querySelectorAll<HTMLElement>(
          `[data-fq002-focus-control="${target}"]`,
        ),
      ),
    )
    .find(
      (control) =>
        control.getClientRects().length > 0
        && !control.hasAttribute("disabled"),
    );
}

function QuestionContext({
  compact = false,
  crossPlacement = false,
  question,
}: {
  readonly compact?: boolean;
  readonly crossPlacement?: boolean;
  readonly question: CourseG04L03Fq002Question;
}) {
  if (crossPlacement) {
    return <Ts007CrossPlacementNumberLine />;
  }

  if (question.contextText.length === 0) return null;

  if (question.id >= 22) {
    const [stateHeader, temperatureHeader, ...cells] = question.contextText;
    const rows = Array.from(
      {length: Math.floor(cells.length / 2)},
      (_, index) => ({
        state: cells[index * 2] ?? "",
        temperature: cells[index * 2 + 1] ?? "",
      }),
    );
    return (
      <table
        aria-label="Lowest recorded temperatures"
        className={
          compact
            ? "course-g04-l03-fq-002-context-table course-g04-l03-fq-002-context-table--compact"
            : "course-g04-l03-fq-002-context-table"
        }
      >
        <thead>
          <tr>
            <th>{stateHeader}</th>
            <th>{temperatureHeader}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(({state, temperature}) => (
            <tr key={state}>
              <td>{state}</td>
              <td>{temperature}</td>
            </tr>
          ))}
        </tbody>
      </table>
    );
  }

  if (question.id >= 7 && question.id <= 12) {
    return <FinalQuizNumberLine question={question} />;
  }

  return (
    <p className="course-g04-l03-fq-002-context-copy">
      {question.contextText.join(" · ")}
    </p>
  );
}

interface QuizReading {
  readonly enabled: boolean;
  readonly language: 'en' | 'es';
  readonly englishOnly: boolean;
  readonly activeCueId: string | null;
  readonly setLanguage: (language: 'en' | 'es') => void;
  readonly cueId: (questionId: number, part: FinalQuizAudioPart) => string | null;
  readonly read: (questionId: number, part: FinalQuizAudioPart) => void;
}

function ReadingButton({reading, questionId, part, disabled, showLabel = false}: {
  readonly reading: QuizReading;
  readonly questionId: number;
  readonly part: FinalQuizAudioPart;
  readonly disabled: boolean;
  readonly showLabel?: boolean;
}) {
  const cueId = reading.cueId(questionId, part);
  const playing = cueId !== null && cueId === reading.activeCueId;
  const subject = part === 'question' ? 'question' : `option ${part}`;
  const label = `${playing ? 'Stop' : 'Read'} ${subject} in ${reading.language === 'en' ? 'English' : 'Spanish'}`;
  return <button aria-label={label} aria-pressed={playing}
    className="course-g04-l03-fq-002-reading-button"
    data-fq-reading-part={part} data-fq-reading-question={questionId}
    data-fq-reading-cue-id={cueId ?? undefined}
    data-fq002-focus-control={`read-${part}`}
    disabled={disabled || !cueId}
    onClick={() => reading.read(questionId, part)} title={label} type="button">
    <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" width="20" height="20">
      {playing ? <rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor" />
        : <g fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4 6 8H3v8h3l5 4V4Z" /><path d="M15 8a6 6 0 0 1 0 8M18 5a10 10 0 0 1 0 14" /></g>}
    </svg>
    {showLabel ? <span>{playing ? 'Stop' : part === 'question' ? 'Read question' : `Read ${part}`}</span> : null}
  </button>;
}

function ReadingToolbar({reading, questionId, disabled, review = false}: {
  readonly reading: QuizReading;
  readonly questionId: number;
  readonly disabled: boolean;
  readonly review?: boolean;
}) {
  if (!reading.enabled) return null;
  return <div aria-label="Question audio" className="course-g04-l03-fq-002-reading-toolbar" role="group">
    {reading.englishOnly ? null : <label>Audio <select aria-label="Reading language" data-fq002-focus-control="reading-language"
      disabled={disabled} value={reading.language}
      onChange={event => reading.setLanguage(event.currentTarget.value === 'es' ? 'es' : 'en')}>
      <option value="en" lang="en">English</option><option value="es" lang="es">Español</option>
    </select></label>}
    <ReadingButton reading={reading} questionId={questionId} part="question" disabled={disabled} showLabel />
    {review ? (['A', 'B', 'C', 'D'] as const).map(part =>
      <ReadingButton key={part} reading={reading} questionId={questionId} part={part} disabled={disabled} showLabel />) : null}
  </div>;
}

interface SharedSurfaceProps {
  readonly reading: QuizReading;
  readonly answerTransitionLocked: boolean;
  readonly canvasStatus: SourceCanvasStatus;
  readonly controlsReady: boolean;
  readonly interaction: CourseG04L03Fq002InteractionState;
  readonly onAnswer: (
    optionId: CourseG04L03Fq002OptionId,
    questionId: number,
    sequenceNumber: number,
  ) => void;
  readonly onReplay: () => void;
  readonly onReviewNext: () => void;
  readonly onReviewPrevious: () => void;
  readonly onStartReview: () => void;
  readonly onReturnToResults: () => void;
  readonly paused: boolean;
  readonly reducedMotion: boolean;
  readonly resultsGradeLabel: string;
  readonly reviewItem: CourseG04L03Fq002ReviewItem | null;
}

interface MobileSurfaceProps extends SharedSurfaceProps {
  readonly placement: "fallback" | "portal";
}

function BoundQuestionChoices({
  answerTransitionLocked,
  controlsReady,
  crossPlacement = false,
  interaction,
  onAnswer,
  paused,
  question,
  reading,
}: {
  readonly reading: QuizReading;
  readonly answerTransitionLocked: boolean;
  readonly controlsReady: boolean;
  readonly crossPlacement?: boolean;
  readonly interaction: CourseG04L03Fq002InteractionState;
  readonly onAnswer: SharedSurfaceProps["onAnswer"];
  readonly paused: boolean;
  readonly question: CourseG04L03Fq002Question;
}) {
  const sequenceNumber = interaction.sequenceNumber;
  const ts007CrossPlacement = crossPlacement;
  return (
    <div
      aria-label="Answer choices"
      className="course-g04-l03-fq-002-choices"
      role="group"
    >
      {question.options.map((option) => {
        const ts007Choice = ts007CrossPlacement
          ? ts007ChoiceForId(option.id)
          : undefined;
        const presentedLabel = ts007Choice?.symbol
          ?? (option.contentKind === "source-symbol-only" ? FQ_SYMBOL_NAMES[option.id] : option.label);
        return (
        <div className="course-g04-l03-fq-002-choice-row" key={option.id}>
        <button
          aria-label={`${option.id}. ${presentedLabel}`}
          data-fq002-focus-control={`choice-${option.id}`}
          data-owner-directed-question-source={ts007Choice
            ? COURSE_G04_L03_FQ_TS007_CROSS_PLACEMENT.sourceAnimationId
            : undefined}
          data-presented-visual-source={ts007Choice
            ? COURSE_G04_L03_FQ_TS007_CROSS_PLACEMENT.sourceAnimationId
            : undefined}
          data-source-content-kind={option.contentKind}
          data-source-option-instance={option.sourceInstance}
          disabled={
            !controlsReady
            || answerTransitionLocked
            || paused
            || sequenceNumber === null
          }
          onClick={() => {
            if (sequenceNumber === null) return;
            onAnswer(option.id, question.id, sequenceNumber);
          }}
          type="button"
        >
          <strong>{option.id}</strong>
          {ts007Choice ? (
            <Ts007Symbol choice={ts007Choice} />
          ) : option.contentKind === "source-symbol-only" ? (
            <FinalQuizSymbol optionId={option.id} />
          ) : null}
          <span>{presentedLabel}</span>
        </button>
        {reading.enabled ? <ReadingButton reading={reading} questionId={question.id} part={option.id}
          disabled={!controlsReady || answerTransitionLocked || paused || sequenceNumber === null} /> : null}
        </div>
        );
      })}
    </div>
  );
}

function ResultsContent({
  answerTransitionLocked,
  controlsReady,
  interaction,
  onReplay,
  onStartReview,
  paused,
  resultsGradeLabel,
}: Pick<
  SharedSurfaceProps,
  | "answerTransitionLocked"
  | "controlsReady"
  | "interaction"
  | "onReplay"
  | "onStartReview"
  | "paused"
  | "resultsGradeLabel"
>) {
  const results = interaction.results;
  if (results === null) return null;

  return (
    <div
      aria-live="polite"
      className="course-g04-l03-fq-002-results"
      data-source-results-visual-parity-established="false"
      role="status"
    >
      <p className="course-g04-l03-fq-002-eyebrow">
        Final Quiz
      </p>
      <h2>Quiz complete</h2>
      <p className="course-g04-l03-fq-002-score">
        <strong>{results.score}</strong>
        <span>of {results.total} correct</span>
      </p>
      <p className="course-g04-l03-fq-002-percent">{Math.round(results.score / results.total * 100)}% correct</p>
      {results.total === 10 ? <p>{resultsGradeLabel}: <strong>{results.grade}</strong></p> : null}
      <p>{results.wrong} incorrect answer{results.wrong === 1 ? "" : "s"}.</p>
      <div className="course-g04-l03-fq-002-actions">
        <button
          data-fq002-focus-control="review-answers"
          disabled={!controlsReady || answerTransitionLocked || paused}
          onClick={onStartReview}
          type="button"
        >
          Review answers
        </button>
        <button
          data-fq002-focus-control="replay"
          disabled={!controlsReady || answerTransitionLocked || paused}
          onClick={onReplay}
          type="button"
        >
          Replay quiz
        </button>
      </div>
    </div>
  );
}

function ReviewContent({
  answerTransitionLocked,
  controlsReady,
  interaction,
  onReplay,
  onReviewNext,
  onReviewPrevious,
  onReturnToResults,
  paused,
  reviewItem,
  reading,
}: Pick<
  SharedSurfaceProps,
  | "answerTransitionLocked"
  | "controlsReady"
  | "interaction"
  | "onReplay"
  | "onReviewNext"
  | "onReviewPrevious"
  | "onReturnToResults"
  | "paused"
  | "reviewItem"
  | "reading"
>) {
  if (reviewItem === null) return null;
  const lastReview =
    reviewItem.reviewIndex >= interaction.responses.length - 1;
  const selected = reviewItem.question.options.find(
    ({id}) => id === reviewItem.response.selectedOptionId,
  );
  const correct = reviewItem.question.options.find(
    ({id}) => id === reviewItem.response.correctOptionId,
  );
  const crossPlacement = isTs007CrossPlacementQuestion(
    reviewItem.question,
    interaction.questionOrder.length,
  );
  const selectedLabel = selected
    ? (crossPlacement
        ? ts007ChoiceForId(selected.id)?.symbol ?? selected.label
        : selected.contentKind === "source-symbol-only" ? FQ_SYMBOL_NAMES[selected.id] : selected.label)
    : undefined;
  const correctLabel = correct
    ? (crossPlacement
        ? ts007ChoiceForId(correct.id)?.symbol ?? correct.label
        : correct.contentKind === "source-symbol-only" ? FQ_SYMBOL_NAMES[correct.id] : correct.label)
    : undefined;

  return (
    <div
      className="course-g04-l03-fq-002-review"
      data-source-review-frame={reviewItem.reviewFrame}
      data-source-review-visual-parity-established="false"
    >
      <p className="course-g04-l03-fq-002-eyebrow">
        Answer review {reviewItem.sequenceNumber} of{
          " "
        }{interaction.responses.length}
      </p>
      <h2>{presentedQuestionText(reviewItem.question, crossPlacement)}</h2>
      <ReadingToolbar reading={reading} questionId={reviewItem.question.id}
        disabled={!controlsReady || answerTransitionLocked || paused} review />
      <QuestionContext
        compact
        crossPlacement={crossPlacement}
        question={reviewItem.question}
      />
      <p
        className={
          reviewItem.response.correct
            ? "course-g04-l03-fq-002-review-answer course-g04-l03-fq-002-review-answer--correct"
            : "course-g04-l03-fq-002-review-answer course-g04-l03-fq-002-review-answer--wrong"
        }
      >
        Your answer:{" "}
        <strong>
          {selected?.id}. {selectedLabel}
        </strong>
      </p>
      {!reviewItem.response.correct ? (
        <p className="course-g04-l03-fq-002-review-correct">
          Correct answer:{" "}
          <strong>
            {correct?.id}. {correctLabel}
          </strong>
        </p>
      ) : null}
      <div className="course-g04-l03-fq-002-actions">
        <button
          data-fq002-focus-control="review-previous"
          disabled={
            !controlsReady
            || answerTransitionLocked
            || paused
            || reviewItem.reviewIndex === 0
          }
          onClick={onReviewPrevious}
          type="button"
        >
          Previous answer
        </button>
        {lastReview ? (
          <button
            data-fq002-focus-control="return-to-results"
            disabled={!controlsReady || answerTransitionLocked || paused}
            onClick={onReturnToResults}
            type="button"
          >
            Return to results
          </button>
        ) : (
          <button
            data-fq002-focus-control="review-next"
            disabled={!controlsReady || answerTransitionLocked || paused}
            onClick={onReviewNext}
            type="button"
          >
            Next answer
          </button>
        )}
        <button
          data-fq002-focus-control="replay"
          disabled={!controlsReady || answerTransitionLocked || paused}
          onClick={onReplay}
          type="button"
        >
          Replay quiz
        </button>
      </div>
    </div>
  );
}

function StageSurface(props: SharedSurfaceProps) {
  const {
    answerTransitionLocked,
    canvasStatus,
    controlsReady,
    interaction,
    onAnswer,
    paused,
    reducedMotion,
    } = props;
  const question = interaction.currentQuestion;
  const ts007CrossPlacement = isTs007CrossPlacementQuestion(
    question,
    interaction.questionOrder.length,
  );

  return (
    <svg
      aria-busy={!controlsReady}
      aria-label="Final quiz"
      className="course-g04-l03-fq-002-stage-surface"
      data-answer-transition-locked={
        answerTransitionLocked ? "true" : "false"
      }
      data-current-js-controls-ready={controlsReady ? "true" : "false"}
      data-interaction-phase={interaction.phase}
      data-reduced-motion={reducedMotion ? "true" : "false"}
      data-source-canvas-status={canvasStatus}
      role="group"
      viewBox="0 0 800 600"
    >
      <foreignObject height="600" width="800" x="0" y="0">
        <div className="course-g04-l03-fq-002-stage-layer">
          <section
            className="course-g04-l03-fq-002-stage-panel course-g04-l03-fq-002-stage-panel--wide"
            data-final-quiz-source-visual-parity-effect={
              ts007CrossPlacement ? "none" : undefined
            }
            data-owner-directed-question-source={ts007CrossPlacement
              ? COURSE_G04_L03_FQ_TS007_CROSS_PLACEMENT.sourceAnimationId
              : undefined}
          >
            {!controlsReady ? (
              <p
                aria-live={canvasStatus === "error" ? "assertive" : "polite"}
                className="course-g04-l03-fq-002-loading"
                role={canvasStatus === "error" ? "alert" : "status"}
              >
                {sourceCanvasStatusMessage(canvasStatus)}
              </p>
            ) : null}

            {interaction.phase === "question" && question ? (
              <>
                <p className="course-g04-l03-fq-002-eyebrow">
                  <span>Final Quiz</span>
                  <strong>
                    Question {interaction.sequenceNumber} of{
                      " "
                    }{interaction.questionOrder.length}
                  </strong>
                </p>
                <h2>{presentedQuestionText(question, ts007CrossPlacement)}</h2>
                <ReadingToolbar reading={props.reading} questionId={question.id}
                  disabled={!controlsReady || answerTransitionLocked || paused} />
                <QuestionContext
                  compact
                  crossPlacement={ts007CrossPlacement}
                  question={question}
                />
                <BoundQuestionChoices
                  answerTransitionLocked={answerTransitionLocked}
                  controlsReady={controlsReady}
                  crossPlacement={ts007CrossPlacement}
                  interaction={interaction}
                  onAnswer={onAnswer}
                  paused={paused}
                  question={question}
                  reading={props.reading}
                />
              </>
            ) : null}

            {interaction.phase === "results" ? (
              <ResultsContent {...props} />
            ) : null}

            {interaction.phase === "review" ? (
              <ReviewContent {...props} />
            ) : null}
          </section>
        </div>
      </foreignObject>
    </svg>
  );
}

function ArtifactMask({phase}: {
  readonly phase: CourseG04L03Fq002InteractionState["phase"];
}) {
  return (
    <svg
      aria-hidden="true"
      className="course-g04-l03-fq-002-artifact-mask"
      data-functional-canvas-artifact-mask="Mc_Finish-QuestNo-CQ"
      data-functional-mask-phase={phase}
      data-modern-source-visual-cover="full-stage-opaque"
      focusable="false"
      viewBox="0 0 800 600"
    >
      <rect fill="#b8d8f7" height="600" width="800" x="0" y="0" />
    </svg>
  );
}

function MobileSurface({
  answerTransitionLocked,
  canvasStatus,
  controlsReady,
  interaction,
  onAnswer,
  onReplay,
  onReviewNext,
  onReviewPrevious,
  onReturnToResults,
  onStartReview,
  paused,
  placement,
  reading,
  reducedMotion,
  resultsGradeLabel,
  reviewItem,
}: MobileSurfaceProps) {
  const question = interaction.currentQuestion;
  const ts007CrossPlacement = isTs007CrossPlacementQuestion(
    question,
    interaction.questionOrder.length,
  );
  const shared = {
    answerTransitionLocked,
    canvasStatus,
    controlsReady,
    interaction,
    onAnswer,
    onReplay,
    onReviewNext,
    onReviewPrevious,
    onReturnToResults,
    onStartReview,
    paused,
    reading,
    reducedMotion,
    resultsGradeLabel,
    reviewItem,
    };

  return (
    <section
      aria-busy={!controlsReady}
      aria-label="Final quiz"
      className={
        "course-g04-l03-fq-002-mobile-controls "
        + `course-g04-l03-fq-002-mobile-controls--${placement}`
      }
      data-answer-transition-locked={
        answerTransitionLocked ? "true" : "false"
      }
      data-current-js-controls-ready={controlsReady ? "true" : "false"}
      data-interaction-companion-placement={placement}
      data-interaction-companion-surface="mobile"
      data-interaction-phase={interaction.phase}
      data-final-quiz-source-visual-parity-effect={
        ts007CrossPlacement ? "none" : undefined
      }
      data-owner-directed-question-source={ts007CrossPlacement
        ? COURSE_G04_L03_FQ_TS007_CROSS_PLACEMENT.sourceAnimationId
        : undefined}
      data-reduced-motion={reducedMotion ? "true" : "false"}
      data-source-canvas-status={canvasStatus}
    >
      {!controlsReady ? (
        <p
          aria-live={canvasStatus === "error" ? "assertive" : "polite"}
          className="course-g04-l03-fq-002-loading"
          role={canvasStatus === "error" ? "alert" : "status"}
        >
          {sourceCanvasStatusMessage(canvasStatus)}
        </p>
      ) : null}

      {interaction.phase === "question" && question ? (
        <>
          <p className="course-g04-l03-fq-002-eyebrow">
            <span>Final Quiz</span>
            <strong>
              Question {interaction.sequenceNumber} of {interaction.questionOrder.length}
            </strong>
          </p>
          <h2>{presentedQuestionText(question, ts007CrossPlacement)}</h2>
          <ReadingToolbar reading={reading} questionId={question.id}
            disabled={!controlsReady || answerTransitionLocked || paused} />
          <QuestionContext
            crossPlacement={ts007CrossPlacement}
            question={question}
          />
          <BoundQuestionChoices
            answerTransitionLocked={answerTransitionLocked}
            controlsReady={controlsReady}
            crossPlacement={ts007CrossPlacement}
            interaction={interaction}
            onAnswer={onAnswer}
            paused={paused}
            question={question}
            reading={reading}
          />
        </>
      ) : null}

      {interaction.phase === "results" ? (
        <ResultsContent {...shared} />
      ) : null}

      {interaction.phase === "review" ? (
        <ReviewContent {...shared} />
      ) : null}
    </section>
  );
}

function DisabledSourceIntegrations() {
  return (
    <div
      aria-label="Legacy final-quiz host integrations are unavailable"
      data-source-audio-enabled="false"
      data-source-get-url-enabled="false"
      data-source-host-close-report-enabled="false"
      data-source-lms-enabled="false"
      data-source-spanish-enabled="false"
      hidden
    >
      {Object.entries(COURSE_G04_L03_FQ_002_DISABLED_INTEGRATIONS).map(
        ([integration]) => (
          <button disabled key={integration} type="button">
            {integration} unavailable
          </button>
        ),
      )}
    </div>
  );
}

export function createCourseG04L03FinalQuizFunctionalRenderer({
  animationId,
  createInteractionState,
  functionalEntryFrame,
  functionalHostFrameEnd,
  functionalScope,
  getReviewItem,
  reduceInteraction,
  resultsDonorFrame,
  resultsGradeLabel,
  sourceCandidate,
  sourceDomain,
  sourceScenario,
}: FinalQuizFunctionalRendererConfig) {
  const SourceStaticRenderer = sourceCandidate.Renderer;
  const quiz: SavedQuiz<
    CourseG04L03Fq002InteractionState,
    CourseG04L03Fq002InteractionAction
  > = {
    animationId,
    answers: ["answer"],
    create: createInteractionState,
    reduce: reduceInteraction,
    progress: ({questionOrder, responses, score}) => ({
      answered: responses.length,
      correct: score,
      total: questionOrder.length,
    }),
  };

  return function CourseG04L03FinalQuizFunctionalRenderer(
    props: AnimationRendererProps,
  ) {
    const deterministicEvidenceCapture = isDeterministicEvidenceCapture(props);
    const [interaction, dispatch] = useSavedQuiz(quiz, {
      enabled: !deterministicEvidenceCapture,
      replay: props.replay,
      seed: props.seed,
    });
  const [canvasStatus, setCanvasStatus] =
    useState<SourceCanvasStatus>("idle");
  const [sourceCanvasSnapshot, setSourceCanvasSnapshot] =
    useState<SourceCanvasSnapshot | null>(null);
  const [answerTransitionLocked, setAnswerTransitionLocked] = useState(false);
  const [companionTarget, setCompanionTarget] =
    useState<HTMLElement | null>(null);
  const rendererRef = useRef<HTMLDivElement>(null);
  const visualHostRef = useRef<HTMLDivElement>(null);
  const lastFocusedControlRef = useRef<string | null>(null);
  const answerTransitionLockRef = useRef(false);
  const [chosenReadingLanguage, setReadingLanguage] = useState<'en' | 'es'>(props.uiLanguage ?? 'en');
  const englishOnly = props.spanishAvailable === false && props.uiLanguage !== 'es';
  const readingLanguage = englishOnly ? 'en' : chosenReadingLanguage;
  const readingHostRef = useRef(props.onLessonHostRequest);
  readingHostRef.current = props.onLessonHostRequest;
  const ownedReadingCueRef = useRef<string | null>(null);
  const stopReading = () => {
    const cueId = ownedReadingCueRef.current;
    ownedReadingCueRef.current = null;
    if (cueId) readingHostRef.current?.({type: 'stop-audio', cueId});
  };

  const requestedFrameDomain = props.frameDomain ?? sourceDomain;
  const interactionEnabled =
    props.frame >= functionalEntryFrame
    && props.frame <= functionalHostFrameEnd
    && requestedFrameDomain === sourceDomain
    && props.scenario === sourceScenario
    && props.lang === "en"
    && !deterministicEvidenceCapture;
  const sourceVisualFrame = interactionEnabled
    ? sourceFrameForInteraction(interaction, resultsDonorFrame)
    : props.frame;
  const donorSourceVisualState = useMemo(
    () =>
      sourceCandidate.getFrameState(sourceVisualFrame, {
        entryStateSha256: props.entryStateSha256,
        frameDomain: requestedFrameDomain,
        lang: props.lang,
        requirementId: props.requirementId,
        scenario: props.scenario,
        seed: props.seed,
        traceId: props.traceId,
      }),
    [
      props.entryStateSha256,
      props.lang,
      props.requirementId,
      props.scenario,
      props.seed,
      props.traceId,
      requestedFrameDomain,
      sourceVisualFrame,
    ],
  );
  const sourceVisualState = interactionEnabled
    ? donorSourceVisualState
    : props.state;
  const sourceCanvasRenderKey =
    `source-${animationId}-${props.replay ?? 0}-${props.seed}-${sourceVisualFrame}`;
  const reviewItem = getReviewItem(interaction);
  const sourceSymbolQuestion =
    interaction.phase === "review"
      ? reviewItem?.question ?? null
      : interaction.currentQuestion;
  const ts007CrossPlacement =
    isTs007CrossPlacementQuestion(
      sourceSymbolQuestion,
      interaction.questionOrder.length,
    );
  const sourceSymbolProjectionRequired =
    sourceSymbolQuestion?.options[0]?.contentKind === "source-symbol-only"
    && !ts007CrossPlacement;
  const sourceSymbolProjectionReady =
    !sourceSymbolProjectionRequired
    || sourceCanvasSnapshot?.frame === sourceVisualFrame;
  const controlsReady =
    interactionEnabled
    && canvasStatus === "ready"
    && sourceSymbolProjectionReady;
  const focusTarget = focusTargetForInteraction(interaction);
  useEffect(() => {
    stopReading();
  }, [interaction.phase, sourceSymbolQuestion?.id, props.replay, props.seed, interactionEnabled]);
  useEffect(() => () => {stopReading();}, []);
  const reading: QuizReading = {
    enabled: props.audioEnabled === true && Boolean(props.onLessonHostRequest) && interactionEnabled,
    language: readingLanguage,
    englishOnly,
    activeCueId: props.activeInteractiveAudioId ?? null,
    setLanguage: language => {stopReading(); setReadingLanguage(language);},
    cueId: (questionId, part) => getFinalQuizReadingAsset(questionId, part, readingLanguage)?.id ?? null,
    read: (questionId, part) => {
      if (!controlsReady || answerTransitionLockRef.current || props.paused
        || props.audioEnabled !== true || questionId !== sourceSymbolQuestion?.id) return;
      const asset = getFinalQuizReadingAsset(questionId, part, readingLanguage);
      if (!asset) return;
      if (props.activeInteractiveAudioId === asset.id) {stopReading(); return;}
      stopReading();
      const decision = props.onLessonHostRequest?.({type: 'play-audio', cueId: asset.id});
      if (decision?.status === 'allowed') ownedReadingCueRef.current = asset.id;
    },
  };

  useEffect(() => {
    if (controlsReady && interaction.phase === "results"
      && interaction.responses.length === interaction.questionOrder.length) {
      props.onActivityComplete?.();
    }
  }, [controlsReady, interaction.phase, interaction.responses.length,
    interaction.questionOrder.length, props.onActivityComplete]);

  const sourceCanvas = useMemo(
    () => (
      <SourceStaticRenderer
        entryStateSha256={props.entryStateSha256}
        frame={sourceVisualFrame}
        frameDomain={requestedFrameDomain}
        key={`${sourceCanvasRenderKey}-${
          interactionEnabled ? "functional" : "source"
        }`}
        lang={props.lang}
        replay={props.replay}
        requirementId={props.requirementId}
        scenario={props.scenario}
        seed={props.seed}
        state={sourceVisualState}
        traceId={props.traceId}
      />
    ),
    [
      interactionEnabled,
      props.entryStateSha256,
      props.lang,
      props.replay,
      props.requirementId,
      props.scenario,
      props.seed,
      props.traceId,
      requestedFrameDomain,
      sourceCanvasRenderKey,
      sourceVisualFrame,
      sourceVisualState,
    ],
  );

  // useSavedQuiz starts a new attempt on Replay and otherwise keeps the answers.
  useEffect(() => {
    setCanvasStatus(interactionEnabled ? "loading" : "idle");
    setSourceCanvasSnapshot(null);
    answerTransitionLockRef.current = false;
    setAnswerTransitionLocked(false);
  }, [interactionEnabled, props.replay, props.seed]);

  useEffect(() => {
    if (!props.pageInteractionCompanionTargetId) {
      setCompanionTarget(null);
      return;
    }
    setCompanionTarget(
      document.getElementById(props.pageInteractionCompanionTargetId),
    );
  }, [props.pageInteractionCompanionTargetId]);

  useEffect(() => {
    const host = visualHostRef.current;
    if (!host || !interactionEnabled) {
      setCanvasStatus("idle");
      setSourceCanvasSnapshot(null);
      return;
    }
    setCanvasStatus("loading");
    setSourceCanvasSnapshot(null);
    const update = () => {
      const sourceCandidate = host.querySelector<HTMLElement>(
        '[data-candidate-status="source-static-engineering-not-strict"]'
        + '[data-canvas-status]',
      );
      const nextStatus = sourceCandidate?.dataset.canvasStatus;
      if (
        nextStatus === "idle"
        || nextStatus === "loading"
        || nextStatus === "ready"
        || nextStatus === "error"
        || nextStatus === "blocked"
      ) {
        setCanvasStatus(nextStatus);
        if (nextStatus === "ready") {
          const sourceElement = host.querySelector<HTMLCanvasElement>(
            `canvas[data-course-canvas="${animationId}"]`,
          );
          const renderedFrame = Number(
            sourceElement?.dataset.flashFrame ?? Number.NaN,
          );
          if (sourceElement && renderedFrame === sourceVisualFrame) {
            setSourceCanvasSnapshot((previous) =>
              previous?.element === sourceElement
                && previous.frame === renderedFrame
                ? previous
                : {element: sourceElement, frame: renderedFrame},
            );
          } else {
            setSourceCanvasSnapshot(null);
          }
        } else {
          setSourceCanvasSnapshot(null);
        }
      }
    };
    update();
    const observer = new MutationObserver(update);
    observer.observe(host, {
      attributeFilter: ["data-canvas-status"],
      attributes: true,
      childList: true,
      subtree: true,
    });
    return () => observer.disconnect();
  }, [
    animationId,
    interactionEnabled,
    sourceCanvasRenderKey,
    sourceVisualFrame,
  ]);

  useEffect(() => {
    if (!answerTransitionLocked || !controlsReady) return;
    const timeout = window.setTimeout(() => {
      answerTransitionLockRef.current = false;
      setAnswerTransitionLocked(false);
    }, 350);
    return () => window.clearTimeout(timeout);
  }, [
    answerTransitionLocked,
    controlsReady,
    interaction.phase,
    sourceVisualFrame,
  ]);

  useEffect(() => {
    if (
      !interactionEnabled
      || !controlsReady
      || answerTransitionLocked
    ) return;
    const frame = window.requestAnimationFrame(() => {
      const activeElement = document.activeElement;
      const focusRoots = [rendererRef.current, companionTarget].filter(
        (root): root is HTMLElement => root !== null,
      );
      const focusAlreadyOwned = activeElement instanceof HTMLElement
        && focusRoots.some((root) => root.contains(activeElement));
      const outsideFocusMustStay = activeElement instanceof HTMLElement
        && activeElement !== document.body
        && activeElement !== document.documentElement
        // A second click on the disabled answer can fall back to the host's
        // focusable main. Keep the next question keyboard-ready in that case.
        && activeElement !== rendererRef.current?.closest("main")
        && !focusAlreadyOwned;
      if (outsideFocusMustStay) return;
      findVisibleFocusTarget(
        focusRoots,
        focusTarget,
      )?.focus();
    });
    return () => window.cancelAnimationFrame(frame);
  }, [
    answerTransitionLocked,
    companionTarget,
    controlsReady,
    focusTarget,
    interactionEnabled,
    sourceVisualFrame,
  ]);

  useEffect(() => {
    const media = window.matchMedia(RESPONSIVE_CONTROLS_MEDIA);
    const migrateFocus = () => {
      const active = document.activeElement;
      const target =
        active instanceof HTMLElement
          ? active.dataset.fq002FocusControl
            ?? lastFocusedControlRef.current
            ?? focusTarget
          : lastFocusedControlRef.current ?? focusTarget;
      window.requestAnimationFrame(() => {
        findVisibleFocusTarget(
          [rendererRef.current, companionTarget],
          target,
        )?.focus();
      });
    };
    media.addEventListener("change", migrateFocus);
    return () => media.removeEventListener("change", migrateFocus);
  }, [companionTarget, focusTarget]);

  const replay = () => {
    stopReading();
    answerTransitionLockRef.current = false;
    setAnswerTransitionLocked(false);
    dispatch({type: "replay", seed: props.seed});
    setCanvasStatus("loading");
    setSourceCanvasSnapshot(null);
    props.onReplay?.();
  };
  const sharedSurfaceProps: SharedSurfaceProps = {
    reading,
    answerTransitionLocked,
    canvasStatus,
    controlsReady,
    interaction,
    onAnswer: (optionId, questionId, sequenceNumber) => {
      if (
        answerTransitionLockRef.current
        || interaction.phase !== "question"
        || interaction.currentQuestion?.id !== questionId
        || interaction.sequenceNumber !== sequenceNumber
      ) {
        return;
      }
      stopReading();
      answerTransitionLockRef.current = true;
      setAnswerTransitionLocked(true);
      setCanvasStatus("loading");
      setSourceCanvasSnapshot(null);
      dispatch({
        type: "answer",
        optionId,
        questionId,
        sequenceNumber,
      });
    },
    onReplay: replay,
    onReviewNext: () => {stopReading(); dispatch({type: "review-next"});},
    onReviewPrevious: () => {stopReading(); dispatch({type: "review-previous"});},
    onStartReview: () => {stopReading(); dispatch({type: "start-review"});},
    onReturnToResults: () => {stopReading(); dispatch({type: "return-to-results"});},
    paused: props.paused ?? false,
    reducedMotion: props.reducedMotion ?? false,
    resultsGradeLabel,
    reviewItem,
    };
  const mobileSurface = (
    <MobileSurface
      {...sharedSurfaceProps}
      placement={companionTarget ? "portal" : "fallback"}
    />
  );

  return (
    <div
      data-answer-transition-locked={
        answerTransitionLocked ? "true" : "false"
      }
      data-authoritative-baseline-accepted="false"
      data-behavior-parity-established="false"
      data-current-js-controls-enabled={interactionEnabled ? "true" : "false"}
      data-current-js-controls-ready={controlsReady ? "true" : "false"}
      data-current-js-functional-entry={
        `${sourceDomain}:${functionalEntryFrame}:${sourceScenario}:en`
      }
      data-current-js-functional-host-frame-window={
        `${functionalEntryFrame}-${functionalHostFrameEnd}`
      }
      data-current-js-functional-scope={functionalScope}
      data-final-quiz-animation-id={animationId}
      data-final-quiz-question-count={interaction.questionOrder.length}
      data-fq-reading-enabled={reading.enabled ? 'true' : 'false'}
      data-fq-reading-language={readingLanguage}
      data-fq-reading-question-id={sourceSymbolQuestion?.id}
      data-current-js-overlay-count={interactionEnabled ? "1" : "0"}
      data-current-js-sequence-number={interaction.sequenceNumber ?? undefined}
      data-current-js-source-visual-frame={sourceVisualFrame}
      data-final-quiz-source-visual-parity-effect={
        ts007CrossPlacement ? "none" : undefined
      }
      data-owner-directed-question-source={ts007CrossPlacement
        ? COURSE_G04_L03_FQ_TS007_CROSS_PLACEMENT.sourceAnimationId
        : undefined}
      data-deterministic-evidence-capture={
        deterministicEvidenceCapture ? "true" : "false"
      }
      data-human-visual-review-accepted="false"
      data-host-paused={props.paused ? "true" : "false"}
      data-interaction-phase={interaction.phase}
      data-natural-runtime-trace-accepted="false"
      data-owner-accepted="false"
      data-reduced-motion={props.reducedMotion ? "true" : "false"}
      data-results-grade-label={resultsGradeLabel}
      data-source-random-parity-established="false"
      data-source-symbol-projection={
        interactionEnabled
          ? ts007CrossPlacement
            ? "owner-directed-current-javascript-ts007-visual"
            : "source-bound-semantic-number-line-and-shapes"
          : undefined
      }
      data-source-results-visual-parity-established="false"
      data-source-review-visual-parity-established="false"
      data-source-static-dynamic-visibility-counter-parity-established="false"
      data-strict-acceptance-effect="none"
      data-strict-migration-complete="false"
      data-lesson-published="false"
      onBlurCapture={(event) => {
        const nextTarget = event.relatedTarget;
        if (
          nextTarget instanceof Node
          && !rendererRef.current?.contains(nextTarget)
          && !companionTarget?.contains(nextTarget)
        ) {
          lastFocusedControlRef.current = null;
        }
      }}
      onFocusCapture={(event) => {
        lastFocusedControlRef.current =
          event.target instanceof HTMLElement
            ? event.target.dataset.fq002FocusControl ?? null
            : null;
      }}
      ref={rendererRef}
      style={{
        margin: "0 auto",
        maxWidth: "100%",
        position: "relative",
        width: "100%",
      }}
    >
      <style>{`
        /* The semantic quiz scales with the host width. It must not inherit
           the vertical compensation for native-sized 800px source canvases. */
        .lesson-shell2[data-host-presentation="modern-wide"]
          .lesson-shell2__legacy-stage
          .runtime-shell:has([data-final-quiz-animation-id][data-current-js-controls-enabled="true"]) {
          max-width: none;
          top: 0;
        }

        .course-g04-l03-fq-002-mobile-fallback-slot,
        .course-g04-l03-fq-002-mobile-controls {
          display: none;
        }

        .course-g04-l03-fq-002-functional-overlay {
          aspect-ratio: 4 / 3;
          inset: 0 0 auto;
          pointer-events: none;
          position: absolute;
          width: 100%;
          z-index: 4;
        }

        .course-g04-l03-fq-002-artifact-mask,
        .course-g04-l03-fq-002-stage-surface {
          height: auto;
          inset: 0;
          pointer-events: none;
          position: absolute;
          width: 100%;
        }

        .course-g04-l03-fq-002-artifact-mask {
          z-index: 1;
        }

        .course-g04-l03-fq-002-stage-surface {
          z-index: 2;
        }

        .course-g04-l03-fq-002-stage-layer {
          box-sizing: border-box;
          font-family: ${SOURCE_FONT};
          height: 600px;
          pointer-events: none;
          position: relative;
          width: 800px;
        }

        .course-g04-l03-fq-002-stage-panel {
          background: rgb(247 252 255 / 97%);
          border: 3px solid #174c91;
          border-radius: 16px;
          box-shadow: 0 7px 22px rgb(4 37 80 / 26%);
          box-sizing: border-box;
          color: #10213b;
          display: grid;
          gap: 7px;
          left: 50%;
          max-height: 394px;
          overflow: auto;
          padding: 12px;
          pointer-events: auto;
          position: absolute;
          top: 121px;
          transform: translateX(-50%);
          width: 700px;
        }

        .course-g04-l03-fq-002-stage-panel--wide {
          width: 700px;
        }

        .course-g04-l03-fq-002-eyebrow {
          align-items: center;
          color: #174c91;
          display: flex;
          font-family: system-ui, sans-serif;
          font-size: 13px;
          font-weight: 800;
          gap: 8px;
          justify-content: space-between;
          letter-spacing: .01em;
          margin: 0;
        }

        .course-g04-l03-fq-002-eyebrow span {
          background: #ffdf37;
          border-radius: 999px;
          color: #10213b;
          padding: 4px 8px;
        }

        .course-g04-l03-fq-002-stage-panel h2,
        .course-g04-l03-fq-002-mobile-controls h2 {
          font-family: ${SOURCE_FONT};
          font-size: 20px;
          line-height: 1.18;
          margin: 0;
          white-space: pre-line;
        }

        .course-g04-l03-fq-002-context-copy,
        .course-g04-l03-fq-002-loading {
          font-family: system-ui, sans-serif;
          font-size: 14px;
          line-height: 1.25;
          margin: 0;
        }

        .course-g04-l03-fq-002-number-line,
        .course-g04-l03-fq-002-ts007-number-line {
          background: #eef7ff;
          border: 2px solid #6b86a9;
          border-radius: 12px;
          box-sizing: border-box;
          display: block;
          height: auto;
          padding: 4px;
          width: 100%;
        }

        .course-g04-l03-fq-002-ts007-axis,
        .course-g04-l03-fq-002-ts007-tick {
          stroke: #213c66;
          stroke-linecap: round;
        }

        .course-g04-l03-fq-002-ts007-axis {
          fill: none;
          stroke-width: 4;
        }

        .course-g04-l03-fq-002-ts007-tick {
          stroke-width: 3;
        }

        .course-g04-l03-fq-002-ts007-label {
          fill: #e53b55;
          font: 800 22px/1 system-ui, sans-serif;
        }

        .course-g04-l03-fq-002-choice-symbol,
        .course-g04-l03-fq-002-ts007-choice-symbol {
          display: block;
          grid-area: symbol;
          height: 44px;
          margin: auto;
          width: 56px;
        }

        .course-g04-l03-fq-002-context-table {
          border-collapse: collapse;
          font: 700 14px/1.15 system-ui, sans-serif;
          width: 100%;
        }

        .course-g04-l03-fq-002-context-table th,
        .course-g04-l03-fq-002-context-table td {
          border: 1px solid #6b86a9;
          padding: 4px 6px;
          text-align: left;
          white-space: pre-line;
        }

        .course-g04-l03-fq-002-context-table th {
          background: #dcecff;
        }

        .course-g04-l03-fq-002-context-table--compact {
          font-size: 12px;
        }

        .course-g04-l03-fq-002-reading-toolbar {
          align-items: center; display: flex; flex-wrap: wrap; gap: 6px;
          font: 600 12px/1.2 system-ui, sans-serif;
        }
        .course-g04-l03-fq-002-reading-toolbar label {display: flex; align-items: center; gap: 5px;}
        .course-g04-l03-fq-002-reading-toolbar select,
        .course-g04-l03-fq-002-reading-button {
          border: 1px solid #406d97; border-radius: 7px; background: #edf7ff;
          color: #174c70; font: 650 12px/1.2 system-ui, sans-serif;
          min-height: 32px; padding: 5px 7px;
        }
        .course-g04-l03-fq-002-reading-button {display: inline-flex; align-items: center; justify-content: center; gap: 5px; cursor: pointer;}
        .course-g04-l03-fq-002-reading-button[aria-pressed="true"] {background: #c8eaf4; border-color: #154f74;}
        .course-g04-l03-fq-002-reading-button:focus-visible,
        .course-g04-l03-fq-002-reading-toolbar select:focus-visible {outline: 3px solid #001c64; outline-offset: 2px;}
        .course-g04-l03-fq-002-reading-toolbar :disabled {opacity: .55; cursor: default;}
        .course-g04-l03-fq-002-choice-row {display: grid; grid-template-columns: minmax(0, 1fr); gap: 5px;}
        .course-g04-l03-fq-002-choice-row:has(.course-g04-l03-fq-002-reading-button) {grid-template-columns: minmax(0, 1fr) 40px;}
        .course-g04-l03-fq-002-choice-row > button:first-child {width: 100%; min-width: 0;}
        .course-g04-l03-fq-002-choices .course-g04-l03-fq-002-reading-button {
          background: #edf7ff; border: 1px solid #406d97; padding: 5px; border-radius: 9px; color: #174c70;
        }
        @media (max-width: 640px), (any-pointer: coarse) {
          .course-g04-l03-fq-002-reading-toolbar select,
          .course-g04-l03-fq-002-reading-toolbar button {min-height: 44px;}
          .course-g04-l03-fq-002-choice-row:has(.course-g04-l03-fq-002-reading-button) {grid-template-columns: minmax(0, 1fr) 48px;}
        }
        @media (min-width: 641px) and (any-pointer: fine) {
          .course-g04-l03-fq-002-stage-panel .course-g04-l03-fq-002-number-line,
          .course-g04-l03-fq-002-stage-panel .course-g04-l03-fq-002-ts007-number-line {max-height: 122px;}
          .course-g04-l03-fq-002-choices .course-g04-l03-fq-002-choice-symbol,
          .course-g04-l03-fq-002-choices .course-g04-l03-fq-002-ts007-choice-symbol {height: 34px; width: 44px;}
        }

        .course-g04-l03-fq-002-choices {
          display: grid;
          gap: 8px;
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }

        .course-g04-l03-fq-002-choices button,
        .course-g04-l03-fq-002-actions button {
          align-items: center;
          background: linear-gradient(#fff68a, #5ed3d7);
          border: 2px solid #174c91;
          border-radius: 12px;
          box-sizing: border-box;
          color: #111b2d;
          cursor: pointer;
          display: flex;
          font-family: ${SOURCE_FONT};
          font-size: 14px;
          gap: 7px;
          justify-content: center;
          min-height: 46px;
          padding: 6px 9px;
        }

        .course-g04-l03-fq-002-choices button strong {
          align-items: center;
          background: #ffcf1d;
          border: 1px solid #b37200;
          border-radius: 50%;
          display: inline-flex;
          flex: 0 0 28px;
          height: 28px;
          justify-content: center;
        }

        .course-g04-l03-fq-002-choices button span {
          min-width: 0;
          overflow-wrap: anywhere;
        }

        .course-g04-l03-fq-002-choices
        button[data-source-content-kind="source-symbol-only"] {
          display: grid;
          grid-template-areas: "id symbol label";
          grid-template-columns: 28px 50px auto;
          justify-content: center;
        }

        .course-g04-l03-fq-002-choices
        button[data-source-content-kind="source-symbol-only"] strong {
          grid-area: id;
        }



        .course-g04-l03-fq-002-choices
        button[data-source-content-kind="source-symbol-only"] span {
          font: 800 14px/1.1 system-ui, sans-serif;
          grid-area: label;
        }

        .course-g04-l03-fq-002-choices button:focus-visible,
        .course-g04-l03-fq-002-actions button:focus-visible {
          box-shadow: 0 0 0 3px #fff;
          outline: 4px solid #001c64;
          outline-offset: 2px;
        }

        .course-g04-l03-fq-002-choices button:disabled,
        .course-g04-l03-fq-002-actions button:disabled {
          cursor: default;
          opacity: .55;
        }

        .course-g04-l03-fq-002-results,
        .course-g04-l03-fq-002-review {
          display: grid;
          gap: 10px;
        }

        .course-g04-l03-fq-002-results > *,
        .course-g04-l03-fq-002-review > * {
          margin-block: 0;
        }

        .course-g04-l03-fq-002-score {
          align-items: baseline;
          display: flex;
          gap: 10px;
          justify-content: center;
        }

        .course-g04-l03-fq-002-score strong {
          color: #075fb7;
          font-size: 72px;
          line-height: .95;
        }

        .course-g04-l03-fq-002-score span {
          font: 800 20px system-ui, sans-serif;
        }

        .course-g04-l03-fq-002-review-answer,
        .course-g04-l03-fq-002-review-correct {
          border-radius: 9px;
          font: 700 14px/1.3 system-ui, sans-serif;
          padding: 8px 10px;
        }

        .course-g04-l03-fq-002-review-answer--correct {
          background: #dff8e4;
          border: 2px solid #208447;
        }

        .course-g04-l03-fq-002-review-answer--wrong {
          background: #fff0ed;
          border: 2px solid #bd3e2f;
        }

        .course-g04-l03-fq-002-review-correct {
          background: #eef8ff;
          border: 2px solid #2375c9;
        }

        .course-g04-l03-fq-002-actions {
          display: grid;
          gap: 8px;
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }

        .course-g04-l03-fq-002-review
        .course-g04-l03-fq-002-actions {
          grid-template-columns: repeat(3, minmax(0, 1fr));
        }

        @media ${RESPONSIVE_CONTROLS_MEDIA} {
          /* The companion contains the complete question. Its source donor
             stays mounted for readiness checks without an empty blue stage.
             Host dialogs, including resume after a phone reload, stay visible. */
          .lesson-shell2[data-host-presentation="modern-wide"]
            .lesson-shell2__legacy-stage:has([data-final-quiz-animation-id][data-current-js-controls-enabled="true"]):not(:has([role="dialog"])) {
            display: none;
          }

          .course-g04-l03-fq-002-stage-surface {
            display: none;
          }

          .course-g04-l03-fq-002-mobile-fallback-slot {
            aspect-ratio: 4 / 3;
            display: block;
            inset: 0 0 auto;
            pointer-events: none;
            position: absolute;
            width: 100%;
            z-index: 5;
          }

          .course-g04-l03-fq-002-mobile-controls {
            background: #f7fcff;
            border: 2px solid #174c91;
            border-radius: 14px;
            box-sizing: border-box;
            color: #10213b;
            display: grid;
            font-family: ${SOURCE_FONT};
            gap: 10px;
            padding: 12px;
          }

          .course-g04-l03-fq-002-mobile-controls--fallback {
            left: 3%;
            max-height: 90%;
            overflow: auto;
            pointer-events: auto;
            position: absolute;
            right: 3%;
            top: 5%;
          }

          .course-g04-l03-fq-002-mobile-controls--portal {
            margin: 12px 0;
            max-width: 100%;
            pointer-events: auto;
            position: relative;
            width: 100%;
          }

          .course-g04-l03-fq-002-mobile-controls
          .course-g04-l03-fq-002-eyebrow {
            align-items: flex-start;
            flex-direction: column;
          }

          .course-g04-l03-fq-002-mobile-controls h2 {
            font-size: 18px;
          }

          .course-g04-l03-fq-002-mobile-controls
          .course-g04-l03-fq-002-choices button,
          .course-g04-l03-fq-002-mobile-controls
          .course-g04-l03-fq-002-actions button {
            min-height: 48px;
            min-width: 48px;
          }

          .course-g04-l03-fq-002-mobile-controls
          :is(button):focus-visible {
            box-shadow: 0 0 0 3px #ffdf37;
            outline: 3px solid #001c64;
            outline-offset: 2px;
          }

          .course-g04-l03-fq-002-mobile-controls
          .course-g04-l03-fq-002-review
          .course-g04-l03-fq-002-actions {
            grid-template-columns: 1fr;
          }
        }

        @media (max-width: 390px) {
          .course-g04-l03-fq-002-mobile-controls
          .course-g04-l03-fq-002-choices,
          .course-g04-l03-fq-002-mobile-controls
          .course-g04-l03-fq-002-actions {
            grid-template-columns: 1fr;
          }
        }

        @media (min-width: 1280px) and (any-pointer: coarse) {
          .course-g04-l03-fq-002-mobile-controls--portal {
            grid-column: 1 / -1;
            grid-row: 7;
          }
        }
      `}</style>

      <div
        aria-hidden={interactionEnabled ? true : undefined}
        data-source-canvas-accessibility-isolated={
          interactionEnabled ? "true" : "false"
        }
        data-source-canvas-visual-exposure={
          interactionEnabled
            ? "hidden-behind-modern-backdrop"
            : "source-only"
        }
        inert={interactionEnabled ? true : undefined}
        ref={visualHostRef}
        style={{pointerEvents: interactionEnabled ? "none" : undefined}}
      >
        {sourceCanvas}
      </div>

      {interactionEnabled ? (
        <>
          <div
            className="course-g04-l03-fq-002-functional-overlay"
            data-current-js-functional-overlay={`${animationId}-quiz`}
          >
            <ArtifactMask phase={interaction.phase} />
            <StageSurface {...sharedSurfaceProps} />
          </div>
          <DisabledSourceIntegrations />
          {companionTarget
            ? createPortal(mobileSurface, companionTarget)
            : (
                <div className="course-g04-l03-fq-002-mobile-fallback-slot">
                  {mobileSurface}
                </div>
              )}
          <p aria-live="polite" style={visuallyHiddenStyle}>
            {interaction.phase === "question"
              ? `Question ${interaction.sequenceNumber} of ${interaction.questionOrder.length}.`
              : interaction.phase === "results"
                ? `Quiz complete. Score ${interaction.score} of ${
                    interaction.results?.total
                    ?? interaction.questionOrder.length
                  }.`
                : `Review answer ${
                    (interaction.reviewIndex ?? 0) + 1
                  } of ${interaction.responses.length}.`}
          </p>
        </>
      ) : null}
      </div>
    );
  };
}

export const CourseG04L03Fq002Renderer =
  createCourseG04L03FinalQuizFunctionalRenderer({
    animationId: "course-g04-l03-fq-002",
    createInteractionState: createCourseG04L03Fq002InteractionState,
    functionalEntryFrame: FUNCTIONAL_ENTRY_FRAME,
    functionalHostFrameEnd: FUNCTIONAL_ENTRY_FRAME,
    functionalScope: "fq002-ten-question-source-bound-final-quiz",
    getReviewItem: getCourseG04L03Fq002ReviewItem,
    reduceInteraction: reduceCourseG04L03Fq002Interaction,
    resultsDonorFrame: RESULTS_DONOR_FRAME,
    resultsGradeLabel: "Performance level",
    sourceCandidate: candidate,
    sourceDomain: SOURCE_DOMAIN,
    sourceScenario: SOURCE_SCENARIO,
  });

export {COURSE_G04_L03_FQ_002_SOURCE};
export const COURSE_G04_L03_FQ_002_MOVIE = candidate.movie;
export const COURSE_G04_L03_FQ_002_RUNTIME = candidate.runtime;
export const COURSE_G04_L03_FQ_002_SOURCE_CONTRACT = Object.freeze({
  ...candidate.sourceContract,
  currentJavascriptInteractionStatus:
    "source-script-bound-functional-final-quiz-candidate",
  currentJavascriptFunctionalEntry: Object.freeze({
    frameDomain: SOURCE_DOMAIN,
    frame: FUNCTIONAL_ENTRY_FRAME,
    scenario: SOURCE_SCENARIO,
    language: "en",
    deterministicCaptureOverlayEnabled: false,
  }),
  currentJavascriptInteractionScope: Object.freeze([
    "twenty-five-source-bound-question-and-review-pairs",
    "seeded-current-javascript-ten-of-twenty-five-without-replacement",
    "source-shape-atomic-answer-and-immediate-advance",
    "stale-and-double-answer-dispatch-rejected",
    "physical-double-click-answer-transition-lock",
    "Q7-Q12-source-bound-complete-number-lines-and-named-shape-choices",
    "source-score-bands-and-current-javascript-results",
    "current-javascript-text-review-previous-next-enhancement",
    "source-question-and-review-frame-donor-projection",
    "opaque-full-stage-modern-backdrop-hides-source-canvas-visual-layer",
    "deterministic-capture-preserves-unmodified-source-static-drawing-with-zero-overlay",
    "whole-state-replay-reset",
    "pause-disables-actions",
    "reduced-motion-static-interaction",
    "responsive-mobile-and-coarse-pointer-companion-surface",
    "wide-coarse-companion-grid-row-seven",
    "desktop-mobile-focus-migration",
    "functional-source-canvas-aria-inert-and-pointer-event-isolated",
    "controls-fail-closed-until-source-canvas-ready",
  ]),
  interactionAuthority: COURSE_G04_L03_FQ_002_INTERACTION_AUTHORITY,
  functionalMaskingPolicy:
    COURSE_G04_L03_FQ_002_FUNCTIONAL_MASKING_POLICY,
  sourceStaticDynamicVisibilityAndCounterParityEstablished: false,
  sourceQuestionSelectionParityEstablished: false,
  sourceReviewVisualParityEstablished: false,
  sourceResultsVisualParityEstablished: false,
  sourceAudioEnabled: true,
  interactiveReading: "source-host-bound-en-es-user-activated",
  humanAudioReviewAccepted: false,
  sourceSpanishEnabled: false,
  sourceSpanishReadingEnabled: true,
  sourceLmsAndGetUrlEnabled: false,
  sourceHostCloseReportEnabled: false,
  behaviorParityEstablished: false,
  replayParityEstablished: false,
  authoritativeOriginalRuntimeAccepted: false,
  naturalRuntimeTraceAccepted: false,
  humanVisualReviewAccepted: false,
  ownerAccepted: false,
  strictMigrationComplete: false,
  lessonPublished: false,
  strictAcceptanceEffect: "none",
});
export const COURSE_G04_L03_FQ_002_SCENARIOS = candidate.scenarios;
export const normalizeCourseG04L03Fq002Frame = candidate.normalizeFrame;
export const getCourseG04L03Fq002FrameState = candidate.getFrameState;
export const buildCourseG04L03Fq002CaptureAttributes =
  candidate.buildCaptureAttributes;

export default Object.freeze({
  ...candidate.module,
  lessonHost: Object.freeze({capabilities: Object.freeze(['audio'] as const),
    legacyOperations: 'blocked' as const, auditStorage: 'memory-only' as const,
    storesPersonalData: false as const}),
  interactiveAudioAssets: G4_L3_FQ_AUDIO,
  completionMode: "activity" as const,
  reducedMotionFrame: FUNCTIONAL_ENTRY_FRAME,
  Renderer: CourseG04L03Fq002Renderer,
});

// HFR runtime · final quiz score. The original quiz program keeps its answers in
// _global arrays. This only reads them, to keep the finished score on this device.
import type {QuizScore} from "../quiz-record";
import {ASArray} from "./avm";
import type {HfrPageMeta} from "./types";

/** True for the lesson's question page (source file LxFQ02), not its introduction. */
export const isFinalQuizPage = (meta: Pick<HfrPageMeta, "key" | "lessonPagesByFile">): boolean =>
  Object.entries(meta.lessonPagesByFile).some(([file, key]) => key === meta.key && /^L\d+FQ02$/.test(file));

/** The score once every question has an answer; null before that. */
export function finishedFinalQuizScore(globals: {get(name: string): unknown}): QuizScore | null {
  const correct = globals.get("arrayCorrectAnswer"), wrong = globals.get("arrayWrongAnswer");
  const total = Number(globals.get("totalQuestionsCount"));
  if (!(correct instanceof ASArray) || !(wrong instanceof ASArray) || !Number.isSafeInteger(total) || total < 1) return null;
  return correct.a.length + wrong.a.length === total ? {correct: correct.a.length, total} : null;
}

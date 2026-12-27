import {hitsReviewedLabel, paintMathTitle, paintQuizResult, paintReviewedQuiz} from './math-quiz-paint';
import {instructionHint, paintInstructionCopy} from './instruction-copy';
import {paintNumberCopy} from './number-math-copy';
import {paintGeometryCopy} from './geometry-math-copy';
import {paintUnionPractice} from './union-practice';
import {rationalVocabularyNote} from './rational-number-copy';

// Resolve these once with the reviewed page. Frame drawing, hit testing and
// native labels must all stay synchronous on the same verified binding.
export const mathPaint = {
  hitsReviewedLabel, paintMathTitle, paintQuizResult, paintReviewedQuiz,
  instructionHint, paintInstructionCopy, paintNumberCopy, paintGeometryCopy,
  paintUnionPractice, rationalVocabularyNote,
};

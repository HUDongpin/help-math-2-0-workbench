import {z} from 'zod';
import {
  retestMatches, type PilotAction, type PilotData, type PilotProgress,
} from './texas-pilot';

/**
 * One record for each scored answer in a Texas lesson. It names the question
 * and the skill, never the student, and it stays in this browser.
 */
const answerSchema = z.object({
  topic: z.string().min(1).max(60),
  step: z.string().min(1).max(80),
  /** Null for a support question, which practices an earlier skill. */
  skill: z.string().min(1).max(40).nullable(),
  question: z.string().min(1).max(80),
  kind: z.enum(['warmup', 'check', 'practice', 'independent', 'new']),
  attempt: z.number().int().min(1).max(20),
  /** Null when only a teacher can judge the answer. */
  correct: z.boolean().nullable(),
  hint: z.boolean(),
  language: z.enum(['en', 'es']),
  /** Spanish support was on, so both languages were within reach. */
  spanishSupport: z.boolean(),
  at: z.number().int().nonnegative(),
}).strict();
export type TexasAnswer = z.infer<typeof answerSchema>;
export type AnswerSetting = Pick<TexasAnswer, 'language' | 'spanishSupport' | 'at'>;

export const MAX_TEXAS_ANSWERS = 1_000;
export const texasAnswersKey = (learner: string) => 'helpmath:texas-answers:v1:' + (learner || 'guest');

/** Damaged records are dropped; the rest stay. */
export function parseTexasAnswers(raw: string | null): TexasAnswer[] {
  try {
    const saved: unknown = JSON.parse(raw || '[]');
    return Array.isArray(saved) ? saved.flatMap((item) => {
      const parsed = answerSchema.safeParse(item);
      return parsed.success ? [parsed.data] : [];
    }).slice(-MAX_TEXAS_ANSWERS) : [];
  } catch {
    return [];
  }
}

/** Describe an action that was just saved. Call it only when the saved work changed. */
export function texasAnswer(
  pilot: PilotData, saved: PilotProgress, action: PilotAction, setting: AnswerSetting,
): TexasAnswer | null {
  if (action.type !== 'answer' && action.type !== 'submit' && action.type !== 'fresh') return null;
  const step = pilot.topics.find(t => t.id === action.topic)?.steps.find(s => s.id === action.step);
  const work = step && saved.work[step.id];
  if (!step || !work) return null;
  const base = {topic: action.topic, step: step.id, skill: step.codes.join(' / '), question: action.question, ...setting};
  if (action.type === 'submit') {
    // A teacher judges other estimates, so a mismatch is not a wrong answer.
    const match = retestMatches(step, action.values);
    return {...base, kind: 'independent', attempt: 1, hint: false,
      correct: match || step.codes[0] !== '4.4G' ? match : null};
  }
  if (action.type === 'fresh') {
    const question = step.fresh?.find(q => q.id === action.question);
    return question ? {...base, kind: 'new', attempt: 1, hint: false, correct: action.value === question.answer} : null;
  }
  const index = step.questions.findIndex(q => q.id === action.question), question = step.questions[index];
  return question ? {...base, skill: question.kind === 'practice' && question.fit === 'support' ? null : base.skill,
    kind: question.kind, attempt: work.answers[index].length,
    hint: work.hints.includes(index), correct: action.choice === question.answer} : null;
}

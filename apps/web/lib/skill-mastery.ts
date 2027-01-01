import {FRESH_SET, retestMatches, type PilotStep, type StepWork} from './texas-pilot';

// Bayesian Knowledge Tracing for one skill. These are starting values, not
// settings tuned on real students.
export const BKT = {prior: 0.3, learn: 0.1, slip: 0.1} as const;
// A typed number is rarely right by luck.
export const CHECK_GUESS = 0.05;
export const MASTERY = 0.95;
export const MIN_EVIDENCE = 4;

export type Observation = {question: string; correct: boolean; guess: number};
export type MasteryStatus = 'not-enough' | 'learning' | 'mastered';
export type SkillEstimate = {probability: number; evidence: number; correct: number; status: MasteryStatus};

/** Update what we believe after one answer, then allow for learning from its feedback. */
export function updateMastery(known: number, correct: boolean, guess: number) {
  const ifKnown = known * (correct ? 1 - BKT.slip : BKT.slip);
  const ifNot = (1 - known) * (correct ? guess : 1 - guess);
  const after = ifKnown / (ifKnown + ifNot);
  return after + (1 - after) * BKT.learn;
}

/**
 * The first unaided try on each question for this skill. Later tries always
 * end at the right answer, so they say nothing about mastery. A hint before the
 * first try (or at an unknown time) makes that answer unusable as evidence.
 */
export function stepEvidence(step: PilotStep, work: StepWork | undefined): Observation[] {
  if (!work) return [];
  const seen: Observation[] = [];
  for (const [i, q] of step.questions.entries()) {
    const first = work.answers[i]?.[0];
    if (first === undefined) continue;
    // A support question practices an earlier skill, not this one.
    if (q.kind === 'practice' && q.fit === 'support') continue;
    if (work.hints.includes(i) && !(Number(work.hintAt?.[i]) > 0)) continue;
    seen.push({question: q.id, correct: first === q.answer, guess: 1 / q.choices.length});
  }
  if (step.retest && work.retest) {
    seen.push({question: step.retest.id, correct: retestMatches(step, work.retest), guess: CHECK_GUESS});
  }
  // New questions count once their set is finished, so the path never moves in
  // the middle of one.
  const fresh = work.fresh ?? [];
  for (const [i, q] of (step.fresh ?? []).slice(0, fresh.length - fresh.length % FRESH_SET).entries()) {
    seen.push({question: q.id, correct: fresh[i] === q.answer, guess: q.choices ? 1 / q.choices.length : CHECK_GUESS});
  }
  return seen;
}

export function estimateSkill(step: PilotStep, work: StepWork | undefined): SkillEstimate {
  const seen = stepEvidence(step, work);
  const probability = seen.reduce((known, o) => updateMastery(known, o.correct, o.guess), BKT.prior as number);
  return {
    probability,
    evidence: seen.length,
    correct: seen.filter(o => o.correct).length,
    status: seen.length < MIN_EVIDENCE ? 'not-enough' : probability >= MASTERY ? 'mastered' : 'learning',
  };
}

import {BKT, estimateSkill, type SkillEstimate} from './skill-mastery';
import {
  FRESH_SET, lastPage, nextStepIndex, recordPilot, stepDone,
  type PilotAction, type PilotData, type PilotProgress, type PilotStep, type PilotTopic, type StepWork,
} from './texas-pilot';

/** The one path in this first trial: unit 3-01. Each step there builds on the step before it. */
export const ADAPTIVE_TOPIC = 'place3';
export const isAdaptive = (topic: PilotTopic) => topic.id === ADAPTIVE_TOPIC;

/** What a held student does next: the example, then new questions, then (after Reteach) the teacher. */
export type HoldStage = 'review' | 'check' | 'wait';
export type PathHold = {index: number; by: 'teacher' | 'mastery'; stage: HoldStage};

/** Three answers cannot show mastery, but they can show a clear problem. */
const weak = ({status, probability}: SkillEstimate) =>
  status === 'learning' || (status === 'not-enough' && probability < BKT.prior);

const freshLeft = (step: PilotStep, work: StepWork) => (step.fresh?.length ?? 0) - (work.fresh?.length ?? 0);

/** Where this round of review stands. Each review leads to one full set of new questions, while any are left. */
function roundStage(step: PilotStep, work: StepWork): HoldStage {
  if (work.reviewedAt === undefined) return 'review';
  const end = (Math.floor(work.reviewedAt / FRESH_SET) + 1) * FRESH_SET;
  return (work.fresh?.length ?? 0) < Math.min(end, step.fresh?.length ?? 0) ? 'check' : 'wait';
}

/**
 * Why a finished step is not ready to build on. The teacher's decision comes
 * first. Without one, weak work asks for a review and new questions, for as
 * long as new questions last. Then the path opens and the teacher is told.
 */
function holdReason(step: PilotStep, progress: PilotProgress): Omit<PathHold, 'index'> | null {
  const work = progress.work[step.id];
  if (!work || !stepDone(step, progress) || work.judgment === 'advance') return null;
  const stage = roundStage(step, work);
  if (work.judgment === 'reteach') return {by: 'teacher', stage};
  if (!weak(estimateSkill(step, work))) return null;
  if (stage !== 'wait') return {by: 'mastery', stage};
  return freshLeft(step, work) > 0 ? {by: 'mastery', stage: 'review'} : null;
}

/** The first step that must be reviewed before the path goes on. */
export function pathHold(topic: PilotTopic, progress: PilotProgress): PathHold | null {
  if (!isAdaptive(topic)) return null;
  for (const [index, step] of topic.steps.entries()) {
    const reason = holdReason(step, progress);
    if (reason) return {index, ...reason};
  }
  return null;
}

/** The furthest step a student may open. Finished work beyond it stays saved. */
export function pathLimit(topic: PilotTopic, progress: PilotProgress) {
  return pathHold(topic, progress)?.index ?? nextStepIndex(topic, progress);
}

/** Still weak after every new question. The path is open, so a person has to step in. */
export function needsHelp(topic: PilotTopic, step: PilotStep, progress: PilotProgress) {
  const work = progress.work[step.id];
  return Boolean(isAdaptive(topic) && step.fresh?.length && work && stepDone(step, progress) &&
    work.judgment !== 'advance' && freshLeft(step, work) <= 0 && weak(estimateSkill(step, work)));
}

/**
 * Whether new questions are open on a finished step. A review leads to them.
 * A student who is not held may also choose them, until mastery shows.
 */
export function freshOpen(topic: PilotTopic, index: number, progress: PilotProgress) {
  const step = topic.steps[index], work = step && progress.work[step.id];
  if (!isAdaptive(topic) || !work || !stepDone(step, progress) || freshLeft(step, work) <= 0) return false;
  const hold = pathHold(topic, progress);
  if (hold && index >= hold.index) return index === hold.index && hold.stage === 'check';
  return (work.fresh?.length ?? 0) % FRESH_SET > 0 || estimateSkill(step, work).status !== 'mastered';
}

/** New questions follow the independent check, one to a page. */
export const freshPage = (step: PilotStep, progress: PilotProgress) =>
  lastPage(step) + 1 + (progress.work[step.id]?.fresh?.length ?? 0);

/** Apply the path's rules before saving, so a link or an old tab cannot skip a review. */
export function recordOnPath(pilot: PilotData, progress: PilotProgress, action: PilotAction): PilotProgress {
  const topic = pilot.topics.find(t => t.id === action.topic);
  if (topic && action.type !== 'assign' && action.type !== 'judge') {
    const hold = pathHold(topic, progress);
    const index = topic.steps.findIndex(s => s.id === action.step);
    if (action.type === 'review') {
      if (hold?.index !== index || hold.stage !== 'review') return progress;
    } else if (action.type === 'fresh') {
      if (!freshOpen(topic, index, progress)) return progress;
    } else if (hold && index > hold.index) return progress;
  }
  return recordPilot(pilot, progress, action);
}

import 'server-only';

import {z} from 'zod';
import type {AuthSession} from './auth-session';
import {
  nextPageIndex, nextStepIndex, pilotStats, recordPilot, retestMatches,
  type PilotData, type PilotProgress, type PilotTopic,
} from './texas-pilot';

const id = z.string().regex(/^[A-Za-z0-9_-]{1,96}$/);
const version = z.int().nonnegative();
const amount = z.number().min(-9_999_999_999).max(9_999_999_999);
const values = z.array(amount).max(8);
const choice = z.int().nonnegative();
const step = {step: id};
const question = {...step, question: id};

// Accept an individual learning event, never a client score or saved answer sheet.
// The assigned topic, learner and role all come from the server transaction.
const event = z.discriminatedUnion('type', [
  z.strictObject({
    type: z.literal('explore'), ...step,
    pegs: z.array(z.string().regex(/^[A-E][1-4]$/)).length(4).optional(),
    drawing: z.array(amount).max(64).optional(),
    firstReason: choice.optional(),
    investigation: z.strictObject({first: values, values, firstReason: choice, reason: choice}).optional(),
  }),
  z.strictObject({type: z.literal('answer'), ...question, choice}),
  z.strictObject({type: z.literal('hint'), ...question}),
  z.strictObject({type: z.literal('plot'), ...step, dots: z.array(id).max(16)}),
  z.strictObject({type: z.literal('support'), ...step, code: z.string().regex(/^[3-8]\.\d{1,2}[A-Z]?$/)}),
  z.strictObject({type: z.literal('garden'), ...step, values}),
  z.strictObject({type: z.literal('draft'), ...question, values: z.array(amount.nullable()).max(8)}),
  z.strictObject({type: z.literal('submit'), ...question, values}),
]);

const scope = {school: id, classroom: id};
const assignment = {...scope, revision: z.string().regex(/^[a-f0-9]{64}$/), assignmentVersion: version};
const edit = {...assignment, progressVersion: version};
const request = z.discriminatedUnion('type', [
  z.strictObject({...scope, type: z.literal('report')}),
  z.strictObject({...assignment, type: z.literal('assign'), topic: id.nullable()}),
  z.strictObject({...assignment, type: z.literal('plan'), ...step}),
  z.strictObject({...edit, type: z.literal('record'), event}),
  z.strictObject({...edit, type: z.literal('feedback'), ...step, student: id,
    decision: z.enum(['advance', 'explain', 'reteach'])}),
]);

type Assignment = {topic: string | null; revision: string; version: number};
type Student = {id: string; version: number; progress: PilotProgress};
type Classroom = {
  actor: {role: 'student' | 'teacher'; id: string};
  assignment: Assignment | null;
  students: Student[];
};
type Write = {assign: Assignment} | {save: Student};
type Result = {status: 400 | 403 | 409 | 503} | {status: 200; body: object};

// A store must resolve a live enrollment and read the assignment and its work
// in one serializable transaction. Commit the returned change before replying.
// A revoked or unknown subject produces null. IDs in students are class-local.
export interface TexasSchoolStore {
  transact(
    scope: {school: string; classroom: string; subject: string},
    apply: (room: Classroom | null) => {result: Result; write?: Write},
  ): Promise<Result>;
}

function report(topic: PilotTopic, student: Student) {
  const {progress} = student;
  const index = nextStepIndex(topic, progress);
  const next = topic.steps[index];
  return {
    student: student.id, progressVersion: student.version,
    next: next ? {step: next.id, page: nextPageIndex(next, progress)} : null,
    guided: pilotStats(topic.steps, progress),
    steps: topic.steps.map(s => {
      const work = progress.work[s.id];
      return {
        step: s.id, codes: s.codes, unit: s.unit,
        guided: pilotStats([s], progress),
        // A sample match is distinct from a teacher's assessment of reasoning.
        sampleMatch: work?.retest ? retestMatches(s, work.retest) : null,
        feedback: work?.judgment ?? null,
      };
    }),
  };
}

type Context = {session: AuthSession; pilot: PilotData; store?: TexasSchoolStore};

// session must be supplied by server authentication, never by the request body.
export async function executeTexasSchool({session, pilot, store}: Context, input: unknown): Promise<Result> {
  if (!store) return {status: 503};
  if (session.status !== 'signed-in' || session.provider !== 'clerk'
      || !session.providerSubject?.trim() || !session.sessionId?.trim()) return {status: 403};
  const parsed = request.safeParse(input);
  if (!parsed.success) return {status: 400};
  const cmd = parsed.data;
  const {school, classroom} = cmd;
  const {revision} = pilot;
  const forbidden = {result: {status: 403}} as const;
  const conflict = {result: {status: 409}} as const;
  try {
    return await store.transact({school, classroom, subject: session.providerSubject}, room => {
      if (!room) return forbidden;
      const {actor, assignment, students} = room;
      const teacher = actor.role === 'teacher';
      if (!teacher && actor.role !== 'student') return forbidden;
      if (cmd.type !== 'report' && (cmd.type === 'record' ? teacher : !teacher)) return forbidden;
      const assignmentVersion = assignment?.version ?? 0;
      const current = assignment?.revision === revision
        ? pilot.topics.find(t => t.id === assignment.topic) : undefined;
      const state = {revision, assignmentVersion, topic: current?.id ?? null};
      if (cmd.type === 'report') {
        // Historical work stays attached to its exact curriculum revision.
        if (!current) return {result: {status: 200, body: state}};
        if (teacher) return {result: {status: 200, body: {
          ...state, students: students.map(s => ({
            ...report(current, s),
            submissions: current.steps.map(step => s.progress.work[step.id]?.retest ?? null),
          })),
        }}};
        const own = students.find(s => s.id === actor.id);
        if (!own) return forbidden;
        const item = report(current, own);
        const work = item.next ? own.progress.work[item.next.step] : undefined;
        return {result: {status: 200, body: {...state, ...item, draft: work?.draft ?? null}}};
      }
      if (cmd.revision !== revision || cmd.assignmentVersion !== assignmentVersion) return conflict;
      if (cmd.type === 'assign') {
        if (cmd.topic !== null && !pilot.topics.some(t => t.id === cmd.topic)) return {result: {status: 400}};
        const assign = {topic: cmd.topic, revision, version: assignmentVersion + 1};
        return {result: {status: 200, body: {revision, topic: assign.topic, assignmentVersion: assign.version}},
          write: {assign}};
      }
      if (!current) return conflict;
      if (cmd.type === 'plan') {
        const selected = current.steps.find(s => s.id === cmd.step);
        if (!selected) return forbidden;
        return {result: {status: 200, body: {
          ...state, step: selected.id, lessonTitle: selected.lessonTitle, objective: selected.title,
          model: selected.model, guides: selected.pages.map(p => p.guide),
          retest: selected.retest, questions: selected.questions,
        }}};
      }
      const target = cmd.type === 'record' ? actor.id : cmd.student;
      const student = students.find(s => s.id === target);
      if (!student) return forbidden;
      if (cmd.progressVersion !== student.version) return conflict;
      const action = cmd.type === 'record' ? {...cmd.event, topic: current.id}
        : {type: 'judge' as const, step: cmd.step, decision: cmd.decision, topic: current.id};
      const progress = recordPilot(pilot, student.progress, action);
      if (progress === student.progress) return conflict;
      const save = {id: target, version: student.version + 1, progress};
      return {result: {status: 200, body: {...state, ...report(current, save)}}, write: {save}};
    });
  } catch {
    // A failed commit must never be acknowledged as a successful submission.
    return {status: 503};
  }
}

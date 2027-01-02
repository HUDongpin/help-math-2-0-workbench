import {ADAPTIVE_TOPIC, pathHold, recordOnPath} from './adaptive-path';
import {emptyPilot, type PilotAction, type PilotData, type PilotProgress, type PilotTopic} from './texas-pilot';

export const MASTERY_TOPIC = ADAPTIVE_TOPIC;

// Made-up students. One word per step: one letter for each question, then the
// independent check. r = right first time, w = wrong first, h = hint first,
// . = not reached. Every answer goes through the same rules as a real lesson.
// After "/" come the new questions. A held student reviews the example before
// each set of three. Without a hold, the student chose to take the set.
export const MADE_UP_STUDENTS = [
  {name: 'Maya', work: ['rrrrr/rrr', 'rrrrr', 'rrrrr', 'rrrrr']},
  {name: 'Leo', work: ['rrrrr', 'rwrrr', 'wrrrr', 'rr...']},
  {name: 'Sofia', work: ['rrhrr', 'hhrrr', 'rrrwr', 'wrrrr']},
  {name: 'Omar', work: ['wrwrr', 'wwrww/rrr', 'wrwrr/wrr', 'wwwrw']},
  {name: 'Nina', work: ['wwwww/wrwwwr', 'wwwww/wwrwww', 'wwwww/w..', '']},
] as const;

export function playStudent(pilot: PilotData, topic: PilotTopic, script: readonly string[]): PilotProgress {
  let progress = emptyPilot();
  const play = (action: PilotAction) => {
    const next = recordOnPath(pilot, progress, action);
    if (next === progress) throw new Error('A made-up student broke the lesson rules.');
    progress = next;
  };
  for (const [n, step] of topic.steps.entries()) {
    const marks = script[n] ?? '';
    if (!marks || marks[0] === '.') break;
    const at = {topic: topic.id, step: step.id};
    play({type: 'explore', ...at});
    for (const [i, q] of step.questions.entries()) {
      const mark = marks[i];
      if (!mark || mark === '.') return progress;
      if (mark === 'h') play({type: 'hint', ...at, question: q.id});
      if (mark === 'w') play({type: 'answer', ...at, question: q.id, choice: (q.answer + 1) % q.choices.length});
      play({type: 'answer', ...at, question: q.id, choice: q.answer});
    }
    const check = marks[step.questions.length];
    if (!step.retest || !check || check === '.') return progress;
    // Each wrong check differs from the key in one field, within its allowed range.
    const values = step.retest.fields.map((f, j) => j === 0 && check === 'w' ? f.answer + 1 : f.answer);
    play({type: 'submit', ...at, question: step.retest.id, values});
    for (const [i, mark] of [...marks.slice(step.questions.length + 2)].entries()) {
      if (pathHold(topic, progress)?.stage === 'review') play({type: 'review', ...at});
      const q = step.fresh?.[i];
      if (!q || mark === '.') return progress;
      const wrong = q.choices ? (q.answer + 1) % q.choices.length : q.answer + 1;
      play({type: 'fresh', ...at, question: q.id, value: mark === 'w' ? wrong : q.answer});
    }
  }
  return progress;
}

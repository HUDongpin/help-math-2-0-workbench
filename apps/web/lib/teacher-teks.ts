import type {TeacherClass} from './teacher-class-sample';
import {masteryLevel} from './teacher-class-summary';
import type {PilotData, PilotStep, PilotTopic} from './texas-pilot';

/** Paths to teach before and after this one, read from each step's prerequisites. */
export function pathLinks(pilot: PilotData, topic: PilotTopic) {
  const codes = (path: PilotTopic) => new Set(path.steps.flatMap((step) => step.codes));
  const needs = (path: PilotTopic) => path.steps.flatMap((step) => step.prerequisites);
  const own = codes(topic);
  const before = new Set(needs(topic).filter((code) => !own.has(code)));
  const others = pilot.topics.filter((path) => path !== topic);
  return {
    before: others.filter((path) => [...codes(path)].some((code) => before.has(code))),
    after: others.filter((path) => needs(path).some((code) => own.has(code))),
  };
}

export type LessonTeks = Readonly<{topic: PilotTopic; step: PilotStep; fit: 'target' | 'support'}>;

/** TEKS that use pages from this lesson. The step itself names its pages. */
export function lessonTeks(pilot: PilotData, lessonKey: string): readonly LessonTeks[] {
  const [grade, lesson] = lessonKey.split('-').map((part) => part.padStart(2, '0'));
  const source = `g${grade}-l${lesson}-`;
  return pilot.topics.flatMap((topic) => topic.steps.flatMap((step): LessonTeks[] => {
    const pages = [...step.pages, ...(step.references ?? [])].filter(({id}) => id.startsWith(source));
    if (!pages.length) return [];
    return [{topic, step, fit: pages.some(({fit}) => fit === 'target') ? 'target' : 'support'}];
  })).sort((left, right) => left.step.codes[0].localeCompare(right.step.codes[0], 'en', {numeric: true}));
}

/** The path each sample class is on. Its results are made up, like the class. */
const SAMPLE_PATHS: Readonly<Record<string, string | undefined>> = {
  'period-2': 'geometry',
  'period-4': 'unit506',
};

export function classPath(pilot: PilotData, current: TeacherClass, chosen?: string) {
  const find = (id?: string) => pilot.topics.find((topic) => topic.id === id);
  return find(chosen) ?? find(SAMPLE_PATHS[current.id])
    ?? pilot.topics.find(({steps}) => steps[0].grade === current.grade) ?? pilot.topics[0];
}

/**
 * Finished steps that agree with the score on the class board: none while the
 * skill is starting, all once it is strong, and some of them in between.
 */
function stepsFinished(score: number, steps: number) {
  const level = masteryLevel(score);
  if (level === 'starting') return 0;
  return level === 'strong' ? steps : Math.min(steps - 1, 1 + Math.floor((score - 0.5) / 0.3 * (steps - 1)));
}

/** Who finished each step, in path order. Null when the class has no results. */
export function classPathProgress(current: TeacherClass, topic: PilotTopic) {
  if (!current.results || SAMPLE_PATHS[current.id] !== topic.id) return null;
  const {focus, students} = current.results;
  const done = students.map(({name, values}) =>
    ({name, steps: stepsFinished(values[focus], topic.steps.length)}));
  return topic.steps.map((step, index) => ({
    step,
    finished: done.filter(({steps}) => steps > index).length,
    working: done.filter(({steps}) => steps === index).map(({name}) => name),
    students: done.length,
  }));
}

import type {TeacherClass} from './teacher-class-sample';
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
  'period-2': 'decimals4',
  'period-4': 'unit506',
};

export function classPath(pilot: PilotData, current: TeacherClass, chosen?: string) {
  const find = (id?: string) => pilot.topics.find((topic) => topic.id === id);
  return find(chosen) ?? find(SAMPLE_PATHS[current.id])
    ?? pilot.topics.find(({steps}) => steps[0].grade === current.grade) ?? pilot.topics[0];
}

/** Who finished each step, in path order. Null when the class has no results. */
export function classPathProgress(current: TeacherClass, topic: PilotTopic) {
  if (!current.results || SAMPLE_PATHS[current.id] !== topic.id) return null;
  const done = current.results.students.map(({name, values}) =>
    ({name, steps: Math.floor(values[0] * (topic.steps.length + 1))}));
  return topic.steps.map((step, index) => ({
    step,
    finished: done.filter(({steps}) => steps > index).length,
    working: done.filter(({steps}) => steps === index).map(({name}) => name),
    students: done.length,
  }));
}

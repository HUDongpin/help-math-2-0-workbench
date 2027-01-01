import type {WholeLessonPlayerDescriptor, PageOnlyLessonPlayerDescriptor} from './whole-lesson-player-descriptor';

/**
 * The lesson a student opened last, kept in this browser so that home can show
 * its steps, words and quiz. Home still takes the title and link from the
 * server's list of open lessons; an entry for any other lesson is ignored.
 */
export interface LastLesson {
  readonly version: 1;
  /** `4-3` for a grade lesson, `alg001-3` for a lesson shared by Grades 6–8. */
  readonly key: string;
  readonly storageKey: string;
  readonly sections: readonly LastLessonSection[];
  /** Final Quiz pages, by animation ID. */
  readonly quizIds: readonly string[];
  readonly words: readonly LessonWord[];
}
export interface LastLessonSection {
  readonly code: string;
  readonly en: string;
  readonly es: string;
  /** Saved-progress page IDs in lesson order. */
  readonly pages: readonly string[];
}
export interface LessonWord {
  readonly en: string;
  readonly es: string | null;
}
export interface LessonProgress {
  readonly current: string;
  readonly reviewed: ReadonlySet<string>;
  readonly visited: ReadonlySet<string>;
}

const STORAGE_KEY = 'helpmath:last-lesson:v1';
// Some word pages are exercises, not words.
const notAWord = /practice|example|which form|^(introduction|page \d+)$/i;

export const gradeLessonKey = (grade: number, lesson: number) => `${grade}-${lesson}`;
export const sharedLessonKey = (moduleCode: string, lesson: number) => `${moduleCode.toLowerCase()}-${lesson}`;

export function lastLessonFor({descriptor, player}: Readonly<{
  descriptor: WholeLessonPlayerDescriptor | PageOnlyLessonPlayerDescriptor;
  player?: Readonly<{kind: string}>;
}>): LastLesson {
  const {course, pages, persistence, sections} = descriptor;
  // Grade 4 Lesson 3 has its own player, which saves pages by animation ID.
  const byAnimation = player?.kind === 'preserved-custom';
  const words = new Map<string, LessonWord>();
  for (const {labels, sectionCode} of pages) {
    const en = labels.en.text.trim();
    if (sectionCode !== 'VB' || !en || notAWord.test(en) || words.has(en)) continue;
    words.set(en, {en, es: labels.es.usesEnglishFallback ? null : labels.es.text.trim()});
  }
  // The shared lessons may list their words only as key terms.
  if (words.size === 0 && 'glossary' in descriptor) {
    for (const {labels} of descriptor.glossary) words.set(labels.en, {en: labels.en, es: labels.es || null});
  }
  return {
    version: 1,
    key: course.moduleCode ? sharedLessonKey(course.moduleCode, course.lesson) : gradeLessonKey(course.grade, course.lesson),
    storageKey: persistence.storageKey,
    sections: sections.map(({code, labels}) => ({
      code,
      en: labels.en.text,
      es: labels.es.text,
      pages: pages.filter(page => page.sectionCode === code).map(page => byAnimation ? page.animationId : page.placementId ?? page.animationId),
    })),
    quizIds: [...new Set(pages.filter(page => page.sectionCode === 'FQ').map(page => page.animationId))],
    words: [...words.values()],
  };
}

const text = (value: unknown): value is string => typeof value === 'string' && value.length > 0 && value.length < 300;
const texts = (value: unknown): value is string[] => Array.isArray(value) && value.length < 400 && value.every(text);

export function parseLastLesson(serialized: string | null): LastLesson | null {
  if (!serialized) return null;
  try {
    const value = JSON.parse(serialized) as LastLesson;
    return value?.version === 1 && text(value.key) && text(value.storageKey) && value.storageKey.startsWith('helpmath:') &&
      texts(value.quizIds) &&
      Array.isArray(value.sections) && value.sections.length > 0 && value.sections.length < 30 &&
      value.sections.every(({code, en, es, pages}) => text(code) && text(en) && text(es) && texts(pages) && pages.length > 0) &&
      Array.isArray(value.words) && value.words.length < 400 &&
      value.words.every(({en, es}) => text(en) && (es === null || text(es)))
      ? value : null;
  } catch {
    return null;
  }
}

export function readLastLesson(): LastLesson | null {
  try {
    return parseLastLesson(window.localStorage.getItem(STORAGE_KEY));
  } catch {
    return null;
  }
}

export function rememberLastLesson(lesson: LastLesson) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lesson));
  } catch {
    // The lesson works without saved progress when the browser blocks storage.
  }
}

/** Reads the saved progress of any player. Grade 4 Lesson 3 names reviewed pages `completedAnimationIds`. */
export function parseLessonProgress(serialized: string | null, lesson: LastLesson): LessonProgress {
  const pages = lesson.sections.flatMap(section => section.pages);
  const known = new Set(pages);
  const ids = (value: unknown) => new Set(Array.isArray(value) ? value.filter(id => known.has(id)) as string[] : []);
  let saved: Record<string, unknown> = {};
  try {
    const value = serialized ? JSON.parse(serialized) : null;
    if (value && typeof value === 'object') saved = value;
  } catch {
    // Damaged progress reads as a new lesson, as it does in the player.
  }
  return {
    current: known.has(saved.currentAnimationId as string) ? saved.currentAnimationId as string : pages[0]!,
    reviewed: ids(saved.reviewedAnimationIds ?? saved.completedAnimationIds),
    visited: ids(saved.visitedAnimationIds),
  };
}

export function readLessonProgress(lesson: LastLesson): LessonProgress {
  try {
    return parseLessonProgress(window.localStorage.getItem(lesson.storageKey), lesson);
  } catch {
    return parseLessonProgress(null, lesson);
  }
}

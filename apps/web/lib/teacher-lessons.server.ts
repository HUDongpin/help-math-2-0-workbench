import {LEARNING_SECTIONS, WORDS_G4_L3} from './learning-platform-sample-data';
import type {AvailableLearningLesson} from './learning-lesson-availability.server';
import {lessonDisplay} from './lesson-display';
import {SAMPLE_CLASSES} from './teacher-class-sample';
import {spanishLessonTitle} from './spanish-lesson-titles';
import type {TeacherLesson} from './teacher-lesson';
import {wholeLessonCourseRegistrations} from './whole-lesson-course-registry';

const sectionNames = new Map(LEARNING_SECTIONS.map(({code, en, es}) => [code as string, {en, es}]));

/** Words come from the lesson's own Important Words pages, never from a guess. */
function wordsFrom(pages: readonly Readonly<{
  sectionCode: string;
  labels: Readonly<Record<'en' | 'es', Readonly<{text: string; usesEnglishFallback: boolean}>>>;
}>[]) {
  const words = new Map<string, string | null>();
  for (const {labels, sectionCode} of pages) {
    const en = labels.en.text.trim();
    if (sectionCode !== 'VB' || /practice|^page \d+$|^question \d+$/iu.test(en)) continue;
    const es = labels.es.usesEnglishFallback ? null : labels.es.text.trim();
    words.set(en, words.get(en) ?? es);
  }
  return [...words].map(([en, es]) => ({en, es}));
}

/**
 * Drafts for lessons whose source has no Spanish title. They appear only in
 * the Teacher Console, marked as not reviewed. After a Spanish reader approves
 * one, move it to `lessonDisplay`, which every screen uses.
 */
const DRAFT_SPANISH_TITLES: Readonly<Record<string, string | undefined>> = {
  '3-2': 'Suma y resta',
  '4-3': 'Números negativos',
  '4-5': 'Multiplicación',
  '4-10': 'Perímetro y área',
  '4-11': 'Plano de coordenadas',
  '5-3': 'Exponentes y factorización prima',
  '5-4': 'Rectas numéricas',
  '5-5': 'Suma y resta de números negativos',
};

/**
 * Lessons a teacher can plan: the ones that can be opened, plus the lessons
 * the sample classes are on.
 */
export function teacherLessons(available: readonly AvailableLearningLesson[]): readonly TeacherLesson[] {
  return wholeLessonCourseRegistrations().flatMap(({descriptor}) => {
    const {grade, lesson, moduleCode} = descriptor.course;
    if (moduleCode) return [];
    const open = available.find((item) =>
      item.grade === grade && item.lesson === lesson);
    const key = `${grade}-${lesson}`;
    if (!open && !SAMPLE_CLASSES.some((item) => item.lesson === key)) return [];
    const display = lessonDisplay(grade, lesson);
    const {en, es} = descriptor.course.labels;
    const reviewed = display.es ?? (es.usesEnglishFallback ? spanishLessonTitle(en.text) ?? null : es.text);
    return [{
      key,
      grade,
      number: display.number,
      title: display.en ?? en.text,
      titleSpanish: reviewed ?? DRAFT_SPANISH_TITLES[key] ?? null,
      titleSpanishDraft: reviewed === null && key in DRAFT_SPANISH_TITLES,
      href: open?.href ?? null,
      sections: descriptor.sections.map(({activePageCount, code, labels}) => ({
        code,
        en: sectionNames.get(code)?.en ?? labels.en.text,
        es: sectionNames.get(code)?.es ?? labels.es.text,
        pages: activePageCount,
      })),
      words: key === '4-3'
        ? WORDS_G4_L3.filter((word) => !word.en.includes('Practice')).map((word) => ({en: word.en, es: word.es}))
        : wordsFrom(descriptor.pages),
    }];
  }).sort((left, right) => left.grade - right.grade || (left.number ?? 0) - (right.number ?? 0));
}

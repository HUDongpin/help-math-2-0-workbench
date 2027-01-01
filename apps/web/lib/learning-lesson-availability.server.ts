import {lessonDisplay} from './lesson-display';
import {headers} from 'next/headers';

import {getCatalog, isLessonReleasePublished} from './catalog';
import {
  currentJsShowcasePublication,
  type CurrentJsShowcaseEnvironment,
} from './current-js-showcase-publication';
import {g678SharedCourseOrigin, isG678SharedCourseServed} from './g678-preview-policy';
import {findLessonNavigationForRoute} from './lesson-navigation';
import {findPageOnlyCurrentJsNavigationForRoute} from './page-only-current-js-navigation.server';
import type {SharedLessonCard} from './shared-lesson-card';
import {spanishG678Title} from './spanish-g678-titles';
import {wholeLessonCourseRegistrations} from './whole-lesson-course-registry';
import {wholeLessonDescriptorMatchesNavigation} from './whole-lesson-player-descriptor';

export interface AvailableLearningLesson {
  readonly activePageCount: number;
  readonly grade: number;
  readonly href: string;
  readonly lesson: number;
  readonly releaseId: string;
  /** Where this browser keeps the lesson's progress. */
  readonly storageKey: string;
  readonly titleEnglish: string;
  readonly titleSpanish: string | null;
}

/**
 * Derives learner-visible lesson links from the same descriptor, source-order,
 * and publication gates used by the course route. All Lessons therefore has
 * no independent hardcoded allowlist that can drift from runnable My Lesson.
 */
export function availableLearningLessons(
  env: CurrentJsShowcaseEnvironment = process.env,
): readonly AvailableLearningLesson[] {
  const catalog = getCatalog();
  const developmentAudit = env.NODE_ENV !== 'production';

  return Object.freeze(wholeLessonCourseRegistrations().flatMap(
    ({descriptor}) => {
      const catalogNavigation = findLessonNavigationForRoute(
        catalog,
        descriptor.course.grade,
        descriptor.course.lesson,
      );
      const pageOnlyNavigation = findPageOnlyCurrentJsNavigationForRoute(
        descriptor.course.grade,
        descriptor.course.lesson,
      );
      const navigation = [catalogNavigation, pageOnlyNavigation].find(
        (candidate) => candidate && wholeLessonDescriptorMatchesNavigation(
          descriptor,
          candidate,
        ),
      );
      const descriptorBound = Boolean(navigation);
      const releasePublished = isLessonReleasePublished(
        catalog,
        descriptor.releaseId,
      );
      const showcaseEnabled = currentJsShowcasePublication(
        descriptor.releaseId,
        env,
      ).enabled;
      if (
        !descriptorBound ||
        (!developmentAudit && !releasePublished && !showcaseEnabled)
      ) {
        return [];
      }

      const display = lessonDisplay(descriptor.course.grade, descriptor.course.lesson);
      return [Object.freeze({
        activePageCount: descriptor.course.activePageCount,
        grade: descriptor.course.grade,
        href: `${descriptor.course.href}?mode=focus`,
        lesson: descriptor.course.lesson,
        releaseId: descriptor.releaseId,
        storageKey: descriptor.persistence.storageKey,
        titleEnglish: display.en ?? descriptor.course.labels.en.text,
        titleSpanish: display.es ?? (descriptor.course.labels.es.usesEnglishFallback
          ? null
          : descriptor.course.labels.es.text),
      })];
    },
  ).sort((left, right) =>
    left.grade - right.grade || left.lesson - right.lesson
  ));
}

/**
 * Home-page cards for the public Grades 6-8 shared lessons. They appear only where
 * the course route itself opens; no private catalog path, provisional grade or
 * acceptance claim is included.
 */
export async function sharedLessonCards(): Promise<readonly SharedLessonCard[]> {
  if (!isG678SharedCourseServed() || !g678SharedCourseOrigin(await headers())) return [];
  const {readG678CurrentJsExperienceCourses} = await import('./g678-release-runtime.server');
  const lessons = await readG678CurrentJsExperienceCourses();
  return Object.freeze(lessons.map(({moduleCode, lessonNumber, descriptor}) => Object.freeze({
    activePageCount: descriptor.pages.length,
    href: `/courses/shared/${moduleCode.toLowerCase()}/${lessonNumber}?mode=focus`,
    lesson: lessonNumber,
    moduleCode,
    storageKey: descriptor.persistence.storageKey,
    title: Object.freeze({
      en: descriptor.course.labels.en.text,
      es: spanishG678Title(descriptor.course.labels.en.text, descriptor.course.labels.es.text),
    }),
  })));
}

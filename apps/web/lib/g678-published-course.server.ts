import 'server-only';

import {getCatalog, isLessonReleasePublished} from './catalog';
import {isG678ModuleCode} from './g678-preview-policy';
import {readG678ProductionGrade, readG678ReleaseCourse} from './g678-release-runtime.server';
import type {PageOnlyLessonPlayerDescriptor} from './whole-lesson-player-descriptor';

/** Both the course page and its private asset route use the same atomic publication decision. */
export async function readG678PublishedCourse(grade: number, moduleCode: string, lessonNumber: number) {
  if (!isG678ModuleCode(moduleCode) || !Number.isInteger(lessonNumber) || lessonNumber < 1 || lessonNumber > 12) {
    return undefined;
  }
  const mapping = await readG678ProductionGrade(moduleCode, lessonNumber);
  if (!mapping || mapping.primaryGrade !== grade) return undefined;
  const courseKey = 'g' + grade + '-' + mapping.stableLessonKey.slice('shared-'.length);
  const catalog = getCatalog();
  const definition = catalog.publication.definitions.find(({scope}) => scope.collection === 'g678-shared' &&
    scope.grade === grade && scope.moduleCode === moduleCode && scope.lesson === lessonNumber && scope.courseKey === courseKey);
  if (!definition || !isLessonReleasePublished(catalog, definition.releaseId) || !definition.scope.excludeNonMembers ||
      !definition.scope.gradeTags || definition.scope.gradeTags.length !== mapping.gradeTags.length ||
      !mapping.gradeTags.every(tag => definition.scope.gradeTags?.includes(tag))) return undefined;

  const source = await readG678ReleaseCourse(moduleCode, lessonNumber);
  if (!source || source.descriptor.schemaVersion !== 2 ||
      source.descriptor.course.moduleCode !== moduleCode || source.descriptor.course.lesson !== lessonNumber ||
      source.descriptor.course.courseShellCount !== 0) return undefined;

  const pages = source.descriptor.pages;
  if (definition.members.length !== definition.expectedMemberCount || pages.length !== definition.expectedMemberCount ||
      source.descriptor.course.activePageCount !== pages.length ||
      source.descriptor.course.expectedReleaseMemberCount !== pages.length ||
      !definition.members.every((member, index) => {
        const page = pages[index];
        return member.releaseRole === 'active-xml-referenced-page' && page?.rendererAvailability.kind === 'registered' &&
          member.animationId === page.animationId && member.assetId === page.source.assetId &&
          member.placementId === page.placementId && member.sourceOccurrence === page.source.sourceOccurrence &&
          member.sourceOccurrence === index + 1 && page.globalPageOrdinal === index + 1;
      })) return undefined;

  const descriptor: PageOnlyLessonPlayerDescriptor = {
    ...source.descriptor,
    releaseId: definition.releaseId,
    course: {
      ...source.descriptor.course,
      grade,
      gradeTags: mapping.gradeTags,
      courseKey,
      href: '/courses/' + grade + '/' + moduleCode.toLowerCase() + '/' + lessonNumber,
    },
  };
  return {...source, descriptor};
}

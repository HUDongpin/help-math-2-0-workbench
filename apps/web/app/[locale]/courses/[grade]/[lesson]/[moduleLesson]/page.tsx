import type {Metadata} from 'next';
import {headers} from 'next/headers';
import {notFound} from 'next/navigation';

import {G678RegisteredCoursePlayer} from '@/components/g678/g678-registered-course-player';
import {readAuthSession} from '@/lib/clerk-auth-session.server';
import {
  g678SharedCourseOrigin,
  g678VercelProductionOrigin,
  matchG678CurrentJsExperienceCoursePath,
} from '@/lib/g678-preview-policy';
import {readG678PublishedCourse} from '@/lib/g678-published-course.server';
import {readG678CurrentJsExperienceCourse} from '@/lib/g678-release-runtime.server';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = {
  title: 'HELP Math · Grades 6–8',
  robots: {index: false, follow: false, noarchive: true},
};

/**
 * /courses/shared/<module>/<lesson>: the public Grades 6-8 lesson, on the exact
 * production profile or on loopback in the local QA build.
 * /courses/<6-8>/<module>/<lesson>: production only, and only for an approved release.
 */
export default async function G678CoursePage({params}: {
  params: Promise<{locale: string; grade: string; lesson: string; moduleLesson: string}>;
}) {
  const {locale, grade, lesson: moduleCode, moduleLesson: lesson} = await params;
  const shared = grade === 'shared';
  if ((locale !== 'en' && locale !== 'es') || (!shared && !/^[6-8]$/u.test(grade)) ||
      !/^[a-z]{3}\d{3}$/u.test(moduleCode) || !/^(?:[1-9]|1[0-2])$/u.test(lesson)) notFound();
  const requestHeaders = await headers();
  if (!(shared ? g678SharedCourseOrigin(requestHeaders) : g678VercelProductionOrigin(requestHeaders))) notFound();
  if (shared && !matchG678CurrentJsExperienceCoursePath('/courses/shared/' + moduleCode + '/' + lesson)) notFound();
  const lessonNumber = Number(lesson);
  const course = await (shared
    ? readG678CurrentJsExperienceCourse(moduleCode.toUpperCase(), lessonNumber)
    : readG678PublishedCourse(Number(grade), moduleCode.toUpperCase(), lessonNumber)).catch(() => undefined);
  if (!course) notFound();
  const authSession = await readAuthSession();
  return <G678RegisteredCoursePlayer
    audioEnabled={course.audioEnabled}
    authStatus={authSession.status}
    descriptor={course.descriptor}
    hfrPageCount={course.hfrPageCount}
    lessonNumber={lessonNumber}
    locale={locale}
    moduleCode={course.moduleCode}
    publicCurrentJsExperience={shared}
    releasePublished={!shared}
    strictCompleteMemberCount={shared ? 0 : course.descriptor.pages.length}
  />;
}

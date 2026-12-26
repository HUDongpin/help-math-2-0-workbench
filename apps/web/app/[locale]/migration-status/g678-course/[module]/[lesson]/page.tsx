import type {Metadata} from 'next';
import {headers} from 'next/headers';
import {notFound} from 'next/navigation';

import {G678RegisteredCoursePlayer} from '@/components/g678/g678-registered-course-player';
import {
  g678ProtectedVercelPreviewOrigin,
  isG678LocalPreviewEnabled,
  isG678ModuleCode,
  isG678ProtectedVercelPreviewEnabled,
} from '@/lib/g678-preview-policy';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = {
  title: 'Grades 6–8 lesson',
  robots: {index: false, follow: false, noarchive: true},
};

/**
 * The registered Grades 6-8 student course. It reads only the locked release
 * pack, and only behind the explicit local-QA or protected-Preview profile;
 * every other build answers 404 here and in proxy.ts.
 */
export default async function Page({params}: {
  params: Promise<{locale: string; module: string; lesson: string}>;
}) {
  const {locale, module, lesson} = await params;
  const moduleCode = module.trim().toUpperCase();
  const lessonNumber = Number(lesson);
  const enabled = isG678LocalPreviewEnabled() ||
    (isG678ProtectedVercelPreviewEnabled() && Boolean(g678ProtectedVercelPreviewOrigin(await headers())));
  if (
    !enabled ||
    (locale !== 'en' && locale !== 'es') ||
    !isG678ModuleCode(moduleCode) ||
    !Number.isInteger(lessonNumber) ||
    lessonNumber < 1 ||
    lessonNumber > 12
  ) notFound();

  const {readG678ReleaseCourse} = await import('@/lib/g678-release-runtime.server');
  const course = await readG678ReleaseCourse(moduleCode, lessonNumber);
  if (!course) notFound();
  return <G678RegisteredCoursePlayer
    audioEnabled={course.audioEnabled}
    descriptor={course.descriptor}
    hfrPageCount={course.hfrPageCount}
    lessonNumber={lessonNumber}
    locale={locale}
    moduleCode={moduleCode}
    releasePublished={false}
    strictCompleteMemberCount={0}
  />;
}

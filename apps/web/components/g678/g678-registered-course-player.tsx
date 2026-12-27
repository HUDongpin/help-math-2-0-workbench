import './lesson-fonts.css';
import './lesson-typography.css';
import './lesson-typography-host.css';
import './g678-lesson.css';

import {readFile} from 'node:fs/promises';
import path from 'node:path';
import {notFound} from 'next/navigation';

import type {PublicAuthStatus} from '@/lib/auth-session';
import {OpeningPreloads} from './opening-preloads';
import {G678SourceLessonPlayer} from './g678-source-lesson-player';
import {DescriptorDrivenWholeLessonPlayer} from './descriptor-driven-whole-lesson-player';
import {openingResources, openingScripts} from '@/lib/g678-opening-resources';
import {getWorkspaceRoot} from '@/lib/catalog';
import {withSpanishG678Titles} from '@/lib/spanish-g678-titles';
import type {PageOnlyLessonPlayerDescriptor} from '@/lib/whole-lesson-player-descriptor';

// The build manifest is immutable for the lifetime of the server. It contains
// public script names only. Never include the entire manifest in client props.
let loadable: Promise<Record<string, {files: string[]}>> | undefined;
async function openingProgram(id: string) {
  const dist = process.env.HELP_MATH_G678_COMPILED_LOCAL_QA === '1' ? '.next-g678-compiled-local-qa' : '.next';
  loadable ??= readFile(path.join(getWorkspaceRoot(), 'apps/web', dist, 'react-loadable-manifest.json'), 'utf8')
    .then(text => JSON.parse(text)).catch(() => ({}));
  const deployment = process.env.NEXT_SUPPORTS_IMMUTABLE_ASSETS ? undefined : process.env.NEXT_DEPLOYMENT_ID;
  return openingScripts(id, await loadable, deployment ? '?dpl=' + deployment : '');
}

/** One Grades 6-8 lesson. The public course and the review course both render this. */
export async function G678RegisteredCoursePlayer({
  descriptor, moduleCode, lessonNumber, locale, hfrPageCount, audioEnabled, strictCompleteMemberCount,
  releasePublished, authStatus, publicCurrentJsExperience = false,
}: {
  descriptor: PageOnlyLessonPlayerDescriptor;
  moduleCode: string;
  lessonNumber: number;
  locale: 'en' | 'es';
  hfrPageCount: number;
  audioEnabled: boolean;
  strictCompleteMemberCount: number;
  releasePublished: boolean;
  authStatus?: PublicAuthStatus;
  publicCurrentJsExperience?: boolean;
}) {
  const first = descriptor.pages.find((page) => page.rendererAvailability.kind === 'registered');
  if (!first) notFound();
  // Resolve only same-lesson URLs after the route and exact roster have been
  // admitted. The player consumes the same fetch/image responses and still
  // verifies the release data before it can draw or play.
  const opening = publicCurrentJsExperience
    ? [
        ...openingResources(first.animationId, audioEnabled, JSON.parse(process.env.HELP_MATH_G678_OPENING_MEDIA ?? '{}')),
        ...await openingProgram(first.animationId),
      ]
    : [];
  const unavailable = descriptor.pages.filter((page) => page.rendererAvailability.kind !== 'registered');
  // NMS002 L1 and ALG001 L6 keep the source-lesson player they were checked with.
  const sourceLesson = (moduleCode === 'NMS002' && lessonNumber === 1) || (moduleCode === 'ALG001' && lessonNumber === 6);
  const Player = sourceLesson ? G678SourceLessonPlayer : DescriptorDrivenWholeLessonPlayer;
  return <div
    data-g678-course-lesson={lessonNumber}
    data-g678-course-module={moduleCode}
    data-g678-hfr-pages={hfrPageCount}
    data-g678-unavailable-count={unavailable.length}
    data-g678-current-js-experience={publicCurrentJsExperience ? 'true' : undefined}
    data-g678-grade-mapping-status={publicCurrentJsExperience ? 'pending' : undefined}
  >
    {opening.length > 0 && <OpeningPreloads
      path={(locale === 'es' ? '/es' : '') + descriptor.course.href}
      hints={opening}
    />}
    <ul data-g678-unavailable-pages="true" hidden={unavailable.length === 0}>
      {unavailable.map((page) => <li key={page.animationId}>{page.animationId}</li>)}
    </ul>
    <Player
      audioEnabled={audioEnabled}
      authStatus={authStatus}
      candidateMode={!releasePublished}
      descriptor={withSpanishG678Titles(descriptor)}
      hostPresentation="modern-wide"
      initialPlacementId={first.placementId ?? first.animationId}
      locale={locale}
      reviewerMode={false}
      releasePublished={releasePublished}
      strictCompleteMemberCount={strictCompleteMemberCount}
    />
  </div>;
}

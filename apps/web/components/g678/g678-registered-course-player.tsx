import './lesson-fonts.css';
import './lesson-typography.css';
import './lesson-typography-host.css';
import './g678-lesson.css';

import {readFile} from 'node:fs/promises';
import path from 'node:path';
import {headers} from 'next/headers';
import {notFound} from 'next/navigation';

import type {PublicAuthStatus} from '@/lib/auth-session';
import {RememberLesson} from '@/components/remember-lesson';
import {lastLessonFor} from '@/lib/last-lesson';
import {OpeningPreloads} from './opening-preloads';
import {G678SourceLessonPlayer, DescriptorDrivenWholeLessonPlayer} from './course-players';
import {openingAssetQuery, openingPlayerName, openingResources, openingScripts} from '@/lib/g678-opening-resources';
import {getWorkspaceRoot} from '@/lib/catalog';
import {withSpanishG678Titles} from '@/lib/spanish-g678-titles';
import type {PageOnlyLessonPlayerDescriptor} from '@/lib/whole-lesson-player-descriptor';

// The build manifest is immutable for the lifetime of the server. It contains
// public script names only. Never include the entire manifest in client props.
let loadable: Promise<Record<string, string[]>> | undefined;
async function openingProgram(id: string) {
  const dist = process.env.HELP_MATH_G678_COMPILED_LOCAL_QA === '1' ? '.next-g678-compiled-local-qa' : '.next';
  loadable ??= readFile(path.join(getWorkspaceRoot(), 'apps/web', dist, 'g678-opening-programs.json'), 'utf8')
    .then(text => JSON.parse(text)).catch(() => ({}));
  return openingScripts(id, await loadable, openingAssetQuery());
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
  // The first frame waits for every opening bitmap and alpha mask. Use HTML
  // links only on direct navigation: React's high-priority image preload API
  // can put private URLs in response headers. Soft navigation still waits
  // for the classroom URL in OpeningPreloads.
  const images = opening.filter(hint => hint.as === 'image');
  const request = images.length ? await headers() : null;
  const directImages = request?.get('sec-fetch-dest') === 'document' && !request.has('rsc');
  const unavailable = descriptor.pages.filter((page) => page.rendererAvailability.kind !== 'registered');
  // NMS002 L1 and ALG001 L6 keep the source-lesson player they were checked with.
  const Player = openingPlayerName(moduleCode, lessonNumber) === 'g678-source-lesson-player'
    ? G678SourceLessonPlayer : DescriptorDrivenWholeLessonPlayer;
  return <div
    data-g678-course-lesson={lessonNumber}
    data-g678-course-module={moduleCode}
    data-g678-hfr-pages={hfrPageCount}
    data-g678-unavailable-count={unavailable.length}
    data-g678-current-js-experience={publicCurrentJsExperience ? 'true' : undefined}
    data-g678-grade-mapping-status={publicCurrentJsExperience ? 'pending' : undefined}
  >
    {publicCurrentJsExperience && <RememberLesson lesson={lastLessonFor({descriptor: withSpanishG678Titles(descriptor)})} />}
    {directImages && images.map(({href}) =>
      <link key={href} rel="preload" as="image" href={href} fetchPriority="high" />)}
    {opening.length > 0 && <OpeningPreloads
      path={(locale === 'es' ? '/es' : '') + descriptor.course.href}
      hints={directImages ? opening.filter(hint => hint.as !== 'image') : opening}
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
      // Without a starting page the player opens the student's saved page.
      initialPlacementId={publicCurrentJsExperience ? undefined : first.placementId ?? first.animationId}
      locale={locale}
      reviewerMode={false}
      releasePublished={releasePublished}
      strictCompleteMemberCount={strictCompleteMemberCount}
    />
  </div>;
}

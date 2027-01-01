import {DescriptorDrivenWholeLessonPlayer} from '@/components/descriptor-driven-whole-lesson-player';
import {G4L3WholeLessonPlayer} from '@/components/g4-l3-whole-lesson-player';
import {RememberLesson} from '@/components/remember-lesson';
import type {PublicAuthStatus} from '@/lib/auth-session';
import {lastLessonFor} from '@/lib/last-lesson';
import {
  EMPTY_NOVA_CLIENT_CAPABILITIES,
  type NovaClientCapabilities,
} from '@/lib/nova-capabilities';
import type {WholeLessonCourseRegistration} from '@/lib/whole-lesson-course-registry';
import type {WholeLessonHostPresentation} from '@/lib/whole-lesson-host-presentation';
import type {NovaTutorMode} from '@/lib/tutor-integration';

export function WholeLessonCoursePlayer({
  audioEnabled = false,
  authStatus = 'disabled',
  candidateMode,
  hostPresentation,
  learningEventsEnabled = false,
  locale,
  novaCapabilities = EMPTY_NOVA_CLIENT_CAPABILITIES,
  novaTutorMode = 'focus',
  previewSection,
  registration,
  releasePublished,
  reviewerMode = false,
  strictCompleteMemberCount,
}: {
  audioEnabled?: boolean;
  authStatus?: PublicAuthStatus;
  candidateMode: boolean;
  hostPresentation?: WholeLessonHostPresentation;
  learningEventsEnabled?: boolean;
  locale: 'en' | 'es';
  novaCapabilities?: NovaClientCapabilities;
  novaTutorMode?: NovaTutorMode;
  /** A teacher preview: start at this step and save nothing. */
  previewSection?: string;
  registration: WholeLessonCourseRegistration;
  releasePublished: boolean;
  reviewerMode?: boolean;
  strictCompleteMemberCount: number;
}) {
  const remember = <RememberLesson lesson={lastLessonFor(registration)} />;
  if (registration.player.kind === 'preserved-custom') {
    return <>{remember}<G4L3WholeLessonPlayer
      authStatus={authStatus}
      candidateMode={candidateMode}
      learningEventsEnabled={learningEventsEnabled && !previewSection}
      locale={locale}
      novaCapabilities={novaCapabilities}
      novaTutorMode={novaTutorMode}
      previewSection={previewSection}
      releasePublished={releasePublished}
      reviewerMode={reviewerMode}
      strictCompleteMemberCount={strictCompleteMemberCount}
    /></>;
  }

  return <>{remember}<DescriptorDrivenWholeLessonPlayer
    audioEnabled={audioEnabled}
    authStatus={authStatus}
    candidateMode={candidateMode}
    descriptor={registration.descriptor}
    hostPresentation={hostPresentation}
    locale={locale}
    novaCapabilities={novaCapabilities}
    novaTutorMode={novaTutorMode}
    previewSection={previewSection}
    releasePublished={releasePublished}
    reviewerMode={reviewerMode}
    strictCompleteMemberCount={strictCompleteMemberCount}
  /></>;
}

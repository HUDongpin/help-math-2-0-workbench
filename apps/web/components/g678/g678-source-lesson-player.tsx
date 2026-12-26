'use client';

import type {ComponentProps} from 'react';

import {SourceLessonCandidatePlayerV1} from './source-lesson-candidate-player-v1.generated';

/**
 * NMS002 lesson 1 and ALG001 lesson 6. The upper-grade branch also passed
 * private development adapters here; the player ignores them in production
 * builds, so every page uses its registered renderer.
 */
export function G678SourceLessonPlayer(
  props: Omit<ComponentProps<typeof SourceLessonCandidatePlayerV1>,
    'privateRuntimeAdapter' | 'privateRuntimeAdapters' | 'registeredPagePresentation' | 'unregisteredCandidateCount'>,
) {
  return <SourceLessonCandidatePlayerV1
    {...props}
    registeredPagePresentation="registered"
    unregisteredCandidateCount={0}
  />;
}

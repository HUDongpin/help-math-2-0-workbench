'use client';

import dynamic from 'next/dynamic';

// Next emits the selected player's dependency links in the initial HTML.
// Keep SSR for the real My Lesson controls and the existing course checks.
export const G678SourceLessonPlayer = dynamic(() =>
  import('./g678-source-lesson-player').then(module => module.G678SourceLessonPlayer));
export const DescriptorDrivenWholeLessonPlayer = dynamic(() =>
  import('./descriptor-driven-whole-lesson-player').then(module => module.DescriptorDrivenWholeLessonPlayer));

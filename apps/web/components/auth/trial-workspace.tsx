'use client';

import dynamic from 'next/dynamic';

// The locale layout and home page share client references. Keep the workspace
// and teacher tools in a home-only chunk with server rendering enabled.
export const LearningPlatformWorkspace = dynamic(() =>
  import('../learning-platform-workspace').then(module => module.LearningPlatformWorkspace));

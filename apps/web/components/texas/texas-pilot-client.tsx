'use client';

import dynamic from 'next/dynamic';

// Keep the pilot out of the home page download. The browser fetches these
// parts only when the local pilot renders one of them.
export const TexasPilotFrame = dynamic(() =>
  import('./texas-pilot-frame').then(module => module.TexasPilotFrame));
export const TexasPilotBar = dynamic(() =>
  import('./texas-pilot-frame').then(module => module.TexasPilotBar));
export const TexasLesson = dynamic(() =>
  import('./texas-lesson').then(module => module.TexasLesson));

'use client';

import {useEffect} from 'react';
import {preload} from 'react-dom';
import type {OpeningHint} from '@/lib/g678-opening-resources';

function preloadOpening(hints: readonly OpeningHint[]) {
  for (const {href, as} of hints) {
    preload(href, {
      as,
      crossOrigin: as === 'fetch' ? 'anonymous' : undefined,
      fetchPriority: as === 'script' ? 'high' : undefined,
    });
  }
}

// A server component's <link> can run while the directory is still the
// browser's current URL. Its Referer then correctly fails the lesson gate.
// A client component renders on the server for the initial HTML only. On
// client navigation, wait for the router to commit the new URL first.
export function OpeningPreloads({path, hints}: {path: string; hints: readonly OpeningHint[]}) {
  if (typeof window === 'undefined') preloadOpening(hints);
  useEffect(() => {
    if (window.location.pathname === path) preloadOpening(hints);
  }, [path, hints]);
  return null;
}

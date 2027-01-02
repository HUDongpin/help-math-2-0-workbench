'use client';

import {useEffect, useRef, useSyncExternalStore} from 'react';

import {
  readSpanishSupport,
  readSpanishSupportOnServer,
  subscribeSpanishSupport,
} from '@/lib/spanish-support';

export function useSpanishSupport() {
  return useSyncExternalStore(
    subscribeSpanishSupport, readSpanishSupport, readSpanishSupportOnServer,
  );
}

/**
 * The same setting for an open lesson. When the teacher turns Spanish off, a
 * student finishes the current page. The next page opens in English; both
 * languages share the saved place.
 */
export function useLessonSpanishSupport({currentPage, englishHref, spanish}: Readonly<{
  currentPage: number;
  englishHref: string;
  spanish: boolean;
}>) {
  const spanishOn = useSpanishSupport();
  const spanishPageRef = useRef(currentPage);
  useEffect(() => {
    if (spanishOn || !spanish) spanishPageRef.current = currentPage;
    else if (spanishPageRef.current !== currentPage) window.location.replace(englishHref);
  }, [currentPage, englishHref, spanish, spanishOn]);
  return spanishOn;
}

'use client';
import {useSyncExternalStore, type ReactNode} from 'react';
import {createPortal} from 'react-dom';

const shellSelector = 'main.lesson-shell2';

function subscribe(notify: () => void) {
  const shell = document.querySelector(shellSelector);
  if (!shell) return () => {};

  // The shell publishes both native and viewport fullscreen on this attribute.
  const observer = new MutationObserver(notify);
  observer.observe(shell, {attributeFilter: ['data-teaching-fullscreen']});
  return () => observer.disconnect();
}

function getHost() {
  const shell = document.querySelector<HTMLElement>(shellSelector);
  return shell?.dataset.teachingFullscreen === 'true' ? shell : document.body;
}

/** Keep the existing glossary dialog outside the clipped animation stage.
 * Its state, definition and close action remain owned by the lesson host. */
export function PrivateAudioGlossaryPortal({children}: {children: ReactNode}) {
  const host = useSyncExternalStore(subscribe, getHost, () => null);
  return host ? createPortal(children, host) : null;
}

'use client';
import {useSyncExternalStore, type ReactNode} from 'react';
import {createPortal} from 'react-dom';

const subscribe = () => () => {};

/** Keep the existing glossary dialog outside the clipped animation stage.
 * Its state, definition and close action remain owned by the lesson host. */
export function PrivateAudioGlossaryPortal({children}: {children: ReactNode}) {
  const host = useSyncExternalStore(subscribe, () =>
    document.querySelector<HTMLElement>('main.lesson-shell2[data-teaching-fullscreen="true"]')
      ?? document.body, () => null);
  return host ? createPortal(children, host) : null;
}

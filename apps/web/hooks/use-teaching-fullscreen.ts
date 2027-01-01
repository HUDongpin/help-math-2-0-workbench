'use client';

import {useCallback, useEffect, useLayoutEffect, useRef, useState, type RefObject} from 'react';

const toggleSelector = '[data-responsive-focus-key="fullscreen"]';

export function useTeachingFullscreen(rootRef: RefObject<HTMLElement | null>, enabled: boolean) {
  const [open, setOpen] = useState(false);
  const [controlsVisible, setControlsVisible] = useState(true);
  // Re-enabling the same mounted player must require a new user gesture.
  if (!enabled && open) setOpen(false);
  const active = enabled && open;
  const origin = useRef<{left: number; top: number} | null>(null);
  const hideTimer = useRef<number | undefined>(undefined);

  const showControls = useCallback(() => {
    window.clearTimeout(hideTimer.current);
    setControlsVisible(true);
    hideTimer.current = window.setTimeout(() => {
      const root = rootRef.current;
      if (!root || root.querySelector(
        `.lesson-shell2__modern-toolbar :focus-visible, ${toggleSelector}:focus-visible, [data-volume-popover="open"]`,
      )) return;
      setControlsVisible(false);
    }, 3000);
  }, [rootRef]);

  const toggle = useCallback(() => {
    const root = rootRef.current;
    if (!root || !enabled) return;
    if (active) {
      if (document.fullscreenElement === root) {
        // Let fullscreenchange confirm the transition, including browser exits.
        void document.exitFullscreen().catch(() => {
          if (document.fullscreenElement !== root) setOpen(false);
        });
      } else {
        setOpen(false);
      }
      return;
    }

    origin.current = {left: window.scrollX, top: window.scrollY};
    setOpen(true);
    showControls();
    // Apply the viewport layout even when native fullscreen is unavailable
    // or denied. Keep the request in the original user gesture.
    if (document.fullscreenEnabled && root.requestFullscreen) {
      try {
        void root.requestFullscreen().catch(() => {});
      } catch {
        // Some embedded browsers reject synchronously.
      }
    }
  }, [active, enabled, rootRef, showControls]);

  useLayoutEffect(() => {
    if (active || !origin.current) return;
    rootRef.current?.querySelector<HTMLElement>(toggleSelector)?.focus({preventScroll: true});
    window.scrollTo({...origin.current, behavior: 'instant'});
    origin.current = null;
  }, [active, rootRef]);

  useEffect(() => {
    if (!enabled) return;
    const root = rootRef.current;
    if (!root) return;
    let native = false;
    const onChange = () => {
      if (document.fullscreenElement === root) {
        // The learner may already have closed the viewport layout while
        // the browser was waiting for permission.
        if (!origin.current) {
          void document.exitFullscreen().catch(() => {});
          return;
        }
        native = true;
      } else if (native) {
        native = false;
        setOpen(false);
      }
    };
    document.addEventListener('fullscreenchange', onChange);
    return () => {
      document.removeEventListener('fullscreenchange', onChange);
      if (document.fullscreenElement === root) void document.exitFullscreen().catch(() => {});
    };
  }, [enabled, rootRef]);

  useEffect(() => {
    const root = rootRef.current;
    if (!active || !root) return;
    const onKey = (event: KeyboardEvent) => {
      showControls();
      if (event.key !== 'Escape' || event.defaultPrevented || event.isComposing) return;
      // The shell owns Escape while a tool or a decision is open.
      if (root.matches('[data-map-open="true"], [data-active-tool]:not([data-active-tool="none"]), [data-session-decision-overlay="open"]') ||
          root.querySelector('dialog[open], [aria-modal="true"], [data-volume-popover="open"]')) return;
      event.preventDefault();
      toggle();
    };
    window.addEventListener('keydown', onKey);
    root.addEventListener('pointermove', showControls, true);
    root.addEventListener('pointerdown', showControls, true);
    root.addEventListener('pointerup', showControls, true);
    root.addEventListener('focusin', showControls);
    return () => {
      window.clearTimeout(hideTimer.current);
      window.removeEventListener('keydown', onKey);
      root.removeEventListener('pointermove', showControls, true);
      root.removeEventListener('pointerdown', showControls, true);
      root.removeEventListener('pointerup', showControls, true);
      root.removeEventListener('focusin', showControls);
    };
  }, [active, rootRef, showControls, toggle]);

  return {active, toggle, controlsVisible: !active || controlsVisible, showControls};
}

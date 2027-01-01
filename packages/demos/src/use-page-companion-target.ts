"use client";

import {useCallback, useSyncExternalStore} from "react";

// Host targets are external DOM state. Observe their mount/replacement instead
// of mirroring them through two synchronous effect-state updates. Undefined
// is the server/unresolved snapshot; null is a resolved missing client target.
const unresolvedTarget = () => undefined;
export function usePageCompanionTarget(targetId?: string) {
  const snapshot = useCallback(() => targetId
    ? document.getElementById(targetId) : null, [targetId]);
  const subscribe = useCallback((changed: () => void) => {
    if (!targetId) return () => undefined;
    const observer = new MutationObserver(changed);
    observer.observe(document.documentElement, {
      childList: true, subtree: true, attributes: true, attributeFilter: ["id"],
    });
    return () => observer.disconnect();
  }, [targetId]);
  return useSyncExternalStore<HTMLElement | null | undefined>(
    subscribe, snapshot, unresolvedTarget,
  );
}

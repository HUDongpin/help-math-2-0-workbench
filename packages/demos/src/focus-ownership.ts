// Preserve a newer explicit focus choice while a queued renderer callback waits.
// Body focus permits the normal handoff after a previous control is removed.
export function retainsQueuedFocusOwnership(document: Document, owner: Element | null): boolean {
  return document.activeElement === owner || document.activeElement === document.body;
}

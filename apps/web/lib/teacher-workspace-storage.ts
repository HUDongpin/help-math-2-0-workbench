/**
 * The saved text behind the demo teacher's choices. The sign-in code on every
 * page needs only this much, so the teacher sample data and the schema stay in
 * `teacher-workspace-state.ts` and load only with the teacher screens.
 */
export const TEACHER_WORKSPACE_STORAGE_KEY = 'helpmath:teacher-workspace-demo:v2';

const listeners = new Set<() => void>();
/** Set only when this browser refuses storage, so choices last until reload. */
let memory: string | null = null;

export function readTeacherWorkspaceText(): string | null {
  if (memory !== null) return memory;
  try {
    return window.localStorage.getItem(TEACHER_WORKSPACE_STORAGE_KEY);
  } catch {
    // Storage is blocked: show the defaults.
    return null;
  }
}

export function writeTeacherWorkspaceText(raw: string) {
  try {
    window.localStorage.setItem(TEACHER_WORKSPACE_STORAGE_KEY, raw);
    memory = null;
  } catch {
    memory = raw;
  }
  listeners.forEach((listener) => listener());
}

export function subscribeTeacherWorkspace(listener: () => void) {
  listeners.add(listener);
  window.addEventListener('storage', listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', listener);
  };
}

/** Shared computers: the next person must not read the last teacher's notes. */
export function clearStudentNotes() {
  const raw = readTeacherWorkspaceText();
  if (raw === null) return;
  let saved: {classes?: Record<string, {notes?: unknown} | null> | null} | null;
  try {
    saved = JSON.parse(raw);
  } catch {
    return;
  }
  const choices = Object.values(saved?.classes ?? {}).filter((item) => item?.notes);
  if (!choices.length) return;
  for (const item of choices) delete item!.notes;
  writeTeacherWorkspaceText(JSON.stringify(saved));
}

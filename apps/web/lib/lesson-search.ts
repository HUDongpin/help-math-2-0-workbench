/** What a lesson card says: nothing yet, started, or every page watched. */
export type LessonMark = 'new' | 'started' | 'done';

/** Reads the progress any lesson player saved in this browser. */
export function lessonMark(serialized: string | null, pageCount: number): LessonMark {
  try {
    const saved = serialized ? JSON.parse(serialized) : null;
    const count = (value: unknown) => Array.isArray(value)
      ? new Set(value.filter(id => typeof id === 'string')).size : 0;
    const watched = count(saved?.reviewedAnimationIds ?? saved?.completedAnimationIds);
    if (pageCount > 0 && watched >= pageCount) return 'done';
    return watched > 0 || count(saved?.visitedAnimationIds) > 1 ? 'started' : 'new';
  } catch {
    return 'new';
  }
}

const plain = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

/** Every typed word must start a word on the card, in either language, with or without accents. */
export function matchesSearch(query: string, texts: readonly (string | null | undefined)[]): boolean {
  const words = plain(texts.filter(Boolean).join(' ')).split(/[^\p{L}\p{N}]+/u);
  return plain(query).split(/[^\p{L}\p{N}]+/u).filter(Boolean)
    .every(part => words.some(word => /^\d+$/.test(part) ? word === part : word.startsWith(part)));
}

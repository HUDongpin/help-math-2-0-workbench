// Presentation only. Use the original grade and lesson for links, progress,
// publication, and source references. Never infer a number from a filtered list.
export function lessonDisplay(grade: number | 'elementary' | null, lesson: number | null) {
  if (grade === 3 && lesson === 8) return {number: 7, en: 'Measurement', es: 'Medición'};
  // The original XML repeats Measurement, but the title card and narration teach Geometry.
  if (grade === 3 && lesson === 9) return {number: 8, en: 'Geometry', es: 'Geometría'};
  if (grade === 5 && lesson === 1) return {number: 1, en: 'Place Value', es: 'Valor posicional'};
  if (grade === 5 && lesson === 13) return {number: 9, en: 'Geometry', es: 'Geometría'};
  return {number: lesson};
}

/** A Texas page belongs to a unit such as 3-01, not to a numbered HELP Math lesson. */
export const texasUnit = (grade: number, lesson: number, section: string) =>
  section.startsWith('Texas TEKS ') ? `${grade}-${String(lesson).padStart(2, '0')}` : null;

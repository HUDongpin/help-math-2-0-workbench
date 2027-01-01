/** One public Grades 6-8 shared lesson on the learning home page. */
export interface SharedLessonCard {
  readonly activePageCount: number;
  readonly href: string;
  readonly lesson: number;
  readonly moduleCode: string;
  /** Where this browser keeps the lesson's progress. */
  readonly storageKey: string;
  readonly title: Readonly<{en: string; es: string}>;
}

export const SHARED_MODULE_TITLES: Readonly<Record<string, Readonly<{en: string; es: string}>>> = Object.freeze({
  NMS002: {en: 'Numbers Make Sense', es: 'Los números tienen sentido'},
  GEO001: {en: 'Geometry', es: 'Geometría'},
  ALG001: {en: 'Algebra', es: 'Álgebra'},
  DAT001: {en: 'Data Analysis', es: 'Análisis de datos'},
});

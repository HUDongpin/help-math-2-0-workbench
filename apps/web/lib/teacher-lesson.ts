import type {LearningLocalePair} from './learning-platform-sample-data';

/** One lesson a teacher can plan. Built on the server from the course list. */
export type TeacherLesson = Readonly<{
  /** Grade and original lesson number, such as "4-3". */
  key: string;
  grade: number;
  /** The number shown to people, which can differ from the original one. */
  number: number | null;
  title: string;
  titleSpanish: string | null;
  /** The Spanish title is our draft and has not been reviewed. */
  titleSpanishDraft: boolean;
  /** Null when the lesson cannot be opened here. */
  href: string | null;
  sections: readonly Readonly<{code: string; en: string; es: string; pages: number}>[];
  words: readonly Readonly<{en: string; es: string | null}>[];
}>;

/** Opens the lesson at one step without changing a student's saved place. */
export const lessonPreviewHref = (href: string, step: string) =>
  `${href}${href.includes('?') ? '&' : '?'}preview=${encodeURIComponent(step)}`;

type Objectives = Readonly<{
  content: LearningLocalePair;
  frames: readonly LearningLocalePair[];
  languageTitle: LearningLocalePair;
  language: LearningLocalePair;
  example: LearningLocalePair;
}>;

/** Written for these lessons only. Other lessons say that none exist yet. */
export const LESSON_OBJECTIVES: Readonly<Record<string, Objectives | undefined>> = {
  '4-3': {
    content: [
      'Locate positive and negative numbers on a number line and explain what zero separates.',
      'Ubica números positivos y negativos en una recta numérica y explica qué separa el cero.',
    ],
    frames: [
      ['______ is below zero, so I write ______.', '______ está bajo cero, entonces escribo ______.'],
      ['On the number line, ______ is to the left of zero.', 'En la recta numérica, ______ está a la izquierda del cero.'],
    ],
    languageTitle: ['Describe a temperature', 'Describir una temperatura'],
    language: [
      'Describe a temperature using “above zero” or “below zero” in a complete sentence.',
      'Describe una temperatura con “above zero” o “below zero” en una oración completa.',
    ],
    example: ['Three degrees below zero is −3°.', 'Tres grados bajo cero son −3°.'],
  },
  '4-10': {
    content: [
      'Find the perimeter and area of a rectangle, and explain the difference between them.',
      'Halla el perímetro y el área de un rectángulo y explica la diferencia entre ambos.',
    ],
    frames: [
      ['The perimeter is ______ because I added ______.', 'El perímetro es ______ porque sumé ______.'],
      ['The area is ______ square units because ______.', 'El área es ______ unidades cuadradas porque ______.'],
    ],
    languageTitle: ['Describe a rectangle', 'Describir un rectángulo'],
    language: [
      'Describe a rectangle using “length”, “width” and “area” in a complete sentence.',
      'Describe un rectángulo con “length”, “width” y “area” en una oración completa.',
    ],
    example: [
      'The length is 6 cm, the width is 3 cm and the area is 18 cm².',
      'El largo es 6 cm, el ancho es 3 cm y el área es 18 cm².',
    ],
  },
  '5-5': {
    content: [
      'Add and subtract integers with tiles or a number line, and explain the sign of the answer.',
      'Suma y resta números enteros con fichas o una recta numérica y explica el signo de la respuesta.',
    ],
    frames: [
      ['I start at ______ and move ______ spaces to the left.', 'Empiezo en ______ y me muevo ______ espacios a la izquierda.'],
      ['The sum is negative because ______.', 'La suma es negativa porque ______.'],
    ],
    languageTitle: ['Explain a sum', 'Explicar una suma'],
    language: [
      'Explain how you added two integers using “sum” and “negative” in a complete sentence.',
      'Explica cómo sumaste dos números enteros con “sum” y “negative” en una oración completa.',
    ],
    example: ['The sum of −4 and −3 is −7.', 'La suma de −4 y −3 es −7.'],
  },
};

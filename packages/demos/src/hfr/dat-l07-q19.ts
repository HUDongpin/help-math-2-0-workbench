import type {PageData} from './types';

export const DAT_L07_QUIZ = 'shared-dat001-l07-p050';

// The preserved problem has an intersection larger than one of its sets.
// Q19 and R19 share text 296. Keep the original A = 15 and all distractors.
export const datL07Q19Lines = {
  en: [
    'In a class of 40 students, 8 play chess and 12 play soccer.',
    'Of those students, 5 play both games.',
    'How many students play at least one of the two games?',
  ],
  es: [
    'En una clase de 40 estudiantes, 8 juegan al ajedrez y 12 al fútbol.',
    'De ellos, 5 juegan a ambos.',
    '¿Cuántos estudiantes juegan al menos a uno de los dos?',
  ],
} as const;

export function bindDatL07Q19(data: PageData, dataSha256: string, language: () => 'en' | 'es') {
  if (data.placement.animationId !== DAT_L07_QUIZ ||
      data.source.sha256 !== '2ca7a661b7ad694500584529a1e84e0f3ca872fe7886e8c5062f685b4d0232b3' ||
      dataSha256 !== 'e99908e4f483ecb6e00fd466396327856e775e2b0db02b0a848b69e42a99f054') {
    throw new Error('DAT_L07_Q19_SOURCE_MISMATCH');
  }
  return {definition: data.dictionary[296] as object, lines: () => datL07Q19Lines[language()]};
}

export type Bilingual = readonly [english: string, spanish: string];

export type SupplementStep = {
  prompt: Bilingual;
  hint: Bilingual;
  reason: Bilingual;
} & (
  | {choices: readonly Bilingual[]; answer: number}
  | {equation: {known: number; total: number}}
);

export interface SupplementLesson {
  title: Bilingual;
  objective: Bilingual;
  explanation: Bilingual;
  steps: readonly SupplementStep[];
}

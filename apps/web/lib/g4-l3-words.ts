import {WORDS_G4_L3, type LearningWordSample} from './learning-platform-sample-data';

export type G4L3WordKey = (typeof WORDS_G4_L3)[number]['en'];
type WordExample = readonly [symbol: string, english: string, spanish: string];

// Short practice examples accompany the existing bilingual terms. They are keyed
// by the English term, so a new, renamed or removed word fails the type check.
// The original glossary and missing translations are left untouched.
export const G4_L3_WORD_EXAMPLES: Readonly<Record<G4L3WordKey, WordExample>> = {
  'Number Line': ['↔', 'The marks on a number line are equally spaced.', 'Las marcas de la recta numérica están a la misma distancia.'],
  'Number Line Practice': ['−2', 'Start at 0. Move two steps left to reach −2.', 'Desde 0, da dos pasos a la izquierda hasta −2.'],
  'Positive Numbers': ['+3', 'Three degrees above zero is +3 °C.', 'Tres grados sobre cero son +3 °C.'],
  'Negative Numbers': ['−3', 'The submarine is 3 m below the surface.', 'El submarino está 3 m por debajo de la superficie.'],
  'Zero': ['0', 'Zero is neither positive nor negative.', 'El cero no es positivo ni negativo.'],
  'Positive Numbers Practice': ['+4', 'Four steps right from zero give you +4.', 'Cuatro pasos a la derecha del cero te llevan a +4.'],
  'Negative Numbers Practice': ['−6', 'Six steps left from zero give you −6.', 'Seis pasos a la izquierda del cero te llevan a −6.'],
  'Pattern': ['−2, 0, 2', 'Add two each time. What comes next?', 'Suma dos cada vez. ¿Qué número sigue?'],
};

export function g4L3Word(key: G4L3WordKey) {
  const word = WORDS_G4_L3.find(entry => entry.en === key);
  if (!word) throw new Error(`Grade 4 Lesson 3 has no word "${key}"`);
  return word;
}

/** Only this lesson's own cards have an example; "Zero" is also a Grade 5 word. */
export function g4L3WordExample(word: LearningWordSample): WordExample | undefined {
  const own = WORDS_G4_L3.find(entry => entry === word);
  return own && G4_L3_WORD_EXAMPLES[own.en];
}

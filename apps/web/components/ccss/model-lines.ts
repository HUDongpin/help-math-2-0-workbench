import type {Bilingual} from './types';

export const modelLines = {
  'jump-8': ['Eight.', 'Ocho.'],
  'jump-12': ['Twelve.', 'Doce.'],
  'jump-16': ['Sixteen.', 'Dieciséis.'],
  'jump-24': ['Twenty-four.', 'Veinticuatro.'],
  'jump-32': ['Thirty-two.', 'Treinta y dos.'],
  'jump-36': ['Thirty-six.', 'Treinta y seis.'],
  'jump-40': ['Forty.', 'Cuarenta.'],
  'jump-48': ['Forty-eight.', 'Cuarenta y ocho.'],
  'match-24': [
    'Twenty-four. The first positive multiple on both lines.',
    'Veinticuatro. El primer múltiplo positivo en ambas rectas.',
  ],
  'match-48': ['Forty-eight. The next match.', 'Cuarenta y ocho. La siguiente coincidencia.'],
  'jump-reset': ['Both lines start at zero.', 'Ambas rectas empiezan en cero.'],
  'pour-0': ['All six eighths of a liter are in the pitcher.', 'Los seis octavos de litro están en la jarra.'],
  'pour-1': ['One full glass. Five eighths of a liter left.', 'Un vaso lleno. Quedan cinco octavos de litro.'],
  'pour-2': ['Two full glasses. Four eighths of a liter left.', 'Dos vasos llenos. Quedan cuatro octavos de litro.'],
  'pour-3': ['Three full glasses. Three eighths of a liter left.', 'Tres vasos llenos. Quedan tres octavos de litro.'],
  'pour-4': ['Four full glasses. Two eighths of a liter left.', 'Cuatro vasos llenos. Quedan dos octavos de litro.'],
  'pour-5': ['Five full glasses. One eighth of a liter left.', 'Cinco vasos llenos. Queda un octavo de litro.'],
  'pour-6': ['Six full glasses. The pitcher is empty.', 'Seis vasos llenos. La jarra está vacía.'],
  'diagonal-show': [
    'The diagonal makes two triangles. Each has an angle sum of one hundred eighty degrees.',
    'La diagonal forma dos triángulos. Los ángulos de cada uno suman ciento ochenta grados.',
  ],
  'diagonal-hide': [
    'The diagonal is hidden. Look at the four corners.',
    'La diagonal está oculta. Observa los cuatro vértices.',
  ],
  'triangle-move': [
    'The angles can change. Their sum stays at one hundred eighty degrees.',
    'Los ángulos pueden cambiar. La suma sigue siendo de ciento ochenta grados.',
  ],
  'parallel-show': [
    'The line through vertex C is parallel to the base. Compare the matching arcs.',
    'La recta que pasa por el vértice ce es paralela a la base. Compara los arcos correspondientes.',
  ],
  'parallel-hide': ['The parallel line is hidden.', 'La recta paralela está oculta.'],
  'reflect-ab': [
    'After reflection, both highlighted sides measure three units.',
    'Tras la reflexión, ambos lados resaltados miden tres unidades.',
  ],
  'reflect-bc': [
    'After reflection, both highlighted sides measure five units.',
    'Tras la reflexión, ambos lados resaltados miden cinco unidades.',
  ],
  'reflect-ac': [
    'After reflection, both highlighted sides measure four units.',
    'Tras la reflexión, ambos lados resaltados miden cuatro unidades.',
  ],
  'reflect-angle-a': [
    'After reflection, both highlighted angles measure ninety degrees.',
    'Tras la reflexión, ambos ángulos resaltados miden noventa grados.',
  ],
  'reflect-angle-b': [
    'After reflection, both highlighted angles measure about fifty-three point one degrees.',
    'Tras la reflexión, ambos ángulos resaltados miden aproximadamente cincuenta y tres punto uno grados.',
  ],
  'reflect-angle-c': [
    'After reflection, both highlighted angles measure about thirty-six point nine degrees.',
    'Tras la reflexión, ambos ángulos resaltados miden aproximadamente treinta y seis punto nueve grados.',
  ],
  'rotate-ab': [
    'After the half turn, both highlighted sides measure three units.',
    'Tras la media vuelta, ambos lados resaltados miden tres unidades.',
  ],
  'rotate-bc': [
    'After the half turn, both highlighted sides measure five units.',
    'Tras la media vuelta, ambos lados resaltados miden cinco unidades.',
  ],
  'rotate-ac': [
    'After the half turn, both highlighted sides measure four units.',
    'Tras la media vuelta, ambos lados resaltados miden cuatro unidades.',
  ],
  'rotate-angle-a': [
    'After the half turn, both highlighted angles measure ninety degrees.',
    'Tras la media vuelta, ambos ángulos resaltados miden noventa grados.',
  ],
  'rotate-angle-b': [
    'After the half turn, both highlighted angles measure about fifty-three point one degrees.',
    'Tras la media vuelta, ambos ángulos resaltados miden aproximadamente cincuenta y tres punto uno grados.',
  ],
  'rotate-angle-c': [
    'After the half turn, both highlighted angles measure about thirty-six point nine degrees.',
    'Tras la media vuelta, ambos ángulos resaltados miden aproximadamente treinta y seis punto nueve grados.',
  ],
} satisfies Record<string, Bilingual>;

export type ModelNarration = (cue: keyof typeof modelLines) => void;

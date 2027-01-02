// Record the precise equation the learner built. Preserve both factor
// orders as well as the position of the letter and the two sides of "=".
const forms=[
  '9 × 8 + r = 120',
  '120 − 9 × 8 = r',
  'r + 9 × 8 = 120',
  'r = 120 − 9 × 8',
  '120 = 9 × 8 + r',
  '120 = r + 9 × 8',
  '120 − r = 9 × 8',
  '9 × 8 = 120 − r',
];
export const stripEquations:readonly string[]=[
  ...forms,...forms.map(form=>form.replace('9 × 8','8 × 9')),
];

export function validPatternStrip(drawing:unknown):drawing is number[]{
  if(!Array.isArray(drawing)||drawing.length!==8)return false;
  for(const n of drawing)if(!Number.isSafeInteger(n))return false;
  const [size,groups,side,equation,shared,left,first,final]=drawing;
  return size===8 && groups===9 && (side===0||side===1) &&
    equation>=0 && equation<stripEquations.length &&
    shared===groups*size && left===120-shared &&
    first>=0 && first<=2 && final===1;
}

// The zero token stands for the letter n. Store both the accepted expression
// and the order in which the student confirmed the five table rows. The
// outputs always follow the displayed positions, even when entered in reverse.
export const patternPositions=[1,2,3,4,10] as const;

export function validPatternTable(drawing:unknown):drawing is number[] {
  if(!Array.isArray(drawing)||drawing.length!==15)return false;
  for(const value of drawing)if(!Number.isSafeInteger(value))return false;
  const [a,b,fixed]=drawing;
  if(!((a===3&&b===0)||(a===0&&b===3))||fixed!==2)return false;
  const order=drawing.slice(3,8);
  if(!patternPositions.every(n=>order.includes(n)))return false;
  if(!patternPositions.every((n,i)=>drawing[8+i]===3*n+fixed))return false;
  return drawing[13]>=0 && drawing[13]<=2 && drawing[14]===1;
}

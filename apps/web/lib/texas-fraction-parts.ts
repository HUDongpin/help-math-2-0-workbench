// IDs start at 1. Retain the order in which the learner marked the pieces.
// The saved models use small, bounded arrays with no free-form student data.
export function validFractionParts(code: string, drawing: unknown): drawing is number[] {
  if (!Array.isArray(drawing) || drawing.length>12) return false;
  for (const n of drawing) if (!Number.isInteger(n) || n<1) return false;
  const distinct=(ids:number[],max:number)=>new Set(ids).size===ids.length && ids.every(n=>n<=max);
  switch(code){
    case '3.3C':
      // Five equal-spaced cuts in a length of twelve and the chosen sixth.
      return drawing.length===6 && drawing[5]<=6 && distinct(drawing.slice(0,5),10) &&
        drawing.slice(0,5).every(n=>n%2===0);
    case '3.3E':
      // One recipient per quarter, in reading order across three sandwiches.
      return drawing.length===12 && [1,2,3,4].every(id=>drawing.filter(n=>n===id).length===3);
    case '3.3D':
      // Five original eighths followed by the three that complete the whole.
      return drawing.length===8 && distinct(drawing,8);
    case '3.6E':
      // Diagonal direction, rectangle half and triangle half, two choices each.
      return drawing.length===3 && drawing.every(n=>n===1 || n===2);
    case '3.3H':
      // Three fourths, three eighths and two more distinct eighths.
      return drawing.length===8 && distinct(drawing.slice(0,3),4) && distinct(drawing.slice(3),8);
    default:
      return false;
  }
}

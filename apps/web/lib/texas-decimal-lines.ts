// Positions and lengths in the model are integer hundredths. The final
// pair keeps the learner's first explanation and the accepted explanation.
export function validDecimalLines(code: string, drawing: unknown): drawing is number[] {
  if (!Array.isArray(drawing) || drawing.length!==7) return false;
  for (const n of drawing) if (!Number.isInteger(n)) return false;
  const [a,b,c,d,e,first,final]=drawing;
  if (first<0 || first>2 || final!==1) return false;
  if (code==='4.3G') {
    // Positions of 6/10 and 0.65, entered distances from zero and gap.
    return a===60 && b===65 && c===a && d===b && e===b-a;
  }
  if (code==='4.2H') {
    // Interval endpoints, marked position, entered step size and decimal.
    return a===120 && b===130 && d===1 && c===a+7*d && e===c;
  }
  return false;
}

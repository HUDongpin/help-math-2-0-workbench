// A pet vote is identified by its 1-based position in the original list.
// Only a correctly classified vote can be added to the learner's tally.
export function validCategoryGraphs(code: string, drawing: unknown): drawing is number[] {
  if (!Array.isArray(drawing) || !['3.8A','3.8B'].includes(code)) return false;
  const pets=code==='3.8A';
  if (drawing.length!==(pets?16:8)) return false;
  for (const value of drawing) if (!Number.isInteger(value)) return false;
  if (pets) {
    const order=drawing.slice(0,8);
    if (new Set(order).size!==8 || order.some(n=>n<1 || n>8)) return false;
  }
  // The table and scaled bars must independently describe the same votes.
  // The book record stores the key, category counts, sum and difference.
  const required=pets?[2,4,2,2,4,2]:[2,8,6,4,14,10];
  const offset=pets?8:0;
  const first=drawing[offset+6], final=drawing[offset+7];
  return required.every((n,i)=>drawing[offset+i]===n) && first>=0 && first<=2 && final===1;
}

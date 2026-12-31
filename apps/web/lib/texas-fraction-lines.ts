// Positions count intervals from zero. In a strip mask the low bit denotes
// the leftmost cell. Only the final construction and the original comparison
// choice are retained, never pointer coordinates or free-text responses.
export function validFractionLines(code: string, drawing: unknown): drawing is number[] {
  if (!Array.isArray(drawing) || drawing.length > 16) return false;
  for (const n of drawing) if (!Number.isInteger(n)) return false;
  const exact = (values: number[]) =>
    drawing.length === values.length && values.every((n, i) => drawing[i] === n);
  const choice = (n: number) => n >= 0 && n <= 2;
  switch (code) {
    case '3.3A': {
      // Any five of the six pieces are valid. The number-line point is fixed.
      const mask = drawing[1];
      return mask >= 0 && mask < 64 && mask.toString(2).replaceAll('0','').length === 5 &&
        exact([6,mask,5]);
    }
    case '3.7A':
      return exact([8,1,2,4,1,2,4]); // positions, then independently entered counts
    case '3.3B':
      return exact([8,5,5,8]); // eighths, marked point, numerator, denominator
    case '3.3F':
      // Both strips start together on the left. Store their denominators
      // and masks, then both points in sixths and the two comparison choices.
      return choice(drawing[6]) && exact([3,3,6,15,4,4,drawing[6],1]);
    case '3.3G':
      return choice(drawing[3]) && exact([8,4,4,drawing[3],1]);
    default:
      return false;
  }
}

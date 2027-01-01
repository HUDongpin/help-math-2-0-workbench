// 3.6B uses a 5-by-4 pegboard. Tests are exact on integer grid coordinates.
// Keep the tap order: rearranging vertices could turn a crossed path into a valid one.
type Point = [number, number];

const direction = (a: Point, b: Point): Point => [b[0]-a[0], b[1]-a[1]];
const cross = (a: Point, b: Point) => a[0]*b[1] - a[1]*b[0];
const side = (a: Point, b: Point, c: Point) => cross(direction(a,b),direction(a,c));

function intersect(a: Point, b: Point, c: Point, d: Point) {
  return side(a,b,c)*side(a,b,d) < 0 && side(c,d,a)*side(c,d,b) < 0;
}

export function validQuadrilateral(pegs: unknown): pegs is string[] {
  if (!Array.isArray(pegs) || pegs.length!==4 || new Set(pegs).size!==4) return false;
  const points: Point[] = [];
  for (const peg of pegs) {
    if (typeof peg!=='string' || !/^[A-E][1-4]$/.test(peg)) return false;
    points.push([peg.charCodeAt(0)-65, Number(peg[1])]);
  }
  const [a,b,c,d] = points;
  const edges = [direction(a,b),direction(b,c),direction(c,d),direction(d,a)];
  // Adjacent parallel edges would make a straight or doubled-back corner.
  // The other two pairs are the parallel sides excluded by this particular task.
  for (let i=0; i<4; i++) {
    for (let j=i+1; j<4; j++) if (cross(edges[i],edges[j])===0) return false;
  }
  return !intersect(a,b,c,d) && !intersect(b,c,d,a);
}

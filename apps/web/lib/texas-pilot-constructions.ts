import {validFractionLines} from './texas-fraction-lines';
import {validFractionParts} from './texas-fraction-parts';

import {validPatternStrip} from './texas-pattern-strip';
import {validPatternTable} from './texas-pattern-table';
import {validDecimalGrids} from './texas-decimal-grids';
import {validDecimalLines} from './texas-decimal-lines';
import {validDecimalColumns} from './texas-decimal-columns';
import {validTimeMeasures} from './texas-time-measures';
import {validCategoryGraphs} from './texas-category-graphs';

export const isPatternModel=(code:string)=>code==='4.5A'||code==='4.5B';
export const isDecimalGrid=(code:string)=>['4.2E','4.2G','4.2F'].includes(code);
export const isDecimalLine=(code:string)=>code==='4.3G'||code==='4.2H';
export const isDecimalModel=(code:string)=>isDecimalGrid(code)||isDecimalLine(code)||code==='4.4A';
export const isTimeModel=(code:string)=>['3.7C','3.7D','3.7E'].includes(code);
export const isChartModel=(code:string)=>code==='3.8A'||code==='3.8B';

// Fraction models record logical cells, recipients and tick indices rather
// than pixels. Preserve the original geometric constraints independently.
const fractionParts=new Set(['3.3C','3.3E','3.3D','3.6E','3.3H']);
const fractionLines=new Set(['3.3A','3.7A','3.3B','3.3F','3.3G']);
export const isFractionLine=(code:string)=>fractionLines.has(code);
export const isFractionModel=(code:string)=>fractionParts.has(code)||fractionLines.has(code);

// These are logical grid coordinates and angles in degrees, never browser pixels.
// The four angle prompts fix the origin and rays. The two line drawings permit
// multiple placements and either stroke order.
const angles: Record<string, readonly number[]> = {
  '4.7A': [0,90],               // first ray and second ray
  '4.7C': [0,0,4,3,0,37],       // O, P, initial ray and rounded measure
  '4.7D': [0,0,0,125],          // O, initial ray and constructed ray
  '4.7E': [0,49,128],           // initial ray, shared ray and final ray
};

export function needsConstruction(code: string): boolean {
  return isPatternModel(code)||isDecimalModel(code)||isTimeModel(code)||isChartModel(code)||isFractionModel(code)||code==='4.6A'||code==='4.6B'||Object.hasOwn(angles,code);
}

export function validConstruction(code: string, drawing: unknown): drawing is number[] {
  if(code==='4.5A')return validPatternStrip(drawing);
  if(code==='4.5B')return validPatternTable(drawing);
  if(isDecimalGrid(code))return validDecimalGrids(code,drawing);
  if(isDecimalLine(code))return validDecimalLines(code,drawing);
  if(code==='4.4A')return validDecimalColumns(drawing);
  if(isTimeModel(code))return validTimeMeasures(code,drawing);
  if(isChartModel(code))return validCategoryGraphs(code,drawing);
  if(fractionParts.has(code))return validFractionParts(code,drawing);
  if(fractionLines.has(code))return validFractionLines(code,drawing);
  if (!needsConstruction(code) || !Array.isArray(drawing) || drawing.length>8) return false;
  for (const coordinate of drawing) if (!Number.isInteger(coordinate)) return false;
  if (code==='4.6A') {
    // A and B are on one vertical. The horizontal ray goes from A to either edge.
    const [ax,ay,bx,by,cx,cy]=drawing;
    return drawing.length===6 && ax===bx && ax>=1 && ax<=4 &&
      ay>=1 && ay<=4 && by>=1 && by<=4 && ay!==by && cy===ay && (cx===0||cx===5);
  }
  if (code==='4.6B') {
    if (drawing.length!==8) return false;
    // Coordinates in cm on a 6 × 4 rectangle measured from its top-left corner.
    const axis = (i: number) => {
      const [x,y,u,v]=drawing.slice(i,i+4);
      if (x===u && x===3 && Math.min(y,v)===0 && Math.max(y,v)===4) return 'vertical';
      if (y===v && y===2 && Math.min(x,u)===0 && Math.max(x,u)===6) return 'horizontal';
    };
    const first=axis(0), second=axis(4);
    return Boolean(first && second && first!==second);
  }
  const expected=angles[code];
  return drawing.length===expected.length && expected.every((value,i)=>drawing[i]===value);
}

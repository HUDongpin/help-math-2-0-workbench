// Each ten-bit row starts at the leftmost square. Three rows fit in one
// positive 30-bit integer. The final word contains only row 10.
export function packDecimalGrid(rows:readonly number[]):number[] {
  return [0,3,6,9].map(i=>rows[i]+1024*(rows[i+1]??0)+1048576*(rows[i+2]??0));
}

export function unpackDecimalGrid(words:readonly number[]):number[] {
  return Array.from({length:10},(_,row)=>(words[Math.floor(row/3)] >>> (10*(row%3))) & 1023);
}

export function countDecimalSquares(rows:readonly number[]):number {
  return rows.reduce((total,mask)=>total+mask.toString(2).replaceAll('0','').length,0);
}

export function validDecimalGrids(code:string,drawing:unknown):drawing is number[] {
  if(!Array.isArray(drawing)||drawing.length<5||drawing.length>14)return false;
  for(const n of drawing)if(!Number.isInteger(n)||n<0)return false;
  // First explanation may be a misconception. The final one must be correct.
  if(drawing.at(-2)>1||drawing.at(-1)!==1)return false;
  const grid=(start:number,count:number)=>{
    const words=drawing.slice(start,start+4);
    return words.length===4 && words.every((n,k)=>n<(k===3?1024:1073741824)) &&
      countDecimalSquares(unpackDecimalGrid(words))===count;
  };
  switch(code){
    case '4.2E':
      return drawing.length===8&&10*drawing[0]+drawing[1]===36&&grid(2,36);
    case '4.2G':
      return drawing.length===5&&drawing[0]<1024&&countDecimalSquares([drawing[0]])===7&&
        drawing[1]===7&&drawing[2]===70;
    case '4.2F':
      return drawing.length===14&&grid(0,40)&&grid(4,37)&&grid(8,43);
    default:
      return false;
  }
}

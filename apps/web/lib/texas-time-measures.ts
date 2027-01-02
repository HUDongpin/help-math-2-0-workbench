// Store only bounded numeric work. The first choice survives correction.
// For elapsed time, positions are minutes after midnight on the same morning.
export function validTimeMeasures(code:string,drawing:unknown):drawing is number[] {
  if(!Array.isArray(drawing)||drawing.length>10)return false;
  for(const value of drawing)if(!Number.isInteger(value))return false;
  const pair=(i:number,answer:number)=>(drawing[i]===1||drawing[i]===2)&&drawing[i+1]===answer;
  switch(code){
    case '3.7C':
      // Start, finished painting, finished cleaning, reverse check, first/final reason.
      return drawing.length===6&&drawing[0]===585&&drawing[1]===610&&drawing[2]===625&&
        (drawing[3]===610||drawing[3]===585)&&(drawing[4]===0||drawing[4]===1)&&drawing[5]===1;
    case '3.7D':
      // Capacity (1) or weight (2), for each of the three questions.
      return drawing.length===6&&pair(0,1)&&pair(2,2)&&pair(4,1);
    case '3.7E':
      // First/final tool, first/final unit and the observed value for each object.
      // 1 = cup or mL, 2 = scale or lb.
      return drawing.length===10&&pair(0,1)&&pair(2,1)&&drawing[4]===300&&
        pair(5,2)&&pair(7,2)&&drawing[9]===4;
    default:
      return false;
  }
}

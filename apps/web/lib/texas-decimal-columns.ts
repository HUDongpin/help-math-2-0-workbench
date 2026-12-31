// Column counts, left to right. Regrouping preserves 3,200 hundredths.
const before=[3,2,0,0];
export function regroup32(trades:readonly number[]){
  const top=[...before];
  for(const n of trades){
    if(!Number.isInteger(n)||n<0||n>2||top[n]===0)return;
    top[n]--;
    top[n+1]+=10;
  }
  return top;
}

export function validDecimalColumns(drawing:unknown):drawing is number[]{
  if(!Array.isArray(drawing)||drawing.length!==12)return false;
  for(const n of drawing)if(!Number.isSafeInteger(n))return false;
  const [start,a,b,c,difference,hundredths,tenths,ones,tens,total,first,final]=drawing;
  const exchanged=regroup32([a,b,c]);
  return start===3200&&exchanged?.join(',')==='2,11,9,10'&&difference===2432&&
    hundredths===10&&tenths===10&&ones===12&&tens===3&&total===3200&&
    first>=0&&first<=2&&final===1;
}

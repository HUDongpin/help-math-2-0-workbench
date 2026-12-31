import type {ReactNode} from 'react';
import css from './decimals.module.css';

// The bank images retain the mathematics of each source. The teacher and
// learner see the same geometry. Never label a test point with its solution.
const kinds:Record<string,string>={
  'g03-l06-placement-055-q008':'coins',
  'g04-l02-placement-066-q011':'grid',
  'g03-l06-placement-055-q021':'fourths',
  'g04-l02-placement-066-q022':'tenths',
  'g05-l04-placement-053-q003':'rst',
  'g05-l04-placement-053-q004':'wxy',
  'g04-l02-placement-066-q028':'t',
  'g04-l02-placement-066-q029':'k',
  'g04-l01-placement-079-q019':'cards',
  'g04-l01-placement-079-q020':'cards',
  'g04-l04-placement-053-q013':'wholeSum',
  'g04-l04-placement-053-q015':'decimalSum',
  'tx-4-fraction-distance-exit-v1-1':'distance',
  'tx-4-fraction-distance-exit-v1-2':'distance',
  'tx-4-read-decimal-point-exit-v1-1':'zoom',
  'tx-4-read-decimal-point-exit-v1-2':'zoom',
  'tx-4-compare-decimals-exit-v1-1':'mural',
  'tx-4-compare-decimals-exit-v1-2':'mural',
};
export const hasDecimalFigure=(id:string)=>Object.hasOwn(kinds,id);
const ink='#173860',blue='#185bb2',teal='#0d746b',warm='#ae4716';
const sequence=(n:number)=>Array.from({length:n},(_,i)=>i);
type Tag=[string,number];
// All coordinates use integer hundredths, including the magnified section.
function Scale({low,high,step,tags}:{low:number;high:number;step:number;tags:Tag[]}){
  const at=(n:number)=>38+(n-low)*524/(high-low);
  const divisions=(high-low)/step;
  return <>
    <path d="M38 81H562" stroke={ink} strokeWidth={3}/>
    {sequence(divisions+1).map(i=>{
      const n=low+i*step;
      const major=i===0||i===divisions||(divisions===20?i%5===0:divisions===24?i%4===0:false);
      return <g key={n}>
        <line x1={at(n)} x2={at(n)} y1={major?65:73} y2={major?97:89}
          stroke={ink} strokeWidth={major?3:2} data-quiz-tick={n}/>
        {major&&<text x={at(n)} y="128" fontSize="23" fontWeight={650}>{n/100}</text>}
      </g>;
    })}
    {tags.map(([name,n],i)=>{
      const highLabel=i>0&&at(n)-at(tags[i-1][1])<40;
      const offset=highLabel?13:tags[i+1]&&at(tags[i+1][1])-at(n)<40?-13:0;
      const col=[teal,blue,warm][i];
      return <g key={name} fill={col} data-quiz-point={name}>
        <path d={'M'+at(n)+' 74L'+(at(n)+offset)+' 48'} stroke={col} strokeWidth={2.6}/>
        <text x={at(n)+offset} y="39" fontWeight={750} fontSize="26">{name}</text>
        <circle cx={at(n)} cy="81" r="8.5" stroke="white" strokeWidth={2}/>
      </g>;
    })}
  </>;
}

function Hundred({count}:{count:number}){
  return <g data-quiz-grid={count}>{sequence(100).map(k=>
    <rect key={k} data-filled={k<count} x={k%10*13} y={Math.floor(k/10)*13}
      width="13" height="13" fill={k<count?teal:'#fbfdff'} stroke="#5279a0" strokeWidth=".95"/>
  )}</g>;
}

export function DecimalFigure({id,es}:{id:string;es:boolean}){
  const type=kinds[id];
  const t=(en:string,spanish:string)=>es?spanish:en;
  const picture=(label:string,w:number,h:number,g:ReactNode,maxWidth=540)=>
    <svg data-decimal-figure={id} className={css.figure} style={{maxWidth}} viewBox={'0 0 '+w+' '+h}
      role="img" aria-label={label} textAnchor="middle" fill={ink}>{g}</svg>;
  if(type==='coins'){
    const sets=[[25,25,10,10,5,5,1,1,1,1],[25,25,10,5,5,1,1,1,1],[10,10,10,10,10,5,5,5,5,5,1,1,1,1]];
    return picture(t('Three sets of coins. The labels show cents.','Tres grupos de monedas. Las etiquetas muestran centavos.'),
      492,231,<><text x="246" y="23" fontSize="18" fontWeight="700">{t('Cents per coin (¢)','Centavos por moneda (¢)')}</text>
      {sets.map((set,i)=><g key={i} transform={'translate(0 '+(32+i*66)+')'} data-coin-choice={i}>
        <rect x="2" y="0" width="488" height="61" rx="13" fill="#edf4fe"/>
        <text x="26" y="38" fontSize="23" fontWeight="750">{'ABC'[i]}</text>
        {set.map((n,k)=>{
          const x=53+30*k+15;
          return <g key={k} data-face-value={n}><circle cx={x} cy="30" r="14" fill={n===1?'#f6c9ac':'white'} stroke={n===1?'#893c1f':'#6b89a3'} strokeWidth={1.6}/>
            <text x={x} y="35.3" fontSize="15" fontWeight="700">{n}</text></g>;
        })}
      </g>)}</>,580);
  }
  if(type==='grid'||type==='fourths'){
    const grid=type==='grid';
    return picture(grid?t('One whole with five of one hundred squares shaded.','Un entero con cinco de cien cuadros sombreados.'):
      t('Three of four equal parts of a square are shaded.','Hay tres de cuatro partes iguales de un cuadrado sombreadas.'),
      210,145,<g transform="translate(40 7)">{grid?<Hundred count={5}/>:sequence(4).map(i=>
        <rect key={i} data-fourth={i} x={i%2*65} y={Math.floor(i/2)*65} width={65} height={65}
          stroke={ink} strokeWidth={1.7} fill={i<3?teal:'#f7fbff'}/>)}</g>,294);
  }
  if(type==='tenths')return picture(t('Seven shaded parts of a ten-part strip.','Se sombrean siete de diez partes de una tira.'),
    460,98,<>{sequence(10).map(i=><rect key={i} x={10+44*i} y={10} width={44} height={78} data-filled={i<7}
      fill={i<7?teal:'#f8fbff'} stroke={ink} strokeWidth="1.6"/>)}</>);
  if(type==='cards')return picture(t('Four decimal cards.','Cuatro tarjetas de números decimales.'),500,92,
    <>{['4.31','4.17','4.28','4.06'].map((number,i)=><g key={number} transform={'translate('+(i*124+6)+' 10)'}>
      <rect width={115} height={70} rx={12} fill="#ebf4ff" stroke="#87abd8" strokeWidth={1.6}/>
      <text data-number-card={number} x={57.5} y="45" fontSize={30} fontWeight="710">{number}</text>
    </g>)}</>);
  if(type==='mural')return picture(t('Three equal grids, in the order given.','Tres cuadrículas iguales, en el orden dado.'),480,180,
    <>{[40,37,43].map((count,i)=><g key={count} transform={'translate('+(i*160+15)+' 5)'}>
      <Hundred count={count}/><text x={65} y={162} fontSize={23} fontWeight="700">{count/100}</text>
    </g>)}</>);
  if(type==='wholeSum'||type==='decimalSum'){
    const whole=type==='wholeSum',a=whole?'5,143':'98.77',b=whole?'3,892':'7.15';
    return picture(a+t(' plus ',' más ')+b,280,142,
      <g fontSize={36} fontFamily="ui-monospace, monospace" fontWeight={700} textAnchor="end">
        <text data-addend="1" x={214} y={44}>{a}</text><text x="75" y="91">+</text>
        <text data-addend="2" x={214} y={91}>{b}</text>
        <path d="M53 105H220" stroke={blue} strokeWidth="3"/>
        <text x="152" y="136" fontSize={25} fill={teal}>?</text>
      </g>,310);
  }
  const scale=(lo:number,hi:number,step:number,labels:Tag[],description:string)=>
    picture(description,600,148,<Scale low={lo} high={hi} step={step} tags={labels}/>,648);
  if(type==='rst')return scale(380,500,5,[['R',390],['S',480],['T',485]],
    t('From 3.8 to 5. Each small step is 0.05. R, S and T are at steps 2, 20 and 21.',
      'De 3.8 a 5. Cada paso pequeño vale 0.05. R, S y T están en los pasos 2, 20 y 21.'));
  if(type==='wxy')return scale(0,200,10,[['W',40],['X',60],['Y',140]],
    t('Twenty equal steps from 0 to 2. W, X and Y are at steps 4, 6 and 14.',
      'Veinte pasos iguales de 0 a 2. W, X y Y están en los pasos 4, 6 y 14.'));
  if(type==='t')return scale(0,200,10,[['T',120]],t('Twenty equal steps from 0 to 2. T is at step 12.','Veinte pasos iguales de 0 a 2. T está en el paso 12.'));
  if(type==='k')return scale(500,700,10,[['K',590]],t('Twenty equal steps from 5 to 7. K is at step 9.','Veinte pasos iguales de 5 a 7. K está en el paso 9.'));
  if(type==='zoom')return scale(120,130,1,[['P',127]],t('Ten equal steps from 1.2 to 1.3. P is at step 7.','Diez pasos iguales de 1.2 a 1.3. P está en el paso 7.'));
  return scale(60,70,1,[['A',60],['B',65]],t('Zoom from 0.6 to 0.7. A is at the left end and B halfway across.',
    'Ampliación de 0.6 a 0.7. A está a la izquierda y B a la mitad.'));
}

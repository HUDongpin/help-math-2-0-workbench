import type {ReactNode} from 'react';
import css from './question-figure.module.css';

// IDs are fixed bank positions or versioned local questions. Keep the
// diagrams available in both My Lesson and the teacher's read-only copy.
const pictures:Record<string,string>={
  'g03-l05-placement-061-q004':'six',
  'g03-l05-placement-061-q005':'third',
  'g03-l05-placement-061-q022':'sum',
  'g03-l05-placement-061-q003':'circle',
  'shared-nms002-l02-p064-q003':'rotated',
  'g05-l04-placement-053-q005':'point-p',
  'g03-l05-placement-061-q028':'point-k',
  'shared-nms002-l02-p064-q004':'point-a',
  'g03-l05-placement-061-q010':'squares',
  'g03-l05-placement-061-q009':'circles',
  'g03-l05-placement-061-q012':'shortest',
  'g03-l05-placement-061-q014':'longest',
  'tx-3-unit-fractions-warmup-v1-1':'uneven',
  'tx-3-fraction-sharing-warmup-v1-1':'tortillas',
  'tx-3-compose-fractions-warmup-v1-1':'quarters',
  'tx-3-fraction-distance-warmup-v1-1':'distance',
  'tx-3-equal-area-shares-warmup-v1-1':'diagonal',
  'tx-3-equivalent-fractions-warmup-v1-1':'sixths',
  'tx-3-explain-equivalence-warmup-v1-1':'coincide',
  'tx-3-explain-equivalence-warmup-v1-2':'compare',
};
export const hasFractionFigure=(id:string)=>Object.hasOwn(pictures,id);
const ink='#173e6b', teal='#6dd6ba', gold='#ffcb6e', blue='#76b9ff', paper='#f6f9ff';
const outline={stroke:ink,strokeWidth:2.2,strokeLinejoin:'round' as const};
function strip(count:number,shaded:number,y:number,accent=teal,twoColors=false){
  const cell=312/count;
  return <g data-strip-size={count}>
    {Array.from({length:count},(_,i)=>
      <rect key={i} x={39+cell*i} y={y} width={cell} height={34} {...outline}
        data-shaded={i<shaded} fill={i>=shaded?paper:twoColors&&i===1?gold:accent}/>)}
  </g>;
}
function circle(x:number, count:number, shaded:number, turn=0, accent=teal){
  function point(i:number){
    const angle=2*Math.PI*i/count+turn-Math.PI/2;
    return (x+59*Math.cos(angle))+' '+(72+59*Math.sin(angle));
  }
  return <g data-circle-size={count}>
    {Array.from({length:count},(_,i)=>
      <path key={i} d={'M'+x+' 72 L'+point(i)+' A59 59 0 0 1 '+point(i+1)+' Z'} {...outline}
        fill={i<shaded?accent:paper} data-shaded={i<shaded}/>)}
  </g>;
}

export function FractionWarmup({id,es}:{id:string;es:boolean}){
  const t=(en:string,spanish:string)=>es?spanish:en;
  const kind=pictures[id];
  const diagram=(description:string,h:number,art:ReactNode)=>
    <svg role="img" className={css.diagram} data-fraction-warmup={id}
      viewBox={'0 0 390 '+h} aria-label={description}>{art}</svg>;
  if(kind==='six')return diagram(t('A circle in six equal slices. One is shaded.',
    'Un círculo en seis partes iguales. Una está sombreada.'),144,circle(195,6,1));
  if(kind==='circle'||kind==='rotated')return diagram(t('A circle with eight equal slices. Three neighboring slices are shaded.',
    'Un círculo con ocho partes iguales. Tres partes contiguas están sombreadas.'),144,
    kind==='circle'?circle(195,8,3):circle(195,8,3,Math.PI,blue));
  if(kind==='circles')return diagram(t('Two equal circles. Four of six slices are shaded on the left. The right circle has three equal slices with the same area shaded.',
    'Dos círculos iguales. A la izquierda se sombrean cuatro de seis partes. El de la derecha tiene tres partes iguales con la misma área sombreada.'),144,
    <>{circle(106,6,4)}{circle(284,3,2)}</>);
  if(kind==='tortillas')return diagram(t('Two tortillas of the same size, each cut into three equal pieces with one piece marked.',
    'Dos tortillas del mismo tamaño, cada una dividida en tres partes iguales con una parte marcada.'),144,
    <>{circle(106,3,1,0,gold)}{circle(284,3,1,0,gold)}</>);
  if(kind==='uneven')return diagram(t('One strip with four pieces. The first is shortest and the third is longest.',
    'Una tira de cuatro partes. La primera es la más corta y la tercera es la más larga.'),74,
    <>{[1,2,3,2].map((w,i)=><rect key={i} x={39+39*[0,1,3,6][i]} y={13} width={39*w} height={48}
      {...outline} fill={i%2?paper:gold}/>)}</>);
  if(kind==='third')return diagram(t('One of three equal parts is shaded.',
    'Una de tres partes iguales está sombreada.'),70,strip(3,1,18));
  if(kind==='sum')return diagram(t('A strip with three equal parts. The first two are colored and the last is blank.',
    'Una tira con tres partes iguales. Las primeras dos tienen color y la última está en blanco.'),70,strip(3,2,18,teal,true));
  if(kind==='quarters')return diagram(t('A strip split into four equal parts with three shaded.',
    'Una tira dividida en cuatro partes iguales con tres sombreadas.'),70,strip(4,3,18));
  if(kind==='squares')return diagram(t('Two identical squares. The left side is shaded in both. One has two parts and the other has four.',
    'Dos cuadrados idénticos con el lado izquierdo sombreado. Uno tiene dos partes y el otro cuatro.'),144,
    <>{[48,224].map((x,i)=><g key={x} transform={'translate('+x+' 13)'}>
      <rect width={118} height={118} fill={paper}/><rect width={59} height={118} fill={teal}/>
      <path d={'M0 0H118V118H0Z M59 0V118'+(i?' M0 59H118':'')} fill="none" {...outline}/>
    </g>)}</>);
  if(kind==='diagonal')return diagram(t('A line joins opposite corners of one rectangle.',
    'Una línea une dos esquinas opuestas de un rectángulo.'),132,
    <><rect x={84} y={13} width={222} height={106} {...outline} fill={paper}/>
      <path d="M84 13H306V119Z" {...outline} fill={blue}/></>);
  if(kind==='shortest'||kind==='longest'){
    const widths=kind==='shortest'?[3,6,4]:[2,3,4];
    return diagram(kind==='shortest'?t('Three equal strips cut into three, six and four parts. One part per strip is shaded.',
      'Tres tiras iguales divididas en tres, seis y cuatro partes. Se sombrea una parte en cada tira.'):
      t('Three equal strips cut into two, three and four parts. One part per strip is shaded.',
        'Tres tiras iguales divididas en dos, tres y cuatro partes. Se sombrea una parte en cada tira.'),161,
      <>{widths.map((n,i)=><g key={n}>{strip(n,1,12+i*51)}</g>)}</>);
  }
  if(kind==='sixths')return diagram(t('Equal strips. One of three parts is colored above. Six equal parts are blank below.',
    'Tiras iguales. Arriba se colorea una de tres partes. Abajo hay seis partes iguales sin color.'),116,
    <>{strip(3,1,12)}{strip(6,0,70)}</>);
  if(kind==='compare')return diagram(t('Two equal bars in eighths. Three parts are colored above, four below.',
    'Dos barras iguales divididas en octavos. Se colorean tres partes arriba y cuatro abajo.'),116,
    <>{strip(8,3,12)}{strip(8,4,70,blue)}</>);
  const marks:Record<string,[number,string,string,string]>={
    'point-p':[3,'P','P is between one fourth and one half.','P queda entre un cuarto y un medio.'],
    'point-k':[7,'K','K is one interval before one.','K está un intervalo antes del uno.'],
    'point-a':[1,'A','A is one interval after zero.','A está un intervalo después del cero.'],
    distance:[6,'3/4','Three fourths is marked.','Se marca tres cuartos.'],
    coincide:[2,'1/4','One fourth and two eighths share one mark.','Un cuarto y dos octavos comparten una marca.'],
  };
  const [at,label,en,spanish]=marks[kind];
  const x=35+40*at;
  return diagram(t('Eight equal spaces between zero and one. '+en,'Ocho espacios iguales entre cero y uno. '+spanish),112,
    <g data-fraction-index={at}>
      <path d="M35 54H355" stroke={ink} strokeWidth="3" />
      {Array.from({length:9},(_,i)=><line key={i} x1={35+i*40} x2={35+i*40} y1={42} y2={66}
        stroke={ink} strokeWidth={i===0||i===8?3:2}/>)}
      <text x={35} y={92}>0</text><text x={355} y={92}>1</text>
      {kind==='point-p'&&<><text x={115} y={92}>1/4</text><text x={195} y={92}>1/2</text></>}
      {kind==='point-k'&&<text x={275} y={92}>3/4</text>}
      <circle cx={x} cy={54} r={9} fill={gold} {...outline}/>
      <text x={x} y={29}>{label}</text>
      {kind==='coincide'&&<text x={x} y={92}>2/8</text>}
    </g>);
}

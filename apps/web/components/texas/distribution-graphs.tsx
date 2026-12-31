import data from './distribution-graphs.json';
import styles from './distribution-graphs.module.css';

type Props={locale:'en'|'es';variant:'lab'|'retest'};
const ticks=(n:number)=>Array.from({length:n},(_,i)=>i);
const ink='#193c69',teal='#087873',blue='#285eb9';

// Each graph in 6.13A represents a different data set. The text alternatives
// expose the same marks as the graphics, leaving the calculations to the reader.
export function DistributionGraphs({locale,variant}:Props) {
  const es=locale==='es';
  const {dot,stem,leaves,bars,box}=data[variant];
  const dots=ticks(dot.count).map(()=>dot.value).join(', ');
  const heights=bars.map(b=>es?`De ${b.from} a ${b.to}, altura ${b.height}.`:
    `${b.from} through ${b.to}, height ${b.height}.`).join(' ');
  const barWidth=196/bars.length;
  const [min,q1,median,q3,max]=box;
  // Both axes have one unit per tick. Label the quartiles on the scale
  // without labeling every tick on a small screen.
  const start=variant==='lab'?0:9, stride=variant==='lab'?3:2;
  const span=variant==='lab'?21:16;
  const x=(n:number)=>18+(n-start)*224/span;
  return <div className={styles.graphs} data-distributions={variant} lang={locale}>
    <figure>
      <figcaption>{es?'Diagrama de puntos':'Dot plot'}</figcaption>
      <svg viewBox="0 0 260 134" role="img" aria-label={es?
        `Un punto por dato. Valores de los puntos en la escala horizontal, ${dots}.`:
        `One dot per observation. Dot positions on the horizontal scale, ${dots}.`}>
        <path d="M10 105H250" stroke={ink} strokeWidth="2"/>
        {ticks(5).map(k=><g key={k} transform={`translate(${26+52*k} 105)`}>
          <path d="M0 0v5" stroke={ink} strokeWidth="2"/>
          <text y="23">{dot.value-2+k}</text>
        </g>)}
        {ticks(dot.count).map(k=><circle key={k} cx="130" cy={93-20*k} r="8" fill={teal}/>)}
      </svg>
    </figure>
    <figure>
      <figcaption>{es?'Diagrama de tallo y hojas':'Stem-and-leaf plot'}</figcaption>
      <svg viewBox="0 0 260 134" role="img" aria-label={es?
        `Tallo de decenas ${stem}. Hojas de unidades ${leaves.join(', ')}. Clave, tallo 4 y hoja 2 forman 42.`:
        `Tens stem ${stem}. Ones leaves ${leaves.join(', ')}. Key, stem 4 and leaf 2 represent 42.`}>
        <text x="58" y="27">{es?'Decenas':'Tens'}</text>
        <text x="176" y="27">{es?'Unidades':'Ones'}</text>
        <path d="M13 39H247M106 6V87" fill="none" stroke={ink} strokeWidth="2"/>
        <text x="58" y="73" fontSize="26">{stem}</text>
        {leaves.map((n,k)=><text key={k} x={136+k*40} y="73" fontSize="26" fill={teal}>{n}</text>)}
        <text x="130" y="119">{es?'Clave':'Key'}　4 | 2 = 42</text>
      </svg>
    </figure>
    <figure>
      <figcaption>{es?'Histograma':'Histogram'}</figcaption>
      <svg viewBox="0 0 260 202" role="img" aria-label={es?
        `Frecuencia en el eje vertical, de 0 a 10. ${heights}`:
        `Frequency on the vertical axis, from 0 to 10. ${heights}`}>
        <text transform="translate(18 95) rotate(-90)">{es?'Frecuencia':'Frequency'}</text>
        {ticks(11).map(k=><g key={k} transform={`translate(0 ${174-16*k})`}>
          <text x="42" y="5" fontSize="14" textAnchor="end">{k}</text>
          <path d="M46 0H250" stroke="#b5c7de"/>
        </g>)}
        {bars.map(({from,to,height},k)=><g key={from}>
          <rect x={52+k*barWidth} y={174-height*16} width={barWidth} height={height*16}
            stroke={ink} strokeWidth="2" fill={blue}/>
          <text x={52+(k+.5)*barWidth} y="195">{from}–{to}</text>
        </g>)}
        <path d="M52 6V174H253" fill="none" stroke={ink} strokeWidth="2"/>
      </svg>
    </figure>
    <figure>
      <figcaption>{es?'Diagrama de caja':'Box plot'}</figcaption>
      <svg viewBox="0 0 260 202" role="img" aria-label={es?
        `Mínimo ${min}. Borde izquierdo de la caja ${q1}. Mediana ${median}. Borde derecho de la caja ${q3}. Máximo ${max}.`:
        `Minimum ${min}. Left edge of the box ${q1}. Median ${median}. Right edge of the box ${q3}. Maximum ${max}.`}>
        <path d={`M${x(min)} 61v38m0 -19H${x(max)}m0 -19v38`} stroke={ink} strokeWidth="2.5" fill="none"/>
        <rect x={x(q1)} y="44" width={x(q3)-x(q1)} height="72" fill="#c9f0e8" stroke={teal} strokeWidth="3"/>
        <path d={`M${x(median)} 44v72`} stroke={ink} strokeWidth="4"/>
        {[q1,q3].map(n=><path key={n} d={`M${x(n)} 118V147`} stroke={teal} strokeWidth="2" strokeDasharray="4 3"/>)}
        <path d="M10 151H250" stroke={ink} strokeWidth="2"/>
        {ticks(span+1).map(k=><g key={k} transform={`translate(${x(start+k)} 151)`}>
          <path d={k%stride?'M0 -3v6':'M0 -6v12'} stroke={ink} strokeWidth={k%stride?1:2}/>
          {k%stride===0&&<text y="25">{start+k}</text>}
        </g>)}
      </svg>
    </figure>
  </div>;
}

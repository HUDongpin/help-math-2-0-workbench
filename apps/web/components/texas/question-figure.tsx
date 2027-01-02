'use client';

import {Eraser, Undo2} from 'lucide-react';
import {AnglesWarmup,hasAngleFigure} from './angles-warmup';
import {ProductsWarmup,hasProductFigure} from './products-warmup';
import {PatternFigure,hasPatternFigure} from './pattern-figures';
import {DecimalFigure,hasDecimalFigure} from './decimal-figures';
import {TimeDataFigure,hasTimeDataFigure} from './time-data-figures';
import {FractionWarmup,hasFractionFigure} from './fraction-warmup';
import {TriangularPyramidNet} from './triangular-pyramid-net';
import styles from './question-figure.module.css';

interface QuestionFigureProps {
  id: string;
  code: string;
  locale: 'en' | 'es';
  dots?: string[];
  onPlot?: (dots: string[]) => void;
}

const indexes = (n: number) => Array.from({length: n}, (_, i) => i);

function Rulers({es}: {es: boolean}) {
  return <svg viewBox="0 0 390 183" className={styles.diagram} role="img"
    aria-label={es ? 'Desde el cero, el largo llega a 8 cm y el ancho a 3 cm.' :
      'Starting at zero, the length reaches 8 cm and the width reaches 3 cm.'}>
    <rect x="72" y="17" width="288" height="108" rx="1" fill="#b1ebdc" stroke="#00796a" strokeWidth="2" />
    <g fill="#ffeab1" stroke="#b08638">
      <rect x="59" y="131" width="316" height="43" rx="5" />
      <rect x="14" y="5" width="52" height="132" rx="5" />
    </g>
    {indexes(9).map(i => <g key={i} transform={'translate(' + (72 + 36 * i) + ' 131)'}>
      <path d="M0 0V14" stroke="#71481b" strokeWidth="2" />
      {i < 8 && <path d="M9 0V5 M18 0V9 M27 0V5" stroke="#71481b" />}
      <text y="34">{i}</text>
    </g>)}
    {indexes(4).map(i => <g key={i} transform={'translate(66 ' + (17 + 36 * i) + ')'}>
      <path d="M0 0H-14" stroke="#71481b" strokeWidth="2" />
      {i < 3 && <path d="M0 9H-5 M0 18H-9 M0 27H-5" stroke="#71481b" />}
      <text x="-31" y="6">{i}</text>
    </g>)}
    <text x="39" y="163">cm</text>
  </svg>;
}

type Drawing = 'rectangle' | 'square' | 'garden' | 'rug' | 'centimeters';

function Rectangle({kind, es}: {kind: Drawing; es: boolean}) {
  const rug = kind === 'rug';
  const garden = kind === 'garden';
  const square = kind === 'square';
  const symbolic = square || kind === 'rectangle';
  const columns = square ? 3 : garden ? 9 : symbolic ? 7 : 12;
  const rows = garden || kind === 'rectangle' ? 4 : rug ? 6 : 3;
  const unit = Math.min(266 / columns, 138 / rows);
  const width = columns * unit;
  const height = rows * unit;
  const feet = es ? ' pies' : ' ft';
  const lengthLabel = symbolic ? (square ? 's' : 'l') : garden ? '9 m' : rug ? '12' + feet : '12 cm';
  const widthLabel = symbolic ? (square ? 's' : 'w') : garden ? '4 m' : rug ? '6' + feet : '3 cm';
  const name = square ? (es ? 'Cuadrado' : 'Square') : rug ? (es ? 'Alfombra' : 'Rug') :
    garden ? (es ? 'Jardín' : 'Garden') : (es ? 'Rectángulo' : 'Rectangle');
  return <svg className={styles.diagram} viewBox={'0 0 390 ' + (height + 58)}
    role="img" aria-label={name + ' · ' + lengthLabel + ' × ' + widthLabel}>
    <g transform={'translate(' + (195 - width / 2) + ' 44)'}>
      <rect width={width} height={height} fill={rug ? '#d9cdff' : garden ? '#cef1db' : '#dcecff'} />
      {(garden || symbolic) && <g stroke={garden ? '#599b70' : '#6798cd'}>
        {indexes(columns - 1).map(i => <line key={i} x1={unit * (i + 1)} x2={unit * (i + 1)} y2={height} />)}
        {indexes(rows - 1).map(i => <line key={i} y1={unit * (i + 1)} y2={unit * (i + 1)} x2={width} />)}
      </g>}
      {rug && <g stroke="#7558bd" fill="none">
        <rect x="8" y="8" width={width - 16} height={height - 16} strokeWidth="3" strokeDasharray="7 3" />
        <rect x="15" y="15" width={width - 30} height={height - 30} />
        {[.25, .5, .75].map(f => <g key={f} transform={'translate(' + (f * width) + ' ' + height / 2 + ')'}>
          <path d="M0 -37 L27 0 L0 37 L-27 0 Z" strokeWidth="3" fill="#fcf8ff" />
          <path d="M0 -19 L14 0 L0 19 L-14 0 Z" fill="#7958c1" />
        </g>)}
      </g>}
      <rect width={width} height={height} fill="none" stroke={rug ? '#593b99' : garden ? '#176447' : '#2a5caa'}
        strokeWidth="3" />
      <path d={'M0 -14V-5 M0 -10H' + width + ' M' + width + ' -14V-5 M-13 0H-4 M-9 0V' +
        height + ' M-13 ' + height + 'H-4'} stroke="#52688a" strokeWidth="1.5" />
      <g className={symbolic ? styles.variables : undefined}>
        <text x={width / 2} y="-19">{lengthLabel}</text>
        <text x={width + 31} y={height / 2 + 6}>{widthLabel}</text>
      </g>
    </g>
  </svg>;
}

// The first historical chart has exact values. The second identifies
// intervals only, so its marks fill entire bands without a point estimate.
const lifeYears = [
  ['Canada', 'Canadá', 73, 80],
  ['China', 'China', 68, 72],
  ['Ethiopia', 'Etiopía', 50, 53],
  ['France', 'Francia', 74, 82],
  ['Germany', 'Alemania', 73, 79],
] as const;

const intervals = [
  ['Italy', 'Italia', 80],
  ['Russia', 'Rusia', 70],
] as const;

function LifeChart({es, bands}: {es: boolean; bands: boolean}) {
  const series = [es ? 'Hombres' : 'Men', es ? 'Mujeres' : 'Women'];
  return <figure className={styles.chart}>
    <figcaption>
      <strong>{es ? 'Esperanza de vida · años' : 'Life expectancy · years'}</strong>
      <span className={styles.legend}>
        {bands ? <span><i className={styles.women} />{series[1]} · {es?'x en años':'x in years'}</span>
          : series.map((s, i) => <span key={s}><i className={i ? styles.women : styles.men} />{s}</span>)}
      </span>
    </figcaption>
    {bands ? <>
      <div className={styles.axis}>
        {[70, 80, 90].map(n => <span key={n}>{n}</span>)}
      </div>
      {intervals.map(([en, spanish, low]) => <div className={styles.chartRow} key={en}>
        <strong>{es ? spanish : en}</strong>
        <div className={styles.intervals}>
          <span className={styles.women} style={{gridColumn: low === 70 ? 1 : 2}}>
            {low} &lt; x &lt; {low + 10}
          </span>
        </div>
      </div>)}
    </> : <>
      {lifeYears.map(([en, spanish, men, women]) => <div className={styles.chartRow} key={en}>
        <strong>{es ? spanish : en}</strong>
        <div className={styles.series}>
          {[men, women].map((year, i) => <div className={styles.bar} key={year}>
            <i className={i ? styles.women : styles.men} style={{width: year + '%'}} />
            <span className={styles.reader}>{series[i]} </span>{year}
          </div>)}
        </div>
      </div>)}
      <div className={styles.axis}>{[0, 25, 50, 75, 100].map(n => <span key={n}>{n}</span>)}</div>
    </>}
  </figure>;
}

const bookColors = ['#1864c2', '#7247b6', '#007b69'];

function DotSketch({es, books, marks, onPlot}: {
  es: boolean; books: boolean; marks:string[]; onPlot?:(next:string[])=>void;
}) {
  // Each tap creates one observation. Derive every mark from the learner's
  // sketch, with no answer key, scoring side effects or required interaction.
  const groups = books ? ['books'] : ['A', 'B'];
  const values = indexes(books ? 3 : 8).map(i => i + 1);
  const counts = (group: string, value: number) => marks.filter(mark => mark === group + '-' + value).length;
  const undo = es ? 'Deshacer el último punto' : 'Undo last dot';
  const clear = es ? 'Borrar todos los puntos' : 'Clear all dots';
  const first = counts('books', 1);
  const second = first + counts('books', 2);
  // The sample is always twelve readers. Keep unplotted readers visible
  // in gray so adding a second category never rescales the first sector.
  const portion = (quantity: number) => (100 * quantity / 12) + '%';
  const circle = 'conic-gradient(' + bookColors[0] + ' 0 ' + portion(first) + ', ' +
    bookColors[1] + ' 0 ' + portion(second) + ', ' + bookColors[2] + ' 0 ' + portion(marks.length) +
    ', #e0e9f6 0 100%)';
  return <div className={styles.sketch} data-plot-total={marks.length}>
    {onPlot ? <div className={styles.tools}>
      <span>{es ? 'Boceto opcional · toca un valor para añadir un punto.' :
        'Optional sketch · tap a value to add a dot.'}</span>
      <button type="button" aria-label={undo} title={undo} data-plot-action="undo"
        disabled={!marks.length} onClick={() => onPlot(marks.slice(0, -1))}>
        <Undo2 size={18} aria-hidden="true" />
      </button>
      <button type="button" aria-label={clear} title={clear} data-plot-action="clear"
        disabled={!marks.length} onClick={() => onPlot([])}>
        <Eraser size={18} aria-hidden="true" />
      </button>
    </div> : <strong>{es ? 'Gráfica guardada' : 'Saved plot'}</strong>}
    <div className={books ? styles.books : styles.times}>
      {groups.map(group => {
        const full = marks.filter(mark => mark.startsWith(group + '-')).length >= (books ? 12 : 8);
        const label = books ? (es ? 'Libros' : 'Books') : group + ' · min';
        return <div key={group} className={styles.dotRow} role="group" aria-label={label}>
          {!books && <strong>{group}</strong>}
          {values.map(value => {
            const key = group + '-' + value;
            const n = counts(group, value);
            const fill = books ? bookColors[value - 1] : group === 'A' ? '#1864c2' : '#7247b6';
            return <button key={value} type="button" data-plot-dot={key} data-count={n}
              aria-label={label + ' · ' + value + ' · ' + n + (es ? ' puntos' : ' dots')}
              disabled={full || !onPlot} onClick={() => onPlot?.([...marks, key])}>
              <span className={styles.stack} aria-hidden="true">
                {indexes(n).map(i => <i key={i} style={{background: fill}} />)}
              </span>
              <span className={styles.tick}>{value}</span>
            </button>;
          })}
        </div>;
      })}
      {books && <div className={styles.otherViews} aria-hidden="true">
        <div className={styles.bars}>
          {values.map(v => <div key={v} style={{height: counts('books', v) / 12 * 100 + '%',
            backgroundColor: bookColors[v - 1]}} />)}
        </div>
        <span data-plot-circle className={styles.circle} style={{background: circle}} />
      </div>}
    </div>
    <div className={styles.plotLabel} aria-live="polite">
      {books ? (es ? 'Libros por lector' : 'Books per reader') : (es ? 'Espera en minutos' : 'Wait in minutes')}
      {' · '}{marks.length}/{books?12:16} {es ? 'puntos' : 'dots'}
      {books && marks.length < 12 && (es ? ' · Gris = lectores por añadir' : ' · Gray = readers to add')}
    </div>
  </div>;
}

// Redraw only the geometry needed for a question. Lengths, counts and
// outlines come from the indicated bank slot. The labels match the choices.
function WarmupDiagram({id,es}: {id:string;es:boolean}) {
  const t=(en:string,spanish:string)=>es?spanish:en;
  const outline={stroke:'#235a94',strokeWidth:2.7,strokeLinejoin:'round' as const};
  const blue='#dcecff',green='#cbf0e5',gold='#ffe5ac';
  const drawing=(name:string,height:number,content:React.ReactNode)=>
    <svg className={styles.diagram} viewBox={'0 0 390 '+height} role="img" aria-label={name}>
      {content}
    </svg>;
  if(id==='g03-l09-placement-092-q005'){
    return drawing(t('Cylinder, flat cross, cube','Cilindro, cruz plana y cubo'),130,<>
      <g {...outline} fill={blue}>
        <path d="M24 28v66a40 14 0 0 0 80 0V28Z"/><ellipse cx="64" cy="28" rx="40" ry="14" fill="#eef6ff"/>
        <path d="M152 32h86v16h15v32h-15v16h-86V80h-15V48h15Z" fill={green}/>
        <path d="M288 42l31-23h62v63l-31 23h-62Z" fill={gold}/>
        <path d="M288 42h62l31-23M350 42v63" fill="none"/>
      </g>
      {[64,195,329].map((x,i)=><text key={x} x={x} y="127">{'ABC'[i]}</text>)}
    </>);
  }
  if(id==='g03-l09-placement-092-q020'){
    // The arc of this semicircle has the same length as the base circumference.
    return drawing(t('A semicircular sector and a circle','Un sector semicircular y un círculo'),137,
      <g {...outline}><path d="M123 15H20a103 103 0 0 0 206 0Z" fill={blue}/>
        <path d="M123 15v103" strokeDasharray="4 5" stroke="#638ca7"/>
        <circle cx="318" cy="67" r="51.5" fill={green}/></g>);
  }
  if(id==='g03-l09-placement-092-q007'){
    return drawing(t('Trapezoid, rectangle and square','Trapecio, rectángulo y cuadrado'),128,<>
      <g {...outline}><path d="M11 91l22-70h58l22 70Z" fill={gold}/>
        <rect x="145" y="21" width="103" height="70" fill={blue}/><rect x="291" y="14" width="77" height="77" fill={green}/></g>
      {[62,196,330].map((x,i)=><text key={x} x={x} y="119">{'ABC'[i]}</text>)}
    </>);
  }
  if(id==='g04-l10-placement-045-q014'||id==='g04-l10-placement-045-q019'){
    const split=id.endsWith('019');
    return drawing(t('An L with sides of 2, 2, 4, 4, 6 and 6 feet','Una figura en ele con lados de 2, 2, 4, 4, 6 y 6 pies'),216,<>
      <path d="M114 28h54v54h108v108H114Z" {...outline} fill={blue}/>
      {split && <><rect x="116" y="30" width="50" height="51" fill={green}/>
        <path d="M114 82h54" stroke="#006b5f" strokeWidth="3" strokeDasharray="6 4"/></>}
      {[[141,20,2],[200,53,2],[227,74,4],[309,143,4],[195,210,6],[80,116,6]].map(([x,y,n])=>
        <text key={x} x={x} y={y}>{n}{es?' pies':' ft'}</text>)}
    </>);
  }
  if(id==='g04-l10-placement-045-q015'){
    return drawing(t('Equilateral triangle with 6-inch sides','Triángulo equilátero con lados de 6 pulgadas'),187,<>
      <path d="M195 10 109 159H281Z" {...outline} fill={gold}/>
      {[[108,84],[282,84],[195,180]].map(([x,y])=><text key={x} x={x} y={y}>{t('6 in','6 pulg')}</text>)}
    </>);
  }
  if(id==='g04-l10-placement-045-q020'){
    return drawing(t('Two 4 cm by 4 cm squares','Dos cuadrados de 4 cm por 4 cm'),149,
      <>{[73,238].map((x,i)=><g key={x}>
        <rect x={x} y="27" width="110" height="110" fill={i?green:blue} {...outline}/>
        <text x={x+55} y="20">4 cm</text><text x={x-30} y="87">4 cm</text>
      </g>)}</>);
  }
  if(id==='g04-l10-placement-045-q021'){
    return drawing(t('4 rows of 8 one-centimeter squares','4 filas de 8 cuadrados de un centímetro de lado'),161,<>
      {indexes(32).map(i=><rect key={i} x={72+31*(i%8)} y={26+31*Math.floor(i/8)} width="31" height="31"
        stroke="#235a94" strokeWidth="1.5" fill={Math.floor(i/8)%2?blue:green}/>)}
      <text x="196" y="19">8 cm</text><text x="37" y="94">4 cm</text>
    </>);
  }
  const eight=id.endsWith('013'),n=eight?8:14,cell=eight?22:21;
  return drawing(eight?t('8 dots in one row and in two rows','8 puntos en una fila y en dos filas'):
    t('14 tiles in one row and in two rows','14 piezas en una fila y en dos filas'),114,
    <>{[n,n/2].map((cols,row)=><g key={cols} transform={'translate('+(195-cell*cols/2)+' '+(row?63:12)+')'}>
      {indexes(n).map(i=>eight?<circle key={i} cx={(i%cols+.5)*cell} cy={(Math.floor(i/cols)+.5)*cell} r="8" fill={row?'#037564':'#225bba'}/>:
        <rect key={i} x={(i%cols)*cell} y={Math.floor(i/cols)*cell} width="20" height="20" rx="2" stroke="#235a94" fill={row?green:blue}/>)}
    </g>)}</>);
}

export function QuestionFigure({id, code, locale, dots=[], onPlot}: QuestionFigureProps) {
  if(id==='tx-7-net-surface-area-warmup-v1-2') return <TriangularPyramidNet locale={locale}/>;
  const es = locale === 'es';
  let figure;
  if (hasPatternFigure(id)){
    figure = <PatternFigure id={id} es={es}/>;
  } else if (hasDecimalFigure(id)){
    figure = <DecimalFigure id={id} es={es}/>;
  } else if (hasTimeDataFigure(id)){
    figure = <TimeDataFigure id={id} es={es}/>;
  } else if (hasFractionFigure(id)){
    figure = <FractionWarmup id={id} es={es}/>;
  } else if (hasAngleFigure(id)){
    figure = <AnglesWarmup id={id} es={es}/>;
  } else if(hasProductFigure(id)){
    figure = <ProductsWarmup id={id} es={es}/>;
  } else if (/^(g03-l09-placement-092-q0(05|07|20)|g04-l10-placement-045-q0(14|15|19|20|21)|g03-l03-placement-062-q01[34])$/.test(id)){
    figure = <WarmupDiagram id={id} es={es}/>;
  } else if (code === '4.5D' && id === 'g04-l10-placement-045-q001') {
    figure = <Rulers es={es} />;
  } else if (code === '4.5D' && id === 'g04-l10-placement-045-q004') {
    figure = <Rectangle es={es} kind="rug" />;
  } else if (code === '4.5C' && /^g04-l10-placement-045-q00[89]$/.test(id)) {
    figure = <Rectangle es={es} kind="centimeters" />;
  } else if (code === '7.6G' && (id === 'shared-dat001-l02-p053-q010' || id === 'shared-dat001-l04-p039-q015')) {
    figure = <LifeChart es={es} bands={id.endsWith('q015')} />;
  } else if (code === '4.5C' && /^tx-4-rectangle-formulas-exit-v1-[123]$/.test(id)) {
    figure = <Rectangle es={es} kind={id.endsWith('-3') ? 'square' : 'rectangle'} />;
  } else if (code === '4.5D' && /^tx-4-rectangle-problems-exit-v1-[123]$/.test(id)) {
    figure = <Rectangle es={es} kind="garden" />;
  } else if (code === '7.6G' && /^tx-7-part-whole-data-exit-v1-[1-4]$/.test(id)) {
    figure = <DotSketch key={code} es={es} books marks={dots} onPlot={onPlot} />;
  } else if (code === '7.12A' && /^tx-7-compare-distributions-exit-v1-[1-4]$/.test(id)) {
    figure = <DotSketch key={code} es={es} books={false} marks={dots} onPlot={onPlot} />;
  } else {
    return null;
  }
  return <div data-question-figure={id} className={styles.figure} lang={locale}>{figure}</div>;
}

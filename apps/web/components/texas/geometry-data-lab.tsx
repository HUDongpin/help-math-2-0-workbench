'use client';

import {useState} from 'react';
import {Check, Minus, Plus} from 'lucide-react';

import styles from './geometry-data-lab.module.css';

type LabProps = {
  code: string;
  locale: 'en' | 'es';
  beat: number;
  onExplore: () => void;
};

type SceneProps = {
  es: boolean;
  beat: number;
  complete: boolean;
  solve: () => void;
};

const indexes = (count: number) => Array.from({length: count}, (_, i) => i);

function Feedback({complete, message}: {complete: boolean; message: string}) {
  return <div className={styles.feedback} data-success={complete} role="status">
    {complete && <Check size={18} strokeWidth={3} aria-hidden="true" />}
    {message}
  </div>;
}

type Option = [id: string, label: string, feedback: string];

function Choices({task, options, answer, complete, solve}: SceneProps & {
  task: string;
  options: Option[];
  answer: string;
}) {
  const [selected, setSelected] = useState('');
  return <div className={styles.exercise}>
    <div className={styles.task}>{task}</div>
    <div className={styles.options} role="group" aria-label={task}>
      {options.map(([id, label]) => <button
        type="button"
        key={id}
        data-lab-choice={id}
        aria-pressed={selected === id}
        disabled={complete}
        onClick={() => {
          setSelected(id);
          if (id === answer) solve();
        }}
      >{label}</button>)}
    </div>
    <Feedback complete={complete} message={options.find(([id]) => id === selected)?.[2] ?? ''} />
  </div>;
}

// G4 L10 P018 and P023 share a 6 cm × 3 cm rectangle. The numerical
// values coincide, so keep each unit visible while changing the model.
function Formulas({es, beat, complete, solve}: SceneProps) {
  const [side, setSide] = useState(3);
  if (beat < 2) {
    const area = beat === 1;
    return <div className={styles.split}>
      <svg className={styles.shape} viewBox="0 0 360 206" role="img"
        aria-label={es ? 'Rectángulo de 6 por 3 centímetros' : 'Rectangle measuring 6 by 3 centimeters'}>
        <rect x="60" y="43" width="240" height="120" fill="#f0ebff" />
        {area && indexes(18).map((i) => <g className={styles.cell} key={i}
          style={{animationDelay: i * 55 + 'ms'}}>
          <rect x={60 + i % 6 * 40} y={43 + Math.floor(i / 6) * 40} width="40" height="40"
            fill={i < 6 || i >= 12 ? '#acf0d8' : '#d7f9ea'} stroke="#367d79" />
          <text x={80 + i % 6 * 40} y={69 + Math.floor(i / 6) * 40}>{i + 1}</text>
        </g>)}
        <path className={styles.trace} d="M60 43H300V163H60Z" pathLength="1"
          stroke={area ? '#087c73' : '#345cce'} />
        <text x="180" y="28">6 cm</text>
        <text x="330" y="109">3 cm</text>
        {!area && <><text x="180" y="190">6 cm</text><text x="30" y="109">3 cm</text></>}
      </svg>
      <div className={styles.math} key={beat}>
        <span>{area ? (es ? 'Área' : 'Area') : (es ? 'Perímetro' : 'Perimeter')}</span>
        <strong>{area ? 'A = ℓ × w' : 'P = 2ℓ + 2w'}</strong>
        <span>{area ? '6 × 3' : '6 + 3 + 6 + 3'}</span>
        <b>{area ? '18 cm²' : '18 cm'}</b>
        <small>{es ? 'ℓ = largo · w = ancho' : 'ℓ = length · w = width'}</small>
      </div>
    </div>;
  }

  // P036. Each move changes all four sides together, one peg at a time.
  const change = (step: number) => {
    const next = side + step;
    if (complete || next < 1 || next > 4) return;
    setSide(next);
    if (4 * next === 8) solve();
  };
  return <>
    <div className={styles.split}>
      <svg className={styles.board} viewBox="0 0 280 238" role="img"
        aria-label={es ? 'Cuadrado de lado ' + side + ' en un geoplano' : 'Square of side ' + side + ' on a geoboard'}>
        <rect x="25" y="4" width="230" height="230" rx="18" fill="#e6efff" />
        <rect className={styles.band} x="56" y="35" width={42 * side} height={42 * side}
          fill="#a2ead4" stroke="#2267cf" strokeWidth="6" strokeLinejoin="round" />
        {indexes(25).map((i) => <circle key={i} cx={56 + 42 * (i % 5)} cy={35 + 42 * Math.floor(i / 5)}
          r="4.5" fill="#244c80" stroke="white" strokeWidth="1.8" />)}
        <text x={56 + 21 * side} y="24">{side}</text>
        <text x="39" y={41 + 21 * side}>{side}</text>
      </svg>
      <div className={styles.math}>
        <span>{es ? 'Meta · perímetro de 8' : 'Goal · perimeter of 8'}</span>
        <strong>P = 4s</strong>
        <div className={styles.stepper}>
          <button type="button" data-lab-action="smaller" disabled={complete || side === 1}
            aria-label={es ? 'Reducir el lado' : 'Shorten the side'} onClick={() => change(-1)}>
            <Minus aria-hidden="true" size={20} />
          </button>
          <span>{es ? 'Lado' : 'Side'} {side}</span>
          <button type="button" data-lab-action="larger" disabled={complete || side === 4}
            aria-label={es ? 'Aumentar el lado' : 'Lengthen the side'} onClick={() => change(1)}>
            <Plus aria-hidden="true" size={20} />
          </button>
        </div>
        <b aria-live="polite">4 × {side} = {4 * side}</b>
      </div>
    </div>
    <Feedback complete={complete} message={complete
      ? (es ? 'Cuatro lados de 2 unidades dan un perímetro de 8 unidades.' : 'Four sides of 2 units give a perimeter of 8 units.')
      : (es ? 'Cambia el lado con − o + para llegar a 8 unidades.' : 'Use − or + to change the side and reach 8 units.')} />
  </>;
}

// P033 / P034. Use the same ruler spacing on both axes, with the zero
// aligned to the rectangle. The practice dimensions differ from the quiz.
function Measurement({es, beat, complete, solve}: SceneProps) {
  const [perimeter, setPerimeter] = useState('');
  const [area, setArea] = useState('');
  const [message, setMessage] = useState('');
  const perimeterLabel = es ? 'Perímetro' : 'Perimeter';
  const areaLabel = es ? 'Área' : 'Area';
  return <>
    <div className={styles.split}>
      <svg className={styles.shape} viewBox="0 0 354 237" role="img"
        aria-label={es ? 'La regla marca 7 cm de largo y 5 cm de ancho.' : 'The rulers show 7 cm long and 5 cm wide.'}>
        <rect x="68" y="22" width="224" height="160" fill="#dcd6ff" />
        {beat > 0 && indexes(35).map((i) => <rect className={styles.cell} key={i}
          x={68 + i % 7 * 32} y={22 + Math.floor(i / 7) * 32} width="32" height="32"
          fill={i % 2 ? '#d3f9ee' : '#a9e9d8'} stroke="#538e91" style={{animationDelay: i * 28 + 'ms'}} />)}
        <path className={styles.trace} d="M68 22H292V182H68Z" pathLength="1" stroke="#385ec2" />
        <g className={styles.ruler}>
          <rect x="57" y="187" width="288" height="42" rx="5" />
          {indexes(9).map(i => <g key={i}>
            <path d={'M' + (68 + i * 32) + ' 187v12'} />
            {i < 8 && <path d={'M' + (84 + i * 32) + ' 187v6'} />}
            <text x={68 + i * 32} y="219">{i}</text>
          </g>)}
          <rect x="12" y="12" width="50" height="178" rx="5" />
          {indexes(6).map(i => <g key={i}>
            <path d={'M62 ' + (22 + i * 32) + 'h-12'} />
            {i < 5 && <path d={'M62 ' + (38 + i * 32) + 'h-6'} />}
            <text x="33" y={28 + i * 32}>{i}</text>
          </g>)}
          <text x="315" y="170">cm</text>
        </g>
      </svg>
      <div className={styles.math} key={beat}>
        <span>{beat ? perimeterLabel : (es ? 'Largo' : 'Length')}</span>
        <strong>{beat ? '2 × (7 + 5)' : '7 cm'}</strong>
        <span>{beat ? areaLabel : (es ? 'Ancho' : 'Width')}</span>
        <strong>{beat ? '7 × 5' : '5 cm'}</strong>
      </div>
    </div>
    {beat === 2 && <form className={styles.exercise} onSubmit={event => {
      event.preventDefault();
      if (complete) return;
      if (Number(perimeter) !== 24) {
        setMessage(es ? 'Para el perímetro, suma los cuatro lados.' : 'For perimeter, add all four sides.');
      } else if (Number(area) !== 35) {
        setMessage(es ? 'El perímetro está bien. Para el área, cuenta 5 filas de 7 cuadros.' :
          'Your perimeter is right. For area, count 5 rows of 7 squares.');
      } else {
        setMessage(es ? '24 cm alrededor y 35 cm² de superficie.' : '24 cm around the edge and 35 cm² of surface.');
        solve();
      }
    }}>
      <div className={styles.fields}>
        <label>{perimeterLabel}
          <span><input data-lab-input="perimeter" inputMode="numeric" required maxLength={3}
            value={perimeter} disabled={complete} onChange={e => {
              setPerimeter(e.target.value);
              setMessage('');
            }} /> cm</span>
        </label>
        <label>{areaLabel}
          <span><input data-lab-input="area" inputMode="numeric" required maxLength={3}
            value={area} disabled={complete} onChange={e => {
              setArea(e.target.value);
              setMessage('');
            }} /> cm²</span>
        </label>
        <button type="submit" data-lab-action="check" disabled={complete || !perimeter.trim() || !area.trim()}>
          {es ? 'Comprobar' : 'Check'}
        </button>
      </div>
      <Feedback complete={complete} message={message} />
    </form>}
  </>;
}

// Washington's football counts are the two groups in DAT001 L4 P016.
// The circle is the Texas extension, with all football votes as its whole.
function Sports(props: SceneProps) {
  const {es, beat} = props;
  const girls = es ? 'Chicas' : 'Girls';
  const boys = es ? 'Chicos' : 'Boys';
  return <>
    <div className={styles.split}>
      <div className={styles.comparison}>
        <strong>{es ? 'Fútbol americano' : 'Football'} · Washington</strong>
        <div className={styles.legend}><span>{girls}</span><b>175</b></div>
        <div className={styles.bar}><div style={{width: '50%'}} /></div>
        <div className={styles.legend}><span>{boys}</span><b>350</b></div>
        <div className={styles.bar}><div className={styles.purple} /></div>
        <div className={styles.scale}><span>0</span><span>175</span><span>350</span></div>
      </div>
      {beat === 0 ? <div className={styles.math}>
        <svg className={styles.ball} viewBox="0 0 150 110" aria-hidden="true">
          <g transform="rotate(-27 75 55)">
            <path d="M11 55Q27 17 75 17T139 55Q123 93 75 93T11 55Z" fill="#975237" stroke="#703e28" strokeWidth="3" />
            <path d="M11 55Q75 42 139 55" fill="none" stroke="#693927" strokeWidth="3" />
            <path d="M36 31V79M114 31V79" fill="none" stroke="#fcf5e7" strokeWidth="9" />
            <path d="M55 45H95M60 39V51M70 39V51M80 39V51M90 39V51" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" />
          </g>
        </svg>
        <strong>350 = 2 × 175</strong>
      </div> : <div className={styles.donutArea}>
        <svg viewBox="0 0 184 184" role="img" aria-label={es
          ? '525 votos en total, 175 de chicas y 350 de chicos.' : '525 votes in all, 175 from girls and 350 from boys.'}>
          <circle cx="92" cy="92" r="71" fill="none" stroke="#7151b4" strokeWidth="32" />
          <path className={styles.wedge} d="M92 21A71 71 0 0 1 153.488 127.5"
            stroke="#007c75" fill="none" strokeWidth="32" />
          {[0, 120].map(angle => <line key={angle} x1="92" x2="92" y1="4" y2="38"
            stroke="white" strokeWidth="3" transform={'rotate(' + angle + ' 92 92)'} />)}
          <text className={styles.vote} x="153" y="61">175</text>
          <text className={styles.vote} x="31" y="132">350</text>
          <text x="92" y="92" fontSize="33">525</text>
          <text x="92" y="114" fontSize="15">{es ? 'votos' : 'votes'}</text>
        </svg>
        <strong>175 + 350 = 525</strong>
      </div>}
    </div>
    {beat === 2 && <Choices {...props} task={es ? '¿Qué fracción de los 525 votos fue de chicas?' :
      'What fraction of the 525 votes came from girls?'} answer="third" options={[
      ['half', '1/2', es ? '175 es la mitad de 350. Compara 175 con los 525 votos.' :
        '175 is half of 350. Compare 175 with all 525 votes.'],
      ['third', '1/3', es ? '175 de 525 es un tercio. Las otras dos partes suman 350.' :
        '175 out of 525 is one third. The other two parts add up to 350.'],
      ['two-thirds', '2/3', es ? 'Dos tercios representan los 350 votos de los chicos. Busca la otra parte.' :
        'Two thirds represents the 350 votes from boys. Look at the other part.'],
    ]} />}
  </>;
}

// Extend DAT001 L3 P041 and L2 P015 with two practice classes. Draw the
// dot plot and box plot on one scale, using the same scores for both.
const classes = [
  {name: 'A', scores: [0, 1, 2, 3, 3, 4, 7, 10], ink: '#6950a7', fill: '#e1d8ff'},
  {name: 'B', scores: [2, 3, 3, 4, 4, 5, 5, 6], ink: '#06756e', fill: '#adebdc'},
];

function Scores(props: SceneProps) {
  const {es, beat} = props;
  const label = es ? 'Clase' : 'Class';
  const x = (value: number) => 24 + value * 31;
  return <>
    <div className={styles.chartTitle}>{es ? 'Calificaciones sobre 10' : 'Test scores out of 10'}</div>
    <div className={styles.plots}>
      {classes.map(({name, scores, ink, fill}) => {
        const [min, s1, s2, s3, s4, s5, s6, max] = scores;
        const median = (s3 + s4) / 2;
        const q1 = (s1 + s2) / 2;
        const q3 = (s5 + s6) / 2;
        return <div className={styles.plot} key={name}>
          <strong style={{color: ink}}>{label} {name}</strong>
          <svg viewBox="0 0 358 126" role="img" aria-label={label + ' ' + name + ' · ' + scores.join(', ')}>
            {indexes(11).map(n => <g key={n}>
              <path d={'M' + x(n) + ' 10V99'} stroke="#dbe4f0" strokeDasharray="3 3" />
              <text x={x(n)} y="117">{n}</text>
            </g>)}
            <path d="M24 96H334" stroke="#7790ae" strokeWidth="2" />
            {scores.map((score, i) => <circle key={i} className={styles.cell} cx={x(score)}
              cy={83 - (i - scores.indexOf(score)) * 18} r="7.5" fill={ink} style={{animationDelay: i * 75 + 'ms'}} />)}
            {beat > 0 && <g className={styles.appear} stroke={ink} strokeWidth="2.5">
              <path d={'M' + x(min) + ' 25H' + x(max) + ' M' + x(min) + ' 16v18 M' + x(max) + ' 16v18'} />
              <rect x={x(q1)} y="11" width={x(q3) - x(q1)} height="28" fill={fill} rx="3" />
              <line x1={x(median)} x2={x(median)} y1="11" y2="39" strokeWidth="4" />
            </g>}
          </svg>
          {beat > 0 && <div className={styles.plotReadout}>
            <span>{es ? 'Mediana' : 'Median'} <b>{median}</b></span>
            <span>{es ? 'Rango' : 'Range'} <b>{max - min}</b></span>
          </div>}
        </div>;
      })}
    </div>
    {beat === 2 && <Choices {...props} task={es ? '¿Qué clase tiene mayor mediana y menor rango?' :
      'Which class has a higher median and a smaller range?'} answer="class-b" options={[
      ['class-a', label + ' A', es ? 'A llega a 10, pero su mediana es 3. Revisa el centro de cada grupo.' :
        'A reaches 10, but its median is 3. Compare the centers of the two groups.'],
      ['class-b', label + ' B', es ? 'B es simétrica, con mediana 4 y rango 4. A tiene una cola larga hacia la derecha.' :
        'B is symmetric, with median 4 and range 4. A has a long right tail.'],
      ['neither', es ? 'Ninguna' : 'Neither', es ? 'Compara primero las medianas y después los rangos.' :
        'Compare the two medians first. Then compare the ranges.'],
    ]} />}
  </>;
}

function SampleGrid({count, total, color}: {count: number; total: number; color: string}) {
  return <div className={styles.grid} aria-hidden="true">
    {indexes(total).map(i => <span key={i} className={styles.cell}
      style={{backgroundColor: i < count ? color : 'transparent', animationDelay: i * 19 + 'ms'}} />)}
  </div>;
}

// Bright Valley and movie preferences come from DAT001 L4 P027. The
// sample and population sizes use the scaling activity from L1 P006.
function Movies(props: SceneProps) {
  const {beat, es} = props;
  return <>
    <div className={styles.split}>
      <div className={styles.sample}>
        <strong>Bright Valley · {es ? 'Cine' : 'Movies'}</strong>
        <SampleGrid total={50} count={15} color="#007c75" />
        <span>{es ? '15 de 50 eligieron dibujos animados' : '15 of 50 chose cartoons'}</span>
      </div>
      <div className={styles.math} key={beat}>
        <span>{es ? 'Escuela completa' : 'Whole school'}</span>
        <strong>{es ? '1,000 estudiantes' : '1,000 students'}</strong>
        {beat > 0 && <>
          <span>15 / 50 = 30%</span>
          <b>30% × 1,000 = 300</b>
          <small>{es ? 'Estimación de quienes prefieren dibujos animados' : 'Estimated number who prefer cartoons'}</small>
        </>}
      </div>
    </div>
    {beat === 2 && <Choices {...props} answer="school"
      task={es ? '¿A quiénes representa la muestra aleatoria?' : 'Who does this random sample represent?'} options={[
        ['state', es ? 'Estudiantes de todo el estado' : 'Students across the state',
          es ? 'Solo se eligió a estudiantes de una escuela.' : 'Only students at one school could be selected.'],
        ['fans', es ? 'Solo fans de dibujos animados' : 'Only cartoon fans',
          es ? 'Podían participar estudiantes con cualquier preferencia.' : 'Students with any movie preference could be chosen.'],
        ['school', es ? 'Estudiantes de Bright Valley' : 'Bright Valley students',
          es ? 'La muestra se tomó en esta escuela. Otra muestra podría dar una estimación distinta de 300.' :
            'The sample came from this school. A new sample could give an estimate different from 300.'],
      ]} />}
  </>;
}

// Extend DAT001 L4 P018 using two independent teacher samples. A higher
// raw count here corresponds to a smaller sample proportion.
const teacherSamples = [
  {school: 'Washington', yes: 8, total: 20, ink: '#007c75'},
  {school: 'Lincoln', yes: 10, total: 40, ink: '#7151b4'},
];

function Teachers(props: SceneProps) {
  const {beat, es} = props;
  return <>
    <div className={styles.chartTitle}>
      {es ? 'Docentes que usan computadoras para preparar clases' : 'Teachers using computers to plan lessons'}
    </div>
    <div className={styles.plots}>
      {teacherSamples.map(({school, yes, total, ink}) => {
        const share = 100 * yes / total;
        return <div key={school} className={styles.sample}>
          <div className={styles.legend}><strong>{school}</strong><b>{yes} / {total}</b></div>
          <SampleGrid count={yes} total={total} color={ink} />
          {beat > 0 && <div className={styles.share}>
            <div className={styles.bar}><div style={{width: share + '%', backgroundColor: ink}} /></div>
            <strong>{share}%</strong>
          </div>}
        </div>;
      })}
    </div>
    {beat === 2 && <Choices {...props} task={es ? '¿Qué escuela parece tener mayor proporción y por cuántos puntos porcentuales?' :
      'Which school appears to have the larger share, and by how many percentage points?'} answer="washington-15" options={[
      ['washington-15', 'Washington · 15', es ? '40% − 25% da 15 puntos porcentuales. Otras muestras podrían dar otra diferencia.' :
        '40% − 25% gives 15 percentage points. Other samples might show a different gap.'],
      ['lincoln-15', 'Lincoln · 15', es ? 'Lincoln tiene más respuestas afirmativas, pero la muestra también es mayor.' :
        'Lincoln has more yes votes, but it also has a larger sample.'],
      ['lincoln-2', 'Lincoln · 2', es ? 'La diferencia de 2 es un recuento. Resta los porcentajes.' :
        'The difference of 2 is a count. Subtract the percentages.'],
    ]} />}
  </>;
}

export function GeometryDataLab({code, locale, beat, onExplore}: LabProps) {
  const [complete, setComplete] = useState(false);
  function solve() {
    if (complete || beat !== 2) return;
    setComplete(true);
    onExplore();
  }
  const props = {es: locale === 'es', beat, complete, solve};
  return <div className={styles.lab} data-geometry-data-lab={code}
    data-lab-beat={beat} data-lab-complete={complete} lang={locale}>
    {code === '4.5C' && <Formulas {...props} />}
    {code === '4.5D' && <Measurement {...props} />}
    {code === '7.6G' && <Sports {...props} />}
    {code === '7.12A' && <Scores {...props} />}
    {(code === '7.6F' || code === '7.12B') && <Movies {...props} />}
    {code === '7.12C' && <Teachers {...props} />}
  </div>;
}

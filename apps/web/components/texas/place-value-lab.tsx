'use client';

import {useState, type ReactNode} from 'react';
import {ArrowLeft, ArrowRight, Check, Lightbulb} from 'lucide-react';
import styles from './place-value-lab.module.css';

type LabProps = {
  code: string;
  locale: 'en' | 'es';
  beat: number;
  onExplore: () => void;
};
type Scene = {
  t: (english: string, spanish: string) => string;
  beat: number;
  grade4: boolean;
  complete: boolean;
  solve: () => void;
};

// In both Texas editions the comma groups thousands and the point denotes decimals.
const numbers = new Intl.NumberFormat('en-US', {maximumFractionDigits: 2});
const fmt = (value: number) => numbers.format(value);

function Feedback({complete, children}: {complete: boolean; children: ReactNode}) {
  return <div className={styles.feedback} role="status" data-pv-feedback={complete ? 'success' : 'hint'}>
    {children && (complete ? <Check size={19} strokeWidth={3} aria-hidden="true"/> :
      <Lightbulb size={19} aria-hidden="true"/>)}
    {children}
  </div>;
}

function Task({prompt, children}: {prompt: string; children: ReactNode}) {
  return <div className={styles.task} role="group" aria-label={prompt}>
    <strong aria-live="polite">{prompt}</strong>
    <div className={styles.actions}>{children}</div>
  </div>;
}

function Choice({id, done, disabled, pick, children}: {
  id: string; done?: boolean; disabled?: boolean; pick: () => void; children: ReactNode;
}) {
  return <button type="button" data-pv-action={id} className={styles.choice}
    data-picked={Boolean(done)} disabled={disabled || done} onClick={pick}>
    {done && <Check size={17} strokeWidth={3} aria-hidden="true"/>}{children}
  </button>;
}

function Exchange({t, beat, complete, solve}: Scene) {
  const [grouped, setGrouped] = useState(false);
  const [hint, setHint] = useState('');
  function trade(n: number) {
    if (n !== 10) {
      setHint(t('Count the cards in both rows. Each row has five.', 'Cuenta las tarjetas de ambas filas. Cada fila tiene cinco.'));
      return;
    }
    setHint('');
    setGrouped(true);
  }
  return <>
    <div className={styles.exchange} data-pv-grouped={grouped}>
      <div className={styles.pile}>
        <strong>{t('Hundred thousands', 'Centenas de millar')}</strong>
        <div className={styles.vault}>
          {grouped ? <b className={styles.bundle}>100,000</b> : <span>{t('Empty', 'Vacío')}</span>}
        </div>
      </div>
      <div className={styles.transfer}>
        {beat > 0 && (grouped ? <ArrowRight size={26} aria-hidden="true"/> : <ArrowLeft size={26} aria-hidden="true"/>)}
      </div>
      <div className={styles.pile}>
        <strong>{t('Ten thousands', 'Decenas de millar')}</strong>
        <div className={styles.cards} role="img" aria-label={grouped
          ? t('Empty spaces', 'Espacios vacíos') : t('Two rows of five cards worth 10,000 each', 'Dos filas de cinco tarjetas de 10,000 cada una')}>
          {Array.from({length: 10}, (_, i) => <span key={i} style={{animationDelay: i * 45 + 'ms'}}>
            {!grouped && <b>10,000</b>}
          </span>)}
        </div>
      </div>
    </div>
    <div className={styles.equation} data-pv-expression>
      {grouped || complete ? '10 × 10,000 = 100,000' : beat === 0 ? '10,000 + 10,000 + …' : '? × 10,000 = 100,000'}
    </div>
    {beat === 2 && <>
      {grouped ? <Task prompt={t('Can you make the same total with smaller cards?', '¿Puedes formar el mismo total con tarjetas más pequeñas?')}>
        <Choice id="split" pick={() => {setGrouped(false); solve();}}>
          {t('Split 100,000', 'Descomponer 100,000')}
        </Choice>
      </Task> : !complete && <Task prompt={t('How many 10,000 cards can you trade for 100,000?', '¿Cuántas tarjetas de 10,000 puedes cambiar por 100,000?')}>
        {[1, 10, 100].map(n => <Choice key={n} id={'trade-' + n} pick={() => trade(n)}>
          {t('Trade ', 'Cambiar ')}{n}
        </Choice>)}
      </Task>}
      <Feedback complete={complete}>{complete
        ? t('You still have 100,000. One place to the left is worth ten times as much.',
          'Sigues teniendo 100,000. Cada posición vale diez veces lo que vale la de su derecha.')
        : hint}</Feedback>
    </>}
  </>;
}

function HundredGrid({sixty, label}: {sixty: boolean; label: string}) {
  return <div className={styles.gridExample}>
    <div className={styles.hundredGrid} role="img" aria-label={label}>
      {Array.from({length: 100}, (_, i) => <i key={i} data-shaded={i < (sixty ? 60 : 6)}/>)}
    </div>
    <span>{sixty ? '60/100 = 0.6' : '6/100 = 0.06'}</span>
  </div>;
}

function Expand({t, beat, grade4, complete, solve}: Scene) {
  const [chosen, setChosen] = useState<number[]>([]);
  const [hint, setHint] = useState('');
  const target = grade4 ? '805,020,013.06' : '70,406';
  const groups = grade4 ? ['805', '020', '013', '.06'] : ['7', '0', '4', '0', '6'];
  const labels = grade4 ? [t('Millions', 'Millones'), t('Thousands', 'Millares'), t('Ones', 'Unidades'), t('Decimals', 'Decimales')]
    : ['10,000', '1,000', '100', '10', '1'];
  const parts = grade4 ? [800000000, 5000000, 20000, 10, 3, 0.06] : [70000, 400, 6];
  const choices = grade4 ? [2000, 0.6, 800000000, 50000000, 3, 20000, 10, 0.06, 5000000]
    : [400, 7000, 6, 40, 70000, 60];
  function choose(n: number) {
    if (!parts.includes(n)) {
      if (n === 0.6) setHint(t('Six tenths would shade 60 squares. Count the six hundredths in this number.',
        'Seis décimos ocuparían 60 cuadros. Cuenta los seis centésimos de este número.'));
      else if (grade4) setHint(n === 2000
        ? t('The group 020 means 20 thousands.', 'El grupo 020 representa 20 millares.')
        : t('The group 805 has 5 millions and no tens of millions.', 'El grupo 805 tiene 5 millones y ninguna decena de millón.'));
      else setHint(n === 7000
        ? t('The 7 is in the ten-thousands place.', 'El 7 está en las decenas de millar.')
        : t('Look at the zero in the tens place. The 4 counts hundreds and the 6 counts ones.',
          'Observa el cero en las decenas. El 4 representa centenas y el 6 representa unidades.'));
      return;
    }
    if (chosen.includes(n)) return;
    const next = [...chosen, n];
    setChosen(next);
    setHint('');
    if (next.length === parts.length) solve();
  }
  return <>
    <div className={styles.bigNumber}>{target}</div>
    <div className={styles.chart}>
      {groups.map((s, i) => <div key={labels[i]} data-marked={beat > 0 && (grade4 ? i === 3 : s === '0')}>
        <span>{labels[i]}</span><b>{s}</b>
      </div>)}
    </div>
    {beat > 0 && (grade4 ? <div className={styles.grids}>
      <HundredGrid sixty={false} label={t('6 of 100 squares shaded', '6 de 100 cuadros sombreados')}/>
      <HundredGrid sixty label={t('60 of 100 squares shaded', '60 de 100 cuadros sombreados')}/>
    </div> : <div className={styles.caption}>{t('Zeros hold the thousands and tens places.',
      'Los ceros guardan las posiciones de los millares y las decenas.')}</div>)}
    {beat === 2 && <>
      <div className={styles.equation} aria-live="polite" data-pv-expression>
        {parts.map(n => chosen.includes(n) ? fmt(n) : '?').join(' + ')}
      </div>
      <Task prompt={t('Select all the parts that add up to ', 'Elige todas las partes que suman ') + target + '.'}>
        {choices.map(n => <Choice key={n} id={'value-' + n} done={chosen.includes(n)} disabled={complete}
          pick={() => choose(n)}>{fmt(n)}</Choice>)}
      </Task>
      <Feedback complete={complete}>{complete ? (grade4
        ? t('The 6 is two places to the right of the decimal point. It is worth 0.06.',
          'El 6 está dos posiciones a la derecha del punto decimal. Vale 0.06.')
        : t('Seven ten-thousands, four hundreds and six ones make 70,406.',
          'Siete decenas de millar, cuatro centenas y seis unidades forman 70,406.')) : hint}</Feedback>
    </>}
  </>;
}

function Order({t, beat, grade4, complete, solve}: Scene) {
  const [identified, setIdentified] = useState(false);
  const [ordered, setOrdered] = useState<number[]>([]);
  const [hint, setHint] = useState('');
  const values = grade4 ? [1000000000, 999900000, 999990000] : [99990, 100000, 99909];
  const sorted = [...values].sort((a, b) => a - b);
  const place = grade4 ? 10000 : 10;
  const places = [place * 10, place, place / 10];
  const placeNames = grade4
    ? [t('Hundred thousands', 'Centenas de millar'), t('Ten thousands', 'Decenas de millar'), t('Thousands', 'Millares')]
    : [t('Hundreds', 'Centenas'), t('Tens', 'Decenas'), t('Ones', 'Unidades')];
  const different = Math.log10(place);
  const digits = String(sorted[0]).length;
  function identify(n: number) {
    if (n !== place) {
      setHint(n > place ? t('Those digits match. Move one place right.', 'Esas cifras son iguales. Avanza una posición a la derecha.')
        : t('Look one place to the left. Which digit changes first?', 'Mira una posición a la izquierda. ¿Qué cifra cambia primero?'));
      return;
    }
    setIdentified(true);
    setHint('');
  }
  function add(n: number) {
    if (n !== sorted[ordered.length]) {
      setHint(n === sorted[2] ? t('The number with the most digits goes last.', 'El número con más cifras va al final.')
        : t('Compare the highlighted digits. Zero comes before nine.', 'Compara las cifras resaltadas. El cero va antes del nueve.'));
      return;
    }
    const next = [...ordered, n];
    setHint('');
    setOrdered(next);
    if (next.length === values.length) solve();
  }
  return <>
    <div className={styles.alignment}>
      {values.map(n => {
        const length = String(n).length;
        const label = length + t(' digits', ' cifras');
        return <div key={n} className={styles.compareRow} role="img" aria-label={fmt(n) + ', ' + label}>
          <div aria-hidden="true" className={styles.digits}>
            {fmt(n).split('').map((char, i) => {
              const power = length - fmt(n).slice(0, i).replaceAll(',', '').length - 1;
              if (char === ',') return <span key={i}>,</span>;
              const highlighted = identified && length === digits && power === different;
              const shared = beat > 0 && length === digits && power > different;
              return <b key={i} data-shared={shared} data-marked={highlighted}>{char}</b>;
            })}
          </div>
          <span className={styles.count}>{label}</span>
        </div>;
      })}
    </div>
    {beat === 1 && <div className={styles.caption}>{t('Start on the left. The blue digits match.',
      'Empieza por la izquierda. Las cifras en azul coinciden.')}</div>}
    {beat === 2 && <>
      {!identified ? <Task prompt={grade4
        ? t('Where do the two nine-digit numbers first differ?', '¿En qué posición difieren por primera vez los dos números de nueve cifras?')
        : t('Where do the two five-digit numbers first differ?', '¿En qué posición difieren por primera vez los dos números de cinco cifras?')}>
        {places.map((n, i) => <Choice key={n} id={'place-' + n} pick={() => identify(n)}>{placeNames[i]}</Choice>)}
      </Task> : <>
        <div className={styles.equation} aria-live="polite" data-pv-expression>
          {sorted.map((_, i) => i < ordered.length ? fmt(ordered[i]) : '?').join(' < ')}
        </div>
        <Task prompt={t('Choose the numbers from least to greatest.', 'Elige los números de menor a mayor.')}>
          {values.map(n => <Choice key={n} id={'order-' + n} done={ordered.includes(n)} pick={() => add(n)}>{fmt(n)}</Choice>)}
        </Task>
      </>}
      <Feedback complete={complete}>{complete ? (grade4
        ? t('The first difference is in the ten-thousands place. The ten-digit number is greatest.',
          'La primera diferencia está en las decenas de millar. El número de diez cifras es el mayor.')
        : t('Compare the tens first in 99,909 and 99,990. The six-digit number is greatest.',
          'Compara las decenas de 99,909 y 99,990. El número de seis cifras es el mayor.')) : hint}</Feedback>
    </>}
  </>;
}

function Rounding({t, beat, grade4, complete, solve}: Scene) {
  const [low, high, target, increment, start] = grade4
    ? [2900000, 3000000, 2950000, 10000, 2930000] : [30000, 40000, 36400, 100, 35000];
  const [point, setPoint] = useState(start);
  const [hint, setHint] = useState('');
  const middle = (low + high) / 2;
  const atTarget = point === target;
  const position = t('Move the point to ', 'Mueve el punto a ') + fmt(target) + '.';
  const unit = grade4 ? t('hundred thousand', 'centena de millar') : t('ten thousand', 'decena de millar');
  const move = (value: number) => {
    setHint('');
    setPoint(value);
  };
  function choose(value: number) {
    if (!atTarget) return;
    // Compare distances. An exact tie rounds to the higher multiple.
    if (value === (target - low < high - target ? low : high)) solve();
    else setHint(grade4
      ? t('Both distances are 50,000. At the midpoint, round up.', 'Ambas distancias son 50,000. En el punto medio, redondea hacia arriba.')
      : t('The point is past the midpoint. Look for the shorter distance.',
        'El punto ya pasó el punto medio. Busca la distancia más corta.'));
  }
  return <>
    <div className={styles.equation} data-pv-expression>{fmt(target)} ≈ {complete ? fmt(high) : '?'}</div>
    <div className={styles.lineBoard}>
      <div className={styles.line}>
        {Array.from({length: 11}, (_, i) => <i key={i} data-major={i === 0 || i === 10 || i === 5 && beat > 0}/>)}
        {beat === 2 && <input type="range" min={low} max={high} step={increment} value={point}
          disabled={complete} aria-label={position} aria-valuetext={fmt(point)} data-pv-marker
          onChange={e => move(e.currentTarget.valueAsNumber)}/>}
      </div>
      <div className={styles.lineLabels}>
        <b>{fmt(low)}</b><b>{beat > 0 && fmt(middle)}</b><b>{fmt(high)}</b>
      </div>
      {beat > 0 && <div className={styles.lineLabels}>
        <span>{beat === 2 && fmt(point - low)}</span>
        <strong>{t('Midpoint', 'Punto medio')}</strong>
        <span>{beat === 2 && fmt(high - point)}</span>
      </div>}
      {beat === 2 && <div className={styles.lineLabels}>
        <span>{t('away', 'de distancia')}</span><span/><span>{t('away', 'de distancia')}</span>
      </div>}
    </div>
    {beat === 2 && <>
      <Task prompt={position}>
        <Choice id="back" disabled={complete || point === low} pick={() => move(point - increment)}>−{fmt(increment)}</Choice>
        <output data-pv-point className={styles.readout}>{fmt(point)}</output>
        <Choice id="forward" disabled={complete || point === high} pick={() => move(point + increment)}>+{fmt(increment)}</Choice>
      </Task>
      <Task prompt={t('Round to the nearest ', 'Redondea a la ') + unit + t('.', ' más cercana.')}>
        {[low, high].map(n => <Choice key={n} id={'round-' + n} disabled={!atTarget || complete}
          done={complete && n === high} pick={() => choose(n)}>{fmt(n)}</Choice>)}
      </Task>
      <Feedback complete={complete}>{complete ? (grade4
        ? t('2,950,000 is exactly halfway. Round up to 3,000,000.',
          '2,950,000 está justo a la mitad. Redondea hacia arriba a 3,000,000.')
        : t('36,400 is 3,600 away from 40,000 and 6,400 away from 30,000.',
          'De 36,400 a 40,000 hay 3,600. De 36,400 a 30,000 hay 6,400.')) : hint}</Feedback>
    </>}
  </>;
}

function Neighbors({t, beat, complete, solve}: Scene) {
  const [second, setSecond] = useState(false);
  const [hint, setHint] = useState('');
  function choose(ten: boolean) {
    if (ten === second) {
      setHint(second ? t('40 is smaller than 400. Choose a factor less than one.',
        '40 es menor que 400. Elige un factor menor que uno.') : t('40 is larger than 4. Choose a factor greater than one.',
        '40 es mayor que 4. Elige un factor mayor que uno.'));
      return;
    }
    setHint('');
    if (second) solve();
    else setSecond(true);
  }
  return <>
    <div className={styles.bigNumber}>444</div>
    <div className={styles.chart}>
      {[t('Hundreds', 'Centenas'), t('Tens', 'Decenas'), t('Ones', 'Unidades')].map((name, i) =>
        <div key={name} data-marked={i === 1} data-active={beat > 0 && (complete || i === (second ? 0 : 2))}>
          <span>{name}</span><b>4</b><strong>{[400, 40, 4][i]}</strong>
        </div>)}
    </div>
    {beat > 0 && <div className={styles.equation} data-pv-expression>
      <span>{second ? '40 = 10 × 4' : '40 = ? × 4'}</span>
      {second && <span>{complete ? '40 = 1/10 × 400' : '40 = ? × 400'}</span>}
    </div>}
    {beat === 2 && <>
      <Task prompt={second ? t('What fraction of 400 is 40?', '¿Qué fracción de 400 es 40?') :
        t('What number times 4 makes 40?', '¿Por cuánto multiplicas 4 para obtener 40?')}>
        <Choice id="factor-10" disabled={complete} pick={() => choose(true)}>10</Choice>
        <Choice id="factor-tenth" disabled={complete} pick={() => choose(false)}>1/10</Choice>
      </Task>
      <Feedback complete={complete}>{complete
        ? t('The middle 4 is worth ten times the 4 on its right and one tenth of the 4 on its left.',
          'El 4 del medio vale diez veces lo que vale el de la derecha y la décima parte de lo que vale el de la izquierda.')
        : hint}</Feedback>
    </>}
  </>;
}

function Estimate({t, beat, complete, solve}: Scene) {
  const [dividend, setDividend] = useState(0);
  const [answer, setAnswer] = useState('');
  const [hint, setHint] = useState('');
  const ready = dividend === 4000;
  function choose(value: number) {
    setDividend(value);
    setHint(value === 3980
      ? t('3,980 is close, but 3,980 ÷ 8 leaves 4 over.', '3,980 está cerca, pero al dividirlo entre 8 sobran 4.')
      : value === 3200
        ? t('3,200 ÷ 8 gives 400. Another multiple of 8 is closer to 3,981.',
          '3,200 ÷ 8 da 400. Hay otro múltiplo de 8 más cercano a 3,981.') : '');
  }
  return <>
    <div className={styles.equation} data-pv-expression>3,981 ÷ 8 ≈ {complete ? '500' : '?'}</div>
    <div className={styles.boxes} aria-label={complete ? t('Eight groups of 500', 'Ocho grupos de 500') :
      t('Eight equal groups', 'Ocho grupos iguales')} role="img">
      {Array.from({length: 8}, (_, i) => <span key={i} data-filled={complete} style={{animationDelay: i * 60 + 'ms'}}>
        {complete ? '500' : '?'}
      </span>)}
    </div>
    {beat > 0 && <div className={styles.caption}>{t('Distance from 3,981', 'Distancia desde 3,981')}</div>}
    {beat > 0 && <div className={styles.chart}>
      {[3200, 3980, 4000].map(n => <div key={n} data-marked={dividend === n}>
        <span>{fmt(n)}</span><b>{fmt(Math.abs(n - 3981))}</b>
      </div>)}
    </div>}
    {beat === 2 && <>
      {!ready ? <Task prompt={t('Of the multiples of 8 shown, which is closer to 3,981?',
        'De los múltiplos de 8 que aparecen aquí, ¿cuál está más cerca de 3,981?')}>
        {[3200, 3980, 4000].map(n => <Choice key={n} id={'dividend-' + n} pick={() => choose(n)}>{fmt(n)}</Choice>)}
      </Task> : <form className={styles.division} onSubmit={event => {
        event.preventDefault();
        if (complete || !answer) return;
        if (!/^[0-9]{1,4}$/.test(answer)) {
          setHint(t('Enter a whole number using digits.', 'Escribe un número entero usando dígitos.'));
          return;
        }
        const product = Number(answer) * 8;
        if (product === dividend) solve();
        else setHint('8 × ' + fmt(Number(answer)) + ' = ' + fmt(product) + '. ' +
          t('Try to reach 4,000.', 'Intenta llegar a 4,000.'));
      }}>
        <label>4,000 ÷ 8 = <input data-pv-quotient inputMode="numeric" required maxLength={4}
          value={answer} disabled={complete} onChange={e => {
            setAnswer(e.target.value);
            setHint('');
          }}/></label>
        <button className={styles.choice} type="submit" data-pv-action="check" disabled={!answer || complete}>
          {t('Check', 'Comprobar')}
        </button>
      </form>}
      <Feedback complete={complete}>{complete
        ? '8 × 500 = 4,000. ' + t('That is only 19 more than 3,981.', 'Son solo 19 más que 3,981.')
        : hint}</Feedback>
    </>}
  </>;
}

const scenes: Record<string, (props: Scene) => ReactNode> = {
  '3.2B': Exchange, '3.2A': Expand, '3.2D': Order, '3.2C': Rounding,
  '4.2A': Neighbors, '4.2B': Expand, '4.2C': Order, '4.2D': Rounding, '4.4G': Estimate,
};

export function PlaceValueLab({code, locale, beat, onExplore}: LabProps) {
  const [complete, setComplete] = useState(false);
  const Activity = scenes[code];
  if (!Activity) throw new Error('Unknown place-value activity ' + code);
  function solve() {
    if (complete || beat !== 2) return;
    setComplete(true);
    onExplore();
  }
  return <div className={styles.lab} lang={locale} data-place-lab={code}
    data-lab-beat={beat} data-lab-complete={complete}>
    <Activity t={(en, es) => locale === 'es' ? es : en} beat={beat} grade4={code.startsWith('4.')}
      complete={complete} solve={solve}/>
  </div>;
}

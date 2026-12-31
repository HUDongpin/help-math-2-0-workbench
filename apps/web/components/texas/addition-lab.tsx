'use client';

import {useState, type ReactNode} from 'react';
import {ArrowLeft, ArrowRight, BookOpen, Check, Lightbulb, Recycle, Sprout} from 'lucide-react';
import styles from './addition-lab.module.css';

type Props = {code: string; locale: 'en' | 'es'; beat: number; onExplore: () => void};
type Translate = (en: string, es: string) => string;
type Scene = {t: Translate; beat: number; complete: boolean; solve: () => void};

function Feedback({text, success = false}: {text: string; success?: boolean}) {
  const Icon = success ? Check : Lightbulb;
  return <div className={styles.feedback} data-add-feedback={success ? 'success' : 'hint'} role="status">
    {text && <Icon size={20} aria-hidden="true"/>}{text}
  </div>;
}

function Calculation({t, name, prompt, expression, answer, hint, onCorrect}: {
  t: Translate; name: string; prompt: string; expression: string;
  answer: number; hint: string; onCorrect: () => void;
}) {
  const [entry, setEntry] = useState('');
  const [error, setError] = useState('');
  return <form className={styles.calculation} onSubmit={event => {
    event.preventDefault();
    const raw = entry.trim();
    if (!/^\d{1,4}$/.test(raw)) {
      setError(t('Use digits only. Enter a whole number.', 'Usa solo cifras. Escribe un número entero.'));
    } else if (Number(raw) !== answer) setError(hint);
    else onCorrect();
  }}>
    <label htmlFor={'addition-' + name} aria-live="polite">{prompt}</label>
    <div className={styles.controls}>
      <strong>{expression}</strong>
      <input id={'addition-' + name} type="text" inputMode="numeric" maxLength={12}
        autoComplete="off" value={entry} data-add-field={name} aria-invalid={Boolean(error)}
        onChange={event => {setEntry(event.target.value); setError('');}}/>
      <button type="submit" className={styles.primary} disabled={!entry.trim()} data-add-action={'check-' + name}>
        {t('Check', 'Comprobar')}
      </button>
    </div>
    <Feedback text={error}/>
  </form>;
}

// First show both collections at the same scale, then zoom each line to
// the two neighboring hundreds. Each marker stays at its measured position.
function Cans({t, beat, complete, solve}: Scene) {
  const [rounded, setRounded] = useState<number[]>([]);
  const [hint, setHint] = useState('');
  const days = [
    {day: t('Monday', 'Lunes'), id: 'mon', count: 287},
    {day: t('Tuesday', 'Martes'), id: 'tue', count: 196},
  ];
  const ready = rounded.length === days.length;
  return <>
    <div className={styles.days}>
      {days.map(({day, id, count}) => {
        const low = beat ? Math.floor(count / 100) * 100 : 0;
        const high = beat ? low + 100 : 300;
        const mid = (low + high) / 2;
        const picked = rounded.includes(count);
        const label = day + ' · ' + count + t(' cans', ' latas');
        return <section key={id} className={styles.collection} data-day={id} aria-label={label}>
          <div className={styles.dayTitle}>
            <span className={styles.can} aria-hidden="true"><Recycle size={21}/></span>
            <span>{day}<b>{count}{t(' cans', ' latas')}</b></span>
          </div>
          <div className={styles.scale} role="img"
            aria-label={label + ', ' + low + ' – ' + high + ', ' + t('midpoint ', 'punto medio ') + mid}>
            <span className={styles.track}>
              <i style={{width: ((count - low) * 100 / (high - low)) + '%'}}/>
            </span>
            <span className={styles.midpoint}>{mid}</span>
          </div>
          <div className={styles.ends} role="group" aria-label={day + t(' to the nearest hundred', ' a la centena más cercana')}>
            {[low, high].map(value => beat < 2 ? <b key={value}>{value}</b> :
              <button type="button" key={value} data-add-action={id + '-' + value}
                disabled={picked} data-selected={picked && value === high}
                aria-label={day + ' · ' + value} onClick={() => {
                  if (value === low) {
                    setHint(t('Look past the midpoint. ', 'Observa que ya pasaste el punto medio. ') +
                      count + t(' is only ', ' está a solo ') + (high - count) + t(' away from ', ' de ') + high + '.');
                  } else {
                    setHint('');
                    setRounded([...rounded, count]);
                  }
                }}>
                {picked && value === high && <Check size={16} aria-hidden="true"/>}{value}
              </button>)}
          </div>
        </section>;
      })}
    </div>
    {beat === 2 && (!ready ? <>
      <strong data-add-prompt>{t('Choose the nearest hundred for each day.', 'Elige la centena más cercana para cada día.')}</strong>
      <Feedback text={hint}/>
    </> : !complete ? <Calculation t={t} name="estimate" expression="300 + 200 =" answer={500} onCorrect={solve}
      prompt={t('About how many cans did the class collect?', '¿Cuántas latas juntó la clase aproximadamente?')}
      hint={t('Use the rounded counts. Add 3 hundreds and 2 hundreds.',
        'Usa las cantidades redondeadas. Suma 3 centenas y 2 centenas.')}/> : <>
      <div className={styles.result} data-add-result>287 + 196 ≈ 500</div>
      <Feedback success text={t('300 + 200 = 500. The estimate is high because both counts rounded up.',
        '300 + 200 = 500. La estimación es mayor que el total porque ambas cantidades se redondearon hacia arriba.')}/>
    </>)}
  </>;
}

// On this number line 5 books span 12 SVG units. The arrows and labels
// share that same scale, including the two stops between labeled ticks.
const x = (n: number) => 32 + (n - 200) * 2.4;

function Books({t, beat, complete, solve}: Scene) {
  const [moves, setMoves] = useState(0);
  const [hint, setHint] = useState('');
  const first = moves === 0;
  function choose(right: boolean) {
    if (right !== first) {
      setHint(first
        ? t('Adding books increases the count. Find the direction of larger numbers.',
          'Al agregar libros aumenta la cantidad. Busca la dirección de los números mayores.')
        : t('There are fewer books after a loan. Move toward smaller numbers.',
          'Después del préstamo hay menos libros. Avanza hacia los números menores.'));
      return;
    }
    setHint('');
    setMoves(moves + 1);
  }
  const direction = t('Start at 240.', 'Empieza en 240.') +
    (moves >= 1 ? t(' Move right 85 to 325.', ' Avanza 85 a la derecha hasta 325.') : '') +
    (moves === 2 ? t(' Move left 60.', ' Avanza 60 a la izquierda.') : '');
  return <>
    <div className={styles.library}>
      <div className={styles.events}>
        <b><BookOpen size={18} aria-hidden="true"/>{t('On the shelf', 'En el estante')} · 240</b>
        {beat > 0 && <>
          <b>{t('Added', 'Se agregan')} · 85</b>
          <b>{t('Lent out', 'Se prestan')} · 60</b>
        </>}
      </div>
      <svg className={styles.numberLine} viewBox="0 0 424 170" role="img" aria-label={direction}>
        <path d="M16 80H408M23 74L16 80L23 86M401 74L408 80L401 86" stroke="#315782" strokeWidth="2" fill="none"/>
        {Array.from({length: 31}, (_, i) => {
          const n = 200 + 5 * i;
          return <g key={n}>
            <path d={'M' + x(n) + ' 80v' + (i % 5 === 0 ? '9' : '4')} stroke="#315782" strokeWidth="1.5"/>
            {i % 5 === 0 && <text x={x(n)} y="105">{n}</text>}
          </g>;
        })}
        <circle cx={x(240)} cy="80" r="5.5" fill="#174db8"/>
        <text x={x(240)} y="69" fill="#174db8">240</text>
        {moves >= 1 && <g fill="#007263" data-add-jump="85">
          <path className={styles.jump} d="M128 49 Q228 -14 324 65" pathLength="1" stroke="#007263"/>
          <path d="M314 66L331 72L326 55Z"/>
          <circle cx={x(325)} cy="80" r="5.5"/>
          <text x="225" y="16">+85</text>
        </g>}
        {moves === 2 && <g fill="#804299" data-add-jump="-60">
          <path className={styles.jump} d="M332 111 Q264 178 196 111" pathLength="1" stroke="#804299"/>
          <path d="M197 122L189 106L207 110Z"/>
          <circle cx={x(265)} cy="80" r="5.5"/>
          <text x="264" y="165">−60</text>
          <text x={x(265)} y="69">{complete ? '265' : '?'}</text>
        </g>}
      </svg>
    </div>
    {beat === 2 && (moves < 2 ? <>
      <strong data-add-prompt aria-live="polite">{first
        ? t('Add 85 books. Which way will you move from 240?', 'Agrega 85 libros. ¿Hacia dónde te mueves desde 240?')
        : t('You have 325 books. Which way do you go to lend out 60?', 'Tienes 325 libros. ¿Hacia dónde te mueves al prestar 60?')}</strong>
      <div className={styles.controls}>
        <button type="button" data-add-action={first ? 'left-85' : 'left-60'} onClick={() => choose(false)}>
          <ArrowLeft aria-hidden="true" size={20}/>{t('Left', 'Izquierda')} {first ? 85 : 60}
        </button>
        <button type="button" data-add-action={first ? 'right-85' : 'right-60'} onClick={() => choose(true)}>
          {t('Right', 'Derecha')} {first ? 85 : 60}<ArrowRight aria-hidden="true" size={20}/>
        </button>
      </div>
      <Feedback text={hint}/>
    </> : !complete ? <Calculation t={t} name="books" expression="240 + 85 − 60 =" answer={265} onCorrect={solve}
      prompt={t('How many books are on the shelf now?', '¿Cuántos libros quedan en el estante?')}
      hint={t('From 325, count back six tens. Which two labeled marks surround your landing point?',
        'Desde 325, retrocede seis decenas. ¿Entre qué dos marcas numeradas está tu punto de llegada?')}/> : <>
      <div className={styles.result} data-add-result>240 + 85 − 60 = 265</div>
      <Feedback success text={t('You moved 85 to the right and 60 to the left. There are 25 more books than at the start.',
        'Avanzaste 85 a la derecha y 60 a la izquierda. Hay 25 libros más que al inicio.')}/>
    </>)}
  </>;
}

function Seeds({t, beat, complete, solve}: Scene) {
  const [stage, setStage] = useState(0);
  const [hint, setHint] = useState('');
  const rows = [
    {name: t('Started with', 'Al inicio'), count: 600},
    {name: t('Sold 238', 'Se venden 238'), count: 362},
    {name: t('Bought 95', 'Se compran 95'), count: 457},
  ];
  const current = complete ? 0 : stage === 3 ? 1 : stage;
  function undo(buy: boolean, subtract: boolean) {
    if (buy !== subtract) {
      setHint(buy
        ? t('Buying added seeds. Undo the purchase by taking that amount away.',
          'La compra agregó semillas. Para deshacerla, quita esa cantidad.')
        : t('Selling took seeds away. Put them back to check the starting amount.',
          'La venta quitó semillas. Devuélvelas para comprobar la cantidad inicial.'));
      return;
    }
    setHint('');
    if (buy) setStage(3);
    else solve();
  }
  return <>
    <section className={styles.inventory}>
      <div className={styles.seedHeading}>
        <Sprout size={22} aria-hidden="true"/>{t('Seeds in the shop', 'Semillas en la tienda')}
      </div>
      {rows.slice(0, beat === 0 ? 1 : 3).map(({name, count}, i) =>
        <div key={i} className={styles.stockRow} data-add-stock={i} data-current={i === current}>
          <span>{name}</span>
          <div className={styles.bar} aria-hidden="true">
            <i style={{width: (i === 0 ? 100 : 362 / 600 * 100) + '%'}}/>
            {i === 1 && <i className={styles.sold} style={{width: (238 / 600 * 100) + '%'}}/>}
            {i === 2 && <i className={styles.bought} style={{width: (95 / 600 * 100) + '%'}}/>}
          </div>
          <b>{stage >= i ? count : '?'}</b>
        </div>)}
    </section>
    {beat === 2 && <>
      {stage === 0 && <Calculation key="remaining" t={t} name="remaining" expression="600 − 238 =" answer={362}
        prompt={t('How many seeds remain after the sale?', '¿Cuántas semillas quedan después de la venta?')}
        hint={t('First take away 200. Then subtract 30 and 8 more.', 'Primero quita 200. Después resta 30 y luego 8.')}
        onCorrect={() => setStage(1)}/>}
      {stage === 1 && <Calculation key="stock" t={t} name="stock" expression="362 + 95 =" answer={457}
        prompt={t('How many seeds are there after the purchase?', '¿Cuántas semillas hay después de la compra?')}
        hint={t('Add 100, then subtract 5 to add exactly 95.', 'Suma 100 y luego resta 5 para agregar exactamente 95.')}
        onCorrect={() => setStage(2)}/>}
      {stage >= 2 && <div className={styles.result} data-add-result>600 − 238 + 95 = 457</div>}
      {stage >= 2 && !complete && <>
        <strong data-add-prompt aria-live="polite">{stage === 2
          ? t('Start at 457. How do you undo the purchase?', 'Empieza en 457. ¿Cómo deshaces la compra?')
          : t('457 − 95 = 362. Now undo the sale.', '457 − 95 = 362. Ahora deshaz la venta.')}</strong>
        <div className={styles.controls}>
          <button type="button" data-add-action={stage === 2 ? 'repeat-buy' : 'undo-sale'}
            onClick={() => undo(stage === 2, false)}>{stage === 2 ? '+95' : '+238'}</button>
          <button type="button" data-add-action={stage === 2 ? 'undo-buy' : 'repeat-sale'}
            onClick={() => undo(stage === 2, true)}>{stage === 2 ? '−95' : '−238'}</button>
        </div>
        <Feedback text={hint}/>
      </>}
      {complete && <>
        <strong data-add-proof>457 − 95 + 238 = 600</strong>
        <Feedback success text={t('You returned to the starting amount. The shop now has 457 seeds.',
          'Volviste a la cantidad inicial. La tienda tiene ahora 457 semillas.')}/>
      </>}
    </>}
  </>;
}

// Each classroom token is counted at most once. All subtotals stay in cents.
const pieces = [100, 100, 25, 25, 25, 10, 1, 1];
const denominations = [100, 25, 10, 1];

function Money({t, beat, complete, solve}: Scene) {
  const [counted, setCounted] = useState<number[]>([]);
  const [coinSum, setCoinSum] = useState(false);
  const ready = counted.length === pieces.length;
  const subtotal = (cents: number) => counted.filter(index => pieces[index] === cents).length * cents;
  function toggle(index: number) {
    setCounted(prev => prev.includes(index) ? prev.filter(k => k !== index) : [...prev, index]);
  }
  return <>
    <div className={styles.wallet}>
      {denominations.slice(0, beat === 0 ? 1 : 4).map((value, group) => {
        const title = [
          t('Dollar bills', 'Billetes de un dólar'), t('Quarters', 'Monedas de 25¢'),
          t('Dime', 'Moneda de 10¢'), t('Pennies', 'Monedas de 1¢'),
        ][group];
        const ids = pieces.flatMap((n, i) => n === value ? [i] : []);
        return <div key={value} className={styles.denomination} data-denomination={value}>
          <strong>{title}</strong>
          <div className={styles.pieces}>
            {ids.map((index, i) => {
              const selected = counted.includes(index);
              return <button key={index} type="button" aria-pressed={selected} data-add-action={'money-' + index}
                disabled={beat !== 2 || coinSum} onClick={() => toggle(index)}
                aria-label={title + ' · ' + (i + 1) + t(' of ', ' de ') + ids.length}>
                <span className={value === 100 ? styles.bill : styles.coin} aria-hidden="true">
                  {value === 100 ? '$1' : value + '¢'}
                </span>
                {selected && <Check size={18} strokeWidth={3} aria-hidden="true"/>}
              </button>;
            })}
          </div>
          {beat === 2 && <span data-add-subtotal={value}>{subtotal(value)}¢</span>}
        </div>;
      })}
    </div>
    {beat === 2 && <>
      <strong data-add-prompt aria-live="polite">{t('Counted', 'Contados')} · {counted.length} / 8</strong>
      {!ready ? <span>{t('Select each bill and coin once. Select it again to put it back.',
        'Elige cada billete y moneda una vez. Vuelve a elegirlo para devolverlo.')}</span>
        : !coinSum ? <Calculation key="coins" t={t} name="coins" expression="75¢ + 10¢ + 2¢ =" answer={87}
          prompt={t('How many cents are in the coins alone?', '¿Cuántos centavos hay solo en las monedas?')}
          hint={t('Add the three quarters, the dime and the two pennies. Save the bills for later.',
            'Suma las tres monedas de 25, la de 10 y las dos de 1. Deja los billetes para después.')}
          onCorrect={() => setCoinSum(true)}/>
        : !complete ? <Calculation key="cents" t={t} name="cents" expression="200¢ + 87¢ =" answer={287}
          prompt={t('How many cents are there in all?', '¿Cuántos centavos hay en total?')}
          hint={t('Each dollar is 100 cents. Add both bills to the value of the coins.',
            'Cada dólar vale 100 centavos. Suma los dos billetes al valor de las monedas.')}
          onCorrect={solve}/>
        : <>
          <strong data-add-proof>200¢ + 75¢ + 10¢ + 2¢ = 287¢</strong>
          <div className={styles.result} data-add-result>287¢ = $2.87</div>
          <Feedback success text={t('You counted 2 whole dollars and 87 cents.', 'Contaste 2 dólares enteros y 87 centavos.')}/>
        </>}
    </>}
  </>;
}

const scenes: Record<string, (props: Scene) => ReactNode> = {
  '3.4B': Cans, '3.5A': Books, '3.4A': Seeds, '3.4C': Money,
};

export function AdditionLab({code, locale, beat, onExplore}: Props) {
  const [complete, setComplete] = useState(false);
  const Activity = scenes[code];
  if (!Activity) throw new Error('Unknown addition activity ' + code);
  function solve() {
    if (beat !== 2 || complete) return;
    setComplete(true);
    onExplore();
  }
  return <div className={styles.lab} data-addition-lab={code} lang={locale}
    data-lab-complete={complete} data-lab-beat={beat}>
    <Activity t={(en, es) => locale === 'es' ? es : en} beat={beat} complete={complete} solve={solve}/>
  </div>;
}

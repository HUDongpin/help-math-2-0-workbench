'use client';

import {useState, type ReactNode} from 'react';
import {ArrowDown, Check, Lightbulb, Minus, Plus, Undo2} from 'lucide-react';
import styles from './division-lab.module.css';

type Props = {code: string; locale: 'en' | 'es'; beat: number; onExplore: () => void};
type Scene = {
  t: (en: string, es: string) => string;
  beat: number;
  complete: boolean;
  hint: (message: string) => void;
  solve: (message: string) => void;
};

const indexes = (n: number) => Array.from({length: n}, (_, i) => i);
const columns = (n: number) => ({gridTemplateColumns: 'repeat(' + n + ', minmax(0, 1fr))'});

function Action({id, children, pick, disabled = false, label}: {
  id: string; children: ReactNode; pick: () => void; disabled?: boolean; label?: string;
}) {
  return <button className={styles.control} type="button" data-div-action={id}
    aria-label={label} disabled={disabled} onClick={pick}>{children}</button>;
}

function Task({prompt, children}: {prompt: string; children: ReactNode}) {
  return <div className={styles.task} role="group" aria-label={prompt}>
    <strong aria-live="polite">{prompt}</strong>
    <div className={styles.actions}>{children}</div>
  </div>;
}

function Answer({t, hint, name, prompt, equation, answer, retry, accept}: Pick<Scene,'t' | 'hint'> & {
  name: string; prompt: string; equation: string; answer: number; retry: string; accept: () => void;
}) {
  const [value, setValue] = useState('');
  const [invalid, setInvalid] = useState(false);
  const [before, after] = equation.split('?');
  return <form className={styles.task} onSubmit={event => {
    event.preventDefault();
    const raw = value.trim();
    if (!/^\d{1,3}$/.test(raw) || Number(raw) !== answer) {
      setInvalid(true);
      hint(/^\d{1,3}$/.test(raw) ? retry : t('Use only digits for your answer.', 'Usa solo cifras en tu respuesta.'));
      return;
    }
    setInvalid(false);
    setValue('');
    hint('');
    accept();
  }}>
    <strong aria-live="polite">{prompt}</strong>
    <div className={styles.actions}>
      <label>{before}<input type="text" inputMode="numeric" autoComplete="off" data-div-field={name}
        aria-label={prompt + ' ' + equation} aria-invalid={invalid} maxLength={12} value={value}
        onChange={event => {setValue(event.target.value); setInvalid(false); hint('');}}/>{after}</label>
      <button className={styles.control} type="submit" data-div-action={'check-' + name} disabled={!value.trim()}>
        {t('Check', 'Comprobar')}
      </button>
    </div>
  </form>;
}

const spots = [[24,65],[40,65],[56,65],[23,47],[40,47],[57,47],[40,28]];

function Cups({t, beat, complete, hint, solve}: Scene) {
  const [rounds, setRounds] = useState(0);
  const left = 42 - 6 * rounds;
  function distribute(change: number) {
    if (rounds + change < 0 || rounds + change > 7) return;
    setRounds(rounds + change);
    hint('');
  }
  return <>
    <section className={styles.board}>
      <div className={styles.summary} aria-live="polite">
        <span>{t('Counters left', 'Fichas por repartir')} <b data-div-left>{left}</b></span>
        <span>{t('Cups', 'Vasos')} <b>6</b></span>
      </div>
      <div className={styles.reserve} aria-hidden="true">
        {indexes(7).map(i => <span key={i}>{indexes(6).map(j =>
          <i key={j} data-div-reserve={i >= rounds}/>)}</span>)}
      </div>
      <div className={styles.cups}>
        {indexes(6).map(i => <div key={i}>
          {beat === 1 && <ArrowDown size={18} aria-hidden="true"/>}
          <svg viewBox="0 0 80 86" role="img" data-div-cup={i+1}
            aria-label={t('Cup ', 'Vaso ') + (i+1) + ' · ' + rounds + (rounds === 1 ? t(' counter', ' ficha') : t(' counters', ' fichas'))}>
            <path d="M6 12H74L67 77Q66 82 60 82H20Q14 82 13 77Z" fill="#d7efff" stroke="#4379a7" strokeWidth="2.5"/>
            <path d="M13 18L18 60" fill="none" stroke="white" strokeLinecap="round" strokeWidth="4"/>
            <rect x="3" y="5" width="74" height="9" rx="4.5" fill="#88badf" stroke="#326896" strokeWidth="2"/>
            {spots.slice(0, rounds).map(([x,y], j) => <g key={j} className={styles.drop} data-div-counter
              style={{animationDelay: i * 36 + 'ms'}}>
              <circle cx={x} cy={y} r="7.3" fill="#ffbf54" stroke="#9d5609" strokeWidth="1.7"/>
              <circle cx={x-1.8} cy={y-2.2} r="2.25" fill="#fff1c8"/>
            </g>)}
          </svg>
        </div>)}
      </div>
    </section>
    {beat === 2 && !complete && <>
      <div className={styles.actions}>
        <Action id="deal" disabled={!left} pick={() => distribute(1)}>
          <ArrowDown size={18} aria-hidden="true"/>{t('One in each cup', 'Una en cada vaso')}
        </Action>
        <Action id="undo" disabled={!rounds} pick={() => distribute(-1)}>
          <Undo2 size={17} aria-hidden="true"/>{t('Undo', 'Deshacer')}
        </Action>
      </div>
      {left === 0 && <Answer t={t} hint={hint} name="share" equation="42 ÷ 6 = ?" answer={7}
        prompt={t('How many counters are in each cup?', '¿Cuántas fichas hay en cada vaso?')}
        retry={t('Count the counters in just one cup. Six tells you how many cups there are.',
          'Cuenta las fichas de un solo vaso. El seis indica cuántos vasos hay.')}
        accept={() => solve(t('Each cup holds 7 counters. Six groups of 7 account for all 42.',
          'Cada vaso tiene 7 fichas. Seis grupos de 7 forman las 42 fichas.'))}/>}
    </>}
    {complete && <div className={styles.equation} data-div-expression>42 ÷ 6 = 7</div>}
  </>;
}

function Quotient({t, beat, complete, hint, solve}: Scene) {
  const [size, setSize] = useState(4);
  const active = beat === 2;
  function adjust(change: number) {
    setSize(size + change);
    hint('');
  }
  return <>
    <div className={styles.board}>
      <div className={styles.summary}>
        <span>{t('Equal groups', 'Grupos iguales')} <b>9</b></span>
        <span>{t('Target', 'Meta')} <b>54</b></span>
      </div>
      <div className={styles.groups} role="img" aria-label={active
        ? t('Nine groups with this many dots in each group', 'Nueve grupos con esta cantidad de puntos en cada grupo') + ' · ' + size
        : t('Nine groups of unknown size', 'Nueve grupos de tamaño desconocido')}>
        {indexes(9).map(i => <div key={i} data-div-group={i+1}>
          {active ? indexes(size).map(j => <i key={j} data-div-dot/>) : '?'}
        </div>)}
      </div>
      {beat > 0 && <div className={styles.readout} data-div-product aria-live="polite">
        {active ? '9 × ' + size + ' = ' + (9 * size) : '9 × ? = 54'}
      </div>}
    </div>
    {active && !complete && <>
      <Task prompt={t('Adjust all nine groups to make 54 dots.', 'Ajusta los nueve grupos para formar 54 puntos.')}>
        <Action id="less" disabled={size <= 1} pick={() => adjust(-1)}
          label={t('Remove one dot from every group', 'Quitar un punto de cada grupo')}><Minus size={20} aria-hidden="true"/></Action>
        <span>{size}{t(' per group', ' por grupo')}</span>
        <Action id="more" disabled={size >= 9} pick={() => adjust(1)}
          label={t('Add one dot to every group', 'Agregar un punto a cada grupo')}><Plus size={20} aria-hidden="true"/></Action>
      </Task>
      <Task prompt={t('What is 54 ÷ 9?', '¿Cuánto es 54 ÷ 9?')}>
        {[5,6,9].map(n => <Action key={n} id={'quotient-'+n} disabled={9 * size !== 54} pick={() => {
          if (n === size) solve(t('The missing factor is also the quotient. Each group has 6 dots.',
            'El factor que faltaba también es el cociente. Cada grupo tiene 6 puntos.'));
          else hint('9 × ' + n + ' = ' + (9 * n) + '. ' + t('Look for the factor that gives 54.', 'Busca el factor que da 54.'));
        }}>{n}</Action>)}
      </Task>
    </>}
    {complete && <div className={styles.equation} data-div-expression>54 ÷ 9 = 6</div>}
  </>;
}

// A row or column can be hidden in an equation without changing the array.
// The second pair in the fact-family challenge extends recall through 10 × 10.
const family = [
  ['6 × 8 = ?', 48], ['8 × 6 = ?', 48], ['48 ÷ 6 = ?', 8], ['48 ÷ 8 = ?', 6],
  ['10 × 10 = ?', 100], ['100 ÷ 10 = ?', 10],
] as const;
const boxes = [['7 × ? = 56', 8], ['56 ÷ ? = 8', 7], ['7 × 8 = ?', 56]] as const;

function Facts({t, beat, complete, hint, solve, missing}: Scene & {missing: boolean}) {
  const [index, setIndex] = useState(0);
  const facts = missing ? boxes : family;
  const challenge = !missing && index >= 4;
  const swapped = !missing && (index === 1 || index === 3);
  const rows = missing ? 7 : challenge ? 10 : swapped ? 8 : 6;
  const across = challenge ? 10 : swapped ? 6 : 8;
  const current = facts[index];
  const full = (i: number) => facts[i][0].replace('?', String(facts[i][1]));
  const prompt = missing ? [
    t('Find the number in each row.', 'Halla cuántos hay en cada fila.'),
    t('How many rows have 8 dots each?', '¿Cuántas filas tienen 8 puntos cada una?'),
    t('Find the total number of dots.', 'Halla el número total de puntos.'),
  ][index] : challenge ? t('Try the tens fact family.', 'Prueba ahora con la familia del diez.') :
    t('Complete the facts for 6, 8 and 48.', 'Completa las operaciones con 6, 8 y 48.');
  const retry = missing ? [
    t('Share 56 equally among 7 rows.', 'Reparte 56 por igual en 7 filas.'),
    t('Divide 56 by 8 to count the groups.', 'Divide 56 entre 8 para contar los grupos.'),
    t('Add all seven rows of eight.', 'Suma las siete filas de ocho.'),
  ][index] : current?.[0].includes('÷')
    ? t('Multiply your answer by the divisor. Do you get the original total?',
      'Multiplica tu respuesta por el divisor. ¿Obtienes el total inicial?')
    : t('Count by the number of dots across a row.', 'Cuenta de acuerdo con la cantidad de puntos de cada fila.');
  return <>
    <div className={styles.factBoard}>
      <div className={styles.array} role="img" key={rows} style={columns(across)} data-div-rows={rows}
        aria-label={rows + t(' rows of ', ' filas de ') + across + t(' dots', ' puntos')}>
        {indexes(rows * across).map(i => <i key={i} data-even={Math.floor(i/across) % 2 === 0}/>)}
      </div>
      <div className={styles.facts} aria-live="polite">
        {facts.map(([equation], i) => {
          if (!missing && ((i >= 4 && !challenge) || (i >= 2 && beat === 0))) return null;
          const [before, after] = equation.split('?');
          return <span key={equation} data-div-fact={i} data-solved={i < index} data-active={beat === 2 && i === index}>
            {i < index ? full(i) : <>{before}<b className={styles.unknown}>?</b>{after}</>}
          </span>;
        })}
      </div>
    </div>
    {beat === 1 && missing && <strong>{t('The same array shows the size of a row, the number of rows and the total.',
      'El mismo arreglo muestra el tamaño de cada fila, el número de filas y el total.')}</strong>}
    {beat === 2 && !complete && (current
      ? <Answer t={t} hint={hint} name={(missing ? 'box' : 'fact') + index} prompt={prompt}
          equation={current[0]} answer={current[1]} retry={retry} accept={() => {
            setIndex(index + 1);
            if (!missing && index + 1 === facts.length) solve(t('Switch the factors to multiply. Divide the product to find either factor.',
              'Intercambia los factores al multiplicar. Divide el producto para hallar cualquiera de los factores.'));
          }}/>
      : <Task prompt={t('Which multiplication checks 56 ÷ 7 = 8?', '¿Qué multiplicación comprueba que 56 ÷ 7 = 8?')}>
          {[6,7,8].map(n => <Action key={n} id={'verify-'+n} pick={() => {
            if (n === 7) solve(t('The divisor times the quotient gives the original total.',
              'El divisor multiplicado por el cociente da el total inicial.'));
            else hint(t('Use the divisor 7 and the quotient 8 to recover 56.', 'Usa el divisor 7 y el cociente 8 para recuperar 56.'));
          }}>{n} × 8 = {n * 8}</Action>)}
        </Task>)}
    {complete && <div className={styles.equation} data-div-expression>
      {missing ? '7 × 8 = 56' : '6 × 8 = 8 × 6 = 48'}
    </div>}
  </>;
}

function Rolls({t, beat, complete, hint, solve}: Scene) {
  const [total, setTotal] = useState(false);
  const [parts, setParts] = useState(0);
  const ready = parts === 6;
  function divide(n: number) {
    setParts(n);
    hint(n === 6 ? '' : n === 4
      ? t('Four counts the trays. Each table needs a section.', 'Cuatro es el número de bandejas. Cada mesa necesita una sección.')
      : t('Nine counts rolls on a tray. Count the tables instead.', 'Nueve es la cantidad de panes por bandeja. Cuenta las mesas.'));
  }
  return <>
    <div className={styles.board}>
      <strong>{t('4 trays of 9 rolls', '4 bandejas de 9 panes')}</strong>
      <div className={styles.trays} role="img" aria-label={t('Four trays, nine rolls on each tray', 'Cuatro bandejas con nueve panes en cada una')}>
        {indexes(4).map(i => <span data-div-tray key={i}>{indexes(9).map(j => <i key={j}/>)}</span>)}
      </div>
      <div className={styles.strips}>
        <div style={columns(4)}>{indexes(4).map(i => <b key={i}>9</b>)}</div>
        {beat > 0 && <div style={columns(parts || 1)}>{indexes(parts || 1).map(i => <b data-div-part key={i}>
          {complete ? '6' : parts ? '?' : t('Share among 6 tables', 'Repartir entre 6 mesas')}
        </b>)}</div>}
      </div>
    </div>
    {total && <div className={styles.equation} data-div-expression>
      <span>4 × 9 = 36</span>{complete && <span>36 ÷ 6 = 6</span>}
    </div>}
    {beat === 2 && !complete && (!total
      ? <Answer t={t} hint={hint} name="rolls" prompt={t('How many rolls are there in all?', '¿Cuántos panes hay en total?')}
          equation="4 × 9 = ?" answer={36} retry={t('Count by nines across the four trays.', 'Cuenta de nueve en nueve en las cuatro bandejas.')}
          accept={() => setTotal(true)}/>
      : !ready ? <Task prompt={t('Divide the lower strip into one part per table.', 'Divide la tira de abajo en una parte por mesa.')}>
          {[4,6,9].map(n => <Action key={n} id={'parts-'+n} pick={() => divide(n)}>{n}{t(' parts', ' partes')}</Action>)}
        </Task>
      : <Answer t={t} hint={hint} name="table" prompt={t('How many rolls go to each table?', '¿Cuántos panes recibe cada mesa?')}
          equation="36 ÷ 6 = ?" answer={6} retry={t('What number repeated six times gives 36?', '¿Qué número repetido seis veces da 36?')}
          accept={() => solve(t('Both strips hold 36 rolls. Each of the 6 tables receives 6 rolls.',
            'Las dos tiras representan 36 panes. Cada una de las 6 mesas recibe 6 panes.'))}/>)}
  </>;
}

// Assign every bead a stable color by source bag. Regrouping into bracelets
// preserves the same 48 colors in the same order.
const colors = ['#097b77', '#bd5c20', '#345dc0', '#9147a6'];
function Bead({id, x, y}: {id: number; x: number; y: number}) {
  return <g data-div-bead={id} transform={'translate(' + x + ' ' + y + ')'}>
    <circle r="7.6" fill={colors[Math.floor(id / 6) % colors.length]} stroke="#fff" strokeWidth="1"/>
    <circle cx="-2.2" cy="-2.2" r="1.8" fill="white" fillOpacity=".8"/>
  </g>;
}

function Bracelets({t, beat, complete, hint, solve}: Scene) {
  const [counted, setCounted] = useState(false);
  const [strung, setStrung] = useState(false);
  return <>
    <div className={styles.board}>
      <strong>{strung ? t('4 beads per bracelet', '4 cuentas por pulsera') : t('8 bags of 6 beads', '8 bolsas con 6 cuentas cada una')}</strong>
      {!strung ? <div className={styles.bags}>
        {indexes(8).map(i => <svg key={i} viewBox="0 0 68 78" role="img" data-div-bag
          aria-label={t('Bag with six beads', 'Bolsa con seis cuentas')}>
          <path d="M21 4L28 7L34 3L40 7L47 4L43 17Q65 31 64 58Q64 73 51 74H17Q4 73 4 58Q3 31 25 17Z"
            fill="#fbe3ac" stroke="#a36c27" strokeWidth="2.2" strokeLinejoin="round"/>
          <path d="M23 17H44Q55 4 58 16Q57 25 44 17L52 28" fill="none" stroke="#835624" strokeWidth="3" strokeLinecap="round"/>
          {indexes(6).map(j => <Bead key={j} id={6*i+j} x={17+17*(j%3)} y={41+17*Math.floor(j/3)}/>)}
        </svg>)}
      </div> : <div className={styles.bracelets}>
        {indexes(12).map(i => <svg key={i} viewBox="0 0 56 56" role="img" data-div-bracelet
          aria-label={t('Bracelet with four beads', 'Pulsera de cuatro cuentas')}>
          <circle cx="28" cy="28" r="18" fill="none" stroke="#637ea3" strokeWidth="3"/>
          {[[28,10],[46,28],[28,46],[10,28]].map(([x,y],j) => <Bead key={j} id={i*4+j} x={x} y={y}/>)}
        </svg>)}
      </div>}
      {beat > 0 && !strung && <div className={styles.caption}>{t('Use 4 beads per bracelet.', 'Usa 4 cuentas por pulsera.')}</div>}
    </div>
    {counted && <div className={styles.equation} data-div-expression>
      <span>8 × 6 = 48</span>{complete && <span>48 ÷ 4 = 12</span>}
    </div>}
    {beat === 2 && !complete && (!counted
      ? <Answer t={t} hint={hint} name="beads" prompt={t('How many beads are there in all?', '¿Cuántas cuentas hay en total?')}
          equation="8 × 6 = ?" answer={48} retry={t('Combine all eight groups of six before making bracelets.',
            'Junta los ocho grupos de seis antes de hacer las pulseras.')} accept={() => setCounted(true)}/>
      : !strung ? <Task prompt={t('Choose how many beads to string on each bracelet.', 'Elige cuántas cuentas ensartar en cada pulsera.')}>
          {[3,4,6].map(n => <Action key={n} id={'size-'+n} pick={() => {
            if (n === 4) {hint(''); setStrung(true);}
            else hint(n === 6
              ? t('Six is the size of a bag. Check how many beads one bracelet needs.',
                'Seis es la cantidad por bolsa. Revisa cuántas cuentas lleva una pulsera.')
              : t('Each bracelet needs one more bead than that.', 'Cada pulsera necesita una cuenta más.'));
          }}>{n}</Action>)}
        </Task>
      : <Answer t={t} hint={hint} name="bracelets" prompt={t('How many bracelets can you make?', '¿Cuántas pulseras puedes hacer?')}
          equation="48 ÷ 4 = ?" answer={12} retry={t('Count groups of four. Each complete group makes one bracelet.',
            'Cuenta los grupos de cuatro. Cada grupo completo forma una pulsera.')}
          accept={() => solve(t('12 bracelets use exactly 48 beads because 12 × 4 = 48.',
            '12 pulseras usan exactamente 48 cuentas porque 12 × 4 = 48.'))}/>)}
  </>;
}

const scenes: Record<string, (props: Scene) => ReactNode> = {
  '3.4H': Cups, '3.4J': Quotient, '3.4F': props => <Facts {...props} missing={false}/>,
  '3.5D': props => <Facts {...props} missing/>, '3.5B': Rolls, '3.4K': Bracelets,
};

export function DivisionLab({code, locale, beat, onExplore}: Props) {
  const [complete, setComplete] = useState(false);
  const [message, setMessage] = useState('');
  const Activity = scenes[code];
  if (!Activity) throw new Error('Unknown division activity ' + code);
  function solve(text: string) {
    if (complete || beat !== 2) return;
    setMessage(text);
    setComplete(true);
    onExplore();
  }
  return <div className={styles.lab} lang={locale} data-division-lab={code}
    data-lab-beat={beat} data-lab-complete={complete}>
    <Activity t={(en, es) => locale === 'es' ? es : en} beat={beat} complete={complete} hint={setMessage} solve={solve}/>
    <div className={styles.feedback} data-div-feedback={complete ? 'success' : 'hint'} role="status">
      {message && (complete ? <Check size={19} strokeWidth={3} aria-hidden="true"/> : <Lightbulb size={19} aria-hidden="true"/>)}
      {message}
    </div>
  </div>;
}

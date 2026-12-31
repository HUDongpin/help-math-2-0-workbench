'use client';

import {Check, Lightbulb} from 'lucide-react';
import {useState, type ReactNode} from 'react';

import styles from './multiplication-lab.module.css';

type LabProps = {
  code: string;
  locale: 'en' | 'es';
  beat: number;
  onExplore: () => void;
};
type Scene = {
  t: (en: string, es: string) => string;
  beat: number;
  complete: boolean;
  hint: (message: string) => void;
  solve: (message: string) => void;
};

function Task({prompt, children}: {prompt: string; children: ReactNode}) {
  return <div className={styles.task} role="group" aria-label={prompt}>
    <strong aria-live="polite">{prompt}</strong>
    <div className={styles.actions}>{children}</div>
  </div>;
}

function Choice({id, children, pick, disabled}: {
  id: string; children: ReactNode; pick: () => void; disabled?: boolean;
}) {
  return <button className={styles.choice} data-mult-action={id} type="button"
    disabled={disabled} onClick={pick}>{children}</button>;
}

function Equation({children}: {children: ReactNode}) {
  return <div className={styles.equation} data-mult-expression aria-live="polite">{children}</div>;
}

function DotArray({t, beat, complete, hint, solve}: Scene) {
  const [rows, setRows] = useState(0);
  const drawing = rows < 7;
  function draw(n: number) {
    if (n !== 8) {
      hint(n === 7
        ? t('Seven counts the rows. Count the spaces across one row.', 'Siete es el número de filas. Cuenta los espacios de una fila.')
        : t('Nine dots would leave one outside the row.', 'Con nueve puntos, uno quedaría fuera de la fila.'));
      return;
    }
    hint('');
    setRows(rows + 1);
  }
  function total(n: number) {
    if (n === 56) solve(t('Seven groups of eight make 56 dots.', 'Siete grupos de ocho forman 56 puntos.'));
    else hint(n === 48
      ? t('48 dots fill six rows. Add one more row of eight.', 'Con 48 puntos llenas seis filas. Suma otra fila de ocho.')
      : t('64 dots would fill eight rows. How many rows did you draw?', 'Con 64 puntos llenarías ocho filas. ¿Cuántas filas dibujaste?'));
  }
  return <>
    <div className={styles.array} data-mult-rows={rows} role="img"
      aria-label={t('Seven rows of eight spaces. Rows drawn: ', 'Siete filas de ocho espacios. Filas dibujadas: ') + rows}>
      <div className={styles.arrayHead}>
        <span>{t('Row', 'Fila')}</span><strong>{t('8 dots per row', '8 puntos por fila')}</strong>
        <span>{t('Total', 'Total')}</span>
      </div>
      {Array.from({length: 7}, (_, i) => {
        const model = beat === 1 && !i;
        const filled = i < rows;
        return <div className={styles.dotRow} key={i} data-current={beat > 0 && rows === i}
          data-painted={filled} data-example={model}>
          <b>{i + 1}</b>
          <div>{Array.from({length: 8}, (_, j) =>
            <i data-mult-dot={filled} key={j} style={{animationDelay: j * 24 + 'ms'}}/>)}</div>
          <strong>{filled || model ? i === 6 && !complete ? '?' : (i+1)*8 : '·'}</strong>
        </div>;
      })}
    </div>
    <Equation>7 × 8 = {complete ? '56' : '?'}</Equation>
    {beat === 2 && !complete && (drawing
      ? <Task prompt={t('How many dots will you draw in row ', '¿Cuántos puntos dibujarás en la fila ') + (rows+1) + '?'}>
          {[7,8,9].map(n => <Choice key={n} id={'row-'+n} pick={() => draw(n)}>+{n}</Choice>)}
        </Task>
      : <Task prompt={t('How many dots are in all seven rows?', '¿Cuántos puntos hay en las siete filas?')}>
          {[48,56,64].map(n => <Choice key={n} id={'total-'+n} pick={() => total(n)}>{n}</Choice>)}
        </Task>)}
  </>;
}

function Jumps({t, beat, complete, hint, solve}: Scene) {
  const [jumps, setJumps] = useState(0);
  const point = jumps * 6;
  const landings = [0,6,12,18,24];
  function land(n: number) {
    if (n !== point + 6) {
      hint(t('Start at ', 'Empieza en ') + point + t(' and move six spaces to the right.', ' y avanza seis espacios a la derecha.'));
      return;
    }
    hint('');
    setJumps(jumps + 1);
  }
  return <>
    <div className={styles.line}>
      <svg viewBox="0 0 500 112" aria-label={t('Number line from 0 to 24. Current position ', 'Recta numérica del 0 al 24. Posición actual ') + point}
        role="img">
        <path d="M23 87H480m-10-7 10 7-10 7" fill="none" stroke="#284d7b" strokeWidth="3"/>
        {Array.from({length: 25}, (_, k) => {
          const x = 50 + k * 100 / 6;
          return <path key={k} d={'M'+x+' 87v'+(k%6 ? 8 : 17)} stroke="#284d7b" strokeWidth={k%6 ? 1.7 : 3}/>;
        })}
        {beat > 0 && landings.slice(0,4).map((n, i) =>
          <g key={n} transform={'translate('+(50+i*100)+' 0)'} data-mult-jump={i<jumps}>
            <path d="M0 77Q50 -7 100 77" className={styles.arc} pathLength="100"/>
            <path d="M86 72L100 78L100 63" stroke="currentColor" strokeWidth="3.5" fill="none"/>
            <text x="50" y="25" textAnchor="middle" fill="currentColor" fontWeight="740" fontSize="22">+6</text>
          </g>)}
        <circle cx={50+jumps*100} cy="87" r="9" stroke="#633c04" strokeWidth="3" fill="#ffce62"/>
      </svg>
      <div className={styles.landings} role="group" aria-label={t('Landing points', 'Puntos de llegada')}>
        {landings.map(n=>beat === 2 && jumps < 4
          ? <Choice key={n} id={'land-'+n} disabled={n<=point} pick={()=>land(n)}>{n}</Choice>
          : <b key={n}>{n}</b>)}
      </div>
    </div>
    <Equation>{complete ? '4 × 6 = 6 + 6 + 6 + 6 = 24' : '4 × 6 = ?'}</Equation>
    {beat === 2 && !complete && (jumps < 4
      ? <strong aria-live="polite">
          {t('Jump ', 'Salto ')}{jumps+1}{t(' of 4. Choose the point six spaces after ', ' de 4. Elige el punto seis espacios después de ')}{point}.
        </strong>
      : <Task prompt={t('Which sum matches these four jumps?', '¿Qué suma representa estos cuatro saltos?')}>
          <Choice id="sum-fours" pick={()=>hint(t('That also makes 24, but it shows six jumps of four.',
            'Esa suma también da 24, pero representa seis saltos de cuatro.'))}>4 + 4 + 4 + 4 + 4 + 4</Choice>
          <Choice id="sum-sixes" pick={()=>solve(t('Four jumps of six land on 24.', 'Con cuatro saltos de seis llegas a 24.'))}>
            6 + 6 + 6 + 6
          </Choice>
        </Task>)}
  </>;
}

function PencilPack({full, model=false}: {full: boolean; model?: boolean}) {
  return <svg className={styles.pack} viewBox="0 0 96 110" data-mult-pack={full} aria-hidden="true">
    <rect x="1" y="1" width="94" height="108" rx="9" fill={full ? '#fff8e5' : '#f3f8ff'}
      stroke={full ? '#e4a633' : '#7c9bbc'} strokeWidth="2" strokeDasharray={full?'none':'5 4'}/>
    {(full || model) && <g opacity={model ? .46 : 1}>
      {Array.from({length:8},(_,j)=><g key={j} data-mult-pencil={full} transform={'translate('+(6+j*11)+' 7)'}>
        <path d="M0 16L4 0L8 16Z" fill="#dca66c"/>
        <path d="M2 8L4 0L6 8Z" fill="#263448"/>
        <rect y="16" width="8" height="72" rx="1" fill={j%2 ? '#d48706' : '#137f80'}/>
        <path d="M2 17V87" stroke={j%2 ? '#ffdd74' : '#8de0d3'} strokeWidth="2"/>
        <rect y="88" width="8" height="8" rx="2" fill="#de626d"/>
        <rect y="83" width="8" height="6" fill="#8a9db7"/>
      </g>)}
    </g>}
    {full && <>
      <rect x="4" y="54" width="88" height="24" fill="#254f8b" rx="4"/>
      <text x="48" y="73" fontSize="20" fontWeight="750" textAnchor="middle" fill="white">8</text>
    </>}
  </svg>;
}

function Pencils({t, beat, complete, hint, solve}: Scene) {
  const [copies,setCopies] = useState(0);
  const [counted,setCounted] = useState(false);
  function count(n: number) {
    if (n === 24) {
      setCounted(true);
      hint('');
    } else hint(n===11
      ? t('You added three pencils. Each new group has eight pencils.', 'Sumaste tres lápices. Cada grupo nuevo tiene ocho lápices.')
      : t('Count only the groups in the large box.', 'Cuenta solo los grupos de la caja grande.'));
  }
  return <>
    <div className={styles.boxes}>
      <div>
        <strong>{t('Small box', 'Caja pequeña')}</strong>
        <div className={styles.box} role="img" aria-label={t('Eight pencils', 'Ocho lápices')}><PencilPack full/></div>
      </div>
      <div>
        <strong>{t('Large box', 'Caja grande')}</strong>
        <div className={styles.box} role="img" data-mult-copies={copies}
          aria-label={beat === 1 ? t('Three groups of eight pencils', 'Tres grupos de ocho lápices')
            : copies + t(' groups of eight pencils', ' grupos de ocho lápices')}>
          {[0,1,2].map(k=><PencilPack key={k} model={beat===1} full={copies>k}/>)}
        </div>
      </div>
    </div>
    <Equation>3 × 8 = {counted ? '24' : '?'}</Equation>
    {beat === 2 && !complete && (copies < 3
      ? <Task prompt={t('Make three groups of eight in the large box.', 'Forma tres grupos de ocho en la caja grande.')}>
          <Choice id="copy" pick={()=>setCopies(copies+1)}>
            {t('Add a group of 8', 'Añadir un grupo de 8')} · {copies}/3
          </Choice>
        </Task>
      : !counted ? <Task prompt={t('How many pencils are in the large box?', '¿Cuántos lápices hay en la caja grande?')}>
          {[11,24,32].map(n=><Choice key={n} id={'count-'+n} pick={()=>count(n)}>{n}</Choice>)}
        </Task>
      : <Task prompt={t('How does 24 compare with 8?', '¿Cómo se compara 24 con 8?')}>
          <Choice id="more" pick={()=>hint(t('Three more than eight is eleven. Count whole groups of eight.',
            'Ocho más tres son once. Cuenta grupos completos de ocho.'))}>{t('3 more', '3 más')}</Choice>
          <Choice id="times" pick={()=>solve(t('The large box holds 3 times as many pencils as the small box.',
            'La caja grande tiene 3 veces la cantidad de lápices de la pequeña.'))}>{t('3 times as many', '3 veces la cantidad')}</Choice>
        </Task>)}
  </>;
}

function Pairs({t, beat, complete, hint, solve}: Scene) {
  const [step,setStep] = useState(0);
  const values = [0,47,68];
  function remainder(n: number) {
    if (values[step]%2 !== n) {
      hint(step===0 ? t('If you start with nothing, can there be a dot left over?',
        'Si empiezas sin puntos, ¿puede sobrar alguno?') : t('Look outside the pairs. Is there a single dot?',
        'Mira fuera de las parejas. ¿Queda algún punto solo?'));
      return;
    }
    hint('');
    setStep(step+1);
  }
  return <>
    <div className={styles.sets}>
      {values.map((value,i)=>{
        const pairs = Math.floor(value/2);
        const extra = value%2;
        return <div key={value} data-mult-set={value} className={styles.set} data-current={beat===2&&step===i}>
          <b>{value}</b>
          <div className={styles.counters} role="img" aria-label={beat===0
              ? value+t(' dots', ' puntos') : pairs+t(' pairs. Left over: ', ' parejas. Sobran: ')+extra}>
            {value===0 && <strong>{t('No dots', 'Sin puntos')}</strong>}
            {Array.from({length:pairs},(_,j)=><span data-mult-pair key={j}><i/><i/></span>)}
            {extra===1 && <span data-mult-single><i/></span>}
          </div>
          <div className={styles.remainder}>
            {beat===0 ? value+' ÷ 2' : <>
              <span>{pairs}{t(' pairs', ' parejas')}</span>
              <span>{t('Remainder', 'Residuo')} <strong data-mult-remainder>{i<step ? extra : '?'}</strong></span>
            </>}
          </div>
        </div>;
      })}
    </div>
    {beat===2 && !complete && (step<3
      ? <Task prompt={t('What is the remainder when you divide ', '¿Cuál es el residuo al dividir ')+values[step]+t(' by 2?', ' entre 2?')}>
          {[0,1].map(n=><Choice id={'remainder-'+n} key={n} pick={()=>remainder(n)}>{n}</Choice>)}
        </Task>
      : <Task prompt={t('Which numbers are even?', '¿Qué números son pares?')}>
          <Choice id="only-68" pick={()=>hint(t('Zero has no remainder either.', 'Al dividir cero tampoco queda residuo.'))}>
            {t('Only 68', 'Solo 68')}
          </Choice>
          <Choice id="even" pick={()=>solve(t('Zero and 68 divide by two with no remainder. The one dot left over makes 47 odd.',
            'Al dividir 0 y 68 entre dos no queda residuo. Sobra un punto al dividir 47, así que es impar.'))}>
            {t('0 and 68', '0 y 68')}
          </Choice>
          <Choice id="both" pick={()=>hint(t('47 leaves one dot without a partner.', 'En 47 queda un punto sin pareja.'))}>
            {t('47 and 68', '47 y 68')}
          </Choice>
        </Task>)}
    {complete && <Equation>
      <span>0 = 2 × 0 + 0</span><span>47 = 2 × 23 + 1</span><span>68 = 2 × 34 + 0</span>
    </Equation>}
  </>;
}

function Bike() {
  return <svg className={styles.bike} data-mult-bike viewBox="0 0 74 48" aria-hidden="true">
    {[15,59].map(cx=><g key={cx} data-mult-wheel transform={'translate('+cx+' 32)'}>
      <circle r="13" fill="#fff" stroke="#254875" strokeWidth="3"/>
      <path d="M0-11V11M-11 0H11M-8-8L8 8M-8 8L8-8" stroke="#9ebdd5" strokeWidth="1.5"/>
    </g>)}
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d="M15 32L28 14H51L35 32Z M26 9L35 32M48 5L59 32" stroke="#118171" strokeWidth="3.6"/>
      <path d="M20 8H31M48 5H56" stroke="#244576" strokeWidth="4"/>
      <circle cx="35" cy="32" r="4" stroke="#a05b03" fill="#fac250" strokeWidth="2"/>
      <path d="M35 32L39 38H44" stroke="#244576" strokeWidth="2"/>
    </g>
  </svg>;
}

function Wheels({t, beat, complete, hint, solve}: Scene) {
  const bikes = [1,2,3,5];
  const [entries,setEntries] = useState(['','','','']);
  const [wrong,setWrong] = useState(-1);
  const [checked,setChecked] = useState(false);
  const prompt = t('Fill in the number of wheels for each row.', 'Completa cada fila con el número de ruedas.');
  function check() {
    if (checked || entries.some(n=>!n)) return;
    const i = entries.findIndex((value,k)=>!/^\d{1,3}$/.test(value) || Number(value)!==bikes[k]*2);
    setWrong(i);
    if (i < 0) {
      setChecked(true);
      hint('');
    } else hint(i === 3
      ? t('The last row skips from three bikes to five. Count both wheels on every bike.',
        'La última fila pasa de tres bicicletas a cinco. Cuenta las dos ruedas de cada bicicleta.')
      : t('Count two wheels for every bike in the highlighted row.', 'Cuenta dos ruedas por cada bicicleta de la fila marcada.'));
  }
  return <>
    {beat===0 ? <div className={styles.oneBike} role="img" aria-label={t('One bike with two wheels', 'Una bicicleta con dos ruedas')}>
      <Bike/><b>{t('1 bike · 2 wheels', '1 bicicleta · 2 ruedas')}</b>
    </div> : <form className={styles.wheels} onSubmit={event=>{event.preventDefault();check();}}>
      <table aria-label={prompt}>
        <thead><tr><th scope="col">{t('Bikes', 'Bicicletas')}</th><th scope="col">{t('Wheels', 'Ruedas')}</th></tr></thead>
        <tbody>{bikes.map((n,i)=><tr key={n} data-invalid={i===wrong}>
          <th scope="row"><div className={styles.fleet}><span>{n}</span>
            {Array.from({length:n},(_,k)=><Bike key={k}/>)}
          </div></th>
          <td>{beat===1 ? n===1 ? 2 : '?' : <input
            data-mult-wheels={n} inputMode="numeric" maxLength={3} required autoComplete="off"
            aria-label={n===1 ? t('Wheels on one bike', 'Ruedas de una bicicleta')
              : t('Wheels on ', 'Ruedas de ')+n+t(' bikes', ' bicicletas')}
            aria-invalid={i===wrong} value={entries[i]} readOnly={checked}
            onChange={event=>{
              setEntries(entries.map((value,k)=>k===i ? event.currentTarget.value : value));
              setWrong(-1);
              hint('');
            }}/>}</td>
        </tr>)}</tbody>
      </table>
      {beat===2 && !checked && <div className={styles.actions}>
        <strong>{prompt}</strong>
        <button type="submit" data-mult-action="check-wheels" className={styles.choice}
          disabled={entries.some(n=>!n)}>{t('Check table', 'Comprobar tabla')}</button>
      </div>}
    </form>}
    {checked && !complete && <Task prompt={t('Which rule gives the number of wheels?', '¿Qué regla da el número de ruedas?')}>
      <Choice id="add-two" pick={()=>hint(t('Three plus two makes five. Look at the wheels on three bikes.',
        'Tres más dos son cinco. Mira las ruedas de tres bicicletas.'))}>
        {t('Bikes + 2', 'Bicicletas + 2')}
      </Choice>
      <Choice id="double" pick={()=>solve(t('Double the number of bikes to get the number of wheels.',
        'Duplica el número de bicicletas para obtener el número de ruedas.'))}>
        {t('Bikes × 2', 'Bicicletas × 2')}
      </Choice>
    </Task>}
    {complete && <Equation>{bikes.map(n=><span key={n}>({n}, {2*n})</span>)}</Equation>}
  </>;
}

function Regroup({t, beat, complete, hint, solve}: Scene) {
  const [phase,setPhase] = useState(0);
  const regrouped = phase >= 2;
  const product = phase >= 3;
  const prompts = [
    t('Multiply the ones. What is 4 × 7?', 'Multiplica las unidades. ¿Cuánto es 4 × 7?'),
    t('Regroup 28 ones. What should you carry and write?', 'Reagrupa 28 unidades. ¿Qué llevas y qué escribes?'),
    t('Four groups of 2 tens, plus the 2 tens you carried. How many tens?', 'Cuatro grupos de 2 decenas, más las 2 que llevas. ¿Cuántas decenas hay?'),
    t('Check by splitting 27 into 20 and 7. Which sum works?', 'Comprueba separando 27 en 20 y 7. ¿Qué suma funciona?'),
  ];
  function advance() {
    hint('');
    setPhase(phase+1);
  }
  return <>
    <div className={styles.algorithm}>
      <div className={styles.vertical} role="img" aria-label={t('27 times 4','27 por 4')+
        (regrouped ? t('. Carry 2 tens. Write 8 ones.', '. Lleva 2 decenas. Escribe 8 unidades.') : '')+
        (product ? t(' Product 108.', ' Producto 108.') : '')}>
        <div className={styles.places}>
          <span/>{[t('Hundreds','Centenas'),t('Tens','Decenas'),t('Ones','Unidades')].map(p=><span key={p}>{p}</span>)}
        </div>
        <div className={styles.carry}><span/><span/><b data-mult-carry>{regrouped && '2'}</b><span/></div>
        <div><span/><span/><b data-focus={phase===2}>2</b><b data-focus={beat>0 && phase<2}>7</b></div>
        <div><b>×</b><span/><span/><b>4</b></div>
        <div className={styles.product} data-mult-product>
          <span/><b>{product && '1'}</b><b>{product && '0'}</b><b>{regrouped ? '8' : '?'}</b>
        </div>
      </div>
      <div className={styles.blocks} role="img" aria-label={t('Four rows, each with two tens and seven ones.',
        'Cuatro filas, cada una con dos decenas y siete unidades.')}>
        <div className={styles.parts}><b>20</b><b>7</b></div>
        {[1,2,3,4].map(row=><div key={row} className={styles.blockRow}>
          <div data-focus={phase===2}><i data-mult-ten/><i data-mult-ten/></div>
          <div data-focus={beat>0 && phase<2}>{Array.from({length:7},(_,i)=><i data-mult-one key={i}/>)}</div>
        </div>)}
        <div className={styles.parts}>
          <b>20 × 4{complete && ' = 80'}</b>
          <b>7 × 4{phase>0 && ' = 28'}</b>
        </div>
      </div>
    </div>
    {beat>0 && <Equation>{complete ? '27 × 4 = 80 + 28 = 108'
      : ['4 × 7 = ?', '4 × 7 = 28', '4 × 2 + 2 = ?', '27 × 4 = 108'][phase]}</Equation>}
    {beat===2 && !complete && <Task prompt={prompts[phase]}>
      {phase===0 && [21,28,32].map(n=><Choice key={n} id={'ones-'+n} pick={()=> n===28 ? advance()
        : hint(t('Count the four groups of seven single squares.', 'Cuenta los cuatro grupos de siete cuadros sueltos.'))}>{n}</Choice>)}
      {phase===1 && <>
        <Choice id="carry-8" pick={()=>hint(t('Eight tens already make 80. How many full tens fit in 28?',
          'Ocho decenas ya son 80. ¿Cuántas decenas completas hay en 28?'))}>
          {t('Carry 8, write 2', 'Llevo 8, escribo 2')}
        </Choice>
        <Choice id="carry-2" pick={advance}>{t('Carry 2, write 8', 'Llevo 2, escribo 8')}</Choice>
      </>}
      {phase===2 && [8,10,12].map(n=><Choice key={n} id={'tens-'+n} pick={()=>n===10 ? advance()
        : hint(n===8 ? t('Remember the 2 tens above the tens column.', 'Recuerda las 2 decenas que llevas.')
          : t('Add the 2 extra tens just once.', 'Suma las 2 decenas adicionales una sola vez.'))}>{n}</Choice>)}
      {phase===3 && <>
        <Choice id="units" pick={()=>hint(t('The 2 in 27 represents two tens. Find 20 × 4.', 'El 2 en 27 representa dos decenas. Calcula 20 × 4.'))}>8 + 28</Choice>
        <Choice id="partial-products" pick={()=>solve(t('Ten tens make one hundred. Both methods give 108.',
          'Diez decenas forman una centena. Ambos métodos dan 108.'))}>80 + 28</Choice>
        <Choice id="ones-only" pick={()=>hint(t('Use all 28 ones, including the ones you regrouped.',
          'Usa las 28 unidades, incluso las que reagrupaste.'))}>80 + 8</Choice>
      </>}
    </Task>}
  </>;
}

const scenes: Record<string, (props: Scene) => ReactNode> = {
  '3.4D': DotArray, '3.4E': Jumps, '3.5C': Pencils, '3.4I': Pairs, '3.5E': Wheels, '3.4G': Regroup,
};

export function MultiplicationLab({code,locale,beat,onExplore}: LabProps) {
  const [complete,setComplete] = useState(false);
  const [feedback,setFeedback] = useState('');
  const Activity = scenes[code];
  if (!Activity) throw new Error('Unknown multiplication activity '+code);
  function solve(message: string) {
    if (complete || beat!==2) return;
    setComplete(true);
    setFeedback(message);
    onExplore();
  }
  return <div className={styles.lab} data-multiplication-lab={code} lang={locale}
    data-lab-beat={beat} data-lab-complete={complete}>
    <Activity t={(en,es)=>locale==='es'?es:en} beat={beat} complete={complete} hint={setFeedback} solve={solve}/>
    <div className={styles.feedback} role="status" data-mult-feedback={complete?'success':feedback?'hint':'idle'}>
      {feedback && (complete ? <Check size={19} aria-hidden="true"/> : <Lightbulb size={19} aria-hidden="true"/>)}
      {feedback}
    </div>
  </div>;
}

'use client';

import {useState, type ReactNode} from 'react';
import {ArrowLeft, Check, Lightbulb} from 'lucide-react';
import styles from './products-lab.module.css';

type Props = {
  code: string; locale: 'en' | 'es'; beat: number;
  onExplore: (firstReasonIndex?: number) => void;
  savedReason?: number;
};
type Scene = {
  t: (en: string, es: string) => string;
  beat: number; complete: boolean; savedReason?: number;
  hint: (message: string) => void;
  solve: (message: string, reason?: number) => void;
};
type Field = [id: string, label: string, expected: number];
const indexes = (count: number) => Array.from({length: count}, (_, i) => i);
const format = (n: number) => n.toLocaleString('en-US');

function Action({id, children, pick}: {id: string; children: ReactNode; pick: () => void}) {
  return <button type="button" className={styles.button} data-product-action={id} onClick={pick}>{children}</button>;
}

function Task({prompt, children}: {prompt: string; children: ReactNode}) {
  return <div className={styles.task} role="group" aria-label={prompt}>
    <strong aria-live="polite">{prompt}</strong>
    <div className={styles.controls}>{children}</div>
  </div>;
}

// Use the Texas workbook notation in both languages. A misplaced comma,
// decimal point or unit must never silently turn into a correct integer.
function Entries({scene, name, prompt, fields, retry, advance}: {
  scene: Scene; name: string; prompt: string; fields: Field[];
  retry: string; advance: () => void;
}) {
  const {t, hint} = scene;
  const [values, setValues] = useState(() => fields.map(() => ''));
  const [invalid, setInvalid] = useState(-1);
  const ready = values.every(s => s.trim());
  return <form className={styles.task} data-product-task={name} onSubmit={event => {
    event.preventDefault();
    if (!ready) return;
    const numeric = values.map(s => /^(?:\d{1,6}|[1-9]\d{0,2},\d{3})$/.test(s.trim())
      ? Number(s.trim().replace(',', '')) : undefined);
    const wrong = fields.findIndex(([, , answer], i) => numeric[i] !== answer);
    setInvalid(wrong);
    if (wrong !== -1) {
      hint(numeric[wrong] === undefined
        ? t('Enter a whole number. Use a comma only to separate thousands.',
          'Escribe un número entero. Usa la coma solo para separar los millares.')
        : retry);
      return;
    }
    hint('');
    advance();
  }}>
    <strong aria-live="polite">{prompt}</strong>
    <div className={styles.controls}>
      <div className={styles.fields} data-count={fields.length}>
        {fields.map(([id, label], i) => <label key={id}>
          {label}
          <input data-product-field={id} type="text" inputMode="numeric" autoComplete="off"
            aria-invalid={invalid === i} maxLength={18} value={values[i]} onChange={event => {
              const value = event.target.value;
              setValues(values.map((v, k) => i === k ? value : v));
              setInvalid(-1);
              hint('');
            }}/>
        </label>)}
      </div>
      <button type="submit" className={styles.button} data-product-action={'check-' + name} disabled={!ready}>
        {t('Check', 'Comprobar')}
      </button>
    </div>
  </form>;
}

function Powers(scene: Scene) {
  const {beat, complete, t, hint, solve} = scene;
  const [phase, setPhase] = useState(0);
  const shift = phase < 3 ? 1 : 2;
  const factor = shift === 1 ? 10 : 100;
  const shiftBy = (n: number) => {
    if (n !== shift) {
      hint(shift === 1
        ? t('One factor of 10 moves every digit one place to the left.',
          'Un factor de 10 desplaza cada cifra una posición a la izquierda.')
        : t('100 is 10 × 10. Start at 306 and make two moves.',
          '100 es 10 × 10. Empieza en 306 y haz dos movimientos.'));
      return;
    }
    hint('');
    setPhase(phase+1);
  };
  const digitValue = (n: number) => {
    if (n !== factor * 300) {
      hint(t('Read the heading above the gold 3. Multiply that value by 3.',
        'Lee el encabezado sobre el 3 dorado. Multiplica ese valor por 3.'));
      return;
    }
    hint('');
    if (shift === 1) setPhase(3);
    else solve(t('The 3 is worth 300, then 3,000, then 30,000. Each move multiplies its value by ten.',
      'El 3 vale 300, luego 3,000 y después 30,000. Cada movimiento multiplica su valor por diez.'));
  };
  return <>
    <div className={styles.placeChart}>
      <div><span/>{['10,000','1,000','100','10','1'].map(n => <span key={n}>{n}</span>)}</div>
      {['  306',' 3060','30600'].map((number, row) => {
        const shown = row === 0 || phase >= (row === 1 ? 1 : 4);
        return <div key={row} data-product-shift={row} data-revealed={shown}>
          <span>{row === 0 ? t('Start','Inicio') : '×' + (row === 1 ? 10 : 100)}</span>
          {number.split('').map((digit, i) => <b key={i} data-three={shown && digit === '3'}>
            {shown ? digit : beat === 1 && i === 2-row ? <ArrowLeft size={20} aria-hidden="true"/> : ''}
          </b>)}
        </div>;
      })}
    </div>
    {beat === 2 && !complete && (phase % 3 === 0 ?
      <Task prompt={'306 × ' + factor + t(' · How many places left from 306?', ' · ¿Cuántas posiciones a la izquierda desde 306?')}>
        {[1,2].map(n => <Action key={n} id={'shift-'+n} pick={() => shiftBy(n)}>
          <ArrowLeft size={18} aria-hidden="true"/>{n === 1 ? t('1 place', '1 posición') : t('2 places', '2 posiciones')}
        </Action>)}
      </Task>
      : phase % 3 === 1 ? <Entries key={factor} scene={scene} name={'times'+factor}
          fields={[['times'+factor, '306 × ' + factor + ' =', 306 * factor]]}
          prompt={t('Read the new row and enter the product.', 'Lee la nueva fila y escribe el producto.')}
          retry={t('Keep the zero between the 3 and 6. Fill each open place to the right with zero.',
            'Conserva el cero entre el 3 y el 6. Completa con ceros las posiciones vacías a la derecha.')}
          advance={() => setPhase(phase+1)}/>
      : <Task prompt={t('What is the 3 worth in ', '¿Cuánto vale el 3 en ') + format(306 * factor) + '?'}>
          {[300,3000,30000].map(n => <Action id={'value-'+n} key={n} pick={() => digitValue(n)}>{format(n)}</Action>)}
        </Task>)}
    {complete && <div className={styles.result} data-product-result>
      <span>306 × 10 = 3,060</span><span>306 × 100 = 30,600</span>
    </div>}
  </>;
}

const regions = [
  {x:0,y:0,w:10,h:10,letter:'A',color:'#b4eadd'},
  {x:10,y:0,w:5,h:10,letter:'B',color:'#c6dcff'},
  {x:0,y:10,w:10,h:5,letter:'C',color:'#ffdfa3'},
  {x:10,y:10,w:5,h:5,letter:'D',color:'#e4d5ff'},
];
function Square(scene: Scene) {
  const {t, beat, complete, hint, solve} = scene;
  const [stage, setStage] = useState(0);
  const columns = stage >= 1 || beat === 1;
  const rows = stage >= 2 || beat === 1;
  const axis = stage === 0 ? 'columns' : 'rows';
  function split(n: number) {
    if (n !== 10) {
      hint(t('Find the cut that leaves five of the fifteen units on the other side.',
        'Busca el corte que deje cinco de las quince unidades al otro lado.'));
      return;
    }
    setStage(stage+1);
    hint('');
  }
  return <div className={styles.squareActivity}>
    <svg viewBox="0 0 332 330" className={styles.square} role="img" data-product-square
      aria-label={rows ? t('15 by 15 grid. A is 10 by 10, B is 5 by 10, C is 10 by 5 and D is 5 by 5.',
        'Cuadrícula de 15 por 15. A mide 10 por 10, B mide 5 por 10, C mide 10 por 5 y D mide 5 por 5.')
        : t('A square with 15 rows of 15 unit squares.', 'Un cuadrado con 15 filas de 15 cuadrados unitarios.')}>
      <g transform="translate(47 43)">
        {indexes(225).map(i => {
          const x = i%15, y = Math.floor(i/15);
          const area = regions[Number(columns && x >= 10) + 2*Number(rows && y >= 10)];
          return <rect key={i} data-product-cell={rows ? area.letter : 'unmarked'}
            x={18*x} y={18*y} width="18" height="18" fill={columns ? area.color : '#e2efff'} stroke="#6e8ba6" strokeWidth=".7"/>;
        })}
        <rect width="270" height="270" fill="none" stroke="#254e81" strokeWidth="3"/>
        {columns && <path data-product-cut="columns" d="M180 0V270" stroke="#143961" strokeWidth="4" strokeDasharray={beat === 1 ? '7 4' : undefined}/>}
        {rows && <path data-product-cut="rows" d="M0 180H270" stroke="#143961" strokeWidth="4" strokeDasharray={beat === 1 ? '7 4' : undefined}/>}
        {columns ? <><text x="90" y="-12">10</text><text x="225" y="-12">5</text></> : <text x="135" y="-12">15</text>}
        {rows ? <><text x="-23" y="97">10</text><text x="-23" y="232">5</text></> : <text x="-23" y="142">15</text>}
        {rows && regions.map(({x,y,w,h,letter}) =>
          <g key={letter} transform={'translate('+(x+w/2)*18+' '+(y+h/2)*18+')'}>
            <rect x="-34" y="-18" width="68" height="36" rx="11" fill="white" fillOpacity=".96"/>
            <text y="7" data-product-area={letter}>{stage >= 3 ? w*h : letter}</text>
          </g>)}
      </g>
    </svg>
    <div className={styles.side}>
      <div className={styles.result} data-product-result>15 × 15 = {complete ? '225' : '?'}</div>
      {beat === 0 && <strong>{t('15 rows of 15 unit squares', '15 filas de 15 cuadrados unitarios')}</strong>}
      {beat === 1 && <strong>(10 + 5) × (10 + 5)</strong>}
      {beat === 2 && !complete && (stage < 2 ?
        <Task prompt={stage === 0
          ? t('Split 15 into 10 and 5. How many columns go on the left?', 'Divide 15 en 10 y 5. ¿Cuántas columnas quedan a la izquierda?')
          : t('How many rows go above the cut to leave 5 below?', '¿Cuántas filas van arriba del corte para dejar 5 abajo?')}>
          {[9,10,11].map(n => <Action key={n} id={axis+'-'+n} pick={() => split(n)}>{n}</Action>)}
        </Task>
        : stage === 2 ? <Entries key="regions" scene={scene} name="areas" fields={regions.map(r=>[r.letter,r.letter,r.w*r.h])}
            prompt={t('Enter the four areas in square units.', 'Escribe las cuatro áreas en unidades cuadradas.')}
            retry={t('Multiply the width and height of the part marked by the outlined answer box.',
              'Multiplica el ancho por la altura de la parte indicada por la casilla resaltada.')}
            advance={() => setStage(3)}/>
        : <Entries key="sum" scene={scene} name="area" fields={[[ 'area', 'Total', 225 ]]}
            prompt={t('Add the four areas.', 'Suma las cuatro áreas.')}
            retry={t('Include both parts with area 50.', 'Incluye las dos partes de área 50.')}
            advance={() => solve(t('The four parts cover exactly 225 square units.',
              'Las cuatro partes cubren exactamente 225 unidades cuadradas.'))}/>)}
      {stage >= 3 && <strong>100 + 50 + 50 + 25{complete ? ' = 225' : ''}</strong>}
    </div>
  </div>;
}

// Every row reserves the same four digit columns. Blank cells keep carries,
// the tens partial product and the brought-down dividend aligned.
function Digits({id, value, mark = '', style = '', active = -1}: {
  id: string; value: string; mark?: string; style?: string; active?: number;
}) {
  return <div className={styles.digits} data-product-row={id} data-style={style}>
    <span>{mark}</span>
    {value.padStart(4).split('').map((digit,i)=><b key={i} data-current={i===active}>{digit}</b>)}
  </div>;
}

function Multiply(scene: Scene) {
  const {t, beat, complete, hint, solve} = scene;
  const [index, setIndex] = useState(0);
  const second = index >= 5;
  const prompts: [string, string, number, string, string][] = [
    ['ones','6 × 4 =',24,t('Multiply the ones. Enter the whole product.', 'Multiplica las unidades. Escribe el producto completo.'),
      t('Six groups of four give two tens and four ones.', 'Seis grupos de cuatro dan dos decenas y cuatro unidades.')],
    ['tens','0 × 4 + 2 =',2,t('Bring the 2 tens into the tens column.', 'Lleva las 2 decenas a la columna de las decenas.'),
      t('The zero contributes no tens. Keep the two you regrouped.', 'El cero no aporta decenas. Conserva las dos que reagrupaste.')],
    ['hundreds','3 × 4 =',12,t('How many hundreds do you get?', '¿Cuántas centenas obtienes?'),
      t('Multiply three hundreds by four before regrouping.', 'Multiplica tres centenas por cuatro antes de reagrupar.')],
    ['thousands','2 × 4 + 1 =',9,t('12 hundreds regroup as 1 thousand and 2 hundreds.', '12 centenas se reagrupan en 1 millar y 2 centenas.'),
      t('Add the extra thousand to eight thousands.', 'Suma el millar que llevas a los ocho millares.')],
    ['four-ones','3 × 4 =',12,t('Now multiply 23 by the 4 ones in 14. Start with 3 × 4.', 'Ahora multiplica 23 por las 4 unidades de 14. Empieza con 3 × 4.'),
      t('Add 4 three times.', 'Suma 4 tres veces.')],
    ['four-tens','2 × 4 + 1 =',9,t('Regroup the 12 ones and finish the first row.', 'Reagrupa las 12 unidades y termina la primera fila.'),
      t('Add the regrouped ten to the 8 tens.', 'Suma la decena que llevas a las 8 decenas.')],
    ['ten-row','23 × 10 =',230,t('The 1 in 14 is one ten. Find the second partial product.', 'El 1 de 14 representa una decena. Halla el segundo producto parcial.'),
      t('Move each digit of 23 one place to the left.', 'Desplaza cada cifra de 23 una posición a la izquierda.')],
    ['product','92 + 230 =',322,t('Add the two rows to finish 23 × 14.', 'Suma las dos filas para terminar 23 × 14.'),
      t('9 tens and 3 tens regroup as 1 hundred and 2 tens.', '9 decenas y 3 decenas se reagrupan en 1 centena y 2 decenas.')],
  ];
  const current = prompts[index > 4 ? index-1 : index];
  const focus = beat === 2 && index < 4 ? 3-index : -1;
  function next() {
    hint('');
    if (index === 8) solve(t('The column products and the partial products agree. Both rows of 23 × 14 count toward 322.',
      'Los productos en columnas coinciden con los productos parciales. Las dos filas de 23 × 14 suman 322.'));
    else setIndex(index+1);
  }
  return <>
    <div className={styles.algorithms}>
      <div className={styles.paper} data-active={!second}>
        <Digits id="carry4" style="carry" value={index>=3?'1 2 ':index>=1?'2 ':''}/>
        <Digits id="top4" value="2306" active={focus}/>
        <Digits id="bottom4" value="4" mark="×"/>
        <Digits id="product4" style="sum" value={['????','???4','??24','?224','9224'][Math.min(index,4)]}/>
      </div>
      {beat > 0 && <div className={styles.paper} data-active={second}>
        <Digits id="carry14" style="carry" value={index===6?'1 ':''}/>
        <Digits id="top14" value="23"/>
        <Digits id="bottom14" value="14" mark="×" active={index===5||index===6?3:index===7?2:-1}/>
        <Digits id="times4" style="sum" value={index>=7?'92':index===6?'?2':'??'}/>
        <Digits id="times10" mark="+" value={index>=8?'230':'??0'}/>
        <Digits id="product14" style="sum" value={complete?'322':'???'}/>
      </div>}
    </div>
    {second && <div className={styles.result} data-product-result>
      <span>8,000 + 1,200 + 24 = 9,224</span>{complete && <span>92 + 230 = 322</span>}
    </div>}
    {beat === 2 && !complete && (index === 4 ?
      <Entries key="partials" scene={scene} name="partials"
        prompt={t('Check 9,224 with partial products. The tens add zero.', 'Comprueba 9,224 con productos parciales. Las decenas suman cero.')}
        fields={[[ 'p2000','2,000 × 4',8000 ],[ 'p300','300 × 4',1200 ],[ 'p6','6 × 4',24 ]]}
        retry={t('Use the full place value of each digit. The three parts must add to 9,224.',
          'Usa el valor de posición de cada cifra. Las tres partes deben sumar 9,224.')} advance={next}/>
      : <Entries key={index} scene={scene} name={current[0]} fields={[[current[0],current[1],current[2]]]}
          prompt={current[3]} retry={current[4]} advance={next}/>)}
  </>;
}

// The full rectangle has the true 312:4 aspect ratio. The expanded view
// shows the last two parts on one common scale, with a cell per square unit.
const sections = [
  {area:1200, width:300, x:0, color:'#087665'},
  {area:40, width:10, x:300, color:'#315db9'},
  {area:8, width:2, x:310, color:'#ab5416'},
];
function Widths(scene: Scene) {
  const {t, beat, complete, solve} = scene;
  const [index, setIndex] = useState(0);
  const current = sections[index];
  const name = current ? 'width'+current.area : 'width';
  return <>
    <div className={styles.board}>
      <strong>{t('Area 1,248 square units · Height 4 units', 'Área de 1,248 unidades cuadradas · Altura de 4 unidades')}</strong>
      <svg className={styles.whole} viewBox="0 0 312 4" role="img"
        aria-label={beat ? t('Whole rectangle split into areas of 1,200, 40 and 8.',
          'Rectángulo completo dividido en áreas de 1,200, 40 y 8.') : t('Whole rectangle', 'Rectángulo completo')}>
        {sections.map(({area, x, width, color}) =>
          <rect key={area} data-product-section={area} x={x} y="0" width={width} height="4" fill={beat ? color : '#087665'}/>)}
      </svg>
      {beat > 0 && <>
        <div className={styles.widthCards}>
          {sections.map(({area,width,color}, i) => <div key={area} style={{borderTopColor: color}} data-active={index===i}>
            <b>{format(area)} ÷ 4</b>
            <span data-product-width={area}>{i < index ? width : '?'}</span>
          </div>)}
        </div>
        <div className={styles.zoom}>
          <strong>{t('Enlarged end of the rectangle', 'Extremo ampliado del rectángulo')}</strong>
          <svg viewBox="0 0 306 108" role="img" aria-label={t('The 40 and 8 square units fill four equal rows.',
            'Las 40 y las 8 unidades cuadradas llenan cuatro filas iguales.')}>
            <text x="17" y="61">4</text>
            {indexes(48).map(i => {
              const large = i%12 < 10;
              return <rect key={i} data-product-unit={large ? 40 : 8} x={33+(i%12)*22} y={10+Math.floor(i/12)*22}
                width="22" height="22" fill={large ? '#d7e7ff' : '#ffdfb0'} stroke={large ? '#315db9' : '#ab5416'}/>;
            })}
            <path d="M253 10V98" stroke="#173a66" strokeWidth="3"/>
          </svg>
        </div>
      </>}
    </div>
    {beat === 2 && !complete && <Entries key={name} scene={scene} name={name}
      fields={[[name,current ? format(current.area)+' ÷ 4 =' : '300 + 10 + 2 =',current?.width ?? 312]]}
      prompt={current ? t('Find the width of the highlighted part.', 'Halla el ancho de la parte resaltada.')
        : t('Add the widths to find the full width.', 'Suma los anchos para obtener el ancho total.')}
      retry={current ? t('Check by multiplying your width by the height, 4.', 'Comprueba multiplicando tu ancho por la altura, 4.')
        : t('Combine all three widths. Keep the height unchanged.', 'Combina los tres anchos. La altura no cambia.')}
      advance={() => current ? setIndex(index+1) : solve(t('A width of 312 and a height of 4 give an area of 1,248.',
        'Un ancho de 312 y una altura de 4 dan un área de 1,248.'))}/>}
    {complete && <div className={styles.result} data-product-result>1,248 ÷ 4 = 300 + 10 + 2 = 312</div>}
  </>;
}

function LongDivision(scene: Scene) {
  const {t, beat, complete, hint, solve} = scene;
  const [index, setIndex] = useState(0);
  const stages: [string,string,number,string,string][] = [
    ['hundreds',t('Hundreds digit', 'Cifra de las centenas'),7,
      t('Share 42 hundreds among 6 groups. How many hundreds go in each?',
        'Reparte 42 centenas en 6 grupos. ¿Cuántas centenas van en cada uno?'),
      t('Which number times 6 makes 42?', '¿Qué número multiplicado por 6 da 42?')],
    ['tens',t('Tens digit', 'Cifra de las decenas'),0,
      t('Bring down the 1. How many whole tens can each of 6 groups receive?',
        'Baja el 1. ¿Cuántas decenas completas puede recibir cada uno de los 6 grupos?'),
      t('There is only one ten. It cannot give a whole ten to every group.',
        'Solo hay una decena. No alcanza para dar una decena completa a cada grupo.')],
    ['ones',t('Ones digit', 'Cifra de las unidades'),3,
      t('Regroup the ten as 10 ones. Bring down 8 more. Share all 18 ones.',
        'Cambia la decena por 10 unidades. Baja 8 más. Reparte las 18 unidades.'),
      t('Divide 18 ones by 6.', 'Divide 18 unidades entre 6.')],
  ];
  const current = stages[index];
  return <div className={styles.division}>
    <div className={styles.paper}>
      <Digits id="quotient" value={['???','7??','70?','703'][index]} active={beat === 2 && index < 3 ? index+1 : -1}/>
      <Digits id="dividend" value="4218" mark="6" style="bracket" active={beat ? Math.min(index+1,3) : -1}/>
      {index >= 1 && <>
        <Digits id="subtract42" value="42  " mark="−" style="minus"/>
        <Digits id="bring1" value="1 "/>
      </>}
      {index >= 2 && <>
        <Digits id="subtract0" value="0 " mark="−" style="minus"/>
        <Digits id="bring8" value="18"/>
      </>}
      {index === 3 && <>
        <Digits id="subtract18" value="18" mark="−" style="minus"/>
        <Digits id="remainder" value="0"/>
      </>}
    </div>
    <div className={styles.side}>
      <div className={styles.result} data-product-result>4,218 ÷ 6 = {index===3 ? '703' : '?'}</div>
      {beat === 1 && <strong>{t('42 hundreds · 1 ten · 8 ones', '42 centenas · 1 decena · 8 unidades')}</strong>}
      {beat === 2 && !complete && (current ?
        <Entries key={current[0]} scene={scene} name={current[0]} prompt={current[3]}
          fields={[[current[0],current[1],current[2]]]} retry={current[4]} advance={()=>setIndex(index+1)}/>
        : <Task prompt={t('Why does 703 have a zero?', '¿Por qué 703 tiene un cero?')}>
            <Action id="drop-ten" pick={() => hint(t('Dropping the ten would leave only 8 ones. We need all 18.',
              'Al eliminar la decena quedarían solo 8 unidades. Necesitamos las 18.'))}>
              {t('We threw away the ten.', 'Descartamos la decena.')}
            </Action>
            <Action id="zero-tens" pick={() => solve(t('Each group gets 7 hundreds, 0 tens and 3 ones. Check with 703 × 6 = 4,218.',
              'Cada grupo recibe 7 centenas, 0 decenas y 3 unidades. Comprueba con 703 × 6 = 4,218.'))}>
              {t('One ten cannot give each group a whole ten.', 'Una decena no alcanza para dar una decena completa a cada grupo.')}
            </Action>
          </Task>)}
    </div>
  </div>;
}

// Stable option indices are also used by the teacher's read-only review.
export const remainderReasons: [string,string][] = [
  ['The remainder counts 7 empty seats.', 'El residuo representa 7 asientos vacíos.'],
  ['Seven players still need seats. One more van can take them all.',
    'Siete jugadores aún necesitan asiento. Una camioneta más puede llevarlos a todos.'],
  ['We need 7 more vans, one for each player left over.',
    'Necesitamos 7 camionetas más, una por cada jugador que queda.'],
];

function Vans(scene: Scene) {
  const {t, beat, complete, hint, solve, savedReason} = scene;
  const [index, setIndex] = useState(savedReason === undefined ? 0 : 4);
  const [first, setFirst] = useState(savedReason);
  const stages: [string,string,number,string,string][] = [
    ['players','7 × 9 =',63,t('How many players are on all 7 teams?', '¿Cuántos jugadores hay entre los 7 equipos?'),
      t('Count 9 players on each team.', 'Cuenta 9 jugadores en cada equipo.')],
    ['full',t('Full vans', 'Camionetas llenas'),7,t('How many vans can 63 players fill with 8 in each?',
      '¿Cuántas camionetas pueden llenar 63 jugadores si caben 8 en cada una?'),
      t('Count only the vans with all 8 seats filled.', 'Cuenta solo las camionetas con sus 8 asientos ocupados.')],
    ['remainder','63 − 56 =',7,t('How many players are still waiting?', '¿Cuántos jugadores siguen esperando?'),
      t('Seven full vans carry 7 × 8 players. Subtract that from 63.',
        'Siete camionetas llenas llevan 7 × 8 jugadores. Resta esa cantidad de 63.')],
    ['vans',t('Vans needed', 'Camionetas necesarias'),8,t('What is the smallest number of vans for everyone?',
      '¿Cuál es la cantidad mínima de camionetas para llevar a todos?'),
      t('The last van may have empty seats.', 'En la última camioneta pueden quedar asientos vacíos.')],
  ];
  const current = stages[index];
  const reasons = remainderReasons.map(([en,es])=>t(en,es));
  function explain(n: number) {
    if (first === undefined) setFirst(n);
    if (n === 1) solve(t('Eight vans give 64 seats. All 63 players travel and one seat stays empty.',
      'Ocho camionetas ofrecen 64 asientos. Viajan los 63 jugadores y queda un asiento vacío.'), first ?? n);
    else hint(n === 0 ? t('The remainder counts people left after filling seven vans.',
      'El residuo cuenta a las personas que quedan después de llenar siete camionetas.')
      : t('The last seven players can share a van.', 'Los últimos siete jugadores pueden compartir una camioneta.'));
  }
  return <>
    <div className={styles.board}>
      <strong>{index < 2 ? t('7 teams · 9 players each', '7 equipos · 9 jugadores en cada uno')
        : t('8 seats per van', '8 asientos por camioneta')}</strong>
      {index < 2 ? <div className={styles.teams} role="img" aria-label={t('Seven groups of nine players', 'Siete grupos de nueve jugadores')}>
        {indexes(7).map(team=><div key={team} data-product-team>{indexes(9).map(j=><i key={j} data-product-player/>)}</div>)}
      </div> : <div className={styles.parking} role="img" aria-label={index === 4
        ? t('Seven full vans and one van with seven players.', 'Siete camionetas llenas y otra con siete jugadores.')
        : t('Seven vans hold eight players each. Some players are waiting.', 'Hay ocho jugadores en cada una de siete camionetas. Otros esperan.')}>
        {indexes(8).map(v => {
          const waiting = v === 7 && index < 4;
          return <div key={v} className={waiting ? styles.waiting : styles.van}
            data-product-van={waiting ? undefined : v+1} data-waiting={waiting}>
            {indexes(8).map(seat => v===7 && seat===7
              ? !waiting && <i key={seat} data-seat-empty/>
              : <i key={seat} data-product-player/>)}
          </div>;
        })}
      </div>}
      {beat > 0 && index < 2 && <div className={styles.key}>{t('8 seats per van', '8 asientos por camioneta')}</div>}
      {index >= 2 && index < 4 && <div className={styles.key}>{t('The dashed box shows players waiting.',
        'El recuadro de línea discontinua muestra a quienes esperan.')}</div>}
    </div>
    {index > 0 && <div className={styles.result} data-product-result>
      <span>7 × 9 = 63</span>
      {index >= 2 && <span>7 × 8 = 56</span>}
      {index >= 3 && <span>{t('63 ÷ 8 = 7 R 7','63 ÷ 8 = 7, residuo 7')}</span>}
      {index === 4 && <span>7 + 1 = 8 {t('vans','camionetas')}</span>}
    </div>}
    {beat === 2 && !complete && (current ?
      <Entries key={current[0]} scene={scene} name={current[0]} fields={[[current[0],current[1],current[2]]]}
        prompt={current[3]} retry={current[4]} advance={() => setIndex(index+1)}/>
      : <Task prompt={t('What does the remainder of 7 mean?', '¿Qué significa el residuo de 7?')}>
          {reasons.map((reason,n)=><Action key={n} id={'reason-'+n} pick={()=>explain(n)}>{reason}</Action>)}
        </Task>)}
    {complete && first !== undefined && <div className={styles.reason}>
      <div data-product-first-reason={first} data-product-correct-reason={first===1 ? 1 : undefined}>
        <b>{first===1 ? t('Your explanation', 'Tu explicación') : t('First answer, corrected', 'Primera respuesta, corregida')}</b>
        {reasons[first]}
      </div>
      {first!==1 && <div data-product-correct-reason="1"><b>{t('Final explanation', 'Explicación final')}</b>{reasons[1]}</div>}
    </div>}
  </>;
}

const scenes: Record<string,(props:Scene)=>ReactNode> = {
  '4.4B':Powers, '4.4C':Square, '4.4D':Multiply, '4.4E':Widths, '4.4F':LongDivision, '4.4H':Vans,
};

export function ProductsLab({code,locale,beat,onExplore,savedReason}: Props) {
  const saved = code==='4.4H' && savedReason!==undefined && Number.isInteger(savedReason)
    && savedReason>=0 && savedReason<remainderReasons.length ? savedReason : undefined;
  const [complete, setComplete] = useState(saved !== undefined);
  const [message, setMessage] = useState('');
  const Activity = scenes[code];
  if (!Activity) throw new Error('Unknown multiplication or division activity ' + code);
  function solve(text: string, reason?: number) {
    if (beat !== 2 || complete) return;
    setMessage(text);
    setComplete(true);
    if (reason === undefined) onExplore();
    else onExplore(reason);
  }
  return <div className={styles.lab} lang={locale} data-products-lab={code}
    data-lab-beat={beat} data-lab-complete={complete}>
    <Activity t={(en,es)=>locale==='es'?es:en} beat={beat} complete={complete} savedReason={saved}
      hint={setMessage} solve={solve}/>
    <div className={styles.feedback} data-product-feedback={complete?'success':'hint'} role="status">
      {message && (complete?<Check size={19} aria-hidden="true"/>:<Lightbulb size={19} aria-hidden="true"/>)}
      {message}
    </div>
  </div>;
}

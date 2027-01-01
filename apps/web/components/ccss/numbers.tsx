'use client';

import {useState} from 'react';
import {RotateCcw} from 'lucide-react';
import type {ModelNarration} from './model-lines';
import styles from './numbers.module.css';

type ModelProps = {spanish: boolean; narrate: ModelNarration};
const ink = '#173b63';
const blue = '#205cc5';
const teal = '#007969';
const orange = '#f79a30';

const jumpCues = {
  8: ['jump-8', 'jump-16', 'jump-24', 'jump-32', 'jump-40', 'jump-48'],
  12: ['jump-12', 'jump-24', 'jump-36', 'jump-48'],
} as const;

function Multiples({spanish, narrate}: ModelProps) {
  const [eights, setEights] = useState(0);
  const [twelves, setTwelves] = useState(0);
  const firstMatch = eights >= 24 && twelves >= 24;
  const secondMatch = eights === 48 && twelves === 48;
  const lines = [
    {stride: 8, current: eights, other: twelves, color: blue, advance: setEights},
    {stride: 12, current: twelves, other: eights, color: teal, advance: setTwelves},
  ] as const;
  function jump({stride, current, other, advance}: typeof lines[number]) {
    const next = current + stride;
    advance(next);
    // The other line may have already passed the shared landing point.
    if (next === 24 && other >= 24) narrate('match-24');
    else if (next === 48 && other === 48) narrate('match-48');
    else narrate(jumpCues[stride][current / stride]);
  }
  function x(value: number) {
    return 24 + 8 * value;
  }
  return <div className={styles.model} data-number-model="multiples">
    <svg aria-hidden="true" viewBox="0 0 432 188" className={styles.drawing}>
      {firstMatch && <rect x={x(24)-19} y={31} width={38} height={150} rx={12} fill="#fff0cd" />}
      {secondMatch && <rect x={x(48)-19} y={31} width={38} height={150} rx={12} fill="#fff0cd" />}
      {lines.map(({stride, current, color}, index) => {
        const y = 50 + index * 92;
        return <g key={stride}>
          <path d={`M24 ${y}H408`} stroke="#afc5dd" strokeWidth="3" />
          {Array.from({length: 48 / stride + 1}, (_, i) => {
            const value = i * stride;
            const reached = value <= current;
            const matched = (value === 24 && firstMatch) || (value === 48 && secondMatch);
            return <g key={value} transform={`translate(${x(value)} ${y})`}>
              {i > 0 && reached && <path d={`M${-stride * 8} -4 q${stride * 4} -58 ${stride * 8} 0`}
                fill="none" stroke={color} strokeWidth="3" strokeLinecap="round" />}
              <circle r={matched ? 10 : 7} fill={matched ? orange : reached ? color : 'white'}
                stroke={matched ? ink : reached ? color : '#92abc5'} strokeWidth="2.5" />
              {reached && <text y="33" textAnchor="middle" fontSize="22" fontWeight="700" fill={color}>{value}</text>}
            </g>;
          })}
        </g>;
      })}
    </svg>
    <div className={styles.buttons}>
      {lines.map(line => (
        <button type="button" key={line.stride} data-stride={line.stride} disabled={line.current === 48}
          onClick={() => jump(line)}>
          {spanish ? 'Sumar' : 'Add'} {line.stride}
        </button>
      ))}
      <button type="button" className={styles.reset} disabled={eights === 0 && twelves === 0}
        onClick={() => {setEights(0); setTwelves(0); narrate('jump-reset');}}>
        <RotateCcw size={18} aria-hidden="true" />{spanish ? 'Reiniciar' : 'Reset'}
      </button>
    </div>
    <div role="status" className={styles.reading}>
      <div>{spanish ? 'Saltos de 8' : 'Jumps of 8'} · <b>{eights}</b> / {spanish ? 'Saltos de 12' : 'Jumps of 12'} · <b>{twelves}</b></div>
      {firstMatch && <div className={styles.result}>
        {spanish ? 'Primera coincidencia positiva' : 'First positive match'} · 24
        {secondMatch && (spanish ? ' · Después, 48' : ' · Next, 48')}
      </div>}
    </div>
    {firstMatch && <div className={styles.strips}>
      {[3, 2].map((length, i) => <div key={length} className={styles.strip}>
        <b>1/{24/length} = {length}/24</b>
        <div aria-hidden="true" style={{color: i === 0 ? blue : teal}}>
          {Array.from({length: 24}, (_, cell) => <span key={cell} data-shaded={cell < length} />)}
        </div>
      </div>)}
    </div>}
  </div>;
}

const pourCues = ['pour-0', 'pour-1', 'pour-2', 'pour-3', 'pour-4', 'pour-5', 'pour-6'] as const;

function Juice({spanish, narrate}: ModelProps) {
  const [filled, setFilled] = useState(0);
  function changeAmount(next: number) {
    setFilled(next);
    narrate(pourCues[next]);
  }
  const remaining = 6 - filled;
  const amount = remaining === 0 ? '0 L' : `${remaining}/8 L`;
  return <div className={styles.model} data-number-model="juice">
    <svg viewBox="0 0 420 226" className={styles.drawing} aria-hidden="true">
      <g stroke={ink} strokeWidth="3" strokeLinejoin="round">
        <path d="M131 57h21q17 0 17 17v46q0 17-17 17h-21" fill="none" />
        <path d="M12 20H132V176q0 8-8 8H36q-8 0-8-8V42Z" fill="#e6f3fe" />
      </g>
      <rect x="31" y={180 - 19 * remaining} width="98" height={19 * remaining} fill={orange} rx="3" />
      {Array.from({length: 9}, (_, i) => (
        <path key={i} stroke={ink} strokeWidth={i % 2 === 0 ? 2.4 : 1.6}
          d={`M31 ${180 - 19*i}h${i % 2 === 0 ? 25 : 13}`} />
      ))}
      <g fill={ink} fontWeight="700" fontSize="18">
        <text x="68" y="35">1 L</text>
        <text x="68" y="73">3/4 L</text>
        <text x="68" y="111">1/2 L</text>
        <text x="68" y="149">1/4 L</text>
        <text x="80" y="211" fontSize="21" textAnchor="middle">{amount}</text>
      </g>
      {Array.from({length: 6}, (_, i) => (
        <g key={i} transform={`translate(${189 + (i%3)*78} ${16 + Math.floor(i/3)*100})`}>
          <path d="M4 6H66L58 66H12Z" stroke={ink} fill="white" strokeWidth="2.6" strokeLinejoin="round" />
          {i < filled && <path d="M8 11H62L55 63H15Z" fill={orange} />}
          <text x="35" y="44" textAnchor="middle" fill={ink} fontSize="21" fontWeight="700">{i + 1}</text>
        </g>
      ))}
      <text fill={teal} fontWeight="700" fontSize="20" textAnchor="middle" x="302" y="211">
        {spanish ? '1/8 L por vaso' : '1/8 L per glass'}
      </text>
    </svg>
    <div className={styles.buttons}>
      <button type="button" data-pour="fill" disabled={remaining === 0}
        onClick={() => changeAmount(filled + 1)}>
        {spanish ? 'Llenar un vaso' : 'Fill one glass'}
      </button>
      <button type="button" data-pour="undo" disabled={filled === 0}
        onClick={() => changeAmount(filled - 1)}>
        {spanish ? 'Deshacer' : 'Undo'}
      </button>
      <button type="button" className={styles.reset} disabled={filled === 0} onClick={() => changeAmount(0)}>
        <RotateCcw size={18} aria-hidden="true" />{spanish ? 'Reiniciar' : 'Reset'}
      </button>
    </div>
    <div role="status" className={styles.reading}>
      <div>{spanish ? 'Vasos llenos' : 'Full glasses'} · <b>{filled}</b></div>
      <div>{spanish ? 'En la jarra' : 'In the pitcher'} · <b>{amount}</b></div>
      <div className={styles.result}>{filled} × 1/8 L = {filled}/8 L{filled === 6 && ' = 3/4 L'}</div>
    </div>
  </div>;
}

export function NumberModel({lesson, ...props}: ModelProps & {
  lesson: 'shared-nms002-l03' | 'shared-nms002-l04';
}) {
  return lesson === 'shared-nms002-l03' ? <Multiples {...props} /> : <Juice {...props} />;
}

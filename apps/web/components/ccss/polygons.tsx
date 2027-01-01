import {useState} from 'react';
import type {ModelNarration} from './model-lines';
import styles from './supplement.module.css';

export function PolygonModel({spanish, narrate}: {spanish: boolean; narrate: ModelNarration}) {
  const [split, setSplit] = useState(false);
  function toggleDiagonal() {
    setSplit(!split);
    narrate(split ? 'diagonal-hide' : 'diagonal-show');
  }
  return <div className={styles.polygon}>
    <svg viewBox="0 0 400 265" role="img" aria-label={spanish
      ? 'Cuadrilátero ABCD. A mide 85°, B mide 95°, C mide x° y D mide 110°.'
      : 'Quadrilateral ABCD. A is 85°, B is 95°, C is x° and D is 110°.'}>
      <path d="M60 215 H320 L336.74 23.66 L70.5 95 Z" fill="#d8ebff" stroke="#174f86" strokeWidth="3"/>
      {split && <>
        <path d="M60 215 H320 L336.74 23.66 Z" fill="#b6f0df" stroke="#116f62" strokeWidth="3"/>
        <path d="M60 215 L336.74 23.66" stroke="#23487e" strokeDasharray="6 5" strokeWidth="3"/>
      </>}
      <g fontSize="19" fontWeight="700" fill="#153d6b" textAnchor="middle">
        <text x="55" y="241">A</text><text x="322" y="241">B</text>
        <text x="360" y="27">C</text><text x="51" y="91">D</text>
        <text x="88" y="179" stroke="#d8ebff" strokeWidth="5" paintOrder="stroke">85°</text>
        <text x="291" y="193">95°</text><text x="111" y="120">110°</text>
        <text x="305" y="68" fill="#a64300" stroke={split ? '#b6f0df' : '#d8ebff'} strokeWidth="5" paintOrder="stroke">x°</text>
        {split && <>
          <text x="179" y="104">180°</text>
          <text x="225" y="173" fill="#075c52">180°</text>
        </>}
      </g>
    </svg>
    <button type="button" aria-pressed={split} onClick={toggleDiagonal}>
      {split ? (spanish ? 'Ocultar la diagonal AC' : 'Hide diagonal AC')
        : (spanish ? 'Trazar la diagonal AC' : 'Draw diagonal AC')}
    </button>
  </div>;
}

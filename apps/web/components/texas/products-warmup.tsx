import styles from './question-figure.module.css';

// Keep the diagrams tied to the exact adapted questions, including the
// separately authored Texas warm-up that has no original bank position.
const square = 'g04-l05-placement-052-q007';
const theater = 'g04-l05-placement-052-q019';
const markers = 'tx-4-powers-of-ten-products-warmup-v1-1';
const indexes = (n: number) => Array.from({length: n}, (_, i) => i);

export function hasProductFigure(id: string): boolean {
  return id === square || id === theater || id === markers;
}

export function ProductsWarmup({id, es}: {id: string; es: boolean}) {
  const common = {
    className: styles.diagram, role: 'img', lang: es ? 'es' : 'en', 'data-products-warmup': id,
  };
  if (id === square) {
    return <svg {...common} viewBox="0 0 320 212" aria-label={es
      ? 'Arreglo cuadrado de 121 fichas en 11 filas. Un signo de interrogación marca la cantidad de columnas.'
      : 'Square array of 121 tiles in 11 rows. A question mark labels the number of columns.'}>
      <g stroke="#365b8b" strokeWidth="2" fill="none">
        <path d="M90 36V29H255V36"/>
        <path d="M84 40H77V205H84"/>
      </g>
      <text x="172.5" y="20">{es ? '¿Cuántas columnas?' : 'How many columns?'}</text>
      <text transform="translate(64 122.5) rotate(-90)">{es ? '11 filas' : '11 rows'}</text>
      <g transform="translate(90 40)">
        {indexes(11).map(row=><g key={row} transform={'translate(0 '+15*row+')'}>
          {indexes(11).map(col=><rect key={col} data-product-tile x={15*col} width="15" height="15"
            fill={row%2 ? '#b9dcf9' : '#dceeff'} stroke="#5684b3" strokeWidth=".9"/>)}
        </g>)}
        <rect width="165" height="165" fill="none" stroke="#224f82" strokeWidth="2"/>
      </g>
    </svg>;
  }
  if (id === theater) {
    return <svg {...common} viewBox="0 0 352 251" aria-label={es
      ? 'Plano de un cine con 36 filas iguales. Cada fila tiene 28 asientos frente a la pantalla.'
      : 'Theater seating plan with 36 equal rows. Each row has 28 seats facing the screen.'}>
      <text x="187" y="19">{es ? '28 asientos por fila' : '28 seats per row'}</text>
      <path d="M84 35Q187 22 290 35" stroke="#264c7c" strokeWidth="5" strokeLinecap="round" fill="none"/>
      <path d="M69 46H62V240H69" fill="none" stroke="#365b8b" strokeWidth="2"/>
      <text transform="translate(49 143) rotate(-90)">{es ? '36 filas' : '36 rows'}</text>
      <rect x="73" y="42" width="228" height="203" rx="8" fill="#eef5fd"/>
      {indexes(36).map(row=><g key={row} data-product-seat-row={row+1}
        transform={'translate(75 '+(46+5.4*row)+')'} fill={row%2 ? '#146d71' : '#245897'}>
        {indexes(28).map(col=><rect key={col} data-product-seat x={8*col+1} width="6" height="4" rx="1.1"/>)}
      </g>)}
    </svg>;
  }
  if (id === markers) {
    return <svg {...common} viewBox="0 0 366 198" aria-label={es
      ? 'Una caja abierta contiene 42 marcadores. A su lado hay 100 cajas iguales dispuestas en un cuadrado.'
      : 'An open box holds 42 markers. Beside it, 100 boxes of the same kind form a square.'}>
      <text x="78" y="22">{es ? '42 marcadores' : '42 markers'}</text>
      <text x="264" y="22">{es ? '100 cajas' : '100 boxes'}</text>
      <path d="M20 60L30 44H126L136 60" fill="#b2dcd4" stroke="#146c63" strokeWidth="2"/>
      <rect x="20" y="60" width="116" height="96" rx="7" fill="#effbf8" stroke="#146c63" strokeWidth="3"/>
      <path d="M20 149V162Q20 169 27 169H129Q136 169 136 162V149" fill="#94d5c9" stroke="#146c63" strokeWidth="2"/>
      <path d="M67 157H89" stroke="#146c63" strokeWidth="4" strokeLinecap="round"/>
      {indexes(42).map(i=><circle key={i} data-product-marker cx={36+14*(i%7)} cy={73+13*Math.floor(i/7)}
        r="5" fill={['#1c609f','#107461','#924598','#c06113'][i%4]} stroke="#fff" strokeWidth=".8"/>)}
      <path d="M141 106L179 103" stroke="#5378a7" strokeWidth="2" strokeDasharray="4 4"/>
      {indexes(10).map(row=><g key={row} transform={'translate(185 '+(33+16*row)+')'}>
        {indexes(10).map(col=><g key={col} data-product-box transform={'translate('+16*col+' 0)'}>
          <rect width="13" height="13" rx="2" fill={row===4 && col===0 ? '#ffd475' : '#99d9ce'}
            stroke="#12685f" strokeWidth="1.2"/>
          <path d="M1 4H12M5 7H8" stroke="#12685f" strokeWidth="1.1" strokeLinecap="round"/>
        </g>)}
      </g>)}
    </svg>;
  }
  return null;
}

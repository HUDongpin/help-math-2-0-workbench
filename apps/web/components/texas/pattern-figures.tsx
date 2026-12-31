import css from './patterns.module.css';

const gifts='g04-l08-placement-045-q022', packs='g04-l08-placement-045-q024';
const addition='g04-l09-placement-042-q007', product='g04-l09-placement-042-q010';
export const hasPatternFigure=(id:string)=>[gifts,packs,addition,product].includes(id);

// These teaching diagrams extend the text-only source questions. Keep the
// unknown symbolic until the student answers, including the accessible text.
export function PatternFigure({id,es}:{id:string;es:boolean}){
  const t=(en:string,spanish:string)=>es?spanish:en;
  if(id===gifts||id===packs){
    const money=id===gifts;
    const description=money?t('A $30 strip with two $8 parts and one part marked r.',
      'Una tira de 30 dólares con dos partes de 8 dólares y una parte marcada con r.'):
      t('Five equal parts of 8. Two packs of strawberry, then three of watermelon. The total is t.',
        'Cinco partes iguales de 8. Dos paquetes de fresa y luego tres de sandía. El total es t.');
    return <svg data-pattern-figure={id} role="img" aria-label={description} viewBox="0 0 390 153" className={css.figure}>
      <path d="M15 46v-9h360v9" fill="none" stroke="#234f89" strokeWidth={2}/>
      <text x={195} y={26} data-strip-whole>{money?'$30':'t'}</text>
      {(money?['$8','$8','r']:['8','8','8','8','8']).map((part,i)=>{
        const x=15+i*(money?96:72),w=money?(i===2?168:96):72;
        return <g key={i} data-strip-part={part}>
          <rect x={x} y={52} width={w} height={55} rx="3" stroke="#264874" strokeWidth="2"
            fill={i<2?'#ccf2e8':'#ffebbc'}/>
          <text x={x+w/2} y={87}>{part}</text>
        </g>;
      })}
      <g fontSize={18}>
        <text x={money?111:87} y={136}>{money?t('2 gifts','2 regalos'):t('Strawberry','Fresa')}</text>
        <text x={money?291:267} y={136}>{money?t('Left over','Lo que queda'):t('Watermelon','Sandía')}</text>
      </g>
    </svg>;
  }
  const plus=id===addition;
  return <svg data-pattern-figure={id} role="img" viewBox="0 0 390 152" className={css.figure}
    aria-label={plus?t('Input 9. Add 3. The output is missing.','Entrada 9. Suma 3. Falta la salida.'):
      t('Input 3. Multiply by 8. The output is missing.','Entrada 3. Multiplica por 8. Falta la salida.')}>
    <rect x={9} y={12} width={372} height={126} rx={10} fill="#eef5ff" stroke="#7396c6" strokeWidth={2}/>
    <rect x={134} y={64} width={122} height={72} fill="#d6f6eb"/>
    <path d="M9 63h372 M133 12v126 M257 12v126" fill="none" stroke="#7396c6" strokeWidth={2}/>
    <g fontSize={18}>
      <text x={71} y={44}>{t('Input','Entrada')} x</text>
      <text x={195} y={44}>{t('Rule','Regla')}</text>
      <text x={319} y={44}>{t('Output','Salida')} y</text>
    </g>
    <g fontSize={25}>
      <text x={71} y={110} data-pattern-given>{plus?9:3}</text>
      <text x={195} y={110} data-pattern-expression>{plus?'x + 3':'x × 8'}</text>
      <text x={319} y={110} data-pattern-missing fill="#1648a1">?</text>
    </g>
  </svg>;
}

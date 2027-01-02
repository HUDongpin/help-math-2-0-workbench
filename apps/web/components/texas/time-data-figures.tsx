import type {ReactNode} from 'react';
import styles from './time-data.module.css';

const navy='#193e69',blue='#225bad',mint='#137465',water='#78d4ed',cream='#fff2cc',amber='#ac5713';
const all=(n:number)=>Array.from({length:n},(_,i)=>i);
const stroke={stroke:navy,strokeWidth:2,strokeLinejoin:'round' as const};
const ids:Record<string,string>={
  'g03-l08-placement-060-q021':'six',
  'g03-l08-placement-060-q022':'nine',
  'g03-l02-placement-069-q032':'apples',
  'g03-l02-placement-069-q031':'students',
  'g03-l02-placement-069-q030':'students',
  'tx-3-choose-attribute-warmup-v1-1':'jug',
  'tx-3-measure-capacity-weight-warmup-v1-1':'tools',
  'tx-3-measure-capacity-weight-warmup-v1-2':'scale',
  'tx-3-categorical-displays-warmup-v1-1':'tiles',
  'tx-3-interpret-data-warmup-v1-1':'kites',
  'tx-3-interpret-data-exit-v1-1':'books',
  'tx-3-interpret-data-exit-v1-2':'books',
  'tx-3-categorical-displays-exit-v1-1':'votes',
  'tx-3-categorical-displays-exit-v1-2':'votes',
};
export const hasTimeDataFigure=(id:string)=>Object.hasOwn(ids,id);

export function ClockFace({hour,minute,label}:{hour?:number;minute?:number;label:string}){
  const valid=hour!==undefined&&minute!==undefined;
  return <svg className={styles.face} viewBox="0 0 216 216" data-time-face={valid?hour+':'+String(minute).padStart(2,'0'):'empty'}
    role="img" aria-label={label}>
    <circle cx={108} cy={108} r={103} fill="#e1edff" stroke={navy} strokeWidth="2.5"/>
    <circle cx={108} cy={108} r={96} fill="white"/>
    <g transform="translate(108 108)">
      {all(60).map(i=><line key={i} transform={'rotate('+6*i+')'} y1="-94" y2={i%5?-89:-84}
        stroke={i%5?'#7e9cb9':blue} strokeWidth={i%5?1.25:3}/>)}
      {all(12).map(i=><text key={i} x={72*Math.sin(i*Math.PI/6)} y={-72*Math.cos(i*Math.PI/6)+6}
        fontSize="17" fontWeight="700" textAnchor="middle" fill={navy}>{i||12}</text>)}
      {valid?<g strokeLinecap="round">
        <path data-quiz-hour d="M0 5V-39" stroke={navy} strokeWidth="8" transform={'rotate('+((hour%12)*30+minute/2)+')'}/>
        <path data-quiz-minute d="M0 7V-56" stroke={mint} strokeWidth="5" transform={'rotate('+minute*6+')'}/>
        <circle r={7} fill="#ffcd62" {...stroke}/>
      </g>:<text y="14" textAnchor="middle" fill="#587994" fontWeight="700" fontSize="38">?</text>}
    </g>
  </svg>;
}

function Bag({x,y,apples=false}:{x:number;y:number;apples?:boolean}){
  return <g transform={'translate('+x+' '+y+')'}>
    <path d="M-26-58Q-26-87 0-87Q26-87 26-58" fill="none" stroke={amber} strokeWidth="6"/>
    <path d="M-40-62H40L46-9Q46 0 37 0H-37Q-46 0-46-9Z" fill={cream} {...stroke}/>
    <path d="M-42-50H42" stroke="#daa84b" strokeWidth="3"/>
    {apples?[[-19,-30],[0,-23],[19,-31]].map(([dx,dy],i)=><g key={i} transform={'translate('+dx+' '+dy+')'}>
      <path d="M0-8C-14-18-17 6-6 12Q-2 10 0 12C12 18 22-15 0-8" fill="#c83943" stroke="#8b2e35" strokeWidth="1.7"/>
      <path d="M0-6Q-2-18 12-18Q11-9 0-6" fill={mint}/>
    </g>):<path d="M-16-18L0-37L16-18Z" fill={amber}/>}
  </g>;
}

// The same marks drive the drawn distances and the scale descriptions.
// Labels show endpoints only, so the reader must find the unit interval.
export function GraduatedTools({es,mode}:{es:boolean;mode:'tools'|'scale'|'independent'}){
  const one=mode==='scale',both=mode==='independent',cupMax=both?400:500,steps=both?8:5,top=both?16:10;
  const level=both?5:0,point=one?3:both?6:0;
  const label=one?(es?'Báscula con 5 intervalos iguales entre 0 y 10 libras. La aguja señala la tercera marca después del cero.':
    'Scale with 5 equal spaces from 0 to 10 pounds. The pointer is at the third mark after zero.'):
    both?(es?'Taza de 0 a 400 mililitros. Agua en la quinta marca. Báscula de 0 a 16 libras. Aguja en la sexta marca. Ambos instrumentos tienen 8 intervalos iguales a partir del cero.':
      'Cup from 0 to 400 milliliters, water at mark five. Scale from 0 to 16 pounds, pointer at mark six. Each tool has eight equal intervals from zero.'):
    es?'Taza medidora en mililitros y báscula en libras.':'Measuring cup in milliliters and scale in pounds.';
  return <svg className={one?styles.singleTool:styles.tools} role="img" aria-label={label}
    viewBox={one?'206 0 218 258':'0 0 432 258'} data-graduated={mode}>
    {!one&&<g data-cup-steps={steps} data-level={level}>
      <path d="M161 76H180Q196 76 196 93V153Q196 166 181 166H161" fill="none" stroke={blue} strokeWidth="9"/>
      <path d="M33 41H162V218H33V62L15 41Z" fill="#f5faff" {...stroke}/>
      {level>0&&<rect x={35} y={205-18*level} width={125} height={11+18*level} fill={water} data-water-top/>}
      {level>0&&<path d="M35 115H160" stroke="#176987" strokeWidth={2.4}/>}
      {all(steps+1).map(i=><path key={i} data-cup-tick={i} d={'M33 '+(205-(144/steps)*i)+'h'+(i===0||i===steps?45:25)} stroke={navy} strokeWidth={2}/>)}
      <text x="95" y="67">{cupMax}</text><text x="95" y="210">0</text>
      <text x="90" y="244" textAnchor="middle">mL</text>
    </g>}
    <g transform="translate(314 166)" data-scale-steps={steps} data-pointer-mark={point}>
      {mode!=='tools'&&<Bag x={0} y={-69}/>}
      <rect x={-88} y={-69} width={176} height={15} rx={6} fill="#c1d9f6" {...stroke}/>
      <path d="M-70-54H70L91 49Q91 59 80 59H-80Q-91 59-91 49Z" {...stroke} fill="#edf5ff"/>
      <g transform="translate(0 33)">
        <path d="M-66 0A66 66 0 0 1 66 0Z" fill="white" {...stroke}/>
        {all(steps+1).map(i=><line key={i} data-scale-tick={i} x1={-65} y1={0} x2={-53} y2={0} stroke={navy} strokeWidth={2.2}
          transform={'rotate('+180*i/steps+')'}/>)}
        <path data-weight-hand d="M-53 0L-39-5V-2H4V2H-39V5Z" fill="#a44011" transform={'rotate('+180*point/steps+')'}/>
        <circle r={5} fill={navy}/>
        <text x={-65} y={18} textAnchor="middle">0</text><text x={65} y={18} textAnchor="middle">{top}</text>
      </g>
      <text x="0" y="81" textAnchor="middle">lb</text>
    </g>
  </svg>;
}

function Kite({x,y,color}:{x:number;y:number;color:string}){
  return <g transform={'translate('+x+' '+y+')'} data-kite-symbol>
    <path d="M0-17L14-3L0 16L-14-3Z" fill={color} {...stroke}/>
    <path d="M-12-3H12M0-15V14" stroke="white" strokeWidth="1.6"/>
    <path d="M0 16q-6 5 4 9" fill="none" stroke={navy} strokeWidth="1.7"/>
  </g>;
}

export function TimeDataFigure({id,es}:{id:string;es:boolean}){
  const t=(en:string,spanish:string)=>es?spanish:en;
  const picture=(label:string,h:number,children:ReactNode)=><svg className={styles.question}
    data-time-picture={id} role="img" aria-label={label} viewBox={'0 0 410 '+h}>{children}</svg>;
  const kind=ids[id];
  if(kind==='six'||kind==='nine')return kind==='six'?<ClockFace hour={6} minute={15}
    label={t('The long hand points at 3. The short hand is just past 6.','La manecilla larga señala el 3. La corta acaba de pasar el 6.')}/>:
    <ClockFace hour={9} minute={45} label={t('The long hand points at 9. The short hand is close to 10.','La manecilla larga señala el 9. La corta se acerca al 10.')}/>;
  if(kind==='tools'||kind==='scale')return <GraduatedTools mode={kind} es={es}/>;
  if(kind==='apples')return picture(t('Apple bags weighing 23 and 48 pounds.','Bolsas de manzanas de 23 y 48 libras.'),145,
    <>{[23,48].map((n,k)=><g key={n}><Bag x={121+166*k} y={99} apples/>
      <text x={121+166*k} y={127} textAnchor="middle">{n} lb</text></g>)}</>);
  if(kind==='students')return picture(t('Students in 2006. Grade two, 378 students. Grade three, 206 students.',
    'Estudiantes en 2006. Segundo grado, 378 estudiantes. Tercer grado, 206 estudiantes.'),158,
    <g textAnchor="middle">
      <rect x={24} y={10} width={362} height={136} rx={10} fill="#f4f8ff" {...stroke}/>
      <path d="M24 55H386M24 100H386M160 10V146" stroke="#94adcb" strokeWidth={1.5}/>
      <text x={92} y={40}>{t('Grade','Grado')}</text><text x={273} y={40}>{t('Students','Estudiantes')} · 2006</text>
      {[378,206].map((value,i)=><g key={value}><text x={92} y={84+45*i}>{i+2}</text><text data-grade={i+2} x={273} y={84+45*i}>{value}</text></g>)}
    </g>);
  if(kind==='jug')return picture(t('A 2-liter jug holds 1 liter right now.','Una jarra de dos litros contiene un litro de agua.'),188,
    <g><path d="M235 45H262Q300 45 300 95Q300 145 262 145H235" fill="none" stroke={navy} strokeWidth="10"/>
      <rect x={95} y={20} width={152} height={150} rx={10} fill="#eef6ff" {...stroke}/>
      <path d="M97 95H245V161Q245 168 236 168H106Q97 168 97 161Z" fill={water}/>
      {[2,1].map((n,i)=><g key={n}><path d={'M95 '+(30+65*i)+'h152'} stroke={blue} strokeDasharray="5 4" strokeWidth="2"/>
        <text x={75} y={36+65*i} textAnchor="end">{n} L</text></g>)}
    </g>);
  if(kind==='tiles'||kind==='votes'){
    const tiles=kind==='tiles',words=tiles?t('Red|Blue|Green','Rojo|Azul|Verde'):t('Cat|Dog|Fish','Gato|Perro|Pez');
    const labels=words.split('|'),cols=tiles?3:4,span=tiles?123:94;
    const order=tiles?[0,1,0,2,1,0]:[0,1,2,0,1,1,2,1];
    return picture(order.map(i=>labels[i]).join(', '),121,
      <>{order.map((id,k)=><g key={k} transform={'translate('+(20+(k%cols)*span)+' '+(8+56*Math.floor(k/cols))+')'}>
        <rect width={span-9} height={46} rx={9} fill={tiles?['#ffe3db','#dbeaff','#d0f6ed'][id]:'#edf4ff'}
          stroke={tiles?['#b43625',blue,mint][id]:'#92acc8'} strokeWidth={1.5}/>
        <text x={(span-9)/2} y={30} textAnchor="middle">{labels[id]}</text>
      </g>)}</>);
  }
  if(kind==='kites')return picture(t('Each kite picture means three kites. Red has three pictures. Blue has two.',
    'Cada dibujo representa tres cometas. La fila roja tiene tres dibujos y la azul dos.'),175,
    <><Kite x={126} y={20} color={mint}/><text x={155} y={27}>= 3 {t('kites','cometas')}</text>
      {[3,2].map((n,i)=><g key={n} transform={'translate(0 '+(77+53*i)+')'}>
        <text x={97} y={6} textAnchor="end">{i?t('Blue','Azul'):t('Red','Rojo')}</text>
        {all(n).map(k=><Kite key={k} x={151+k*70} y={0} color={i?blue:'#cb5141'}/>)}
      </g>)}</>);
  const names=t('Fiction|Science|Art','Ficción|Ciencias|Arte').split('|');
  return picture(t('Each dot means two books. Fiction has four dots, science has three, and art has two.',
    'Cada punto representa dos libros. Hay cuatro puntos de ficción, tres de ciencias y dos de arte.'),190,
    <><circle r="10" cx={139} cy={21} fill={mint}/><text x={163} y={28}>= 2 {t('books','libros')}</text>
      {[4,3,2].map((n,i)=><g key={i} transform={'translate(0 '+(65+46*i)+')'}>
        <text x={130} y={6} textAnchor="end">{names[i]}</text>
        {all(n).map(k=><circle key={k} cx={177+49*k} cy={0} r={13} fill={blue}/>)}
      </g>)}</>);
}

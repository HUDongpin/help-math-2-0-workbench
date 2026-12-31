import type {ReactNode} from 'react';
import {ProtractorScale} from './angles-protractor';
import styles from './question-figure.module.css';

const figures: Record<string,string>={
  'g04-l12-placement-076-q003':'lines','g04-l12-placement-076-q004':'lines',
  'g05-l13-placement-072-q026':'window',
  'g05-l13-placement-072-q004':'80','g05-l13-placement-072-q005':'160','g05-l13-placement-072-q006':'30',
  'shared-geo001-l01-p059-q021':'straight',
  'shared-geo001-l03-p049-q002':'triangles','shared-geo001-l03-p049-q005':'isosceles',
  'g04-l12-placement-076-q001':'corners','g04-l12-placement-076-q002':'corners',
  'g04-l12-placement-076-q024':'letters','shared-geo001-l08-p047-q001':'folds',
};
export const hasAngleFigure=(id:string)=>Object.hasOwn(figures,id);
const blue='#1c5289',teal='#057767',orange='#b4531e';
const polygon=(x:number,y:number,r:number,n:number)=>Array.from({length:n},(_,i)=>{
  const a=2*i*Math.PI/n-Math.PI/2;
  return [x+r*Math.cos(a),y+r*Math.sin(a)].join(',');
}).join(' ');

export function AnglesWarmup({id,es}:{id:string;es:boolean}){
  const t=(en:string,spanish:string)=>es?spanish:en;
  const kind=figures[id];
  const picture=(name:string,h:number,body:ReactNode)=>
    <svg className={styles.diagram} data-angle-warmup={id} viewBox={'0 0 390 '+h} role="img" aria-label={name}>{body}</svg>;
  const line={stroke:blue,strokeWidth:3,strokeLinejoin:'round' as const,fill:'#dcecff'};
  if(kind==='lines')return picture(t('Q and S are horizontal. Lines P and R meet at the square corner.',
    'Q y S son horizontales. Las rectas P y R se cruzan en la esquina marcada.'),185,<>
    <g strokeWidth="3" fill="none" strokeLinejoin="round" strokeLinecap="round">
      <path d="M42 58H356m-9-6 9 6-9 6M51 52l-9 6 9 6M42 126H356m-9-6 9 6-9 6M51 120l-9 6 9 6" stroke={blue}/>
      <g transform="translate(203 92) rotate(33.69)">
        <path d="M-130 0H130m-10-6 10 6-10 6M-120-6l-10 6 10 6" stroke={teal}/>
        <path d="M0-94V94m-6-10 6 10 6-10M-6-84l6-10 6 10" stroke={orange}/>
        <path d="M0-18H18V0" stroke="#654123" strokeWidth="2"/>
      </g>
    </g><text x="23" y="64">Q</text><text x="23" y="132">S</text>
    <text x="74" y="25">P</text><text x="277" y="20">R</text>
  </>);
  if(kind==='window')return picture(t('Half-circle window with three equal panes','Ventana semicircular con tres paneles iguales'),161,<>
    <path {...line} d="M63 145a132 132 0 0 1 264 0Z"/>
    <path d="M195 145 129 30.685A132 132 0 0 1 261 30.685Z" fill="#ffdfa1" stroke={blue} strokeWidth="3"/>
    <circle cx="195" cy="145" r="5" fill={teal}/>
  </>);
  if(kind==='straight')return picture(t('One straight angle split at 35 degrees','Un ángulo llano dividido en 35 grados y la parte restante'),150,<>
    <path d="M66 123A129 129 0 0 1 300.67 49L195 123Z" fill="#dfeaff"/>
    <path d="M195 123L300.67 49A129 129 0 0 1 324 123Z" fill="#cef3df"/>
    <path d="M22 123H368M195 123L345 17.97" stroke={blue} strokeWidth="3"/>
    <text x="126" y="74">2</text><text x="275" y="105">1</text><text x="345" y="86">35°</text>
    <circle cx="195" cy="123" r="4" fill={teal}/>
  </>);
  if(kind==='triangles'||kind==='isosceles'){
    const iso=kind==='isosceles';
    return picture(t('Triangle A has one square corner. B has three acute angles. C has '+(iso?'a square corner between equal legs.':'one wide, obtuse corner.'),
      'El triángulo A tiene un ángulo recto. B tiene tres ángulos agudos. C tiene '+(iso?'un ángulo recto entre lados iguales.':'un ángulo obtuso.')),147,<>
      <g {...line}>
        <path d="M14 33V103H118Z"/><path d="M143 103 195 13 247 103Z" fill="#cbefdd"/>
        <path d={iso?'M286 17V103H372Z':'M268 103 313 66 382 103Z'} fill="#ffe2a7"/>
        <path strokeWidth="2" fill="none" d={'M14 91h12v12'+(iso?' M286 91h12v12 M279 60h14M329 96v14M164 54l12 7M214 62l12-7M195 96v14':'')}/>
      </g>{[64,195,325].map((x,i)=><text key={x} x={x} y="137">{'ABC'[i]}</text>)}
    </>);
  }
  if(kind==='corners'||kind==='folds')return picture(kind==='corners'?t('Regular pentagon, equilateral triangle and rectangle','Pentágono regular, triángulo equilátero y rectángulo'):t('Regular octagon, circle and oval','Octágono regular, círculo y óvalo'),126,
    <g {...line}>
      <polygon points={polygon(62,63,53,kind==='folds'?8:5)}/>
      {kind==='folds'?<><circle cx="193" cy="63" r="48" fill="#cef4de"/><ellipse cx="323" cy="63" rx="58" ry="35" fill="#ffe5ae"/></>:
      <><polygon points={polygon(192,74,59,3)} fill="#cef4de"/><rect x="269" y="28" width="112" height="70" fill="#ffe5ae"/></>}
    </g>);
  if(kind==='letters')return picture(t('Block letters H, F and N','Letras de molde H, F y N'),127,
    <g fill="none" strokeWidth="15" strokeLinecap="square">
      <path d="M34 21V105M97 21V105M34 63H97" stroke={blue}/>
      <path d="M161 105V21H226M161 63H208" stroke={teal}/>
      <path d="M291 105V21L356 105V21" stroke={orange}/>
    </g>);
  const degrees=Number(kind),a=degrees*Math.PI/180;
  const label=t('Start from zero on the right. The two readings at the marked ray are ','Empieza en el cero de la derecha. Las dos lecturas de la semirrecta marcada son ')+
    Math.min(degrees,180-degrees)+'°'+t(' and ',' y ')+Math.max(degrees,180-degrees)+'°'+
    (degrees>90?t('. The ray points up and left.','. La semirrecta va hacia arriba a la izquierda.'):t('. The ray points up and right.','. La semirrecta va hacia arriba a la derecha.'));
  return <svg data-angle-warmup={id} viewBox="0 0 520 278" style={{display:'block',width:'min(100%, 560px)',height:'auto',margin:'0 auto'}} role="img" aria-label={label}>
    <ProtractorScale center={[260,245]} rotation={0}/>
    <g transform="translate(260 245)" fill="none" strokeWidth="4.5" strokeLinecap="round">
      <path d="M0 0H242m-12-8 12 8-12 8" stroke={blue}/>
      <path data-scale-ray={degrees} d="M0 0H233m-12-8 12 8-12 8" transform={'rotate('+(-degrees)+')'} stroke={teal}/>
      <circle cx={208*Math.cos(a)} cy={-208*Math.sin(a)} r="5" fill={teal}/><circle r="6" fill={blue}/>
    </g>
    {Array.from({length:19},(_,k)=>k*10).map(n=><g key={n}>
      {[165,128].map((r,k)=><text key={r} textAnchor="middle" fontSize={k?14:16} fontWeight={700}
        fill={k?orange:blue} stroke="#fff9e8" strokeWidth="5" paintOrder="stroke"
        x={260+Math.cos(n*Math.PI/180)*r} y={245-Math.sin(n*Math.PI/180)*r+(n===0||n===180?-9:5)}>
        {k?180-n:n}
      </text>)}
    </g>)}
    <text x="260" y="269" textAnchor="middle" fontSize="17" fill={blue}>O</text>
  </svg>;
}

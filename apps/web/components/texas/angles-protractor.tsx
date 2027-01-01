'use client';

import {useState, type KeyboardEvent, type PointerEvent} from 'react';
import styles from './angles-lab.module.css';

type XY = [number,number];
type Tr = (en:string,es:string)=>string;
const unit=30, ox=300, oy=269, radius=208;
const radians=(angle:number)=>angle*Math.PI/180;
const clamp=(n:number,min:number,max:number)=>Math.max(min,Math.min(max,n));
const polar=(degrees:number,length:number):XY=>[Math.cos(radians(degrees))*length,-Math.sin(radians(degrees))*length];
const nearest=(x:number,y:number)=>Math.atan2(y,x)*180/Math.PI;
const at=(x:number,y:number):XY=>[ox+x*unit,oy-y*unit];
const zero:XY=[0,0];

// Invert the current SVG transform on every move. The same handles work when
// the page is scrolled, zoomed or reflowed from a desktop to a phone.
function Handle({id,position,name,value,minimum,maximum,current,move,nudge}: {
  id: string; position: XY; name: string; value: string; minimum: number; maximum: number; current: number;
  move: (x:number,y:number)=>void; nudge:(dx:number,dy:number)=>void;
}) {
  function drag(event: PointerEvent<SVGGElement>) {
    const node=event.currentTarget;
    if (!node.hasPointerCapture(event.pointerId)) return;
    const transform=node.ownerSVGElement?.getScreenCTM();
    if (!transform) return;
    const p=new DOMPoint(event.clientX,event.clientY).matrixTransform(transform.inverse());
    move(p.x,p.y);
  }
  function key(event:KeyboardEvent<SVGGElement>){
    const deltas: Record<string,XY>={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,1],ArrowDown:[0,-1]};
    const delta=deltas[event.key];
    if (!delta) return;
    event.preventDefault();
    event.stopPropagation();
    nudge(...delta);
  }
  return <g data-angle-handle={id} role="slider" tabIndex={0} aria-label={name} aria-valuetext={value}
    aria-valuenow={current} aria-valuemin={minimum} aria-valuemax={maximum}
    transform={'translate('+position.join(' ')+')'} className={styles.handle}
    onKeyDown={key} onPointerDown={event=>{
      if(!event.isPrimary || event.button!==0)return;
      event.currentTarget.setPointerCapture(event.pointerId);
      event.currentTarget.focus({preventScroll:true});
    }}
    onPointerMove={drag}>
    <circle r="46" fill="transparent"/>
    <circle r="21" fill="white" stroke="#164884" strokeWidth="3"/>
    <circle r="14" fill="#ffd168" stroke="#884b05" strokeWidth="2"/>
    <path d="M-8 0H8M0-8V8" stroke="#643705" strokeWidth="3" strokeLinecap="round"/>
  </g>;
}

export function ProtractorScale({center,rotation}: {center:XY; rotation:number}) {
  return <g transform={'translate('+center.join(' ')+') rotate('+(-rotation)+')'}
    data-protractor-center={center.join(',')} data-protractor-zero={rotation}>
    <path d="M-208 0A208 208 0 0 1 208 0Z" fill="#fff8de" fillOpacity=".67" stroke="#76531e" strokeWidth="2.8"/>
    <path d="M-145 0A145 145 0 0 1 145 0" stroke="#a5884c" strokeWidth="2" fill="none"/>
    <path d="M0 0H208" stroke="#d17200" strokeWidth="8" opacity=".85"/>
    {Array.from({length:181},(_,d)=>{
      const major=d%10===0,half=d%5===0;
      const [x,y]=polar(d,radius),[u,v]=polar(d,radius-(major?21:half?14:7));
      return <line key={d} x1={x} y1={y} x2={u} y2={v} stroke={major?'#263e60':'#586176'}
        data-angle-tick={d} strokeWidth={major?2.8:half?2:1.2}/>;
    })}
  </g>;
}

type ToolState = {
  t: Tr;
  measure: boolean;
  point: XY;
  base: boolean;
  showRay: boolean;
  showScale: boolean;
  rotation: number;
  offset: XY;
  angle: number;
  completed?: boolean;
  editing?: 'point' | 'align' | 'ray';
  setPoint?: (x:number,y:number)=>void;
  setOffset?: (x:number,y:number)=>void;
  setTurn?: (n:number)=>void;
  setRay?: (n:number)=>void;
};

function Drawing({t,measure,point,base,showRay,showScale,rotation,offset,angle,completed,
  editing,setPoint,setOffset,setTurn,setRay}:ToolState) {
  const center=at(...offset), [px,py]=at(...point);
  const [rx,ry]=polar(angle,246);
  const [ex,ey]=polar(angle,70);
  const [zx,zy]=polar(rotation,radius),[hx,hy]=polar(angle,radius);
  const value=(p:XY)=>'x = '+p[0]+', y = '+p[1];
  const label=measure
    ? t('Grid with vertex O, a ray to the right and a movable point P.', 'Cuadrícula con vértice O, una semirrecta hacia la derecha y un punto P móvil.')
    : t('Angle measured counterclockwise from a horizontal ray pointing right.', 'Ángulo medido en sentido antihorario desde una semirrecta horizontal hacia la derecha.');
  return <svg viewBox="0 0 600 400" className={styles.instrument} role={editing?'group':'img'} aria-label={label}
    data-angle-board data-point={point.join(',')} data-angle={showRay?angle:undefined}>
    <g stroke="#cedff2" strokeWidth="1.3">
      {Array.from({length:19},(_,i)=><line key={i} x1={30+i*unit} y1="29" x2={30+i*unit} y2="359"/>)}
      {Array.from({length:12},(_,i)=><line key={i} x1="30" x2="570" y1={29+i*unit} y2={29+i*unit}/>)}
    </g>
    {showScale && <ProtractorScale center={center} rotation={rotation}/>}
    {measure && (editing==='point'||showRay) && <path d={'M300 269H'+px+'V'+py}
      fill="none" stroke="#637b9d" strokeWidth="3" strokeDasharray="7 5"/>}
    {base && <path data-base-ray d="M300 269H549m-15-10 15 10-15 10" fill="none" stroke="#164d92"
      strokeWidth="5" strokeLinejoin="round" strokeLinecap="round"/>}
    {showRay && <g transform="translate(300 269)">
      <path d={'M70 0A70 70 0 0 0 '+ex+' '+ey} fill="none" stroke="#067468" strokeWidth="5"/>
      <line x2={rx} y2={ry} stroke="#067468" strokeWidth="5" data-drawn-ray/>
      <path d="M230 -10L246 0L230 10" fill="none" stroke="#067468" strokeWidth="5"
        transform={'rotate('+(-angle)+')'} strokeLinecap="round" strokeLinejoin="round"/>
    </g>}
    {showScale&&[0,30,60,90,120,150,180].map(d=>{
      const [x,y]=polar(d+rotation,165);
      const h=d===0||d===180?-19:0;
      return <text key={d} data-angle-label={d} x={center[0]+x} y={center[1]+y+h+7} textAnchor="middle"
        stroke="#fff9ea" strokeWidth="5" paintOrder="stroke" fontSize="22" fontWeight="740"
        fill={d===0?'#914100':'#213c63'}>{d}°</text>;
    })}
    {showScale&&[0,30,60,90,120,150,180].map(d=>{
      const [x,y]=polar(d+rotation,115);
      return <text key={d} data-reverse-label={180-d} x={center[0]+x} y={center[1]+y+(d===0||d===180?-14:6)}
        textAnchor="middle" stroke="#fff9ea" strokeWidth="4" paintOrder="stroke" fontSize="18"
        fontWeight="680" fill="#8b4120">{180-d}°</text>;
    })}
    {measure && showRay && <>
      <circle cx={px} cy={py} r="7" fill="#16457d" stroke="white" strokeWidth="2"/>
      <text x={px-19} y={py-13} className={styles.pointName}>P</text>
    </>}
    <circle cx={ox} cy={oy} r="9" fill="#164681" stroke="white" strokeWidth="3"/>
    <text x={ox-3} y={oy+53} textAnchor="middle" className={styles.pointName}>
      {base||measure?'O':'?'}
    </text>
    {editing==='point' && setPoint && <>
      <Handle id="point" position={[px,py]} name={t('Move P with the arrow keys','Mueve P con las flechas')}
        value={value(point)} minimum={0} maximum={48} current={7*point[1]+point[0]}
        move={(x,y)=>setPoint(Math.round((x-ox)/unit),Math.round((oy-y)/unit))}
        nudge={(dx,dy)=>setPoint(point[0]+dx,point[1]+dy)}/>
      <text x={px-30} y={py-19} className={styles.pointName}>P</text>
    </>}
    {editing==='align' && setOffset && setTurn && <>
      <Handle id="center" position={center} name={t('Move the center with the arrow keys','Mueve el centro con las flechas')}
        value={value(offset)} minimum={0} maximum={8} current={3*(offset[1]+1)+offset[0]+1}
        move={(x,y)=>setOffset(Math.round((x-ox)/unit),Math.round((oy-y)/unit))}
        nudge={(dx,dy)=>setOffset(offset[0]+dx,offset[1]+dy)}/>
      <Handle id="zero" position={[center[0]+zx,center[1]+zy]}
        name={t('Rotate the zero mark','Gira la marca de cero')} value={rotation+'°'} minimum={-15} maximum={15} current={rotation}
        move={(x,y)=>setTurn(Math.round(nearest(x-center[0],center[1]-y)/5)*5)}
        nudge={(dx,dy)=>setTurn(rotation+5*(dx+dy))}/>
    </>}
    {editing==='ray' && setRay && <Handle id="ray" position={[ox+hx,oy+hy]}
      name={t('Move the second ray one degree at a time','Mueve la segunda semirrecta de grado en grado')}
      value={angle+'°'} minimum={0} maximum={180} current={angle}
      move={(x,y)=>setRay(Math.round(nearest(x-ox,Math.max(0,oy-y))))}
      nudge={(dx,dy)=>setRay(angle+dx+dy)}/>}
    <text textAnchor="middle" x="300" y="378" fill="#1a456d" fontSize="23" fontWeight="700">
      {completed ? measure?'∠O ≈ 37°':'∠O = 125°' : editing==='point'?'P ('+point[0]+', '+point[1]+')'
        : editing==='ray'?angle+'°' : ''}
    </text>
  </svg>;
}

export function SavedProtractor({code,drawing,t}:{code:string;drawing:number[];t:Tr}) {
  const measure=code==='4.7C';
  const point:XY=measure?[drawing[2],drawing[3]]:zero;
  return <Drawing t={t} measure={measure} base showRay showScale rotation={drawing[measure?4:2]}
    offset={[drawing[0],drawing[1]]} point={point} angle={measure?nearest(...point):drawing[3]} completed/>;
}

type Props = {
  code: string; beat:number; t:Tr;
  hint:(message:string)=>void;
  solve:(message:string,drawing?:number[])=>void;
};
export function ProtractorLab({code,beat,t,hint,solve}:Props) {
  const measure=code==='4.7C';
  const [step,setStep]=useState<'base'|'point'|'align'|'read'|'ray'|'scale'>('base');
  const [point,movePoint]=useState<XY>(zero);
  const [offset,moveOffset]=useState<XY>([-1,0]);
  const [rotation,rotate]=useState(10);
  const [ray,draw]=useState(90);
  const [reading,setReading]=useState('');
  const measured=point[0]||point[1]?nearest(...point):0;
  const centered=offset[0]===0 && offset[1]===0;
  const visible=beat===2;
  const base=!visible||step!=='base';
  const projected=visible ? point : [4,3] as XY;
  const showScale=visible ? !['base','point'].includes(step) : beat===1;
  const showRay=measure ? !visible||showScale : beat===0||step==='ray'||step==='scale';
  const advance=(next:typeof step)=>{hint('');setStep(next);};
  const control=(id:string,label:string,run:()=>void,disabled=false)=>
    <button type="button" key={id} className={styles.choice} data-angle-action={id} disabled={disabled} onClick={run}>
      {label}
    </button>;
  const setPoint=(x:number,y:number)=>{hint('');movePoint([clamp(x,0,6),clamp(y,0,6)]);};
  const setOffset=(x:number,y:number)=>{hint('');moveOffset([clamp(x,-1,1),clamp(y,-1,1)]);};
  const setTurn=(degrees:number)=>{hint('');rotate(clamp(degrees,-15,15));};
  const setRay=(degrees:number)=>{hint('');draw(clamp(degrees,0,180));};
  function arrows(id:'center'|'p',pair:XY,run:(x:number,y:number)=>void){
    const low=id==='center'?-1:0,high=id==='center'?1:6;
    return <div className={styles.nudges}>
      {control(id+'-left','←',()=>run(pair[0]-1,pair[1]),pair[0]===low)}
      {control(id+'-right','→',()=>run(pair[0]+1,pair[1]),pair[0]===high)}
      {control(id+'-down','↓',()=>run(pair[0],pair[1]-1),pair[1]===low)}
      {control(id+'-up','↑',()=>run(pair[0],pair[1]+1),pair[1]===high)}
    </div>;
  }
  const direction=measure?t('Which way should the first ray point?', '¿Hacia dónde apunta la primera semirrecta?')
    : t('Label the vertex where the rays will meet.', 'Marca el vértice donde se encontrarán las semirrectas.');
  function align(){
    if(!centered)hint(t('Place the center cross on O.', 'Coloca la cruz del centro sobre O.'));
    else if(rotation!==0)hint(t('Rotate the zero mark onto the horizontal ray.', 'Gira la marca de cero hasta la semirrecta horizontal.'));
    else advance(measure?'read':'ray');
  }
  function read(){
    if(!/^\d{1,3}$/.test(reading)||Number(reading)!==Math.round(measured)){
      hint(t('Start at zero on the right. Read where OP crosses the scale, between 30° and 40°.',
        'Empieza en el cero de la derecha. Lee dónde cruza OP la escala, entre 30° y 40°.'));
      return;
    }
    solve(t('The ray crosses just before 37°. The nearest whole degree is 37°.',
      'La semirrecta cruza justo antes de 37°. Al grado más cercano son 37°.'),[...offset,...point,rotation,Number(reading)]);
  }
  return <>
    <Drawing t={t} measure={measure} point={projected} base={base} showRay={showRay} showScale={showScale}
      rotation={visible?rotation:0} offset={visible?offset:zero} angle={measure?(visible?measured:nearest(...projected)):visible?ray:125}
      editing={visible&&(step==='align'||step==='point'||step==='ray')?step:undefined}
      setPoint={setPoint} setOffset={setOffset} setRay={setRay} setTurn={setTurn}/>
    {visible && step==='base' && <div className={styles.task}>
      <strong>{direction}</strong>
      <div className={styles.actions}>
        {control(measure?'base-left':'label-tip',measure?t('Left','Izquierda'):t('Arrow tip','Punta de flecha'),()=>
          hint(measure?t('Start at O and follow the grid to the right.','Empieza en O y sigue la cuadrícula hacia la derecha.')
            :t('The vertex is the common starting point.','El vértice es el punto de partida común.')))}
        {control(measure?'base':'label-o',measure?t('Right','Derecha'):t('Point O','Punto O'),()=>advance(measure?'point':'align'))}
      </div>
    </div>}
    {visible && step==='point' && <div className={styles.task}>
      <strong>{t('Drag P or use the arrows. Go 4 right and 3 up from O.',
        'Arrastra P o usa las flechas. Avanza 4 a la derecha y 3 hacia arriba desde O.')}</strong>
      <div className={styles.actions}>{arrows('p',point,setPoint)}
        {control('draw-op',t('Draw ray OP','Trazar OP'),()=>{
          if(point[0]!==4||point[1]!==3)hint(t('Count the horizontal and vertical steps separately.',
            'Cuenta por separado los pasos horizontales y verticales.'));
          else advance('align');
        },point[0]===0&&point[1]===0)}
      </div>
    </div>}
    {visible && step==='align' && <div className={styles.task}>
      <strong>{t('Drag the two gold handles or use the buttons. Center on O and line up 0° on the right.',
        'Arrastra los dos puntos dorados o usa los botones. Centra en O y alinea el 0° de la derecha.')}</strong>
      <div className={styles.align}>
        <div role="group" aria-label={t('Move center','Mover el centro')}>
          <b aria-live="polite">{t('Center','Centro')} ({offset.join(', ')})</b>
          {arrows('center',offset,setOffset)}
        </div>
        <div role="group" aria-label={t('Rotate scale','Girar la escala')}>
          <b aria-live="polite">{t('Rotation','Giro')} {rotation}°</b>
          <div className={styles.nudges}>
            {control('zero-cw','−5°',()=>setTurn(rotation-5),rotation===-15)}
            {control('zero-ccw','+5°',()=>setTurn(rotation+5),rotation===15)}
          </div>
        </div>
        {control('align',t('Check alignment','Comprobar alineación'),align)}
      </div>
    </div>}
    {visible && step==='read' && <>
      <div className={styles.zoom} aria-label={t('Enlarged scale between 30 and 40 degrees','Escala ampliada entre 30 y 40 grados')}>
        <svg viewBox="0 0 440 74" role="img" aria-label={t('The ray crosses just below the seventh mark after 30 degrees.',
          'La semirrecta cruza justo antes de la séptima marca después de los 30 grados.')}>
          <path d="M30 37H410" stroke="#335580" strokeWidth="2"/>
          {Array.from({length:11},(_,i)=><g key={i} transform={'translate('+(30+38*i)+' 0)'}>
            <path d={i%5?'M0 24V43':'M0 15V43'} stroke="#335580" strokeWidth="2"/>
            <text y="64" fontSize="17" textAnchor="middle" fontWeight="650" fill="#153b6c">{i+30}</text>
          </g>)}
          <path d={'M'+(30+38*(measured-30))+' 3v36'} stroke="#006e63" strokeWidth="5" strokeLinecap="round"/>
        </svg>
      </div>
      <form className={styles.task} onSubmit={e=>{e.preventDefault();read();}}>
        <strong>{t('Measure the smaller angle to the nearest degree.', 'Mide el ángulo menor al grado más cercano.')}</strong>
        <div className={styles.actions}>
          <label>{t('Angle','Ángulo')}<input inputMode="numeric" data-angle-input="measure" maxLength={4} required
            value={reading} onChange={e=>{hint('');setReading(e.currentTarget.value);}}/>°</label>
          <button className={styles.choice} type="submit" disabled={!reading} data-angle-action="check-measure">
            {t('Check','Comprobar')}
          </button>
        </div>
      </form>
    </>}
    {visible && step==='ray' && <div className={styles.task}>
      <strong>{t('Drag the ray to 125° or adjust it in steps.', 'Arrastra la semirrecta a 125° o ajústala por pasos.')}</strong>
      <div className={styles.actions}>
        {[-10,-5,-1,1,5,10].map(n=>control((n>0?'plus':'minus')+Math.abs(n),(n>0?'+':'−')+Math.abs(n)+'°',
          ()=>setRay(ray+n),ray+n<0||ray+n>180))}
        {control('draw-angle',t('Draw angle','Trazar ángulo'),()=>{
          if(ray===125)advance('scale');
          else hint(t('125° is halfway between 120° and 130°.', '125° está a mitad de camino entre 120° y 130°.'));
        })}
      </div>
    </div>}
    {visible && step==='scale' && <div className={styles.task}>
      <strong>{t('Why use the scale starting at zero on the right?', '¿Por qué usar la escala que empieza en cero a la derecha?')}</strong>
      <div className={styles.actions}>
        {control('scale-left',t('The second ray points left','La segunda semirrecta apunta a la izquierda'),
          ()=>hint(t('Check the starting ray, not the ending ray.', 'Fíjate en la semirrecta inicial.')))}
        {control('scale-right',t('Zero is on the first ray','El cero está en la primera semirrecta'),()=>
          solve(t('Your angle is obtuse. The first ray points to 0° and the second to 125°.',
            'El ángulo es obtuso. La primera semirrecta señala 0° y la segunda 125°.'),[...offset,rotation,ray]))}
      </div>
    </div>}
  </>;
}

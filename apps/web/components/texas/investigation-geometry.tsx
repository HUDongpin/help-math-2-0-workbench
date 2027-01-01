'use client';

import {useState,type ReactNode} from 'react';
import styles from './investigation.module.css';
import models from './investigation-models.module.css';
import primary from './investigation-grade45.module.css';

const fill='#a8dfda',blue='#2d5eac',gold='#ffd177',ink='#153c67';
const list=(n:number)=>Array.from({length:n},(_,k)=>k);
type Example={code:string;locale:'en'|'es'};

function Cubes({code,locale}:Example){
  const [length,width,tall]=code==='5.6A'?[3,2,2]:code==='5.6B'?[4,3,5]:code==='5.4G'?[4,2,3]:[5,3,2];
  const [layers,setLayers]=useState(1);
  const [complete,setComplete]=useState(false);
  const es=locale==='es';
  const stack=(wide:number,deep:number)=>
    <svg viewBox={'0 0 '+(36+(wide+deep)*20)+' '+(35+tall*22+10*(wide+deep))} aria-hidden="true">
      <g transform={'translate('+(16+deep*20)+' '+(15+tall*22)+')'} stroke="#284b7c" strokeWidth="1.1">
        {list(layers).map(z=>list(deep).map(y=>list(wide).map(x=>{
          const gap=code==='5.6A'&&z===1&&y===deep-1&&x===wide-1&&!complete;
          return <g key={[z,y,x].join('-')} data-unit-cube={gap?'gap':'filled'}
            transform={'translate('+(x-y)*20+' '+((x+y)*10-z*22)+')'} strokeDasharray={gap?'3 2':undefined}>
            <path d="M-20 10 0 20V-2L-20 -12Z" fill={gap?'none':z%2?'#ef9d32':'#39a7ac'}/>
            <path d="M0 20 20 10V-12L0 -2Z" fill={gap?'none':z%2?'#ffd07b':'#9adad6'}/>
            <path d="M0 -22 20 -12 0 -2 -20 -12Z" fill={gap?'none':z%2?'#ffe8bf':'#def8f4'}/>
          </g>;
        })))}
      </g>
    </svg>;
  const compare=code==='5.4G';
  return <div className={styles.solid}>
    {compare?<div className={primary.pair}>
      <figure>{stack(length,width)}<figcaption>{es?'Prisma rectangular':'Rectangular prism'}<b>Base · 4 × 2</b></figcaption></figure>
      <figure>{stack(3,3)}<figcaption>{es?'Cubo':'Cube'}<b>Base · 3 × 3</b></figcaption></figure>
    </div>:stack(length,width)}
    <div className={compare?primary.layerControl:undefined}>
      {!compare&&<><strong>{es?'Capas de cubos':'Cube layers'}</strong>
        <p>Base · {length} × {width}</p></>}
      <label><span>{compare?(es?'Capas visibles en cada cuerpo':'Layers shown on each solid'):
        (es?'Capas visibles':'Layers shown')} · <span>{layers} / {tall}</span></span>
        <input type="range" min={1} max={tall} value={layers} data-layer-count={layers}
          onChange={e=>setLayers(Number(e.target.value))}/></label>
      {code==='5.6A'&&layers===2&&<button type="button" data-fill-gap aria-pressed={complete} onClick={()=>setComplete(!complete)}>
        {es?(complete?'Quitar un cubo':'Llenar el hueco'):(complete?'Remove one cube':'Fill the gap')}</button>}
    </div>
  </div>;
}

function Sectors({locale}:Example){
  const [n,setN]=useState(8);
  const es=locale==='es',angle=Math.PI/n,r=69,w=r*Math.sin(angle),h=r*Math.cos(angle);
  const arc='M0 0 L'+(-w)+' '+(-h)+' A'+r+' '+r+' 0 0 1 '+w+' '+(-h)+'Z';
  return <div className={styles.geometric}>
    <svg viewBox="0 0 444 174" aria-hidden="true">
      <g stroke="white" strokeWidth=".9">
        {list(n).map(k=><g key={k} fill={k%2?blue:fill}>
          <path d={arc} transform={'translate(83 83) rotate('+k*360/n+')'}/>
          <path d={arc} transform={'translate('+(306+(k-(n-1)/2)*w)+' '+(82+(k%2?-h/2:h/2))+') rotate('+(k%2?180:0)+')'}/>
        </g>)}
      </g>
      <path d="M83 83h69" stroke={ink} strokeWidth="2"/>
      <g textAnchor="middle" fontSize={14} fill={ink}><text x={84} y={169}>r = 4 cm</text>
        <text x="306" y="151">{es?'Medio contorno arriba':'Half the rim on top'}</text></g>
    </svg>
    <label>{es?'Sectores iguales':'Equal sectors'} · {n}
      <input type="range" min={6} max={32} step={2} value={n} data-sector-count={n} onChange={e=>setN(Number(e.target.value))}/></label>
  </div>;
}

function Pour({locale,code}:Example){
  const [level,setLevel]=useState(0);
  const es=locale==='es',cone=code==='8.6B',top=178-48*level;
  return <div className={styles.solid}>
    <svg viewBox="0 0 350 209" aria-hidden="true">
      <g stroke={ink} strokeWidth="2" fill={fill} strokeLinejoin="round">
        {cone?<><path d="M18 34 L81 178 144 34Z"/><ellipse cx={81} cy={34} rx={63} ry={16} fill="#daf4f2"/></>:
          <><path d="M18 34 L81 178 144 34Z"/><path d="M18 34 51 14 144 34 110 54Z" fill="#daf4f2"/><path d="M110 54 81 178"/></>}
        <path d="M192 34 V178 H318 V34" fill="white"/>
        {level>0&&<rect x={193} y={top} width={124} height={178-top} fill="#73d0cf" stroke="none"/>}
        {cone?<><ellipse cx="255" cy="178" rx="63" ry="16" fill={level?fill:'white'}/>
          {!!level&&<ellipse cx="255" cy={top} rx="62" ry="16" />}</>:
          <path d="M318 34 342 20 342 164 318 178Z" fill="#d8e7fc"/>}
        {[82,130].map(y=><path key={y} d={'M192 '+y+'h126'} strokeDasharray="5 4" strokeWidth="1.1"/>)}
        {cone?<ellipse cx="255" cy="34" rx="63" ry="16" fillOpacity=".3"/>:
          <path d="M192 34 216 20 342 20 318 34Z" fillOpacity=".3"/>}
      </g>
    </svg>
    <div>
      <strong>{es?'Misma base y altura':'Same base and height'}</strong>
      <p role="status">{es?'Medidas vertidas':'Cups poured'} · {level} / 3</p>
      <button type="button" data-pours={level} onClick={()=>setLevel((level+1)%4)}>
        {es?(level===3?'Vaciar':'Verter una medida'):(level===3?'Empty':'Pour a cup')}</button>
    </div>
  </div>;
}

function CornerSquare({locale}:Example){
  const [show,setShow]=useState(true);
  const es=locale==='es';
  return <div className={styles.solid}>
    <svg viewBox="-28 -28 238 238" aria-hidden="true">
      <rect width="182" height="182" fill="white" stroke={blue} strokeWidth={2}/>
      <g fill={gold} stroke={ink} strokeWidth={1.4}>
        {show&&list(4).map(k=><path d="M0 0H78L0 104Z" key={k} transform={'rotate('+90*k+' 91 91)'}/>)}
        <path d="M78 0 182 78 104 182 0 104Z" fill={fill}/>
      </g>
      <g fontSize={15} textAnchor="middle" fontWeight={650} fill={ink}>
        <text x={39} y={-7}>3</text><text x={130} y={-7}>4</text><text x={91} y={96}>c²</text><text x={91} y={201}>7</text>
      </g>
    </svg>
    <button type="button" data-corners={show} onClick={()=>setShow(!show)}>
      {es?(show?'Quitar los triángulos':'Reponer los triángulos'):(show?'Remove triangles':'Restore triangles')}</button>
  </div>;
}

function SetBox({className,name,cards,children}:{
  className:string;name:string;cards?:string[];children?:ReactNode;
}){
  return <div className={className} role="group" aria-label={name}>
    <span>
      <span aria-hidden="true">{name}</span>
      {cards&&<span>{cards.map(value=><b key={value}>{value}</b>)}</span>}
    </span>
    {children}
  </div>;
}

function RationalSets({es,groups}:{es:boolean;groups?:[string[],string[],string[]]}){
  return <SetBox className={models.rational} name={es?'Racionales':'Rational numbers'} cards={groups?.[0]}>
    <SetBox className={models.integer} name={es?'Enteros':'Integers'} cards={groups?.[1]}>
      <SetBox className={models.whole} name={es?'Enteros no negativos':'Whole numbers'} cards={groups?.[2]}/>
    </SetBox>
  </SetBox>;
}

export function InvestigationGeometry({code,locale,solved}:Example & {solved?:boolean}){
  const es=locale==='es';
  if(['5.6A','5.6B','5.4G','5.4H'].includes(code))return <Cubes code={code} locale={locale}/>;
  if(code==='7.8C')return <Sectors code={code} locale={locale}/>;
  if(code==='7.8A'||code==='8.6B')return <Pour code={code} locale={locale}/>;
  if(code==='8.6C')return <CornerSquare code={code} locale={locale}/>;
  if(code==='7.2')return <div className={models.sets}>
    <p>{es?'Clasifica una fila a la vez. Cuenta cada tarjeta solo en su región más pequeña, aunque dos tengan el mismo valor.':
      'Sort one row at a time. Count each card only in its smallest region, even if two cards have the same value.'}</p>
    {solved?<div className={models.rows}>
      <div><strong>{es?'Fila 1':'Row 1'}</strong>
        <RationalSets es={es} groups={[['−3/2','0.4'],['−5'],['0','9/3']]}/></div>
      <div><strong>{es?'Fila 2':'Row 2'}</strong>
        <RationalSets es={es} groups={[['5/8','1/3'],['−2','−8/4'],['7','6.0']]}/></div>
    </div>:<RationalSets es={es}/>}
  </div>;
  if(code==='8.2A')return <div className={models.sets}>
    <p>{es?'Al contar cada conjunto, incluye los números de todos los recuadros interiores.':
      'When counting each set, include the numbers in all its inner boxes.'}</p>
    <SetBox className={models.real} name={es?'Números reales':'Real numbers'}>
      <div className={models.rows}>
        <RationalSets es={es} groups={[['1/2'],['−6'],['0','4']]}/>
        <SetBox className={models.irrational} name={es?'Irracionales':'Irrational numbers'} cards={['√5','π']}/>
      </div>
    </SetBox>
  </div>;
  if(code==='6.2A')return <div className={styles.sets}>
    <strong style={{width:'100%'}}>{es?'Solo es un ejemplo. Cuenta por separado las tarjetas de cada fila de la tabla.':
      'Example only. Count the cards in each table row separately.'}</strong>
    <div>{es?'Racionales':'Rational numbers'} · 2/3
      <div>{es?'Enteros':'Integers'} · −5
        <div>{es?'Enteros no negativos':'Whole numbers'} · 0, 1, 2</div>
      </div>
    </div>
  </div>;
  if(code==='7.9C')return <svg className={styles.diagram} viewBox="0 0 326 252" aria-hidden="true">
    <g stroke={ink} strokeWidth="2" fill={fill}>
      <path d="M83 75H243V235H123A40 40 0 0 0 83 195Z"/>
      <path d="M83 75L123 15H203L243 75Z" fill={gold}/>
      <path strokeDasharray="4 3" fill="none" d="M83 195V235H123M123 75V15"/>
    </g>
    <g fill={ink} fontSize={14} textAnchor="middle">
      <text x={163} y={94}>8 m</text><text x={163} y={36}>4 m</text><text x={148} y={58}>3 m</text>
      <text x={266} y={160}>8 m</text><text x={52} y={220}>r = 2 m</text>
    </g>
  </svg>;
  if(code==='7.9D')return <svg className={styles.diagram} viewBox="-18 -18 292 292" aria-hidden="true">
    <rect x="80" y="80" width="96" height="96" stroke={ink} strokeWidth="2" fill={fill}/>
    {list(4).map(k=><path key={k} d="M80 80L128 0L176 80Z" transform={'rotate('+90*k+' 128 128)'} fill={gold} strokeWidth="2" stroke={ink}/>)}
    <path d="M128 0v80" stroke={ink} strokeDasharray="5 3"/>
    <text x="139" y="57" fontSize="15" fill={ink}>5 cm</text><text x="108" y="103" fontSize="16" fill={ink}>6 cm</text>
  </svg>;
  const top=code==='8.8D';
  return <svg className={styles.diagram} viewBox="0 0 370 200" aria-hidden="true">
    {top?<><path d="M90.26 170H279.14L222 13Z" fill={fill} stroke={ink} strokeWidth="2"/>
      <path d="M20 13H350" stroke={blue} strokeWidth={2} strokeDasharray="8 4"/>
      <text x="115" y="159">50°</text><text x="241" y="159">70°</text><text x="211" y="49">?</text></>:
      <><path d="M128 180H242L185 23Z" fill={fill} stroke={ink} strokeWidth="2"/>
        <path d="M185 23L178 4" stroke={ink} strokeWidth="2"/>
        <text x="185" y="92" textAnchor="middle">40°</text><text x="145" y="166">x</text><text x="216" y="166">x</text></>}
  </svg>;
}
export const geometryExamples=['5.6A','5.6B','5.4G','5.4H','6.2A','7.2','8.2A','7.8C','7.8A','8.6B','8.6C','7.9C','7.9D','8.8D','7.11C'];

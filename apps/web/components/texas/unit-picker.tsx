'use client';

import {useEffect,useRef} from 'react';
import type {PilotTopic} from '@/lib/texas-pilot';
import styles from './unit-picker.module.css';

export const unitLabel=(t:PilotTopic)=>[...new Set(t.steps.map(s=>s.unit))].join(' · ');
export const orderedPaths=(paths:PilotTopic[])=>[...paths].sort((a,b)=>a.steps[0].unit.localeCompare(b.steps[0].unit));

// Scroll the unit list, never the entire classroom, on a deep link.
export function useUnitList(id:string) {
  const ref=useRef<HTMLElement>(null);
  useEffect(()=>{
    const nav=ref.current;
    const link=nav?.querySelector<HTMLAnchorElement>('a[aria-current="page"]');
    if(!nav||!link)return;
    const y=link.getBoundingClientRect().top-nav.getBoundingClientRect().top;
    if(y<0||y+link.offsetHeight>nav.clientHeight)nav.scrollTop+=y-8;
  },[id]);
  return ref;
}

export function GradeFilter({locale,query,onChange}:{locale:'en'|'es';query:string;onChange:(q:string)=>void}){
  const es=locale==='es';
  return <div role="group" className={styles.grades} aria-label={es?'Elegir grado':'Choose grade'}>
    {['','3','4','5','6','7','8'].map(n=>{
      const value=n?'G'+n:'';
      return <button type="button" key={value} aria-pressed={query===value} data-unit-grade={n}
        aria-label={n?(es?'Grado ':'Grade ')+n:(es?'Todos los grados':'All grades')}
        onClick={()=>onChange(value)}>{n|| (es?'Todos los grados':'All grades')}</button>;
    })}
  </div>;
}

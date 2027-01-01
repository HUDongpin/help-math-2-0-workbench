'use client';

import {useState} from 'react';
import styles from './garden-transfer.module.css';

type Props={locale:'en'|'es';response?:[number,number];submit?:(values:number[])=>void};

// This is a separate application of 4.5D after both original stars.
// It never changes the original answer sheet, denominator or unlock state.
export function GardenTransfer({locale,response,submit}:Props){
  const [entries,setEntries]=useState(['','']);
  const t=(en:string,es:string)=>locale==='es'?es:en;
  const labels=[t('Fence length (m)','Longitud de la cerca (m)'),t('Planting area (m²)','Área de siembra (m²)')];
  const ready=entries.every(value=>/^\d{1,4}$/.test(value));
  const correct=response?.[0]===20&&response[1]===21;
  return <div data-garden-transfer className={styles.activity} lang={locale}>
    <h3>{t('4.5D · A different garden','4.5D · Un jardín diferente')}</h3>
    <p>{t('A garden is 7 m long and 3 m wide. How much fence surrounds it? How much ground can you plant?',
      'Un jardín mide 7 m de largo y 3 m de ancho. ¿Cuánta cerca necesitas para rodearlo? ¿Qué superficie puedes sembrar?')}</p>
    <svg viewBox="0 0 310 142" className={styles.plot} role="img" aria-label={t('Grid of 7 columns and 3 rows, one meter per side of each square','Cuadrícula de 7 columnas y 3 filas, con cuadrados de un metro de lado')}>
      <rect x="47" y="33" width="224" height="96" rx="2" fill="#d4f5e6" stroke="#185fa8" strokeWidth="4"/>
      <path d="M79 34v94M111 34v94M143 34v94M175 34v94M207 34v94M239 34v94M48 65H270M48 97H270" fill="none" stroke="#359f85" strokeWidth="1.4"/>
      <text x="159" y="21">7 m</text><text x="22" y="87">3 m</text>
    </svg>
    {submit&&!response?<form onSubmit={e=>{e.preventDefault();if(ready)submit(entries.map(Number));}}>
      <div className={styles.fields}>{labels.map((label,i)=><label key={i}>{label}
        <input data-garden-field={i?'area':'perimeter'} inputMode="numeric" type="text" maxLength={4}
          autoComplete="off" value={entries[i]} aria-invalid={Boolean(entries[i])&&!/^\d{1,4}$/.test(entries[i])}
          onChange={e=>setEntries(entries.map((v,n)=>n===i?e.target.value:v))}/>
      </label>)}</div>
      <button type="submit" data-garden-submit disabled={!ready}>{t('Save my answer','Guardar mi respuesta')}</button>
      <small>{t('Optional. Submit once. This does not change your stars.','Es opcional. Puedes enviar una respuesta. Tus estrellas no cambian.')}</small>
    </form>:response?<div role="status" data-garden-values={response.join(',')} data-garden-result={correct?'match':'review'}>
      <b>{submit?t('Your saved work','Tu respuesta guardada'):t('Student response','Respuesta del estudiante')}</b>
      <div className={styles.fields}>{labels.map((s,n)=><span key={n}>{s} <strong>{response[n]}</strong></span>)}</div>
      <b>{correct?t('Both measurements match.','Las dos medidas coinciden.'):t('Check the edge and the inside separately.','Revisa el borde y el interior por separado.')}</b>
    </div>:<b>{t('No response yet.','Aún no hay respuesta.')}</b>}
    {(!submit||response)&&<p>{t('Trace all four sides for the fence. Count the squares for the ground.','Recorre los cuatro lados para medir la cerca. Cuenta los cuadrados para medir la superficie.')}<br/>
      <strong>7 + 3 + 7 + 3 = 20 m</strong> · <strong>7 × 3 = 21 m²</strong></p>}
    {!submit&&<small>{t('Ask the student to point to a meter and a square meter. This extra task is separate from the ten guided items.',
      'Pide al estudiante que señale un metro y un metro cuadrado. Esta actividad adicional se registra aparte de las diez preguntas guiadas.')}</small>}
  </div>;
}

'use client';

import {useRef, useState, type PointerEvent} from 'react';
import type {ModelNarration} from './model-lines';
import styles from './geometry.module.css';

const radians = Math.PI / 180;
const blue = '#1c589e';
const green = '#087765';
const orange = '#b54d13';

function arc(x: number, y: number, radius: number, start: number, end: number) {
  const point = (angle: number) =>
    `${x + radius * Math.cos(angle * radians)} ${y + radius * Math.sin(angle * radians)}`;
  return `M${point(start)} A${radius} ${radius} 0 0 1 ${point(end)}`;
}

type ModelProps = {spanish: boolean; narrate: ModelNarration};

function Triangle({spanish, narrate}: ModelProps) {
  const [position, setPosition] = useState(36);
  const [parallel, setParallel] = useState(false);
  const moved = useRef(false);
  function changePosition(next: number) {
    if (next === position) return;
    setPosition(next);
    moved.current = true;
  }
  // Announce a completed gesture, rather than each intermediate coordinate.
  function finishMove() {
    if (!moved.current) return;
    moved.current = false;
    narrate('triangle-move');
  }
  function toggleParallel() {
    setParallel(!parallel);
    narrate(parallel ? 'parallel-hide' : 'parallel-show');
  }
  const left = 44;
  const right = 376;
  const base = 197;
  const target = 108 + position * 2.04;
  // Snap both base rays to whole degrees, then intersect them. The drawing
  // agrees with all three readouts even near the ends of the slider.
  const a = Math.round(Math.atan2(145, target - left) / radians);
  const b = Math.round(Math.atan2(145, right - target) / radians);
  const c = 180 - a - b;
  const slopeA = Math.tan(a * radians);
  const slopeB = Math.tan(b * radians);
  const x = (left * slopeA + right * slopeB) / (slopeA + slopeB);
  const y = base - (x - left) * slopeA;
  function move(event: PointerEvent<SVGCircleElement>) {
    const matrix = event.currentTarget.getScreenCTM();
    if (!matrix) return;
    const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
    const sliderPosition = (point.x - 108) / 2.04;
    changePosition(Math.max(0, Math.min(100, 2 * Math.round(sliderPosition / 2))));
  }
  const measures = `∠A = ${a}°, ∠B = ${b}°, ∠ACB = ${c}°`;
  return <div className={styles.model} data-geometry="triangles">
    <svg className={styles.figure} viewBox="0 0 420 230" role="img"
      aria-label={measures + (parallel ? (spanish ? '. DE paralela a AB. ∠DCA = ∠A, ∠BCE = ∠B.' : '. DE parallel to AB. ∠DCA = ∠A, ∠BCE = ∠B.') : '')}>
      <path d={`M44 197 L${x} ${y} L376 197 Z`} fill="#eef6ff" stroke="#29496a" strokeWidth="3" />
      <g strokeWidth="4" fill="none">
        <path d={arc(left, base, 35, -a, 0)} stroke={blue} />
        <path d={arc(right, base, 35, 180, 180 + b)} stroke={green} />
        <path d={arc(right, base, 27, 180, 180 + b)} stroke={green} />
        <path d={arc(x, y, 35, b, 180 - a)} stroke={orange} />
        {parallel && <>
          <path d={`M38 ${y} H382`} stroke="#425873" strokeDasharray="7 4" strokeWidth="2.5" />
          <path d={arc(x, y, 35, 180 - a, 180)} stroke={blue} />
          <path d={arc(x, y, 35, 0, b)} stroke={green} />
          <path d={arc(x, y, 27, 0, b)} stroke={green} />
        </>}
      </g>
      <text x="33" y="219" fill={blue}>A</text><text x="387" y="219" fill={green}>B</text>
      <text x={x} y={y - 22} fill={orange}>C</text>
      {parallel && <><text x="22" y={y + 7} fill={blue}>D</text><text x="398" y={y + 7} fill={green}>E</text></>}
      <circle cx={x} cy={y} r="10" fill={orange} stroke="white" strokeWidth="3" />
      <circle className={styles.drag} cx={x} cy={y} r="31" fill="transparent"
        onPointerDown={(event) => event.currentTarget.setPointerCapture(event.pointerId)}
        onLostPointerCapture={finishMove}
        onPointerMove={(event) => {if (event.currentTarget.hasPointerCapture(event.pointerId)) move(event);}} />
    </svg>
    <div className={styles.sum} aria-live="polite" aria-atomic="true">
      <span style={{color: blue}}>A {a}°</span> + <span style={{color: orange}}>C {c}°</span> + <span style={{color: green}}>B {b}°</span> = 180°
    </div>
    <label className={styles.slider}>
      {spanish ? 'Mover C' : 'Move C'}
      <input type="range" min="0" max="100" step="2" value={position} aria-valuetext={measures}
        onChange={(event) => changePosition(event.currentTarget.valueAsNumber)}
        onPointerUp={finishMove} onKeyUp={finishMove} onBlur={finishMove} />
    </label>
    <button type="button" aria-pressed={parallel} onClick={toggleParallel}>
      {spanish ? 'Paralela por C' : 'Parallel through C'} · DE ∥ AB
    </button>
  </div>;
}

type Point = readonly [number, number];
type Vertices = readonly [Point, Point, Point];
const original: Vertices = [[-4, -2], [-1, -2], [-4, 2]];
const measures = ['AB', 'BC', 'AC', '∠A', '∠B', '∠C'] as const;
type Measure = typeof measures[number];
const measureCues = {
  AB: 'ab', BC: 'bc', AC: 'ac', '∠A': 'angle-a', '∠B': 'angle-b', '∠C': 'angle-c',
} as const;

function distance(p: Point, q: Point) {
  return Math.hypot(p[0] - q[0], p[1] - q[1]);
}

function angle(p: Point, center: Point, q: Point) {
  const dot = (p[0] - center[0]) * (q[0] - center[0]) + (p[1] - center[1]) * (q[1] - center[1]);
  return Math.acos(dot / (distance(p, center) * distance(q, center))) / radians;
}

function measure([a, b, c]: Vertices, selection: Measure) {
  switch (selection) {
    case 'AB': return distance(a, b);
    case 'BC': return distance(b, c);
    case 'AC': return distance(a, c);
    case '∠A': return angle(b, a, c);
    case '∠B': return angle(a, b, c);
    case '∠C': return angle(a, c, b);
  }
}

function reading(value: number, selection: Measure) {
  if (!selection.startsWith('∠')) return `= ${value}`;
  return Number.isInteger(value) ? `= ${value}°` : `≈ ${value.toFixed(1)}°`;
}

function GridTriangle({points, selection, image}: {points: Vertices; selection: Measure; image: boolean}) {
  const color = image ? green : blue;
  const project = ([x, y]: Point): Point => [210 + x * 36, 118 - y * 36];
  const [a, b, c] = points.map(project);
  const [originalA, originalB, originalC] = original;
  const angleB = angle(originalA, originalB, originalC);
  const marks: Record<Measure, string> = {
    AB: `M${a} L${b}`,
    BC: `M${b} L${c}`,
    AC: `M${a} L${c}`,
    '∠A': 'M18 0V-18H0',
    '∠B': arc(0, 0, 30, 180, 180 + angleB),
    '∠C': arc(0, 0, 34, angleB, 90),
  };
  const angleCenter = selection === '∠A' ? a : selection === '∠B' ? b : c;
  const mirrorX = image ? -1 : 1;
  const mirrorY = a[1] > c[1] ? 1 : -1;
  return <g fill={color}>
    <polygon points={`${a} ${b} ${c}`} fill={color} fillOpacity="0.1" stroke={color} strokeWidth="3" strokeLinejoin="round" />
    <path d={marks[selection]} fill="none" stroke={orange} strokeWidth="6" strokeLinecap="round"
      transform={selection.startsWith('∠') ? `translate(${angleCenter}) scale(${mirrorX} ${mirrorY})` : undefined} />
    {[a, b, c].map(([x, y], i) =>
      <g key={i}>
        <circle cx={x} cy={y} r="4.5" />
        <text x={x + (i === 1 ? 12 : -16) * mirrorX} y={y + (i === 2 ? -10 : 23) * mirrorY + (mirrorY === 1 ? 0 : 12)}>
          {'ABC'[i]}{image ? '′' : ''}
        </text>
      </g>)}
  </g>;
}

function Symmetry({spanish, narrate}: ModelProps) {
  const [rotate, setRotate] = useState(false);
  const [selection, setSelection] = useState<Measure>('BC');
  function compare(rotated: boolean, item: Measure) {
    setRotate(rotated);
    setSelection(item);
    narrate(`${rotated ? 'rotate' : 'reflect'}-${measureCues[item]}`);
  }
  const transform = ([x, y]: Point): Point => [-x, rotate ? -y : y];
  const image: Vertices = [transform(original[0]), transform(original[1]), transform(original[2])];
  const imageLabel = selection.replace(/[ABC]/g, '$&′');
  const first = `${selection} ${reading(measure(original, selection), selection)}`;
  const second = `${imageLabel} ${reading(measure(image, selection), selection)}`;
  const transformation = rotate
    ? (spanish ? 'Giro de 180° alrededor de O' : '180° turn around O')
    : (spanish ? 'Reflexión respecto de la recta vertical' : 'Reflection across the vertical line');
  return <div className={styles.model} data-geometry="symmetry">
    <div className={styles.options}>
      <button type="button" onClick={() => compare(false, selection)} aria-pressed={!rotate}>
        {spanish ? 'Reflejar' : 'Reflect'}
      </button>
      <button type="button" onClick={() => compare(true, selection)} aria-pressed={rotate}>
        {spanish ? 'Girar 180°' : 'Rotate 180°'}
      </button>
    </div>
    <svg className={styles.figure} viewBox="0 0 420 236" role="img" aria-label={`${transformation}. ${first}. ${second}.`}>
      <g stroke="#d6e3f1" strokeWidth="1.25">
        {Array.from({length: 11}, (_, i) => <path key={i} d={`M${30 + i * 36} 10v216`} />)}
        {Array.from({length: 7}, (_, i) => <path key={i} d={`M30 ${10 + i * 36}h360`} />)}
      </g>
      {rotate ? <>
        <circle cx="210" cy="118" r="5" fill="#263f60" />
        <text x="210" y="104" fill="#263f60">O</text>
      </> : <path d="M210 10v216" stroke="#425873" strokeWidth="2.5" strokeDasharray="7 5" />}
      <GridTriangle selection={selection} points={original} image={false} />
      <GridTriangle selection={selection} points={image} image />
    </svg>
    <div className={styles.scale}>{spanish ? 'Cada cuadro mide 1 unidad por lado.' : 'Each grid square is 1 unit wide.'}</div>
    <div className={styles.options} role="group" aria-label={spanish ? 'Medir' : 'Measure'}>
      {measures.map((item) =>
        <button type="button" key={item} onClick={() => compare(rotate, item)} aria-pressed={item === selection}>{item}</button>)}
    </div>
    <div className={styles.sum} aria-live="polite" aria-atomic="true">
      <span style={{color: blue}}>{first}</span>
      <span style={{color: green}}>{second}</span>
    </div>
  </div>;
}

export function GeometryModel({lesson, ...props}: ModelProps & {lesson: 'shared-geo001-l03' | 'shared-geo001-l08'}) {
  return lesson === 'shared-geo001-l03' ? <Triangle {...props} /> : <Symmetry {...props} />;
}

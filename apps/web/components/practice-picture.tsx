import type {PracticePicture as Picture} from '@/lib/practice-bank';

/** A simple drawing made from the numbers in the problem. */
export function PracticePicture({className, es, picture}: {className: string; es: boolean; picture: Picture}) {
  return <svg aria-label={picture.alt[es ? 1 : 0]} className={className} role="img" viewBox="0 0 620 470">
    {picture.kind === 'array' ? <ArrayDots {...picture} />
      : picture.kind === 'rectangle' ? <LabelledRectangle {...picture} /> : <GridPoint {...picture} />}
  </svg>;
}

function ArrayDots({rows, columns}: Extract<Picture, {kind: 'array'}>) {
  const step = Math.min(520 / columns, 370 / rows, 78);
  const left = 310 - step * (columns - 1) / 2;
  const top = 235 - step * (rows - 1) / 2;
  return <g fill="var(--cta)">{Array.from({length: rows * columns}, (_, index) =>
    <circle cx={left + step * (index % columns)} cy={top + step * Math.floor(index / columns)} key={index} r={step * .3} />)}</g>;
}

function LabelledRectangle({width, height, unit}: Extract<Picture, {kind: 'rectangle'}>) {
  const scale = Math.min(420 / width, 270 / height);
  const w = width * scale;
  const h = height * scale;
  const left = 290 - w / 2;
  const top = 215 - h / 2;
  return <g fill="var(--ink)" fontSize="30" fontWeight="650">
    <rect fill="var(--blue-soft)" height={h} rx="4" stroke="var(--cta)" strokeWidth="5" width={w} x={left} y={top} />
    <text textAnchor="middle" x={290} y={top + h + 44}>{width} {unit}</text>
    <text dominantBaseline="middle" x={left + w + 18} y={215}>{height} {unit}</text>
  </g>;
}

function GridPoint({x, y}: Extract<Picture, {kind: 'point'}>) {
  const at = (value: number) => value * 42;
  return <g fill="var(--ink)" fontSize="20" fontWeight="600" transform="translate(120 420)">
    {Array.from({length: 10}, (_, value) => <g key={value}>
      <path d={`M${at(value)} 0V${-at(9)}M0 ${-at(value)}H${at(9)}`} stroke={value ? 'var(--hair)' : 'var(--ink-2)'} strokeWidth={value ? 2 : 4} />
      <text textAnchor="middle" x={at(value)} y={27}>{value}</text>
      {value > 0 && <text dominantBaseline="middle" textAnchor="end" x={-13} y={-at(value)}>{value}</text>}
    </g>)}
    <circle cx={at(x)} cy={-at(y)} fill="var(--cta)" r="11" stroke="var(--card)" strokeWidth="3" />
  </g>;
}

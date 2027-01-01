import React from 'react';
import {spanishLessonTitle} from './spanish-lesson-titles';

function title(term: string, sprite: number, end: number, halfWidth = 7421) {
  const spanish = spanishLessonTitle(term);
  if (!spanish) throw new Error('Missing opening translation for ' + term);
  return {term, spanish, domain: 'sprite-' + sprite, end, halfWidth};
}

export type IntroTitle = ReturnType<typeof title>;

// English terms come from the paired “Your World” text objects, not the
// legacy XML labels. Keep original animation IDs even after renumbering.
// The last zoom keyframe can precede the end of the movie (G5 L6).
const titles: Readonly<Record<string, IntroTitle>> = {
  'course-g03-l01-ir-001-f1ec7620': title('Place Value', 43, 142),
  'course-g03-l02-ir-001-87689b4b': title('Addition & Subtraction', 27, 136),
  'course-g03-l03-ir-001': title('Multiplication', 25, 142),
  'course-g03-l04-ir-001': title('Division', 52, 136, 2992),
  'course-g03-l05-ir-001': title('Fractions', 37, 136),
  'course-g03-l06-ir-001': title('Decimals & Money', 21, 142),
  'course-g03-l08-ir-001': title('Measurement', 75, 136),
  'course-g03-l09-ir-001': title('Geometry', 16, 136),
  'course-g04-l01-ir-001': title('Place Value', 58, 142),
  'course-g04-l02-ir-001': title('Fractions & Decimals', 38, 136),
  'course-g04-l03-ir-001-341242cc': title('Negative Numbers', 27, 136),
  'course-g04-l04-ir-001-4cfdc375': title('Addition & Subtraction', 27, 136),
  'course-g04-l05-ir-001': title('Multiplication', 65, 136),
  'course-g04-l06-ir-001': title('Division', 52, 136),
  'course-g04-l07-ir-001-caf6849a': title('Factoring', 133, 136),
  'course-g04-l08-ir-001-ef6822d3': title('Mathematical Expressions', 45, 136),
  'course-g04-l09-ir-001': title('Equations', 23, 142),
  'course-g04-l10-ir-001': title('Perimeter & Area', 31, 136),
  'course-g04-l11-ir-001': title('Coordinate Grid', 49, 136),
  'course-g04-l12-ir-001': title('Geometry', 16, 136),
  'course-g05-l01-ir-001-408529c8': title('Place Value', 58, 142),
  'course-g05-l02-ir-001-bd24965e': title('Percents', 46, 136),
  'course-g05-l03-ir-001-c420d2ff': title('Exponents & Prime Factorizations', 28, 136),
  'course-g05-l04-ir-001-a662633d': title('Number Lines', 53, 136),
  'course-g05-l05-ir-001-664ab764': title('Add & Subtract Negative Numbers', 30, 136),
  'course-g05-l06-ir-001': title('Division Skills', 56, 123),
  'course-g05-l07-ir-001': title('Add, Subtract, Multiply & Divide Decimals', 17, 136),
  'course-g05-l08-ir-001': title('Add & Subtract Fractions', 30, 136),
  'course-g05-l13-ir-001': title('Geometry', 16, 136),
};

export function introTitle(id: string, domain: string, language: string, entryState?: string) {
  const item = titles[id];
  return language === 'es' && !entryState && item?.domain === domain ? item : undefined;
}

// The two original glyph layers grow from half to full size as they fade in.
// Use the source clock for both drawing and replay, including direct seeks.
export function titleProgress(item: IntroTitle, frame: number) {
  return Math.min(1, Math.max(0, (frame - 12) / (item.end - 12)));
}

export function SpanishIntroTitle({item, frame}: {item: IntroTitle; frame: number}) {
  const progress = titleProgress(item, frame);
  if (!progress) return null;
  const primary = item.spanish + ': Tu mundo';
  const lines = item.term === 'Add, Subtract, Multiply & Divide Decimals'
    ? [primary.slice(0, primary.indexOf(' y ')), primary.slice(primary.indexOf(' y ') + 1)]
    : primary.length > 32 ? [item.spanish + ':', 'Tu mundo'] : [primary];
  const two = lines.length === 2;
  const size = lines[0].length > 28 ? 36 : two ? 38 : 42;
  const width = Math.min(752, Math.max(450, lines[0].length * size * 0.55 + 58, item.term.length * 17));
  const height = two ? 148 : 116;
  return <svg viewBox="0 0 800 600" data-intro-title="" lang="es"
    style={{position: 'absolute', inset: 0, zIndex: 1, width: '100%', height: '100%', pointerEvents: 'none'}}>
    <g transform={`translate(400 292) scale(${(1 + progress) / 2})`} opacity={progress}
       textAnchor="middle" fontFamily="Arial, sans-serif">
      <rect x={-width / 2} y={-height / 2} width={width} height={height} rx="20" fill="#f7fbff" fillOpacity=".96"/>
      <text lang="es" fill="#113c68" fontSize={size} fontWeight="bold" aria-label={primary}>
        {lines.map((line, index) => <tspan key={line} x="0" y={two ? -28 + index * 43 : -3}>{line}</tspan>)}
      </text>
      <text lang="en" y={two ? 53 : 36} fill="#275979" fontSize="26">{item.term}</text>
    </g>
  </svg>;
}

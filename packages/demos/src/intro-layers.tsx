import {titleProgress, type IntroTitle} from './intro-title';
import React from 'react';
import type {SourceStaticCanvasCandidateConfig} from './source-static-canvas-candidate';

type Opening = {
  swf: string;
  renderer: string;
  domain: string;
  // Half-open, zero-based top-level place() range in the final collage.
  first: number;
  end: number;
  fractions?: boolean;
};

const openings: Readonly<Record<string, Opening>> = {
  'course-g04-l08-ir-001-ef6822d3': {
    swf: '994ca27af31860c94ac5017afe75840db3f881486bffe1c092a2f7cd603f5452',
    renderer: 'd54a6afd0a34ff31e4d1fb9fdce2d1f16d10dce079287411b3835195cd2aa176',
    domain: 'sprite-45', first: 22, end: 30, // graph shapes 37–39 and labels 40–44
  },
  'course-g04-l10-ir-001': {
    swf: '06c69a007c8c9cd2d5b6a928a9a67e34774b4f0cfec7892bfc7c709a91bf1e03',
    renderer: '9112be5f3edb12bb0d6a1ecc7e04ddca28a21c253f42cd9c5dea3d87c6a8f10e',
    domain: 'sprite-31', first: 7, end: 23, // factor table 14, 16–30
  },
  'course-g04-l11-ir-001': {
    swf: '4fcd80c9533e667c929756519bdb4b5b8bd08aa2bc14cf2a6cb02a416953d218',
    renderer: '3020e2bb507aabd4452083c35b6497a5ba56c63a243e167bdb65fde80e4aed65',
    domain: 'sprite-49', first: 76, end: 92, // factor table 32, 34–48
  },
  'course-g05-l08-ir-001': {
    swf: '3e1e8cbc1fe68780217245fc3a16af89743d038560c2cbdd2faa68468c64caed',
    renderer: '5e710fb99f5eddd725020a96aa88e4708287c0457d91ff45cf99d788976bc868',
    domain: 'sprite-30', first: 3, end: 22, fractions: true, // text 11, axis 12, labels 13–29
  },
};

export function openingLayers(config: SourceStaticCanvasCandidateConfig) {
  const rule = openings[config.animationId];
  if (!rule) return;
  if (config.sourceSwfSha256 !== rule.swf || config.assetSha256 !== rule.renderer ||
      config.mainFrameDomain !== rule.domain || config.mainFrameCount !== 136 || config.fps !== 12) {
    throw new Error('Opening drawing changed: ' + config.animationId);
  }
  return rule;
}

// Each of the elementary opening exports puts one transform inside a save/restore
// for each placement. Stack entries: initial matrix, stage, sprite, placement.
// Suppress the entire instance, including its paths, strokes and nested glyphs.
// No global canvas changes. A first draw after seeking may install the FFDec
// prototype during draw(), so look up its transform at the time of the call.
export function drawOpening<T>(
  canvas: HTMLCanvasElement, rule: Opening | undefined, frame: number, draw: () => T, title?: IntroTitle,
): T {
  const collage = rule && frame >= (rule.fractions ? 56 : 78) ? rule : undefined;
  if (!collage && (!title || frame < 12)) return draw();
  // FFDec places the two centered title objects in twips (20 per pixel).
  // Their depth changes as examples enter. Match their zoom and horizontal
  // registration point, allowing for fixed-point rounding, not a slot range.
  const zoom = title ? (1 + titleProgress(title, frame)) / 40 : 0;
  let titleLayers = 0;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Missing opening canvas');
  const previous = Object.getOwnPropertyDescriptor(ctx, 'transform');
  let slot = 0;
  ctx.transform = function (a, b, c, d, e, f) {
    const transform = previous?.value ?? Object.getPrototypeOf(ctx).transform;
    transform.call(ctx, a, b, c, d, e, f);
    if ((ctx as CanvasRenderingContext2D & {_savedMatrices: unknown[]})._savedMatrices.length !== 4) return;
    const index = slot++;
    if (title && b === 0 && c === 0 && Math.abs(a - zoom) < 0.000002 &&
        Math.abs(d - zoom) < 0.000002 && Math.abs(e + title.halfWidth * a) < 0.16) {
      titleLayers++;
      ctx.globalAlpha = 0;
    }
    if (!collage) return;
    // F56 interleaves the three outgoing minus signs and three incoming
    // signed examples. F57–77 show just the three examples before the title.
    const omit = frame === 56 ? index < 6 && index % 2 === 1
      : frame < 78 ? index < 3 : index >= collage.first && index < collage.end;
    if (omit) ctx.globalAlpha = 0;
  };
  try {
    const result = draw();
    if (title && titleLayers !== 2) throw new Error('Unexpected opening title layers');
    if (collage && slot !== (frame === 56 ? 10 : frame < 78 ? 7 : collage.end + 4)) {
      throw new Error('Unexpected opening layer order');
    }
    return result;
  } finally {
    if (previous) Object.defineProperty(ctx, 'transform', previous);
    else Reflect.deleteProperty(ctx, 'transform');
  }
}

// Grade 5, lesson 8, pages 44 and 45. Each strip uses the common denominator.
// Four sixths plus one sixth. Nine twelfths with four twelfths crossed out.
function FractionExample({subtract, es}: {subtract: boolean; es: boolean}) {
  const terms = subtract ? [[3, 4], [1, 3], [5, 12]] : [[2, 3], [1, 6], [5, 6]];
  const parts = terms[2][1];
  const label = subtract
    ? (es ? 'Tres cuartos menos un tercio son cinco doceavos' : 'Three fourths minus one third equals five twelfths')
    : (es ? 'Dos tercios más un sexto son cinco sextos' : 'Two thirds plus one sixth equals five sixths');
  return <g transform={subtract ? 'translate(400 442)' : 'translate(400 142)'} role="math" aria-label={label}>
    <rect x="-180" y="-69" width="360" height="138" rx="20" fill="#f7fbff" stroke="#8eb8dc" strokeWidth="2"/>
    <g aria-hidden="true" fontFamily="Arial, sans-serif" fontWeight="bold" textAnchor="middle" fill="#113c68">
      {terms.map(([top, bottom], i) => <g key={i} transform={`translate(${(i-1)*126} -21)`} fontSize="32">
        <text y="-6">{top}</text>
        <path d="M-22 2H22" stroke="#113c68" strokeWidth="3" strokeLinecap="round"/>
        <text y="34">{bottom}</text>
      </g>)}
      <text x="-63" y="-7" fontSize="40">{subtract ? '−' : '+'}</text>
      <text x="63" y="-7" fontSize="40">=</text>
    </g>
    {Array.from({length: parts}, (_, i) => {
      const removed = subtract && i >= 5 && i < 9;
      const fill = removed ? '#ffddb8' : i >= 5 ? '#fff' : !subtract && i === 4 ? '#ffb447' : '#209c9c';
      return <g key={i} transform={`translate(${-150 + 300*i/parts} 29)`}>
        <rect width={300/parts} height="24" fill={fill} stroke="#19476d" strokeWidth="2"/>
        {removed && <path d="M4 20L21 4" stroke="#993b13" strokeWidth="3" strokeLinecap="round"/>}
      </g>;
    })}
  </g>;
}

export function FractionOpening({frame, es}: {frame: number; es: boolean}) {
  if (frame <= 56) return null;
  const progress = (start: number) => Math.min(1, (frame - start) / 12);
  return <svg viewBox="0 0 800 600" lang={es ? 'es' : 'en'} data-fraction-opening=""
    style={{position:'absolute', inset:0, zIndex:1, width:'100%', height:'100%', pointerEvents:'none'}}>
    <g opacity={progress(56)}><FractionExample subtract={false} es={es}/></g>
    {frame > 78 && <g opacity={progress(78)}><FractionExample subtract es={es}/></g>}
  </svg>;
}

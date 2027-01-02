import type {SourceStaticCanvasCandidateConfig} from './source-static-canvas-candidate';

export const fourths = {
  id: 'course-g04-l02-in-003',
  source: '392cfb9d8ffa15b5a5ae80dd46f9cc75754b42843e639881209ea2dc3e0a6475',
  en: 'Fourths on the geoboard',
  es: 'Cuartos en el geoplano',
} as const;

// Only the pages whose corrected directions require a matching drawing or
// response. Frame numbers and source/renderer pairs come from ee122b45a.
type Drawing = (ctx: CanvasRenderingContext2D, frame: number, es: boolean) => void;
const sky = '#b8d8f7';
const ink = '#123754';

function caption(ctx: CanvasRenderingContext2D, x: number, y: number, width: number, lines: string[], size: number) {
  ctx.fillStyle = sky;
  ctx.fillRect(x, y, width, lines.length * (size + 5) + 15);
  ctx.font = 'bold ' + size + 'px Arial, sans-serif';
  ctx.fillStyle = ink;
  lines.forEach((text, i) => ctx.fillText(text, x + 4, y + size + (size + 5) * i, width - 8));
}
const decimalPlaces: Drawing = (ctx, frame, es) => {
  if (frame < 13) return;
  ctx.fillStyle = sky;
  ctx.fillRect(48, 68, 698, 75);
  caption(ctx, 48, 68, 698, es
    ? ['En estos ejemplos, cada decimal exacto representa una fracción',
       'de un entero dividido en 10 o 100 partes iguales.']
    : ['In these examples, each terminating decimal represents part',
       'of a whole divided into 10 or 100 equal parts.'], 19);
  if (frame >= 140) {
    ctx.fillStyle = sky;
    ctx.fillRect(48, 404, 698, 79);
    caption(ctx, 48, 404, 698, es
    ? ['A la derecha del punto decimal están las décimas.',
       'La posición siguiente es la de las centésimas.']
    : ['The first place to the right of the decimal point is tenths.',
       'The next place is hundredths.'], 19);
  }
};

// The numerator counts equal parts. The source label says 'equals parts'.
const equalPartsLabel: Drawing = (ctx, frame, es) => {
  if (frame < 255) return;
  const panel = ctx.createLinearGradient(0, 255, 0, 300);
  panel.addColorStop(0, 'rgb(186,245,227)');
  panel.addColorStop(1, 'rgb(152,239,213)');
  ctx.fillStyle = panel;
  ctx.fillRect(415, 263, 214, 27);
  ctx.fillStyle = '#111';
  ctx.font = '18px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(es ? 'partes iguales seleccionadas' : 'equal parts selected', 522, 282, 206);
};

export const practiceStart = {
  g4ShadedThirds: 205, g4QuarterCircle: 194, g4EqualThirdBar: 292,
  g4ShadedTenths: 173, g4ShadedHundredths: 179, readGrid: 327,
} as const;
export type FractionTask = keyof typeof practiceStart;
type Review = {source: string; renderer: string; domain: string; frames: number; draw?: Drawing; control?: FractionTask};
const revisions: Record<string, Review> = {
  'course-g04-l02-in-006': {
    source: '037a5a182be5e53954f28e989f176134b27a083d507c24997ab838765d3b2df7',
    renderer: '7442e39288f9a2fce99fd17b5d539e879590f72eaeca6154c3bc0dc068038bd8',
    domain: 'sprite-19', frames: 371, draw: equalPartsLabel,
  },
  'course-g04-l02-in-009': {
    source: '6b57c052ec97b2dbd1ee08724d1066ab213dfa90b95288bd768f28f6705b1d27',
    renderer: 'bfaf290f60e6b4dcf995d41105c62f6ca480d730aa61c158275ff4251feda058',
    domain: 'sprite-247', frames: 431, control: 'g4ShadedThirds',
  },
  'course-g04-l02-in-010': {
    source: '657d9afae8972aef2d48626a75adc9edf0b4d90b513a0338039d0155122504f6',
    renderer: '1625d6f2d310351d56e8031872b6aead60191a8d70a667218cf73c79fc3bb724',
    domain: 'sprite-227', frames: 314, control: 'g4QuarterCircle',
  },
  'course-g04-l02-in-013': {
    source: 'd261f82f386dbaba21e310616213f801346c663121f2dfa2b8394d5e968bd406',
    renderer: '8bb840faf016a32e2473e3d37044dff2a1e23ba1818a87063ee81ca0598ff36e',
    domain: 'sprite-181', frames: 425, control: 'g4EqualThirdBar',
  },
  'course-g04-l02-in-014': {
    source: '3c4586017be8d2bceeb7d18209c1d3abd887897680764132ce1cbedf0b86074a',
    renderer: '2483cd972a0875f796dd8b413ae4ef4caefec41450f5e32297120cfd2ec2ee5f',
    domain: 'sprite-30', frames: 211, draw: decimalPlaces,
  },
  'course-g04-l02-in-017': {
    source: 'd7f79e44ab390a1fc0c5d2f03d6dbb35ea57f4b0bb9acbc0476574595b7644ec',
    renderer: '26a7f1896f9a8993f9e051afc41f88feb2a4f266713facb43467ef6186011e14',
    domain: 'sprite-273', frames: 356, control: 'g4ShadedTenths',
  },
  'course-g04-l02-in-019': {
    source: '91e01946e55ad5761c16fdaa37efd40d8f44ae84ceec1bdccb533c2efc1c5d27',
    renderer: '617a5f561e472e4b1b3426aa771c65676bcdb9363781802ed087a2aa12d1523c',
    domain: 'sprite-233', frames: 373, control: 'g4ShadedHundredths',
  },
  'course-g04-l02-ti-007': {
    source: 'b6623c76ffb901df6f8d6521a94e5c044dc4b2409d201e4c8d4e6b71baeb2361',
    renderer: '356a32b67643418337f01ac4c59c2e91e55080ba67d9d2d7a7dec2a7bd776664',
    domain: 'sprite-157', frames: 515, control: 'readGrid',
  },
};

export function fractionReview(config: SourceStaticCanvasCandidateConfig) {
  const rule = revisions[config.animationId];
  if (!rule) return;
  if (rule.source !== config.sourceSwfSha256 || rule.renderer !== config.assetSha256 ||
      rule.domain !== config.mainFrameDomain || rule.frames !== config.mainFrameCount) {
    throw new Error('Fraction recording needs a matching drawing for ' + config.animationId);
  }
  return rule;
}

export function paintFractionCaption(draw: Drawing, canvas: HTMLCanvasElement, frame: number, es: boolean) {
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Cannot draw the lesson caption');
  ctx.save();
  try {
    ctx.setTransform(canvas.width / 800, 0, 0, canvas.height / 600, 0, 0);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    ctx.textBaseline = 'alphabetic';
    ctx.textAlign = 'left';
    draw(ctx, frame, es);
  } finally {
    ctx.restore();
  }
}

import type {DisplayObject} from './display';

type Context = CanvasRenderingContext2D;
const ink = '#10243b';
const link = '#0637a6';

function text(ctx: Context, value: string, x: number, y: number, width: number,
  size = 18, centered = false, color = ink, weight = 400) {
  ctx.font = `${weight} ${size}px Arial, Helvetica, sans-serif`;
  ctx.textAlign = centered ? 'center' : 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = color;
  ctx.fillText(value, x, y, width);
}

// Preserve the original glossary hit regions. Each label stays inside its
// source button, including the second occurrence of Ratio on the next line.
function term(ctx: Context, value: string, x: number, y: number, width: number, size: number) {
  text(ctx, value, x, y, width, size, true, link, 600);
  const w = Math.min(width, ctx.measureText(value).width);
  ctx.fillRect(x - w / 2, y + 2, w, 1);
}

function interest(ctx: Context, obj: DisplayObject, es: boolean, vocabulary: boolean): boolean {
  const id = obj.charId;
  const v = vocabulary;
  const size = v ? 19 : 17;
  // The lesson titles are outlines, not strings in the source font.
  if (id === 1) {
    const title = es ? 'Decimales y porcentajes' : 'Working with Decimals and Percents';
    text(ctx, v ? title : title + (es ? ' · Lección' : ' · Instruction'),
      400, v ? 44 : 48, 700, 23, true, '#163e73', 600);
    if (v) text(ctx, es ? 'Vocabulario' : 'Vocabulary', 400, 66, 450, 18, true);
    return true;
  }
  if (!v && id === 3) {
    text(ctx, es ? 'Cómo calcular el interés simple' : 'Calculating Simple Interest',
      400, 103 + (obj.m.ty + 4057) / 20, 600, 22, true, ink, 600);
    return true;
  }
  // The old blue underlines were separate paths. The reveal masks still
  // clip each replacement line, so its full width must fit the final mask.
  if (v ? id === 4 || id === 10 : id === 5 || id === 12) return true;
  if (id === (v ? 6 : 7)) {
    const y = v ? 98 : 131;
    term(ctx, es ? 'Interés' : 'Interest', v ? 102 : 95, y, v ? 72 : 60, size);
    text(ctx, es ? 'Es lo que pagas o ganas por el uso del dinero.' :
      'Money paid or earned for the use of money.', v ? 150 : 138, y, v ? 376 : 343, size);
    return true;
  }
  if (id === (v ? 8 : 10)) {
    const y = v ? 132 : 164;
    term(ctx, es ? 'Capital' : 'Principal', v ? 103 : 99, y, v ? 76 : 67, size);
    text(ctx, es ? 'Es la suma inicial que pides prestada o inviertes.' :
      'The original amount you borrow or invest.', v ? 150 : 144, y, v ? 435 : 393, size);
    return true;
  }
  if (id === (v ? 11 : 13)) {
    const y = v ? 166 : 197;
    term(ctx, es ? 'Interés simple' : 'Simple interest', v ? 134 : 127, y, v ? 137 : 123, size);
    text(ctx, es ? '·   El' : '· The', v ? 208 : 194, y, v ? 47 : 45, size);
    term(ctx, es ? 'porcentaje' : 'percent', v ? 298 : 278, y, v ? 74 : 64, es ? 15 : size);
    text(ctx, es ? 'es la' : 'is the', v ? 353 : 328, y, 30, 14, true);
    term(ctx, es ? 'tasa' : 'rate', v ? 391 : 361, y, v ? 42 : 32, size);
    text(ctx, es ? 'aplicada al capital inicial.' : 'applied to the principal.',
      v ? 420 : 385, y, v ? 195 : 302, size);
    if (v) {
      term(ctx, es ? 'Anual' : 'Annual', 661, y, 68, size);
      text(ctx, es ? '= al año' : '= yearly', 697, y, 58, 16);
    }
    return true;
  }

  // White outlined copies of variable labels are paths. Use the original
  // duplicate text placements to re-create their emphasis in either language.
  if (v ? [33, 36, 39, 42].includes(id) : [28, 30, 32, 34].includes(id)) return true;
  if (id === (v ? 19 : 25)) {
    text(ctx, es ? 'Interés simple' : 'Simple Interest', v ? 409 : 393, v ? 257 : 246,
      360, 19, true, v ? ink : '#ffffff', 600);
    text(ctx, es ? 'El interés simple se calcula solo sobre el capital inicial.' :
      'Simple interest is earned or paid only on the original principal.',
      396, 466, 582, 18, true, ink, 600);
    return true;
  }
  if (id === 18 || id === (v ? 20 : 19) || id === (v ? 21 : 20)) {
    const col = id === 18 ? 0 : id === (v ? 20 : 19) ? 1 : 2;
    const names = es ? ['Variables', 'Fórmula', 'Ejemplo'] : ['Variables', 'Formula', 'Example'];
    text(ctx, names[col], (v ? [223, 385, 571] : [202, 362, 553])[col],
      v ? 286 : 275, col === 1 ? 81 : 190, 17, true, ink, 600);
    return true;
  }
  const row = id - (v ? 23 : 21);
  if (row >= 0 && row < 4) {
    const labels = es
      ? ['I = interés simple', 'P = capital inicial', 'r = tasa anual en decimal', 't = tiempo en años']
      : ['I = simple interest', 'P = original principal', 'r = annual rate as a decimal', 't = time in years'];
    const x = v ? 121 : 109;
    const baseline = (v ? [317, 351, 385, 420] : [307, 342, 377, 412])[row];
    if (obj.depth >= 37) {
      ctx.fillStyle = '#fff7cb';
      ctx.fillRect(x - 3, baseline - 18, 209, 22);
    }
    text(ctx, labels[row], x, baseline, v ? 207 : 201, 16);
    return true;
  }
  if (id === (v ? 28 : 36)) {
    const x = v ? 441 : 421;
    const y = v ? 318 : 306;
    const lines = es
      ? [v ? 'Depositas $50.' : 'Depositas $100.', v ? 'Tasa anual del 5 %.' : 'Tasa anual del 3 %.', 'Plazo de 2 años.']
      : [v ? 'You deposit $50.' : 'You deposit $100.', v ? 'The annual rate is 5%.' : 'The annual rate is 3%.', 'The money earns interest for 2 years.'];
    lines.forEach((s, i) => text(ctx, s, x, y + 22 * i, v ? 260 : 270, 16));
    return true;
  }
  return false;
}

function ratio(ctx: Context, obj: DisplayObject, es: boolean): boolean {
  switch (obj.charId) {
    case 1:
      text(ctx, es ? 'Razones y proporciones · Lección' : 'Ratios and Proportions · Instruction',
        400, 48, 680, 23, true, '#163e73', 600);
      return true;
    case 3: case 11: return true; // Authored underlines.
    case 5:
      text(ctx, es ? 'Usa' : 'Use', 65, 97, 30, 17);
      term(ctx, es ? 'razones' : 'ratios', 120, 97, 45, es ? 15 : 17);
      text(ctx, es ? 'para hacer' : 'to make', 147, 97, 60, es ? 15 : 17);
      term(ctx, es ? 'predicciones' : 'predictions', 254, 97, 84, 17);
      if (!es) text(ctx, 'in', 301, 97, 14, 17);
      term(ctx, es ? 'proporcionales' : 'proportional', 365, 97, 96, 17);
      if (es) text(ctx, '.', 414, 97, 8, 17);
      else text(ctx, 'situations.', 418, 97, 75, 17);
      return true;
    case 12:
      text(ctx, es ? 'La' : 'The', 65, 127, 28, 17);
      term(ctx, es ? 'razón' : 'ratio', 115, 127, 36, 17);
      text(ctx, es ? 'de perros a gatos en el refugio es de 2 a 5. En total hay 98.' :
        'of dogs to cats is 2 to 5. The shelter has 98 dogs and cats in all.', 139, 127, 525, 17);
      return true;
    case 14:
      text(ctx, es ? '¿Cuántos de ellos son gatos?' : 'How many of the animals are cats?', 65, 154, 337, 18);
      return true;
    case 18: case 19: {
      const cats = obj.charId === 18;
      const label = cats ? es ? '5 grupos de gatos' : '5 groups of cats' : es ? '2 grupos de perros' : '2 groups of dogs';
      text(ctx, label, cats ? 504 : 178, 296, 178, 18, true, ink, 600);
      return true;
    }
    case 23:
      text(ctx, es ? '5 grupos' : '5 groups', 165, 350, 65, 16, true);
      text(ctx, es ? '98 ÷ 7 = 14 animales por grupo' : '98 ÷ 7 = 14 animals per group', 370, 362, 372, 18);
      return true;
    case 24: text(ctx, es ? '7 en total' : '7 total', 165, 375, 73, 16, true); return true;
    case 27: text(ctx, es ? 'gatos' : 'cats', 277, 350, 44, 16); return true;
    case 28: text(ctx, es ? '98 en total' : '98 total', 281, 375, 86, 16, true); return true;
    case 33: text(ctx, '98', 255, 434, 31, 18, true); return true;
    case 34: text(ctx, '98 × 5 = 7x', 307, 421, 110, 18); return true;
    case 36: text(ctx, '490', 454, 410, 34, 18, true); return true;
    case 37: text(ctx, '70', 585, 421, 40, 18); return true;
    case 38:
      // Both strokes of the old approximation sign share this character.
      if (obj.depth === 58) text(ctx, '=', 566, 421, 16, 18);
      return true;
    case 39:
      text(ctx, '70', 259, 348, 20, 16, true, ink, 600);
      text(ctx, es ? '70 gatos' : '70 cats', 672, 421, 91, 19, false, ink, 600);
      text(ctx, es ? '98 − 70 = 28 perros. En total hay 28 perros y 70 gatos.' :
        '98 − 70 = 28 dogs. Together, 28 dogs and 70 cats make 98 animals.',
        400, 477, 703, 19, true, ink, 600);
      return true;
    default: return false;
  }
}

// The host has verified the page and data hashes and applied the original
// visibility, clip masks, frame timing and opacity before calling this hook.
export function paintNumberCopy(ctx: CanvasRenderingContext2D, obj: DisplayObject, lang: 'en' | 'es'): boolean {
  const key = obj.rtx.page.placement.animationId;
  if (key === 'shared-nms002-l06-p010') return interest(ctx, obj, lang === 'es', true);
  if (key === 'shared-nms002-l06-p029') return interest(ctx, obj, lang === 'es', false);
  if (key === 'shared-nms002-l07-p031') return ratio(ctx, obj, lang === 'es');
  return false;
}

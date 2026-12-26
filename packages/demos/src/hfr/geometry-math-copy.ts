import type {DisplayObject} from './display';

type Part = [text: string, left: number, right: number, glossary?: boolean];

// The original underlines and glossary buttons keep their stage coordinates.
// Paint each translated term inside its existing hit area, under the same mask.
function line(ctx: CanvasRenderingContext2D, baseline: number, size: number, ...parts: Part[]) {
  ctx.font = `${size}px Arial, Helvetica, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  for (const [text, left, right, glossary] of parts) {
    ctx.fillStyle = glossary ? '#0000cc' : '#000';
    ctx.fillText(text, (left + right) / 2, baseline, right - left);
  }
  return true;
}

export function paintGeometryCopy(
  ctx: CanvasRenderingContext2D, obj: DisplayObject, lang: 'en' | 'es',
): boolean {
  const page = obj.rtx.page.placement.animationId;
  const {charId, depth, parentClip} = obj;
  const es = lang === 'es';
  const prism = page === 'shared-geo001-l07-p023';
  const reflection = page === 'shared-geo001-l11-p031';
  if (!prism && !reflection) return false;

  if (es && ((prism && charId === 32 && parentClip?.charId === 33 && depth === 2) ||
      (reflection && charId === 1 && parentClip === obj.rtx.page_ && depth === 1))) {
    ctx.fillStyle = '#103f9f';
    ctx.font = '22px Arial, Helvetica, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(prism ? 'Volumen y área de superficie · Instrucción' : 'Transformaciones · Instrucción', 400, 49, 550);
    return true;
  }

  if (prism && parentClip?.charId === 76) {
    // The result replaces the entire line. Keep the two earlier uses of #48.
    if ((charId === 75 && depth === 52) || (charId === 48 && depth === 53)) return true;
    if (charId === 74 && depth === 51) {
      const label = es ? 'Volumen del prisma' : 'Volume of prism';
      return line(ctx, obj.worldMatrix().ty / 20 + 18, 22,
        [`${label} = ½ × 10 cm × 20 cm × 12 cm = 1200 cm³`, 92, 734]);
    }
    if (!es) return false;
    switch (charId) {
      case 36: return line(ctx, 100, 20,
        ['Arrastra las medidas del', 53, 263], ['prisma', 268, 318, true],
        ['a su posición correspondiente en la', 323, 647], ['fórmula', 652, 722, true], ['.', 722, 728]);
      case 41: return line(ctx, 183, 16,
        ['Volumen', 372, 428, true], ['del', 430, 450], ['prisma', 452, 495, true], ['=', 498, 517],
        ['área', 519, 555, true], ['de la', 557, 578], ['base', 580, 618, true], ['×', 620, 634],
        ['altura', 636, 684, true], ['del', 686, 705], ['prisma', 707, 751, true]);
      case 46: return line(ctx, 233, 18, ['=', 501, 515], ['bh × altura del prisma', 542, 724]);
      case 54: return line(ctx, 350, 16, ['Volumen del prisma =', 368, 516]);
    }
  }

  if (reflection && parentClip?.charId === 134) {
    if (charId === 27 && depth === 65) return line(ctx, 296, 13, ['P(x, y) → P′(−x, y)', 631, 752]);
    if (!es) return false;
    switch (charId) {
      case 45: return line(ctx, 423, 10.5, ['Triángulo EFG', 207, 272]);
      case 77: return line(ctx, 422, 10.5, ['Triángulo E′F′G′', 341, 409]);
      case 115: return line(ctx, 480, 15, ['Cuadrante III', 209, 305]);
      case 116: return line(ctx, 480, 15, ['Cuadrante IV', 339, 435]);
      case 119: return line(ctx, 99, 20,
        ['En un plano de coordenadas, al', 42, 326], ['reflejar', 331, 384, true],
        ['puntos', 389, 442, true], ['respecto del eje y, la', 447, 629], ['coordenada y', 634, 741, true]);
      case 129: return line(ctx, 126, 19,
        ['se mantiene igual, pero la', 62, 285], ['coordenada x', 290, 398, true], ['se', 400, 418],
        ['transforma', 421, 524, true], ['con solo', 528, 586], ['cambiar de', 590, 665, true],
        ['signo', 670, 708, true], ['.', 708, 714]);
      // The original arrow (#126) is a separate object between these two runs.
      case 125: return line(ctx, 162, 19, ['P(x, y)', 226, 276], ['P′(x′, y′), donde x′ = −x, y′ = y', 300, 588]);
    }
  }
  return false;
}

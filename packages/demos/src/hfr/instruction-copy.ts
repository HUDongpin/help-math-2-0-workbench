import type {DisplayObject, Matrix} from './display';
import type {MathLanguage} from './math-corrections';
import {instructionPages} from './instruction-pages';
import {dataCopy, drawDataChart} from './statistics-copy';
import {algebraCopy} from './function-copy';
import {functionExamples} from './functions-copy';
import {exponentExamples} from './exponent-copy';
import {inequalityExamples} from './inequality-copy';
import {coordinates} from './coordinate-copy';
import {algebraFoundations, drawAlgebraExample} from './algebra-copy';
import {statisticalExamples} from './statistics-examples';
import {probabilityCopy, drawJarPaths} from './probability-copy';
import {predictionCopy, drawProbabilityExample} from './prediction-copy';
import {eventCopy, drawEventExamples} from './events-copy';
import {experimentalCopy} from './experimental-copy';
import {numberExamples} from './number-examples';
import {powersCopy, drawPowerExample} from './powers-copy';
import {estimatesCopy} from './estimates-copy';
import {rationalNumberCopy} from './rational-number-copy';
import {irrationalNumberCopy, drawIrrationalExamples} from './irrational-number-copy';
import {angleCopy} from './angle-copy';
import {arithmeticCopy} from './arithmetic-copy';

// A string replaces one label. An array follows the authored text runs, so a
// glossary link keeps its target area, line, color and reveal time in both locales.
type Words = string | readonly string[];
export type LessonText = Readonly<{en: Words; es: Words; width?: number; size?: number;
  endInset?: number;
  // Small horizontal adjustments between neighboring runs to fit translated terms.
  shift?: Partial<Record<MathLanguage, Readonly<Record<number, number>>>>;
}>;
export type LessonCaptions = Readonly<Record<string, Readonly<Record<string, LessonText>>>>;
export const instructionCaptions: LessonCaptions = {
  ...dataCopy, ...statisticalExamples, ...probabilityCopy, ...predictionCopy, ...eventCopy, ...experimentalCopy,
  ...algebraCopy, ...algebraFoundations, ...functionExamples, ...exponentExamples, ...inequalityExamples,
  ...coordinates, ...arithmeticCopy, ...numberExamples, ...powersCopy, ...estimatesCopy,
  ...rationalNumberCopy, ...irrationalNumberCopy, ...angleCopy,
};
const spanishControls: Readonly<Record<string,string>> = {
  'Need More Help': 'Más ayuda', 'Close': 'Cerrar', 'Correct!': '¡Correcto!', 'Incorrect!': '¡Incorrecto!',
  'incorrect!': '¡Incorrecto!', 'Try Again!': '¡Otra vez!', 'Good Job!': '¡Muy bien!',
  'Great Job!': '¡Muy bien!', 'Excellent!': '¡Excelente!', 'Awesome!': '¡Genial!',
  'OH! NO': '¡OH, NO!', 'YOU GOT IT!': '¡BIEN!', "That's incorrect!": '¡Incorrecto!',
};

// Some activities open their own feedback clips. Keep the authored outcome,
// retry counter and Close button. Only replace the text in the hint field.
const sourceHints: Readonly<Record<string, Record<MathLanguage, string>>> = {
  'shared-alg001-l02-p040': {
    en: 'Count the signed addends in this sum.',
    es: 'Cuenta los sumandos con su signo.',
  },
  'shared-alg001-l02-p041': {
    en: 'Group the a³ terms and the b² terms with their signs.',
    es: 'Agrupa los términos con a³ y los de b² con sus signos.',
  },
  'shared-alg001-l04-p042': {
    en: 'Four cups make a quart. Divide the number of cups by 4.',
    es: 'Cuatro tazas hacen un cuarto de galón. Divide las tazas entre 4.',
  },
  'shared-alg001-l07-p040': {
    en: 'Look for an equation that simplifies to y = mx + b.',
    es: 'Busca una ecuación que se reduzca a y = mx + b.',
  },
  'shared-alg001-l07-p043': {
    en: 'In y = mx + b, the slope is m. Keep its sign.',
    es: 'En y = mx + b, la pendiente es m. Conserva su signo.',
  },
  'shared-alg001-l07-p045': {
    en: 'Set x = 0 and read the value of y.',
    es: 'Sustituye x por 0 y lee el valor de y.',
  },
  'shared-alg001-l07-p047': {
    en: 'Subtract the two bills and divide by the change in minutes.',
    es: 'Resta los dos importes y divide entre el cambio de minutos.',
  },
  'shared-alg001-l08-p030': {
    en: 'Choose the equation whose graph is a straight line.',
    es: 'Elige la ecuación cuya gráfica es una recta.',
  },
  'shared-alg001-l08-p031': {
    en: 'Look for first powers in Ax + By = C. A term can be absent.',
    es: 'Busca la forma Ax + By = C con variables de primer grado.',
  },
  'shared-alg001-l08-p032': {
    en: 'This line rises 8 units as x increases by 6.',
    es: 'La recta sube 8 unidades cuando x aumenta en 6.',
  },
  'shared-alg001-l08-p039': {
    en: 'Divide the increase in dollars by the increase in minutes.',
    es: 'Divide el aumento en dólares entre el aumento en minutos.',
  },
  'shared-alg001-l10-p037': {
    en: 'For y different from zero, y⁻¹ is the reciprocal of y.',
    es: 'Para y distinta de cero, y⁻¹ es el recíproco de y.',
  },
  'shared-alg001-l10-p039': {
    en: 'Square the fourth root. Multiply one fourth by two.',
    es: 'Eleva al cuadrado la raíz cuarta. Multiplica un cuarto por dos.',
  },
  'shared-alg001-l10-p040': {
    en: 'The outer exponent is 4. Multiply it by the inner exponent 3.',
    es: 'El exponente exterior es 4. Multiplícalo por el interior, 3.',
  },
  'shared-alg001-l11-p027': {
    en: 'Exclude 0 and 5. Use two strict inequalities.',
    es: 'Excluye 0 y 5. Usa dos desigualdades estrictas.',
  },
  'shared-alg001-l11-p030': {
    en: 'Points at distance 5 are included. Use the filled dots.',
    es: 'Se incluyen los puntos a distancia 5. Mira los círculos rellenos.',
  },
  'shared-alg001-l11-p031': {
    en: 'Divide both sides by −5 and reverse the inequality sign.',
    es: 'Divide ambos lados entre −5 e invierte la desigualdad.',
  },
  'shared-alg001-l12-p038': {
    en: 'Check the vertex and the height when x = 1.',
    es: 'Comprueba el vértice y la altura cuando x = 1.',
  },
  'shared-geo001-l01-p042': {
    en: 'Place the center at the vertex. Use the scale that starts at 0° on the base ray.',
    es: 'Pon el centro en el vértice. Usa la escala que empieza en 0° sobre el rayo base.',
  },
  'shared-geo001-l01-p044': {
    en: 'Place the center at the vertex. Use the scale that starts at 0° on the base ray.',
    es: 'Pon el centro en el vértice. Usa la escala que empieza en 0° sobre el rayo base.',
  },
  'shared-dat001-l04-p027': {
    en: 'The sample is a random group of girls and boys.',
    es: 'La muestra es un grupo de niñas y niños elegido al azar.',
  },
};
export function instructionHint(key: string, field: string, text: string, lang: MathLanguage) {
  if (field !== 'txtFeed' || !text) return text;
  const hint = sourceHints[key];
  if (!hint) return text;
  if (key === 'shared-geo001-l01-p042' && text.startsWith('B is correct'))
    return lang === 'es' ? 'La respuesta es B. El ángulo mide 60°.' : 'B is correct. The angle measures 60°.';
  if (key === 'shared-geo001-l01-p044' && text.startsWith('C is correct'))
    return lang === 'es' ? 'La respuesta es C. Es un ángulo obtuso.' : 'C is correct. This is an obtuse angle.';
  const retry = /try again/i.test(text);
  return hint[lang] + (retry ? (lang === 'en' ? ' Try again.' : ' Inténtalo de nuevo.') : '');
}

export function paintInstructionCopy(ctx: CanvasRenderingContext2D, o: DisplayObject,
  language: MathLanguage, matrix: Matrix): boolean {
  const key = o.rtx.page.placement.animationId;
  const page = instructionPages[key];
  if (!page) return false;
  if (drawDataChart(ctx, o, language) || drawJarPaths(ctx, o) || drawProbabilityExample(ctx, o, language) ||
      drawEventExamples(ctx, o, language) || drawPowerExample(ctx, o, language) ||
      drawIrrationalExamples(ctx, o, language) || drawAlgebraExample(ctx, o, matrix, language)) return true;
  if (key === 'shared-geo001-l01-p019' && (o.charId === 98 || o.charId === 151) &&
      o.parentClip?.charId === 153 && o.parentClip.frame >= 107) {
    ctx.font = '18px Arial, Helvetica, sans-serif';
    ctx.fillStyle = '#102845';
    ctx.fillText(language === 'es' ? 'Los lados son dos rayos que comparten un extremo, el vértice.' :
      'The sides are two rays that share one endpoint, the vertex.', 62, 146, 690);
  }
  if (key === 'shared-nms002-l10-p036' && o.charId === 268) return true;
  if (key === 'shared-alg001-l12-p029' && o.parentClip?.charId === 93) {
    // Before the translation, retain the original x,y table. When the
    // second translation begins, retire only the first translated example.
    if (o.parentClip.frame < 75 && (o.charId === 40 || o.charId === 41)) return false;
    if (o.parentClip.frame >= 220 && (o.charId === 63 ||
        (o.charId === 64 && o.depth === 66) || (o.charId === 65 && o.depth === 67))) return true;
  }
  const d = o.def;
  if (d.kind !== 'text' || !d.runs?.length) return false;
  const edits = instructionCaptions[key];
  const edit = edits?.[o.charId + '@' + o.depth] ?? edits?.[o.charId];
  let words = edit?.[language];
  if (key === 'shared-geo001-l01-p019' && o.charId === 148 && o.parentClip?.charId === 153) {
    const ray = o.parentClip.children.get(4);
    if (ray?.charId === 152) {
      const degrees = Math.round(90 - Math.atan2(ray.m.b, ray.m.a) * 180 / Math.PI);
      words = [degrees + ' ', language === 'en' ? 'degrees' : 'grados'];
    }
  }
  if (words === undefined && language === 'es' && d.runs.length === 1) {
    const source: string = d.runs[0].str?.trim();
    if (Object.hasOwn(spanishControls, source)) words = spanishControls[source];
  }
  if (words === undefined) return false;

  // drawObject has already applied clip masks, visibility and alpha. Using the
  // live leaf transform also moves corrected answers with the original tween.
  ctx.setTransform(matrix.a, matrix.b, matrix.c, matrix.d, matrix.tx, matrix.ty);
  if (d.m) ctx.transform(d.m[0], d.m[1], d.m[2], d.m[3], d.m[4], d.m[5]);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  const segments = typeof words === 'string' ? [words] : words;
  const shift = edit?.shift?.[language];
  // Bounds are in object space, while run positions are relative to the
  // text matrix. Some worked examples have a translated text origin.
  const translated = d.m?.[0] === 1 && d.m[1] === 0 && d.m[2] === 0 && d.m[3] === 1;
  const lastX = d.bounds.xmax - (translated ? d.m[4] : 0) - (edit?.endInset ?? 0) * 20;
  for (let i = 0; i < segments.length; i++) {
    const value = segments[i];
    if (!value.trim()) continue;
    const run = d.runs[i];
    const x = run.g[0][1] + (shift?.[i] ?? 0) * 20;
    const next = typeof words === 'string' ? undefined : d.runs[i + 1];
    const right = next && next.y === run.y && next.g.length ? next.g[0][1] + (shift?.[i + 1] ?? 0) * 20 : lastX;
    // Stay within the source's final reveal mask. Its ink sometimes stops
    // several pixels before the text box's nominal right edge.
    const width = Math.min(edit?.width ? edit.width * 20 : Infinity,
      (right - x) * (next?.y === run.y ? 1 : 0.93));
    const [r, g, b] = run.c;
    ctx.fillStyle = 'rgb(' + r + ',' + g + ',' + b + ')';
    ctx.font = (edit?.size ? edit.size * 20 : run.h * 0.95) + 'px Arial, Helvetica, sans-serif';
    const measured = ctx.measureText(value).width;
    const touchesNext = segments.length > 1 && next && next.y === run.y && segments[i+1]?.trim();
    const fillSpan = touchesNext || (b > r && b > g);
    ctx.save();
    ctx.translate(x, run.y);
    if (fillSpan && measured > 0 && measured < width) ctx.scale(Math.min(1.3, width / measured), 1);
    ctx.fillText(value, 0, 0, width);
    ctx.restore();
  }
  return true;
}

// The active lesson already includes each new glossary entry.
const glossaryChanges: Readonly<Record<string, readonly [number, string, string]>> = {
  'shared-alg001-l02-p036': [14, 'expression', 'polynomial'],
  'shared-alg001-l02-p037': [7, 'expression', 'polynomial'],
  'shared-alg001-l02-p038': [17, 'expression', 'polynomial'],
  'shared-dat001-l01-p046': [47, 'histogram', 'bar-graph'],
  'shared-dat001-l01-p052': [18, 'histogram', 'bar-graph'],
  'shared-dat001-l05-p010': [10, 'event', 'probability-experiment'],
  'shared-dat001-l05-p025': [12, 'event', 'probability-experiment'],
  'shared-dat001-l05-p026': [10, 'event', 'probability-experiment'],
  'shared-dat001-l05-p044': [59, 'event', 'probability-experiment'],
  'shared-dat001-l05-p050': [207, 'fundamental-counting-principle', 'independent-event'],
};
export function instructionGlossary(key: string, button: number, entry: string) {
  const change = glossaryChanges[key];
  return change && change[0] === button && change[1] === entry ? change[2] : entry;
}

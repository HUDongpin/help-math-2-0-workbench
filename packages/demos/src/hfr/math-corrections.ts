import {correctAngleDiagrams} from './angle-diagrams';
import {alignAngleTool, angleToolFactory} from './angle-tools';
import {correctAlgebraGraphs} from './algebra-graphs';
import {alignRationalGame, rationalGameFactory} from './rational-game';
import type {PageData, PageFactory, PageScripts} from './types';
import {reviewedPage, type ReviewedPage} from './math-review-pages';

export type MathLanguage = 'en' | 'es';
export interface MathContent {
  readonly page: ReviewedPage;
  readonly language: () => MathLanguage;
}

export function bindMathContent(data: PageData, digest: string, language: () => MathLanguage) {
  const page = reviewedPage(data, digest);
  return page && {page, language};
}

// The displayed option number is also the ID saved for review and disabled at submission.
// Only fix the erroneous names in the specified Q/R frames. Leave each original script ID intact.
const nameRepairs: Record<string, readonly string[]> = {
  G4: ['Q27', 'R27'], N12: ['Q23', 'R11'], N1: ['Q23', 'R21'], N2: ['Q10', 'Q23', 'R21'],
  N3: ['R18', 'R25'],
};
// In printed order, verify each source depth and its original instance
// number before renaming the controls. Several distractors shared a name.
const duplicateNames: Record<string, readonly [number, number][]> = {
  'shared-dat001-l05-p011': [[52,4],[50,4],[48,4],[46,2]],
  'shared-dat001-l07-p036': [[90,2],[92,4],[94,4],[96,4]],
  'shared-alg001-l10-p030': [[98,1],[100,1],[96,2],[102,1]],
  'shared-alg001-l10-p050': [[299,4],[291,4],[289,1],[301,4]],
};
const validatedPages = new WeakMap<PageData, ReviewedPage>();

function fixQuizSymbols(text: string): string {
  return text.replaceAll('\xe2\x80\x93', '–').replaceAll('\xe2\x80\x99', '’')
    .replaceAll('\xe2\x80\xa6', '…').replaceAll('\xc3\x97', '×').replaceAll('\xc3\xb7', '÷')
    .replaceAll('\xc2\xb2', '²').replaceAll('\xc2\xb3', '³').replaceAll('\xc2\xb0', '°')
    .replaceAll('\xc2\xbd', '½');
}

// Some local Help buttons open their own clip without sending a shell call.
export function isReviewedPracticeHold(data: PageData, frame: number): boolean {
  const first = validatedPages.get(data)?.practice;
  return first?.hold === frame || !!first?.following?.some(item => item.hold === frame);
}

export function correctLessonData(data: PageData, digest: string): PageData {
  const page = reviewedPage(data, digest);
  if (!page) return data;
  // Some old review labels store UTF-8 bytes as separate Latin-1 characters.
  // In particular, a negative sign must not turn into three unrelated glyphs.
  // Decode only these exact sequences in the registered final quizzes.
  if (page.quiz) {
    const dictionary = {...data.dictionary};
    for (const [id, field] of Object.entries(data.dictionary)) {
      if (field.kind !== 'edittext' || typeof field.initialText !== 'string') continue;
      const initialText = fixQuizSymbols(field.initialText);
      if (initialText !== field.initialText) dictionary[id] = {...field, initialText};
    }
    data = {...data, dictionary};
  }
  // The flashing maximum used a white 106 on top of a black 100. Reuse
  // the exact glyphs and positions of the score, retaining the highlight color.
  if (data.placement.animationId === 'shared-dat001-l02-p010') {
    const highlight = data.dictionary[48], score = data.dictionary[21].runs[0];
    const run = highlight.runs[0];
    if (run.str !== '106' || score.str !== '100' || run.f !== score.f)
      throw new Error('MATH_SCORE_HIGHLIGHT_MISMATCH');
    data = {...data, dictionary: {...data.dictionary,
      48: {...highlight, runs: [{...run, str: score.str, g: score.g}]}}};
  }
  const id = data.placement.animationId;
  if (id.startsWith('shared-geo001-') && !page.quiz) data = alignAngleTool(correctAngleDiagrams(data));
  if (id.startsWith('shared-alg001-') && !page.quiz) data = correctAlgebraGraphs(data);
  // Keep the exact positions under the two highlighted 36s while fixing
  // the final digit of 9 × 9. Both glyphs are in the same source font.
  if (id === 'shared-nms002-l03-p041') {
    const original = data.dictionary[250];
    const runs = original.runs.slice();
    const row = runs[2];
    const at = row.str.lastIndexOf('80,') + 1;
    const one = row.str.indexOf('18,');
    if (at <= 0 || one < 0 || row.str.length !== row.g.length ||
        !row.str.endsWith('72, 80,…')) throw Error('MATH_MULTIPLES_MISMATCH');
    const g = row.g.slice();
    g[at] = [g[one][0], ...g[at].slice(1)];
    runs[2] = {...row, str: row.str.replace('80,…', '81,…'), g};
    data = {...data, dictionary: {...data.dictionary, 250: {...original, runs}}};
  }
  if (id === 'shared-nms002-l11-p037') data = alignRationalGame(data);
  // The ticks at −2 and −3 are at −2185 and −3295 twips. Center
  // the −2⅗ drop zone between those ticks, preserving its authored size.
  if (id === 'shared-nms002-l11-p028') {
    const main = data.dictionary[254];
    const frames = main.frames.slice();
    const row = frames[111].slice();
    const i = row.findIndex((t: {op: string; depth: number}) => t.op === 'place' && t.depth === 37);
    const target = row[i];
    if (target?.charId !== 91 || target.name !== 'Mc_Tar_8' || target.m[4] !== -3040)
      throw Error('MATH_RATIONAL_TARGET_MISMATCH');
    const m = target.m.slice();
    m[4] = -2185 + (-3295 + 2185) * 3 / 5;
    row[i] = {...target, m};
    frames[111] = row;
    data = {...data, dictionary: {...data.dictionary, 254: {...main, frames}}};
  }
  // In the scores popup, preserve the link underlines but remove the old
  // fraction bar and baked-in repeated digits. In baseball, keep the question
  // number disk while replacing the overlapping pair of batting fractions.
  if (id === 'shared-dat001-l03-p044' || id === 'shared-dat001-l06-p028') {
    const scores = id === 'shared-dat001-l03-p044';
    const index = scores ? 193 : 11;
    const shape = data.dictionary[index];
    if (shape.draws?.length !== (scores ? 8 : 2)) throw Error('MATH_LABEL_SHAPE_MISMATCH');
    const draws = scores ? shape.draws.slice(0, 1) : shape.draws.slice(1);
    data = {...data, dictionary: {...data.dictionary, [index]: {...shape, draws}}};
  }
  // In level 2 the observed spinner table has four colors. Preserve all
  // six wedges, the click area, table and timing. Use only the recorded
  // colors (red, orange, yellow, green) instead of the unrelated palette.
  if (id === 'shared-dat001-l08-p024') {
    const spinner = data.dictionary[277];
    const draws = spinner.draws.slice();
    const colors = [[0,135,28], [236,0,0], [255,239,60], [0,135,28], [236,0,0], [255,145,0]];
    for (const [n, rgb] of colors.entries()) {
      const wedge = draws[n + 2];
      if (wedge.fill?.t !== 's') throw Error('MATH_SPINNER_FILL_MISMATCH');
      draws[n + 2] = {...wedge, fill: {...wedge.fill, c: [...rgb, 255]}};
    }
    data = {...data, dictionary: {...data.dictionary, 277: {...spinner, draws}}};
  }
  // The four options share a layer with seven glossary hotspots all named
  // AnsBtn1. Keep the glossary names and scripts intact, and give option A
  // its own number so the practice controller can address the right object.
  if (id === 'shared-alg001-l06-p024') {
    const main = data.dictionary[208];
    const frames = main.frames.slice();
    const tags = frames[153].slice();
    const i = tags.findIndex((tag: {op: string; depth: number}) => tag.op === 'place' && tag.depth === 145);
    if (tags[i]?.charId !== 198 || tags[i]?.name !== 'AnsBtn1') throw Error('MATH_RANGE_ANSWER_MISMATCH');
    tags[i] = {...tags[i], name: 'AnsBtn5'};
    frames[153] = tags;
    data = {...data, dictionary: {...data.dictionary, 208: {...main, frames}}};
  }
  // All three distractors originally had one instance name. Restore unique
  // names in visual order, preserving their actual button release scripts.
  const remap = duplicateNames[id];
  if (remap && page.practice) {
    const sprite = data.dictionary[page.sprite];
    const frames = sprite.frames.slice();
    const n = page.practice.hold - 1;
    const buttons = page.practice.buttons;
    let found = 0;
    frames[n] = frames[n].map((tag: {op: string; depth: number; charId?: number; name?: string}) => {
      const pos = remap.findIndex(([depth]) => depth === tag.depth);
      if (tag.op !== 'place' || pos < 0) return tag;
      if (tag.charId !== buttons[pos] || tag.name !== 'AnsBtn' + remap[pos][1])
        throw Error('MATH_PRACTICE_BUTTON_MISMATCH');
      found++;
      return {...tag, name: 'AnsBtn' + (pos + 1)};
    });
    if (found !== remap.length) throw Error('MATH_PRACTICE_BUTTON_MISSING');
    data = {...data, dictionary: {...data.dictionary, [page.sprite]: {...sprite, frames}}};
  }
  const labels = page.quiz && nameRepairs[page.quiz];
  if (labels) {
    const sprite = data.dictionary[page.sprite];
    const frames = sprite.frames.slice();
    for (const label of labels) {
      const n = sprite.labels[label] - 1;
      const prefix = label[0] === 'Q' ? 'A' : 'R';
      const num = label.slice(1);
      frames[n] = frames[n].map((tag: {op: string; name?: string}) => {
        const match = tag.op === 'place' && tag.name?.trim().match(/^([AR])\d+\s*O?pt([1-4])$/);
        if (!match || match[1] !== prefix) return tag;
        const name = prefix + num + 'Opt' + match[2];
        return tag.name === name ? tag : {...tag, name};
      });
    }
    data = {...data, dictionary: {...data.dictionary, [page.sprite]: {...sprite, frames}}};
  }
  validatedPages.set(data, page);
  return data;
}

// The original VM grades on release, but reads a separate answer list when reviewing.
// Both paths must agree. The captured handlers use "this" for the learner's actual choice.
const changes: Record<string, readonly [number, number, number]> = {
  D7: [27, 4, 1],    // A graph starting in 1950 cannot establish a pre-1950 trend.
  N10: [16, 1, 3],   // 8,254 - 5,703 = 2,551 rounds to 3,000.
  G7: [28, 3, 4],    // (10 in × 2.54 cm/in)³ > π × 10² × 10 cm³.
  G8: [25, 2, 4],   // The offset red diagonal bands break both reflections of the second flag.
  G10: [15, 2, 4],   // (1,3) + (4,2) + (1,-2) = (6,3).
};
const adapted = new WeakMap<PageFactory, PageFactory>();

export function correctQuizFactory(data: PageData, factory: PageFactory): PageFactory {
  const page = validatedPages.get(data);
  if (page && !page.quiz && data.placement.animationId.startsWith('shared-geo001-')) {
    const prior = adapted.get(factory);
    if (prior) return prior;
    const corrected = angleToolFactory(data.placement.animationId, factory);
    if (corrected) {
      adapted.set(factory, corrected);
      return corrected;
    }
  }
  if (page && data.placement.animationId === 'shared-nms002-l11-p037') {
    let corrected = adapted.get(factory);
    if (!corrected) {
      corrected = rationalGameFactory(data, factory);
      adapted.set(factory, corrected);
    }
    return corrected;
  }
  if (!page?.quiz) return factory;
  const change = changes[page.quiz];
  if (!change) return factory;
  const prior = adapted.get(factory);
  if (prior) return prior;
  const [q, oldIndex, correctIndex] = change;
  const stem = 'A' + q + 'Opt';
  const frame = data.dictionary[page.sprite].labels['Q' + q];
  const scriptFor = (index: number) => 'sprite' + page.sprite + '_f' + frame + '_' + stem + index + '_release';
  const corrected: PageFactory = helpers => {
    const scripts: PageScripts = factory({
      ...helpers,
      arr: (...args: unknown[]) => {
        if (typeof args[0] === 'string' && /^A1Opt[1-4]$/.test(args[0])) {
          if (args[q - 1] !== stem + oldIndex) throw new Error('MATH_REVIEW_ANSWER_MISMATCH');
          args[q - 1] = stem + correctIndex;
        }
        return helpers.arr(...args);
      },
    });
    const oldKey = scriptFor(oldIndex), newKey = scriptFor(correctIndex);
    if (!scripts[oldKey] || !scripts[newKey]) throw new Error('MATH_REVIEW_HANDLER_MISMATCH');
    return {...scripts, [oldKey]: scripts[newKey], [newKey]: scripts[oldKey]};
  };
  adapted.set(factory, corrected);
  return corrected;
}

import type {PageData, PageFactory} from './types';

type Tool = Readonly<{
  panel: number;
  bar: number;
  limit: number;
}>;

const tools: Readonly<Record<string, Tool>> = {
  'shared-geo001-l01-p021': {panel: 195, bar: 171, limit: 180},
  'shared-geo001-l01-p023': {panel: 166, bar: 147, limit: 180},
  'shared-geo001-l01-p025': {panel: 161, bar: 143, limit: 90},
  'shared-geo001-l01-p026': {panel: 156, bar: 118, limit: 180},
};

export function alignAngleTool(data: PageData): PageData {
  const tool = tools[data.placement.animationId];
  if (!tool) return data;
  const dictionary = {...data.dictionary};
  const panel = dictionary[tool.panel];
  const frames = panel.frames.slice();
  const start = frames[0].slice();
  const barIndex = start.findIndex((t: {name?: string}) => t.name === 'BarMC');
  const pivotIndex = start.findIndex((t: {name?: string}) => t.name === 'centerMC');
  const bar = start[barIndex];
  const pivot = start[pivotIndex];
  if (bar?.charId !== tool.bar || !pivot?.m) throw Error('MATH_ANGLE_TOOL_MISMATCH');
  // The hidden pointer origin and the visible vertex must coincide.
  start[pivotIndex] = {...pivot, m: [...pivot.m.slice(0,4), ...bar.m.slice(4)]};
  frames[0] = start;
  dictionary[tool.panel] = {...panel, frames};

  if (tool.bar === 147) {
    // Match the initial right angle in the two hidden source readouts too.
    for (const index of [120,131,133,134]) {
      if (!['150','30'].includes(dictionary[index]?.initialText?.trim())) throw Error('MATH_RIGHT_ANGLE_MISMATCH');
      dictionary[index] = {...dictionary[index], initialText: '90'};
    }
  }
  if (tool.bar === 143) {
    // The introductory drawing and the live control share a 30° ray.
    for (const index of [106,107,109,110,134,135,136,137]) {
      const label = dictionary[index];
      if (!['50','40'].includes(label?.initialText)) throw Error('MATH_COMPLEMENT_LABEL_MISMATCH');
      dictionary[index] = {...label, initialText: label.initialText === '50' ? '60' : '30'};
    }
  }
  if (tool.bar === 118 || tool.bar === 147) {
    // Both instances use the same arrow with tip (2310, −1150).
    // Its shaft starts at the origin. Rotate the arrow and its hit area.
    const shaft = dictionary[tool.bar];
    const poses = shaft.frames.slice();
    const items = poses[0].slice();
    const index = items.findIndex((t: {depth: number}) => t.depth === 2);
    const arrow = items[index];
    if (arrow?.m[4] !== 1419 || arrow.m[5] !== -840) throw Error('MATH_RAY_MISMATCH');
    const turn = Math.atan2(1150,2310) - 27 * Math.PI / 180;
    const c = Math.cos(turn), s = Math.sin(turn);
    items[index] = {...arrow, m: [c,s,-s,c,c*1419+s*840,s*1419-c*840]};
    poses[0] = items;
    dictionary[tool.bar] = {...shaft, frames: poses};
  }
  if (tool.bar === 118) {
    // Start at 30° on both the introductory and the live slides.
    const radians = -3 * Math.PI / 180;
    const c = Math.cos(radians), s = Math.sin(radians);
    for (const id of [126,156]) {
      const clip = dictionary[id], poses = clip.frames.slice(), items = poses[0].slice();
      const index = items.findIndex((t: {name?: string}) => t.name === 'BarMC');
      if (items[index]?.charId !== 118) throw Error('MATH_SUPPLEMENT_MISMATCH');
      items[index] = {...items[index], m: [c,s,-s,c,...items[index].m.slice(4)]};
      poses[0] = items;
      dictionary[id] = {...clip, frames: poses};
    }
  }
  return {...data, dictionary};
}

export function angleToolFactory(id: string, original: PageFactory): PageFactory | undefined {
  const tool = tools[id];
  if (!tool) return;
  // A rotation of zero draws a ray 27° (30° for complements) above
  // horizontal. The authored drag handler adds 30° (32°) before rotating.
  // Retain the press, release, limits, highlighting and feedback scripts.
  const offset = tool.limit === 90 ? 2 : 3;
  const min = tool.panel === 166 ? 1 : 0; // This activity has four classes, from acute through straight.
  return helpers => original({
    ...helpers,
    set(target: unknown, field: string, value: unknown) {
      if (field === 'degreesRotation' && typeof value === 'number' && Number.isFinite(value)) {
        // The authored pointer handler gives a clockwise angle in [0,360].
        // Below the baseline, stop at the nearer end of the semicircle.
        const above = value >= 180 ? 360 - value : value > 90 ? 180 : 0;
        const degrees = Math.min(tool.limit, Math.max(min, Math.round(above)));
        value = -degrees - offset;
      }
      // The runtime recovers rotation via atan2. Remove floating-point noise
      // before the script builds the two labels and adds their integer parts.
      if (field === 'rotation' && typeof value === 'number') value = Math.round(value);
      return helpers.set(target, field, value);
    },
  });
}

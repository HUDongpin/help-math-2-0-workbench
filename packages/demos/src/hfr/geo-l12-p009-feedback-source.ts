import {ButtonObj, MovieClip, type Runtime} from './display';
import type {HostCall} from './types';

const PAGE = 'shared-geo001-l12-p009';
const SOURCE = '47797180fd3c182f97ee6fb38615430989a4ecc0af9f747e095149a6275af3a1';
const DATA = '82c11cffde5f02418562932b8a0a95a05285923ebc35bc8bdc03bd1f5c944d87';

type Answer = Readonly<{name: string; id: number; depth: number; right: boolean}>;
const FIRST: readonly Answer[] = [
  {name: 'AnsBtn1', id: 20, depth: 16, right: true},
  {name: 'AnsBtn3', id: 21, depth: 18, right: false},
  {name: 'AnsBtn2', id: 20, depth: 20, right: true},
];
const SECOND: readonly Answer[] = [
  {name: 'AnsBtn4', id: 230, depth: 24, right: false},
  {name: 'AnsBtn6', id: 231, depth: 26, right: true},
  {name: 'AnsBtn5', id: 230, depth: 28, right: false},
];

// Exact slot order from the active IndexMI's random(3)+1 / random(4)+1.
const WRONG = [
  {name: 'Mc_Wrong_Feed1', id: 110, depth: 63},
  {name: 'Mc_Wrong_Feed2', id: 46, depth: 30},
  {name: 'Mc_Wrong_Feed3', id: 59, depth: 43},
] as const;
const RIGHT = [
  {name: 'Mc_Right_Feed1', id: 221, depth: 120},
  {name: 'Mc_Right_Feed2', id: 163, depth: 91},
  {name: 'Mc_Right_Feed3', id: 143, depth: 81},
  {name: 'Mc_Right_Feed4', id: 189, depth: 109},
] as const;

/** Start only IndexMI's missing source feedback. The caller continues its generic host dispatch. */
export function startGeoL12P009SourceFeedback(runtime: Runtime, call: HostCall, dataSha256: string): boolean {
  const right = call.kind === 'shell.showRightFeed';
  if ((!right && call.kind !== 'shell.showWrongFeed') || call.args.length !== 0 ||
      call.tick !== runtime.tickCount || dataSha256 !== DATA ||
      runtime.page.placement.animationId !== PAGE || runtime.page.source.sha256 !== SOURCE) return false;

  const root = runtime.page_;
  const main = root?.children.get(3);
  if (root?.frame !== 6 || !(main instanceof MovieClip) || main.removed || main.charId !== 232 ||
      main.name !== 'animation' || main.def !== runtime.page.dictionary[232] ||
      main.playing || runtime.Global.get('quizSection') !== true) return false;
  const answers = main.frame === 44 ? FIRST : main.frame === 90 ? SECOND : null;
  if (!answers) return false;

  const active = answers.find(answer => main.children.get(answer.depth) === runtime.focus);
  if (!active || active.right !== right || runtime.mouse.down || runtime.pressed !== null) return false;
  if (!answers.every(answer => {
    const object = main.children.get(answer.depth);
    return object instanceof ButtonObj && !object.removed && object.charId === answer.id &&
      object.name === answer.name && object.def === runtime.page.dictionary[answer.id] &&
      object.get('enabled') === false;
  })) return false;

  const profiles = right ? RIGHT : WRONG;
  // Match ActionRandomNumber against the runtime's seeded source stream.
  const slot = Math.floor(runtime.random() * profiles.length);
  const selected = profiles[slot];
  if (!selected) return false;
  runtime.shell.set('intMc_Name', slot + 1);
  const clip = main.children.get(selected.depth);
  if (!(clip instanceof MovieClip) || clip.removed || clip.charId !== selected.id ||
      clip.name !== selected.name || clip.def !== runtime.page.dictionary[selected.id] ||
      clip.frame !== 1 || clip.playing) return false;
  clip.set('_visible', true);
  clip.gotoCmd(2, true);
  clip.set('_x', 5);
  runtime.callMethod(runtime.Global.get('gSound'), 'setVolume', [runtime.Global.get('VolLevel')], null);
  return true;
}

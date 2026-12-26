import {ButtonObj, MovieClip, TextFieldObj, type Runtime, type DisplayObject} from './display';
import type {HostCall} from './types';
import {selectHostFeedback} from '../g678-advanced-manual/host-feedback-selector';

const PAGE = 'shared-nms002-l01-p031';
const SOURCE = '3ac14a522b818900e75c202e149d29e613844b61b68edb2b2d4cc82c7051a77e';
const DATA = '45b6cace5fc2139e7d40644adfbdb892bf844f926cee93b26e673d1677436fd6';

// Entry frame, answer button at depth 10, typed field at depth 511.
const QUESTIONS = [[542,106,108],[544,340,347],[546,353,360],[548,364,369]] as const;
// Original IndexMI selector order, independent of display depth.
// Wrong4 and Right5 are in the display list but outside the source random range.
const WRONG = [[169,546,28],[200,552,28],[134,521,31]] as const;
const RIGHT = [[310,640,25],[252,611,33],[217,562,28],[231,572,32]] as const;

// A name lookup alone accepts the lowest matching depth. A second live sibling is ambiguous.
function uniqueChild(parent: MovieClip, child: DisplayObject, name: string, depth: number): boolean {
  const rt = parent.rt;
  if (child.rt !== rt || child.parentClip !== parent || child.depth !== depth || child.removed ||
      child.name !== name || parent.children.get(depth) !== child || parent.childByName(name) !== child) return false;
  for (const [slot, peer] of parent.children) {
    if (slot !== depth && !peer.removed && rt.k(peer.name) === rt.k(name)) return false;
  }
  return true;
}

/** Complete only the two source host calls made by the four authored Enter buttons.
 * The page decides the answer, owns the popup and executes its original close / next scripts. */
export function startNmsL01P031Feedback(runtime: Runtime, call: HostCall, dataSha256: string): boolean {
  const right = call.kind === 'shell.showRightFeed';
  if ((!right && call.kind !== 'shell.showWrongFeed') || runtime.page.placement.animationId !== PAGE ||
      runtime.page.source.sha256 !== SOURCE || dataSha256 !== DATA) return false;

  const root = runtime.page_;
  const main = root?.children.get(3);
  const last = runtime.hostLog.at(-1);
  if (call.tick !== runtime.tickCount || call.args.length || last?.length !== 2 ||
      last[0] !== call.tick || last[1] !== call.kind || runtime.mouse.down || runtime.pressed !== null ||
      !root || root.rt !== runtime || !uniqueChild(runtime.shell, root, 'animation_mc', 1) || root.frame !== 6 || root.playing || root.def !== runtime.page.root ||
      !(main instanceof MovieClip) || !uniqueChild(root, main, 'animation', 3) ||
      main.charId !== 374 || main.def !== runtime.page.dictionary[374] ||
      main.totalFrames !== 605 || main.playing || runtime.Global.get('quizSection') !== true) return false;

  const question = QUESTIONS.find(([f]) => f === main.frame);
  const submit = main.children.get(10), field = main.children.get(511);
  if (!question || !(submit instanceof ButtonObj) || submit !== runtime.focus ||
      !uniqueChild(main, submit, 'Enter_btn', 10) || submit.charId !== question[1] ||
      submit.def !== runtime.page.dictionary[question[1]] || submit.get('enabled') !== false ||
      !(field instanceof TextFieldObj) || !uniqueChild(main, field, 'IP_txt', 511) ||
      field.charId !== question[2] || field.def !== runtime.page.dictionary[question[2]] ||
      field.get('type') !== 'dynamic' || field.get('selectable') !== false) return false;

  const choices = right ? RIGHT : WRONG;
  const prefix = right ? 'Mc_Right_Feed' : 'Mc_Wrong_Feed';
  const clips: MovieClip[] = [];
  for (const [id,depth,frames] of choices) {
    const clip: DisplayObject | undefined = main.children.get(depth);
    if (!(clip instanceof MovieClip) || !uniqueChild(main, clip, prefix + (clips.length + 1), depth) ||
        clip.charId !== id || clip.def !== runtime.page.dictionary[id] || clip.totalFrames !== frames ||
        clip.frame !== 1 || clip.playing) return false;
    clips.push(clip);
  }

  const selected = selectHostFeedback(right ? 'right' : 'wrong', Math.floor(runtime.random() * choices.length));
  const clip = clips[selected.branchIndex - 1];
  if (!clip || clip.name !== selected.instanceName) throw Error('NMS_L01_P031_FEEDBACK_SELECTION');
  runtime.shell.set('intMc_Name', selected.branchIndex);
  clip.set('_visible', true);
  clip.gotoCmd(2, true);
  clip.set('_x', 5);
  runtime.callMethod(runtime.Global.get('gSound'), 'setVolume', [runtime.Global.get('VolLevel')], null);
  return true;
}

import {ButtonObj, MovieClip, type Runtime} from './display';
import type {HostCall} from './types';

const PAGE = 'shared-alg001-l02-p041';
const SOURCE = '47fdf4fbd521a69b27da9eea39e56f70cad64a7167cf6c3375cfae3687009461';
const DATA = '507abfe697005b407c2974799ee274db807360cf242e738bf7dc5e05e07b454a';
const ANSWERS = [
  {name: 'AnsBtn1', id: 193, depth: 55},
  {name: 'AnsBtn2', id: 194, depth: 59},
  {name: 'AnsBtn3', id: 193, depth: 57},
  {name: 'AnsBtn4', id: 193, depth: 61},
] as const;

function answerButton(runtime: Runtime, main: MovieClip, name: string, id: number, depth: number) {
  const object = main.children.get(depth);
  return object instanceof ButtonObj && !object.removed && object.name === name && object.charId === id &&
    object.parentClip === main && object.def === runtime.page.dictionary[id] ? object : undefined;
}

function localClip(runtime: Runtime, main: MovieClip, name: string, id: number, depth: number) {
  const object = main.children.get(depth);
  return object instanceof MovieClip && !object.removed && object.name === name && object.charId === id &&
    object.parentClip === main && object.def === runtime.page.dictionary[id] ? object : undefined;
}

/** Restore only the original IndexMI answer availability for this prompt. */
export function applyAlgL2P041AnswerLock(runtime: Runtime, call: HostCall, dataSha256: string): boolean {
  const enabled = call.kind === 'shell.enableQuizButton';
  if ((!enabled && call.kind !== 'shell.disableQuizButton') || call.args.length !== 0 ||
      call.tick !== runtime.tickCount || dataSha256 !== DATA ||
      runtime.page.placement.animationId !== PAGE || runtime.page.source.sha256 !== SOURCE) return false;

  const root = runtime.page_;
  const main = root?.children.get(2);
  if (root?.frame !== 6 || !(main instanceof MovieClip) || main.removed ||
      main.charId !== 398 || main.name !== 'animation' || main.def !== runtime.page.dictionary[398] ||
      main.frame !== 174 || main.playing || runtime.Global.get('quizSection') !== true) return false;

  const answers = ANSWERS.map(({name, id, depth}) => answerButton(runtime, main, name, id, depth));
  const help = answerButton(runtime, main, 'NMHBtn', 165, 13);
  const close = answerButton(runtime, main, 'CloseBtn', 204, 141);
  const popup = localClip(runtime, main, 'Mc_Popup', 164, 63);
  const right = localClip(runtime, main, 'Mc_Right_Feed4', 230, 149);
  const wrong = localClip(runtime, main, 'Mc_Wrong_Feed4', 390, 225);
  if (!answers.every((answer): answer is ButtonObj => answer !== undefined) ||
      !help || !close || !popup || !right || !wrong) return false;

  const nativeRelease = runtime.pressed === null && !runtime.mouse.down;
  const readyCues = right.frame === 1 && !right.playing && wrong.frame === 1 && !wrong.playing;
  const questionRelease = nativeRelease && readyCues && !popup.visible &&
    (answers.includes(runtime.focus) || runtime.focus === help);
  const helpClose = nativeRelease && readyCues && popup.visible && close.visible && runtime.focus === close;
  const wrongReturn = wrong.frame === 29 && !wrong.playing && right.frame === 1 && !right.playing && !popup.visible;
  const rightReturn = right.frame === 31 && !right.playing && wrong.frame === 1 && !wrong.playing && !popup.visible;
  if (enabled ? !helpClose && !wrongReturn : !questionRelease && !rightReturn) return false;

  // The original loop traverses AnsBtn1–25. The exact P041 prompt mounts only these four.
  for (const answer of answers) {
    answer.set('enabled', enabled);
    answer.set('_visible', enabled);
  }
  runtime.shell.set('i', 26);
  help.set('enabled', enabled);
  return true;
}

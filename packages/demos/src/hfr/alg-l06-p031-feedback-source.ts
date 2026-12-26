import {ButtonObj, MovieClip, type DisplayObject, type Runtime} from './display';
import type {HostCall} from './types';
import {selectHostFeedback} from '../g678-advanced-manual/host-feedback-selector';

const PAGE = 'shared-alg001-l06-p031';
const SOURCE = 'e0ab7279035ee362a5131807f8e6d7d683afb390f9dd627f9924b7a51f550a79';
const DATA = '72a42a3552c27666fe128d4f79eae68be0c42d63c89ecaa510eab0a951eed97c';
const DISABLE = 'shell.disableQuizButton';
const RIGHT = 'shell.showRightFeed';
const WRONG = 'shell.showWrongFeed';

const ANSWERS = [
  {name: 'AnsBtn1', id: 87, depth: 78, right: true},
  {name: 'AnsBtn2', id: 86, depth: 76, right: false},
  {name: 'AnsBtn3', id: 88, depth: 80, right: false},
  {name: 'AnsBtn4', id: 89, depth: 82, right: false},
  {name: 'AnsBtn5', id: 89, depth: 84, right: false},
] as const;
const FEEDBACK = [
  {name: 'Mc_Right_Feed1', id: 150, depth: 130},
  {name: 'Mc_Right_Feed4', id: 191, depth: 175},
  {name: 'Mc_Right_Feed5', id: 242, depth: 219},
  {name: 'Mc_Right_Feed6', id: 110, depth: 86},
  {name: 'Mc_Wrong_Feed1', id: 299, depth: 278},
  {name: 'Mc_Wrong_Feed2', id: 337, depth: 331},
  {name: 'Mc_Wrong_Feed3', id: 362, depth: 386},
] as const;

type Answer = (typeof ANSWERS)[number];
type Placement = Readonly<{name: string; id: number; depth: number}>;

function placed(runtime: Runtime, main: MovieClip, site: Placement): DisplayObject | undefined {
  const object = main.children.get(site.depth);
  return object && !object.removed && object.parentClip === main && object.name === site.name &&
    object.charId === site.id && object.def === runtime.page.dictionary[site.id] &&
    main.childByName(site.name) === object ? object : undefined;
}

function isExactData(runtime: Runtime, validatedDataSha256: string | null): boolean {
  return validatedDataSha256 === DATA &&
    hasAlgL06P031FeedbackSource(runtime.page.placement.animationId, runtime.page.source.sha256);
}

function exposedPrompt(runtime: Runtime): MovieClip | undefined {
  const root = runtime.page_;
  const main = root?.children.get(2);
  return root?.frame === 6 && main instanceof MovieClip && !main.removed && main.parentClip === root &&
    main.charId === 363 && main.name === 'animation' && main.def === runtime.page.dictionary[363] &&
    main.frame === 1610 ? main : undefined;
}

interface Release {
  runtime: Runtime;
  main: MovieClip;
  button: DisplayObject;
  sourceAnswer: Answer;
  answers: ButtonObj[];
  cues: Map<string, MovieClip>;
  tick: number;
  locked: boolean;
  drew: boolean;
}

export function hasAlgL06P031FeedbackSource(id: string, sourceSha256: string): boolean {
  return id === PAGE && sourceSha256 === SOURCE;
}

/** IndexMI's source-owned receiver, scoped to the original pressed answer. */
export function createAlgL06P031SourceFeedback() {
  let pending: Release | null = null;

  function ownsAnswer(runtime: Runtime, validatedDataSha256: string | null, button: DisplayObject): boolean {
    const main = isExactData(runtime, validatedDataSha256) ? exposedPrompt(runtime) : undefined;
    return !!main && runtime.isClickable(button) && ANSWERS.some(site => placed(runtime, main, site) === button);
  }

  function release(runtime: Runtime, validatedDataSha256: string | null, button: DisplayObject,
    releaseSource: () => void): void {
    if (pending || !ownsAnswer(runtime, validatedDataSha256, button) ||
        runtime.pressed !== button || runtime.focus !== button || !runtime.mouse.down) return;
    const main = exposedPrompt(runtime);
    if (!main || main.childByName('NMHBtn') !== null ||
        main.childByName('Mc_Right_Feed2') !== null || main.childByName('Mc_Right_Feed3') !== null) return;
    const sourceAnswer = ANSWERS.find(site => placed(runtime, main, site) === button);
    if (!sourceAnswer) return;
    const answers = ANSWERS.map(site => placed(runtime, main, site));
    if (!answers.every((item): item is ButtonObj => item instanceof ButtonObj && runtime.isClickable(item))) return;
    const cues = new Map<string, MovieClip>();
    for (const site of FEEDBACK) {
      const clip = placed(runtime, main, site);
      if (!(clip instanceof MovieClip) || clip.frame !== 1 || clip.playing) return;
      cues.set(site.name, clip);
    }
    pending = {runtime, main, button, sourceAnswer, answers, cues, tick: runtime.tickCount, locked: false, drew: false};
    try {
      releaseSource();
    } finally {
      pending = null;
    }
  }

  // Undefined leaves unrelated host calls on the existing bridge. An exact
  // P031 call without an eligible release is consumed without an outcome.
  function handle(runtime: Runtime, validatedDataSha256: string | null, call: HostCall) {
    if ((call.kind !== DISABLE && call.kind !== RIGHT && call.kind !== WRONG) ||
        !isExactData(runtime, validatedDataSha256)) return undefined;
    const scope = pending;
    if (!scope || scope.runtime !== runtime || exposedPrompt(runtime) !== scope.main ||
        call.args.length !== 0 || call.tick !== scope.tick || runtime.tickCount !== scope.tick ||
        runtime.focus !== scope.button || runtime.pressed !== null || runtime.mouse.down) return null;

    if (call.kind === DISABLE) {
      if (scope.locked) return null;
      // Only five targets are mounted by P031's authored AnsBtn1–25 loop.
      for (const answer of scope.answers) {
        answer.set('enabled', false);
        answer.set('_visible', false);
      }
      runtime.shell.set('i', 26);
      scope.locked = true;
      return {status: 'answers-locked' as const};
    }

    const correct = call.kind === RIGHT;
    if (!scope.locked || scope.drew || correct !== scope.sourceAnswer.right) return null;
    scope.drew = true;
    const cardinality = correct ? 4 : 3;
    const selection = selectHostFeedback(correct ? 'right' : 'wrong', Math.floor(runtime.random() * cardinality));
    runtime.shell.set('intMc_Name', selection.branchIndex);
    const clip = scope.cues.get(selection.instanceName);
    if (clip) {
      clip.set('_visible', true);
      clip.gotoCmd(2, true);
      clip.set('_x', 5);
    }
    runtime.callMethod(runtime.Global.get('gSound'), 'setVolume', [runtime.Global.get('VolLevel')], null);
    return {status: clip ? 'target-started' as const : 'authored-target-absent' as const, selection};
  }

  return {ownsAnswer, release, handle};
}

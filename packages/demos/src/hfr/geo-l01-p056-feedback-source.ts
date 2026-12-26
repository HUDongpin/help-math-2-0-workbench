import {ButtonObj, MovieClip, type DisplayObject, type Runtime} from './display';
import type {HostCall} from './types';
import type {LessonHostRequest} from '../lesson-host-contract';
import {selectHostFeedback, type HostFeedbackKind} from '../g678-advanced-manual/host-feedback-selector';

const PAGE = 'shared-geo001-l01-p056';
const SOURCE = 'cbba5cce96d21bf1e5185ea79da6b3bac8083bdb1b28d077ed7721f8c8d22655';
const DATA = 'e9d694b738d32a86025ea9f2125e3fa05c46508e1beccef6b277f96bc2c1da38';
const WRONG_PAYLOAD = 'There are more months than this.';
const DISABLE = 'shell.disableQuizButton';
const ENABLE = 'shell.enableQuizButton';
const RIGHT = 'shell.showRightFeed';
const WRONG = 'shell.showWrongFeed';
const placements = [
  {depth: 104, id: 209, name: 'AnsBtn1', matrix: [1.30304, 0.0047, 0, 1, 4235, 768]},
  {depth: 106, id: 209, name: 'AnsBtn2', matrix: [1.45059, 0.00523, 0, 1, 4417, 1653]},
  {depth: 108, id: 209, name: 'AnsBtn3', matrix: [1.75276, 0.00632, 0, 1, 4789, 2550]},
  {depth: 110, id: 210, name: 'AnsBtn4', matrix: [1.82866, 0.00659, 0, 1, 4882, 3438]},
] as const;
const helpButton = {id: 13, depth: 209, name: 'NMHBtn', matrix: [1, 0, 0, 1, 5606, -3691]} as const;
const cues = [
  {id: 36, depth: 112, name: 'Mc_Wrong_Feed1', tail: 29, x: -224, y: -302},
  {id: 48, depth: 118, name: 'Mc_Wrong_Feed2', tail: 28, x: -224, y: -116},
  {id: 76, depth: 128, name: 'Mc_Wrong_Feed3', tail: 28, x: -218, y: -606},
  {id: 151, depth: 158, name: 'Mc_Right_Feed1', tail: 25, x: -325, y: -1347},
  {id: 165, depth: 170, name: 'Mc_Right_Feed2', tail: 32, x: -230, y: -620},
  {id: 93, depth: 137, name: 'Mc_Right_Feed3', tail: 28, x: -463, y: -413},
  {id: 119, depth: 147, name: 'Mc_Right_Feed4', tail: 31, x: 175, y: -827},
] as const;
type Cue = typeof cues[number];
type Controls = {answers: ButtonObj[]; help: ButtonObj};
const mounted = new WeakSet<Runtime>();

export function hasGeoL01P056FeedbackSource(id: string, sha: string): boolean {
  return id === PAGE && sha === SOURCE;
}

function matrix(object: DisplayObject, look: readonly number[], moved = false): boolean {
  const {a,b,c,d,tx,ty} = object.m;
  return a === look[0] && b === look[1] && c === look[2] && d === look[3] &&
    (tx === look[4] || moved && tx === 100) && ty === look[5];
}

function currentMain(rt: Runtime): MovieClip | null {
  const root = rt.page_, main = root?.children.get(4);
  if (!mounted.has(rt) || !root || root.removed || root.rt !== rt || root.def !== rt.page.root ||
      root.parentClip !== rt.shell || rt.shell.children.get(1) !== root || root.frame !== 6 || root.playing) return null;
  return main instanceof MovieClip && !main.removed && main.rt === rt && main.parentClip === root &&
    main.charId === 232 && main.name === 'animation' && main.def === rt.page.dictionary[232] &&
    main.ratio === 5 && main.totalFrames === 820 && matrix(main, [1,0,0,1,8247,5858]) ? main : null;
}

function globalValue(rt: Runtime, field: string): unknown {
  const own = rt.Global.props.get(rt.Global.k(field));
  return own && !own.getter ? own.v : undefined;
}

function question(rt: Runtime): MovieClip | null {
  const main = currentMain(rt);
  return main?.frame === 800 && !main.playing && globalValue(rt, 'quizSection') === true ? main : null;
}

export function geoL01P056AnswerQuizBlocksShellContinue(rt: Runtime): boolean {
  return question(rt) !== null;
}

function button(main: MovieClip, spec: {id: number; depth: number; name: string; matrix: readonly number[]}): ButtonObj | null {
  const value = main.children.get(spec.depth);
  return value instanceof ButtonObj && !value.removed && value.rt === main.rt && value.parentClip === main &&
    value.charId === spec.id && value.name === spec.name && main.childByName(spec.name) === value &&
    value.def === main.rtx.page.dictionary[spec.id] && value.ratio === 799 && matrix(value,spec.matrix) ? value : null;
}

function controls(main: MovieClip): Controls | null {
  const answers = placements.map(spec => button(main,spec)), help = button(main,helpButton);
  return help && answers.every((answer): answer is ButtonObj => answer !== null) ? {answers,help} : null;
}

function availability(current: Controls, enabled: boolean): void {
  for (const answer of current.answers) {
    answer.set('enabled', enabled);
    answer.set('_visible', enabled);
  }
  current.help.set('enabled', enabled);
}

function namedCue(main: MovieClip, spec: Cue): MovieClip | null {
  const clip = main.children.get(spec.depth);
  return clip instanceof MovieClip && !clip.removed && clip.rt === main.rt && clip.parentClip === main &&
    clip.charId === spec.id && clip.name === spec.name && main.childByName(spec.name) === clip &&
    clip.def === main.rtx.page.dictionary[spec.id] && clip.totalFrames === spec.tail &&
    matrix(clip, [1,0,0,1,spec.x,spec.y], true) ? clip : null;
}

export function createGeoL01P056SourceFeedback() {
  let runtime: Runtime | null = null;
  let release: {main: MovieClip; actor: ButtonObj; controls: Controls; tick: number; tries: number; locked: boolean} | null = null;
  let active: {main: MovieClip; clip: MovieClip; spec: Cue; kind: HostFeedbackKind} | null = null;

  function dispose(): void {
    if (runtime) mounted.delete(runtime);
    runtime = null;
    release = null;
    active = null;
  }

  function bind(rt: Runtime, dataSha: string): boolean {
    dispose();
    const page = rt.page;
    if (dataSha !== DATA || !hasGeoL01P056FeedbackSource(page.placement.animationId,page.source.sha256) ||
        page.source.swfVersion !== 6 || page.source.bytes !== 421007 || page.root.frameCount !== 10 ||
        page.root.labels.begin !== 6 || page.stage.width !== 800 || page.stage.height !== 600 || page.stage.fps !== 12) return false;
    runtime = rt;
    mounted.add(rt);
    return true;
  }

  function ownsAnswer(rt: Runtime, actor: DisplayObject, point: readonly [number, number]): boolean {
    const main = rt === runtime && question(rt);
    return !!main && !active && actor instanceof ButtonObj && controls(main)?.answers.includes(actor) === true &&
      rt.isClickable(actor) && rt.topClickableAt(...point) === actor;
  }

  function releaseAnswer(rt: Runtime, actor: DisplayObject, point: readonly [number, number], invoke: () => void): boolean {
    if (release || !(actor instanceof ButtonObj) || rt.pressed !== actor || rt.focus !== actor || !rt.mouse.down ||
        !ownsAnswer(rt,actor,point)) return false;
    const main = question(rt), exact = main && controls(main), tries = globalValue(rt,'quizTryCount');
    if (!main || !exact || (tries !== 0 && tries !== 1)) return false;
    release = {main,actor,controls:exact,tick:rt.tickCount,tries,locked:false};
    try { invoke(); } finally { release = null; }
    return true;
  }

  function handle(rt: Runtime, call: HostCall): LessonHostRequest | null | undefined {
    if (rt !== runtime || (call.kind !== DISABLE && call.kind !== ENABLE && call.kind !== RIGHT && call.kind !== WRONG)) return undefined;
    if (call.args.length !== 0 || call.tick !== rt.tickCount) return null;
    const main = question(rt);
    if (!main) return null;
    if (active && active.main === main && (call.kind === (active.kind === 'wrong' ? ENABLE : DISABLE)) &&
        namedCue(main,active.spec) === active.clip && active.clip.frame === active.spec.tail && !active.clip.playing) {
      const exact = controls(main);
      if (exact) availability(exact,call.kind === ENABLE);
      return null;
    }
    const pending = release;
    if (!pending || pending.main !== main || pending.tick !== call.tick || active || rt.focus !== pending.actor ||
        rt.pressed !== null || rt.mouse.down || globalValue(rt,'quizTryCount') !== pending.tries) return null;
    const kind = pending.actor.charId === 210 ? 'right' : 'wrong';
    if (kind === 'wrong' && globalValue(rt,'WrongFeed') !== WRONG_PAYLOAD) return null;
    if (call.kind === DISABLE && !pending.locked) {
      if (!cues.every(spec => {
        const clip = namedCue(main,spec);
        return clip?.frame === 1 && !clip.playing;
      })) return null;
      availability(pending.controls,false);
      pending.locked = true;
      return null;
    }
    if (!pending.locked || call.kind !== (kind === 'right' ? RIGHT : WRONG)) return null;
    const choice = selectHostFeedback(kind, Math.floor(rt.random() * (kind === 'right' ? 4 : 3)));
    const spec = cues.find(candidate => candidate.name === choice.instanceName), clip = spec && namedCue(main,spec);
    if (!spec || !clip || clip.frame !== 1 || clip.playing) return null;
    active = {main,clip,spec,kind};
    rt.shell.set('intMc_Name', choice.branchIndex);
    clip.set('_visible',true);
    clip.gotoCmd(2,true);
    clip.set('_x',5);
    rt.callMethod(rt.Global.get('gSound'), 'setVolume', [rt.Global.get('VolLevel')], null);
    return {type:'record-practice-feedback',interactionId:PAGE,outcome:kind==='right'?'correct':'incorrect',
      branchIndex:choice.branchIndex,branchCount:choice.cardinality};
  }

  function afterSourceUpdate(rt: Runtime): void {
    if (!active || rt !== runtime) return;
    const {main,clip,spec} = active;
    if (currentMain(rt) !== main || namedCue(main,spec) !== clip || (clip.frame === 1 && !clip.playing)) active = null;
  }

  return {bind,ownsAnswer,releaseAnswer,handle,afterSourceUpdate,dispose};
}

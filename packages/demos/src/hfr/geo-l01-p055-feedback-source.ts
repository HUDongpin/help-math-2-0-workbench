import {ButtonObj, MovieClip, type DisplayObject, type Runtime} from './display';
import type {HostCall} from './types';
import type {LessonHostRequest} from '../lesson-host-contract';
import {selectHostFeedback, type HostFeedbackKind} from '../g678-advanced-manual/host-feedback-selector';

const PAGE = 'shared-geo001-l01-p055';
const SOURCE = '21bd35b046954a2867f7d68e05aaf853998cccf63ffceba0204a1c5338613539';
const DATA = '397b2751c60ed744275f3f0b03b91b3ae0afbbe57d258ea0a537af476c389d58';
const WRONG_PAYLOAD = 'There are more months than this.';
const DISABLE = 'shell.disableQuizButton';
const ENABLE = 'shell.enableQuizButton';
const RIGHT = 'shell.showRightFeed';
const WRONG = 'shell.showWrongFeed';
const placements = [
  {id: 194, depth: 153, name: 'AnsBtn1', matrix: [0.82147,0,0,1,4546,2389]},
  {id: 195, depth: 155, name: 'AnsBtn2', matrix: [0.69038,0,0,1,4385,1295]},
  {id: 196, depth: 157, name: 'AnsBtn3', matrix: [0.67839,0.00244,0,0.89276,4368,114]},
  {id: 195, depth: 159, name: 'AnsBtn4', matrix: [0.83984,0,0,1,4570,3431]},
] as const;
const helpButton = {id: 13, depth: 210, name: 'NMHBtn', matrix: [1,0,0,1,5606,-3691]} as const;
const cues = [
  {id: 38, depth: 84, name: 'Mc_Wrong_Feed1', tail: 31, matrix: [1,0,0,1,-216,-1477]},
  {id: 49, depth: 95, name: 'Mc_Wrong_Feed2', tail: 29, matrix: [1.0441,0,0,1.0441,-221,-661]},
  {id: 60, depth: 107, name: 'Mc_Wrong_Feed3', tail: 28, matrix: [1,0,0,1,-216,-409]},
  {id: 118, depth: 127, name: 'Mc_Right_Feed1', tail: 25, matrix: [1,0,0,1,-216,-1600]},
  {id: 159, depth: 148, name: 'Mc_Right_Feed2', tail: 27, matrix: [1,0,0,1,-224,-449]},
  {id: 86, depth: 116, name: 'Mc_Right_Feed3', tail: 31, matrix: [1,0,0,1,-226,191]},
  {id: 151, depth: 139, name: 'Mc_Right_Feed4', tail: 27, matrix: [1,0,0,1,-216,391]},
] as const;
type Cue = typeof cues[number];
type Controls = {answers: ButtonObj[]; help: ButtonObj};
type PendingRelease = {main: MovieClip; actor: ButtonObj; controls: Controls; kind: HostFeedbackKind; tick: number; tries: number; locked: boolean};
type ActiveCue = {main: MovieClip; clip: MovieClip; spec: Cue; kind: HostFeedbackKind};

export function hasGeoL01P055FeedbackSource(id: string, sha: string): boolean {
  return id === PAGE && sha === SOURCE;
}

function matchesMatrix(object: DisplayObject, matrix: readonly number[], movedByShell = false): boolean {
  const {a,b,c,d,tx,ty} = object.m;
  return a === matrix[0] && b === matrix[1] && c === matrix[2] && d === matrix[3] &&
    (tx === matrix[4] || movedByShell && tx === 100) && ty === matrix[5];
}

function ownedBoard(runtime: Runtime): MovieClip | null {
  const root = runtime.page_, main = root?.children.get(4);
  if (!root || root.removed || root.rt !== runtime || root.parentClip !== runtime.shell ||
      runtime.shell.children.get(1) !== root || root.def !== runtime.page.root || root.frame !== 6 || root.playing) return null;
  return main instanceof MovieClip && !main.removed && main.ancestorsVisible() && main.rt === runtime && main.parentClip === root &&
    main.charId === 237 && main.name === 'animation' && main.def === runtime.page.dictionary[237] && main.ratio === 5 &&
    main.totalFrames === 806 && matchesMatrix(main,[1,0,0,1,8247,5658]) ? main : null;
}

function globalValue(runtime: Runtime, field: string): unknown {
  const property = runtime.Global.props.get(runtime.Global.k(field));
  return property && !property.getter ? property.v : undefined;
}

function question(runtime: Runtime): MovieClip | null {
  const main = ownedBoard(runtime);
  return main?.frame === 789 && !main.playing && globalValue(runtime,'quizSection') === true ? main : null;
}

function button(main: MovieClip, spec: {id: number; depth: number; name: string; matrix: readonly number[]}): ButtonObj | null {
  const actor = main.children.get(spec.depth);
  return actor instanceof ButtonObj && !actor.removed && actor.rt === main.rt && actor.parentClip === main &&
    actor.charId === spec.id && actor.name === spec.name && main.childByName(spec.name) === actor &&
    actor.def === main.rtx.page.dictionary[spec.id] && actor.ratio === 788 && matchesMatrix(actor,spec.matrix) ? actor : null;
}

function controls(main: MovieClip): Controls | null {
  const answers = placements.map(spec=>button(main,spec)), help = button(main,helpButton);
  return help && answers.every(answer=>answer!==null) ? {answers,help} : null;
}

function availability(current: Controls, enabled: boolean): void {
  for (const answer of current.answers) {
    answer.set('enabled',enabled);
    answer.set('_visible',enabled);
  }
  current.help.set('enabled',enabled);
}

function namedCue(main: MovieClip, spec: Cue): MovieClip | null {
  const clip = main.children.get(spec.depth);
  return clip instanceof MovieClip && !clip.removed && clip.rt === main.rt && clip.parentClip === main &&
    clip.charId === spec.id && clip.name === spec.name && main.childByName(spec.name) === clip &&
    clip.def === main.rtx.page.dictionary[spec.id] && clip.totalFrames === spec.tail && matchesMatrix(clip,spec.matrix,true) ? clip : null;
}

export function createGeoL01P055SourceFeedback() {
  let runtime: Runtime | null = null;
  let pending: PendingRelease | null = null;
  let active: ActiveCue | null = null;

  function dispose(): void {
    runtime = null;
    pending = null;
    active = null;
  }

  function bind(candidate: Runtime, dataSha: string): boolean {
    dispose();
    const page = candidate.page;
    if (dataSha !== DATA || !hasGeoL01P055FeedbackSource(page.placement.animationId,page.source.sha256) ||
        page.source.swfVersion !== 6 || page.source.bytes !== 649071 || page.root.frameCount !== 10 ||
        page.root.labels.begin !== 6 || page.stage.width !== 800 || page.stage.height !== 600 || page.stage.fps !== 12) return false;
    runtime = candidate;
    return true;
  }

  function ownsAnswer(candidate: Runtime, actor: DisplayObject, point: readonly [number, number]): boolean {
    const main = candidate === runtime && question(candidate);
    const exact = main && controls(main);
    const tries = globalValue(candidate,'quizTryCount');
    return !!exact && !active && (tries === 0 || tries === 1) &&
      exact.answers.some(answer=>answer === actor) &&
      candidate.isClickable(actor) && candidate.topClickableAt(...point) === actor;
  }

  function releaseAnswer(candidate: Runtime, actor: DisplayObject, point: readonly [number, number], invoke: () => void): boolean {
    if (pending || !(actor instanceof ButtonObj) || candidate.pressed !== actor || candidate.focus !== actor || !candidate.mouse.down ||
        !ownsAnswer(candidate,actor,point)) return false;
    const main = question(candidate), exact = main && controls(main), tries = globalValue(candidate,'quizTryCount');
    if (!main || !exact || (tries !== 0 && tries !== 1) || exact.help.get('enabled') === false ||
        exact.answers.some(answer=>answer.get('enabled') === false || !answer.ancestorsVisible())) return false;
    const release: PendingRelease = {main,actor,controls:exact,kind:actor === exact.answers[2] ? 'right' : 'wrong',
      tick:candidate.tickCount,tries,locked:false};
    pending = release;
    try { invoke(); }
    finally {
      pending = null;
      if (release.locked && !active && question(candidate) === main) availability(exact,true);
    }
    return true;
  }

  function handle(candidate: Runtime, call: HostCall): LessonHostRequest | null | undefined {
    if (candidate !== runtime || call.args.length !== 0 || call.tick !== candidate.tickCount) return undefined;
    const main = question(candidate);
    if (!main) return undefined;
    if (active && active.main === main && call.kind === (active.kind === 'wrong' ? ENABLE : DISABLE) &&
        namedCue(main,active.spec) === active.clip && active.clip.frame === active.spec.tail && !active.clip.playing) {
      const exact = controls(main);
      if (exact) availability(exact,call.kind === ENABLE);
      return null;
    }
    const release = pending;
    if (!release || (call.kind !== DISABLE && call.kind !== (release.kind === 'right' ? RIGHT : WRONG))) return undefined;
    if (release.main !== main || release.tick !== call.tick || active || candidate.focus !== release.actor ||
        candidate.pressed !== null || candidate.mouse.down || globalValue(candidate,'quizTryCount') !== release.tries) return null;
    // #194 leaves WrongFeed untouched. Both #195 placements set the authored payload.
    if (release.kind === 'wrong' && release.actor !== release.controls.answers[0] &&
        globalValue(candidate,'WrongFeed') !== WRONG_PAYLOAD) return null;
    if (call.kind === DISABLE && !release.locked) {
      if (!cues.every(spec=>{
        const cue = namedCue(main,spec);
        return cue?.frame === 1 && !cue.playing;
      })) return null;
      availability(release.controls,false);
      release.locked = true;
      return null;
    }
    if (!release.locked || call.kind === DISABLE) return null;
    const choice = selectHostFeedback(release.kind,Math.floor(candidate.random()*(release.kind === 'right' ? 4 : 3)));
    const spec = cues.find(item=>item.name === choice.instanceName), clip = spec && namedCue(main,spec);
    if (!spec || !clip || clip.frame !== 1 || clip.playing) return null;
    active = {main,clip,spec,kind:release.kind};
    candidate.shell.set('intMc_Name',choice.branchIndex);
    clip.set('_visible',true);
    clip.gotoCmd(2,true);
    clip.set('_x',5);
    candidate.callMethod(candidate.Global.get('gSound'),'setVolume',[candidate.Global.get('VolLevel')],null);
    return {type:'record-practice-feedback',interactionId:PAGE,outcome:release.kind === 'right' ? 'correct' : 'incorrect',
      branchIndex:choice.branchIndex,branchCount:choice.cardinality};
  }

  function afterSourceUpdate(candidate: Runtime): void {
    if (!active || candidate !== runtime) return;
    const {main,clip,spec} = active;
    if (ownedBoard(candidate) !== main || namedCue(main,spec) !== clip || (clip.frame === 1 && !clip.playing)) active = null;
  }

  return {bind,ownsAnswer,releaseAnswer,handle,afterSourceUpdate,dispose};
}

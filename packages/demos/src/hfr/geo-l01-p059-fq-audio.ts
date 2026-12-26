import type { AudioEngine } from './audio';
import { ButtonObj, MovieClip, type DisplayObject, type Runtime } from './display';
import type { HfrPageMeta, HostCall } from './types';
import {reviewedQuizPage, type ReviewedPage} from './math-review-pages';
import {quizCopy} from './math-quiz-copy';

const ID = 'shared-geo001-l01-p059';
const SOURCE = '833a00563f60436958139b862e9966d1a84cb1121865adf8b722ba5a3efc54ce';
const DATA = 'ff1110a89cd212ec86a6ad7788463685a9f32da2478b7916d289d0f4f1155d7a';
const BASE = `/flash-assets/g678-local/${ID}/hfr/`;
const QUESTION = 'shell.doPlayFQQuestionAudio';
const ANSWER = 'shell.doPlayFQAnswerAudio';
const SPEAKERS = [
  { name: 'Mc_Quiz_Audio', depth: 200, suffix: '' },
  { name: 'Mc_Quiz_Audio_1', depth: 160, suffix: 'a' },
  { name: 'Mc_Quiz_Audio_2', depth: 170, suffix: 'b' },
  { name: 'Mc_Quiz_Audio_3', depth: 180, suffix: 'c' },
  { name: 'Mc_Quiz_Audio_4', depth: 190, suffix: 'd' },
] as const;
const BUTTONS = [
  { name: 'Btn_ENG', depth: 6, id: 59, language: 'EN', bank: 'ea' },
  { name: 'Btn_SP', depth: 2, id: 53, language: 'SP', bank: 'sa' },
] as const;

interface Owner {
  readonly audio: AudioEngine;
  readonly isCurrent: () => boolean;
  readonly canStart: () => boolean;
  readonly redraw: () => void;
}

function sourceIndicators(runtime: Runtime, quiz: MovieClip) {
  return SPEAKERS.map(spec => {
    const speaker = quiz.children.get(spec.depth);
    if (!(speaker instanceof MovieClip) || speaker.parentClip !== quiz || speaker.removed ||
        speaker.charId !== 68 || speaker.name !== spec.name || speaker.def !== runtime.page.dictionary[68]) return null;
    const indicator = speaker.children.get(9);
    if (!(indicator instanceof MovieClip) || indicator.parentClip !== speaker || indicator.removed ||
        indicator.charId !== 67 || indicator.name !== 'Mc_PlayPause_Audio' ||
        indicator.def !== runtime.page.dictionary[67]) return null;
    return {spec, speaker, indicator};
  });
}

function geoSelection(runtime: Runtime, button: DisplayObject, point?: readonly [number, number]) {
  const root = runtime.page_;
  const quiz = root.children.get(4);
  if (root.def !== runtime.page.root || root.frame !== 6 || !(quiz instanceof MovieClip) ||
      quiz.parentClip !== root || quiz.removed || quiz.name !== 'animation' || quiz.charId !== 903 ||
      quiz.def !== runtime.page.dictionary[903] || quiz.frame < 2 || quiz.frame > 27 ||
      !(button instanceof ButtonObj) || button.removed || !button.ancestorsVisible() ||
      (point && runtime.topClickableAt(...point) !== button)) return null;
  const language = BUTTONS.find(b => button.charId === b.id && button.depth === b.depth && button.name === b.name);
  if (!language || button.def !== runtime.page.dictionary[language.id]) return null;
  const indicators = sourceIndicators(runtime, quiz);
  const selected = indicators.find(slot => slot?.speaker === button.parentClip && slot.speaker.children.get(language.depth) === button);
  if (!selected || indicators.some(slot => !slot)) return null;
  const {spec, speaker, indicator} = selected;
  return {runtime, quiz, frame: quiz.frame, button, speaker, indicator, indicators, language: language.language,
    resource: `media/fq-${language.bank}-q${quiz.frame - 1}${spec.suffix}.mp3`,
    kind: spec.suffix ? ANSWER : QUESTION, path: `_level0.animation_mc.animation.${spec.name}`};
}

type Selection = Omit<NonNullable<ReturnType<typeof geoSelection>>, 'indicators'> & {
  indicators: readonly ({indicator: MovieClip} | null)[];
};

// The other FQ pages reuse the same controls at different depths and with
// different dictionary IDs. Match the actual children of the locked page.
function reviewedSelection(page: ReviewedPage, runtime: Runtime, button: DisplayObject,
  point?: readonly [number, number]): Selection | null {
  const root = runtime.page_, quiz = root.childByName('animation');
  if (!page.quiz || !(quiz instanceof MovieClip) || quiz.charId !== page.sprite ||
      quiz.parentClip !== root || quiz.removed || quiz.def !== runtime.page.dictionary[page.sprite] ||
      !(button instanceof ButtonObj) || button.removed || !button.ancestorsVisible() ||
      (point && runtime.topClickableAt(...point) !== button)) return null;
  const q = quiz.frame - quiz.def.labels.Q1 + 1;
  if (quiz.def.labels['Q' + q] !== quiz.frame) return null;
  const speaker = button.parentClip;
  const spec = SPEAKERS.find(s => speaker?.name === s.name);
  const language = BUTTONS.find(b => button.depth === b.depth && button.name === b.name);
  if (!speaker || !spec || !language || speaker.parentClip !== quiz || speaker.removed ||
      quiz.childByName(spec.name) !== speaker || speaker.children.get(language.depth) !== button ||
      button.def !== runtime.page.dictionary[button.charId]) return null;
  const indicator = speaker.children.get(9);
  if (!(indicator instanceof MovieClip) || indicator.removed || indicator.name !== 'Mc_PlayPause_Audio' ||
      indicator.parentClip !== speaker || indicator.def !== runtime.page.dictionary[indicator.charId]) return null;
  const resource = quizCopy(page.quiz, q)
    ? `media/math-q${q}-${language.language === 'EN' ? 'en' : 'es'}${spec.suffix ? '-' + spec.suffix : ''}.mp3`
    : `media/fq-${language.bank}-q${q}${spec.suffix}.mp3`;
  return {runtime, quiz, frame: quiz.frame, button, speaker, indicator, indicators: [{indicator}],
    language: language.language, resource,
    kind: spec.suffix ? ANSWER : QUESTION, path: '_level0.animation_mc.animation.' + spec.name};
}
type Track = {selection: Selection; owner: Owner; controller: AbortController; buffer?: AudioBuffer;
  node?: AudioBufferSourceNode; ended?: () => void};

function sameSelection(a: Selection, b: Selection | null): boolean {
  return b !== null && a.quiz === b.quiz && a.frame === b.frame && a.speaker === b.speaker &&
    a.indicator === b.indicator && a.resource === b.resource;
}

/** The exact legacy FQ receiver for the registered GEO L1 terminal quiz. */
export function createGeoL01P059QuizAudio(meta: Pick<HfrPageMeta, 'key' | 'sourceSha256' | 'dataUrl'>) {
  if (meta.key !== ID || meta.sourceSha256 !== SOURCE || meta.dataUrl !== `${BASE}${ID}.data.json`) return null;
  return createQuizAudio(meta, DATA, BASE, geoSelection);
}

export function createReviewedQuizAudio(meta: Pick<HfrPageMeta, 'key' | 'sourceSha256' | 'dataUrl'>) {
  const page = reviewedQuizPage(meta.key, meta.sourceSha256);
  const base = '/flash-assets/g678-local/' + meta.key + '/hfr/';
  if (!page || meta.dataUrl !== base + meta.key + '.data.json') return null;
  return createQuizAudio(meta, page.data, base, (rt, button, point) => {
    // GEO001 L1 has source readings for its unchanged questions. Only the
    // corrected items in the compiled local profile use the bilingual edits.
    if (meta.key === ID) {
      const quiz = rt.page_.childByName('animation');
      if (!(quiz instanceof MovieClip) || !quizCopy('G1', quiz.frame-1)) return geoSelection(rt, button, point);
    }
    return reviewedSelection(page, rt, button, point);
  });
}

function createQuizAudio(meta: Pick<HfrPageMeta, 'key' | 'sourceSha256'>, digest: string, base: string,
  selection: (runtime: Runtime, button: DisplayObject, point?: readonly [number, number]) => Selection | null) {
  let active: Track | null = null;
  let pending: {selection: Selection; tick: number; calls: number; matched: boolean} | null = null;

  function stop(track: Track, redraw = true) {
    if (active !== track) return;
    active = null;
    track.controller.abort();
    const {audio, isCurrent} = track.owner;
    const {indicator, speaker, resource} = track.selection;
    if (track.node && track.ended) track.node.removeEventListener('ended', track.ended);
    if (track.node && audio.events.get(resource)?.includes(track.node)) audio.playEvent(resource, {stop: true});
    if (track.buffer && audio.buffers.get(resource) === track.buffer) audio.buffers.delete(resource);
    if (isCurrent() && !indicator.removed && speaker.children.get(9) === indicator && indicator.frame === 2) {
      indicator.gotoCmd(1, false);
      if (redraw) track.owner.redraw();
    }
  }

  const ownsPage = (runtime: Runtime, data: string | null) =>
    data === digest && runtime.page.placement.animationId === meta.key && runtime.page.source.sha256 === meta.sourceSha256;
  function trackIsCurrent(track: Track) {
    return active === track && track.owner.isCurrent() &&
      sameSelection(track.selection, selection(track.selection.runtime, track.selection.button));
  }

  async function play(track: Track) {
    const {audio, canStart, redraw} = track.owner;
    const {resource, indicator} = track.selection;
    try {
      // Invoke resume during the trusted release. The existing engine owns the
      // source context, volume, narration gate and global Pause/Resume state.
      const resumed = audio.resume();
      // The engine reports state changes through the renderer; a newer owner or
      // a later quiz release invalidates this load even if decode already began.
      void resumed.catch(() => undefined);
      const response = await fetch(base + resource, {signal: track.controller.signal, redirect: 'error', cache: 'no-store'});
      if (!response.ok || response.headers.get('content-type') !== 'audio/mpeg') throw Error('Quiz audio unavailable');
      const bytes = await response.arrayBuffer();
      if (!trackIsCurrent(track) || !canStart()) {stop(track); return;}
      const buffer = await audio.ctx.decodeAudioData(bytes);
      await resumed;
      if (!trackIsCurrent(track) || !canStart() || audio.ctx.state !== 'running') {stop(track); return;}
      track.buffer = buffer;
      audio.buffers.set(resource, buffer);
      audio.playEvent(resource, {noMultiple: true});
      track.node = audio.events.get(resource)?.[0];
      if (!track.node) {stop(track); return;}
      track.ended = () => stop(track);
      track.node.addEventListener('ended', track.ended, {once: true});
      indicator.gotoCmd(2, false);
      redraw();
    } catch {
      stop(track);
    }
  }

  return {
    ownsButton(runtime: Runtime, data: string | null, button: DisplayObject, point: readonly [number, number]) {
      return ownsPage(runtime, data) && selection(runtime, button, point) !== null;
    },
    release(runtime: Runtime, data: string | null, button: DisplayObject, point: readonly [number, number], owner: Owner, release: () => void) {
      const selected = ownsPage(runtime, data) ? selection(runtime, button, point) : null;
      if (!selected || !owner.canStart() || pending) {release(); return;}
      const transaction = {selection: selected, tick: runtime.tickCount, calls: 0, matched: false};
      pending = transaction;
      try {release();} finally {pending = null;}
      if (transaction.calls !== 1 || !transaction.matched || !owner.canStart() || runtime.tickCount !== transaction.tick ||
          !sameSelection(selected, selection(runtime, button, point))) return;
      const previous = active;
      // The authored same-control stop requires its own f2 indicator and the
      // same requested language. Switching languages starts the newly selected file.
      const toggleOff = previous !== null && previous.selection.indicator === selected.indicator &&
        previous.selection.language === selected.language && selected.indicator.frame === 2;
      if (previous) stop(previous, false);
      for (const slot of selected.indicators) slot?.indicator.gotoCmd(1, false);
      owner.redraw();
      if (toggleOff) return;
      const track: Track = {selection: selected, owner, controller: new AbortController()};
      active = track;
      void play(track);
    },
    handle(runtime: Runtime, call: HostCall): boolean {
      if (call.kind !== QUESTION && call.kind !== ANSWER) return false;
      const transaction = pending;
      if (transaction) {
        const selected = transaction.selection;
        transaction.calls++;
        transaction.matched = runtime === selected.runtime && call.tick === transaction.tick && call.kind === selected.kind &&
          call.args.length === 2 && call.args[0] === selected.path && call.args[1] === selected.language;
      }
      return true;
    },
    sync() {
      const track = active;
      if (track && (!trackIsCurrent(track) || (track.node && !track.owner.audio.events.get(track.selection.resource)?.includes(track.node)))) {
        stop(track);
      }
    },
    dispose() {
      pending = null;
      if (active) stop(active, false);
    },
  };
}

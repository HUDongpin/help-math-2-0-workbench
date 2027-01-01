import {useEffect, useEffectEvent, useRef, useState, type RefObject} from 'react';
import {lessons, type LessonKey} from './content';

type Transport = 'playing' | 'paused' | 'ended' | 'blocked' | 'muted';

export function questionCues(lesson: LessonKey, index: number) {
  const step = lessons[lesson].steps[index];
  const prefix = 'q' + (index + 1);
  const answers = 'choices' in step
    ? step.choices.map((_, i) => prefix + '-choice' + (i + 1))
    : ['equation'];
  return [prefix + '-prompt', ...answers];
}

export function useNarration(audio: RefObject<HTMLAudioElement | null>, lesson: LessonKey, spanish: boolean) {
  const [state, setState] = useState<Transport>('ended');
  const [speaking, setSpeaking] = useState('');
  const generation = useRef(0);
  const queue = useRef<string[]>([]);
  const mode = useRef<Transport>('ended');

  function update(value: Transport) {
    mode.current = value;
    setState(value);
    if (value !== 'playing') setSpeaking('');
  }

  function pause() {
    if (mode.current !== 'playing') return;
    generation.current++;
    audio.current?.pause();
    update('paused');
  }

  function playQueue(es: boolean, resume = false) {
    const node = audio.current;
    const [cue, ...rest] = queue.current;
    if (!node || !cue) return;
    const token = ++generation.current;
    const language = es ? 'es' : 'en';
    const shared = cue.startsWith('model-') || cue.startsWith('score-') || cue === 'equation';
    const key = language + '-' + (shared ? '' : lesson + '-') + cue;
    const src = '/api/ccss-audio/' + key + '.mp3';
    if (!resume || node.getAttribute('src') !== src || node.error || node.ended) {
      node.pause();
      node.lang = language;
      node.dataset.cue = cue;
      node.src = src;
    }
    update('playing');
    const current = () => generation.current === token && audio.current === node;
    const failed = () => {
      if (current()) update('blocked');
    };
    node.onerror = () => {if (node.error) failed();};
    node.onended = () => {
      if (!current() || !node.ended) return;
      setSpeaking('');
      if (!rest.length) {
        update('ended');
        return;
      }
      queue.current = rest;
      playQueue(es);
    };
    // A delayed play promise from a previous answer must not highlight or
    // report an error on the newly displayed item.
    void node.play().then(() => {
      if (current() && !node.paused && !node.ended) setSpeaking(cue);
    }, failed);
  }

  function silence(cues: string[]) {
    generation.current++;
    const node = audio.current;
    node?.pause();
    if (node) {
      node.removeAttribute('src');
      delete node.dataset.cue;
      node.load();
    }
    setSpeaking('');
    queue.current = cues;
    if (mode.current !== 'muted' && mode.current !== 'paused') update('ended');
  }

  function start(cues: string[], options: {manual?: boolean; es?: boolean} = {}) {
    silence(cues);
    if (!options.manual && (mode.current === 'muted' || mode.current === 'paused')) return;
    if (document.hidden) {
      update('paused');
      return;
    }
    playQueue(options.es ?? spanish);
  }

  function intro() {
    start(['intro', 'directions', ...questionCues(lesson, 0)]);
  }

  function togglePlay() {
    if (mode.current === 'playing') pause();
    else playQueue(spanish, mode.current === 'paused');
  }

  function toggleMute() {
    if (mode.current === 'muted') playQueue(spanish);
    else {
      pause();
      update('muted');
    }
  }

  function switchLanguage() {
    start(queue.current, {es: !spanish});
  }

  const onOpen = useEffectEvent(intro);
  const onHide = useEffectEvent(pause);
  const invalidate = useEffectEvent(() => {generation.current++;});
  useEffect(() => {
    const node = audio.current!;
    const hide = () => onHide();
    const visibility = () => {if (document.hidden) hide();};
    window.addEventListener('pagehide', hide);
    document.addEventListener('visibilitychange', visibility);
    // Start after the dialog opens. Skip the discarded Strict Mode mount.
    const open = requestAnimationFrame(() => onOpen());
    return () => {
      cancelAnimationFrame(open);
      window.removeEventListener('pagehide', hide);
      document.removeEventListener('visibilitychange', visibility);
      invalidate();
      node.onended = null;
      node.onerror = null;
      node.pause();
      node.removeAttribute('src');
      node.load();
    };
  }, [audio, lesson]);
  return {state, speaking, start, intro, pause, silence, togglePlay, toggleMute, switchLanguage};
}

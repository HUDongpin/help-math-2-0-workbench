'use client';

import {useCallback, useMemo, useSyncExternalStore} from 'react';
import {
  emptyPilot, pilotStorageKey, pilotStoragePrefix, restorePilot,
  type PilotAction, type PilotData,
} from '@/lib/texas-pilot';
import {recordOnPath} from '@/lib/adaptive-path';
import {readSpanishSupport} from '@/lib/spanish-support';
import {MAX_TEXAS_ANSWERS, parseTexasAnswers, texasAnswer, texasAnswersKey} from '@/lib/texas-answers';
import {TEACHER_PREVIEW, viewedLearner} from '@/lib/texas-learners';

// One answer sheet and one answer record for each local pilot learner. Only
// made-up practice accounts sign in: no real identity, roster or LRS traffic.
const memory = new Map<string, string>();
const changed = 'helpmath-texas-progress';
function listen(notify: () => void) {
  window.addEventListener('storage', notify);
  window.addEventListener('pageshow', notify);
  window.addEventListener(changed, notify);
  return () => {
    window.removeEventListener('storage', notify);
    window.removeEventListener('pageshow', notify);
    window.removeEventListener(changed, notify);
  };
}
function readStore(store: 'sessionStorage'|'localStorage',key: string) {
  try {
    return window[store].getItem(key);
  } catch {
    return null;
  }
}
function load(key: string) {
  if (!key) return '';
  return memory.get(key) ?? readStore('sessionStorage',key) ?? readStore('localStorage',key) ?? '';
}
function save(entries: readonly (readonly [key: string, value: string])[]) {
  try {
    for (const [key,value] of entries) localStorage.setItem(key,value);
    for (const [key] of entries) {
      if (readStore('sessionStorage',key)!==null) sessionStorage.removeItem(key);
      memory.delete(key);
    }
  } catch {
    try {
      for (const [key,value] of entries) sessionStorage.setItem(key,value);
      for (const [key] of entries) memory.delete(key);
    } catch {
      for (const [key,value] of entries) memory.set(key,value);
    }
  }
}
// Each release keeps its own answer sheet. Read the last sheet on first
// use of a new release, copying only the compatible, versioned prefix.
const latestKey=(learner:string)=>pilotStoragePrefix(learner)+'latest';
function sheet(pilot:PilotData,learner:string) {
  const current=load(pilotStorageKey(pilot,learner));
  if (current) return current;
  const last=load(latestKey(learner));
  if (/^[a-f0-9]{64}$/.test(last)) return load(pilotStorageKey({...pilot,revision:last},learner));
  // Sheets that old were saved before anyone could sign in.
  if (pilot.legacyRevision && !learner) {
    const value=load('helpmath:texas-pilot:v1:'+pilot.legacyRevision);
    if (value) return JSON.stringify(restorePilot(pilot,value,true));
  }
  return '';
}
const onServer = () => null;
export function useTexasProgress(pilot: PilotData | null | undefined, locale: 'en' | 'es', learner: string) {
  const key = pilot ? pilotStorageKey(pilot,learner) : '';
  const raw = useSyncExternalStore(listen, () => pilot ? sheet(pilot,learner) : '', onServer);
  const progress = useMemo(() => pilot ? restorePilot(pilot, raw) : emptyPilot(), [pilot,raw]);
  const record = useCallback((action: PilotAction) => {
    if (!pilot) return;
    const prior = restorePilot(pilot, sheet(pilot,learner));
    const next = recordOnPath(pilot, prior, action);
    if (next === prior) return;
    save([[pilotStorageKey(pilot,learner),JSON.stringify(next)],[latestKey(learner),pilot.revision]]);
    const answer = learner === TEACHER_PREVIEW.id ? null : texasAnswer(pilot, next, action,
      {language: locale, spanishSupport: readSpanishSupport(), at: Date.now()});
    if (answer) {
      const log = texasAnswersKey(learner);
      save([[log,JSON.stringify([...parseTexasAnswers(load(log)),answer].slice(-MAX_TEXAS_ANSWERS))]]);
    }
    window.dispatchEvent(new Event(changed));
  }, [learner,locale,pilot]);
  const temporary=Boolean(raw && (memory.has(key) || readStore('sessionStorage',key)!==null));
  return {progress, record, ready: raw !== null, temporary};
}

/** The saved answer records for one learner, oldest first. */
export function useTexasAnswers(learner: string) {
  const raw = useSyncExternalStore(listen, () => load(texasAnswersKey(learner)), onServer);
  return useMemo(() => parseTexasAnswers(raw), [raw]);
}

const viewedKey='helpmath:texas-viewed-learner:v1';
/** The student a signed-in practice teacher has chosen, for this tab. */
export function useViewedLearner() {
  const learner = viewedLearner(useSyncExternalStore(listen, () => memory.get(viewedKey) ?? readStore('sessionStorage',viewedKey), onServer));
  const choose = useCallback((id: string) => {
    try {
      sessionStorage.setItem(viewedKey,id);
      memory.delete(viewedKey);
    } catch {
      memory.set(viewedKey,id);
    }
    window.dispatchEvent(new Event(changed));
  }, []);
  return {learner, choose};
}

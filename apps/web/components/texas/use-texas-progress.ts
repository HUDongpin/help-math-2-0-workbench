'use client';

import {useCallback, useMemo, useSyncExternalStore} from 'react';
import {
  emptyPilot, pilotStorageKey, restorePilot,
  type PilotAction, type PilotData,
} from '@/lib/texas-pilot';
import {recordOnPath} from '@/lib/adaptive-path';

// One local pilot learner per browser. No real identity, roster or LRS traffic.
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
// Each release keeps its own answer sheet. Read the last sheet on first
// use of a new release, copying only the compatible, versioned prefix.
const latestKey='helpmath:texas-pilot:v2:latest';
function sheet(pilot:PilotData,key:string) {
  const current=load(key);
  if (current) return current;
  const last=load(latestKey);
  if (/^[a-f0-9]{64}$/.test(last)) return load(pilotStorageKey({...pilot,revision:last}));
  if (pilot.legacyRevision) {
    const value=load('helpmath:texas-pilot:v1:'+pilot.legacyRevision);
    if (value) return JSON.stringify(restorePilot(pilot,value,true));
  }
  return '';
}
const onServer = () => null;
export function useTexasProgress(pilot?: PilotData | null) {
  const key = pilot ? pilotStorageKey(pilot) : '';
  const raw = useSyncExternalStore(listen, () => pilot ? sheet(pilot,key) : '', onServer);
  const progress = useMemo(() => pilot ? restorePilot(pilot, raw) : emptyPilot(), [pilot,raw]);
  const record = useCallback((action: PilotAction) => {
    if (!pilot) return;
    const prior = restorePilot(pilot, sheet(pilot,key));
    const next = recordOnPath(pilot, prior, action);
    if (next === prior) return;
    const encoded = JSON.stringify(next);
    try {
      localStorage.setItem(key, encoded);
      localStorage.setItem(latestKey,pilot.revision);
      for(const id of [key,latestKey]){
        if (readStore('sessionStorage',id)!==null) sessionStorage.removeItem(id);
        memory.delete(id);
      }
    } catch {
      try {
        sessionStorage.setItem(key, encoded);
        sessionStorage.setItem(latestKey,pilot.revision);
        memory.delete(latestKey);
        memory.delete(key);
      } catch {
        memory.set(key, encoded);
        memory.set(latestKey,pilot.revision);
      }
    }
    window.dispatchEvent(new Event(changed));
  }, [key,pilot]);
  const temporary=Boolean(raw && (memory.has(key) || readStore('sessionStorage',key)!==null));
  return {progress, record, ready: raw !== null, temporary};
}

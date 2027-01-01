'use client';

import {useSyncExternalStore} from 'react';

import {
  readSpanishSupport,
  readSpanishSupportOnServer,
  subscribeSpanishSupport,
} from '@/lib/spanish-support';

export function useSpanishSupport() {
  return useSyncExternalStore(
    subscribeSpanishSupport, readSpanishSupport, readSpanishSupportOnServer,
  );
}

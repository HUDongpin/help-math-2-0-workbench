'use client';

import {Maximize, Minimize} from 'lucide-react';
import {useSyncExternalStore} from 'react';

function listenForLanguageChange(refresh: () => void) {
  window.addEventListener('languagechange', refresh);
  return () => window.removeEventListener('languagechange', refresh);
}

export function TeachingFullscreenButton({active, toggle, spanish}: {
  active: boolean;
  toggle: () => void;
  spanish: boolean;
}) {
  // Localize this device control without changing the lesson or narration.
  const chinese = useSyncExternalStore(listenForLanguageChange,
    () => /^zh\b/i.test(navigator.language), () => false);
  const label = spanish
    ? (active ? 'Salir de pantalla completa' : 'Pantalla completa')
    : chinese ? (active ? '退出全屏' : '全屏教学')
    : (active ? 'Exit full screen' : 'Full screen');
  const Icon = active ? Minimize : Maximize;
  return (
    <button
      aria-label={label}
      className="lesson-shell2__fullscreen"
      data-responsive-focus-key="fullscreen"
      lang={spanish ? 'es' : chinese ? 'zh' : 'en'}
      onClick={toggle}
      title={label}
      type="button"
    >
      <Icon aria-hidden="true" size={22} />
    </button>
  );
}

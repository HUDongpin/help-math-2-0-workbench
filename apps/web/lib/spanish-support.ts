/**
 * The teacher's Spanish language setting for the local demo. It is kept in a
 * cookie for this browser only, so the page, the proxy and Nova Tutor agree.
 * A real class setting needs accounts and a server record first.
 */
export const SPANISH_SUPPORT_COOKIE = 'helpmath-spanish-support';

/** Only an exact "off" turns Spanish off. Missing or unknown values mean On. */
export function spanishSupportOn(value: string | null | undefined) {
  return value !== 'off';
}

export function spanishSupportFromCookies(cookies: string | null | undefined) {
  const entry = cookies?.split(';').map(part => part.trim())
    .find(part => part.startsWith(SPANISH_SUPPORT_COOKIE + '='));
  return spanishSupportOn(entry?.slice(SPANISH_SUPPORT_COOKIE.length + 1));
}

/** The English path for a Spanish lesson link, or null for any other page. */
export function englishLessonPath(pathname: string, screen: string | null) {
  if (/^\/es\/(?:courses\/|texas(?:\/|$))/u.test(pathname)) return pathname.slice(3);
  return pathname === '/es' && screen === 'texas-lesson' ? '/' : null;
}

const listeners = new Set<() => void>();

export const readSpanishSupport = () => spanishSupportFromCookies(document.cookie);
export const readSpanishSupportOnServer = () => true;

export function subscribeSpanishSupport(listener: () => void) {
  listeners.add(listener);
  // Another tab may have changed the setting while this one was in the background.
  window.addEventListener('focus', listener);
  document.addEventListener('visibilitychange', listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('focus', listener);
    document.removeEventListener('visibilitychange', listener);
  };
}

/** Returns false when this browser cannot keep the change. */
export function saveSpanishSupport(on: boolean) {
  document.cookie = SPANISH_SUPPORT_COOKIE + '=' + (on ? 'on' : 'off') +
    '; path=/; max-age=31536000; samesite=lax';
  listeners.forEach(listener => listener());
  return readSpanishSupport() === on;
}

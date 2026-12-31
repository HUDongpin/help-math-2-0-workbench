import {createHash, timingSafeEqual} from 'node:crypto';

/**
 * Invited guests browse without the five-minute limit. The setting holds one
 * `username:sha256` pair per guest, separated by commas. Names and passwords
 * never enter the code or the setting. Remove a pair to end that access.
 */
export const GUEST_ACCESS_ENV = 'HELP_MATH_GUEST_ACCESS';
export const GUEST_ACCESS_COOKIE = 'hm_guest_access';
type Environment = Readonly<Record<string, string | undefined>>;

const USERNAME = /^[a-z0-9-]{1,40}$/u;
// 20 random characters. A shorter password would make its published hash guessable.
const PASSWORD = /^[a-z0-9]{5}(?:-[a-z0-9]{5}){3}$/u;

function guests(env: Environment) {
  const found = new Map<string, Buffer>();
  for (const pair of (env[GUEST_ACCESS_ENV] ?? '').split(',')) {
    const [username, hash, extra] = pair.trim().split(':');
    if (extra === undefined && USERNAME.test(username!) && /^[a-f0-9]{64}$/u.test(hash ?? '')) {
      found.set(username!, Buffer.from(hash!, 'hex'));
    }
  }
  return found;
}

export const guestAccessEnabled = (env: Environment = process.env) => guests(env).size > 0;

/** Returns the cookie value for a valid guest, otherwise null. */
export function guestCredential(username: unknown, password: unknown, env: Environment = process.env) {
  if (typeof username !== 'string' || typeof password !== 'string') return null;
  const name = username.trim().toLowerCase();
  const secret = password.trim().toLowerCase();
  if (!USERNAME.test(name) || !PASSWORD.test(secret)) return null;
  const credential = `${name}.${secret}`;
  const expected = guests(env).get(name);
  return expected && timingSafeEqual(createHash('sha256').update(credential).digest(), expected)
    ? credential : null;
}

/** Checked on every page load, so a removed guest loses access at once. */
export function isGuestCredential(value: string | undefined, env: Environment = process.env) {
  const [username, password, extra] = (value ?? '').split('.');
  return extra === undefined && guestCredential(username, password, env) !== null;
}

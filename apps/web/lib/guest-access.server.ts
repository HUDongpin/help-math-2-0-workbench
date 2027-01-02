import {createHash, createHmac, randomBytes, timingSafeEqual} from 'node:crypto';

/**
 * Invited guests browse without the five-minute limit. The setting holds one
 * `username:sha256` pair per guest, separated by commas. Keep this setting
 * private. Removing a pair also invalidates that guest’s sessions.
 */
export const GUEST_ACCESS_ENV = 'HELP_MATH_GUEST_ACCESS';
export const GUEST_ACCESS_COOKIE = 'hm_guest_access';
type Environment = Readonly<Record<string, string | undefined>>;

export const GUEST_MAX_AGE = 400 * 86_400;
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
  if (!expected || !timingSafeEqual(createHash('sha256').update(credential).digest(), expected)) return null;
  // Never put the reusable invitation password in a browser cookie.
  const session = `${name}.${Math.floor(Date.now() / 1000) + GUEST_MAX_AGE}.${randomBytes(16).toString('hex')}`;
  return `${session}.${signature(expected, session).toString('hex')}`;
}

function signature(key: Buffer, session: string) {
  return createHmac('sha256', key).update('hm-guest-v1:' + session).digest();
}

export function isGuestCredential(value: string | undefined, env: Environment = process.env) {
  const [name, expires, nonce, mac, extra] = (value ?? '').split('.');
  if (!name || !expires || !nonce || !mac || extra !== undefined ||
      !/^\d{10}$/u.test(expires) || Number(expires) <= Date.now() / 1000 ||
      !/^[a-f0-9]{32}$/u.test(nonce) || !/^[a-f0-9]{64}$/u.test(mac)) return false;
  const key = guests(env).get(name);
  return Boolean(key && timingSafeEqual(signature(key, `${name}.${expires}.${nonce}`), Buffer.from(mac, 'hex')));
}

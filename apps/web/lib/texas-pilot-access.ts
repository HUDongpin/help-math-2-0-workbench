const LOCAL_HOST = /^(?:localhost|127\.0\.0\.1|\[::1\])(?::\d+)?$/i;

// Next.js serves a locale rewrite by requesting the page from itself, which
// replaces Host with the loopback address. The name the visitor used is then
// only in X-Forwarded-Host, so every reported name must be local. The rewrite
// also discards an earlier X-Forwarded-Host, so the proxy marks those requests.
export const PILOT_BLOCKED_HEADER = 'x-helpmath-texas-pilot-blocked';

export function pilotHost(headers: Pick<Headers, 'get'>) {
  if (headers.get(PILOT_BLOCKED_HEADER) !== null) return null;
  const host = headers.get('host');
  const forwarded = headers.get('x-forwarded-host')?.split(',') ?? [];
  return forwarded.every(name => LOCAL_HOST.test(name.trim())) ? host : null;
}

// A local preview is separate from the public course and identity policies.
// It may run with the practice sign-in, which has the same local-only limits.
export function texasEnabled(
  env: Readonly<Record<string,string|undefined>>,
  host: string | null,
) {
  return env.HELP_MATH_TEXAS_PILOT === '1' && !env.VERCEL && !env.VERCEL_ENV &&
    env.CLERK_LOCAL_AUTH_ENABLED !== 'true' &&
    env.LRS_ENABLED !== 'true' && LOCAL_HOST.test(host ?? '');
}

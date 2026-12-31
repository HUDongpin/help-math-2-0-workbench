// A local preview is separate from the public course and identity policies.
export function texasEnabled(
  env: Readonly<Record<string,string|undefined>>,
  host: string | null,
) {
  return env.HELP_MATH_TEXAS_PILOT === '1' && !env.VERCEL && !env.VERCEL_ENV &&
    env.CLERK_LOCAL_AUTH_ENABLED !== 'true' && env.HELP_MATH_TRIAL_DEMO !== '1' &&
    env.LRS_ENABLED !== 'true' && /^(?:localhost|127\.0\.0\.1|\[::1\])(?::\d+)?$/i.test(host ?? '');
}

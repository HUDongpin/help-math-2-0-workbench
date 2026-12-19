/** The preview must be explicitly enabled on a local development server. */
export function trialDemoEnabled(
  env: Readonly<Record<string, string | undefined>>,
  host: string | null,
) {
  return env.NODE_ENV === 'development' && env.HELP_MATH_TRIAL_DEMO === '1'
    && !env.VERCEL && !env.VERCEL_ENV && env.CLERK_LOCAL_AUTH_ENABLED !== 'true'
    && env.LRS_ENABLED !== 'true'
    && /^(?:localhost|127\.0\.0\.1|\[::1\])(?::\d+)?$/i.test(host ?? '');
}

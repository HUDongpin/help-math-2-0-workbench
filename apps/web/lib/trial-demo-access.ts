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

/** The five-minute preview covers Grades 3-5 lessons. Grades 6-8 stay open, as on the public site. */
export function trialLimitsCourse(pathname: string): boolean {
  const path = pathname.replace(/^\/(?:en|es)(?=\/)/u, '');
  return path.startsWith('/courses/') && !/^\/courses\/(?:shared|[6-8])\//u.test(path);
}

/**
 * Edge-safe policy helpers for the G6-G8 shared engineering-preview surface.
 * Keep this module free of `server-only` and filesystem imports because the
 * request proxy bundles it for middleware execution.
 */

export type G678PreviewEnvironment = Readonly<Record<string, string | undefined>>;

export const G678_MODULE_CODE_PATTERN = /^[A-Z]{3}\d{3}$/iu;
export const G678_MODULE_CODES = Object.freeze([
  'NMS002',
  'GEO001',
  'ALG001',
  'DAT001',
] as const);

export function isG678ModuleCode(value: string): boolean {
  return G678_MODULE_CODE_PATTERN.test(value) &&
    G678_MODULE_CODES.includes(value.toUpperCase() as (typeof G678_MODULE_CODES)[number]);
}

/** Direct references are locked by Next's DefinePlugin in compiled output.
 * Cloud/bind/opt-in values still come from the actual serving environment. */
function compiledPreviewEnvironment(): G678PreviewEnvironment {
  return {...process.env,
    NODE_ENV: process.env.NODE_ENV,
    HELP_MATH_G678_COMPILED_LOCAL_QA: process.env.HELP_MATH_G678_COMPILED_LOCAL_QA,
    HELP_MATH_G678_PROTECTED_VERCEL_PREVIEW: process.env.HELP_MATH_G678_PROTECTED_VERCEL_PREVIEW,
    HELP_MATH_G678_CURRENT_JS_EXPERIENCE: process.env.HELP_MATH_G678_CURRENT_JS_EXPERIENCE,
  };
}

/** Existing access wrappers pass their default raw process.env explicitly. */
function previewEnvironment(env: G678PreviewEnvironment): G678PreviewEnvironment {
  return env === process.env ? compiledPreviewEnvironment() : env;
}

export const G678_VERCEL_PREVIEW_STORE_ID = 'store_2CMTBNZ8i1n19Jxw' as const;
const G678_VERCEL_PROJECT_ID = 'prj_q3v5Ue0zCL1T9rzTFD21KpNc5tzu';
const VERCEL_DEPLOYMENT_HOST = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.vercel\.app$/u;

export function isG678ProtectedVercelPreviewEnabled(
  env: G678PreviewEnvironment = compiledPreviewEnvironment(),
): boolean {
  env = previewEnvironment(env);
  return env.NODE_ENV === 'production' && env.VERCEL === '1' &&
    env.VERCEL_ENV === 'preview' && env.VERCEL_TARGET_ENV === 'preview' &&
    env.VERCEL_PROJECT_ID === G678_VERCEL_PROJECT_ID &&
    env.BLOB_STORE_ID === G678_VERCEL_PREVIEW_STORE_ID &&
    env.HELP_MATH_G678_PROTECTED_VERCEL_PREVIEW === '1' &&
    !env.HELP_MATH_G678_RELEASE_RUNTIME_ROOT &&
    VERCEL_DEPLOYMENT_HOST.test(env.VERCEL_URL ?? '');
}

export function assertG678ProtectedVercelPreviewConfiguration(
  env: G678PreviewEnvironment = compiledPreviewEnvironment(),
): void {
  env = previewEnvironment(env);
  if (env.HELP_MATH_G678_PROTECTED_VERCEL_PREVIEW !== undefined &&
      env.HELP_MATH_G678_PROTECTED_VERCEL_PREVIEW !== '0' &&
      !isG678ProtectedVercelPreviewEnabled(env)) {
    throw new Error('G678_HOSTED_PREVIEW_REQUIRES_EXACT_VERCEL_PROJECT_PREVIEW_AND_PRIVATE_STORE');
  }
}

/** Vercel Authentication protects the provider-generated deployment URL before requests reach Next.js. */
export function g678ProtectedVercelPreviewOrigin(
  headers: Pick<Headers, 'get'>,
  url?: URL,
  env: G678PreviewEnvironment = compiledPreviewEnvironment(),
): string | null {
  env = previewEnvironment(env);
  if (!isG678ProtectedVercelPreviewEnabled(env)) return null;
  const host = headers.get('host');
  // The PR link uses the branch alias. Accept only this deployment and the
  // exact branch hostname supplied by Vercel, never an arbitrary preview.
  if (!host || !VERCEL_DEPLOYMENT_HOST.test(host) ||
      (host !== env.VERCEL_URL && host !== env.VERCEL_BRANCH_URL)) return null;
  const origin = `https://${host}`;
  if ((headers.get('x-forwarded-host') ?? host) !== host ||
      (headers.get('x-forwarded-proto') ?? 'https') !== 'https' ||
      (url && (url.origin !== origin || url.username || url.password || url.hash))) return null;
  return origin;
}

export function g678VercelProductionStoreId(env: G678PreviewEnvironment = process.env): string | null {
  const storeId = env.HELP_MATH_G678_PRODUCTION_STORE_ID;
  if (!storeId || !/^store_[A-Za-z0-9]+$/u.test(storeId) ||
      storeId === G678_VERCEL_PREVIEW_STORE_ID || storeId !== env.BLOB_STORE_ID ||
      env.NODE_ENV !== 'production' || env.VERCEL !== '1' ||
      env.VERCEL_ENV !== 'production' || env.VERCEL_TARGET_ENV !== 'production' ||
      env.VERCEL_PROJECT_ID !== G678_VERCEL_PROJECT_ID ||
      env.HELP_MATH_G678_RELEASE_RUNTIME_ROOT ||
      !VERCEL_DEPLOYMENT_HOST.test(env.VERCEL_URL ?? '')) return null;
  return storeId;
}

export function assertG678VercelProductionConfiguration(env: G678PreviewEnvironment = process.env): void {
  const helpMathProduction = env.NODE_ENV === 'production' && env.VERCEL === '1' &&
    env.VERCEL_ENV === 'production' && env.VERCEL_TARGET_ENV === 'production' &&
    env.VERCEL_PROJECT_ID === G678_VERCEL_PROJECT_ID;
  if ((helpMathProduction || env.HELP_MATH_G678_PRODUCTION_STORE_ID !== undefined ||
      env.HELP_MATH_G678_CURRENT_JS_EXPERIENCE === '1') && !g678VercelProductionStoreId(env)) {
    throw new Error('G678_PRODUCTION_REQUIRES_EXACT_VERCEL_PROJECT_AND_SEPARATE_PRIVATE_STORE');
  }
}

/** Owner-authorized public Current-JS experience, compiled only for the verified production profile. */
export function isG678CurrentJsExperienceEnabled(
  env: G678PreviewEnvironment = compiledPreviewEnvironment(),
): boolean {
  env = previewEnvironment(env);
  return env.HELP_MATH_G678_CURRENT_JS_EXPERIENCE === '1' &&
    g678VercelProductionStoreId(env) !== null;
}

/** Shared source-module identity; no provisional grade is part of the public route. */
export function matchG678CurrentJsExperienceCoursePath(pathname: string) {
  const match = /^\/(?:(?:en|es)\/)?courses\/shared\/([a-z]{3}\d{3})\/([1-9]|1[0-2])$/u.exec(pathname);
  if (!match || !isG678ModuleCode(match[1]!)) return null;
  const moduleCode = match[1]!.toUpperCase();
  const lessonNumber = Number(match[2]);
  if (moduleCode === 'DAT001' && lessonNumber > 8) return null;
  return {moduleCode, lessonNumber};
}

/** Origin selection is independent of the server-side lesson publication check. */
export function g678VercelProductionOrigin(
  headers: Pick<Headers, 'get'>,
  url?: URL,
  env: G678PreviewEnvironment = process.env,
): string | null {
  if (!g678VercelProductionStoreId(env)) return null;
  const host = headers.get('host');
  if (!host || (host !== 'helpmath.ai' && host !== 'www.helpmath.ai' && host !== env.VERCEL_URL) ||
      (headers.get('x-forwarded-host') ?? host) !== host ||
      (headers.get('x-forwarded-proto') ?? 'https') !== 'https') return null;
  const origin = 'https://' + host;
  return url && (url.origin !== origin || url.username || url.password || url.hash) ? null : origin;
}

/**
 * The shared lesson keeps the same route on the public site, the protected
 * preview and the compiled loopback build. Each profile checks its own origin.
 */
export function g678SharedCourseOrigin(
  headers: Pick<Headers, 'get'>,
  url?: URL,
  env: G678PreviewEnvironment = compiledPreviewEnvironment(),
): string | null {
  if (isG678CurrentJsExperienceEnabled(env)) return g678VercelProductionOrigin(headers, url, env);
  if (isG678ProtectedVercelPreviewEnabled(env)) return g678ProtectedVercelPreviewOrigin(headers, url, env);
  if (!isG678CompiledLocalQaEnabled(env)) return null;
  const host = headers.get('host');
  if (!host || host.includes(',') || (headers.get('x-forwarded-proto') ?? 'http') !== 'http') return null;
  try {
    const actual = new URL(`http://${host}`);
    // `next start` forwards the default-language rewrite to itself as "localhost",
    // so the forwarded host may be another loopback name of this same port only.
    const forwardedHost = (headers.get('x-forwarded-host') ?? host).toLowerCase();
    const forwarded = new URL(`http://${forwardedHost}`);
    if (forwarded.host !== forwardedHost || forwarded.port !== actual.port ||
        !isG678LoopbackHostname(forwarded.hostname)) return null;
    if (!isG678LoopbackHostname(actual.hostname) || actual.host !== host.toLowerCase() ||
        (url && (url.protocol !== 'http:' || !isG678LoopbackHostname(url.hostname) || url.port !== actual.port ||
          url.username || url.password || url.hash))) return null;
    return actual.origin;
  } catch {return null;}
}

/** Whether this build serves the shared course at all; the request check above still applies. */
export function isG678SharedCourseServed(env: G678PreviewEnvironment = compiledPreviewEnvironment()): boolean {
  return isG678CurrentJsExperienceEnabled(env) ||
    isG678ProtectedVercelPreviewEnabled(env) || isG678CompiledLocalQaEnabled(env);
}

/** Separate from a deployable production build: explicit compiled loopback QA. */
export function isG678CompiledLocalQaEnabled(
  env: G678PreviewEnvironment = compiledPreviewEnvironment(),
): boolean {
  env = previewEnvironment(env);
  return env.NODE_ENV === 'production' &&
    env.HELP_MATH_G678_COMPILED_LOCAL_QA === '1' &&
    !env.VERCEL && !env.VERCEL_ENV &&
    env.HELP_MATH_G678_LOCAL_PREVIEW_BIND === '127.0.0.1' &&
    (env.HELP_MATH_G678_LOCAL_PREVIEW === '1' || env.HELP_MATH_G678_LOCAL_PREVIEW === 'true');
}

/** Reject a requested but invalid build profile instead of silently building a stub. */
export function assertG678CompiledLocalQaConfiguration(
  env: G678PreviewEnvironment = compiledPreviewEnvironment(),
): void {
  env = previewEnvironment(env);
  if (env.HELP_MATH_G678_COMPILED_LOCAL_QA !== undefined &&
      env.HELP_MATH_G678_COMPILED_LOCAL_QA !== '0' &&
      !isG678CompiledLocalQaEnabled(env)) {
    throw new Error('G678_COMPILED_QA_REQUIRES_PRODUCTION_LOOPBACK_NON_CLOUD_OPT_IN');
  }
}

export function isG678LocalPreviewEnabled(
  env: G678PreviewEnvironment = compiledPreviewEnvironment(),
): boolean {
  env = previewEnvironment(env);
  const optIn = env.HELP_MATH_G678_LOCAL_PREVIEW;
  return (env.NODE_ENV !== 'production' || isG678CompiledLocalQaEnabled(env)) &&
    !env.VERCEL && !env.VERCEL_ENV &&
    env.HELP_MATH_G678_LOCAL_PREVIEW_BIND === '127.0.0.1' &&
    (optIn === 'true' || optIn === '1');
}

const G678_LOOPBACK_HOSTNAMES = new Set([
  '127.0.0.1',
  'localhost',
  '[::1]',
]);

export function isG678LoopbackHostname(value: string): boolean {
  return G678_LOOPBACK_HOSTNAMES.has(value.toLowerCase());
}

export function isG678LocalPreviewRequestUrl(
  url: Pick<URL, 'hostname'>,
  env: G678PreviewEnvironment = compiledPreviewEnvironment(),
): boolean {
  return isG678LocalPreviewEnabled(env) &&
    isG678LoopbackHostname(url.hostname);
}

export function isG678LocalPreviewRequestHeaders(
  headers: Pick<Headers, 'get'>,
  env: G678PreviewEnvironment = compiledPreviewEnvironment(),
): boolean {
  if (!isG678LocalPreviewEnabled(env)) return false;
  const forwardedHost = headers.get('x-forwarded-host');
  const host = headers.get('host');
  if (!host || host.includes(',') ||
      (forwardedHost !== null && forwardedHost.includes(','))) return false;
  try {
    return isG678LoopbackHostname(new URL(`http://${host}`).hostname) &&
      (forwardedHost === null || isG678LoopbackHostname(
        new URL(`http://${forwardedHost}`).hostname,
      ));
  } catch {
    return false;
  }
}

export function isG678SameOriginCanvasAssetRequest(
  headers: Pick<Headers, 'get'>,
  url: URL,
): boolean {
  if (!isG678LoopbackHostname(url.hostname) || url.protocol !== 'http:') {
    return false;
  }
  const fetchMode = headers.get('sec-fetch-mode');
  if (
    headers.get('sec-fetch-site') !== 'same-origin' ||
    (fetchMode !== 'cors' && fetchMode !== 'no-cors') ||
    headers.get('sec-fetch-dest') !== 'script'
  ) return false;
  const referer = headers.get('referer');
  if (!referer) return false;
  try {
    const sameLoopbackOrigin = (candidate: URL) =>
      candidate.protocol === 'http:' && url.protocol === 'http:' &&
      isG678LoopbackHostname(candidate.hostname) &&
      isG678LoopbackHostname(url.hostname) && candidate.port === url.port;
    if (!sameLoopbackOrigin(new URL(referer))) return false;
    const origin = headers.get('origin');
    if (fetchMode === 'cors' && origin === null) return false;
    return origin === null || sameLoopbackOrigin(new URL(origin));
  } catch {
    return false;
  }
}

export function isG678ModuleCoursePath(pathname: string): boolean {
  const match = pathname.match(/^\/courses\/[6-8]\/([a-z]{3}\d{3})\/\d{1,2}$/iu);
  return Boolean(match && isG678ModuleCode(match[1]!));
}

export function isG678CalibrationProductPath(pathname: string): boolean {
  if (pathname === '/migration-status/g678-calibration/shared-geo001-l06-p002/host') return true;
  if (pathname === '/migration-status/g678-calibration/shared-geo001-l07-p003-candidate') return true;
  if (pathname === '/migration-status/g678-calibration/shared-dat001-l02-p002-candidate') return true;
  const match = pathname.match(
    /^\/migration-status\/g678-calibration\/shared-([a-z]{3}\d{3})-l\d{2}-p\d{3}$/iu,
  );
  return Boolean(match && isG678ModuleCode(match[1]!));
}

export function isG678CalibrationAssetPath(pathname: string): boolean {
  const match = pathname.match(
    /^\/flash-assets\/g678-local\/shared-([a-z]{3}\d{3})-l\d{2}-p\d{3}\/canvas-renderer\.js$/iu,
  );
  return Boolean(match && isG678ModuleCode(match[1]!));
}

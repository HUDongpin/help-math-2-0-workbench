import {readFile} from 'node:fs/promises';
import path from 'node:path';

import {NextRequest} from 'next/server';
import type {NextFetchEvent} from 'next/server';
import {NextResponse} from 'next/server';

import {routing} from './i18n/routing';
import {brandedNotFoundDocument, notFoundLocaleForPath} from './lib/not-found-copy';
import {createCspNonce, pageReportOnlyCsp} from './lib/csp-report-only';
import {isPublic1751Production} from './lib/current-js-1751-public-production';
import {resolveByteRange} from './lib/media-byte-range';
import {texasAudioPath, texasReleaseEnabled} from './lib/texas-release-access';
import {englishLessonPath, SPANISH_SUPPORT_COOKIE, spanishSupportOn} from './lib/spanish-support';
import {PILOT_BLOCKED_HEADER, pilotHost, texasEnabled} from './lib/texas-pilot-access';
import {
  CONTROLLED_CURRENT_JS_PREVIEW,
  controlledPreviewCoursePathAvailable,
  controlledPreviewRequestAllowed,
  controlledPreviewSupplementRecord,
  isControlledCurrentJsPreview,
} from './lib/controlled-current-js-preview';
import {
  g678ProtectedVercelPreviewOrigin,
  g678SharedCourseOrigin,
  g678VercelProductionOrigin,
  isG678LocalPreviewRequestUrl,
  isG678ModuleCode,
  isG678ModuleCoursePath,
  matchG678CurrentJsExperienceCoursePath,
} from './lib/g678-preview-policy';
import {hfrAssetRequest} from './lib/hfr-local-access';
import {coreScriptLinks} from './lib/g678-opening-resources';
import {elementaryRecordingAllowed, revisedRecordingSource} from './lib/elementary-recording-access';
import variants from '../../packages/demos/src/lesson-renderers.json';
import {currentJsProductionAssetRecordForSegments, currentJsCandidateAssetRecordForSegments} from './lib/current-js-asset-profile';
import {
  isG4L3ShowcaseAssetAuthorized,
  isG4L3ShowcaseAssetPath,
} from './lib/g4-l3-showcase-asset-policy';
import {
  currentJsShowcasePublication,
  G3_L2_SHOWCASE_RELEASE_ID,
  G4_L5_PAGE_ONLY_RELEASE_ID,
  G4_L10_PAGE_ONLY_RELEASE_ID,
  G4_L11_PAGE_ONLY_RELEASE_ID,
  G5_L3_SHOWCASE_RELEASE_ID,
  G5_L4_SHOWCASE_RELEASE_ID,
  G5_L5_SHOWCASE_RELEASE_ID,
} from './lib/current-js-showcase-publication';
import {
  classifyG4L3HostCompositeAsset,
  hasExactG4L3HostCompositeDigest,
} from './lib/g4-l3-host-composite-asset-policy';
import {
  isLocalReferenceDiagnosticRequestAllowed,
  LOCAL_REFERENCE_DIAGNOSTIC_CONTENT_SECURITY_POLICY,
} from './lib/local-reference-diagnostic-access';
import {
  isMigrationStatusAvailable,
  isMigrationStatusDesignerViewRequested,
} from './lib/migration-status-access';
import {
  isLocalAuthEnabled,
  isLocalAuthPath,
  isLocalAuthSessionApiPath,
} from './lib/local-auth-access';
import {
  isPageOnlyCurrentJsShowcaseAssetAuthorized,
  isPageOnlyCurrentJsShowcaseAssetSegments,
} from './lib/page-only-current-js-showcase-asset-policy';
import {
  classifyG5L4PreviewAsset,
  hasExactG5L4AudioDigest,
  hasExactG5L4RuntimeDigest,
  isG5L4ShowcaseAudioAuthorized,
  isG5L4ShowcaseAssetAuthorized,
  isG5L4ShowcaseAssetSegments,
} from './lib/g5-l4-preview-asset-policy';
import lessonBackgroundAssets from './config/lesson-background-assets.v1.json';
import {hashedLessonBackgroundPath} from './lib/lesson-background-path.mjs';

const loopbackHosts = new Set(['127.0.0.1', 'localhost', '[::1]']);

const publicPaths = new Set([
  '/',
  '/privacy',
  '/terms',
]);

const showcaseReleaseIdByCoursePath = Object.freeze({
  '/courses/3/2': G3_L2_SHOWCASE_RELEASE_ID,
  '/courses/4/5': G4_L5_PAGE_ONLY_RELEASE_ID,
  '/courses/4/10': G4_L10_PAGE_ONLY_RELEASE_ID,
  '/courses/4/11': G4_L11_PAGE_ONLY_RELEASE_ID,
  '/courses/5/3': G5_L3_SHOWCASE_RELEASE_ID,
  '/courses/5/4': G5_L4_SHOWCASE_RELEASE_ID,
  '/courses/5/5': G5_L5_SHOWCASE_RELEASE_ID,
} as const);

function notFoundResponse() {
  return new NextResponse('Not Found', {
    status: 404,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'X-Robots-Tag': 'noindex, nofollow',
    },
  });
}

function brandedNotFoundResponse(originalPath: string) {
  if (originalPath.startsWith('/flash-assets/')) return notFoundResponse();
  return new NextResponse(brandedNotFoundDocument(notFoundLocaleForPath(originalPath)), {
    status: 404,
    headers: {
      // Denials depend on build/env gates; never let a shared cache pin one.
      'Cache-Control': 'private, no-store, max-age=0',
      'Content-Type': 'text/html; charset=utf-8',
      'X-Robots-Tag': 'noindex, nofollow',
    },
  });
}

function isReferencePath(pathname: string) {
  return /^\/reference\/[a-z0-9-]+$/u.test(pathname);
}

function isArchivePath(pathname: string, request: NextRequest) {
  if (isControlledCurrentJsPreview() && controlledPreviewCoursePathAvailable(pathname)) return true;
  if (
    pathname === '/migration-status/g4-l5-product-bridge' ||
    pathname === '/migration-status/g4-l10-product-bridge' ||
    pathname === '/migration-status/g4-l11-migration-factory'
  ) {
    return process.env.NODE_ENV !== 'production';
  }
  if (pathname === '/migration-status') {
    return isMigrationStatusAvailable()
      && isMigrationStatusDesignerViewRequested(
        request.nextUrl.searchParams.getAll('view'),
      );
  }
  if (pathname === '/courses/4/3') return true;
  const showcaseReleaseId = showcaseReleaseIdByCoursePath[pathname as
    | '/courses/3/2'
    | '/courses/4/5'
    | '/courses/4/10'
    | '/courses/4/11'
    | '/courses/5/3'
    | '/courses/5/4'
    | '/courses/5/5'];
  if (showcaseReleaseId) {
    return process.env.NODE_ENV !== 'production' || currentJsShowcasePublication(
      showcaseReleaseId,
    ).enabled;
  }
  if (process.env.NODE_ENV === 'production') return false;
  if (pathname === '/library') return true;
  if (/^\/courses\/[3-5]\/\d{1,2}$/u.test(pathname)) return true;
  if (/^\/animations\/[a-z0-9-]+$/u.test(pathname)) return true;
  return false;
}

function normalizePath(pathname: string) {
  return pathname.length > 1 ? pathname.replace(/\/$/u, '') : pathname;
}

function localeFreePath(pathname: string) {
  if (
    pathname === '/en'
    || pathname.startsWith('/en/')
    || pathname === '/es'
    || pathname.startsWith('/es/')
  ) {
    return pathname.slice(3) || '/';
  }
  return pathname;
}

/** Grades 6-8 lessons: closed unless this process has an explicit Grades 6-8 profile. */
function g678CourseRoute(pathname: string, request: NextRequest): string | undefined {
  const match = /^\/courses\/[6-8]\/([a-z]{3}\d{3})\/(\d{1,2})$/iu.exec(pathname)
    ?? /^\/migration-status\/g678-course\/([a-z]{3}\d{3})\/(\d{1,2})$/iu.exec(pathname);
  if (!match || !isG678ModuleCode(match[1]!)) return undefined;
  const allowed = isG678LocalPreviewRequestUrl(request.nextUrl) || (
    ['GET', 'HEAD'].includes(request.method)
    && Boolean(g678ProtectedVercelPreviewOrigin(request.headers, request.nextUrl))
  );
  return allowed
    ? `/migration-status/g678-course/${match[1]!.toLowerCase()}/${Number(match[2])}`
    : undefined;
}

/** The public shared course: exact production profile, or loopback in the local QA build. */
function isG678SharedCourseRequest(pathname: string, request: NextRequest) {
  return Boolean(matchG678CurrentJsExperienceCoursePath(pathname)) && ['GET', 'HEAD'].includes(request.method) &&
    Boolean(g678SharedCourseOrigin(request.headers, request.nextUrl));
}

/** A graded module lesson on the production profile; the page itself requires an approved release. */
function isG678GradedCourseRequest(pathname: string, request: NextRequest) {
  return isG678ModuleCoursePath(pathname) && ['GET', 'HEAD'].includes(request.method) &&
    Boolean(g678VercelProductionOrigin(request.headers, request.nextUrl));
}

function isAllowed(pathname: string, request: NextRequest) {
  if (pathname === '/texas' || pathname.startsWith('/texas/')) {
    return texasReleaseEnabled() && ['GET', 'HEAD'].includes(request.method);
  }
  if (isG678SharedCourseRequest(pathname, request) || isG678GradedCourseRequest(pathname, request)) return true;
  if (g678CourseRoute(pathname, request)) return true;
  if (
    isLocalAuthEnabled()
    && (isLocalAuthPath(pathname) || isLocalAuthSessionApiPath(pathname))
  ) return true;
  if (isReferencePath(pathname)) {
    return isLocalReferenceDiagnosticRequestAllowed({
      headers: request.headers,
      url: request.nextUrl,
    });
  }
  const localAuditPath =
    pathname.startsWith('/flash-assets/')
    || pathname === '/demos/conversion-1-2'
    || pathname === '/demos/conversion-1-4';
  const assetSegments = pathname.startsWith('/flash-assets/')
    ? pathname.slice('/flash-assets/'.length).split('/')
    : [];
  if (isControlledCurrentJsPreview() && controlledPreviewSupplementRecord(assetSegments)) return true;
  const g4HostCompositePolicy =
    classifyG4L3HostCompositeAsset(assetSegments);
  const g5L4ShowcasePolicy = classifyG5L4PreviewAsset(assetSegments);
  // Generated audio is independently gated even in local development. This
  // check must run before the local-audit fallback below, or a showcase-only
  // deployment would advertise audio whose route is not publication-safe.
  if (
    g5L4ShowcasePolicy.kind === 'audio'
    && !isG5L4ShowcaseAudioAuthorized()
  ) {
    return false;
  }
  if (
    g4HostCompositePolicy.controlled
    && !hasExactG4L3HostCompositeDigest(
      request.nextUrl,
      g4HostCompositePolicy.expectedSha256 as string,
    )
  ) {
    return false;
  }
  if (
    g5L4ShowcasePolicy.controlled
    && (
      (
        g5L4ShowcasePolicy.kind === 'runtime'
        && !hasExactG5L4RuntimeDigest(
          request.nextUrl,
          g5L4ShowcasePolicy.expectedSha256 as string,
        )
      )
      || (
        g5L4ShowcasePolicy.kind === 'audio'
        && !hasExactG5L4AudioDigest(
          request.nextUrl,
          g5L4ShowcasePolicy.expectedSha256 as string,
        )
      )
    )
  ) {
    return false;
  }
  const publicShowcaseAsset = isG4L3ShowcaseAssetPath(pathname)
    && isG4L3ShowcaseAssetAuthorized();
  const publicG5L4ShowcaseAsset = isG5L4ShowcaseAssetSegments(assetSegments)
    && (
      g5L4ShowcasePolicy.kind === 'audio'
        ? isG5L4ShowcaseAudioAuthorized()
        : isG5L4ShowcaseAssetAuthorized()
    );
  const publicPageOnlyCurrentJsShowcaseAsset =
    isPageOnlyCurrentJsShowcaseAssetSegments(assetSegments)
    && isPageOnlyCurrentJsShowcaseAssetAuthorized(assetSegments);
  return publicPaths.has(pathname)
    || isArchivePath(pathname, request)
    || publicShowcaseAsset
    || publicG5L4ShowcaseAsset
    || publicPageOnlyCurrentJsShowcaseAsset
    || (process.env.NODE_ENV !== 'production' && localAuditPath);
}

function protectLocalReferenceDiagnosticResponse(response: NextResponse) {
  response.headers.set(
    'Content-Security-Policy',
    LOCAL_REFERENCE_DIAGNOSTIC_CONTENT_SECURITY_POLICY,
  );
  response.headers.set(
    'X-Robots-Tag',
    'noindex, nofollow, noarchive, noimageindex',
  );
  response.headers.set('Cache-Control', 'private, no-store, max-age=0');
  response.headers.set('X-Helpmath-Local-Reference-Diagnostic', 'forensic-only');
  return response;
}

const lessonBackgroundPrefix = '/lesson-backgrounds/';
const lessonBackgroundSources = new Map(lessonBackgroundAssets.entries.map(
  ({assetPath, sha256}) => [hashedLessonBackgroundPath(assetPath, sha256), {assetPath, sha256}],
));

/**
 * A hashed lesson background is served only when its original
 * /flash-assets path, with the exact digest, would be allowed for this
 * request, so publication and preview-host gates apply unchanged.
 */
function lessonBackgroundAllowed(request: NextRequest, pathname: string) {
  const source = lessonBackgroundSources.get(pathname);
  if (!source) return false;
  const legacyUrl = request.nextUrl.clone();
  legacyUrl.pathname = `/flash-assets/${source.assetPath}`;
  legacyUrl.search = `?sha256=${source.sha256}`;
  return isAllowed(legacyUrl.pathname, new NextRequest(legacyUrl, {headers: request.headers}));
}

let coreScripts: Promise<unknown> | undefined;
async function sharedScriptHeader(moduleCode: string, lessonNumber: number) {
  // The file is immutable for one build. With no manifest, rely on the HTML.
  const dist = process.env.HELP_MATH_G678_COMPILED_LOCAL_QA === '1' ? '.next-g678-compiled-local-qa' : '.next';
  coreScripts ??= readFile(path.join(process.cwd(), dist, 'g678-core-scripts.json'), 'utf8')
    .then(text => JSON.parse(text)).catch(() => null);
  const id = 'shared-' + moduleCode.toLowerCase() + '-l' + String(lessonNumber).padStart(2, '0') + '-p001';
  return coreScriptLinks(id, await coreScripts);
}

function privateCourseAsset(response: NextResponse) {
  response.headers.set('Cache-Control', 'private, no-store, max-age=0');
  response.headers.set('X-Robots-Tag', 'noindex, nofollow, noarchive, noimageindex');
  response.headers.set('Cross-Origin-Resource-Policy', 'same-origin');
  return response;
}

declare const TEXAS_AUDIO_LENGTHS: Record<string,number>;
// Next's static handler turns out-of-bounds ranges into a generic error.
// Reject those requests before they reach it, including unknown filenames.
const texasLengths: Record<string,number> = typeof TEXAS_AUDIO_LENGTHS === 'undefined' ? {} : TEXAS_AUDIO_LENGTHS;

export async function proxyForRequest(request: NextRequest) {
  const originalPath = normalizePath(request.nextUrl.pathname);
  const normalizedLocaleFree = normalizePath(localeFreePath(originalPath));
  const previewArtifact = process.env.HELP_MATH_CONTROLLED_CURRENT_JS_PREVIEW_BUILD === CONTROLLED_CURRENT_JS_PREVIEW;
  if (previewArtifact && !controlledPreviewRequestAllowed(request.nextUrl, request.headers.get('host'))) return notFoundResponse();
  if (originalPath.startsWith('/texas-audio/')) {
    if (!texasReleaseEnabled() || !texasAudioPath(originalPath) ||
        !['GET', 'HEAD'].includes(request.method)) return notFoundResponse();
    const bytes = texasLengths[originalPath.slice('/texas-audio/'.length)];
    if (!bytes) return notFoundResponse();
    if (resolveByteRange(request.headers.get('range'), bytes) === 'unsatisfiable') {
      return new NextResponse(null, {status:416, headers:{
        'Content-Range':'bytes */' + bytes, 'Accept-Ranges':'bytes', 'Cache-Control':'private, no-store',
      }});
    }
    const response = NextResponse.next();
    response.headers.set('X-Robots-Tag', 'noindex, nofollow');
    response.headers.set('Cross-Origin-Resource-Policy', 'same-origin');
    return response;
  }
  const previewAssetPrefix = '/current-js-preview-assets/';
  const revision = originalPath.startsWith('/flash-assets/math-revisions/') ||
    originalPath.startsWith(previewAssetPrefix + 'math-revisions/');
  const elementaryAudio = previewArtifact &&
    /^\/(?:flash-assets|current-js-preview-assets)\/(?:audio\/)?courses\/.+\.mp3$/iu.test(originalPath);
  if (elementaryAudio || revision) {
    // On the local static rewrite only, Next forwards 127.0.0.1 to localhost
    // on the same port. The browser's origin remains the original loopback IP.
    const host = request.headers.get('host');
    const forwarded = request.headers.get('x-forwarded-host');
    const port = request.nextUrl.port;
    const localRewrite = originalPath.startsWith(previewAssetPrefix) && process.env.VERCEL_ENV === undefined &&
      request.nextUrl.protocol === 'http:' && port && host === 'localhost:' + port && forwarded === '127.0.0.1:' + port;
    const origin = request.nextUrl.protocol + '//' + (localRewrite ? forwarded : host);
    const segments = originalPath.split('/').slice(2);
    const source = revision ? revisedRecordingSource(segments, request.nextUrl.search) : segments;
    if (!source || !elementaryRecordingAllowed(source, request.method, request.headers, origin)) {
      return privateCourseAsset(notFoundResponse());
    }
    if (revision) {
      const record = controlledPreviewSupplementRecord(source);
      if (!previewArtifact || !isControlledCurrentJsPreview() || !record ||
          !currentJsShowcasePublication(record.releaseId).enabled) return privateCourseAsset(notFoundResponse());
      if (originalPath.startsWith(previewAssetPrefix)) return privateCourseAsset(NextResponse.next());
      const target = request.nextUrl.clone();
      target.pathname = previewAssetPrefix + segments.join('/');
      return privateCourseAsset(NextResponse.rewrite(target));
    }
  }
  if (originalPath.startsWith(previewAssetPrefix)) {
    const segments = originalPath.slice(previewAssetPrefix.length).split('/');
    const record = controlledPreviewSupplementRecord(segments) ?? currentJsCandidateAssetRecordForSegments(segments);
    if (!previewArtifact || !record || !currentJsShowcasePublication(record.releaseId).enabled) return notFoundResponse();
    return privateCourseAsset(NextResponse.next());
  }
  if (/^\/flash-assets\/g678-local\//u.test(originalPath)) {
    if (!hfrAssetRequest(request.nextUrl, request.headers, request.method)) return notFoundResponse();
    const response = NextResponse.next();
    response.headers.set('X-Robots-Tag', 'noindex, nofollow, noarchive, noimageindex');
    response.headers.set('Cache-Control', 'private, no-store, max-age=0');
    return response;
  }
  if (originalPath.startsWith('/lesson-renderers/')) {
    const match = variants.find(({sha256}) => originalPath === `/lesson-renderers/${sha256}.js`);
    if (!match || !previewArtifact || !isPublic1751Production() ||
        !['GET', 'HEAD'].includes(request.method) || request.nextUrl.search !== '?sha256=' + match.sha256) {
      return privateCourseAsset(notFoundResponse());
    }
    // Follow the original renderer's authorization. Neither an arbitrary
    // digest nor a similarly named file can open an extra lesson.
    const asset = ['courses', match.id, 'canvas-renderer.js'];
    const record = currentJsProductionAssetRecordForSegments(asset);
    if (record?.sha256 !== match.original || !isAllowed('/flash-assets/' + asset.join('/'), request)) {
      return privateCourseAsset(notFoundResponse());
    }
    const response = privateCourseAsset(NextResponse.next());
    response.headers.set('Cache-Control', 'private, max-age=31536000, immutable');
    return response;
  }
  if (originalPath.startsWith(lessonBackgroundPrefix)) {
    return lessonBackgroundAllowed(request, originalPath)
      ? NextResponse.next()
      : notFoundResponse();
  }
  if (!isAllowed(normalizedLocaleFree, request)) return brandedNotFoundResponse(originalPath);
  // The teacher turned Spanish off, so a typed or saved Spanish lesson link
  // opens the same lesson in English.
  const englishPath = englishLessonPath(originalPath, request.nextUrl.searchParams.get('screen'));
  if (englishPath && !spanishSupportOn(request.cookies.get(SPANISH_SUPPORT_COOKIE)?.value)) {
    const english = request.nextUrl.clone();
    english.pathname = englishPath;
    const redirect = NextResponse.redirect(english);
    redirect.headers.set('Cache-Control', 'private, no-store, max-age=0');
    return redirect;
  }
  if (previewArtifact && originalPath.startsWith('/flash-assets/')) {
    const segments = originalPath.slice('/flash-assets/'.length).split('/');
    if (controlledPreviewSupplementRecord(segments) ?? currentJsCandidateAssetRecordForSegments(segments)) {
      const target = request.nextUrl.clone();
      target.pathname = `${previewAssetPrefix}${segments.join('/')}`;
      return privateCourseAsset(NextResponse.rewrite(target));
    }
  }
  if (elementaryAudio) return privateCourseAsset(NextResponse.next());
  // The flash-asset route is intentionally locale-free. Rewriting it through
  // the default locale turns `/flash-assets/<x>` into `/en/flash-assets/<x>`,
  // where no route exists, so source-bound images and Canvas runtimes fail as
  // 404s before their own integrity policy can evaluate them.
  const localeFreeAsset = originalPath.startsWith('/flash-assets/');
  const localeFreeAuthApi = isLocalAuthSessionApiPath(originalPath);
  const localePrefixed = originalPath === '/en'
    || originalPath.startsWith('/en/')
    || originalPath === '/es'
    || originalPath.startsWith('/es/');
  // The document and Next's inline bootstrap must share one fresh nonce.
  // Probe strict-dynamic separately while parser-loaded scripts use the
  // explicit origin allowlist. Static course adapters have their own policy.
  const nonce = localeFreeAsset || localeFreeAuthApi || isReferencePath(normalizedLocaleFree)
    ? null : createCspNonce();
  const reportOnlyCsp = nonce && pageReportOnlyCsp(nonce, process.env.NODE_ENV === 'production', isLocalAuthEnabled());
  const enforcedCsp = reportOnlyCsp && process.env.NODE_ENV === 'production'
    ? reportOnlyCsp.replace(" 'strict-dynamic'", '') : null;
  // The locale rewrite replaces the visitor's host details, so record a refusal first.
  const pilotBlocked = process.env.HELP_MATH_TEXAS_PILOT === '1'
    && !texasEnabled(process.env, pilotHost(request.headers));
  const forwarded = reportOnlyCsp || pilotBlocked
    ? (() => {
        const headers = new Headers(request.headers);
        if (nonce && reportOnlyCsp) {
          headers.set('x-nonce', nonce);
          headers.set('content-security-policy-report-only', reportOnlyCsp);
          // Never let a caller supply Next's bootstrap nonce.
          if (enforcedCsp) headers.set('content-security-policy', enforcedCsp);
          else headers.delete('content-security-policy');
        }
        if (pilotBlocked) headers.set(PILOT_BLOCKED_HEADER, '1');
        return {request: {headers}};
      })()
    : undefined;
  const g678Course = g678CourseRoute(normalizedLocaleFree, request);
  const g678Locale = originalPath === '/es' || originalPath.startsWith('/es/') ? 'es' : 'en';
  const response = g678Course && normalizedLocaleFree !== g678Course
    ? (() => {
        const rewritten = request.nextUrl.clone();
        rewritten.pathname = `/${g678Locale}${g678Course}`;
        rewritten.search = '';
        return NextResponse.rewrite(rewritten, forwarded);
      })()
    : localePrefixed || localeFreeAsset || localeFreeAuthApi
    ? NextResponse.next(forwarded)
    : (() => {
        const rewritten = request.nextUrl.clone();
        rewritten.pathname = `/${routing.defaultLocale}${originalPath === '/' ? '' : originalPath}`;
        return NextResponse.rewrite(rewritten, forwarded);
      })();
  if (enforcedCsp) response.headers.set('Content-Security-Policy', enforcedCsp);
  if (reportOnlyCsp) response.headers.set('Content-Security-Policy-Report-Only', reportOnlyCsp);

  const sharedCourse = matchG678CurrentJsExperienceCoursePath(normalizedLocaleFree);
  if (g678Course || sharedCourse) {
    if (sharedCourse && request.method === 'GET' && request.headers.get('sec-fetch-dest') === 'document' &&
        !request.headers.has('rsc') && isG678SharedCourseRequest(normalizedLocaleFree, request)) {
      const link = await sharedScriptHeader(sharedCourse.moduleCode, sharedCourse.lessonNumber);
      if (link) response.headers.set('Link', link);
    }
    response.headers.set('X-Robots-Tag', 'noindex, nofollow, noarchive');
    response.headers.set('Cache-Control', 'private, no-store, max-age=0');
    return response;
  }

  if (isReferencePath(normalizedLocaleFree)) {
    return protectLocalReferenceDiagnosticResponse(response);
  }
  if (documentMayUseBackForwardCache({
    previewArtifact,
    public1751: isPublic1751Production(),
    localeFreeAsset,
    localeFreeAuthApi,
  })) {
    // Issue #35 step 2: Next.js marks dynamic pages `no-store`, which keeps
    // them out of the browser's back/forward cache. `private, no-cache` still
    // forbids shared caches and forces revalidation on every normal
    // navigation, but lets Back/Forward restore the page instantly. Next.js
    // only writes its own Cache-Control when none is set, so this wins.
    response.headers.set('Cache-Control', BACK_FORWARD_CACHEABLE_DOCUMENT);
  }
  return response;
}

export const BACK_FORWARD_CACHEABLE_DOCUMENT = 'private, no-cache';

/**
 * Public documents only (including the public 1751 build, which also
 * carries the preview-build marker). Controlled-preview artifacts keep their deliberate
 * `private, no-store`, and signed-in (local auth) sessions stay no-store so a
 * page is never restored after sign-out. Assets keep their own policies.
 */
export function documentMayUseBackForwardCache({
  previewArtifact,
  public1751,
  localeFreeAsset,
  localeFreeAuthApi,
}: {
  previewArtifact: boolean;
  /** The public 1751 build also carries the preview-build marker. */
  public1751: boolean;
  localeFreeAsset: boolean;
  localeFreeAuthApi: boolean;
}) {
  return (!previewArtifact || public1751) && !localeFreeAsset && !localeFreeAuthApi && !isLocalAuthEnabled();
}

export function normalizeLocalClerkMiddlewareResponse(
  response: Response,
  requestUrl: URL,
) {
  const rewrite = response.headers.get('x-middleware-rewrite');
  if (!rewrite) return response;
  try {
    const rewriteUrl = new URL(rewrite, requestUrl);
    const sameLoopbackContinuation = requestUrl.protocol === 'http:'
      && rewriteUrl.protocol === 'http:'
      && loopbackHosts.has(requestUrl.hostname)
      && loopbackHosts.has(rewriteUrl.hostname)
      && requestUrl.port === rewriteUrl.port
      && requestUrl.pathname === rewriteUrl.pathname
      && requestUrl.search === rewriteUrl.search;
    if (!sameLoopbackContinuation) return response;
    response.headers.delete('x-middleware-rewrite');
    response.headers.set('x-middleware-next', '1');
  } catch {
    return response;
  }
  return response;
}

type ClerkAwareProxy = (
  request: NextRequest,
  event: NextFetchEvent,
) => Promise<Response | null | undefined | void>;

export type ClerkAwareProxyLoader = () => Promise<ClerkAwareProxy>;

// Clerk's server entry only loads through the Next bundler. Importing it
// statically breaks tsx-run tests that import proxyForRequest, so it is
// loaded on the Clerk path only.
const loadClerkAwareProxy: ClerkAwareProxyLoader = async () =>
  (await import('./lib/clerk-proxy')).createClerkAwareProxy(proxyForRequest);

async function runClerkAwareProxy(
  request: NextRequest,
  event: NextFetchEvent,
  loadProxy: ClerkAwareProxyLoader,
): Promise<Response> {
  let clerkAwareProxy: ClerkAwareProxy;
  try {
    clerkAwareProxy = await loadProxy();
  } catch {
    return notFoundResponse();
  }
  const response = await clerkAwareProxy(request, event) ?? NextResponse.next();
  return normalizeLocalClerkMiddlewareResponse(response, request.nextUrl);
}

export function createProxy(loadProxy: ClerkAwareProxyLoader) {
  return async function proxy(
    request: NextRequest,
    event?: NextFetchEvent,
  ): Promise<Response> {
    if (isLocalAuthSessionApiPath(request.nextUrl.pathname)) {
      if (!isLocalAuthEnabled() || !event) return NextResponse.next();
      return runClerkAwareProxy(request, event, loadProxy);
    }
    if (!isLocalAuthEnabled() || !event) return proxyForRequest(request);
    return runClerkAwareProxy(request, event, loadProxy);
  };
}

export default createProxy(loadClerkAwareProxy);

export const config = {
  matcher: [
    // Keep ordinary static files off the document proxy, but send dotted HTML
    // 404s through it so production CSP and the branded not-found document apply.
    // next.config redirects still run first, so the legacy .htm bookmarks stay intact.
    '/((?!api|_next|_vercel|.*\\.(?:js|mjs|cjs|css|map|png|jpe?g|gif|svg|webp|ico|avif|woff2?|ttf|otf|eot|mp3|m4a|wav|ogg|mp4|webm|wasm|json|txt|xml|webmanifest|pdf)$).*)',
    '/flash-assets/:path*',
    '/current-js-preview-assets/:path*',
    '/lesson-backgrounds/:path*',
    '/lesson-renderers/:path*',
    '/texas-audio/:path*',
    '/api/auth/session',
  ],
};

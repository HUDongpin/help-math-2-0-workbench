import {
  CSP_REPORTING_ENDPOINTS_HEADER,
  EMBEDDED_COURSE_ADAPTER_REPORT_ONLY_CSP,
  LOCAL_CLERK_CONNECT_SOURCES,
  LOCAL_CLERK_FRAME_SOURCES,
  LOCAL_CLERK_IMAGE_SOURCES,
  LOCAL_CLERK_SCRIPT_SOURCES,
} from './lib/csp-report-only';
import type {NextConfig} from 'next';
import type {webpack as Webpack} from 'next/dist/compiled/webpack/webpack';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {existsSync, readFileSync} from 'node:fs';

import {retainPreviousFiles, verifyClassroomOutput} from './lib/g678-previous-player';
import {isClerkLocalAuthConfigurationReady} from './lib/clerk-local-auth-config';
import {
  CLERK_SYNTHETIC_DIST_DIR,
  CLERK_SYNTHETIC_DIST_DIR_AUTHORIZATION,
} from './lib/clerk-synthetic-execution';
import {
  CURRENT_JS_CANDIDATE_QA_AUTHORIZATION,
  currentJsCandidateAssetRecords,
} from './lib/current-js-asset-profile';
import {
  CONTROLLED_CURRENT_JS_PREVIEW,
  controlledCurrentJsPreviewBuildRequested,
  controlledCurrentJsPreviewEnvironmentAllowed,
} from './lib/controlled-current-js-preview';

import {
  CURRENT_JS_1751_PUBLIC_PRODUCTION,
  CURRENT_JS_1751_PUBLIC_PROJECT,
  public1751BuildRequested,
  public1751EnvironmentAllowed,
} from './lib/current-js-1751-public-production';
import {openingMediaIndex, openingPlayerName, type OpeningMedia} from './lib/g678-opening-resources';
import {NOINDEX_HEADER_VALUE, NON_INDEXABLE_HOST_CONDITION} from './lib/search-indexing';
import {
  assertG678CompiledLocalQaConfiguration,
  assertG678ProtectedVercelPreviewConfiguration,
  assertG678VercelProductionConfiguration,
  g678VercelProductionStoreId,
  isG678CompiledLocalQaEnabled,
  isG678ProtectedVercelPreviewEnabled,
} from './lib/g678-preview-policy';
import {
  G678_PRODUCTION_GRADE_REPORT,
  G678_RELEASE_RUNTIME_LOCK,
  G678_VERCEL_PREVIEW_INPUT_DIR,
} from './lib/g678-release-runtime-lock';

const webDirectory = path.dirname(fileURLToPath(import.meta.url));
const controlledPreviewBuild = controlledCurrentJsPreviewBuildRequested()
  && controlledCurrentJsPreviewEnvironmentAllowed();
if (controlledCurrentJsPreviewBuildRequested() && !controlledPreviewBuild) {
  throw new Error('Controlled Current-JS preview requires the exact protected Preview project or explicit local production verification.');
}
const public1751Build = public1751BuildRequested() && public1751EnvironmentAllowed();
if (public1751BuildRequested() && (!public1751Build || controlledCurrentJsPreviewBuildRequested())) {
  throw new Error('Public 1751-page production requires the exact production project or explicit local verification, without the Preview build flag.');
}
const controlledCourseBuild = controlledPreviewBuild || public1751Build;
// Only the Vercel production deployment of the public build may be indexed, and only on www.helpmath.ai.
const productionIndexingBuild = public1751Build && process.env.VERCEL_ENV === 'production';
// Grades 6-8 lessons are compiled only for loopback QA, for the exact protected
// Vercel Preview, or for the exact production project with its own private
// store. A half-configured profile stops the build.
assertG678CompiledLocalQaConfiguration();
assertG678ProtectedVercelPreviewConfiguration();
assertG678VercelProductionConfiguration();
const g678CompiledLocalQaBuild = isG678CompiledLocalQaEnabled();
const g678ProtectedPreviewBuild = isG678ProtectedVercelPreviewEnabled();
const g678ProductionBuild = Boolean(g678VercelProductionStoreId());
const g678HostedRuntimeBuild = g678ProtectedPreviewBuild || g678ProductionBuild;
const g678ReleaseBuild = g678CompiledLocalQaBuild || g678HostedRuntimeBuild;
// Both bands share the same production domains. A partial release would replace
// the other band's routes, even if the selected profile is valid on its own.
if (process.env.VERCEL_PROJECT_ID === CURRENT_JS_1751_PUBLIC_PROJECT &&
    (process.env.VERCEL_ENV === 'production' || process.env.VERCEL_TARGET_ENV === 'production')) {
  if (!public1751Build || !g678ProductionBuild) {
    throw new Error('HELP Math production requires both the G3-G5 public and G6-G8 private-store profiles.');
  }
  if (process.env.CURRENT_JS_SHOWCASE_G5_L4_AUDIO_ENABLED !== 'true') {
    throw new Error('HELP Math production requires CURRENT_JS_SHOWCASE_G5_L4_AUDIO_ENABLED=true.');
  }
  if (process.env.LRS_ENABLED === 'true' || process.env.CLERK_LOCAL_AUTH_ENABLED === 'true') {
    throw new Error('HELP Math production requires the guest trial and teacher demo. Disable LRS and local authentication.');
  }
}
if (process.env.NODE_ENV === 'production' && !controlledCourseBuild && existsSync(
  path.resolve(webDirectory, '../../deployment/current-js-controlled-preview-v2/manifest.json'),
)) {
  throw new Error('This candidate contains the controlled-preview asset pack and cannot build as public production.');
}
let g678OpeningMedia: OpeningMedia = {};
if (g678ReleaseBuild) {
  const inputs: [string, Readonly<{bytes: number; sha256: string}>][] = [
    ['REGISTERED-COURSES.json', G678_RELEASE_RUNTIME_LOCK.courses],
    ['assets/MANIFEST.json', G678_RELEASE_RUNTIME_LOCK.assets],
  ];
  if (g678ProductionBuild && G678_RELEASE_RUNTIME_LOCK.productionGrades) {
    inputs.push([G678_PRODUCTION_GRADE_REPORT, G678_RELEASE_RUNTIME_LOCK.productionGrades]);
  }
  for (const [name, expected] of inputs) {
    const bytes = readFileSync(path.join(webDirectory, G678_VERCEL_PREVIEW_INPUT_DIR, name));
    if (bytes.length !== expected.bytes || createHash('sha256').update(bytes).digest('hex') !== expected.sha256) {
      throw new Error(`G678_RUNTIME_INPUT_PIN_MISMATCH: ${name}`);
    }
    if (name === 'assets/MANIFEST.json') g678OpeningMedia = openingMediaIndex(JSON.parse(bytes.toString('utf8')));
  }
}
const g678CourseInputs = [
  `./${G678_VERCEL_PREVIEW_INPUT_DIR}/REGISTERED-COURSES.json`,
  ...(g678ProductionBuild && G678_RELEASE_RUNTIME_LOCK.productionGrades
    ? [`./${G678_VERCEL_PREVIEW_INPUT_DIR}/${G678_PRODUCTION_GRADE_REPORT}`] : []),
];
const g4L3WholeLessonPackageBuild =
  process.env.G4_L3_WHOLE_LESSON_PACKAGE === '1';
const g4L3WholeLessonPackageV31Build =
  g4L3WholeLessonPackageBuild
  && process.env.G4_L3_WHOLE_LESSON_PACKAGE_V3_1 === '1';
const g4L3WholeLessonPackageV32Build =
  g4L3WholeLessonPackageBuild
  && process.env.G4_L3_WHOLE_LESSON_PACKAGE_V3_2 === '1';
const g4L3WholeLessonPackageV33Build =
  g4L3WholeLessonPackageBuild
  && process.env.G4_L3_WHOLE_LESSON_PACKAGE_V3_3 === '1';
const g5L4WholeLessonPackageBuild =
  process.env.G5_L4_WHOLE_LESSON_PACKAGE === '1';
const localReferenceDiagnosticBuild =
  process.env.HELP_MATH_LOCAL_REFERENCE_DIAGNOSTIC === '1'
  && process.env.NODE_ENV === 'production'
  && process.env.VERCEL_ENV === undefined;
const clerkSyntheticBuild =
  process.env.HELP_MATH_CLERK_SYNTHETIC_BUILD
    === CLERK_SYNTHETIC_DIST_DIR_AUTHORIZATION
  && process.env.NODE_ENV === 'development'
  && process.env.VERCEL_ENV === undefined;
const currentJsCandidateQaBuild =
  process.env.HELP_MATH_CURRENT_JS_CANDIDATE_QA
    === CURRENT_JS_CANDIDATE_QA_AUTHORIZATION
  && process.env.CURRENT_JS_CANDIDATE_PROFILE_ENABLED === 'true'
  && process.env.NODE_ENV === 'development'
  && process.env.VERCEL_ENV === undefined;
const currentJsCandidateQaRewrites = currentJsCandidateAssetRecords().map(
  ({assetPath}) => ({
    source: `/flash-assets/${assetPath}`,
    destination: `/current-js-candidate-assets-internal/${assetPath}`,
  }),
);
const helpMathVercelProjectId =
  process.env.VERCEL_PROJECT_ID === 'prj_q3v5Ue0zCL1T9rzTFD21KpNc5tzu'
    ? process.env.VERCEL_PROJECT_ID
    : 'unavailable';
const helpMathVercelGitCommitSha =
  /^[0-9a-f]{40}$/.test(process.env.VERCEL_GIT_COMMIT_SHA ?? '')
    ? process.env.VERCEL_GIT_COMMIT_SHA!
    : 'unavailable';
const helpMathVercelDeploymentUrl = (() => {
  const raw = process.env.VERCEL_URL;
  if (!raw) return 'unavailable';
  try {
    const value = new URL(`https://${raw}`);
    if (
      value.protocol !== 'https:'
      || value.username !== ''
      || value.password !== ''
      || value.port !== ''
      || value.pathname !== '/'
      || value.search !== ''
      || value.hash !== ''
      || !value.hostname.endsWith('.vercel.app')
      || value.hostname !== raw
    ) {
      return 'unavailable';
    }
    return value.origin;
  } catch {
    return 'unavailable';
  }
})();
const novaFullStackFakeTransportRequested = [
  process.env.NOVA_TEST_FAKE_TRANSPORT_AUTHORIZATION,
  process.env.NOVA_TEST_FAKE_TRANSPORT_MODE,
  process.env.NOVA_TEST_FAKE_TRANSPORT_ORIGIN,
  process.env.NOVA_TEST_FAKE_TRANSPORT_RECEIPT_PATH,
].some((value) => value !== undefined);
const localClerkAuthBuild = isClerkLocalAuthConfigurationReady(process.env);
const localClerkScriptSources = localClerkAuthBuild ? LOCAL_CLERK_SCRIPT_SOURCES : '';
const localClerkConnectSources = localClerkAuthBuild ? LOCAL_CLERK_CONNECT_SOURCES : '';
const localClerkImageSources = localClerkAuthBuild ? LOCAL_CLERK_IMAGE_SOURCES : '';
const localClerkFrameSources = localClerkAuthBuild ? LOCAL_CLERK_FRAME_SOURCES : '';
if (g4L3WholeLessonPackageBuild && g5L4WholeLessonPackageBuild) {
  throw new Error(
    'G4 L3 and G5 L4 standalone package builds are mutually exclusive.',
  );
}
if (
  process.env.NODE_ENV === 'production' &&
  novaFullStackFakeTransportRequested
) {
  throw new Error(
    'Nova full-stack fake transport is forbidden in production builds.',
  );
}
if (
  process.env.G4_L3_WHOLE_LESSON_PACKAGE_V3_1 === '1'
  && !g4L3WholeLessonPackageBuild
) {
  throw new Error(
    'G4 L3 v3.1 package mode requires G4_L3_WHOLE_LESSON_PACKAGE=1.',
  );
}
if (
  process.env.G4_L3_WHOLE_LESSON_PACKAGE_V3_2 === '1'
  && !g4L3WholeLessonPackageBuild
) {
  throw new Error(
    'G4 L3 v3.2 package mode requires G4_L3_WHOLE_LESSON_PACKAGE=1.',
  );
}
if (
  process.env.G4_L3_WHOLE_LESSON_PACKAGE_V3_3 === '1'
  && !g4L3WholeLessonPackageBuild
) {
  throw new Error(
    'G4 L3 v3.3 package mode requires G4_L3_WHOLE_LESSON_PACKAGE=1.',
  );
}
if (
  [
    g4L3WholeLessonPackageV31Build,
    g4L3WholeLessonPackageV32Build,
    g4L3WholeLessonPackageV33Build,
  ].filter(Boolean).length > 1
) {
  throw new Error(
    'G4 L3 v3.1, v3.2, and v3.3 package modes are mutually exclusive.',
  );
}
const wholeLessonPackageBuild =
  g4L3WholeLessonPackageBuild || g5L4WholeLessonPackageBuild;
if (g678ReleaseBuild && (wholeLessonPackageBuild || localReferenceDiagnosticBuild)) {
  throw new Error('G678_RELEASE_RUNTIME_REQUIRES_ITS_OWN_BUILD_PROFILE');
}
if (localReferenceDiagnosticBuild && wholeLessonPackageBuild) {
  throw new Error(
    'The local reference diagnostic build and whole-lesson package builds are mutually exclusive.',
  );
}
if (
  clerkSyntheticBuild
  && (localReferenceDiagnosticBuild || wholeLessonPackageBuild)
) {
  throw new Error(
    'The Clerk synthetic dev build is mutually exclusive with diagnostic and package builds.',
  );
}
const wholeLessonPackageDistDir = g5L4WholeLessonPackageBuild
  ? '.next-g5-l4-package'
  : g4L3WholeLessonPackageV33Build
    ? '.next-g4-l3-package-v3-3'
    : g4L3WholeLessonPackageV32Build
      ? '.next-g4-l3-package-v3-2'
      : g4L3WholeLessonPackageV31Build
        ? '.next-g4-l3-package-v3-1'
        : '.next-g4-l3-package';

const securityHeaders = [
  {
    key: 'Content-Security-Policy',
    value: [
      "default-src 'self'",
      "base-uri 'self'",
      `connect-src 'self' https://challenges.cloudflare.com${localClerkConnectSources}`,
      "font-src 'self' data:",
      "form-action 'self'",
      "frame-ancestors 'none'",
      `frame-src 'self' https://challenges.cloudflare.com${localClerkFrameSources}`,
      `img-src 'self' data: blob:${localClerkImageSources}`,
      "object-src 'none'",
      `script-src 'self'${process.env.NODE_ENV === 'production' ? '' : " 'unsafe-inline' 'unsafe-eval' 'wasm-unsafe-eval'"} https://challenges.cloudflare.com${localClerkScriptSources}`,
      "style-src 'self' 'unsafe-inline'",
      "worker-src 'self' blob:"
    ].join('; ')
  },
  {key: 'Reporting-Endpoints', value: CSP_REPORTING_ENDPOINTS_HEADER},
  {key: 'Cross-Origin-Opener-Policy', value: 'same-origin-allow-popups'},
  // Nova voice input uses the browser's speech-recognition control. HELP Math
  // never receives the audio stream; only the learner-approved transcript is
  // posted to the same-origin Nova route. Device camera access stays blocked.
  {key: 'Permissions-Policy', value: 'camera=(), microphone=(self), geolocation=()'},
  {key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin'},
  {key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload'},
  {key: 'X-Content-Type-Options', value: 'nosniff'},
  {key: 'X-Frame-Options', value: 'DENY'}
];

// A single binding lets both release checks compare the complete provider
// tuple on every response without advertising the deployment host or IDs.
const deploymentProvenanceHeaders = [{
  key: 'X-Helpmath-Deployment-Digest',
  value: [helpMathVercelProjectId, helpMathVercelDeploymentUrl, helpMathVercelGitCommitSha].includes('unavailable')
    ? 'unavailable'
    : createHash('sha256').update(JSON.stringify([
        helpMathVercelProjectId, helpMathVercelDeploymentUrl, helpMathVercelGitCommitSha,
      ])).digest('hex'),
}];

const embeddedCourseAdapterHeaders = [
  {
    key: 'Content-Security-Policy',
    value: [
      "default-src 'self'",
      "base-uri 'self'",
      "connect-src 'none'",
      "font-src 'none'",
      "form-action 'none'",
      "frame-ancestors 'self'",
      "img-src 'self' data:",
      "object-src 'none'",
      "script-src 'self' 'unsafe-inline'",
      "style-src 'self' 'unsafe-inline'"
    ].join('; ')
  },
  {key: 'Content-Security-Policy-Report-Only', value: EMBEDDED_COURSE_ADAPTER_REPORT_ONLY_CSP},
  {key: 'Reporting-Endpoints', value: CSP_REPORTING_ENDPOINTS_HEADER},
  {key: 'Cross-Origin-Opener-Policy', value: 'same-origin-allow-popups'},
  {key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()'},
  {key: 'Referrer-Policy', value: 'no-referrer'},
  {key: 'X-Content-Type-Options', value: 'nosniff'},
  {key: 'X-Frame-Options', value: 'SAMEORIGIN'}
];

const legacyRedirects: NonNullable<NextConfig['redirects']> = async () => [
  {source: '/Home.htm', destination: '/', permanent: true},
  // Marketing and account pages are unpublished. Keep these bookmarks
  // usable without permanently assigning their meaning to the home page.
  ...[
    'About', 'AcademicLanguage', 'SIOP', 'Content', 'Standards', 'Evidence',
    'Awards', 'Resources', 'Sales', 'Trial', 'Purchasing', 'Login', 'TechSpecs',
  ].map((name) => ({source: `/${name}.htm`, destination: '/', permanent: false})),
];

const nextConfig: NextConfig = {
  // Keep the learner-facing local preview free of the development badge so
  // screenshot and projector review reflect the actual course surface.
  devIndicators: false,
  env: {
    HELP_MATH_TEXAS_PACKAGED: process.env.HELP_MATH_TEXAS_RELEASE === '1' ? '1' : '0',
    HELP_MATH_1751_PUBLIC_PRODUCTION_BUILD: public1751Build ? CURRENT_JS_1751_PUBLIC_PRODUCTION : '',
    HELP_MATH_CONTROLLED_CURRENT_JS_PREVIEW_BUILD: controlledCourseBuild
      ? CONTROLLED_CURRENT_JS_PREVIEW
      : '',
    HELP_MATH_CURRENT_JS_CANDIDATE_QA_BUILD: currentJsCandidateQaBuild
      ? CURRENT_JS_CANDIDATE_QA_AUTHORIZATION
      : '',
    HELP_MATH_G678_COMPILED_LOCAL_QA: g678CompiledLocalQaBuild ? '1' : '0',
    HELP_MATH_G678_PROTECTED_VERCEL_PREVIEW: g678ProtectedPreviewBuild ? '1' : '0',
    HELP_MATH_G678_PREVIEW_DEPLOYMENT_HOST: g678ProtectedPreviewBuild ? (process.env.VERCEL_URL ?? '') : '',
    HELP_MATH_G678_PREVIEW_BRANCH_HOST: g678ProtectedPreviewBuild ? (process.env.VERCEL_BRANCH_URL ?? '') : '',
    HELP_MATH_G678_CURRENT_JS_EXPERIENCE: g678ProductionBuild ? '1' : '0',
    HELP_MATH_G678_OPENING_MEDIA: JSON.stringify(g678OpeningMedia),
    HELP_MATH_G678_CURRENT_JS_DEPLOYMENT_HOST: g678ProductionBuild ? (process.env.VERCEL_URL ?? '') : '',
  },
  // 2,282 extra page modules: keep the Grades 6-8 build within one worker.
  ...(g678ReleaseBuild ? {experimental: {
    cpus: 1,
    parallelServerBuildTraces: false,
    parallelServerCompiles: false,
    preloadEntriesOnStart: false,
    webpackBuildWorker: true,
    webpackMemoryOptimizations: true,
  }} : {}),
  distDir: clerkSyntheticBuild
    ? CLERK_SYNTHETIC_DIST_DIR
    : currentJsCandidateQaBuild
      ? '.next-current-js-candidate-qa'
    : localReferenceDiagnosticBuild
      ? '.next-local-reference-diagnostic'
      : wholeLessonPackageBuild
        ? wholeLessonPackageDistDir
        : g678CompiledLocalQaBuild
          ? '.next-g678-compiled-local-qa'
        : '.next',
  output: wholeLessonPackageBuild || controlledCourseBuild
    ? 'standalone'
    : undefined,
  outputFileTracingRoot: path.resolve(webDirectory, '../..'),
  outputFileTracingIncludes: {
    ...(process.env.HELP_MATH_TEXAS_RELEASE === '1' ? {
      '/**/texas/**': ['./server-assets/texas-release/runtime.json'],
      '/api/texas/check': ['./server-assets/texas-release/runtime.json'],
    } : {}),
    ...(g678ProtectedPreviewBuild ? {
      '/**/migration-status/g678-course/**': [`./${G678_VERCEL_PREVIEW_INPUT_DIR}/REGISTERED-COURSES.json`],
    } : {}),
    ...(g678ReleaseBuild ? {
      // Webpack traces the proxy entry before Next renames it to middleware.
      proxy: [g678CompiledLocalQaBuild ? './.next-g678-compiled-local-qa/g678-core-scripts.json' : './.next/g678-core-scripts.json'],
    } : {}),
    ...(g678CompiledLocalQaBuild ? {
      '/**/courses/**': ['./.next-g678-compiled-local-qa/g678-opening-programs.json'],
    } : {}),
    ...(g678HostedRuntimeBuild ? {
      '/**/courses/**': [...g678CourseInputs, './.next/g678-opening-programs.json'],
      '/flash-assets/g678-local/**': [
        ...g678CourseInputs,
        `./${G678_VERCEL_PREVIEW_INPUT_DIR}/assets/MANIFEST.json`,
      ],
    } : {}),
    '/*': [
      ...(g678HostedRuntimeBuild ? [`./${G678_VERCEL_PREVIEW_INPUT_DIR}/REGISTERED-COURSES.json`] : []),
      '../../catalog/animations.json',
      '../../catalog/missing-references.json',
      '../../catalog/completion-ledger.json',
      '../../catalog/lesson-releases.json',
      '../../catalog/lesson-release-ledger.json',
      '../../catalog/lessons.json',
      '../../reports/g5-l4-source-scope-freeze.json',
      '../../apps/web/server-assets/flash-assets/courses/**/*.mp3',
    ],
  },
  outputFileTracingExcludes: {
    '*': [
      './public/texas-audio/**/*',
      '../../curriculum/texas/pilot/audio/**/*',
      '../../curriculum/texas/pilot/fresh-audio/**/*',
      // Grades 6-8 recordings are never part of a server function.
      './server-assets/math-corrections/**/*',
      './server-assets/math-revisions/**/*',
      ...(controlledCourseBuild ? [
        '../../work/**/*',
        '../../migrations/**/*',
        '../../source-assets/**/*',
        '../../private-archive/**/*',
        '../../candidate-evidence/**/*',
        '../../deployment/**/*',
        './candidate-assets/**/*',
        './public/current-js-preview-assets/**/*',
        './public/flash-assets/**/*',
      ] : []),
      ...(wholeLessonPackageBuild
        ? [
          '../../artifacts/**/*',
          '../../migrations/**/*',
          '../../private-archive/**/*',
          '../../source-assets/**/*',
        ]
        : []),
      '../../work/g4-l12-vb036-behavior-canvas-v1/**',
      '../../work/g4-l12-vb036-behavior-canvas-v2/**',
      '../../work/g4-l12-vb036-behavior-canvas-v3/**',
      '../../../../American Dream/g4-l12-vb036-pcm-calibration-20260905.a1ZKIn/**',
    ],
  },
  poweredByHeader: false,
  reactStrictMode: true,
  transpilePackages: ['@helpmath/demos'],
  async headers() {
    return [
      {
        source: '/:path*',
        headers: deploymentProvenanceHeaders,
      },
      ...(controlledCourseBuild ? [{
        // Issue #57: course files under public/ are static and already have
        // ETags. The site-wide no-store rule was the header browsers saw, so
        // repeat views re-downloaded them. Leave this prefix off that rule.
        // Do not mark it immutable: most of these paths are stable and the
        // bytes can change. An explicit revalidation header is set below so
        // the prefix cannot fall through to a long-lived cache.
        // Hashed lesson-renderers are also static under public/. Vercel applies
        // this headers() rule to those files, so they must stay off no-store
        // and receive the same private immutable policy as proxy.ts.
        source: '/((?!flash-assets/courses/|lesson-renderers/).*)',
        headers: [{key: 'Cache-Control', value: 'private, no-store, max-age=0'}],
      }, {
        source: '/:path*',
        ...(productionIndexingBuild ? {missing: [...NON_INDEXABLE_HOST_CONDITION]} : {}),
        headers: [{key: 'X-Robots-Tag', value: NOINDEX_HEADER_VALUE}],
      }] : []),
      // Issue #35 step 2: public 1751 documents may enter the browser's
      // back/forward cache. `private, no-cache` still forbids shared caches
      // and revalidates every normal navigation. APIs, assets and Next.js
      // internals and any dotted static file keep their own policies; controlled-preview builds are unchanged.
      // The proxy sets the same value on document responses.
      ...(public1751Build && !controlledPreviewBuild ? [{
        source: '/((?!api/|_next/|_vercel/|flash-assets/|current-js-preview-assets/|lesson-backgrounds/)[^.]*)',
        headers: [{key: 'Cache-Control', value: 'private, no-cache'}],
      }] : []),
      {
        source: controlledCourseBuild
          ? '/((?!flash-assets/courses/|current-js-preview-assets/).*)'
          : '/((?!flash-assets/courses/).*)',
        headers: securityHeaders
      },
      ...(controlledCourseBuild ? [{source: '/current-js-preview-assets/:path*', headers: embeddedCourseAdapterHeaders}] : []),
      {
        source: '/flash-assets/courses/:path*',
        headers: embeddedCourseAdapterHeaders
      },
      // Later than the site-wide no-store exclusion, earlier than the
      // host-composite no-store rule so that subtree still wins.
      ...(controlledCourseBuild ? [{
        source: '/flash-assets/courses/:path*',
        headers: [{key: 'Cache-Control', value: 'public, max-age=0, must-revalidate'}],
      }, {
        // Recording responses must never inherit the public script policy.
        source: '/flash-assets/courses/:recording(.*\\.mp3)',
        headers: [{key: 'Cache-Control', value: 'private, no-store, max-age=0'}],
      }] : []),
      {
        source:
          '/flash-assets/courses/shell-course-g04-l03-index-local/host-composite-assets/:path*',
        headers: [
          {key: 'Cache-Control', value: 'private, no-store, max-age=0'},
          {
            key: 'X-Robots-Tag',
            value: 'noindex, nofollow, noarchive, noimageindex',
          },
        ],
      },
      {
        // Content-hashed Canvas renderer variants. Match proxy.ts so Vercel
        // static delivery keeps the private immutable revisit cache.
        source: '/lesson-renderers/:file*',
        headers: [
          {key: 'Cache-Control', value: 'private, max-age=31536000, immutable'},
        ],
      },
      {
        // Content-hashed lesson backgrounds, verified at build time by
        // scripts/emit-hashed-lesson-backgrounds.mjs. Listed last so it
        // overrides the controlled build's site-wide no-store.
        source: '/lesson-backgrounds/:file*',
        headers: [
          {key: 'Cache-Control', value: 'public, max-age=31536000, immutable'},
        ],
      }
    ];
  },
  async rewrites() {
    return {
      beforeFiles: currentJsCandidateQaBuild
        ? currentJsCandidateQaRewrites
        : [],
      afterFiles: [],
      fallback: [],
    };
  },
  redirects: legacyRedirects,
  webpack(config, {webpack, isServer}) {
    if (isServer && process.env.HELP_MATH_TEXAS_RELEASE === '1') {
      // The proxy needs only file names and lengths. Never trace the audio
      // directory or the server-side teaching materials into middleware.
      const bundle = JSON.parse(readFileSync(path.join(webDirectory, 'server-assets/texas-release/runtime.json'), 'utf8'));
      const tracks = Object.values(bundle.data.tracks) as {name:string; bytes:number}[];
      const lengths = Object.fromEntries(tracks.map(t => [t.name,t.bytes]));
      config.plugins.push(new webpack.DefinePlugin({TEXAS_AUDIO_LENGTHS: JSON.stringify(lengths)}));
    }
    if (g678ReleaseBuild || process.env.VERCEL) {
      // The Texas pilot runs only on a local computer. Leaving its code out also
      // keeps the classroom file list, which open tabs rely on, unchanged.
      config.plugins.push(new webpack.NormalModuleReplacementPlugin(
        /\/components\/texas\/texas-pilot-page$/u,
        path.resolve(webDirectory, 'components/texas/texas-pilot-page.release-stub.ts'),
      ));
    }
    if (g678ReleaseBuild) {
      // The host resolves animations in a client effect. Keep the empty SSR
      // stub so server functions never load or trace the 2,282 page programs.
      if (!isServer) {
        // Keep Next's per-file content hashes. Open classrooms can request an
        // unchanged page or glossary for the first time after a deployment.

        // Webpack discovers the small route entry only after hydration starts.
        // Collect its hashed URL alongside the 44 opening imports so the first
        // document can request both without tracing the entire module catalog.
        const plugin = 'SharedCourseOpenings';
        config.plugins.push({
          apply(compiler: Webpack.Compiler) {
            let retained: Awaited<ReturnType<typeof retainPreviousFiles>> | null = null;
            compiler.hooks.afterEmit.tapPromise(plugin, async () => {
              if (retained) await verifyClassroomOutput(compiler.outputPath, retained, openingPlayerName);
            });
            compiler.hooks.thisCompilation.tap(plugin, (compilation: Webpack.Compilation) => {
              retained = null;
              compilation.hooks.processAssets.tapPromise({
                name: plugin,
                stage: webpack.Compilation.PROCESS_ASSETS_STAGE_REPORT,
              }, async () => {
                function clientEntry(route: string) {
                  const files: string[] = compilation.entrypoints.get(route)?.getFiles() ?? [];
                  const entry = files.find(file => file.startsWith('static/chunks/' + route + '-') && file.endsWith('.js'));
                  if (!entry) throw new Error('Missing shared lesson client entry: ' + route);
                  return entry;
                }
                const entry = clientEntry('app/[locale]/courses/shared/[lesson]/[moduleLesson]/page');
                const manifest: Record<string, {files: string[]}> =
                  JSON.parse(compilation.getAsset('react-loadable-manifest.json').source.source().toString());
                // Compare the lazy URLs with the live loader before switching domains.
                // The build log only needs the count and digest of public filenames.
                const lazyFiles = [...new Set(Object.values(manifest).flatMap(row => row.files))].sort();
                const digest = createHash('sha256').update(lazyFiles.join('\n')).digest('hex');
                console.info(`Classroom lazy assets: ${lazyFiles.length} SHA-256 ${digest}`);
                const programs: Record<string, string[]> = {};
                const prefix = '../../packages/demos/src/registry.openings.generated.ts -> ./modules/';
                for (const key of Object.keys(manifest)) {
                  if (key.startsWith(prefix)) programs[key.slice(prefix.length)] = [entry, ...manifest[key].files];
                }
                if (Object.keys(programs).length !== 44) throw new Error('Missing shared lesson opening imports');
                compilation.emitAsset('g678-opening-programs.json', new webpack.sources.RawSource(JSON.stringify(programs)));
                // Reuse the same public chunks requested by the HTML. Send only
                // the active player's extra files and the active opening program.
                const runtime: string[] = compilation.entrypoints.get('main-app')?.getFiles() ?? [];
                const playerFiles = (name: string): string[] =>
                  manifest['components/g678/course-players.tsx -> ./' + name].files;
                const generic = playerFiles('descriptor-driven-whole-lesson-player');
                const shared = playerFiles('g678-source-lesson-player').filter(file => generic.includes(file));
                if (g678ProductionBuild) {
                  retained = await retainPreviousFiles(
                    readFileSync(path.join(webDirectory, 'lib/g678-prior-files.json'), 'utf8'),
                    lazyFiles, shared, process.env.VERCEL_URL ?? '',
                    name => Buffer.from(compilation.getAsset(name).source.source()),
                    (name, bytes) => {
                      if (compilation.getAsset(name)) throw new Error('Previous classroom URL already occupied');
                      compilation.emitAsset(name, new webpack.sources.RawSource(bytes));
                    },
                  );
                }
                // The locale providers and shared client references from the home
                // entry both block hydration. The not-found entry does not.
                const locale = [clientEntry('app/[locale]/layout'), clientEntry('app/[locale]/page')];
                const common = [...new Set([...shared, ...runtime, ...locale])].filter(file => file.endsWith('.js'));
                const courses: Record<string, string[]> = {};
                for (const [id, opening] of Object.entries(programs)) {
                  const [, moduleCode, lesson] = id.split('-');
                  const player = playerFiles(openingPlayerName(moduleCode, Number(lesson.slice(1))));
                  courses[id] = [...new Set([...player, ...opening])].filter(file =>
                    file.endsWith('.js') && !common.includes(file));
                }
                compilation.emitAsset('g678-core-scripts.json',
                  new webpack.sources.RawSource(JSON.stringify({common, courses})));
              });
            });
          },
        });
        config.plugins.push(new webpack.NormalModuleReplacementPlugin(
          /^@helpmath\/demos\/local-only-animation-registry$/u,
          path.resolve(webDirectory, '../../packages/demos/src/local-only-animation-registry.ts'),
        ));
        config.plugins.push(new webpack.NormalModuleReplacementPlugin(
          /^\.\/(?:hfr\/)?canvas-glossary-catalog$/u,
          path.resolve(webDirectory, '../../packages/demos/.g678-glossary/index.js'),
        ));
        config.plugins.push(new webpack.NormalModuleReplacementPlugin(
          /^\.\/(?:hfr\/)?nms-l11-native-practice$/u,
          path.resolve(webDirectory, '../../packages/demos/src/hfr/nms-l11-native-practice.client.ts'),
        ));
        config.plugins.push(new webpack.NormalModuleReplacementPlugin(
          /^\.\/reviewed-page-index$/u,
          path.resolve(webDirectory, '../../packages/demos/.g678-glossary/reviewed-page-index.js'),
        ));
      }
      // A persistent cache of the full corpus is larger than the build itself.
      config.cache = false;
    }
    return config;
  },
};

export default nextConfig;

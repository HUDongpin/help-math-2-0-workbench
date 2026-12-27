import 'server-only';

import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {lstat, readFile, realpath} from 'node:fs/promises';
import path from 'node:path';

import {getWorkspaceRoot} from './catalog';
import {
  G678_VERCEL_PREVIEW_STORE_ID,
  g678VercelProductionStoreId,
  isG678CompiledLocalQaEnabled,
  isG678SharedCourseServed,
  isG678ProtectedVercelPreviewEnabled,
  matchG678CurrentJsExperienceCoursePath,
} from './g678-preview-policy';
import {
  G678_PRODUCTION_GRADE_REPORT,
  G678_RELEASE_RUNTIME_LOCK,
  G678_VERCEL_PREVIEW_INPUT_DIR,
} from './g678-release-runtime-lock';
import type {PageOnlyLessonPlayerDescriptor} from './whole-lesson-player-descriptor';
import reviewedReadings from './reviewed-math-readings.json';
import {resolveG678MathRecording} from './g678-math-recording';
import reviewedTerms from './reviewed-instruction-glossary.json';

type Digest = Readonly<{bytes: number; sha256: string}>;
const definitions: Readonly<Record<string, {en: string; es: string; labelEs?: string}>> = reviewedTerms;
type ReleaseAsset = Digest & Readonly<{path: string; sourceSha256: string}>;
type ReleaseCourse = Readonly<{
  moduleCode: string;
  lessonNumber: number;
  descriptor: PageOnlyLessonPlayerDescriptor;
  hfrPageCount: number;
  audioEnabled: boolean;
}>;

interface ReleaseAssets {
  readonly schemaVersion: 1;
  readonly kind: 'helpmath-g678-runtime-asset-pack-v1';
  readonly pages: Readonly<Record<string, {dataResource: string; sourceSha256: string}>>;
  readonly assets: Readonly<Record<string, ReleaseAsset>>;
}

interface ReleaseCourses {
  readonly schemaVersion: 1;
  readonly kind: 'helpmath-g678-registered-course-projection-v1';
  readonly checkpointSha256: string;
  readonly sourceManifestSha256: string;
  readonly lessons: readonly ReleaseCourse[];
}

const hash = (bytes: Buffer) => createHash('sha256').update(bytes).digest('hex');
const statKey = (value: Awaited<ReturnType<typeof lstat>>) =>
  [value.dev, value.ino, value.mode, value.nlink, value.size, value.mtimeMs, value.ctimeMs].join(':');
// The document, JSON and audio requests can now arrive concurrently. Share
// only verification of the same metadata file. Never cache a private response.
const documents = new Map<string, {identity: string; digest: string; pending: Promise<unknown>}>();

async function releaseRoot() {
  const hosted = Boolean(hostedStoreId());
  const configured = hosted
    ? path.join(getWorkspaceRoot(), 'apps/web', G678_VERCEL_PREVIEW_INPUT_DIR)
    : process.env.HELP_MATH_G678_RELEASE_RUNTIME_ROOT;
  assert((hosted || isG678CompiledLocalQaEnabled()) && configured && path.isAbsolute(configured)
    && path.resolve(configured) === configured, 'G6–G8 runtime requires a protected release profile');
  assert.equal(await realpath(configured), configured, 'G6–G8 release runtime root must be physical');
  return configured;
}

function hostedStoreId(): string | null {
  return isG678ProtectedVercelPreviewEnabled() ? G678_VERCEL_PREVIEW_STORE_ID : g678VercelProductionStoreId();
}

async function readDocument<T>(
  root: string, name: 'MANIFEST.json' | 'REGISTERED-COURSES.json' | typeof G678_PRODUCTION_GRADE_REPORT, pin: Digest,
): Promise<T> {
  const file = path.join(root, name);
  const before = await lstat(file);
  assert(before.isFile() && before.nlink === 1 && before.size === pin.bytes, 'G6–G8 release document size or file identity');
  const identity = statKey(before);
  const previous = documents.get(file);
  if (previous?.identity === identity && previous.digest === pin.sha256) {
    return previous.pending as Promise<T>;
  }
  const pending = readFile(file).then(async bytes => {
    const after = await lstat(file);
    assert.equal(statKey(after), identity, 'G6–G8 release document changed during read');
    assert.equal(hash(bytes), pin.sha256, 'G6–G8 release document fingerprint');
    return JSON.parse(bytes.toString('utf8')) as T;
  });
  documents.set(file, {identity, digest: pin.sha256, pending});
  try {
    return await pending;
  } catch (error) {
    if (documents.get(file)?.pending === pending) documents.delete(file);
    throw error;
  }
}

async function readCourseProjection(root: string) {
  const catalog = await readDocument<ReleaseCourses>(root, 'REGISTERED-COURSES.json', G678_RELEASE_RUNTIME_LOCK.courses);
  assert(catalog.schemaVersion === 1 && catalog.kind === 'helpmath-g678-registered-course-projection-v1' &&
    catalog.checkpointSha256 === G678_RELEASE_RUNTIME_LOCK.checkpointSha256 &&
    catalog.sourceManifestSha256 === G678_RELEASE_RUNTIME_LOCK.sourceManifestSha256 && catalog.lessons.length === 44,
  'G6–G8 release projection does not match the locked course scope');
  return catalog;
}

export async function readG678ReleaseCourse(moduleCode: string, lessonNumber: number): Promise<ReleaseCourse | undefined> {
  const catalog = await readCourseProjection(await releaseRoot());
  const course = catalog.lessons.find(lesson => lesson.moduleCode === moduleCode && lesson.lessonNumber === lessonNumber);
  // Both permitted profiles use the same locked catalog. Keep entry IDs and links intact.
  if (!course) return course;
  const glossary = course.descriptor.glossary.map(term => {
    if (!Object.hasOwn(definitions, term.id)) return term;
    const {en, es, labelEs} = definitions[term.id];
    return {
      ...term,
      definitions: {en, es},
      labels: labelEs ? {...term.labels, es: labelEs} : term.labels,
    };
  });
  return {...course, descriptor: {...course.descriptor, glossary}};
}

function isCompleteCurrentJsExperienceCourse(course: ReleaseCourse): boolean {
  const {descriptor, moduleCode, lessonNumber, hfrPageCount} = course;
  const route = '/courses/shared/' + moduleCode.toLowerCase() + '/' + lessonNumber;
  const prefix = 'shared-' + moduleCode.toLowerCase() + '-l' + String(lessonNumber).padStart(2, '0') + '-p';
  const pages = descriptor.pages;
  return Boolean(matchG678CurrentJsExperienceCoursePath(route)) &&
    descriptor.schemaVersion === 2 && descriptor.course.gradeScope === 'G6-G8-shared' &&
    descriptor.course.moduleCode === moduleCode && descriptor.course.lesson === lessonNumber &&
    descriptor.course.grade === 0 && descriptor.course.courseShellCount === 0 &&
    pages.length > 0 && pages.length === descriptor.course.activePageCount &&
    pages.length === descriptor.course.expectedReleaseMemberCount && pages.length === hfrPageCount &&
    pages.every((page, index) => {
      const ordinal = index + 1;
      return page.animationId === prefix + String(ordinal).padStart(3, '0') &&
        page.placementId === page.animationId && page.globalPageOrdinal === ordinal &&
        page.source.sourceOccurrence === ordinal && page.rendererAvailability.kind === 'registered' &&
        page.rendererAvailability.moduleKey === page.animationId;
    });
}

export async function readG678CurrentJsExperienceCourses(): Promise<readonly ReleaseCourse[]> {
  if (!isG678SharedCourseServed()) return [];
  const {lessons} = await readCourseProjection(await releaseRoot());
  assert(lessons.every(isCompleteCurrentJsExperienceCourse) &&
    new Set(lessons.map(course => course.moduleCode + ':' + course.lessonNumber)).size === 44 &&
    lessons.reduce((total, course) => total + course.descriptor.pages.length, 0) === 2282,
  'G6–G8 Current-JS experience does not match the exact authorized course roster');
  return lessons;
}

/** The public classroom and its asset handler admit the same complete, source-locked lesson. */
export async function readG678CurrentJsExperienceCourse(moduleCode: string, lessonNumber: number) {
  if (!isG678SharedCourseServed()) return undefined;
  const course = await readG678ReleaseCourse(moduleCode, lessonNumber);
  if (!course || !isCompleteCurrentJsExperienceCourse(course)) return undefined;
  const {descriptor} = course;
  const href = '/courses/shared/' + moduleCode.toLowerCase() + '/' + lessonNumber;
  const publicDescriptor: PageOnlyLessonPlayerDescriptor = {
    ...descriptor,
    course: {...descriptor.course, href},
    // Source fingerprints stay bound to the lesson and local progress. Raw
    // audit file paths are server-side evidence, not learner-facing inputs.
    source: {...descriptor.source, navigationContractPath: '', sourceXmlPath: '', candidateFreezeManifestPath: ''},
    glossary: descriptor.glossary.map(term => ({
      ...term,
      source: {
        en: {...term.source.en, path: ''},
        es: {...term.source.es, path: ''},
      },
    })),
  };
  return {...course, descriptor: publicDescriptor};
}

type GradeMappingRecord = Readonly<{
  moduleCode: string;
  lessonNumber: number;
  stableLessonKey: string;
  primaryGrade: 6 | 7 | 8;
  gradeTags: readonly (6 | 7 | 8)[];
  sourceManifestSha256: string;
  ready: boolean;
  status: string;
  blockers: readonly string[];
}>;

export async function readG678ProductionGrade(moduleCode: string, lessonNumber: number) {
  const pin = G678_RELEASE_RUNTIME_LOCK.productionGrades;
  if (!g678VercelProductionStoreId() || !pin) return undefined;
  const root = await releaseRoot();
  const [report, catalog] = await Promise.all([
    readDocument<{
      schemaVersion: number;
      artifactType: string;
      ccss: {status: string};
      summary: {gradeRouteGenerationAllowed: boolean};
      source: {sourceManifestSha256: string};
      records: readonly GradeMappingRecord[];
    }>(root, G678_PRODUCTION_GRADE_REPORT, pin),
    readCourseProjection(root),
  ]);
  if (report.schemaVersion !== 1 || report.artifactType !== 'help-math-g678-grade-mapping-readiness' ||
      report.ccss.status !== 'authority-approved' || report.summary.gradeRouteGenerationAllowed !== true ||
      report.source.sourceManifestSha256 !== G678_RELEASE_RUNTIME_LOCK.gradeSourceManifestSha256 ||
      report.records.length !== catalog.lessons.length) return undefined;
  const rows = new Map(report.records.map(row => [row.stableLessonKey, row]));
  const approved = catalog.lessons.every(course => {
    const key = 'shared-' + course.moduleCode.toLowerCase() + '-l' + String(course.lessonNumber).padStart(2, '0');
    const row = rows.get(key);
    return row?.moduleCode === course.moduleCode && row.lessonNumber === course.lessonNumber &&
      row.sourceManifestSha256 === report.source.sourceManifestSha256 && row.ready === true &&
      row.status === 'approved' && Array.isArray(row.blockers) && row.blockers.length === 0 &&
      [6, 7, 8].includes(row.primaryGrade) && Array.isArray(row.gradeTags) &&
      row.gradeTags.includes(row.primaryGrade) && row.gradeTags.every(grade => [6, 7, 8].includes(grade)) &&
      new Set(row.gradeTags).size === row.gradeTags.length;
  });
  return approved ? report.records.find(row => row.moduleCode === moduleCode && row.lessonNumber === lessonNumber) : undefined;
}

async function readPrivateBlob(asset: ReleaseAsset, storeId: string) {
  if (!Number.isSafeInteger(asset.bytes) || asset.bytes <= 0 ||
      asset.bytes > G678_RELEASE_RUNTIME_LOCK.maxObjectBytes) return undefined;
  const {getVercelOidcTokenSync} = await import('@vercel/oidc');
  let oidcToken: string;
  try {
    oidcToken = getVercelOidcTokenSync();
  } catch {
    console.warn('G678 private runtime workload identity unavailable');
    return undefined;
  }
  if (!oidcToken.trim() || oidcToken.includes(',')) return undefined;

  const {get} = await import('@vercel/blob');
  const result = await get(asset.path, {
    access: 'private',
    oidcToken,
    storeId,
    headers: {'Accept-Encoding': 'identity'},
    abortSignal: AbortSignal.timeout(25_000),
  }).catch(() => {
    console.warn('G678 private runtime Blob request failed');
    return null;
  });
  if (!result || result.statusCode !== 200) return undefined;

  // The SDK reports zero when Content-Length is absent. The complete stream
  // must still match the locked byte count and digest below.
  if (result.blob.pathname !== asset.path || (result.blob.size !== 0 && result.blob.size !== asset.bytes)) {
    console.warn('G678 private runtime Blob response metadata mismatch');
    await result.stream.cancel().catch(() => undefined);
    return undefined;
  }

  const reader = result.stream.getReader();
  const bytes = Buffer.alloc(asset.bytes);
  let offset = 0;
  try {
    for (;;) {
      const {done, value} = await reader.read();
      if (done) break;
      if (offset + value.byteLength > bytes.length) {
        await reader.cancel().catch(() => undefined);
        return undefined;
      }
      bytes.set(value, offset);
      offset += value.byteLength;
    }
  } finally {
    reader.releaseLock();
  }
  return offset === bytes.length && hash(bytes) === asset.sha256 ? {bytes, sha256: asset.sha256} : undefined;
}

export async function readG678ReleaseAsset(
  animationId: string,
  resource: string,
) {
  const storeId = hostedStoreId();
  const root = path.join(await releaseRoot(), 'assets');
  assert.equal(await realpath(root), root, 'G6–G8 release asset root must be physical');
  const manifest = await readDocument<ReleaseAssets>(root, 'MANIFEST.json', G678_RELEASE_RUNTIME_LOCK.assets);
  assert(manifest.schemaVersion === 1 && manifest.kind === 'helpmath-g678-runtime-asset-pack-v1',
    'G6–G8 release asset manifest format');
  const page = Object.hasOwn(manifest.pages, animationId) ? manifest.pages[animationId] : undefined;
  const key = `${animationId}/${resource}`;
  const asset = Object.hasOwn(manifest.assets, key) ? manifest.assets[key] : undefined;
  if (!asset && page && resource.startsWith('media/math-')) {
    const recording = resolveG678MathRecording(manifest, reviewedReadings, animationId, resource);
    if (!recording || recording.local.bytes > G678_RELEASE_RUNTIME_LOCK.maxObjectBytes) return undefined;
    if (storeId) return readPrivateBlob(recording.object, storeId);
    const {readBoundG678LocalRuntimeAsset} = await import('./g678-local-runtime-asset.server');
    return readBoundG678LocalRuntimeAsset({
      binding: {...recording.local, animationId, url: `/flash-assets/g678-local/${animationId}/hfr/${resource}`},
      workspaceRoot: path.join(getWorkspaceRoot(), 'apps/web/server-assets/math-corrections'),
      runtimeRelativeRoot: 'objects',
    });
  }
  if (!page || !asset || asset.sourceSha256 !== page.sourceSha256) return undefined;
  if (!/^[a-f0-9]{64}$/u.test(asset.sha256) || asset.path !== `objects/${asset.sha256.slice(0, 2)}/${asset.sha256}`) return undefined;

  if (storeId) return readPrivateBlob(asset, storeId);
  const {readBoundG678LocalRuntimeAsset} = await import('./g678-local-runtime-asset.server');
  return readBoundG678LocalRuntimeAsset({
    binding: {...asset, animationId, url: `/flash-assets/g678-local/${animationId}/hfr/${resource}`},
    workspaceRoot: root,
    runtimeRelativeRoot: 'objects',
  });
}

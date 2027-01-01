import 'server-only';

import {lessonDisplay} from './lesson-display';

import {
  NovaTutorPolicyConfigurationError,
  findNovaTutorCoursePolicy,
  novaTutorCourseIsLearnerAvailable,
  resolveNovaTutorServerPolicy,
  resolveTexasNovaCapabilities,
  type NovaCapabilitiesEnvironment,
} from './nova-capabilities.server';
import {
  NovaFrameNormalizationError,
  normalizeNovaTutorFrame,
  type NormalizedNovaTutorFrame,
} from './nova-frame-normalization.server';
import {NovaProviderError} from './nova-openrouter.server';
import type {NovaSkillLevel, NovaTutorTransportRequest} from './nova-request-schema';
import {TEXAS_RELEASE_PREFIX, texasReleaseId, texasTutorPage} from './texas-nova';
import type {PilotData} from './texas-pilot';
import {
  tutorPageContext,
  type TutorPageContext,
} from './tutor-integration';
import {findWholeLessonCourseRegistration} from
  './whole-lesson-course-registry';

const resolvedNovaTutorRequestBrand = Symbol('ResolvedNovaTutorRequest');

export interface ResolvedNovaTutorPageContext extends TutorPageContext {
  readonly placementId: string;
  readonly courseTitle: string;
  readonly courseTitleEnglish: string;
  readonly courseTitleSpanish: string | null;
  readonly courseTitleUsesEnglishFallback: boolean;
  readonly sectionTitleEnglish: string;
  readonly sectionTitleSpanish: string | null;
  readonly sectionTitleUsesEnglishFallback: boolean;
}

export interface ResolvedNovaTutorRequest {
  readonly [resolvedNovaTutorRequestBrand]: true;
  /** The teacher turned Spanish language support off. */
  readonly englishOnly?: true;
  readonly locale: 'en' | 'es';
  readonly mode: 'focus';
  readonly message: string;
  readonly history: readonly Readonly<{
    role: 'user' | 'assistant';
    text: string;
  }>[];
  readonly context: ResolvedNovaTutorPageContext;
  readonly pageText?: string;
  /** Texas lessons only: the skill on this page and how sure HELP Math is. */
  /** The scored question is answered, so Nova may explain it in full. */
  readonly answered?: true;
  readonly skill?: Readonly<{code: string; unit: string; level: NovaSkillLevel}>;
  readonly frame?: NormalizedNovaTutorFrame;
}

export type NovaTutorRequestResolutionFailure =
  | 'not-configured'
  | 'course-not-available'
  | 'canonical-mismatch'
  | 'frame-not-available'
  | 'invalid-frame'
  | 'registry-unavailable';

/** Contains no learner text, frame bytes, provider values, or registry data. */
export class NovaTutorRequestResolutionError extends Error {
  constructor(readonly failure: NovaTutorRequestResolutionFailure) {
    super(`Nova Tutor request resolution failed: ${failure}`);
    this.name = 'NovaTutorRequestResolutionError';
  }
}

function resolutionFailure(
  failure: NovaTutorRequestResolutionFailure,
): never {
  throw new NovaTutorRequestResolutionError(failure);
}

const canonicalContextFields = [
  'releaseId',
  'grade',
  'lesson',
  'animationId',
  'sectionCode',
  'sectionTitle',
  'globalPageOrdinal',
  'activePageCount',
  'pageTitle',
  'pageTitleEnglish',
  'pageTitleSpanish',
  'locale',
  'pageTitleUsesEnglishFallback',
  'assessment',
] as const satisfies readonly (keyof TutorPageContext)[];

function transportContextMatchesCanonical(
  transport: NovaTutorTransportRequest['context'],
  canonical: TutorPageContext,
) {
  return canonicalContextFields.every(
    (field) => transport[field] === canonical[field],
  );
}

/**
 * A Texas lesson is not a registered course. The caller passes its content
 * only for an allowed local request, so elsewhere this is an unknown course.
 */
function resolveTexasNovaRequest(
  request: NovaTutorTransportRequest,
  environment: NovaCapabilitiesEnvironment,
  englishOnly: boolean,
  pilot: PilotData | null,
): ResolvedNovaTutorRequest {
  const topic = pilot?.topics.find(
    (candidate) => texasReleaseId(candidate) === request.context.releaseId,
  );
  const page = topic && texasTutorPage(topic, request.context.animationId, request.locale);
  if (
    !page || !request.skillLevel ||
    (request.answered && !page.context.assessment) ||
    !transportContextMatchesCanonical(request.context, page.context)
  ) return resolutionFailure('canonical-mismatch');
  if (request.frame) return resolutionFailure('frame-not-available');
  if (!resolveTexasNovaCapabilities(topic, environment).text) {
    return resolutionFailure('not-configured');
  }
  return Object.freeze({
    [resolvedNovaTutorRequestBrand]: true as const,
    ...(englishOnly ? {englishOnly: true as const} : {}),
    locale: request.locale,
    mode: 'focus',
    message: request.message,
    history: Object.freeze(request.history.map((entry) =>
      Object.freeze({role: entry.role, text: entry.text})
    )),
    context: Object.freeze({
      ...page.context,
      placementId: page.context.animationId,
      courseTitle: topic.title[request.locale === 'es' ? 1 : 0],
      courseTitleEnglish: topic.title[0],
      courseTitleSpanish: topic.title[1],
      courseTitleUsesEnglishFallback: false,
      sectionTitleEnglish: page.sections[0],
      sectionTitleSpanish: page.sections[1],
      sectionTitleUsesEnglishFallback: false,
    }),
    ...(request.answered ? {answered: true as const} : {}),
    skill: Object.freeze({code: page.skill, unit: page.unit, level: request.skillLevel}),
    ...(request.pageText ? {pageText: request.pageText} : {}),
  });
}

/**
 * Resolve browser transport data against the exact registered course, source
 * occurrence, localized labels, rollout policy, and learner-visible release.
 * Only this branded result may cross into the provider adapter.
 */
export async function resolveNovaTutorRequest(
  request: NovaTutorTransportRequest,
  environment: NovaCapabilitiesEnvironment = process.env,
  {englishOnly = false, texasPilot = null}: Readonly<{
    englishOnly?: boolean;
    texasPilot?: PilotData | null;
  }> = {},
): Promise<ResolvedNovaTutorRequest> {
  if (request.context.releaseId.startsWith(TEXAS_RELEASE_PREFIX)) {
    return resolveTexasNovaRequest(request, environment, englishOnly, texasPilot);
  }
  // No other lesson has a mastery estimate or reports an answer, so either
  // one there is made up.
  if (request.skillLevel || request.answered) return resolutionFailure('canonical-mismatch');
  const policyEntry = findNovaTutorCoursePolicy(request.context);
  if (!policyEntry) return resolutionFailure('canonical-mismatch');

  const registration = findWholeLessonCourseRegistration(
    request.context.grade,
    request.context.lesson,
  );
  if (
    !registration ||
    registration.descriptor.releaseId !== policyEntry.releaseId ||
    registration.descriptor.descriptorId !== policyEntry.descriptorId
  ) {
    return resolutionFailure('registry-unavailable');
  }

  const descriptor = registration.descriptor;
  if (!descriptor.support.locales.includes(request.locale)) {
    return resolutionFailure('registry-unavailable');
  }

  const page = descriptor.pages[request.context.globalPageOrdinal - 1];
  if (
    !page ||
    page.globalPageOrdinal !== request.context.globalPageOrdinal ||
    page.animationId !== request.context.animationId
  ) {
    return resolutionFailure('canonical-mismatch');
  }
  const section = descriptor.sections.find(
    (candidate) => candidate.code === page.sectionCode,
  );
  if (!section) return resolutionFailure('registry-unavailable');

  const pageLabel = page.labels[request.locale];
  const sectionLabel = section.labels[request.locale];
  const canonicalContext = tutorPageContext({
    releaseId: descriptor.releaseId,
    grade: descriptor.course.grade,
    lesson: descriptor.course.lesson,
    animationId: page.animationId,
    sectionCode: page.sectionCode,
    sectionTitle: sectionLabel.text,
    globalPageOrdinal: page.globalPageOrdinal,
    activePageCount: descriptor.course.activePageCount,
    pageTitle: pageLabel.text,
    pageTitleEnglish: page.labels.en.text,
    pageTitleSpanish: page.labels.es.usesEnglishFallback
      ? null
      : page.labels.es.text,
    locale: request.locale,
    pageTitleUsesEnglishFallback: pageLabel.usesEnglishFallback,
  });
  if (!transportContextMatchesCanonical(request.context, canonicalContext)) {
    return resolutionFailure('canonical-mismatch');
  }

  let serverPolicy: ReturnType<typeof resolveNovaTutorServerPolicy>;
  try {
    serverPolicy = resolveNovaTutorServerPolicy(environment);
  } catch (error) {
    if (
      error instanceof NovaProviderError ||
      error instanceof NovaTutorPolicyConfigurationError
    ) {
      return resolutionFailure('not-configured');
    }
    throw error;
  }

  if (
    environment.MODERN_WIDE_SHELL_ENABLED !== 'true' ||
    !descriptor.visualSkin.presentations?.includes('modern-wide')
  ) {
    return resolutionFailure('course-not-available');
  }

  let learnerAvailable: boolean;
  try {
    learnerAvailable = novaTutorCourseIsLearnerAvailable({
      grade: policyEntry.grade,
      lesson: policyEntry.lesson,
      releaseId: policyEntry.releaseId,
      environment,
    });
  } catch {
    return resolutionFailure('registry-unavailable');
  }
  if (
    !policyEntry.textEligible ||
    !serverPolicy.courseReleaseIds.has(policyEntry.releaseId) ||
    !learnerAvailable
  ) {
    return resolutionFailure('course-not-available');
  }

  let normalizedFrame: NormalizedNovaTutorFrame | undefined;
  if (request.frame) {
    if (
      !policyEntry.currentLessonFrameEligible ||
      !serverPolicy.currentLessonFrame
    ) {
      return resolutionFailure('frame-not-available');
    }
    if (
      request.frame.releaseId !== descriptor.releaseId ||
      request.frame.globalPageOrdinal !== page.globalPageOrdinal ||
      request.frame.animationId !== page.animationId
    ) {
      return resolutionFailure('canonical-mismatch');
    }
    try {
      normalizedFrame = await normalizeNovaTutorFrame(request.frame);
    } catch (error) {
      if (error instanceof NovaFrameNormalizationError) {
        return resolutionFailure('invalid-frame');
      }
      throw error;
    }
  }

  const display = lessonDisplay(descriptor.course.grade, descriptor.course.lesson);
  const courseLabel = descriptor.course.labels[request.locale];
  const context: ResolvedNovaTutorPageContext = Object.freeze({
    ...canonicalContext,
    placementId: page.placementId ?? page.animationId,
    courseTitle: display[request.locale] ?? courseLabel.text,
    courseTitleEnglish: display.en ?? descriptor.course.labels.en.text,
    courseTitleSpanish: display.es ?? (descriptor.course.labels.es.usesEnglishFallback
      ? null
      : descriptor.course.labels.es.text),
    courseTitleUsesEnglishFallback: !display[request.locale] && courseLabel.usesEnglishFallback,
    sectionTitleEnglish: section.labels.en.text,
    sectionTitleSpanish: section.labels.es.usesEnglishFallback
      ? null
      : section.labels.es.text,
    sectionTitleUsesEnglishFallback: sectionLabel.usesEnglishFallback,
  });

  return Object.freeze({
    [resolvedNovaTutorRequestBrand]: true as const,
    ...(englishOnly ? {englishOnly: true as const} : {}),
    locale: request.locale,
    mode: 'focus',
    message: request.message,
    history: Object.freeze(request.history.map((entry) =>
      Object.freeze({role: entry.role, text: entry.text})
    )),
    context,
    ...(request.pageText ? {pageText: request.pageText} : {}),
    ...(normalizedFrame ? {frame: normalizedFrame} : {}),
  });
}

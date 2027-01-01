import {hasAnimationModule} from '@helpmath/demos/animation-registry';

import animationsCatalogDocument from '../../../catalog/animations.json' with {type: 'json'};
import lessonsCatalogDocument from '../../../catalog/lessons.json' with {type: 'json'};
import crossGradeAuditDocument from '../../../reports/g3-l2-cross-grade-factory-audit.json' with {type: 'json'};
import type {
  PageOnlyLessonPlayerDescriptor,
  SourceBoundLabel,
} from './whole-lesson-player-descriptor';

const RELEASE_ID =
  'lesson-g03-l02-addition-subtraction-page-only-current-js';
const SOURCE_XML_PATH = 'HELP_COURSES/ELMGR3/L2/index.xml';
const SOURCE_XML_SHA256 =
  'abc87f1335090d1ff1169f94427b4aaa927a0916a1d45565ffa5902f2bf14f27';
const CALIBRATION_ID = 'g3-l2-page-only-current-js-70-v1';
const PAGE_COUNT = 70;
const SHA256 = /^[a-f0-9]{64}$/;

type JsonRecord = Record<string, unknown>;

const record = (value: unknown): JsonRecord | null =>
  value !== null && typeof value === 'object' && !Array.isArray(value)
    ? value as JsonRecord
    : null;

const nonEmpty = (value: unknown): string | null =>
  typeof value === 'string' && value.trim() === value && value.length > 0
    ? value
    : null;

function sourceBoundLabel(
  english: string,
  spanish: string | null,
  locale: 'en' | 'es',
): SourceBoundLabel {
  return locale === 'es' && spanish
    ? Object.freeze({
        text: spanish,
        sourceLanguage: 'es',
        sourceStatus: 'exact-page-title' as const,
        usesEnglishFallback: false,
      })
    : Object.freeze({
        text: english,
        sourceLanguage: 'en',
        sourceStatus: locale === 'es'
          ? 'missing-page-level-spanish-title' as const
          : 'exact-page-title' as const,
        usesEnglishFallback: locale === 'es',
      });
}

interface ParsedPage {
  readonly animationId: string;
  readonly assetId: string;
  readonly globalPageOrdinal: number;
  readonly sectionCode: string;
  readonly sectionPageOrdinal: number;
  readonly titleEnglish: string;
  readonly titleSpanish: string | null;
  readonly targetObjectId: number;
}

export function parseG3L2DescriptorPages(): readonly ParsedPage[] | null {
  const catalog = record(animationsCatalogDocument);
  const audit = record(crossGradeAuditDocument);
  if (
    catalog?.schemaVersion !== 1 ||
    !Array.isArray(catalog.animations) ||
    audit?.schemaVersion !== 1 ||
    !Array.isArray(audit.members) ||
    audit.members.length !== PAGE_COUNT
  ) {
    return null;
  }
  const auditById = new Map(audit.members.map((value) => {
    const member = record(value);
    return [nonEmpty(member?.animationId), member] as const;
  }));
  const pages: ParsedPage[] = [];
  for (const value of catalog.animations) {
    const animation = record(value);
    const classification = record(animation?.classification);
    const section = record(classification?.section);
    const source = record(animation?.source);
    const references = record(animation?.references);
    const courseXml = Array.isArray(references?.courseXml)
      ? references.courseXml.map(record).filter(Boolean)
      : [];
    const matching = courseXml.filter(
      (reference) => reference?.sourceXmlPath === SOURCE_XML_PATH,
    );
    if (matching.length === 0) continue;
    const animationId = nonEmpty(animation?.animationId);
    const assetId = nonEmpty(animation?.assetId);
    const swfSha256 = nonEmpty(source?.sha256);
    const titleEnglish = nonEmpty(classification?.titleEnglish) ??
      nonEmpty(classification?.titleDisplay);
    const titleSpanish = nonEmpty(classification?.titleSpanish);
    const member = animationId ? auditById.get(animationId) : null;
    const target = record(member?.target);
    const page = record(classification?.page);
    const occurrence = matching.length === 1
      ? matching[0]?.occurrence
      : null;
    if (
      !animationId ||
      !assetId ||
      !swfSha256 ||
      !SHA256.test(swfSha256) ||
      assetId !== `swf-${swfSha256}` ||
      animation?.canonicalAnimationId !== animationId ||
      record(animation?.flags)?.referenced !== true ||
      record(animation?.flags)?.unreferenced !== false ||
      record(animation?.flags)?.variant !== false ||
      record(animation?.flags)?.shell !== false ||
      classification?.collection !== 'course' ||
      classification.grade !== 3 ||
      classification.lesson !== 2 ||
      !section ||
      !nonEmpty(section.code) ||
      !titleEnglish ||
      !Number.isSafeInteger(page?.ordinal) ||
      !Number.isSafeInteger(occurrence) ||
      !member ||
      member.ordinal !== occurrence ||
      !Number.isSafeInteger(target?.objectId) ||
      !hasAnimationModule(animationId)
    ) {
      return null;
    }
    pages.push(Object.freeze({
      animationId,
      assetId,
      globalPageOrdinal: Number(occurrence),
      sectionCode: String(section.code),
      sectionPageOrdinal: Number(page!.ordinal),
      titleEnglish,
      titleSpanish,
      targetObjectId: Number(target!.objectId),
    }));
  }
  pages.sort((left, right) =>
    left.globalPageOrdinal - right.globalPageOrdinal,
  );
  if (
    pages.length !== PAGE_COUNT ||
    pages.some((page, index) => page.globalPageOrdinal !== index + 1) ||
    new Set(pages.map(({animationId}) => animationId)).size !== PAGE_COUNT
  ) {
    return null;
  }
  return Object.freeze(pages);
}

export function parseG3L2DescriptorSections(pages: readonly ParsedPage[]) {
  const catalog = record(lessonsCatalogDocument);
  if (catalog?.schemaVersion !== 1 || !Array.isArray(catalog.lessons)) {
    return null;
  }
  const matches = catalog.lessons.map(record).filter(
    (lesson) => lesson?.grade === 3 && lesson.lesson === 2,
  );
  if (matches.length !== 1) return null;
  const lesson = matches[0]!;
  if (
    lesson.path !== SOURCE_XML_PATH ||
    lesson.sha256 !== SOURCE_XML_SHA256 ||
    lesson.titleDisplay !== 'Addition and Subtraction' ||
    lesson.pageReferenceCount !== PAGE_COUNT ||
    lesson.sectionCount !== 8 ||
    !Array.isArray(lesson.sections) ||
    lesson.sections.length !== 8
  ) {
    return null;
  }
  const sections = lesson.sections.map((value, index) => {
    const sourceSection = record(value);
    const code = nonEmpty(sourceSection?.code);
    const titleEnglish = nonEmpty(sourceSection?.titleEnglish);
    const titleSpanish = nonEmpty(sourceSection?.titleSpanish);
    const sectionPages = code
      ? pages.filter((page) => page.sectionCode === code)
      : [];
    if (
      sourceSection?.number !== index + 1 ||
      !code ||
      !titleEnglish ||
      !titleSpanish ||
      sourceSection.pageReferenceCount !== sectionPages.length ||
      sectionPages.length === 0 ||
      sectionPages.some(
        (page, pageIndex) => page.sectionPageOrdinal !== pageIndex + 1,
      )
    ) {
      return null;
    }
    return Object.freeze({
      order: index + 1,
      code,
      activePageCount: sectionPages.length,
      firstActiveAnimationId: sectionPages[0]!.animationId,
      labels: Object.freeze({
        en: Object.freeze({
          text: titleEnglish,
          sourceLanguage: 'en' as const,
          sourceStatus: 'exact-course-xml' as const,
          usesEnglishFallback: false,
        }),
        es: Object.freeze({
          text: titleSpanish,
          sourceLanguage: 'es' as const,
          sourceStatus: 'exact-course-xml' as const,
          usesEnglishFallback: false,
        }),
      }),
    });
  });
  return sections.some((section) => section === null)
    ? null
    : Object.freeze(sections as NonNullable<(typeof sections)[number]>[]);
}

/**
 * The Your World pages draw a photo scene in the middle of the 800 x 600
 * stage and leave the rest as plain stage colour. Every frame of each page's
 * main timeline was rendered with its registered renderer on 2027-01-01 and
 * compared with the stage colour: the four pages together draw only inside
 * x 75..742 and y 87..477. The focus area is that rectangle plus 4 px.
 * A page added here must be measured the same way first.
 */
const YOUR_WORLD_FOCUS_AREA = Object.freeze({
  left: 71,
  top: 83,
  width: 676,
  height: 399,
});
const YOUR_WORLD_FOCUS_AREA_PAGES: ReadonlySet<string> = new Set([
  'course-g03-l02-rw-002',
  'course-g03-l02-rw-003',
  'course-g03-l02-rw-004',
  'course-g03-l02-rw-005',
]);

/**
 * The 13 Important Words pages were measured the same way on 2027-01-01.
 * They use different parts of the stage, from x 74..507 on the narrowest to
 * x 98..792 on the widest. One shared rectangle is used for the section, the
 * union of all 13 (x 71..792, y 26..482) plus 4 px, so that text keeps one
 * size from page to page and no page is enlarged far past its 800 x 600
 * backing store.
 */
const IMPORTANT_WORDS_FOCUS_AREA = Object.freeze({
  left: 67,
  top: 22,
  width: 730,
  height: 465,
});
const IMPORTANT_WORDS_FOCUS_AREA_PAGES: ReadonlySet<string> = new Set([
  'course-g03-l02-vb-002',
  'course-g03-l02-vb-003',
  'course-g03-l02-vb-004',
  'course-g03-l02-vb-005',
  'course-g03-l02-vb-006',
  'course-g03-l02-vb-007',
  'course-g03-l02-vb-008',
  'course-g03-l02-vb-009',
  'course-g03-l02-vb-010',
  'course-g03-l02-vb-011',
  'course-g03-l02-vb-012',
  'course-g03-l02-vb-013',
  'course-g03-l02-vb-014',
]);

/**
 * The 31 Learn It pages were measured the same way on 2027-01-01. Some
 * artwork reaches the left stage edge, so the full width is kept; together
 * the pages draw only inside y 82..494 (x 0..780). The shared rectangle
 * trims the empty bands above and below, plus 4 px.
 */
const LEARN_IT_FOCUS_AREA = Object.freeze({
  left: 0,
  top: 78,
  width: 800,
  height: 421,
});
const LEARN_IT_FIRST_PAGE = 2;
const LEARN_IT_LAST_PAGE = 32;
const LEARN_IT_FOCUS_AREA_PAGES: ReadonlySet<string> = new Set(
  Array.from(
    {length: LEARN_IT_LAST_PAGE - LEARN_IT_FIRST_PAGE + 1},
    (_, index) =>
      `course-g03-l02-in-${String(index + LEARN_IT_FIRST_PAGE).padStart(3, '0')}`,
  ),
);

/**
 * The 9 Try It pages were measured the same way on 2027-01-01. Together they
 * draw only inside x 21..784 and y 84..499. The shared rectangle is that
 * union plus 4 px.
 */
const TRY_IT_FOCUS_AREA = Object.freeze({
  left: 17,
  top: 80,
  width: 772,
  height: 424,
});
const TRY_IT_FIRST_PAGE = 2;
const TRY_IT_LAST_PAGE = 10;
const TRY_IT_FOCUS_AREA_PAGES: ReadonlySet<string> = new Set(
  Array.from(
    {length: TRY_IT_LAST_PAGE - TRY_IT_FIRST_PAGE + 1},
    (_, index) =>
      `course-g03-l02-ti-${String(index + TRY_IT_FIRST_PAGE).padStart(3, '0')}`,
  ),
);

/**
 * The 2 Play It pages were measured the same way on 2027-01-01. Together
 * they draw only inside x 61..758 and y 87..487. The shared rectangle is
 * that union plus 4 px.
 */
const PLAY_IT_FOCUS_AREA = Object.freeze({
  left: 57,
  top: 83,
  width: 706,
  height: 409,
});
const PLAY_IT_FOCUS_AREA_PAGES: ReadonlySet<string> = new Set([
  'course-g03-l02-gs-002',
  'course-g03-l02-gs-003',
]);

/**
 * The 7 Practice Test pages were measured the same way on 2027-01-01.
 * Together they draw only inside x 38..756 and y 79..489. The shared
 * rectangle is that union plus 4 px.
 */
const PRACTICE_TEST_FOCUS_AREA = Object.freeze({
  left: 34,
  top: 75,
  width: 727,
  height: 419,
});
const PRACTICE_TEST_FIRST_PAGE = 2;
const PRACTICE_TEST_LAST_PAGE = 8;
const PRACTICE_TEST_FOCUS_AREA_PAGES: ReadonlySet<string> = new Set(
  Array.from(
    {length: PRACTICE_TEST_LAST_PAGE - PRACTICE_TEST_FIRST_PAGE + 1},
    (_, index) =>
      `course-g03-l02-ts-${
        String(index + PRACTICE_TEST_FIRST_PAGE).padStart(3, '0')
      }`,
  ),
);

/**
 * The 3 Final Quiz pages were measured the same way on 2027-01-01. Together
 * they draw only inside x 42..779 and y 81..486. The shared rectangle is
 * that union plus 4 px.
 */
const FINAL_QUIZ_FOCUS_AREA = Object.freeze({
  left: 38,
  top: 77,
  width: 746,
  height: 414,
});
const FINAL_QUIZ_FOCUS_AREA_PAGES: ReadonlySet<string> = new Set([
  'course-g03-l02-fq-001',
  'course-g03-l02-fq-002',
  'course-g03-l02-fq-003',
]);

/**
 * The single Introduction page was measured the same way on 2027-01-01. It
 * draws only inside x 83..765 and y 98..432. The rectangle is that area
 * plus 4 px.
 */
const INTRODUCTION_FOCUS_AREA = Object.freeze({
  left: 79,
  top: 94,
  width: 691,
  height: 343,
});
const INTRODUCTION_FOCUS_AREA_PAGE = 'course-g03-l02-ir-001-87689b4b';

function g3L2PageFocusArea(animationId: string) {
  if (animationId === INTRODUCTION_FOCUS_AREA_PAGE) {
    return INTRODUCTION_FOCUS_AREA;
  }
  if (YOUR_WORLD_FOCUS_AREA_PAGES.has(animationId)) {
    return YOUR_WORLD_FOCUS_AREA;
  }
  if (IMPORTANT_WORDS_FOCUS_AREA_PAGES.has(animationId)) {
    return IMPORTANT_WORDS_FOCUS_AREA;
  }
  if (LEARN_IT_FOCUS_AREA_PAGES.has(animationId)) {
    return LEARN_IT_FOCUS_AREA;
  }
  if (TRY_IT_FOCUS_AREA_PAGES.has(animationId)) {
    return TRY_IT_FOCUS_AREA;
  }
  if (PLAY_IT_FOCUS_AREA_PAGES.has(animationId)) {
    return PLAY_IT_FOCUS_AREA;
  }
  if (PRACTICE_TEST_FOCUS_AREA_PAGES.has(animationId)) {
    return PRACTICE_TEST_FOCUS_AREA;
  }
  if (FINAL_QUIZ_FOCUS_AREA_PAGES.has(animationId)) {
    return FINAL_QUIZ_FOCUS_AREA;
  }
  return undefined;
}

/**
 * Builds a page-only, development-audit My Lesson descriptor. The preserved
 * shell identity is provenance only: it is neither implemented nor counted.
 */
export function buildG3L2WholeLessonPlayerDescriptor():
  PageOnlyLessonPlayerDescriptor | undefined {
  const sourcePages = parseG3L2DescriptorPages();
  if (!sourcePages) return undefined;
  const sections = parseG3L2DescriptorSections(sourcePages);
  if (!sections) return undefined;
  const pages = sourcePages.map((page, index) => Object.freeze({
    placementId:
      `g03-l02-placement-${String(index + 1).padStart(3, '0')}`,
    globalPageOrdinal: page.globalPageOrdinal,
    sectionPageOrdinal: page.sectionPageOrdinal,
    sectionCode: page.sectionCode,
    animationId: page.animationId,
    previousAnimationId: sourcePages[index - 1]?.animationId ?? null,
    nextAnimationId: sourcePages[index + 1]?.animationId ?? null,
    labels: Object.freeze({
      en: sourceBoundLabel(page.titleEnglish, page.titleSpanish, 'en'),
      es: sourceBoundLabel(page.titleEnglish, page.titleSpanish, 'es'),
    }),
    rendererAvailability: Object.freeze({
      kind: 'registered' as const,
      moduleKey: page.animationId,
      runtimeQuery: Object.freeze({
        frameDomain: `sprite-${page.targetObjectId}`,
        language: 'fixed-en' as const,
        scenario: 'source-static-frame',
        seed: '0',
      }),
    }),
    presentation: page.animationId === 'course-g03-l02-rw-002'
      ? Object.freeze({
          pageInteractionCompanionTargetIdSuffix: 'rw002-number-keyterm',
        })
      : undefined,
    focusArea: g3L2PageFocusArea(page.animationId),
    source: Object.freeze({
      assetId: page.assetId,
      sourceOccurrence: page.globalPageOrdinal,
    }),
  }));

  return Object.freeze({
    schemaVersion: 2,
    descriptorKind: 'formal-page-only-course',
    descriptorId: 'whole-lesson-player-g03-l02-page-only-v1',
    calibrationId: CALIBRATION_ID,
    releaseId: RELEASE_ID,
    course: Object.freeze({
      grade: 3,
      lesson: 2,
      href: '/courses/3/2',
      domIdPrefix: 'g3-l2',
      activePageCount: PAGE_COUNT,
      courseShellCount: 0,
      expectedReleaseMemberCount: PAGE_COUNT,
      labels: Object.freeze({
        en: Object.freeze({
          text: 'Addition and Subtraction',
          sourceLanguage: 'en',
          sourceStatus: 'exact-course-xml',
          usesEnglishFallback: false,
        }),
        es: Object.freeze({
          text: 'Addition and Subtraction',
          sourceLanguage: 'en',
          sourceStatus: 'missing-lesson-level-spanish-title',
          usesEnglishFallback: true,
        }),
      }),
    }),
    source: Object.freeze({
      navigationContractPath:
        'reports/g3-l2-cross-grade-factory-audit.json',
      sourceXmlPath: `${SOURCE_PREFIX_PLACEHOLDER}${SOURCE_XML_PATH}`,
      sourceXmlSha256: SOURCE_XML_SHA256,
      sequenceAuthority: 'course-xml-occurrence',
      candidateFreezeManifestPath:
        'reports/g3-l2-cross-grade-factory-audit.json',
      candidateFreezeManifestSha256:
        'cc3f04916359227e811c6a91bb09b79b2801d853ac12bccc22851fd8071be138',
    }),
    persistence: Object.freeze({
      schemaVersion: 1,
      storageKey: 'helpmath:g3-l2:page-only-current-js-audit:v1',
      scope: 'local-device-only',
      legacyCompatible: false,
    }),
    stage: Object.freeze({width: 800, height: 600}),
    support: Object.freeze({
      locales: Object.freeze(['en', 'es'] as const),
      rendererRegistrySnapshot: 'current-javascript-module-registry',
      lessonHostCapabilities: Object.freeze(['audio'] as const),
    }),
    visualSkin: Object.freeze({
      kind: 'modern-my-lesson-page-only',
      layoutId: 'help-math-modern-my-lesson-page-only-v1',
      presentations: Object.freeze(['modern-wide'] as const),
      chromeAsset: '',
      header: Object.freeze({height: 0}),
      footer: Object.freeze({height: 0}),
      controls: Object.freeze({
        kind: 'unresolved-modern-functional-equivalent',
        reason:
          'modern My Lesson controls are product code; no legacy Flash shell renderer is required or counted',
      }),
      evidence: Object.freeze({
        kind: 'product-owned-modern-my-lesson',
        calibrationId: CALIBRATION_ID,
      }),
    }),
    glossary: Object.freeze([]),
    productBridge: Object.freeze({
      selectedAnimationIds: Object.freeze(
        pages.map((page) => page.animationId),
      ),
      registeredAnimationCount: pages.length,
      pageOnlyDescriptorMemberCount: PAGE_COUNT,
      acceptanceEffects: Object.freeze({
        authoritativeOriginalRuntime: false,
        fidelityAccepted: false,
        audioAccepted: false,
        humanVisualAccepted: false,
        ownerAccepted: false,
        strictComplete: false,
        published: false,
      }),
    }),
    sections,
    pages,
  } satisfies PageOnlyLessonPlayerDescriptor);
}

const SOURCE_PREFIX_PLACEHOLDER =
  'source-assets/flash/HELP MATH_ORIGINAL FILES/';

export const G3_L2_WHOLE_LESSON_PLAYER_DESCRIPTOR =
  buildG3L2WholeLessonPlayerDescriptor();

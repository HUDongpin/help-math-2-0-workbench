/**
 * Host presentation selection for the whole-lesson player.
 *
 * `legacy-composite` draws the source shell chrome over the authored plane:
 * the header band, the footer band, and the source hit areas layered on the
 * artwork. `modern-wide` draws only the authored content band between those
 * two chrome bands, at that band's own aspect ratio, and renders no chrome.
 *
 * Cropping is lossless by construction. The chrome asset is fully opaque
 * across both bands, so nothing the page renderer draws underneath them is
 * visible in the legacy presentation either.
 *
 * This module changes host presentation only. It creates no Flash fidelity,
 * audio, human visual, original-runtime, Owner, strict-completion, release, or
 * publication acceptance, and it expands none of those gates. The authored
 * stage, frame domains, and every `data-flash-*` identity are untouched.
 */

export type WholeLessonHostPresentation = 'legacy-composite' | 'modern-wide';

export const DEFAULT_WHOLE_LESSON_HOST_PRESENTATION: WholeLessonHostPresentation =
  'modern-wide';

export type WholeLessonHostPresentationEnvironment =
  Readonly<Record<string, string | undefined>>;

/**
 * The authored content band, derived from evidence the descriptor already
 * carries. Nothing here is a second copy of a measurement: the band is
 * whatever the authored stage leaves once the declared chrome bands are
 * removed, so a corrected header height corrects the plane automatically.
 */
export interface WholeLessonContentPlane {
  /** Authored width of the band, in stage units. */
  readonly width: number;
  /** Authored height of the band, in stage units. */
  readonly height: number;
  /** Authored offset of the band's top edge from the stage top. */
  readonly top: number;
  /**
   * Height of the full authored stage expressed as a percentage of the band,
   * for positioning the page renderer inside a band-shaped window.
   */
  readonly stageHeightPercent: number;
  /** Offset of the stage top relative to the band, as a percentage of it. */
  readonly stageTopPercent: number;
  /** Authored offset of the plane's left edge from the stage left. */
  readonly left: number;
  /** Width of the full authored stage as a percentage of the plane. */
  readonly stageWidthPercent: number;
  /** Offset of the stage left relative to the plane, as a percentage of it. */
  readonly stageLeftPercent: number;
}

/**
 * The part of the authored stage one page actually draws on, in authored
 * stage units. A page whose artwork fills only the middle of the stage can
 * declare it, and the modern presentation then shows that rectangle instead
 * of the whole content band, so the artwork is larger on screen.
 *
 * It is measured from the page's own renderer across its whole timeline. It
 * changes what the host shows, never what the renderer draws: the authored
 * stage, coordinates and frame identity stay as they are.
 */
export interface WholeLessonFocusArea {
  readonly left: number;
  readonly top: number;
  readonly width: number;
  readonly height: number;
}

function positiveFinite(value: number, label: string) {
  if (!Number.isFinite(value) || value <= 0) {
    throw new Error(`${label} must be a positive finite number`);
  }
  return value;
}

function nonNegativeFinite(value: number, label: string) {
  if (!Number.isFinite(value) || value < 0) {
    throw new Error(`${label} must be a non-negative finite number`);
  }
  return value;
}

export function wholeLessonContentPlane({
  stage,
  headerHeight,
  footerHeight,
  focusArea,
}: {
  stage: Readonly<{width: number; height: number}>;
  headerHeight: number;
  footerHeight: number;
  /** Omitted shows the whole content band, as before. */
  focusArea?: WholeLessonFocusArea;
}): WholeLessonContentPlane {
  const width = positiveFinite(stage.width, 'stage.width');
  const stageHeight = positiveFinite(stage.height, 'stage.height');
  const top = nonNegativeFinite(headerHeight, 'headerHeight');
  const footer = nonNegativeFinite(footerHeight, 'footerHeight');

  const height = stageHeight - top - footer;
  if (height <= 0) {
    throw new Error(
      'chrome bands consume the whole authored stage; no content band remains',
    );
  }

  if (!focusArea) {
    return Object.freeze({
      width,
      height,
      top,
      stageHeightPercent: (stageHeight / height) * 100,
      stageTopPercent: (-top / height) * 100,
      left: 0,
      stageWidthPercent: 100,
      stageLeftPercent: 0,
    });
  }

  // A focus area may only narrow the content band. One that reaches into a
  // chrome band or past the stage edge is a wrong measurement, not a request
  // to show chrome, so it is rejected instead of being clipped silently.
  const focusLeft = nonNegativeFinite(focusArea.left, 'focusArea.left');
  const focusTop = nonNegativeFinite(focusArea.top, 'focusArea.top');
  const focusWidth = positiveFinite(focusArea.width, 'focusArea.width');
  const focusHeight = positiveFinite(focusArea.height, 'focusArea.height');
  if (
    focusLeft + focusWidth > width ||
    focusTop < top ||
    focusTop + focusHeight > top + height
  ) {
    throw new Error('focusArea must lie inside the authored content band');
  }

  return Object.freeze({
    width: focusWidth,
    height: focusHeight,
    top: focusTop,
    stageHeightPercent: (stageHeight / focusHeight) * 100,
    stageTopPercent: (-focusTop / focusHeight) * 100,
    left: focusLeft,
    stageWidthPercent: (width / focusWidth) * 100,
    stageLeftPercent: (-focusLeft / focusWidth) * 100,
  });
}

/**
 * The flag selects between layouts only for historical lessons offering both.
 * The current product uses the modern layout by default. Nova's own flags and
 * course allowlist are checked separately on the server.
 */
export function isModernWideShellEnabled(
  env: WholeLessonHostPresentationEnvironment = process.env,
) {
  const flag = env.MODERN_WIDE_SHELL_ENABLED;
  return flag === undefined || flag === 'true';
}

/** Never select a layout outside the descriptor. Older descriptors without a
 * presentation list support only the original composite. The registered
 * page-only lessons explicitly exclude it, even under a stale legacy override.
 */
export function resolveWholeLessonHostPresentation({
  declared,
  enabled,
}: {
  declared: readonly WholeLessonHostPresentation[] | undefined;
  enabled: boolean;
}): WholeLessonHostPresentation {
  if (!declared?.includes('modern-wide')) return 'legacy-composite';
  return enabled || !declared.includes('legacy-composite') ? 'modern-wide' : 'legacy-composite';
}

import {NOVA_REQUEST_LIMITS} from './nova-request-limits';

const SKIPPED_TAGS = new Set([
  'AUDIO', 'CANVAS', 'INPUT', 'NOSCRIPT', 'SCRIPT', 'SELECT', 'STYLE',
  'TEXTAREA', 'VIDEO', 'DEFS', 'METADATA', 'TITLE', 'DESC',
]);

function isShown(element: Element) {
  const {width, height} = element.getBoundingClientRect();
  // Screen-reader-only text is clipped to about one pixel.
  if (width <= 2 || height <= 2) return false;
  return typeof element.checkVisibility !== 'function' ||
    element.checkVisibility({opacityProperty: true, visibilityProperty: true});
}

/**
 * `elementsFromPoint` uses viewport coordinates. Sample the visible part of a
 * canvas so a scrolled lesson can still prove the artwork is in front.
 */
function canvasVisibilityPoint(canvas: Element, stage: HTMLElement) {
  const {left, top, width, height} = canvas.getBoundingClientRect();
  const view = stage.ownerDocument.defaultView;
  if (!view || !(view.innerWidth > 0) || !(view.innerHeight > 0)) {
    return {x: left + width / 2, y: top + height / 2};
  }
  const visibleLeft = Math.max(left, 0);
  const visibleTop = Math.max(top, 0);
  const visibleRight = Math.min(left + width, view.innerWidth);
  const visibleBottom = Math.min(top + height, view.innerHeight);
  if (visibleRight - visibleLeft <= 2 || visibleBottom - visibleTop <= 2) {
    return null;
  }
  return {
    x: (visibleLeft + visibleRight) / 2,
    y: (visibleTop + visibleBottom) / 2,
  };
}

/**
 * A labeled inline figure has its own coordinates, independent of the old
 * Flash stage. Its accessible name need not describe the data (for example,
 * "Point Z on a coordinate grid" omits the point's location).
 */
export function novaFrameSource(stage: HTMLElement) {
  for (const svg of stage.querySelectorAll<SVGSVGElement>('svg[role="img"]')) {
    if (!isShown(svg) || svg.querySelector('foreignObject')) continue;
    // Stop at the stage: opening a modal Tutor can hide or inert its parent.
    // `contains` treats the stage as inside itself, so a match on the stage
    // node still leaves the visible figure available.
    const hidden = svg.closest('[hidden], [aria-hidden="true"], [contenteditable]');
    if (!hidden || hidden === stage || !stage.contains(hidden)) return {diagram: svg};
  }
  // A modern text question can cover old Flash artwork. If there are many
  // words, only accept a canvas when it is still in front on the stage.
  const canvas = [...stage.querySelectorAll('canvas')].find(isShown);
  if (readVisibleLessonText(stage).length >= 60) {
    if (!canvas) return null;
    const point = canvasVisibilityPoint(canvas, stage);
    if (!point) return null;
    const front = stage.ownerDocument.elementsFromPoint(point.x, point.y)
      .find(element => stage.contains(element));
    if (front !== canvas) return null;
  }
  const svg = [...stage.querySelectorAll<SVGSVGElement>('svg:not([role="img"])')].find(isShown);
  return {canvas, svg};
}

/**
 * Read the lesson words the learner can see right now, so Nova knows which
 * question is on the page. It never reads what a learner typed into a field:
 * inputs are skipped, and only HELP Math's own page text is collected.
 */
export function readVisibleLessonText(stage: Element | null | undefined) {
  if (!stage) return '';
  const parts: string[] = [];
  const visit = (element: Element) => {
    if (SKIPPED_TAGS.has(element.tagName.toUpperCase())) return;
    // Loading and error notices are not part of the lesson.
    if (/^(?:status|alert)$/u.test(element.getAttribute('role') ?? '')) return;
    // A `display: contents` wrapper has no box of its own, but its children do.
    const wrapper = getComputedStyle(element).display === 'contents';
    const contents = wrapper || element.tagName === 'SPAN' ||
      element.tagName === 'G' || element.tagName === 'g';
    if (!contents && !isShown(element)) return;
    if (contents && !wrapper && element.childElementCount === 0 && !isShown(element)) return;
    // A described picture, such as a number line, is read by its description.
    const picture = element.getAttribute('role') === 'img'
      ? element.getAttribute('aria-label')
      : element.tagName === 'IMG' ? element.getAttribute('alt') : null;
    if (picture?.trim()) {
      parts.push(`[Picture: ${picture.trim()}]`);
      return;
    }
    const block = !/^(?:SPAN|B|I|EM|STRONG|SUB|SUP|TSPAN)$/iu.test(element.tagName);
    if (block) parts.push('\n');
    for (const child of element.childNodes) {
      if (child.nodeType === 3) parts.push(child.textContent ?? '');
      else if (child.nodeType === 1) visit(child as Element);
    }
    if (
      element.getAttribute('aria-pressed') === 'true' ||
      element.getAttribute('aria-checked') === 'true'
    ) parts.push(' (selected)');
    if (block) parts.push('\n');
  };
  visit(stage);
  return parts.join(' ')
    .split('\n')
    .map((line) => line.replace(/\s+/gu, ' ').trim())
    .filter(Boolean)
    .join('\n')
    .slice(0, NOVA_REQUEST_LIMITS.pageTextCharacters)
    .trim();
}

/** Join the words on the stage with the words shown below it, without repeats. */
export function joinLessonPageText(stageText: string, companionText: string) {
  const shown = new Set(stageText.split('\n'));
  const added = companionText.split('\n').filter((line) => !shown.has(line));
  return [stageText, ...added]
    .filter(Boolean)
    .join('\n')
    .slice(0, NOVA_REQUEST_LIMITS.pageTextCharacters)
    .trim();
}

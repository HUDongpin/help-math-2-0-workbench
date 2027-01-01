import {NOVA_REQUEST_LIMITS} from './nova-request-limits';

/**
 * With this much web text on the page, the words are the question. Older
 * artwork can remain hidden under them, so the canvas must not be offered.
 */
const TEXT_REPLACES_PICTURE_CHARACTERS = 60;

export function visibleTextReplacesPicture(text: string) {
  return text.length >= TEXT_REPLACES_PICTURE_CHARACTERS;
}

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

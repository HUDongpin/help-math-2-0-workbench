import lessonReadings from '../../../packages/demos/src/math-lesson-readings.json';
import quizReadings from '../../../packages/demos/src/math-quiz-readings.json';
import {CONTROLLED_PREVIEW_COURSES, controlledPreviewSupplementRecord} from './controlled-current-js-preview';
import {currentJsProductionAssetRecordForSegments} from './current-js-asset-profile';
import {G5_L8_SHOWCASE_RELEASE_ID} from './current-js-showcase-publication';

const courseByRelease = new Map(CONTROLLED_PREVIEW_COURSES.map(course => [
  course.releaseId, `/courses/${course.grade}/${course.lesson}`,
]));

// The caller first verifies the deployment, Host and scheme. The same
// recordings can be reached through a rewrite or its static destination.
export function elementaryRecordingAllowed(
  segments: readonly string[], method: string, headers: Pick<Headers, 'get'>, origin: string,
): boolean {
  if ((method !== 'GET' && method !== 'HEAD') || headers.get('sec-fetch-site') !== 'same-origin') return false;
  const mode = headers.get('sec-fetch-mode');
  const dest = headers.get('sec-fetch-dest');
  const audio = dest === 'audio' && (mode === 'no-cors' || mode === 'cors');
  const fetch = dest === 'empty' && (mode === 'cors' || mode === 'same-origin');
  if (!audio && !fetch) return false;
  const requestOrigin = headers.get('origin');
  if (requestOrigin !== null && requestOrigin !== origin) return false;
  const referer = headers.get('referer');
  if (!referer) return false;
  let ref: URL;
  try {
    ref = new URL(referer);
  } catch {
    return false;
  }
  if (ref.origin !== origin || ref.username || ref.password || ref.hash) return false;

  const record = controlledPreviewSupplementRecord(segments) ?? currentJsProductionAssetRecordForSegments(segments);
  if (!record || !record.assetPath.endsWith('.mp3')) return false;
  const coursePath = ref.pathname.replace(/^\/(?:en|es)\//u, '/').replace(/\/$/u, '');
  if (courseByRelease.get(record.releaseId) === coursePath) return true;
  // Both G5 L5 and L8 register this same final quiz, with the ten
  // introduction clips stored once under L8 in the release manifest.
  return coursePath === '/courses/5/5' && record.releaseId === G5_L8_SHOWCASE_RELEASE_ID &&
    /^courses\/course-g05-l05-fq-001\/audio\/(?:host-intro|modern-es-quiz-intro)-[1-5]\.mp3$/u.test(record.assetPath);
}

const revisions = new Map(Object.entries({...lessonReadings, ...quizReadings}));

// Only the exact reviewed path and digest pair can use the original course's
// authorization. The build checks the corresponding source and replacement bytes.
export function revisedRecordingSource(segments: readonly string[], search: string) {
  const original = segments.slice(1);
  const pin = revisions.get(original.join('/'));
  return segments[0] === 'math-revisions' && pin && search === '?sha256=' + pin.sha256
    ? original : undefined;
}

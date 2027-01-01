import type {AudioCue, AudioTrack, InteractiveAudioAsset} from './contract';
import lessons from './math-lesson-readings.json';
import quizzes from './math-quiz-readings.json';

type Reading = {originalSha256: string; sha256: string; durationMs: number; synthesized?: boolean};
const readings = new Map<string, Reading>(Object.entries({...lessons, ...quizzes}));

// Apply the reviewed edit once, after the original cue merge. A quiz choice can
// share a source path across both pages of its bank. Keep its own control ID.
export function revisedRecording<T extends AudioCue | AudioTrack | InteractiveAudioAsset>(key: string, cue: T): T {
  const path = cue.source.split('?')[0].replace(/^\/flash-assets\//u, '');
  const entry = readings.get(path);
  if (!entry) return cue;
  const quiz = 'questionNumber' in cue;
  const owner = quiz ? key.replace(/-fq-00[23]$/u, '-fq-') : key + '/audio/';
  if (!path.startsWith('courses/' + owner) || cue.sha256 !== entry.originalSha256 ||
      cue.source !== `/flash-assets/${path}?sha256=${entry.originalSha256}`) {
    throw new Error('Revised recording does not match the source for ' + key);
  }
  return {...cue, source: `/flash-assets/math-revisions/${path}?sha256=${entry.sha256}`,
    sha256: entry.sha256, durationMs: entry.durationMs,
    ...(quiz || entry.synthesized ? {provenance: 'modern-supplemental-tts'} : {})};
}

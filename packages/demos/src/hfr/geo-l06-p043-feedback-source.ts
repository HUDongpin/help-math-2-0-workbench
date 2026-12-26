import { MovieClip, type Runtime } from "./display";
import type { PageData, StreamInfo } from "./types";

const pageId = "shared-geo001-l06-p043";
const sourceSha256 = "b8d6929cfeb545bf96880379b78a2e3c48c36d2065d1d11b6bf09b2c9484ed3b";
const dataSha256 = "056cd3995f197df65de73a923718b925ec5bc13032ec73c99f4a60759519fd47";

const coachTracks = [
  { characterId: 110, depth: 82, name: "Coach_audio_2", src: "media/stream0_tl110.mp3", first: 2, last: 20, samples: 34560, lastSample: 32832 },
  { characterId: 112, depth: 84, name: "Coach_audio_1", src: "media/stream1_tl112.mp3", first: 3, last: 55, samples: 96768, lastSample: 95040 },
] as const;

function matchesSource(data: PageData): boolean {
  return data.placement.animationId === pageId && data.source.sha256 === sourceSha256 &&
    data.source.bytes === 119931 && data.source.swfVersion === 6 && data.spanishAudio === "media/spanish.mp3";
}

export function hasGeoL06P043SpanishFeedback(data: PageData, validatedDataSha256: string): boolean {
  return validatedDataSha256 === dataSha256 && matchesSource(data);
}

/** The authored clips start and stop their own media. Check each coach independently
 * so repeated drops and overlapping source cues keep their original timing. */
export function isActiveGeoL06P043FeedbackStream(runtime: Runtime, clip: MovieClip, stream: StreamInfo): boolean {
  const data = runtime.page;
  if (!matchesSource(data)) return false;
  const track = coachTracks.find(candidate => clip.charId === candidate.characterId);
  if (!track || clip.rt !== runtime || clip.removed || !clip.ancestorsVisible() || !clip.playing ||
      clip.depth !== track.depth || clip.name !== track.name || clip.def !== data.dictionary[track.characterId] ||
      clip.frame < track.first || clip.frame > track.last || clip.totalFrames !== track.last) return false;
  const root = runtime.page_, parent = root?.children.get(3);
  if (!root || root.removed || root.def !== data.root || root.frame !== 6 || root.playing ||
      !(parent instanceof MovieClip) || parent.parentClip !== root || parent.charId !== 137 || parent.depth !== 3 ||
      parent.name !== "animation" || parent.def !== data.dictionary[137] || parent.frame !== 211 || parent.playing ||
      parent.removed || clip.parentClip !== parent || parent.children.get(track.depth) !== clip) return false;
  const quiz = runtime.Global.props.get(runtime.Global.k("quizSection"));
  const first = stream.frames[0], last = stream.frames.at(-1);
  return quiz?.v === true && !quiz.getter &&
    clip.stream === stream && runtime.streamsByTimeline.get(track.characterId) === stream &&
    stream.timeline === track.characterId && stream.src === track.src && stream.rate === 22050 &&
    stream.samples === track.samples && stream.frames.length === track.last - track.first + 1 &&
    first?.[0] === track.first && first[1] === 0 && last?.[0] === track.last && last[1] === track.lastSample;
}

type FilePin = Readonly<{path: string; bytes: number; sha256: string}>;
export type MathPageReadings = Readonly<{
  source: string;
  data: string;
  audio: Readonly<Record<string, FilePin>>;
}>;
type Runtime = Readonly<{
  pages: Readonly<Record<string, {dataResource: string; sourceSha256: string}>>;
  assets: Readonly<Record<string, {sha256: string; sourceSha256: string}>>;
}>;

// The private store uses content-addressed objects. A reviewed recording must
// still belong to this exact page, source and data file in the locked catalog.
export function resolveG678MathRecording(
  manifest: Runtime,
  readings: Readonly<Record<string, MathPageReadings>>,
  animationId: string,
  resource: string,
) {
  if (!Object.hasOwn(manifest.pages, animationId) || !Object.hasOwn(readings, animationId) ||
      !/^media\/math-(?:main-(?:en|es)|q[1-9]\d*-(?:en|es)(?:-[a-d])?)\.mp3$/u.test(resource) ||
      Object.hasOwn(manifest.assets, animationId + '/' + resource)) return;
  const page = manifest.pages[animationId]!;
  const data = manifest.assets[animationId + '/' + page.dataResource];
  const review = readings[animationId]!;
  if (page.dataResource !== animationId + '.data.json' || !data || data.sourceSha256 !== page.sourceSha256 ||
      review.source !== page.sourceSha256 || review.data !== data.sha256 || !Object.hasOwn(review.audio, resource)) return;
  const file = review.audio[resource]!;
  if (file.path !== 'objects/' + animationId.slice('shared-'.length) + '-' + resource.slice('media/math-'.length) ||
      !/^[a-f0-9]{64}$/u.test(file.sha256) || !Number.isSafeInteger(file.bytes) || file.bytes <= 0) return;
  return {
    local: file,
    object: {
      bytes: file.bytes, sha256: file.sha256, sourceSha256: review.source,
      path: 'objects/' + file.sha256.slice(0, 2) + '/' + file.sha256,
    },
  };
}

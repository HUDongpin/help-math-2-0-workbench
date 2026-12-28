// Use only public route names from the pinned manifest. Never serialize storage
// keys, source records or private object bytes in the classroom document.
export type OpeningHint = Readonly<{href: string; as: 'fetch' | 'image' | 'script'}>;
export type OpeningMedia = Readonly<Record<string, readonly string[]>>;

export function openingMediaIndex(manifest: {
  pages: Record<string, {sourceSha256: string; dataResource: string}>;
  assets: Record<string, {sourceSha256: string}>;
}): OpeningMedia {
  const index: Record<string, string[]> = {};
  for (const [key, item] of Object.entries(manifest.assets)) {
    const match = /^(shared-(?:alg001|dat001|geo001|nms002)-l\d{2}-p001)\/(media\/[a-zA-Z0-9_-][a-zA-Z0-9._-]*\.(?:mp3|wav|jpg|jpeg|png))$/u.exec(key);
    if (!match) continue;
    const [, id, resource] = match;
    const page = manifest.pages[id];
    if (page?.sourceSha256 !== item.sourceSha256 || page.dataResource !== id + '.data.json') {
      throw new Error('G678_OPENING_MEDIA_MISMATCH');
    }
    (index[id] ??= []).push(resource);
  }
  return index;
}

export function openingResources(id: string, audio: boolean, index: OpeningMedia) {
  if (!/^shared-(?:alg001|dat001|geo001|nms002)-l\d{2}-p001$/u.test(id)) return [];
  const base = `/flash-assets/g678-local/${id}/hfr/`;
  const hints: OpeningHint[] = [{href: base + id + '.data.json', as: 'fetch'}];
  for (const file of index[id] ?? []) {
    if (/^media\/[a-zA-Z0-9_-][a-zA-Z0-9._-]*\.(?:png|jpe?g)$/u.test(file)) {
      hints.push({href: base + file, as: 'image'});
    } else if (audio && /^media\/[a-zA-Z0-9_-][a-zA-Z0-9._-]*\.(?:mp3|wav)$/u.test(file)) {
      hints.push({href: base + file, as: 'fetch'});
    }
  }
  return hints;
}

export function openingAssetQuery() {
  const deployment = process.env.NEXT_SUPPORTS_IMMUTABLE_ASSETS ? undefined : process.env.NEXT_DEPLOYMENT_ID;
  return deployment && /^[A-Za-z0-9_-]+$/u.test(deployment) ? '?dpl=' + deployment : '';
}

const OPENING_ID = /^shared-(?:alg001|dat001|geo001|nms002)-l\d{2}-p001$/u;
const OPENING_SCRIPT = /^static\/chunks\/(?:[A-Za-z0-9_-]+[.-][a-f0-9]+|app\/\[locale\]\/courses\/shared\/\[lesson\]\/\[moduleLesson\]\/page-[a-f0-9]+)\.js$/u;
const LOCALE_SCRIPT = /^static\/chunks\/app\/\[locale\]\/(?:layout|page)-[a-f0-9]+\.js$/u;

export function openingPlayerName(moduleCode: string, lessonNumber: number) {
  const code = moduleCode.toUpperCase();
  return (code === 'NMS002' && lessonNumber === 1) || (code === 'ALG001' && lessonNumber === 6)
    ? 'g678-source-lesson-player'
    : 'descriptor-driven-whole-lesson-player';
}

function openingScriptUrl(file: string, assetQuery: string) {
  return '/_next/' + file.split('/').map(encodeURIComponent).join('/') + assetQuery;
}

// The browser can begin fetching these before the first HTML chunk arrives.
// Fall back to the HTML hints when the build manifest is missing or too large.
export function coreScriptLinks(id: string, manifest: unknown, assetQuery = openingAssetQuery()) {
  if (!OPENING_ID.test(id) || !manifest || typeof manifest !== 'object' ||
      !('common' in manifest) || !Array.isArray(manifest.common) ||
      !('courses' in manifest) || !manifest.courses || typeof manifest.courses !== 'object') return '';
  const course = (manifest.courses as Record<string, unknown>)[id];
  if (!Array.isArray(course) || !course.length) return '';
  const files = [...new Set([...manifest.common, ...course])];
  if (files.length > 16 || !files.every(file => typeof file === 'string' &&
      (OPENING_SCRIPT.test(file) || (LOCALE_SCRIPT.test(file) && !course.includes(file))))) return '';
  const link = files.map(file =>
    '<' + openingScriptUrl(file, assetQuery) + '>; rel=preload; as=script; fetchpriority=high').join(', ');
  return link.length <= 2048 ? link : '';
}

// Next emits the exact files for each literal registry import. Use only the
// current opening's same-origin JS. The normal loader still verifies and runs
// the module, including on builds without a Webpack loadable manifest.
export function openingScripts(id: string, manifest: Record<string, string[]>, assetQuery: string) {
  if (!OPENING_ID.test(id)) return [];
  const files = manifest[id];
  if (!Array.isArray(files)) return [];
  return files
    .filter(file => OPENING_SCRIPT.test(file))
    .map(file => ({href: openingScriptUrl(file, assetQuery), as: 'script' as const}));
}

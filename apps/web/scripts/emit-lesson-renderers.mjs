// Derive browser-only variants. The original files, manifests and SRI values
// remain available unchanged for source comparison and older clients.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {mkdir, readFile, writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import {brotliCompressSync, constants} from 'node:zlib';
import sharp from 'sharp';
import expected from '../../../packages/demos/src/lesson-renderers.json' with {type: 'json'};

const root = fileURLToPath(new URL('../', import.meta.url));
const digest = bytes => createHash('sha256').update(bytes).digest('hex');
const size = bytes => brotliCompressSync(bytes, {params: {[constants.BROTLI_PARAM_QUALITY]: 6}}).length;

// Preserve transparent RGB as well as alpha. Never convert color-managed or
// animated images, or pay for a larger replacement.
export async function optimizeImages(source) {
  const chunks = [];
  let offset = 0;
  for (const match of source.matchAll(/\.src="data:image\/png;base64,([A-Za-z0-9+/=]+)"/giu)) {
    const png = Buffer.from(match[1], 'base64');
    if (png.length < 100_000) continue;
    const meta = await sharp(png).metadata();
    if (meta.format !== 'png' || meta.hasProfile || meta.orientation || meta.pages > 1 || meta.depth !== 'uchar') continue;
    const webp = await sharp(png).webp({lossless: true}).toBuffer();
    if (webp.length >= png.length) continue;
    const rgba = bytes => sharp(bytes).ensureAlpha().raw().toBuffer({resolveWithObject: true});
    const before = await rgba(png);
    const after = await rgba(webp);
    if (before.info.width !== after.info.width || before.info.height !== after.info.height ||
        !before.data.equals(after.data)) continue;
    chunks.push(source.slice(offset, match.index), `.src="data:image/webp;base64,${webp.toString('base64')}"`);
    offset = match.index + match[0].length;
  }
  chunks.push(source.slice(offset));
  return chunks.join('');
}

export async function emitLessonRenderers() {
  const {entries} = JSON.parse(await readFile(path.join(root, '../../deployment/current-js-controlled-preview-v2/manifest.json')));
  const directory = path.join(root, 'public/lesson-renderers');
  const variants = [];
  for (const entry of entries) {
    const id = /^courses\/(course-[a-z0-9-]+)\/canvas-renderer\.js$/u.exec(entry.assetPath)?.[1];
    if (!id || entry.compressedBytes <= 2_000_000 || entry.storageRoot !== 'public' ||
        entry.destination !== 'apps/web/public/flash-assets/' + entry.assetPath) continue;
    const source = await readFile(path.join(root, 'public/flash-assets', entry.assetPath), 'utf8');
    assert.equal(digest(source), entry.sha256, id);
    const result = await optimizeImages(source);
    if (result === source) continue;
    const compressedBytes = size(result);
    if (compressedBytes >= entry.compressedBytes) continue;
    const sha256 = digest(result);
    variants.push({id, original: entry.sha256, sha256, compressedBytes});
    await mkdir(directory, {recursive: true});
    await writeFile(path.join(directory, sha256 + '.js'), result);
    console.log(id, entry.compressedBytes, '->', compressedBytes);
  }
  return variants;
}

if (import.meta.main) {
  const actual = await emitLessonRenderers();
  assert.deepEqual(actual, expected, 'Renderer source, delivered SRI or Brotli budget changed');
}

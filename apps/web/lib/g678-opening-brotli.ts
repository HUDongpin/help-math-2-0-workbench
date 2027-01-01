import {brotliCompressSync, brotliDecompressSync, constants} from 'node:zlib';
import type {Header, Rewrite} from 'next/dist/lib/load-custom-routes';

// These eight shared opening chunks account for most of the initial transfer.
// Keep the ordinary JS and its filename. The build must emit a matching sidecar
// for every selected chunk, even if the deployment changes the player hash.
const chunk = '(?:(?:65587|5861|46867|78357|webpack|87c73c54|61968)-|45410\\.)[a-f0-9]{16}\\.js';
const filename = new RegExp('^static/chunks/' + chunk + '$', 'u');
const source = '/_next/static/chunks/:file(' + chunk + ')';

// Only an explicit, unweighted br token opts in. Leave weighted requests
// (including br;q=0) and ranges to the ordinary static file handler.
const acceptsBrotli = {
  source,
  has: [{
    type: 'header',
    key: 'accept-encoding',
    value: '^(?:[a-zA-Z0-9_-]+,\\s*)*[bB][rR](?:,\\s*[a-zA-Z0-9_-]+)*$',
  }],
  missing: [{type: 'header', key: 'range'}],
} satisfies Pick<Rewrite, 'source' | 'has' | 'missing'>;

export const openingBrotliRewrite: Rewrite = {
  ...acceptsBrotli,
  destination: '/_next/static/chunks/:file.br',
};

export const openingBrotliHeaders: Header[] = [
  {
    source,
    headers: [
      {key: 'Cache-Control', value: 'public, max-age=31536000, immutable, no-transform'},
      {key: 'Vary', value: 'Accept-Encoding'},
    ],
  },
  {
    ...acceptsBrotli,
    headers: [
      {key: 'Content-Type', value: 'application/javascript; charset=utf-8'},
      {key: 'Content-Encoding', value: 'br'},
    ],
  },
];

export function emitOpeningBrotli(
  common: readonly string[],
  retained: readonly string[],
  read: (name: string) => Buffer,
  emit: (name: string, bytes: Buffer) => void,
) {
  const files = common.filter(name => filename.test(name));
  if (files.length !== 8 || new Set(files.map(name => name.split(/[.-]/u)[0])).size !== 8) {
    throw new Error('Opening compression requires all eight shared scripts');
  }
  // The same route also matches the two retained player hashes.
  for (const name of [...new Set([...files, ...retained.filter(file => filename.test(file))])]) {
    const raw = read(name);
    const encoded = brotliCompressSync(raw, {params: {
      [constants.BROTLI_PARAM_MODE]: constants.BROTLI_MODE_TEXT,
      [constants.BROTLI_PARAM_QUALITY]: 11,
    }});
    if (encoded.length >= raw.length || !brotliDecompressSync(encoded).equals(raw)) {
      throw new Error('Invalid opening script compression: ' + name);
    }
    emit(name + '.br', encoded);
  }
}

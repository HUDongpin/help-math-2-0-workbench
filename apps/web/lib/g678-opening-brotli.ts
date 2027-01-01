import {brotliCompressSync, brotliDecompressSync, constants} from 'node:zlib';
import {existsSync, readFileSync, readdirSync, renameSync, writeFileSync} from 'node:fs';
import {basename, join} from 'node:path';
import {buildCustomRoute} from 'next/dist/lib/build-custom-route.js';
import type {ManifestHeaderRoute, ManifestRewriteRoute} from 'next/dist/build/index.js';
import type {Rewrite} from 'next/dist/lib/load-custom-routes';

// These eight shared opening chunks account for most of the initial transfer.
// Keep the ordinary JS and its filename. The build must emit a matching sidecar
// for every selected chunk, even if the deployment changes the player hash.
const chunk = '(?:(?:65587|5861|46867|78357|webpack|87c73c54|61968)-|45410\\.)[a-f0-9]{16}\\.js';
const filename = new RegExp('^static/chunks/' + chunk + '$', 'u');
// Only an explicit, unweighted br token opts in. Leave weighted requests
// (including br;q=0) and ranges to the ordinary static file handler.
const acceptsBrotli = {
  has: [{
    type: 'header',
    key: 'accept-encoding',
    value: '^(?:[a-zA-Z0-9_-]+,\\s*)*[bB][rR](?:,\\s*[a-zA-Z0-9_-]+)*$',
  }],
  missing: [{type: 'header', key: 'range'}],
} satisfies Pick<Rewrite, 'has' | 'missing'>;

export function openingBrotliRoutes(name: string) {
  if (!filename.test(name)) throw new Error('Invalid public opening script: ' + name);
  const source = '/_next/' + name;
  return {
    rewrite: buildCustomRoute('rewrite', {...acceptsBrotli, source, destination: source + '.br'}),
    headers: [
      buildCustomRoute('header', {source, headers: [
        {key: 'Cache-Control', value: 'public, max-age=31536000, immutable, no-transform'},
        {key: 'Vary', value: 'Accept-Encoding'},
      ]}),
      buildCustomRoute('header', {...acceptsBrotli, source, headers: [
        {key: 'Content-Type', value: 'application/javascript; charset=utf-8'},
        {key: 'Content-Encoding', value: 'br'},
      ]}),
    ],
  };
}

// Next evaluates headers and rewrites before Webpack names the chunks. Register
// exact paths after compilation so a missing script never gets a br header.
export function registerOpeningBrotli(dist: string) {
  const manifestFile = join(dist, 'g678-core-scripts.json');
  if (!existsSync(manifestFile)) return;
  const {common}: {common: string[]} = JSON.parse(readFileSync(manifestFile, 'utf8'));
  const files = readdirSync(join(dist, 'static/chunks'))
    .filter(name => name.endsWith('.js.br'))
    .map(name => 'static/chunks/' + name.slice(0, -3)).sort();
  const opening = common.filter(name => filename.test(name));
  if (opening.length !== 8 || !opening.every(name => files.includes(name)) ||
      files.some(name => !opening.includes(name) && !/^static\/chunks\/45410\.[a-f0-9]{16}\.js$/u.test(name))) {
    throw new Error('Incomplete opening compression output');
  }
  const rules = files.map(name => {
    const raw = readFileSync(join(dist, name));
    const encoded = readFileSync(join(dist, name + '.br'));
    if (!brotliDecompressSync(encoded).equals(raw)) throw new Error('Opening script mismatch: ' + name);
    return openingBrotliRoutes(name);
  });
  const routesFile = join(dist, 'routes-manifest.json');
  const routes: {headers: ManifestHeaderRoute[]; rewrites: {beforeFiles: ManifestRewriteRoute[]}} = JSON.parse(readFileSync(routesFile, 'utf8'));
  if (routes.rewrites.beforeFiles.some(route => route.destination.endsWith('.js.br'))) {
    throw new Error('Opening compression routes already registered');
  }
  for (const rule of rules) {
    routes.headers.push(...rule.headers);
    routes.rewrites.beforeFiles.push(rule.rewrite);
  }
  const output = JSON.stringify(routes, null, 2) + '\n';
  for (const file of [routesFile, join(dist, 'standalone/apps/web', basename(dist), 'routes-manifest.json')]) {
    if (!existsSync(file)) continue;
    writeFileSync(file + '.tmp', output, {flag: 'wx'});
    renameSync(file + '.tmp', file);
  }
  console.info('Verified Brotli opening routes: ' + rules.length);
}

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

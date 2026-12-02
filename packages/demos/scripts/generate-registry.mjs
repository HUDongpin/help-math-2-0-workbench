#!/usr/bin/env node

import {mkdir, readdir, readFile, rm, stat, writeFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const scriptPath = fileURLToPath(import.meta.url);
const packageRoot = path.resolve(path.dirname(scriptPath), '..');
const repositoryRoot = path.resolve(packageRoot, '../..');
const outputPath = path.join(packageRoot, 'src/registry.generated.ts');
const groupOutputDirectory = path.join(packageRoot, 'src/registry');
const metadataOutputPath = path.join(packageRoot, 'src/registry-metadata.generated.ts');

async function readJson(filePath) {
  return JSON.parse(await readFile(filePath, 'utf8'));
}

function validKey(value) {
  return typeof value === 'string' && /^[a-z0-9][a-z0-9-]*$/.test(value);
}

function validModule(value) {
  return typeof value === 'string' && /^\.\/modules\/[a-z0-9][a-z0-9-]*$/.test(value);
}

async function moduleExists(specifier) {
  const base = path.join(packageRoot, 'src', specifier.slice(2));
  for (const extension of ['.tsx', '.ts']) {
    try {
      if ((await stat(`${base}${extension}`)).isFile()) return true;
    } catch {
      // Try the next supported TypeScript extension.
    }
  }
  return false;
}

function ledgerEntries(value) {
  if (!value || typeof value !== 'object' || value.schemaVersion !== 1) {
    throw new Error('catalog/completion-ledger.json must use schemaVersion 1');
  }
  if (!Array.isArray(value.entries)) throw new Error('completion ledger entries must be an array');
  return value.entries;
}

async function strictEntries() {
  const ledgerPath = path.join(repositoryRoot, 'catalog/completion-ledger.json');
  let ledger;
  try {
    ledger = await readJson(ledgerPath);
  } catch (error) {
    if (error?.code === 'ENOENT') return [];
    throw error;
  }
  return ledgerEntries(ledger).map((item) => ({
    key: item?.animationId,
    module: item?.registryModule,
    maturity: 'strict-complete',
    scope: 'strict-ledger'
  }));
}

async function privateCurrentJsEntries() {
  const document = await readJson(
    path.join(packageRoot, 'private-current-js-registry.json'),
  );
  const calibrations = document.schemaVersion === 1 &&
      document.registryScope === 'private-engineering'
    ? [document]
    : document.schemaVersion === 2 &&
        document.registryScope === 'private-engineering' &&
        Array.isArray(document.calibrations)
      ? document.calibrations
      : null;
  if (!calibrations || calibrations.length === 0) {
    throw new Error(
      'private-current-js-registry.json must bind one or more private-engineering calibrations',
    );
  }
  const calibrationIds = new Set();
  const output = [];
  for (const calibration of calibrations) {
    if (
      typeof calibration?.calibrationId !== 'string' ||
      !calibration.calibrationId ||
      typeof calibration.freezeManifest !== 'string' ||
      !calibration.freezeManifest.startsWith(
        'catalog/product-bridge-calibrations/',
      ) ||
      !Array.isArray(calibration.entries) ||
      calibrationIds.has(calibration.calibrationId)
    ) {
      throw new Error(
        'private Current-JS calibration identity, freeze, or entries are invalid',
      );
    }
    calibrationIds.add(calibration.calibrationId);
    const freeze = await readJson(
      path.join(repositoryRoot, calibration.freezeManifest),
    );
    if (
      freeze.schemaVersion !== 1 ||
      freeze.calibrationId !== calibration.calibrationId ||
      !Array.isArray(freeze.selectedPages)
    ) {
      throw new Error('private Current-JS registry freeze manifest is invalid');
    }
    const selected = new Map(
      freeze.selectedPages.map((page) => [
        page?.animationId,
        page?.complexityLane,
      ]),
    );
    for (const entry of calibration.entries) {
      if (
        entry?.maturity !== 'private-current-js' ||
        selected.get(entry?.key) !== entry?.complexityLane
      ) {
        throw new Error(
          `Private registry entry is not frozen by ${calibration.calibrationId}: ${entry?.key}`,
        );
      }
      output.push({
        ...entry,
        scope: 'private-engineering',
        calibrationId: calibration.calibrationId,
      });
    }
  }
  return output;
}

export async function buildRegistrySource() {
  const prototypes = await readJson(path.join(packageRoot, 'prototype-registry.json'));
  if (prototypes.schemaVersion !== 1 || !Array.isArray(prototypes.entries)) {
    throw new Error('prototype-registry.json must use schemaVersion 1 with an entries array');
  }
  const prototypeEntries = prototypes.entries.map((entry) => ({
    ...entry,
    scope: 'prototype',
  }));
  const entries = [
    ...prototypeEntries,
    ...(await privateCurrentJsEntries()),
    ...(await strictEntries()),
  ].sort((a, b) =>
    String(a.key).localeCompare(String(b.key))
  );
  const seen = new Set();
  for (const entry of entries) {
    if (!validKey(entry.key)) throw new Error(`Invalid animation registry key: ${entry.key}`);
    if (!validModule(entry.module)) throw new Error(`Invalid module for ${entry.key}: ${entry.module}`);
    if (!['legacy-prototype', 'private-current-js', 'strict-complete'].includes(entry.maturity)) {
      throw new Error(`Invalid maturity for ${entry.key}: ${entry.maturity}`);
    }
    if (!['prototype', 'private-engineering', 'strict-ledger'].includes(entry.scope)) {
      throw new Error(`Invalid registry scope for ${entry.key}: ${entry.scope}`);
    }
    if (
      entry.scope === 'private-engineering' &&
      (typeof entry.calibrationId !== 'string' || !entry.calibrationId)
    ) {
      throw new Error(`Private registry calibration is missing for ${entry.key}`);
    }
    if (entry.clock !== undefined && entry.clock !== 'renderer') {
      throw new Error(`Invalid clock for ${entry.key}: ${entry.clock}`);
    }
    if (seen.has(entry.key)) throw new Error(`Duplicate animation registry key: ${entry.key}`);
    seen.add(entry.key);
    if (!(await moduleExists(entry.module))) {
      throw new Error(`Registry module does not exist for ${entry.key}: ${entry.module}`);
    }
  }
  const registrations = entries.map((entry) =>
    `  '${entry.key}': Object.freeze({maturity: '${entry.maturity}', scope: '${entry.scope}'${entry.calibrationId ? `, calibrationId: '${entry.calibrationId}'` : ''}${entry.clock ? `, clock: '${entry.clock}'` : ''}})`
  );
  const metadata = [
    '/* This file is generated by scripts/generate-registry.mjs. Do not edit. */',
    "import type {AnimationModule} from './contract';",
    '',
    'export type AnimationModuleLoader = () => Promise<AnimationModule>;',
    "export type AnimationRegistryScope = 'prototype' | 'private-engineering' | 'strict-ledger';",
    'export type AnimationModuleRegistrationScope = AnimationRegistryScope;',
    'export interface AnimationModuleRegistration {',
    "  readonly maturity: AnimationModule['maturity'];",
    '  readonly scope: AnimationRegistryScope;',
    '  readonly calibrationId?: string;',
    '  /** Present only for modules that run their own clock (see AnimationModule.clock). */',
    "  readonly clock?: 'renderer';",
    '}',
    '',
    'export const animationModuleRegistrations: Readonly<Record<string, AnimationModuleRegistration>> = Object.freeze({',
    registrations.join(',\n'),
    '});',
    ''
  ].join('\n');
  const groups = new Map();
  for (const entry of entries) {
    const group = animationRegistryGroupForKey(entry.key);
    groups.set(group, [...(groups.get(group) ?? []), entry]);
  }
  const groupSources = new Map([...groups].sort(([a], [b]) => a.localeCompare(b)).map(([group, groupEntries]) => {
    const loaders = groupEntries.map((entry) => {
      const specifier = `.${entry.module}`;
      return entry.maturity === 'private-current-js'
        ? `  '${entry.key}': () => import('${specifier}').then(({default: animationModule}) => Object.freeze({...animationModule, maturity: 'private-current-js' as const}))`
        : `  '${entry.key}': () => import('${specifier}').then(({default: animationModule}) => animationModule)`;
    });
    return [group, [
      '/* This file is generated by scripts/generate-registry.mjs. Do not edit. */',
      "import type {AnimationModuleLoader} from '../registry-metadata.generated';",
      '',
      `export const animationRegistryGroup = '${group}';`,
      '',
      'export const animationModuleLoaders: Readonly<Record<string, AnimationModuleLoader>> = Object.freeze({',
      loaders.join(',\n'),
      '});',
      ''
    ].join('\n')];
  }));
  const index = [
    '/* This file is generated by scripts/generate-registry.mjs. Do not edit. */',
    "import type {AnimationModuleLoader} from './registry-metadata.generated';",
    '',
    'export type AnimationModuleLoaderGroup = Readonly<{',
    '  animationRegistryGroup: string;',
    '  animationModuleLoaders: Readonly<Record<string, AnimationModuleLoader>>;',
    '}>;',
    '',
    '/** One lazily loaded loader table per lesson (plus "misc"), so a lesson page never ships the others. */',
    'export const animationModuleLoaderGroups: Readonly<Record<string, () => Promise<AnimationModuleLoaderGroup>>> = Object.freeze({',
    [...groupSources.keys()].map((group) => `  '${group}': () => import('./registry/${group}.generated')`).join(',\n'),
    '});',
    ''
  ].join('\n');
  return {metadata, index, groupSources};
}

/** Mirrors animationRegistryGroupForKey in src/animation-registry-group.ts. */
export function animationRegistryGroupForKey(key) {
  return /^course-(g0\d-l\d\d)-/u.exec(key)?.[1] ?? 'misc';
}

async function main() {
  const {metadata, index, groupSources} = await buildRegistrySource();
  const outputs = new Map([
    [outputPath, index],
    [metadataOutputPath, metadata],
    ...[...groupSources].map(([group, source]) => [path.join(groupOutputDirectory, `${group}.generated.ts`), source]),
  ]);
  const check = process.argv.includes('--check');
  const existingGroups = (await readdir(groupOutputDirectory).catch(() => []))
    .filter((file) => file.endsWith('.generated.ts'))
    .map((file) => path.join(groupOutputDirectory, file));
  const stale = existingGroups.filter((file) => !outputs.has(file));
  if (check && stale.length) {
    throw new Error(`Stale registry group files: ${stale.map((file) => path.relative(packageRoot, file)).join(', ')}`);
  }
  if (!check) {
    await mkdir(groupOutputDirectory, {recursive: true});
    await Promise.all(stale.map((file) => rm(file)));
  }
  for (const [destination, source] of outputs) {
    if (check) {
      const existing = await readFile(destination, 'utf8').catch(() => '');
      if (existing !== source) {
        throw new Error(`${path.relative(packageRoot, destination)} is stale; run npm run generate:registry --workspace @helpmath/demos`);
      }
    } else {
      await writeFile(destination, source);
    }
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === scriptPath) {
  main().catch((error) => {
    process.stderr.write(`${error.message}\n`);
    process.exitCode = 1;
  });
}

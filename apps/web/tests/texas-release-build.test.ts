import assert from 'node:assert/strict';
import {existsSync, readFileSync, readdirSync} from 'node:fs';
import {join} from 'node:path';
import test from 'node:test';

import nextConfig from '../next.config';

const web = join(import.meta.dirname, '..');
type Rule = {pattern: RegExp; target: string};

function replacements(vercel: string | undefined): Rule[] {
  const previous = process.env.VERCEL;
  if (vercel === undefined) delete process.env.VERCEL;
  else process.env.VERCEL = vercel;
  try {
    class NormalModuleReplacementPlugin {
      constructor(readonly pattern: RegExp, readonly target: string) {}
    }
    const config = {plugins: [] as Rule[]};
    nextConfig.webpack!(config, {webpack: {NormalModuleReplacementPlugin}, isServer: true} as never);
    return config.plugins;
  } finally {
    if (previous === undefined) delete process.env.VERCEL;
    else process.env.VERCEL = previous;
  }
}

// Extra lazy files make the production build refuse the classroom file list.
test('Vercel builds replace the only way into the Texas pilot code', () => {
  const importers: string[] = [];
  for (const folder of ['app', 'lib', 'components']) {
    for (const name of readdirSync(join(web, folder), {recursive: true, encoding: 'utf8'})) {
      if (!/\.tsx?$/.test(name) || name.startsWith('texas/')) continue;
      const source = readFileSync(join(web, folder, name), 'utf8');
      for (const [, path] of source.matchAll(/(?:from|import)\s*\(?\s*['"]([^'"]*\/texas\/[^'"]*)['"]/g)) importers.push(`${folder}/${name}: ${path}`);
    }
  }
  const entry = '@/components/texas/texas-pilot-page';
  // The separate study route statically reuses the learner renderer only.
  assert.deepEqual(importers, ['app/[locale]/page.tsx: ' + entry,
    'components/texas-study/player.tsx: ../texas/texas-lesson']);
  const study = readFileSync(join(web,'components/texas-study/player.tsx'),'utf8');
  assert.match(study, /import \{LessonSession\} from '\.\.\/texas\/texas-lesson'/);
  assert.doesNotMatch(study, /texas-pilot-(frame|client|page)|texas-studio/);

  const rule = replacements('1').find(({pattern}) => pattern.test(entry));
  assert(rule && existsSync(rule.target));
  assert.match(readFileSync(rule.target, 'utf8'), /export function texasPilotPage\(\): null/);
  assert(!replacements(undefined).some(({pattern}) => pattern.test(entry)));
});

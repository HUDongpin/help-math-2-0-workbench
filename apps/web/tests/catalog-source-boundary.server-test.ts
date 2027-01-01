import assert from 'node:assert/strict';
import {mkdtempSync, mkdirSync, rmSync, realpathSync, symlinkSync, writeFileSync} from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import {resolveCatalogSource, type CatalogAnimation} from '../lib/catalog';

function fixture(run: (root: string, archive: string) => void) {
  const root = realpathSync(mkdtempSync(path.join(os.tmpdir(), 'helpmath-source-boundary-')));
  const cwd = process.cwd();
  const archive = path.join(root, 'source-assets/flash/HELP MATH_ORIGINAL FILES');
  try {
    mkdirSync(path.join(root, 'catalog'), {recursive:true});
    writeFileSync(path.join(root, 'catalog/animations.json'), '{}');
    mkdirSync(archive, {recursive:true});
    process.chdir(root);
    run(root, archive);
  } finally {
    process.chdir(cwd);
    rmSync(root, {recursive:true, force:true});
  }
}
const animation = (source: string) => ({source:{path:source}} as CatalogAnimation);

test('source resolution accepts an ordinary file inside the declared archive', () => fixture((_root, archive) => {
  const file = path.join(archive, 'safe.swf');
  writeFileSync(file, 'isolated fixture');
  assert.equal(resolveCatalogSource(animation('safe.swf')), file);
}));

test('source resolution rejects missing files, directories and lexical escapes', () => fixture((root, archive) => {
  const sibling = path.join(root, 'source-assets/flash/HELP MATH_ORIGINAL FILES-other.swf');
  writeFileSync(sibling, 'outside fixture');
  for (const source of ['missing.swf', '.', '../HELP MATH_ORIGINAL FILES-other.swf', sibling]) {
    assert.equal(resolveCatalogSource(animation(source)), undefined, source);
  }
  mkdirSync(path.join(archive, 'folder'));
  assert.equal(resolveCatalogSource(animation('folder')), undefined);
}));

test('source resolution rejects file aliases outside the archive', () => fixture((root, archive) => {
  const outside = path.join(root, 'outside.swf');
  writeFileSync(outside, 'private fixture');
  symlinkSync(outside, path.join(archive, 'linked.swf'));
  assert.equal(resolveCatalogSource(animation('linked.swf')), undefined);
}));

test('source resolution rejects directory aliases and broken alias chains outside the archive', () => fixture((root, archive) => {
  const outside = path.join(root, 'outside');
  mkdirSync(outside);
  writeFileSync(path.join(outside, 'private.swf'), 'private fixture');
  symlinkSync(outside, path.join(archive, 'linked'));
  symlinkSync(path.join(root, 'absent'), path.join(archive, 'broken.swf'));
  assert.equal(resolveCatalogSource(animation('linked/private.swf')), undefined);
  assert.equal(resolveCatalogSource(animation('broken.swf')), undefined);
}));

test('source resolution keeps archive-root and internal aliases usable while bounding their real targets', () => fixture((root, archive) => {
  const actualArchive = path.join(root, 'actual-archive');
  rmSync(archive, {recursive:true});
  mkdirSync(actualArchive);
  symlinkSync(actualArchive, archive);
  writeFileSync(path.join(actualArchive, 'safe.swf'), 'isolated fixture');
  symlinkSync('safe.swf', path.join(actualArchive, 'internal.swf'));
  const result = resolveCatalogSource(animation('internal.swf'));
  assert.ok(result);
  // The resolved filename rather than a re-followed mutable alias is returned.
  assert.equal(result, path.join(actualArchive, 'safe.swf'));
}));

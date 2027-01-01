import assert from 'node:assert/strict';
import {mkdtemp, mkdir, rm, writeFile, rename, stat, utimes, symlink} from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';

import {catalogInputIdentity} from '../lib/catalog-cache-identity';

test('catalog cache identity is stable until a bound input file changes', async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), 'helpmath-catalog-cache-'));
  try {
    await mkdir(path.join(root, 'catalog'));
    const files = [
      'animations.json',
      'missing-references.json',
      'completion-ledger.json',
      'lesson-releases.json',
      'lesson-release-ledger.json',
    ];
    for (const file of files) await writeFile(path.join(root, 'catalog', file), '{}\n');
    const first = catalogInputIdentity(root);
    assert.equal(catalogInputIdentity(root), first);

    await writeFile(path.join(root, 'catalog', 'completion-ledger.json'), '{"changed":true}\n');
    assert.notEqual(catalogInputIdentity(root), first);
  } finally {
    await rm(root, {recursive: true, force: true});
  }
});

test('catalog cache identity safely represents optional missing release files', async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), 'helpmath-catalog-cache-missing-'));
  try {
    await mkdir(path.join(root, 'catalog'));
    const identity = catalogInputIdentity(root);
    assert.match(identity, /lesson-releases\.json:missing/);
    assert.match(identity, /lesson-release-ledger\.json:missing/);
  } finally {
    await rm(root, {recursive: true, force: true});
  }
});

test('same-size writes and atomic replacements invalidate catalog identity even with restored mtime', async () => {
 const root=await mkdtemp(path.join(os.tmpdir(),'helpmath-cache-replace-'));
 try{
  await mkdir(path.join(root,'catalog'));const file=path.join(root,'catalog/animations.json');await writeFile(file,'{"a":1}');const first=catalogInputIdentity(root);const metadata=await stat(file);
  await writeFile(file,'{"b":2}');await utimes(file,metadata.atime,metadata.mtime);const rewritten=catalogInputIdentity(root);assert.notEqual(rewritten,first);
  const next=file+'.next';await writeFile(next,'{"b":2}');await utimes(next,metadata.atime,metadata.mtime);await rename(next,file);assert.notEqual(catalogInputIdentity(root),rewritten);
 }finally{await rm(root,{recursive:true,force:true});}
});
test('catalog root alias retargets and optional-file removal/recreation invalidate cache identity',async()=>{
 const root=await mkdtemp(path.join(os.tmpdir(),'helpmath-cache-alias-'));
 try{
  for(const name of ['one','two']){await mkdir(path.join(root,name));await writeFile(path.join(root,name,'animations.json'),'{}');}
  const alias=path.join(root,'catalog');await symlink(path.join(root,'one'),alias);const first=catalogInputIdentity(root);await rm(alias);await symlink(path.join(root,'two'),alias);const second=catalogInputIdentity(root);assert.notEqual(second,first);
  const release=path.join(alias,'lesson-releases.json');await writeFile(release,'{}');const present=catalogInputIdentity(root);assert.notEqual(present,second);await rm(release);assert.match(catalogInputIdentity(root),/lesson-releases\.json:missing/);await writeFile(release,'{}');assert.notEqual(catalogInputIdentity(root),present);
 }finally{await rm(root,{recursive:true,force:true});}
});

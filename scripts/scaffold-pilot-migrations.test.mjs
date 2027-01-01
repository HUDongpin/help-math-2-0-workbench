import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {mkdtemp, mkdir, readFile, rm, writeFile} from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import test from 'node:test';
import * as source from './scaffold-pilot-migrations.mjs';

// Copy the delivered module but replace its source-writer dependency. All
// source bytes are isolated fixtures; no real pilot transaction is executed.
async function isolatedPilotModule(run) {
  const root = await mkdtemp(path.join(os.tmpdir(), 'pilot-scope-fixture-'));
  try {
    await mkdir(path.join(root, 'scripts'));
    await writeFile(path.join(root, 'scripts/scaffold-pilot-migrations.mjs'),
      await readFile(new URL('./scaffold-pilot-migrations.mjs', import.meta.url)));
    await writeFile(path.join(root, 'scripts/create-flash-migration.mjs'), `
      import {readFile} from 'node:fs/promises';
      import {createHash} from 'node:crypto';
      export const writes = [];
      export async function scaffoldMigration(options) {writes.push(options);}
      export async function sha256File(file) {return createHash('sha256').update(await readFile(file)).digest('hex');}
    `);
    const bytes = Buffer.from('isolated metadata fixture; never a learning/source artifact');
    for (const pilot of source.PILOT_MIGRATIONS) for (const input of [pilot.swf, pilot.fla].filter(Boolean)) {
      const file = path.join(root, input);await mkdir(path.dirname(file), {recursive:true});await writeFile(file, bytes);
    }
    const module = await import(pathToFileURL(path.join(root, 'scripts/scaffold-pilot-migrations.mjs')));
    const dependency = await import(pathToFileURL(path.join(root, 'scripts/create-flash-migration.mjs')));
    await run({root, module, writes: dependency.writes, bytes});
  } finally {await rm(root, {recursive:true,force:true});}
}

test('default pilot execution excludes the legacy lesson shell while retaining historical audit metadata', async () => {
  await isolatedPilotModule(async ({module,writes}) => {
    assert.equal(module.PILOT_MIGRATIONS.length,16,'dated exported audit metadata is retained');
    const result = await module.scaffoldPilotMigrations({dryRun:true});
    assert.equal(result.length,15);
    assert.ok(result.every(({id}) => !id.startsWith('shell-course-g04-l01-')));
    assert.deepEqual(writes,[]);
  });
});

test('explicit excluded shell identity or source path is rejected before synthetic source inspection or writes', async t => {
  for (const pilot of [
    {id:'shell-course-g04-l01-index-local',swf:'/missing/synthetic-source.swf'},
    {id:'synthetic-page-name',swf:'source-assets/flash/HELP MATH_ORIGINAL FILES/HELP_COURSES/ELMGR4/L1/index_local.swf'},
  ]) for (const dryRun of [false,true]) await t.test(`${pilot.id} ${dryRun ? 'preview' : 'write'}`, async () => {
    await isolatedPilotModule(async ({module,writes}) => {
      await assert.rejects(module.scaffoldPilotMigrations({pilots:[pilot],dryRun}),/excluded.*page-only|outside.*page-only/i);
      assert.deepEqual(writes,[]);
    });
  });
});

test('unsafe pilot IDs reject before path inspection or writer calls', async t => {
  for (const id of ['../outside','/outside','nested/page',123]) await t.test(String(id),async () => {
    await isolatedPilotModule(async ({module,writes}) => {
      await assert.rejects(module.scaffoldPilotMigrations({pilots:[{id,swf:'/missing/synthetic.swf'}]}),/Animation ID/i);
      assert.deepEqual(writes,[]);
    });
  });
});

test('eligible page source retains create-preview and exact existing-workspace conflict contracts',async () => {
  await isolatedPilotModule(async ({root,module,writes,bytes}) => {
    const swf=path.join(root,'ordinary.swf');await writeFile(swf,bytes);
    const pilot={id:'course-g04-l01-in-001',swf};
    const [preview]=await module.scaffoldPilotMigrations({pilots:[pilot],dryRun:true});
    assert.equal(preview.action,'create');assert.deepEqual(writes,[]);
    const destination=path.join(root,'migrations',pilot.id);await mkdir(destination,{recursive:true});
    const manifest={id:pilot.id,animationId:pilot.id,assetId:`swf-${createHash('sha256').update(bytes).digest('hex')}`,
      status:'preserved',source:{swf,placementPath:swf,fla:'',swfSha256:createHash('sha256').update(bytes).digest('hex'),flaSha256:'',pairedFlaStatus:'missing'}};
    const original=JSON.stringify(manifest);await writeFile(path.join(destination,'migration.json'),original);
    const [existing]=await module.scaffoldPilotMigrations({pilots:[pilot],dryRun:true});assert.equal(existing.action,'skip');
    await writeFile(swf,'changed isolated fixture');
    await assert.rejects(module.scaffoldPilotMigrations({pilots:[pilot],dryRun:true}),/existing workspace conflicts/);
    assert.equal(await readFile(path.join(destination,'migration.json'),'utf8'),original);assert.deepEqual(writes,[]);
  });
});

test('an invalid pilot ID cannot claim an otherwise matching workspace outside its output root',async () => {
  await isolatedPilotModule(async ({root,module,writes,bytes}) => {
    const pilot={id:'../outside',swf:path.join(root,'ordinary.swf')};await writeFile(pilot.swf,bytes);
    const destination=path.join(root,'outside');await mkdir(destination);
    const digest=createHash('sha256').update(bytes).digest('hex');
    const manifest=JSON.stringify({id:pilot.id,animationId:pilot.id,assetId:`swf-${digest}`,status:'preserved',
      source:{swf:pilot.swf,placementPath:pilot.swf,fla:'',swfSha256:digest,flaSha256:'',pairedFlaStatus:'missing'}});
    await writeFile(path.join(destination,'migration.json'),manifest);
    await assert.rejects(module.scaffoldPilotMigrations({pilots:[pilot],dryRun:true}),/Animation ID/i);
    assert.equal(await readFile(path.join(destination,'migration.json'),'utf8'),manifest);assert.deepEqual(writes,[]);
  });
});

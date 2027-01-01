import assert from 'node:assert/strict';
import test from 'node:test';
import {mkdtemp, readFile, rm, symlink, writeFile} from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {bindings, runPipeline} from './lib/flash-product-pipeline.mjs';

async function fixture(t) {
  const root = await mkdtemp(path.join(os.tmpdir(), 'flash-product-pipeline-test-'));
  t.after(() => rm(root, {recursive: true, force: true}));
  await Promise.all(['a', 'b', 'c', 'shared', 'gate'].map(file => writeFile(path.join(root, file), 'initial')));
  const stages = ['a', 'b', 'c'].map(id => ({id, pages: [id], requires: [],
    inputs: id === 'c' ? ['c'] : [id, 'shared'], outputs: [`${id}.out`],
    command: [process.execPath, '-e', `const fs=require('fs');fs.writeFileSync('${id}.out',${JSON.stringify(id)}+fs.readFileSync('${id}','utf8'));`]}));
  stages.push({id: 'my-lesson', pages: ['a', 'b', 'c'], requires: ['a', 'b', 'c'],
    inputs: ['gate'], outputs: [], cacheable: false,
    command: [process.execPath, '-e', "if(require('fs').readFileSync('gate','utf8')==='fail')process.exit(1);"]});
  const run = options => runPipeline({root, stages, tools: {node: process.version}, directory: path.join(root, 'runs'), ...options});
  return {root, stages, run};
}

test('unchanged prerequisites resume from verified cache while host validation always runs', async t => {
  const {run} = await fixture(t);
  assert.equal((await run()).receipt.status, 'product-host-verified');
  const second = await run();
  assert.deepEqual(second.receipt.stages.map(x => x.status), ['cache-hit', 'cache-hit', 'cache-hit', 'passed']);
});

test('pipeline file bindings reject stable file and directory aliases outside the declared root', async t => {
  const {root} = await fixture(t);
  const outside = await mkdtemp(path.join(os.tmpdir(), 'flash-product-binding-outside-'));
  t.after(() => rm(outside, {recursive: true, force: true}));
  await writeFile(path.join(outside, 'foreign'), 'outside bytes');
  await symlink(path.join(outside, 'foreign'), path.join(root, 'file-link'));
  await symlink(outside, path.join(root, 'directory-link'));
  await t.test('file alias', () => assert.rejects(bindings(root, ['file-link']), /Outside root/u));
  await t.test('directory alias', () => assert.rejects(bindings(root, ['directory-link/foreign']), /Outside root/u));
});

test('pipeline file bindings retain contained aliases and reject lexical traversal', async t => {
  const {root} = await fixture(t);
  await symlink(path.join(root, 'a'), path.join(root, 'inside-link'));
  const [original] = await bindings(root, ['a']);
  const [alias] = await bindings(root, ['inside-link']);
  assert.equal(alias.sha256, original.sha256);
  assert.equal(alias.bytes, original.bytes);
  await assert.rejects(bindings(root, ['../outside']), /Outside root/u);
});

test('shared change invalidates only declared consumers; corrupted output is rebuilt', async t => {
  const {root, run} = await fixture(t);
  await run();
  await writeFile(path.join(root, 'shared'), 'changed');
  assert.deepEqual((await run()).receipt.stages.map(x => x.status), ['passed', 'passed', 'cache-hit', 'passed']);
  await writeFile(path.join(root, 'c.out'), 'tampered');
  assert.equal((await run()).receipt.stages[2].status, 'passed');
  assert.equal(await readFile(path.join(root, 'c.out'), 'utf8'), 'cinitial');
});

test('failed host validation retains evidence and never creates product success; next run resumes', async t => {
  const {root, run} = await fixture(t);
  await writeFile(path.join(root, 'gate'), 'fail');
  const failed = await run();
  assert.equal(failed.receipt.status, 'failed');
  assert.equal(JSON.parse(await readFile(path.join(failed.runDir, 'receipt.json'))).status, 'failed');
  await writeFile(path.join(root, 'gate'), 'fixed');
  assert.deepEqual((await run()).receipt.stages.map(x => x.status), ['cache-hit', 'cache-hit', 'cache-hit', 'passed']);
});

test('plan and bounded execution do not claim host verification; tool changes invalidate cache', async t => {
  const {run} = await fixture(t);
  const plan = await run({plan: true});
  assert.equal(plan.runDir, null);
  assert.equal(plan.receipt.status, 'plan');
  assert.equal((await run({until: 'b'})).receipt.status, 'partial');
  assert.equal((await run({tools: {node: 'changed'}})).receipt.stages[0].status, 'passed');
});

test('missing inputs leave a failed receipt instead of disappearing before execution', async t => {
  const {root, run} = await fixture(t);
  await rm(path.join(root, 'shared'));
  const result = await run();
  assert.equal(result.receipt.status, 'failed');
  assert.match(result.receipt.error, /ENOENT/);
  assert.equal(JSON.parse(await readFile(path.join(result.runDir, 'receipt.json'))).status, 'failed');
});

test('semantically corrupt cached outputs regenerate missing artifacts before successful completion', async t => {
  const {root, run} = await fixture(t);
  const first = await run();
  assert.equal(first.receipt.status, 'product-host-verified');
  const stage = first.receipt.stages[0];
  const cacheFile = path.join(root, 'runs', 'cache', `${stage.key}.json`);
  const cache = JSON.parse(await readFile(cacheFile, 'utf8'));
  await rm(path.join(root, 'a.out'));
  await writeFile(cacheFile, JSON.stringify({...cache, outputs: null}));

  const resumed = await run();
  assert.equal(resumed.receipt.status, 'product-host-verified');
  assert.deepEqual(resumed.receipt.stages.map(row => row.status), ['passed', 'cache-hit', 'cache-hit', 'passed']);
  assert.equal(await readFile(path.join(root, 'a.out'), 'utf8'), 'ainitial');
  const repairedCache = JSON.parse(await readFile(cacheFile, 'utf8'));
  assert.deepEqual(repairedCache.outputs, resumed.receipt.stages[0].outputs);

  const plan = await run({plan: true});
  assert.equal(plan.receipt.stages[0].status, 'cache-hit');
  assert.equal(plan.receipt.status, 'plan');
});


test('malformed or untrusted cache records rerun the stage without promoting cached success', async t => {
  for (const [name, mutate] of [
    ['invalid JSON', () => '{invalid'],
    ['null cache record', () => 'null'],
    ['partial status', cache => JSON.stringify({...cache, status: 'partial'})],
    ['different stage key', cache => JSON.stringify({...cache, key: 'different'})],
  ]) await t.test(name, async t => {
    const {root, run} = await fixture(t);
    const first = await run();
    const row = first.receipt.stages[0];
    const cacheFile = path.join(root, 'runs', 'cache', `${row.key}.json`);
    const cache = JSON.parse(await readFile(cacheFile, 'utf8'));
    await writeFile(cacheFile, mutate(cache));
    const resumed = await run();
    assert.equal(resumed.receipt.status, 'product-host-verified');
    assert.deepEqual(resumed.receipt.stages.map(stage => stage.status), ['passed', 'cache-hit', 'cache-hit', 'passed']);
    const repaired = JSON.parse(await readFile(cacheFile, 'utf8'));
    assert.equal(repaired.key, row.key);
    assert.equal(repaired.status, 'passed');
    assert.deepEqual(repaired.outputs, resumed.receipt.stages[0].outputs);
  });
});

test('a stage that changes a declared input fails before cache or host-success promotion', async t => {
  const {root, stages, run} = await fixture(t);
  stages[0].command = [process.execPath, '-e', "const fs=require('fs');fs.writeFileSync('a.out','fixture output');fs.writeFileSync('shared','changed during execution');"];
  const result = await run();
  assert.equal(result.receipt.status, 'failed');
  assert.equal(result.receipt.stages.length, 1);
  const row = result.receipt.stages[0];
  assert.equal(row.status, 'failed');
  assert.equal(row.error, 'inputs changed during stage');
  await assert.rejects(readFile(path.join(root, 'runs', 'cache', `${row.key}.json`)), {code: 'ENOENT'});
  assert.equal(JSON.parse(await readFile(path.join(result.runDir, 'receipt.json'), 'utf8')).status, 'failed');
});

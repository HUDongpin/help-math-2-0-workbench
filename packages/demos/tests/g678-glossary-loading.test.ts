import assert from 'node:assert/strict';
import test from 'node:test';
import {canvasGlossaryKeys, canvasGlossaryRecord, quizSectionScripts, vocabularyBinding, type CanvasGlossaryRecord} from '../src/hfr/canvas-glossary-catalog';
import {createCanvasGlossaryClient} from '../src/hfr/canvas-glossary-client';
import {hfrCanvasGlossaryBinding, hfrCanvasGlossaryEntries, requiresTrustedHfrP027Glossary} from '../src/hfr/source-canvas-glossary';

test('the lazy catalog preserves all source bindings and the exact host-bridge families', async () => {
  const lessons = new Map<string, Record<string, CanvasGlossaryRecord>>();
  for (const id of canvasGlossaryKeys) {
    const row = canvasGlossaryRecord(id)!;
    assert(!id.endsWith('-p001'));
    assert.equal(row.binding.animationId, id);
    assert.equal(hfrCanvasGlossaryBinding(row.metadata), row.binding);
    assert.throws(() => hfrCanvasGlossaryBinding({...row.metadata, sourceSha256: 'bad'}), /METADATA_MISMATCH/);
    const lesson = id.slice(0, -5);
    if (!lessons.has(lesson)) lessons.set(lesson, {});
    lessons.get(lesson)![id] = row;
  }
  assert.equal(lessons.size, 44);
  assert.equal(canvasGlossaryKeys.length, 1795);
  for (const [lesson, records] of lessons) {
    const keys = Object.keys(records);
    let requests = 0;
    const client = createCanvasGlossaryClient({
      [lesson]: [{glossary: keys.map(key => Number(key.slice(-3))), quiz: [], vocabulary: []}, async () => {
        requests++;
        return {glossary: JSON.parse(JSON.stringify(records)), vocabulary: {}, quiz: {}};
      }],
    });
    await client.prepareCanvasGlossary(lesson + '-p001');
    assert.equal(requests, 0);
    assert.equal(client.canvasGlossaryRecord(lesson + '-p001'), undefined);
    assert.throws(() => client.canvasGlossaryRecord(keys[0]), /NOT_READY/);
    await Promise.all(keys.map(key => client.prepareCanvasGlossary(key)));
    for (const key of keys) {
      await client.prepareCanvasGlossary(key);
      assert.deepEqual(client.canvasGlossaryRecord(key, records[key].family), records[key]);
      assert.equal(client.canvasGlossaryRecord(key, 'unrelated'), undefined);
    }
    assert.equal(requests, 1);
  }
});

test('a failed or incorrect lesson chunk cannot silently unbind a control, and can be retried', async () => {
  const key = 'shared-geo001-l02-p027';
  const row = canvasGlossaryRecord(key)!;
  const {sourceSwfSha256, dataSha256} = row.binding;
  assert(requiresTrustedHfrP027Glossary(key, sourceSwfSha256, dataSha256));
  assert(!requiresTrustedHfrP027Glossary(key, sourceSwfSha256, 'wrong'));
  let calls = 0;
  const client = createCanvasGlossaryClient({
    'shared-geo001-l02': [{glossary: [27], quiz: [], vocabulary: []}, async () => {
      if (++calls === 1) throw new Error('offline');
      if (calls === 3) return {glossary: {[key]: {...row, family: 'KEYTERM_BATCH'}}, vocabulary: {}, quiz: {}};
      return {glossary: {[key]: calls === 2 ? canvasGlossaryRecord('shared-nms002-l08-p050')! : row}, vocabulary: {}, quiz: {}};
    }],
  });
  await assert.rejects(client.prepareCanvasGlossary(key)!, /offline/);
  await assert.rejects(client.prepareCanvasGlossary(key)!, /CHUNK_MISMATCH/);
  assert.throws(() => client.canvasGlossaryRecord(key), /NOT_READY/);
  await assert.rejects(client.prepareCanvasGlossary(key)!, /CHUNK_MISMATCH/);
  await client.prepareCanvasGlossary(key);
  assert.equal(client.canvasGlossaryRecord(key, 'GEO_L02_P027'), row);
  assert.equal(client.canvasGlossaryRecord(key, 'KEYTERM_BATCH'), undefined);
});

test('native fallback, cross-batch dictionary entries and source loops keep their original selection', () => {
  assert.equal(canvasGlossaryRecord('shared-nms002-l03-p005')?.entries, undefined);
  assert(canvasGlossaryRecord('shared-nms002-l03-p005')?.binding);
  assert.equal(hfrCanvasGlossaryEntries('shared-nms002-l02-p052')?.length, 2);
  for (const [id, family] of [
    ['shared-alg001-l06-p033', 'KEYTERM_BATCH_7'],
    ['shared-geo001-l01-p026', 'KEYTERM_BATCH'],
    ['shared-geo001-l04-p020', 'GEO_L04_P020'],
    ['shared-nms002-l07-p006', 'NMS_L07'],
  ]) {
    assert.equal(canvasGlossaryRecord(id, family)?.binding.animationId, id);
  }
});

test('quiz and vocabulary pages wait for their own lesson, reject missing entries and share a retry', async () => {
  const id = 'shared-nms002-l11-p015';
  const row = vocabularyBinding(id)!;
  assert.equal(row.animationId, id);
  const quiz = 'shared-alg001-l01-p010';
  assert(quizSectionScripts(quiz));
  let calls = 0;
  const client = createCanvasGlossaryClient({
    'shared-nms002-l11': [{glossary: [], vocabulary: [15], quiz: []}, async () => {
      calls++;
      return {glossary: {}, vocabulary: {[id]: calls === 1 ? {...row, animationId: 'wrong'} : row}, quiz: {}};
    }],
    'shared-alg001-l01': [{glossary: [], vocabulary: [], quiz: [10]}, async () => {
      const scripts: Record<string, string> = {};
      if (++calls > 3) scripts[quiz] = quizSectionScripts(quiz)!;
      return {glossary: {}, vocabulary: {}, quiz: scripts};
    }],
  });
  await client.prepareCanvasGlossary('shared-nms002-l11-p001');
  assert.equal(calls, 0);
  assert.equal(client.vocabularyBinding('shared-nms002-l11-p001'), undefined);
  assert.throws(() => client.vocabularyBinding(id), /NOT_READY/);
  await assert.rejects(client.prepareCanvasGlossary(id)!, /CHUNK_MISMATCH/);
  await Promise.all([client.prepareCanvasGlossary(id), client.prepareCanvasGlossary(id)]);
  assert.equal(calls, 2);
  assert.equal(client.vocabularyBinding(id), row);
  assert.equal(client.canvasGlossaryRecord(id), undefined);
  assert.throws(() => client.quizSectionScripts(quiz), /NOT_READY/);
  await assert.rejects(client.prepareCanvasGlossary(quiz)!, /CHUNK_MISMATCH/);
  assert.throws(() => client.quizSectionScripts(quiz), /NOT_READY/);
  await client.prepareCanvasGlossary(quiz);
  assert.equal(client.quizSectionScripts(quiz), quizSectionScripts(quiz));
});

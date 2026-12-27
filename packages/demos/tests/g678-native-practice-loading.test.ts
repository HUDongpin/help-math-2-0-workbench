import assert from 'node:assert/strict';
import test from 'node:test';

import {createHfrNativePracticeLoader} from '../src/hfr/nms-l11-native-practice.client';
import {readHfrNativePractice as readSynchronous} from '../src/hfr/nms-l11-native-practice';
import {P009_PRACTICE_ID, P010_PRACTICE_ID} from '../src/hfr/nms-l11-practice-ids';
import p009Page from '../src/modules/shared-nms002-l11-p009';
import p010Page from '../src/modules/shared-nms002-l11-p010';

test('both generated pages keep their native text contract in non-release profiles', () => {
  for (const [page, domain, staticFrame] of [
    [p009Page, 'sprite-221', 64],
    [p010Page, 'sprite-204', 47],
  ] as const) {
    const support = readSynchronous(page.key);
    assert(support);
    assert.equal(support.native.animationId, page.key);
    assert.equal(page.textPresentation?.binding, support.binding);
    assert.equal(page.textPresentation?.Renderer, page.Renderer);
    assert.equal(page.textPresentation?.getSnapshot, support.getSnapshot);
    assert.equal(page.textPresentation?.reducedMotionFrameByDomain?.[domain], staticFrame);
  }
});

test('practice preparation is page-scoped, shared among callers and can be retried', async () => {
  const p009 = readSynchronous(P009_PRACTICE_ID)!;
  const p010 = readSynchronous(P010_PRACTICE_ID)!;
  let calls009 = 0;
  let calls010 = 0;
  const practice = createHfrNativePracticeLoader({
    [P009_PRACTICE_ID]: async () => {
      if (++calls009 === 1) throw new Error('offline');
      return calls009 === 2 ? p010 : p009;
    },
    [P010_PRACTICE_ID]: async () => { calls010++; return p010; },
  });

  assert.equal(practice.prepareHfrNativePractice('shared-nms002-l11-p001'), undefined);
  assert.equal(practice.readHfrNativePractice('shared-nms002-l11-p001'), undefined);
  assert.throws(() => practice.readHfrNativePractice(P009_PRACTICE_ID), /NOT_READY/);
  const first = practice.prepareHfrNativePractice(P009_PRACTICE_ID)!;
  assert.equal(practice.prepareHfrNativePractice(P009_PRACTICE_ID), first);
  await assert.rejects(first, /offline/);
  await assert.rejects(practice.prepareHfrNativePractice(P009_PRACTICE_ID)!, /BINDING_MISMATCH/);
  assert.throws(() => practice.readHfrNativePractice(P009_PRACTICE_ID), /NOT_READY/);
  await practice.prepareHfrNativePractice(P009_PRACTICE_ID);
  assert.equal(practice.readHfrNativePractice(P009_PRACTICE_ID), p009);
  assert.equal(practice.prepareHfrNativePractice(P009_PRACTICE_ID), undefined);
  assert.equal(calls009, 3);
  assert.equal(calls010, 0);
  await practice.prepareHfrNativePractice(P010_PRACTICE_ID);
  assert.equal(practice.readHfrNativePractice(P010_PRACTICE_ID), p010);
  assert.equal(calls010, 1);
});

import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import test from 'node:test';

import {
  createHelpMathLearningEvent,
  learningEventDeliveryOutcomes,
  learningEventRetryAfterMs,
} from '../hooks/use-learning-event-recorder';
import {G4_L3_LESSON} from '../lib/g4-l3-lesson-navigation';

test('client recorder builds only the fixed privacy-closed G4 L3 event', () => {
  const event = createHelpMathLearningEvent({
    locale: 'en',
    mode: 'focus',
    presentation: 'modern-wide',
  }, {
    type: 'support.used',
    page: {animationId: G4_L3_LESSON.pages[0]!.animationId},
    progress: {completedPages: 0, percent: 0},
    support: {kind: 'nova-tutor', action: 'opened'},
  }, {
    eventId: '11111111-1111-4111-8111-111111111111',
    sessionId: '22222222-2222-4222-8222-222222222222',
    sequence: 0,
    occurredAt: '2026-08-14T01:02:03.000Z',
  });

  assert.equal(event.releaseId, 'lesson-g04-l03-negative-numbers');
  assert.equal(event.support?.kind, 'nova-tutor');
  assert.equal(JSON.stringify(event).includes('prompt'), false);
  assert.equal(JSON.stringify(event).includes('actor'), false);
});

test('delivery reconciliation covers every queued event and fails closed', () => {
  const first = '11111111-1111-4111-8111-111111111111';
  const second = '22222222-2222-4222-8222-222222222222';
  assert.deepEqual(learningEventDeliveryOutcomes([first, second], 207, {
    results: [{eventId: first, status: 'stored'}],
  }), [
    {eventId: first, status: 'stored'},
    {eventId: second, status: 'retryable'},
  ]);
  assert.deepEqual(learningEventDeliveryOutcomes([first], 503, null), [
    {eventId: first, status: 'retryable'},
  ]);
});

test('the recorder never labels permanently rejected delivery as synced', async () => {
  const source = await readFile(
    new URL('../hooks/use-learning-event-recorder.ts', import.meta.url),
    'utf8',
  );
  assert.match(source, /const rejected = outcomes\.some/);
  assert.match(source, /if \(rejected\)[\s\S]*?setStatus\('error'\)/);
});

test('HTTP Retry-After applies to missing and partial retry acknowledgements only', () => {
  const first = '11111111-1111-4111-8111-111111111111';
  const second = '22222222-2222-4222-8222-222222222222';
  assert.deepEqual(learningEventDeliveryOutcomes([first], 429, null, '60'), [
    {eventId: first, status: 'retryable', retryAfterMs: 60_000},
  ]);
  assert.deepEqual(learningEventDeliveryOutcomes([first, second], 207, {
    results: [{eventId: first, status: 'stored'}, {eventId: second, status: 'retryable', retryAfterMs: 2_000}],
  }, '60'), [
    {eventId: first, status: 'stored'},
    {eventId: second, status: 'retryable', retryAfterMs: 60_000},
  ]);
  assert.deepEqual(learningEventDeliveryOutcomes([first], 400, null, '60'), [
    {eventId: first, status: 'rejected'},
  ]);
});

test('retry acknowledgements cannot postpone delivery beyond the supported five-minute bound', () => {
  const first = '11111111-1111-4111-8111-111111111111';
  assert.deepEqual(learningEventDeliveryOutcomes([first], 503, {
    results: [{eventId: first, status: 'retryable', retryAfterMs: Number.MAX_VALUE}],
  }, '999999999999999999999999999999'), [
    {eventId: first, status: 'retryable', retryAfterMs: 300_000},
  ]);
});

test('Retry-After dates, elapsed dates and malformed values are bounded', () => {
  const now = Date.parse('2026-09-30T20:00:00.000Z');
  assert.equal(learningEventRetryAfterMs('Wed, 30 Sep 2026 20:01:00 GMT', now), 60_000);
  assert.equal(learningEventRetryAfterMs('Wed, 30 Sep 2026 19:59:00 GMT', now), 0);
  assert.equal(learningEventRetryAfterMs('Wed, 30 Sep 2026 21:00:00 GMT', now), 300_000);
  for (const value of [null, '', 'nonsense', '-1', '+3', '0x10', '1.5']) {
    assert.equal(learningEventRetryAfterMs(value, now), undefined);
  }
  assert.equal(learningEventRetryAfterMs('0', now), 0);
});

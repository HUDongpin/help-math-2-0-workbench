import assert from 'node:assert/strict';
import test from 'node:test';

import {G4_L3_LESSON} from '../lib/g4-l3-lesson-navigation';
import {
  LEARNING_EVENT_OUTBOX_RETENTION_MS,
  LEARNING_EVENT_OUTBOX_STORAGE_KEY,
  acknowledgeLearningEvents,
  applyLearningEventDeliveryOutcomes,
  enqueueLearningEvent,
  installLearningEventOnlineRetry,
  loadLearningEventOutbox,
  serializeLearningEventOutbox,
  settleLearningEventOutbox,
  parseLearningEventOutbox,
  queueLearningEvent,
  readyLearningEvents,
  type LearningEventStorage,
} from '../lib/learning-event-outbox';
import {learningEventSchema} from '../lib/learning-event-schema';

const now = Date.parse('2026-08-14T01:02:03.000Z');

function event(id = '11111111-1111-4111-8111-111111111111') {
  return learningEventSchema.parse({
    schemaVersion: 1,
    eventId: id,
    sessionId: '22222222-2222-4222-8222-222222222222',
    sequence: 1,
    occurredAt: '2026-08-14T01:02:03.000Z',
    type: 'lesson.initialized',
    releaseId: G4_L3_LESSON.releaseId,
    locale: 'en',
    presentation: 'modern-wide',
    mode: 'study',
  });
}

class MemoryStorage implements LearningEventStorage {
  readonly values = new Map<string, string>();
  get length() { return this.values.size; }
  key(index: number) { return [...this.values.keys()][index] ?? null; }
  getItem(key: string) { return this.values.get(key) ?? null; }
  setItem(key: string, value: string) { this.values.set(key, value); }
  removeItem(key: string) { this.values.delete(key); }
}

test('outbox deduplicates UUIDs, acknowledges delivery, and persists only valid events', () => {
  const first = enqueueLearningEvent([], event(), now);
  const duplicate = enqueueLearningEvent(first, event(), now + 1);
  assert.equal(duplicate, first);
  assert.equal(readyLearningEvents(duplicate, now).length, 1);
  assert.deepEqual(acknowledgeLearningEvents(duplicate, new Set([event().eventId])), []);

  const storage = new MemoryStorage();
  queueLearningEvent(storage, event(), now);
  assert.equal(loadLearningEventOutbox(storage, now).length, 1);
});

test('outbox drops expired, malformed, duplicate, and privacy-invalid records', () => {
  const valid = {
    event: event(),
    createdAtMs: now,
    attempts: 0,
    nextAttemptAtMs: now,
  };
  const raw = JSON.stringify({
    version: 1,
    records: [
      {...valid, createdAtMs: now - LEARNING_EVENT_OUTBOX_RETENTION_MS - 1},
      valid,
      valid,
      {...valid, event: {...valid.event, prompt: 'must never persist'}},
      {...valid, attempts: -1},
    ],
  });
  const parsed = parseLearningEventOutbox(raw, now);
  assert.equal(parsed.length, 1);
  assert.equal(parsed[0]!.event.eventId, valid.event.eventId);
});

test('retry outcomes back off, while stored and permanent outcomes leave the outbox', () => {
  const secondId = '33333333-3333-4333-8333-333333333333';
  const thirdId = '44444444-4444-4444-8444-444444444444';
  let records = enqueueLearningEvent([], event(), now);
  records = enqueueLearningEvent(records, event(secondId), now);
  records = enqueueLearningEvent(records, event(thirdId), now);
  const settled = applyLearningEventDeliveryOutcomes(records, [
    {eventId: event().eventId, status: 'stored'},
    {eventId: secondId, status: 'retryable', retryAfterMs: 10_000},
    {eventId: thirdId, status: 'rejected'},
  ], now, () => 0);
  assert.equal(settled.length, 1);
  assert.equal(settled[0]!.event.eventId, secondId);
  assert.equal(settled[0]!.attempts, 1);
  assert.equal(settled[0]!.nextAttemptAtMs, now + 10_000);
});

test('online retry hook flushes once and can be removed cleanly', async () => {
  let listener: (() => void) | undefined;
  let flushes = 0;
  const target = {
    addEventListener(_type: 'online', next: () => void) { listener = next; },
    removeEventListener(_type: 'online', next: () => void) {
      if (listener === next) listener = undefined;
    },
  };
  const remove = installLearningEventOnlineRetry(target, () => { flushes += 1; });
  listener?.();
  await Promise.resolve();
  assert.equal(flushes, 1);
  remove();
  assert.equal(listener, undefined);
});


class InterleavedStorage extends MemoryStorage {
  onRead?: () => void;
  onRetryWrite?: () => void;
  override getItem(key: string) {
    const snapshot = super.getItem(key);
    if (key === LEARNING_EVENT_OUTBOX_STORAGE_KEY && this.onRead) {
      const callback = this.onRead;
      this.onRead = undefined;
      callback();
    }
    return snapshot;
  }
  override setItem(key: string, value: string) {
    if (value.includes('"attempts":1') && this.onRetryWrite) {
      const callback = this.onRetryWrite;
      this.onRetryWrite = undefined;
      callback();
    }
    super.setItem(key, value);
  }
}

test('interleaved enqueue and stale reads cannot overwrite another tab event', () => {
  const storage = new InterleavedStorage();
  const second = event('33333333-3333-4333-8333-333333333333');
  storage.onRead = () => { queueLearningEvent(storage, second, now); };
  queueLearningEvent(storage, event(), now);
  assert.equal(loadLearningEventOutbox(storage, now).length, 2);
  const third = event('44444444-4444-4444-8444-444444444444');
  storage.onRead = () => { queueLearningEvent(storage, third, now); };
  loadLearningEventOutbox(storage, now);
  assert.equal(loadLearningEventOutbox(storage, now).length, 3);
});

test('a retry racing an acknowledgement cannot recreate the removed event', () => {
  const storage = new InterleavedStorage();
  queueLearningEvent(storage, event(), now);
  storage.onRetryWrite = () => {
    settleLearningEventOutbox(storage, [{eventId: event().eventId, status: 'stored'}], now);
  };
  settleLearningEventOutbox(storage, [{eventId: event().eventId, status: 'retryable'}], now, () => 0);
  assert.deepEqual(loadLearningEventOutbox(storage, now), []);
  assert.equal(storage.length, 0);
});

test('existing array records drain alongside new slots without losing retry metadata', () => {
  const storage = new MemoryStorage();
  const second = event('33333333-3333-4333-8333-333333333333');
  const third = event('44444444-4444-4444-8444-444444444444');
  storage.setItem(LEARNING_EVENT_OUTBOX_STORAGE_KEY, serializeLearningEventOutbox(
    enqueueLearningEvent(enqueueLearningEvent([], event(), now), second, now),
  ));
  queueLearningEvent(storage, third, now);
  let records = settleLearningEventOutbox(storage, [
    {eventId: event().eventId, status: 'stored'},
    {eventId: second.eventId, status: 'retryable', retryAfterMs: 10_000},
  ], now, () => 0);
  assert.deepEqual(new Set(records.map(record => record.event.eventId)), new Set([second.eventId, third.eventId]));
  assert.equal(records.find(record => record.event.eventId === second.eventId)?.nextAttemptAtMs, now + 10_000);
  records = settleLearningEventOutbox(storage, [{eventId: event().eventId, status: 'retryable'}], now);
  assert.equal(records.length, 2);
  settleLearningEventOutbox(storage, [{eventId: second.eventId, status: 'already-stored'}], now);
  assert.notEqual(storage.getItem(LEARNING_EVENT_OUTBOX_STORAGE_KEY), null);
  assert.equal(storage.getItem(LEARNING_EVENT_OUTBOX_STORAGE_KEY + ':legacy-ack:' + second.eventId), '1');
  assert.deepEqual(loadLearningEventOutbox(storage, now).map(record => record.event.eventId), [third.eventId]);
});

test('slot storage preserves the existing cap and retention without pruning unrelated storage', () => {
  const storage = new MemoryStorage();
  storage.setItem('unrelated', 'keep');
  for (let index = 0; index < 210; index += 1) {
    queueLearningEvent(storage, event(`11111111-1111-4111-8111-${String(index).padStart(12, '0')}`), now + index);
  }
  assert.equal(loadLearningEventOutbox(storage, now + 210).length, 200);
  assert.equal(storage.length, 201);
  assert.deepEqual(loadLearningEventOutbox(storage, now + LEARNING_EVENT_OUTBOX_RETENTION_MS + 211), []);
  assert.equal(storage.length, 1);
  assert.equal(storage.getItem('unrelated'), 'keep');
});

test('repeated delivery attempts at the persisted bound retain the event', () => {
  const record = {...enqueueLearningEvent([], event(), now)[0]!, attempts: 1_000};
  const retried = applyLearningEventDeliveryOutcomes([record], [{eventId: event().eventId, status: 'retryable'}], now, () => 0);
  assert.equal(parseLearningEventOutbox(serializeLearningEventOutbox(retried), now).length, 1);
  assert.equal(retried[0]?.attempts, 1_000);
});

class FaultStorage extends MemoryStorage {
  writeFailure = false;
  failAfterWrite = false;
  removeFailure = false;
  override setItem(key: string, value: string) {
    if (this.writeFailure) throw new DOMException('Local test storage is full', 'QuotaExceededError');
    super.setItem(key, value);
    if (this.failAfterWrite) { this.failAfterWrite = false; throw new Error('simulated interruption after atomic write'); }
  }
  override removeItem(key: string) {
    if (this.removeFailure) throw new Error('simulated interruption before cleanup');
    super.removeItem(key);
  }
}

test('quota failures retain existing events and recover enqueue and retry after storage is available', () => {
  const storage = new FaultStorage();
  const second = event('33333333-3333-4333-8333-333333333333');
  storage.setItem('unrelated', 'keep');
  queueLearningEvent(storage, event(), now);
  storage.writeFailure = true;
  assert.throws(() => queueLearningEvent(storage, second, now), {name: 'QuotaExceededError'});
  assert.throws(() => settleLearningEventOutbox(storage, [{eventId: event().eventId, status: 'retryable'}], now), {name: 'QuotaExceededError'});
  assert.deepEqual(loadLearningEventOutbox(storage, now).map(r => r.event.eventId), [event().eventId]);
  storage.writeFailure = false;
  queueLearningEvent(storage, second, now);
  const records = settleLearningEventOutbox(storage, [{eventId: event().eventId, status: 'retryable', retryAfterMs: 10_000}], now, () => 0);
  assert.equal(records.length, 2); assert.equal(records.find(r => r.event.eventId === event().eventId)?.attempts, 1);
  assert.equal(storage.getItem('unrelated'), 'keep');
});

test('interruption after an event slot write recovers the exact UUID without duplicate enqueue', () => {
  const storage = new FaultStorage(); storage.failAfterWrite = true;
  assert.throws(() => queueLearningEvent(storage, event(), now), /interruption after atomic write/);
  assert.deepEqual(loadLearningEventOutbox(storage, now).map(r => r.event.eventId), [event().eventId]);
  queueLearningEvent(storage, event(), now + 1);
  assert.equal(loadLearningEventOutbox(storage, now).length, 1);
});

test('legacy acknowledgement surviving interruption does not discard another pending event', () => {
  const storage = new FaultStorage();
  const second = event('33333333-3333-4333-8333-333333333333');
  storage.setItem(LEARNING_EVENT_OUTBOX_STORAGE_KEY, serializeLearningEventOutbox(enqueueLearningEvent(enqueueLearningEvent([], event(), now), second, now)));
  storage.removeFailure = true;
  assert.throws(() => settleLearningEventOutbox(storage, [{eventId: event().eventId, status: 'stored'}], now), /before cleanup/);
  storage.removeFailure = false;
  assert.deepEqual(loadLearningEventOutbox(storage, now).map(r => r.event.eventId), [second.eventId]);
  settleLearningEventOutbox(storage, [{eventId: second.eventId, status: 'stored'}], now);
  assert.deepEqual(loadLearningEventOutbox(storage, now), []);
  assert.equal(storage.getItem(LEARNING_EVENT_OUTBOX_STORAGE_KEY + ':legacy-ack:' + second.eventId), '1');
});

test('legacy acknowledgement quota failure leaves events pending until it can be persisted', () => {
  const storage = new FaultStorage();
  storage.setItem(LEARNING_EVENT_OUTBOX_STORAGE_KEY, serializeLearningEventOutbox(enqueueLearningEvent([], event(), now)));
  storage.writeFailure = true;
  assert.throws(() => settleLearningEventOutbox(storage, [{eventId: event().eventId, status: 'stored'}], now), {name: 'QuotaExceededError'});
  assert.equal(loadLearningEventOutbox(storage, now).length, 1);
  storage.writeFailure = false;
  settleLearningEventOutbox(storage, [{eventId: event().eventId, status: 'already-stored'}], now);
  assert.deepEqual(loadLearningEventOutbox(storage, now), []);
  assert.equal(storage.getItem(LEARNING_EVENT_OUTBOX_STORAGE_KEY + ':legacy-ack:' + event().eventId), '1');
});

test('interruption after acknowledgement removal preserves unrelated pending slots', () => {
  const storage = new FaultStorage(); const second = event('33333333-3333-4333-8333-333333333333');
  queueLearningEvent(storage, event(), now); queueLearningEvent(storage, second, now);
  settleLearningEventOutbox(storage, [{eventId: event().eventId, status: 'retryable'}], now, () => 0);
  const remove = storage.removeItem.bind(storage);
  storage.removeItem = key => {remove(key); if(key.includes(':event:')) throw new Error('interruption after acknowledgement removal');};
  assert.throws(() => settleLearningEventOutbox(storage, [{eventId: event().eventId, status: 'stored'}], now), /after acknowledgement removal/);
  storage.removeItem = remove;
  assert.deepEqual(loadLearningEventOutbox(storage, now).map(r => r.event.eventId), [second.eventId]);
});


test('legacy marker retention prevents old-array rewrites from reviving acknowledged UUIDs', () => {
  const storage = new MemoryStorage();
  const second = event('33333333-3333-4333-8333-333333333333');
  const snapshot = enqueueLearningEvent([], event(), now);
  storage.setItem(LEARNING_EVENT_OUTBOX_STORAGE_KEY, serializeLearningEventOutbox(snapshot));
  settleLearningEventOutbox(storage, [{eventId: event().eventId, status: 'stored'}], now);
  storage.setItem(LEARNING_EVENT_OUTBOX_STORAGE_KEY, serializeLearningEventOutbox(enqueueLearningEvent(snapshot, second, now)));
  assert.deepEqual(loadLearningEventOutbox(storage, now).map(r => r.event.eventId), [second.eventId]);
  assert.equal(storage.getItem(LEARNING_EVENT_OUTBOX_STORAGE_KEY + ':legacy-ack:' + event().eventId), '1');
  assert.deepEqual(loadLearningEventOutbox(storage, now + LEARNING_EVENT_OUTBOX_RETENTION_MS + 1), []);
  assert.equal(storage.getItem(LEARNING_EVENT_OUTBOX_STORAGE_KEY + ':legacy-ack:' + event().eventId), null);
  assert.equal(storage.getItem(LEARNING_EVENT_OUTBOX_STORAGE_KEY + ':legacy-ack-expiry:' + event().eventId), null);
});

test('a legacy commit during a captured acknowledgement read survives current drain', () => {
  const storage = new MemoryStorage();
  const second = event('33333333-3333-4333-8333-333333333333');
  const snapshot = enqueueLearningEvent([], event(), now);
  storage.setItem(LEARNING_EVENT_OUTBOX_STORAGE_KEY, serializeLearningEventOutbox(snapshot));
  storage.setItem(LEARNING_EVENT_OUTBOX_STORAGE_KEY + ':legacy-ack:' + event().eventId, '1');
  const get = storage.getItem.bind(storage);let written = false;
  storage.getItem = key => {
    const value = get(key);
    if (key.includes(':legacy-ack:') && !written) {
      written = true;
      storage.setItem(LEARNING_EVENT_OUTBOX_STORAGE_KEY, serializeLearningEventOutbox(enqueueLearningEvent(snapshot, second, now)));
    }
    return value;
  };
  loadLearningEventOutbox(storage, now);
  assert.deepEqual(loadLearningEventOutbox(storage, now).map(r => r.event.eventId), [second.eventId]);
});

test('older acknowledgement markers get one bounded expiry and malformed timestamps are repaired', () => {
  const storage = new MemoryStorage();const id = event().eventId;
  const ack = LEARNING_EVENT_OUTBOX_STORAGE_KEY + ':legacy-ack:' + id;
  const expiry = LEARNING_EVENT_OUTBOX_STORAGE_KEY + ':legacy-ack-expiry:' + id;
  storage.setItem(ack, '1');loadLearningEventOutbox(storage, now);
  assert.equal(Number(storage.getItem(expiry)), now + LEARNING_EVENT_OUTBOX_RETENTION_MS);
  loadLearningEventOutbox(storage, now + 1);
  assert.equal(Number(storage.getItem(expiry)), now + LEARNING_EVENT_OUTBOX_RETENTION_MS);
  storage.setItem(expiry, 'not a timestamp');loadLearningEventOutbox(storage, now + 2);
  assert.equal(Number(storage.getItem(expiry)), now + 2 + LEARNING_EVENT_OUTBOX_RETENTION_MS);
  loadLearningEventOutbox(storage, now + 3 + LEARNING_EVENT_OUTBOX_RETENTION_MS);
  assert.equal(storage.getItem(ack), null);assert.equal(storage.getItem(expiry), null);
});


test('interruption after legacy expiry write leaves the UUID pending until its marker is committed', () => {
  const storage = new FaultStorage();const id = event().eventId;
  storage.setItem(LEARNING_EVENT_OUTBOX_STORAGE_KEY, serializeLearningEventOutbox(enqueueLearningEvent([], event(), now)));
  storage.failAfterWrite = true;
  assert.throws(() => settleLearningEventOutbox(storage, [{eventId:id,status:'stored'}], now), /interruption after atomic write/);
  assert.equal(storage.getItem(LEARNING_EVENT_OUTBOX_STORAGE_KEY + ':legacy-ack:' + id), null);
  assert.deepEqual(loadLearningEventOutbox(storage, now).map(r => r.event.eventId), [id]);
  settleLearningEventOutbox(storage, [{eventId:id,status:'already-stored'}], now);
  assert.deepEqual(loadLearningEventOutbox(storage, now), []);
  assert.equal(storage.getItem(LEARNING_EVENT_OUTBOX_STORAGE_KEY + ':legacy-ack:' + id), '1');
});

test('retained legacy acknowledgements do not change slot capacity, ordering or unrelated storage', () => {
  const storage = new MemoryStorage();const legacy = event();
  storage.setItem('unrelated','keep');storage.setItem(LEARNING_EVENT_OUTBOX_STORAGE_KEY, serializeLearningEventOutbox(enqueueLearningEvent([], legacy, now)));
  settleLearningEventOutbox(storage, [{eventId:legacy.eventId,status:'stored'}], now);
  for(let i=0;i<205;i++)queueLearningEvent(storage,event(`33333333-3333-4333-8333-${String(i).padStart(12,'0')}`),now+i);
  const records=loadLearningEventOutbox(storage,now+205);
  assert.equal(records.length,200);assert.equal(records[0]?.event.eventId,'33333333-3333-4333-8333-000000000005');
  assert.equal(records.some(r=>r.event.eventId===legacy.eventId),false);assert.equal(storage.getItem('unrelated'),'keep');
  assert.deepEqual(loadLearningEventOutbox(storage,now+LEARNING_EVENT_OUTBOX_RETENTION_MS+206),[]);
  assert.equal(storage.getItem(LEARNING_EVENT_OUTBOX_STORAGE_KEY + ':legacy-ack:' + legacy.eventId),null);
});


test('corrupt premature legacy expiry cannot revive a still-valid acknowledged record', () => {
  const storage = new MemoryStorage();const id = event().eventId;
  const key = LEARNING_EVENT_OUTBOX_STORAGE_KEY;const ack = key + ':legacy-ack:' + id;const expiry = key + ':legacy-ack-expiry:' + id;
  storage.setItem(key,serializeLearningEventOutbox(enqueueLearningEvent([],event(),now)));storage.setItem(ack,'1');
  for(const raw of ['0','','1e3','NaN']) {
    storage.setItem(expiry,raw);assert.deepEqual(loadLearningEventOutbox(storage,now),[]);
    assert.equal(Number(storage.getItem(expiry)),now+LEARNING_EVENT_OUTBOX_RETENTION_MS);
    assert.deepEqual(loadLearningEventOutbox(storage,now),[]);assert.equal(storage.getItem(ack),'1');
  }
});

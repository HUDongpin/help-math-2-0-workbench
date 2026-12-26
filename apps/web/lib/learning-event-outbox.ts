import {
  MAX_LEARNING_EVENT_BATCH_SIZE,
  learningEventSchema,
  type HelpMathLearningEvent,
} from './learning-event-schema';

export const LEARNING_EVENT_OUTBOX_STORAGE_KEY = 'helpmath:learning-event-outbox:v1';
export const MAX_LEARNING_EVENT_OUTBOX_RECORDS = 200;
export const LEARNING_EVENT_OUTBOX_RETENTION_MS = 7 * 24 * 60 * 60 * 1_000;
const MAX_BACKOFF_MS = 5 * 60 * 1_000;

export interface LearningEventOutboxRecord {
  readonly event: HelpMathLearningEvent;
  readonly createdAtMs: number;
  readonly attempts: number;
  readonly nextAttemptAtMs: number;
}

export interface LearningEventStorage {
  readonly length: number;
  key(index: number): string | null;
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export type LearningEventDeliveryOutcome = Readonly<{
  eventId: string;
  status: 'stored' | 'already-stored' | 'retryable' | 'rejected';
  retryAfterMs?: number;
}>;

interface StoredOutbox {
  version: 1;
  records: LearningEventOutboxRecord[];
}

function isFiniteInteger(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value);
}

function validRecord(value: unknown, nowMs: number): LearningEventOutboxRecord | null {
  if (value === null || typeof value !== 'object') return null;
  const candidate = value as Record<string, unknown>;
  const parsedEvent = learningEventSchema.safeParse(candidate.event);
  if (!parsedEvent.success) return null;
  if (
    !isFiniteInteger(candidate.createdAtMs) ||
    !isFiniteInteger(candidate.attempts) ||
    !isFiniteInteger(candidate.nextAttemptAtMs) ||
    candidate.attempts < 0 ||
    candidate.attempts > 1_000 ||
    candidate.createdAtMs > nowMs + 5 * 60_000 ||
    nowMs - candidate.createdAtMs > LEARNING_EVENT_OUTBOX_RETENTION_MS
  ) {
    return null;
  }
  return {
    event: parsedEvent.data,
    createdAtMs: candidate.createdAtMs,
    attempts: candidate.attempts,
    nextAttemptAtMs: candidate.nextAttemptAtMs,
  };
}

export function parseLearningEventOutbox(
  raw: string | null,
  nowMs: number,
): readonly LearningEventOutboxRecord[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as Partial<StoredOutbox>;
    if (parsed.version !== 1 || !Array.isArray(parsed.records)) return [];
    const records: LearningEventOutboxRecord[] = [];
    const seen = new Set<string>();
    for (const candidate of parsed.records) {
      const record = validRecord(candidate, nowMs);
      if (!record || seen.has(record.event.eventId)) continue;
      seen.add(record.event.eventId);
      records.push(record);
    }
    return records.slice(-MAX_LEARNING_EVENT_OUTBOX_RECORDS);
  } catch {
    return [];
  }
}

export function serializeLearningEventOutbox(
  records: readonly LearningEventOutboxRecord[],
): string {
  const stored: StoredOutbox = {version: 1, records: [...records]};
  return JSON.stringify(stored);
}

export function enqueueLearningEvent(
  records: readonly LearningEventOutboxRecord[],
  event: HelpMathLearningEvent,
  nowMs: number,
): readonly LearningEventOutboxRecord[] {
  const parsed = learningEventSchema.parse(event);
  if (records.some((record) => record.event.eventId === parsed.eventId)) return records;
  return [
    ...records,
    {event: parsed, createdAtMs: nowMs, attempts: 0, nextAttemptAtMs: nowMs},
  ].slice(-MAX_LEARNING_EVENT_OUTBOX_RECORDS);
}

export function acknowledgeLearningEvents(
  records: readonly LearningEventOutboxRecord[],
  eventIds: ReadonlySet<string>,
): readonly LearningEventOutboxRecord[] {
  return records.filter((record) => !eventIds.has(record.event.eventId));
}

export function readyLearningEvents(
  records: readonly LearningEventOutboxRecord[],
  nowMs: number,
): readonly LearningEventOutboxRecord[] {
  return records
    .filter((record) => record.nextAttemptAtMs <= nowMs)
    .slice(0, MAX_LEARNING_EVENT_BATCH_SIZE);
}

export function learningEventRetryDelayMs(
  attempts: number,
  random: () => number = Math.random,
): number {
  const base = Math.min(1_000 * (2 ** Math.min(attempts, 8)), MAX_BACKOFF_MS);
  const jitter = Math.max(0, Math.min(1, random())) * Math.min(base * 0.25, 5_000);
  return Math.round(Math.min(base + jitter, MAX_BACKOFF_MS));
}

export function applyLearningEventDeliveryOutcomes(
  records: readonly LearningEventOutboxRecord[],
  outcomes: readonly LearningEventDeliveryOutcome[],
  nowMs: number,
  random: () => number = Math.random,
): readonly LearningEventOutboxRecord[] {
  const outcomeById = new Map(outcomes.map((outcome) => [outcome.eventId, outcome]));
  const next: LearningEventOutboxRecord[] = [];
  for (const record of records) {
    const outcome = outcomeById.get(record.event.eventId);
    if (!outcome) {
      next.push(record);
      continue;
    }
    if (
      outcome.status === 'stored' ||
      outcome.status === 'already-stored' ||
      outcome.status === 'rejected'
    ) {
      continue;
    }
    const attempts = Math.min(record.attempts + 1, 1_000);
    const delay = Math.max(
      outcome.retryAfterMs ?? 0,
      learningEventRetryDelayMs(attempts, random),
    );
    next.push({...record, attempts, nextAttemptAtMs: nowMs + delay});
  }
  return next;
}

// Each UUID has its own immutable event slot. Whole-array read/modify/write
// loses unrelated events when renderer processes enqueue or acknowledge at
// the same time. Retry metadata has a separate slot so a late retry cannot
// recreate an event another tab already acknowledged.
const EVENT_PREFIX = `${LEARNING_EVENT_OUTBOX_STORAGE_KEY}:event:`;
const RETRY_PREFIX = `${LEARNING_EVENT_OUTBOX_STORAGE_KEY}:retry:`;
const LEGACY_ACK_PREFIX = `${LEARNING_EVENT_OUTBOX_STORAGE_KEY}:legacy-ack:`;
const LEGACY_ACK_EXPIRY_PREFIX = `${LEARNING_EVENT_OUTBOX_STORAGE_KEY}:legacy-ack-expiry:`;

function storageKeys(storage: LearningEventStorage): string[] {
  const keys: string[] = [];
  for (let index = 0; index < storage.length; index += 1) {
    const key = storage.key(index);
    if (key !== null) keys.push(key);
  }
  return keys;
}

function readRecord(raw: string | null, nowMs: number): LearningEventOutboxRecord | null {
  try {
    return raw ? validRecord(JSON.parse(raw) as unknown, nowMs) : null;
  } catch {
    return null;
  }
}

function withRetry(
  storage: LearningEventStorage,
  record: LearningEventOutboxRecord,
): LearningEventOutboxRecord {
  try {
    const raw = storage.getItem(RETRY_PREFIX + record.event.eventId);
    const retry = raw ? JSON.parse(raw) as Record<string, unknown> : null;
    if (retry && isFiniteInteger(retry.attempts) && retry.attempts >= 0 &&
        retry.attempts <= 1_000 && isFiniteInteger(retry.nextAttemptAtMs)) {
      return {...record, attempts: retry.attempts, nextAttemptAtMs: retry.nextAttemptAtMs};
    }
  } catch {
    // Invalid retry metadata does not discard a valid event.
  }
  return record;
}

function removeEvent(storage: LearningEventStorage, record: LearningEventOutboxRecord, legacy: boolean): void {
  const id = record.event.eventId;
  // Keep the old marker value compatible with slot readers. Persist its
  // expiry first: quota/interruption must never acknowledge an unrecorded UUID.
  if (legacy) {
    storage.setItem(LEGACY_ACK_EXPIRY_PREFIX + id, String(record.createdAtMs + LEARNING_EVENT_OUTBOX_RETENTION_MS));
    storage.setItem(LEGACY_ACK_PREFIX + id, '1');
  }
  storage.removeItem(EVENT_PREFIX + id);
  storage.removeItem(RETRY_PREFIX + id);
}

export function loadLearningEventOutbox(
  storage: LearningEventStorage,
  nowMs: number = Date.now(),
): readonly LearningEventOutboxRecord[] {
  const legacy = parseLearningEventOutbox(storage.getItem(LEARNING_EVENT_OUTBOX_STORAGE_KEY), nowMs);
  const legacyIds = new Set(legacy.map(record => record.event.eventId));
  const records = new Map<string, LearningEventOutboxRecord>();
  for (const record of legacy) {
    if (storage.getItem(LEGACY_ACK_PREFIX + record.event.eventId) !== '1') {
      records.set(record.event.eventId, withRetry(storage, record));
    }
  }
  const keys = storageKeys(storage);
  for (const key of keys) {
    if (!key.startsWith(EVENT_PREFIX)) continue;
    const record = readRecord(storage.getItem(key), nowMs);
    if (!record || key !== EVENT_PREFIX + record.event.eventId) {
      storage.removeItem(key);
      continue;
    }
    records.set(record.event.eventId, withRetry(storage, record));
  }
  const ordered = [...records.values()].sort((left, right) =>
    left.createdAtMs - right.createdAtMs ||
    left.event.occurredAt.localeCompare(right.event.occurredAt) ||
    left.event.sequence - right.event.sequence ||
    left.event.eventId.localeCompare(right.event.eventId));
  for (const record of ordered.slice(0, -MAX_LEARNING_EVENT_OUTBOX_RECORDS)) {
    removeEvent(storage, record, legacyIds.has(record.event.eventId));
  }
  const remaining = ordered.slice(-MAX_LEARNING_EVENT_OUTBOX_RECORDS);
  const remainingIds = new Set(remaining.map(record => record.event.eventId));
  // Active old tabs still own the whole-array key. A snapshot-based delete
  // can discard their next commit; a reread cannot make deletion conditional.
  // Retain only UUID acknowledgement metadata until the old record expires,
  // so stale rewrites cannot revive it during the supported retention window.
  for (const key of keys) {
    if (!key.startsWith(LEGACY_ACK_PREFIX)) continue;
    const id = key.slice(LEGACY_ACK_PREFIX.length);
    const expiryKey = LEGACY_ACK_EXPIRY_PREFIX + id;
    const rawExpiry = storage.getItem(expiryKey);
    const expiry = rawExpiry !== null && /^\d+$/.test(rawExpiry) ? Number(rawExpiry) : NaN;
    const knownLegacy = legacy.find(record => record.event.eventId === id);
    const recordExpiry = knownLegacy ? knownLegacy.createdAtMs + LEARNING_EVENT_OUTBOX_RETENTION_MS : undefined;
    if (!Number.isSafeInteger(expiry) || expiry < 0
        || expiry > nowMs + LEARNING_EVENT_OUTBOX_RETENTION_MS + 5 * 60_000
        || (recordExpiry !== undefined && expiry < recordExpiry)) {
      // Older markers have no timestamp. Bind to a known record when possible;
      // otherwise start one bounded window. Corruption cannot revive a UUID.
      storage.setItem(expiryKey, String(recordExpiry ?? nowMs + LEARNING_EVENT_OUTBOX_RETENTION_MS));
    } else if (expiry < nowMs) {
      storage.removeItem(key);
      storage.removeItem(expiryKey);
    }
  }
  for (const key of keys) {
    if (!key.startsWith(LEGACY_ACK_EXPIRY_PREFIX)) continue;
    const expiry = Number(storage.getItem(key));
    if (Number.isSafeInteger(expiry) && expiry < nowMs) {
      storage.removeItem(key);
    }
  }
  for (const key of keys) {
    if (key.startsWith(RETRY_PREFIX)) {
      const id = key.slice(RETRY_PREFIX.length);
      if (!remainingIds.has(id) && storage.getItem(EVENT_PREFIX + id) === null) storage.removeItem(key);
    }
  }
  return remaining;
}

export function queueLearningEvent(
  storage: LearningEventStorage,
  event: HelpMathLearningEvent,
  nowMs: number = Date.now(),
): readonly LearningEventOutboxRecord[] {
  const parsed = learningEventSchema.parse(event);
  const records = loadLearningEventOutbox(storage, nowMs);
  if (!records.some(record => record.event.eventId === parsed.eventId)) {
    storage.setItem(EVENT_PREFIX + parsed.eventId, JSON.stringify({
      event: parsed, createdAtMs: nowMs, attempts: 0, nextAttemptAtMs: nowMs,
    }));
  }
  return loadLearningEventOutbox(storage, nowMs);
}

export function settleLearningEventOutbox(
  storage: LearningEventStorage,
  outcomes: readonly LearningEventDeliveryOutcome[],
  nowMs: number = Date.now(),
  random: () => number = Math.random,
): readonly LearningEventOutboxRecord[] {
  const legacyIds = new Set(parseLearningEventOutbox(
    storage.getItem(LEARNING_EVENT_OUTBOX_STORAGE_KEY), nowMs,
  ).map(record => record.event.eventId));
  const records = loadLearningEventOutbox(storage, nowMs);
  const byId = new Map(outcomes.map(outcome => [outcome.eventId, outcome]));
  for (const record of records) {
    const outcome = byId.get(record.event.eventId);
    if (!outcome) continue;
    if (outcome.status !== 'retryable') {
      removeEvent(storage, record, legacyIds.has(record.event.eventId));
    } else {
      const [retry] = applyLearningEventDeliveryOutcomes([record], [outcome], nowMs, random);
      storage.setItem(RETRY_PREFIX + record.event.eventId, JSON.stringify({
        attempts: retry!.attempts, nextAttemptAtMs: retry!.nextAttemptAtMs,
      }));
    }
  }
  return loadLearningEventOutbox(storage, nowMs);
}

export interface LearningEventOnlineTarget {
  addEventListener(type: 'online', listener: () => void): void;
  removeEventListener(type: 'online', listener: () => void): void;
}

/** Installs a dependency-injected online hook without importing browser globals. */
export function installLearningEventOnlineRetry(
  target: LearningEventOnlineTarget,
  flush: () => void | Promise<void>,
): () => void {
  let active = true;
  const listener = () => {
    if (active) void flush();
  };
  target.addEventListener('online', listener);
  return () => {
    active = false;
    target.removeEventListener('online', listener);
  };
}

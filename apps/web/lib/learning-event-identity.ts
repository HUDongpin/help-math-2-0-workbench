import type {HelpMathLearningEvent} from './learning-event-schema';

export const LEARNING_IDENTITY_HEADER = 'x-helpmath-learning-identity';
export const LEARNING_IDENTITY_LIFETIME_MS = 180 * 24 * 60 * 60 * 1_000;
export const LEARNING_IDENTITY_RETRY_RETENTION_MS = 7 * 24 * 60 * 60 * 1_000;
export interface LearningIdentityBinding {
  readonly token: string;
  readonly expiresAt: number;
}

/** One transaction selects the browser identity and pins each event before any delivery. */
export async function bindLearningEventIdentities(
  eventIds: readonly string[],
  candidate?: LearningIdentityBinding,
  factory: IDBFactory = indexedDB,
  nowMs = Date.now(),
  rejectedToken?: string,
): Promise<ReadonlyMap<string, LearningIdentityBinding>> {
  const database = await new Promise<IDBDatabase>((resolve, reject) => {
    const request = factory.open('helpmath-learning-identities-v1', 1);
    request.onupgradeneeded = () => {
      request.result.createObjectStore('browser');
      request.result.createObjectStore('events');
    };
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
  });
  try {
    return await new Promise((resolve, reject) => {
      const transaction = database.transaction(['browser', 'events'], 'readwrite');
      const browser = transaction.objectStore('browser');
      const events = transaction.objectStore('events');
      const bindings = new Map<string, LearningIdentityBinding>();
      transaction.onabort = () => reject(transaction.error ?? new Error('Identity transaction aborted'));
      transaction.onerror = () => reject(transaction.error);
      transaction.oncomplete = () => resolve(bindings);
      const currentRequest = browser.get('current');
      currentRequest.onsuccess = () => {
        const current = currentRequest.result as LearningIdentityBinding | undefined;
        // Compare-and-replace only the rejected browser token. A late response
        // from another tab cannot overwrite a newer selected identity.
        const selected = current && current.expiresAt > nowMs && current.token !== rejectedToken
          ? current : candidate;
        if (selected && selected.expiresAt > nowMs && selected !== current) browser.put(selected, 'current');
        for (const eventId of eventIds) {
          const request = events.get(eventId);
          request.onsuccess = () => {
            const existing = request.result as LearningIdentityBinding | undefined;
            if (existing) bindings.set(eventId, existing);
            else if (selected && selected.expiresAt > nowMs) {
              events.put({...selected, retainUntil: nowMs + LEARNING_IDENTITY_RETRY_RETENTION_MS}, eventId);
              bindings.set(eventId, selected);
            }
          };
        }
        // Keep acknowledged/retried UUID bindings until no retained outbox event
        // can need them. A concurrent late retry must not mint another actor.
        const cursor = events.openCursor();
        cursor.onsuccess = () => {
          const entry = cursor.result;
          if (!entry) return;
          if ((entry.value as {retainUntil: number}).retainUntil < nowMs) entry.delete();
          entry.continue();
        };
      };
    });
  } finally {
    database.close();
  }
}

/** Replace the browser default only; previously pinned UUIDs are immutable. */
export async function recoverLearningEventIdentity(
  rejectedToken: string,
  candidate: LearningIdentityBinding,
  factory: IDBFactory = indexedDB,
): Promise<void> {
  await bindLearningEventIdentities([], candidate, factory, Date.now(), rejectedToken);
}

async function handshakeBinding(response: Response): Promise<LearningIdentityBinding> {
  if (response.status !== 202) throw new Error('Learning identity recovery unavailable');
  const body = await response.json() as {identity?: LearningIdentityBinding};
  const identity = body?.identity;
  if (!identity || typeof identity.token !== 'string' || !identity.token || identity.token.length > 256 ||
      !Number.isSafeInteger(identity.expiresAt) || identity.expiresAt <= Date.now() ||
      identity.expiresAt > Date.now() + LEARNING_IDENTITY_LIFETIME_MS + 5 * 60_000) {
    throw new Error('Invalid learning identity handshake');
  }
  return identity;
}

export async function postLearningEventsWithIdentity(
  events: readonly HelpMathLearningEvent[],
  options: {
    signal?: AbortSignal;
    keepalive: boolean;
    fetchImpl?: typeof fetch;
    bind?: typeof bindLearningEventIdentities;
    recover?: typeof recoverLearningEventIdentity;
  },
): Promise<{response: Response; eventIds: readonly string[]; identityRejected?: boolean}> {
  const fetchImpl = options.fetchImpl ?? fetch;
  const bind = options.bind ?? bindLearningEventIdentities;
  const ids = events.map(event => event.eventId);
  const post = (batch: readonly HelpMathLearningEvent[], token?: string) => fetchImpl('/api/learning-events', {
    method: 'POST',
    headers: {accept: 'application/json', 'content-type': 'application/json', ...(token ? {[LEARNING_IDENTITY_HEADER]: token} : {})},
    body: JSON.stringify({schemaVersion: 1, events: batch}),
    cache: 'no-store', credentials: 'same-origin', keepalive: options.keepalive, signal: options.signal,
  });
  let bindings = await bind(ids);
  if (bindings.size !== ids.length) {
    const response = await post(events);
    if (response.status !== 202) return {response, eventIds: ids};
    const identity = await handshakeBinding(response);
    bindings = await bind(ids, identity);
  }
  const binding = bindings.get(ids[0]!);
  if (!binding || bindings.size !== ids.length) throw new Error('Learning identity was not persisted');
  // Old queued events keep their actor across the browser identity's rotation.
  const batch = events.filter(event => bindings.get(event.eventId)?.token === binding.token);
  const response = await post(batch, binding.token);
  let identityRejected = false;
  if (response.status === 503) {
    // This exact classification proves only this request was not delivered.
    // Earlier lost acknowledgements or concurrent requests remain ambiguous.
    const body = await response.clone().json().catch(() => null);
    identityRejected = body?.error?.code === 'IDENTITY_INVALID';
  }
  if (identityRejected) {
    // Token-free POST is the write-free handshake, never a delivery fallback.
    // Recovery changes only the browser default; retry UUIDs retain their actor.
    const candidate = await handshakeBinding(await post(batch));
    await (options.recover ?? recoverLearningEventIdentity)(binding.token, candidate);
  }
  return {response, eventIds: batch.map(event => event.eventId), identityRejected};
}

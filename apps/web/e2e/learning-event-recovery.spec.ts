import {expect, test} from '@playwright/test';

const outbox = 'helpmath:learning-event-outbox:v1';

test('rejected identity backlog stays pinned and backed off while the real recorder drains new events', async ({page, context}) => {
  await context.route('**/*', async route => {
    const url = new URL(route.request().url());
    if (!['127.0.0.1', 'localhost', '[::1]'].includes(url.hostname)) return route.abort();
    if (url.pathname.startsWith('/_vercel/insights/')) return route.fulfill({status: 204});
    return route.continue();
  });
  await page.goto('/robots.txt');
  const oldIds = await page.evaluate(async key => {
    localStorage.clear();
    sessionStorage.clear();
    const now = Date.now();
    const ids = Array.from({length: 40}, () => crypto.randomUUID());
    for (const [sequence, eventId] of ids.entries()) {
      localStorage.setItem(`${key}:event:${eventId}`, JSON.stringify({
        createdAtMs: now - 1000, attempts: 0, nextAttemptAtMs: now - 1000,
        event: {schemaVersion: 1, eventId, sessionId: '22222222-2222-4222-8222-222222222222',
          sequence, occurredAt: new Date(now - 1000).toISOString(), type: 'lesson.initialized',
          releaseId: 'lesson-g04-l03-negative-numbers', locale: 'en', presentation: 'modern-wide', mode: 'study'},
      }));
    }
    const request = indexedDB.open('helpmath-learning-identities-v1', 1);
    request.onupgradeneeded = () => {request.result.createObjectStore('browser'); request.result.createObjectStore('events');};
    const db = await new Promise<IDBDatabase>((resolve, reject) => {request.onsuccess = () => resolve(request.result); request.onerror = () => reject(request.error);});
    try {
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(['browser', 'events'], 'readwrite');
        const binding = {token: 'revoked-test-binding', expiresAt: now + 60_000};
        tx.objectStore('browser').put(binding, 'current');
        for (const id of ids) tx.objectStore('events').put({...binding, retainUntil: now + 60_000}, id);
        tx.oncomplete = () => resolve(); tx.onabort = () => reject(tx.error);
      });
    } finally {db.close();}
    return ids;
  }, outbox);
  const old = new Set(oldIds);
  const sent: {id: string; token: string | undefined}[] = [];
  await page.route('**/api/learning-events', async route => {
    const token = route.request().headers()['x-helpmath-learning-identity'];
    const events = route.request().postDataJSON().events as {eventId: string}[];
    if (!token) return route.fulfill({status: 202, contentType: 'application/json', body: JSON.stringify({
      identity: {token: 'replacement-test-binding', expiresAt: Date.now() + 60_000},
    })});
    sent.push(...events.map(event => ({id: event.eventId, token})));
    if (token === 'revoked-test-binding') return route.fulfill({
      status: 503, contentType: 'application/json', headers: {'Retry-After': '300'},
      body: JSON.stringify({error: {code: 'IDENTITY_INVALID'}}),
    });
    return route.fulfill({status: 200, contentType: 'application/json', body: JSON.stringify({
      ok: true, results: events.map(event => ({eventId: event.eventId, status: 'stored'})),
    })});
  });
  await page.goto('/courses/4/3');
  const player = page.locator('[data-learning-event-status][data-hydrated="true"]');
  await expect(player).toHaveAttribute('data-learning-record-sync', 'xapi-lrs');
  // Below the 15-second periodic retry: continuing the current flush is
  // necessary to drain more than one rejected batch and reach new events.
  await expect.poll(() => sent.some(event => !old.has(event.id) && event.token === 'replacement-test-binding'), {timeout: 5_000}).toBe(true);
  expect(sent.filter(event => old.has(event.id)).every(event => event.token === 'revoked-test-binding')).toBe(true);
  const retained = await page.evaluate(({key, ids}) => ids.map(id => ({
    event: localStorage.getItem(`${key}:event:${id}`),
    retry: JSON.parse(localStorage.getItem(`${key}:retry:${id}`) ?? '{}'),
    now: Date.now(),
  })), {key: outbox, ids: oldIds});
  expect(retained.every(record => record.event !== null && record.retry.nextAttemptAtMs > record.now + 290_000)).toBe(true);
});

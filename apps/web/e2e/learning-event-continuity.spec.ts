import {expect, test, type Page, type Route} from '@playwright/test';
import type {HelpMathLearningEvent} from '../lib/learning-event-schema';
import {G4_L3_WHOLE_LESSON_STORAGE_KEY} from '../lib/g4-l3-whole-lesson';

const PLAYER = '[data-learning-event-status][data-hydrated="true"]';
const OUTBOX = 'helpmath:learning-event-outbox:v1';
const SESSION = 'helpmath:learning-event-session:g4-l3:v1';
const SEQUENCE = 'helpmath:learning-event-sequence:g4-l3:v1';

type QueuedRecord = {event: HelpMathLearningEvent; attempts: number; nextAttemptAtMs: number};

async function outbox(page: Page): Promise<QueuedRecord[]> {
  return page.evaluate(key => {
    const legacy = JSON.parse(localStorage.getItem(key) ?? '{"records":[]}').records as QueuedRecord[];
    const byId = new Map(legacy.filter(record => localStorage.getItem(`${key}:legacy-ack:${record.event.eventId}`) !== '1')
      .map(record => [record.event.eventId, record]));
    for (let index = 0; index < localStorage.length; index += 1) {
      const slot = localStorage.key(index)!;
      if (slot.startsWith(`${key}:event:`)) {
        const record = JSON.parse(localStorage.getItem(slot)!) as QueuedRecord;
        byId.set(record.event.eventId, record);
      }
    }
    return [...byId.values()].map(record => ({...record,
      ...JSON.parse(localStorage.getItem(`${key}:retry:${record.event.eventId}`) ?? '{}'),
    }));
  }, OUTBOX);
}

async function openQueuedLesson(page: Page, sequence?: number) {
  await page.addInitScript(({sessionKey, sequenceKey, sequence}) => {
    localStorage.clear();
    sessionStorage.clear();
    if (sequence !== undefined) {
      sessionStorage.setItem(sessionKey, '22222222-2222-4222-8222-222222222222');
      sessionStorage.setItem(sequenceKey, String(sequence));
    }
  }, {sessionKey: SESSION, sequenceKey: SEQUENCE, sequence});
  await page.route('**/api/learning-events', route => route.fulfill({
    status: 429,
    headers: {'Retry-After': '60'},
    contentType: 'application/json',
    body: JSON.stringify({ok: false, error: {code: 'RATE_LIMITED'}}),
  }));
  const response = await page.goto('/courses/4/3');
  expect(response?.status()).toBe(200);
  await expect(page.locator(PLAYER)).toHaveAttribute('data-learning-event-status', 'queued');
}

test.beforeEach(async ({context}) => {
  await context.route('**/*', async route => {
    const url = new URL(route.request().url());
    if (!['127.0.0.1', 'localhost', '[::1]'].includes(url.hostname)) return route.abort();
    if (url.pathname.startsWith('/_vercel/insights/')) return route.fulfill({status: 204});
    return route.continue();
  });
});

test('a new recorder session begins at zero and records its first page', async ({page}) => {
  await openQueuedLesson(page);
  const records = await outbox(page);
  expect(records.find(({event}) => event.type === 'lesson.initialized')?.event.sequence).toBe(0);
  expect(records.some(({event}) => event.type === 'page.viewed')).toBe(true);
  expect(new Set(records.map(({event}) => event.sessionId)).size).toBe(1);
  expect(new Set(records.map(({event}) => event.sequence)).size).toBe(records.length);
});

test('a saved sequence at the valid limit rotates session without losing subsequent events', async ({page}) => {
  await openQueuedLesson(page, 999_999);
  const records = await outbox(page);
  const initialized = records.find(({event}) => event.type === 'lesson.initialized')!.event;
  expect(initialized).toMatchObject({sessionId: '22222222-2222-4222-8222-222222222222', sequence: 1_000_000});
  const firstPage = records.find(({event}) => event.type === 'page.viewed')?.event;
  expect(firstPage).toBeDefined();
  expect(firstPage?.sequence).toBe(0);
  expect(firstPage?.sessionId).not.toBe(initialized.sessionId);
  await page.getByRole('button', {name: 'Next page', exact: true}).click();
  await expect.poll(async () => (await outbox(page)).filter(({event}) => event.type === 'page.viewed').length)
    .toBeGreaterThanOrEqual(2);
  const newSessionEvents = (await outbox(page)).filter(({event}) => event.sessionId === firstPage!.sessionId);
  expect(newSessionEvents.every(({event}) => event.sequence <= 1_000_000)).toBe(true);
  expect(new Set(newSessionEvents.map(({event}) => event.sequence)).size).toBe(newSessionEvents.length);
});

test('route-level Retry-After reaches the persisted outbox schedule', async ({page}) => {
  // Queued also includes newly recorded events not yet sent in the first batch.
  // Freeze Date only; timers still run through the 15-second recorder interval.
  await page.clock.setFixedTime(Date.now());
  await openQueuedLesson(page);
  await expect.poll(async () => {
    const records = await outbox(page);
    return records.length > 0 && records.every(record => record.attempts > 0);
  }, {timeout: 20_000}).toBe(true);
  const now = await page.evaluate(() => Date.now());
  const records = await outbox(page);
  expect(records.length).toBeGreaterThan(0);
  expect(records.every(record => record.nextAttemptAtMs - now >= 59_000)).toBe(true);
  expect(records.every(record => record.nextAttemptAtMs - now <= 62_000)).toBe(true);
});

async function initializePersistentTestStorage(page: Page) {
  await page.addInitScript(() => {
    if (sessionStorage.getItem('review:continuity:initialized')) return;
    localStorage.clear();
    sessionStorage.clear();
    sessionStorage.setItem('review:continuity:initialized', 'true');
  });
}

async function acknowledge(route: Route, events: HelpMathLearningEvent[]) {
  await route.fulfill({status: 200, contentType: 'application/json', body: JSON.stringify({
    ok: true, results: events.map(event => ({eventId: event.eventId, status: 'stored'})),
  })});
}

test('Learning home client navigation records one exit and preserves session on return', async ({page}) => {
  await initializePersistentTestStorage(page);
  const events = new Map<string, HelpMathLearningEvent>();
  await page.route('**/api/learning-events', async route => {
    const batch = route.request().postDataJSON().events as HelpMathLearningEvent[];
    for (const event of batch) events.set(event.eventId, event);
    await acknowledge(route, batch);
  });
  await page.goto('/courses/4/3');
  await expect(page.locator(PLAYER)).toHaveAttribute('data-learning-event-status', 'synced');
  await page.getByRole('button', {name: 'Next page', exact: true}).click();
  await expect(page.locator(PLAYER)).toHaveAttribute('data-learning-event-status', 'synced');
  const lastPage = await page.locator(PLAYER).getAttribute('data-current-animation-id');
  expect([...events.values()].filter(event => event.type === 'lesson.exited')).toHaveLength(0);
  await page.getByRole('link', {name: 'Learning home', exact: true}).click();
  await expect(page).toHaveURL(/\/$/);
  await expect.poll(() => [...events.values()].filter(event => event.type === 'lesson.exited').length).toBe(1);
  expect([...events.values()].find(event => event.type === 'lesson.exited')?.page?.animationId).toBe(lastPage);
  const sessionId = [...events.values()][0]!.sessionId;
  const maxSequence = Math.max(...[...events.values()].map(event => event.sequence));
  await page.goto('/courses/4/3');
  await page.locator('[data-resume-choice="continue"]:visible').click();
  await expect(page.locator(PLAYER)).toHaveAttribute('data-learning-event-status', 'synced');
  expect([...events.values()].every(event => event.sessionId === sessionId)).toBe(true);
  const resumed = [...events.values()].filter(event => event.type === 'lesson.resumed');
  expect(resumed).toHaveLength(1);
  expect(resumed[0]!.sequence).toBeGreaterThan(maxSequence);
  expect(new Set([...events.values()].map(event => event.sequence)).size).toBe(events.size);
});

test('events recorded during an outstanding delivery survive its acknowledgement', async ({page}) => {
  await initializePersistentTestStorage(page);
  let held: {route: Route; events: HelpMathLearningEvent[]} | undefined;
  const delivered = new Set<string>();
  await page.route('**/api/learning-events', async route => {
    const events = route.request().postDataJSON().events as HelpMathLearningEvent[];
    if (!held) {held = {route, events}; return;}
    for (const event of events) delivered.add(event.eventId);
    await acknowledge(route, events);
  });
  await page.goto('/courses/4/3');
  await expect.poll(() => Boolean(held)).toBe(true);
  const player = page.locator(PLAYER);
  for (let index = 0; index < 2; index += 1) {
    const previous = await player.getAttribute('data-current-animation-id');
    await page.getByRole('button', {name: 'Next page', exact: true}).click();
    await expect(player).not.toHaveAttribute('data-current-animation-id', previous!);
  }
  await expect.poll(async () => (await outbox(page)).filter(({event}) => event.type === 'page.viewed').length)
    .toBeGreaterThanOrEqual(3);
  const queuedIds = (await outbox(page)).map(({event}) => event.eventId);
  for (const event of held!.events) delivered.add(event.eventId);
  await acknowledge(held!.route, held!.events);
  await expect(player).toHaveAttribute('data-learning-event-status', 'synced');
  expect(queuedIds.every(id => delivered.has(id))).toBe(true);
  expect(await outbox(page)).toEqual([]);
});

test('a late retry in one tab does not mark events already delivered by another tab as queued', async ({page, context}) => {
  await initializePersistentTestStorage(page);
  let held: Route | undefined;
  await page.route('**/api/learning-events', route => {held = route;});
  await page.goto('/courses/4/3');
  await expect.poll(() => Boolean(held)).toBe(true);
  await expect.poll(async () => (await outbox(page)).length).toBeGreaterThanOrEqual(2);
  const firstTabIds = (await outbox(page)).map(({event}) => event.eventId);
  const other = await context.newPage();
  const delivered = new Set<string>();
  await other.route('**/api/learning-events', async route => {
    const events = route.request().postDataJSON().events as HelpMathLearningEvent[];
    for (const event of events) delivered.add(event.eventId);
    await acknowledge(route, events);
  });
  await other.goto('/courses/4/3');
  await expect(other.locator(PLAYER)).toHaveAttribute('data-learning-event-status', 'synced');
  await expect.poll(async () => (await outbox(other)).length).toBe(0);
  expect(firstTabIds.every(id => delivered.has(id))).toBe(true);
  await held!.fulfill({status: 429, contentType: 'application/json', body: '{}'});
  await expect(page.locator(PLAYER)).toHaveAttribute('data-learning-event-status', 'synced');
  expect(await outbox(page)).toEqual([]);
  await other.close();
});

test('persisted lifecycle events flush one exit and resume without reinitializing the lesson', async ({page}) => {
  await initializePersistentTestStorage(page);
  const events = new Map<string, HelpMathLearningEvent>();
  await page.route('**/api/learning-events', async route => {
    const batch = route.request().postDataJSON().events as HelpMathLearningEvent[];
    for (const event of batch) events.set(event.eventId, event);
    await acknowledge(route, batch);
  });
  await page.goto('/courses/4/3');
  const player = page.locator(PLAYER);
  await expect(player).toHaveAttribute('data-learning-event-status', 'synced');
  // An empty outbox can sync before lesson initialization. Establish the actual
  // initialization delivery before testing persisted lifecycle ownership.
  await expect.poll(() => [...events.values()].filter(e => e.type === 'lesson.initialized').length).toBe(1);
  const sessionId = [...events.values()][0]!.sessionId;
  await page.evaluate(() => window.dispatchEvent(new PageTransitionEvent('pagehide', {persisted: true})));
  await expect.poll(() => [...events.values()].filter(e => e.type === 'lesson.exited').length).toBe(1);
  await expect(player).toHaveAttribute('data-learning-event-status', 'synced');
  await page.evaluate(() => window.dispatchEvent(new PageTransitionEvent('pageshow', {persisted: true})));
  await expect.poll(() => [...events.values()].filter(e => e.type === 'lesson.resumed').length).toBe(1);
  await expect(player).toHaveAttribute('data-learning-event-status', 'synced');
  await page.evaluate(() => window.dispatchEvent(new PageTransitionEvent('pagehide', {persisted: true})));
  await expect.poll(() => [...events.values()].filter(e => e.type === 'lesson.exited').length).toBe(2);
  await expect(player).toHaveAttribute('data-learning-event-status', 'synced');
  expect([...events.values()].filter(e => e.type === 'lesson.initialized')).toHaveLength(1);
  expect([...events.values()].every(e => e.sessionId === sessionId)).toBe(true);
  expect(new Set([...events.values()].map(e => e.sequence)).size).toBe(events.size);
});

test('document exit during outstanding delivery retains events for the next visit', async ({page}) => {
  await initializePersistentTestStorage(page);
  let held: Route | undefined;
  let holdDelivery = true;
  const delivered = new Set<string>();
  await page.route('**/api/learning-events', async route => {
    if (holdDelivery) {held = route; return;}
    const events = route.request().postDataJSON().events as HelpMathLearningEvent[];
    for (const event of events) delivered.add(event.eventId);
    await acknowledge(route, events);
  });
  await page.goto('/courses/4/3');
  await expect.poll(() => Boolean(held)).toBe(true);
  await page.getByRole('button', {name: 'Next page', exact: true}).click();
  await expect.poll(async () => (await outbox(page)).filter(({event}) => event.type === 'page.viewed').length)
    .toBeGreaterThanOrEqual(2);
  const ids = (await outbox(page)).map(({event}) => event.eventId);
  await page.goto('/robots.txt');
  const saved = await outbox(page);
  expect(ids.every(id => saved.some(({event}) => event.eventId === id))).toBe(true);
  const exit = saved.find(({event}) => event.type === 'lesson.exited');
  expect(exit).toBeDefined();
  holdDelivery = false;
  await held!.abort();
  await page.goto('/courses/4/3');
  await page.locator('[data-resume-choice="continue"]:visible').click();
  // Navigation may settle the interrupted request as retryable before leaving.
  // Its stored backoff is honored on return, then retried by the 15-second poll.
  await expect(page.locator(PLAYER)).toHaveAttribute('data-learning-event-status', 'synced', {timeout: 20_000});
  expect([...ids, exit!.event.eventId].every(id => delivered.has(id))).toBe(true);
  expect(await outbox(page)).toEqual([]);
});


test('a tab opened from the lesson gets an independent session and sequence', async ({page, context}) => {
  await initializePersistentTestStorage(page);
  await context.route('**/api/learning-events', route => route.fulfill({
    status: 429, headers: {'Retry-After': '60'}, contentType: 'application/json', body: '{}',
  }));
  await page.goto('/courses/4/3');
  await expect(page.locator(PLAYER)).toHaveAttribute('data-learning-event-status', 'queued');
  const originalSession = await page.evaluate(key => sessionStorage.getItem(key), SESSION);
  const popupPromise = page.waitForEvent('popup');
  await page.evaluate(() => window.open('/courses/4/3'));
  const popup = await popupPromise;
  await expect(popup.locator(PLAYER)).toHaveAttribute('data-learning-event-status', 'queued');
  const popupSession = await popup.evaluate(key => sessionStorage.getItem(key), SESSION);
  expect(popupSession).not.toBe(originalSession);
  await page.getByRole('button', {name: 'Next page', exact: true}).click();
  const records = await outbox(page);
  const original = records.filter(({event}) => event.sessionId === originalSession);
  const child = records.filter(({event}) => event.sessionId === popupSession);
  expect(original.length).toBeGreaterThanOrEqual(3);
  expect(child.find(({event}) => event.type === 'lesson.initialized')?.event.sequence).toBe(0);
  for (const session of [original, child]) {
    expect(new Set(session.map(({event}) => event.sequence)).size).toBe(session.length);
  }
  await popup.reload();
  await popup.locator('[data-resume-choice="continue"]:visible').click();
  await expect(popup.locator(PLAYER)).toHaveAttribute('data-learning-event-status', 'queued');
  expect(await popup.evaluate(key => sessionStorage.getItem(key), SESSION)).toBe(popupSession);
  await popup.close();
});

test('an existing array queue survives upgrade and drains with fresh events', async ({page, context}) => {
  await initializePersistentTestStorage(page);
  await context.route('**/api/learning-events', route => route.fulfill({
    status: 429, headers: {'Retry-After': '60'}, contentType: 'application/json', body: '{}',
  }));
  await page.goto('/courses/4/3');
  await expect(page.locator(PLAYER)).toHaveAttribute('data-learning-event-status', 'queued');
  await page.getByRole('button', {name: 'Next page', exact: true}).click();
  await expect.poll(async () => (await outbox(page)).length).toBeGreaterThanOrEqual(3);
  // Seed the legacy fixture after the active recorder document has exited;
  // an in-flight old-page 429 must not rewrite the fixture's fresh schedule.
  await page.goto('/robots.txt');
  const records = await outbox(page);
  const ids = records.map(({event}) => event.eventId);
  await page.evaluate(({key, records}) => {
    localStorage.setItem(key, JSON.stringify({version: 1, records: records.map(record => ({...record, nextAttemptAtMs: Date.now()}))}));
    const keys = Object.keys(localStorage);
    for (const slot of keys) if (slot.startsWith(`${key}:`)) localStorage.removeItem(slot);
  }, {key: OUTBOX, records});
  const delivered = new Set<string>();
  await page.route('**/api/learning-events', async route => {
    const events = route.request().postDataJSON().events as HelpMathLearningEvent[];
    for (const event of events) delivered.add(event.eventId);
    await acknowledge(route, events);
  });
  await page.goto('/courses/4/3');
  await page.locator('[data-resume-choice="continue"]:visible').click();
  await expect(page.locator(PLAYER)).toHaveAttribute('data-learning-event-status', 'synced');
  expect(ids.every(id => delivered.has(id))).toBe(true);
  expect(delivered.size).toBeGreaterThan(ids.length);
  expect(await outbox(page)).toEqual([]);
  expect(await page.evaluate(({key, ids}) => ids.every(id => localStorage.getItem(`${key}:legacy-ack:${id}`) === '1'), {key: OUTBOX, ids})).toBe(true);
});

test('concurrent lesson tabs retain every recorded sequence during navigation', async ({page, context}) => {
  await initializePersistentTestStorage(page);
  await context.route('**/api/learning-events', route => route.fulfill({
    status: 429, headers: {'Retry-After': '60'}, contentType: 'application/json', body: '{}',
  }));
  await page.goto('/courses/4/3');
  await expect(page.locator(PLAYER)).toHaveAttribute('data-learning-event-status', 'queued');
  const other = await context.newPage();
  await other.goto('/courses/4/3');
  await expect(other.locator(PLAYER)).toHaveAttribute('data-learning-event-status', 'queued');
  for (let index = 0; index < 8; index += 1) {
    await Promise.all([page, other].map(async tab => {
      const previous = await tab.locator(PLAYER).getAttribute('data-current-animation-id');
      await tab.getByRole('button', {name: 'Next page', exact: true}).click();
      await expect(tab.locator(PLAYER)).not.toHaveAttribute('data-current-animation-id', previous!);
    }));
  }
  for (const tab of [page, other]) {
    const {session, sequence} = await tab.evaluate(({sessionKey, sequenceKey}) => ({
      session: sessionStorage.getItem(sessionKey), sequence: Number(sessionStorage.getItem(sequenceKey)),
    }), {sessionKey: SESSION, sequenceKey: SEQUENCE});
    await expect.poll(async () => (await outbox(tab)).filter(({event}) => event.sessionId === session)
      .map(({event}) => event.sequence).sort((a, b) => a - b))
      .toEqual(Array.from({length: sequence + 1}, (_, index) => index));
  }
  await other.close();
});

for (const stall of ['headers', 'body'] as const) {
  test(`a stalled recorder ${stall} response times out and retries all queued events`, async ({page}) => {
    await initializePersistentTestStorage(page);
    await page.clock.install();
    await page.addInitScript(stall => {
      const nativeFetch = window.fetch.bind(window);
      let attempts = 0;
      const delivered = new Set<string>();
      window.fetch = async (input, init) => {
        if (String(input) !== '/api/learning-events') return nativeFetch(input, init);
        attempts += 1;
        const events = JSON.parse(String(init?.body)).events as {eventId: string}[];
        if (attempts === 1) {
          if (stall === 'headers') return new Promise<Response>((_resolve, reject) => {
            init?.signal?.addEventListener('abort', () => reject(new DOMException('Aborted', 'AbortError')), {once: true});
          });
          return new Response(new ReadableStream({start(controller) {
            controller.enqueue(new TextEncoder().encode('{"results":['));
            init?.signal?.addEventListener('abort', () => controller.error(new DOMException('Aborted', 'AbortError')), {once: true});
          }}), {status: 200, headers: {'content-type': 'application/json'}});
        }
        for (const event of events) delivered.add(event.eventId);
        return Response.json({ok: true, results: events.map(event => ({eventId: event.eventId, status: 'stored'}))});
      };
      Object.assign(window, {reviewSlowDelivery: {get attempts() {return attempts;}, delivered}});
    }, stall);
    await page.goto('/courses/4/3');
    // Reduced-motion audio can enqueue another event during the first POST,
    // so the UI may say queued while that POST is still awaiting its response.
    await expect.poll(() => page.evaluate(() =>
      (window as unknown as {reviewSlowDelivery: {attempts: number}}).reviewSlowDelivery.attempts))
      .toBe(1);
    const ids = (await outbox(page)).map(({event}) => event.eventId);
    expect(ids.length).toBeGreaterThanOrEqual(2);
    // Twenty events at concurrency four, each allowing a 20s PUT plus a 20s
    // conflict readback, take at most 200s server transport time. Allow 240s.
    await page.clock.runFor(240_001);
    await expect(page.locator(PLAYER)).toHaveAttribute('data-learning-event-status', 'queued');
    expect((await outbox(page)).map(({event}) => event.eventId)).toEqual(expect.arrayContaining(ids));
    await page.clock.runFor(15_000);
    await expect(page.locator(PLAYER)).toHaveAttribute('data-learning-event-status', 'synced');
    const delivery = await page.evaluate(() => {
      const state = (window as unknown as {reviewSlowDelivery: {attempts: number; delivered: Set<string>}}).reviewSlowDelivery;
      return {attempts: state.attempts, delivered: [...state.delivered]};
    });
    expect(delivery.attempts).toBeGreaterThanOrEqual(2);
    expect(delivery.delivered).toEqual(expect.arrayContaining(ids));
    expect(await outbox(page)).toEqual([]);
  });
}


test('saved resume prompt keeps initialization and completion events pending', async ({page}) => {
  const initialId = 'course-g04-l03-rw-003';
  const historyId = 'course-g04-l03-ir-001-341242cc';
  const progressKey = G4_L3_WHOLE_LESSON_STORAGE_KEY;
  await page.addInitScript(({progressKey, initialId, historyId}) => {
    if (window.top !== window) return;
    localStorage.clear(); sessionStorage.clear();
    localStorage.setItem(progressKey, JSON.stringify({schemaVersion: 1,
      currentAnimationId: initialId, language: 'en',
      visitedAnimationIds: [initialId, historyId], completedAnimationIds: [historyId], replayCounts: {},
    }));
  }, {progressKey, initialId, historyId});
  const events = new Map<string, HelpMathLearningEvent>();
  await page.route('**/api/learning-events', async route => {
    const batch = route.request().postDataJSON().events as HelpMathLearningEvent[];
    for (const event of batch) events.set(event.eventId, event);
    await acknowledge(route, batch);
  });
  await page.goto('/courses/4/3');
  const player = page.locator(PLAYER);
  await expect(player).toHaveAttribute('data-resume-decision', 'prompt');
  await expect(page.locator('[data-canvas-status="ready"]')).toBeVisible();
  await expect(page.locator('.runtime-shell')).toHaveAttribute('data-runtime-paused', 'true');
  await page.evaluate(() => new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
  expect([...events.values()]).toEqual([]);
  const saved = await page.evaluate(key => JSON.parse(localStorage.getItem(key)!), progressKey);
  expect(saved.completedAnimationIds).toEqual([historyId]);
  await page.locator('[data-resume-choice="continue"]:visible').click();
  await expect.poll(() => [...events.values()].filter(e => e.type === 'lesson.initialized').length).toBe(1);
  await expect.poll(() => [...events.values()].filter(e => e.type === 'page.viewed' && e.page?.animationId === initialId).length).toBe(1);
  expect([...events.values()].filter(e => e.type === 'lesson.resumed')).toHaveLength(1);
  expect([...events.values()].find(e => e.sequence === 0)?.type).toBe('lesson.initialized');
  await expect.poll(() => page.evaluate(key => JSON.parse(localStorage.getItem(key)!).completedAnimationIds, progressKey))
    .toEqual(expect.arrayContaining([historyId]));
});

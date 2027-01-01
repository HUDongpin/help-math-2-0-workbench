import {expect, test, type Page} from '@playwright/test';
import {G4_L3_WHOLE_LESSON_STORAGE_KEY} from '../lib/g4-l3-whole-lesson';
import type {HelpMathLearningEvent} from '../lib/learning-event-schema';

const PLAYER = '[data-learning-event-status][data-hydrated="true"]';
const SAVED = 'course-g04-l03-rw-003';
const HISTORY = 'course-g04-l03-ir-001-341242cc';
const OUTBOX = 'helpmath:learning-event-outbox:v1';

test.beforeEach(async ({context}) => {
  await context.route('**/*', route => {
    const url = new URL(route.request().url());
    if (!['127.0.0.1', 'localhost', '[::1]'].includes(url.hostname)) return route.abort();
    if (url.pathname.startsWith('/_vercel/insights/')) return route.fulfill({status: 204});
    return route.continue();
  });
});

async function queuedEvents(page: Page): Promise<HelpMathLearningEvent[]> {
  return page.evaluate(key => Object.keys(localStorage).filter(slot => slot.startsWith(`${key}:event:`))
    .map(slot => JSON.parse(localStorage.getItem(slot)!).event as HelpMathLearningEvent)
    .sort((a, b) => a.sequence - b.sequence), OUTBOX);
}

async function openSavedPrompt(page: Page) {
  await page.addInitScript(({key, saved, history}) => {
    if (window.top !== window || sessionStorage.getItem('review:startup:seeded')) return;
    localStorage.clear(); sessionStorage.clear();
    sessionStorage.setItem('review:startup:seeded', '1');
    localStorage.setItem(key, JSON.stringify({schemaVersion: 1, currentAnimationId: saved,
      language: 'en', visitedAnimationIds: [saved, history], completedAnimationIds: [history], replayCounts: {}}));
  }, {key: G4_L3_WHOLE_LESSON_STORAGE_KEY, saved: SAVED, history: HISTORY});
  await page.route('**/api/learning-events', route => route.fulfill({status: 429,
    headers: {'Retry-After': '60'}, contentType: 'application/json', body: '{"ok":false}'}));
  await page.goto('/courses/4/3');
  await expect(page.locator(PLAYER)).toHaveAttribute('data-resume-decision', 'prompt');
  await expect(page.locator(PLAYER)).toHaveAttribute('data-current-animation-id', SAVED);
  expect(await queuedEvents(page)).toEqual([]);
}

async function settle(page: Page) {
  await page.evaluate(() => new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
}

for (const persisted of [false, true]) {
  test(`pagehide persisted=${persisted} before the saved resume decision records no phantom lesson exit`, async ({page}) => {
    await openSavedPrompt(page);
    const progress = await page.evaluate(key => localStorage.getItem(key), G4_L3_WHOLE_LESSON_STORAGE_KEY);
    await page.evaluate(persisted => window.dispatchEvent(new PageTransitionEvent('pagehide', {persisted})), persisted);
    await settle(page);
    expect(await queuedEvents(page)).toEqual([]);
    expect(await page.evaluate(key => localStorage.getItem(key), G4_L3_WHOLE_LESSON_STORAGE_KEY)).toBe(progress);
    await page.locator('[data-resume-choice="continue"]:visible').click();
    await expect.poll(async () => (await queuedEvents(page)).map(event => event.type).slice(0, 3))
      .toEqual(['lesson.initialized', 'lesson.resumed', 'page.viewed']);
    expect((await queuedEvents(page)).filter(event => event.type === 'lesson.exited')).toEqual([]);
  });
}

test('persisted pageshow while the decision is pending does not resume an uninitialized lesson', async ({page}) => {
  await openSavedPrompt(page);
  await page.evaluate(() => {
    window.dispatchEvent(new PageTransitionEvent('pagehide', {persisted: true}));
    window.dispatchEvent(new PageTransitionEvent('pageshow', {persisted: true}));
  });
  await settle(page);
  expect(await queuedEvents(page)).toEqual([]);
  await expect(page.locator(PLAYER)).toHaveAttribute('data-resume-decision', 'prompt');
  await page.locator('[data-resume-choice="continue"]:visible').click();
  await expect.poll(async () => (await queuedEvents(page)).filter(event => event.type === 'lesson.resumed').length).toBe(1);
  expect((await queuedEvents(page))[0]).toMatchObject({type: 'lesson.initialized', sequence: 0});
});

test('Document navigation before the resume decision preserves saved progress and no current-lesson events', async ({page}) => {
  await openSavedPrompt(page);
  const saved = await page.evaluate(key => localStorage.getItem(key), G4_L3_WHOLE_LESSON_STORAGE_KEY);
  await page.goto('/robots.txt');
  await expect(page).toHaveURL(/\/robots\.txt$/);
  expect(await queuedEvents(page)).toEqual([]);
  expect(await page.evaluate(key => localStorage.getItem(key), G4_L3_WHOLE_LESSON_STORAGE_KEY)).toBe(saved);
});

for (const tool of [{name: 'All pages', kind: 'lesson-map'}, {name: 'Calculator', kind: 'calculator'}]) {
  test(`${tool.name} after Continue keeps initialized-before-support ordering and saved placement`, async ({page}) => {
    await openSavedPrompt(page);
    await page.locator('[data-resume-choice="continue"]:visible').click();
    await expect(page.locator(PLAYER)).toHaveAttribute('data-resume-decision', 'resolved');
    await page.getByRole('button', {name: tool.name, exact: true}).filter({visible: true}).click();
    await expect.poll(async () => (await queuedEvents(page)).filter(event => event.type === 'support.used'
      && event.support?.kind === tool.kind && event.support.action === 'opened').length).toBe(1);
    const events = await queuedEvents(page);
    expect(events[0]).toMatchObject({type: 'lesson.initialized', sequence: 0});
    expect(events.find(event => event.type === 'support.used' && event.support?.kind === tool.kind)?.page?.animationId).toBe(SAVED);
    expect(new Set(events.map(event => event.sequence)).size).toBe(events.length);
  });
}

for (const tool of [{name: 'All pages', kind: 'lesson-map'}]) {
  test(`${tool.name} during the saved prompt resolves resume before recording support`, async ({page}) => {
    await openSavedPrompt(page);
    await page.getByRole('button', {name: tool.name, exact: true}).filter({visible: true}).click();
    await settle(page);
    const events = await queuedEvents(page);
    expect(events[0]).toMatchObject({type: 'lesson.initialized', sequence: 0});
    expect(events.filter(event => event.type === 'lesson.resumed')).toHaveLength(1);
    expect(events.filter(event => event.type === 'support.used' && event.support?.kind === tool.kind
      && event.support.action === 'opened')).toHaveLength(1);
    expect(events.find(event => event.type === 'support.used')?.page?.animationId).toBe(SAVED);
    await expect(page.locator(PLAYER)).toHaveAttribute('data-resume-decision', 'resolved');
    await page.getByRole('button', {name: 'Close page list', exact: true}).click();
    await expect.poll(async () => (await queuedEvents(page)).filter(event => event.type === 'support.used'
      && event.support?.kind === 'lesson-map' && event.support.action === 'closed').length).toBe(1);
    expect((await queuedEvents(page)).filter(event => event.type === 'lesson.initialized')).toHaveLength(1);
  });
}
